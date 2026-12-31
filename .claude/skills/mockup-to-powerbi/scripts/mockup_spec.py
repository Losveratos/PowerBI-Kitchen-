#!/usr/bin/env python3
"""mockup_spec.py — Lesen, Heben und Pruefen einer MockupKitchen-Spec.

Gemeinsamer Unterbau von `mockup_to_pbir.py` (Bericht) und `mockup_to_docs.py`
(Workshop-Doku). Reine Standardbibliothek.

  * `load(pfad)`      liest die JSON-Datei, klare Fehlermeldung statt Traceback
  * `upgrade_file(spec)` hebt eine Datei mit specVersion 3 auf die v4-Form
                      (Vertrag, den das Schema prueft); v4 bleibt, 5 und hoeher
                      -> SpecError
  * `upgrade(spec)`   hebt specVersion 1 bis 4 auf die innere Arbeitsform.
                      Unbekannte Hauptversion -> SpecError
  * `file_document(raw, nspec)` die Fassung, die gegen das Schema geprueft wird
  * `validate(spec)`  prueft gegen `references/mockup-spec.schema.json`
                      (nutzt das Paket `jsonschema`, wenn installiert, sonst
                      einen kompakten eigenen Validator fuer die hier
                      benoetigten Konstrukte, auch additionalProperties und
                      patternProperties). Ergebnis: Liste von Meldungen mit
                      Feldpfad.
  * `structural_errors(spec)` prueft, was ein Schema nicht kann: doppelte
                      Seitennamen, doppelte Visualnamen je Seite, Links ins
                      Leere, Slicer-Refs.

Quelle der Wahrheit fuer die Spec ist `assets/mockup/export.js` (buildSpec).
"""

from __future__ import annotations

import json
import os
import re
import unicodedata
from pathlib import Path

# specVersion 4 = Vertrag von MockupKitchen 1.0 (eingefroren): Schema geschlossen, Erweiterungen nur mit x-,
# in 4.x nur optionale Felder. Gelesen werden 1 bis 4; ab 5 bricht der Skill ab, statt zu raten.
SUPPORTED_SPEC_VERSION = 4
SCHEMA_PATH = Path(__file__).resolve().parent.parent / "references" / "mockup-spec.schema.json"


class SpecError(Exception):
    """Spec ist nicht lesbar oder nicht unterstuetzt (kein Traceback noetig)."""


# --------------------------------------------------------------------------- #
# Vokabular (Quelle: assets/mockup/catalog.js, chartkitchen-report/field-contract)
# --------------------------------------------------------------------------- #
CK_ROLE = {
    "category": "category",
    "subcategory": "colgroup",
    "series": "series",
    "ac": "actual",
    "indicator": "actual",
    "goal": "plan",
    "fc": "fcFlag",
    "rows": "category",
    "columns": "colgroup",
    "values": "actual",
    "rowType": "rowType",
    # ab Tool 0.4.1: Aufteilungsfeld der Small Multiples
    "multiples": "multiples",
}
CK_ROLE_UNSUPPORTED = {"x", "y", "size", "start", "end", "field", "text"}

# Abweichende Zuordnung je Kachel-Typ (ChartKitchen 1.47, Tool 0.6.0). Gilt vor CK_ROLE und
# CK_ROLE_UNSUPPORTED. Quelle: ibcsInspiredChartDeck/capabilities.json (Rollen xValue, bubbleSize,
# trend) und AGENT-GUIDE „Neu in 1.47".
#   kpi:     das Zeitfeld (Mockup-Rolle category) ist die Grouping-Rolle `trend` — in `category`
#            wuerde jede Periode eine eigene Karte.
#   scatter: Y = AC (`actual`), X = `xValue`, Blasengroesse = `bubbleSize`.
#   scatpath: wie scatter; Kategorie = Periode, Serie = Einheit (Datenvertrag des Zeitpfads, 1.57).
#   bubshare: wie scatter, dazu Blasenanteil `share` -> `bubbleShare` (1.57).
CK_ROLE_BY_KIND = {
    "kpi": {"category": "trend"},
    "scatter": {"x": "xValue", "y": "actual", "size": "bubbleSize"},
    "scatpath": {"x": "xValue", "y": "actual", "size": "bubbleSize"},
    "bubshare": {"x": "xValue", "y": "actual", "size": "bubbleSize", "share": "bubbleShare"},
}

# ChartKitchen-Optionen je Kachel (visuals[].chartKitchenProps, Tool 0.6.0) -> Objekt `chart`.
# Werte und Vorgaben wie im Visual (src/settings.ts); `role` = wirkt nur mit gebundener Rolle.
CK_PROPS = {
    "cardTrendChart": {"values": ("off", "sparkline", "columns"), "default": "sparkline"},
    "cardTrendValue": {"values": ("last", "sum"), "default": "last"},
    "bridgeOrientation": {"values": ("auto", "bars", "columns"), "default": "auto"},
    "scatterQuadrant": {"values": ("off", "mean", "median"), "default": "mean"},
    # ab ChartKitchen 1.55 bis 1.57 (capabilities.json, Objekt chart). Feste Werte je Typ
    # (catalog.js -> ckFixed) und waehlbare (CK_OPTS) kommen beide als chartKitchenProps.
    "stackShape": {"values": ("columns", "area"), "default": "columns"},
    "stackNormalize": {"values": ("off", "pct100"), "default": "off"},
    "stackThickness": {"values": ("equal", "total"), "default": "equal"},
    "cumulative": {"values": (True, False), "default": False},
    "cumulativeKind": {"values": ("ytd", "qtd", "r12"), "default": "ytd"},
    "lineSeries": {"values": (True, False), "default": False},
    "lineIndex": {"values": ("off", "base100"), "default": "off"},
    "scatterPath": {"values": ("off", "line"), "default": "off"},
    "scatterColorBy": {"values": ("single", "status", "group"), "default": "single"},
    "scatterArrows": {"values": (True, False), "default": False},
    "scatterPlay": {"values": (True, False), "default": False},
    "scatterPathArrow": {"values": (True, False), "default": False},
    "scatterValueLabels": {"values": (True, False), "default": False},
    "scatterTotalBubble": {"values": (True, False), "default": False},
    "sfNet": {"values": (True, False), "default": True},
}

# Vollstaendiges Rollen-Vokabular (Quelle: assets/mockup/catalog.js -> R und R_MULT).
# Nur zum Nachschlagen und Dokumentieren — unbekannte Rollen brechen nichts ab,
# das Tool darf wachsen.
ROLE_KEYS = ("category", "subcategory", "series", "multiples", "ac", "ref", "fc",
             "values", "rows", "columns", "x", "y", "size", "indicator", "goal",
             "start", "end", "field", "text", "rowType", "share")

CK_ORIENTATION = {
    "columns": "columns", "kombi": "columns", "colline": "columns",
    "absvar": "columns", "relvar": "columns", "stackcol": "columns",
    "multiples": "columns",
    "bars": "bars", "barskombi": "bars", "bullet": "bars", "tornado": "bars",
    "stackbar": "bars",
    "dotplot": "dumbbell", "pareto": "pareto",
    "line": "line", "fan": "line", "zchart": "line",
    "slope": "slope",
    # wfint ist eine Struktur-Bruecke (Kategorien wie Regionen, waagrecht im Kitchen).
    # `intwaterfall` ist in ChartKitchen die Zeit-Bruecke (Monate) und zeigte im Deploy 4
    # dieselbe Δ% bei jeder Region (AUDIT-DEPLOY4.md). Ziel ist die Kategorie-Bruecke.
    "varint": "intwaterfall", "wfint": "catbridge",
    # `waterfall` ohne `rowType` zeichnet ChartKitchen als Beitrags-Wasserfall mit Σ
    # (mit gebundener Referenz als Varianz-Bruecke) — geprueft in
    # ibcsInspiredChartDeck/src/visual.ts -> buildWaterfall. rowType ist nur fuer GuV-Anker.
    "waterfall": "waterfall", "wfkombi": "waterfall",
    # bridge: Kitchen-Skizze S.bridge = SENKRECHTE Saeulen Σ Referenz -> Δ je
    # Kategorie -> Σ AC (wfCols). ChartKitchen `catbridge` zeichnet waagrechte
    # Zeilen (Live-Lauf 8, 02.10.2026). Senkrecht zeichnet `waterfall`: ohne
    # rowType und mit gebundener Referenz baut buildWaterfall die Varianz-Bruecke
    # (Anker Basis umrandet -> Δ je Kategorie -> Anker AC), renderWaterfall
    # zeichnet senkrecht; die Δ-Ebene entfaellt dort (isVarBridge), Δ% nur mit
    # showRelativeVariance. wfint bleibt catbridge (S.wfint: waagrechte Zeilen).
    "bridge": "waterfall",
    # kpi: ab Tool 0.7.0 baut der Konverter `kpi` mit engine ck als ChartKitchen `cards`.
    # Ab ChartKitchen 1.47 traegt das Zeitfeld die Rolle `trend` (CK_ROLE_BY_KIND), eine
    # Karte wird damit zur Zeitreihe; vorher zeichnete `cards` je Periode eine eigene Karte.
    # Der fruehere Weg ueber das Visual ibcsKpiCard bleibt als Schalter (kpi_card_target).
    "kpi": "cards",
    "table": "table", "sparktable": "table", "heatmap": "table",
    # ab ChartKitchen 1.47 / Tool 0.6.0
    "scatter": "scatter",
    # ab ChartKitchen 1.55 bis 1.57 (Kitchen catalog.js -> CK_MODE)
    "stockflow": "stockflow", "areastack": "columns", "cumline": "line",
    "lineidx": "line", "scatpath": "scatter", "bubshare": "scatter",
    "ckpnl": "pnl", "ckmatrix": "table", "marimekko": "bars",
}

# Modus aus der Spec (`chartKitchenMode`, Kitchen catalog.js -> CK_MODE), den der Skill
# bewusst korrigiert: {kind: {Spec-Wert: Ziel}}. Andere Spec-Werte bleiben unangetastet.
CK_MODE_FIX = {"wfint": {"intwaterfall": "catbridge"},
               "bridge": {"catbridge": "waterfall"}}

# ChartKitchen-Modi, in denen `chart.topN` wirkt (settings.ts: „Struktur-Modi")
CK_TOPN_MODES = frozenset({"bars", "catbridge", "table", "dumbbell", "cards"})
# ... und in denen `chart.cumulative` wirkt (visual.ts -> cumulativeOn)
CK_CUMULATIVE_MODES = frozenset({"columns", "line", "table"})
# ... und die eine Rolle `multiples` (Small Multiples) zeichnen
CK_MULTIPLES_MODES = frozenset({"columns", "bars", "line"})


def ck_mode_for(visual: dict):
    """Wirksamer ChartKitchen-Modus einer Kachel (Spec-Wert mit CK_MODE_FIX)."""
    kind = (visual or {}).get("kind")
    mode = (visual or {}).get("chartKitchenMode") or CK_ORIENTATION.get(kind)
    return CK_MODE_FIX.get(kind, {}).get(mode, mode)

# --------------------------------------------------------------------------- #
# Darstellungsvarianten (Tool 0.4.1): Small Multiples und Achse per Feldparameter
# Quelle: assets/mockup/catalog.js -> NO_VARIANTS / variantsFor / R_MULT
# --------------------------------------------------------------------------- #
# Kachel-Typen ohne Kategorieachse — dort bietet das Tool keine Variante an.
NO_VARIANT_KINDS = frozenset(
    {"multiples", "map", "treemap", "decomp", "pie", "gauge", "ndonut",
     "scatpath", "pnlmega", "pnlbs", "pnltree"})

# Native Klassiker (Gruppe `native`, engine nur `native`) aus Tool 0.4.1.
# Quelle: catalog.js -> K('ncolumn'|'nbar'|'nline'|'ndonut', 'native', ...)
NATIVE_PLAIN_KINDS = {
    "ncolumn": "clusteredColumnChart",
    "nbar": "clusteredBarChart",
    "nline": "lineChart",
    "ndonut": "donutChart",
}

# PBIR-Datenrolle des Small-Multiples-Buckets. VERIFIZIERT mit pbir 0.9.32:
#   pbir schema roles clusteredColumnChart -> Category, Y, Series, Rows, Tooltips
#   `Rows` angelegt per --from-json und in der visual.json als eigene
#   queryState-Projektion wiedergefunden; `pbir validate --fields` nimmt sie an.
#   Gegenprobe: bei donutChart lehnt pbir sie ab
#   ("Role 'Rows' not valid for donutChart. Available: Category, Y, Series, Tooltips").
SMALL_MULTIPLES_BUCKET = "Rows"

# Native Visualtypen mit einem Small-Multiples-Bucket. Bewusst eine Positivliste:
# `pivotTable` hat zwar auch eine Rolle `Rows`, das ist dort aber der
# Matrix-Zeilenbereich und NICHT Small Multiples.
SMALL_MULTIPLES_TYPES = frozenset({
    "clusteredColumnChart", "clusteredBarChart", "columnChart", "barChart",
    "lineChart", "areaChart", "lineClusteredColumnComboChart",
})

# --------------------------------------------------------------------------- #
# Custom Visuals (Quelle: assets/mockup/catalog.js -> K(...).customVisual und
# die capabilities.json der Visuals im Repository)
# --------------------------------------------------------------------------- #
CUSTOM_VISUALS = {
    "dataKitchenGantt": {
        "guid": "dataKitchenGanttD7C41F0A93E24B6BA1F3C5E8A20D9B44",
        "kinds": ["gantt"],
        "label": "dataKitchenGantt byDatenWG",
        # capabilities.json -> dataRoles[].name
        "roles": ["task", "start", "end", "phase", "projekt", "progress", "status",
                  "owner", "deps", "planStart", "planEnd", "sort", "statusDate"],
        # ohne diese Rollen zeichnet das Visual nichts
        "required": [["task"], ["start"]],
        "source": "dataKitchenGantt/",
        "pbiviz": "dataKitchenGantt/dist/*.pbiviz",
    },
    "pnlByDatenWG": {
        "guid": "pnlByDatenWG3F9A7D2C51E64B08A1C4E7F0B92D6358",
        # pnlmega (Template), pnlbs (T05A/T05B), pnltree/pnlsankey (Ansicht) ab Tool 0.7;
        # deren Format-Einstellungen stehen in visuals[].customVisualProps
        "kinds": ["pnl", "pnlmega", "pnlbs", "pnltree", "pnlsankey"],
        "label": "pnlByDatenWG (GuV)",
        "roles": ["account", "accountName", "levels", "parent", "sortOrder", "rowType",
                  "formulaDef", "signConvention", "displayInvert", "varianceInvert",
                  "period", "comment", "ac", "py", "pl", "fc", "fcFy", "plFy"],
        # entweder die Ebenenspalten oder ein Kontoschluessel, dazu immer AC
        "required": [["levels", "account"], ["ac"]],
        "source": "pnlByDatenWG/",
        "pbiviz": "pnlByDatenWG/dist/*.pbiviz",
    },
    # Ziel fuer den Kachel-Typ `kpi` (engine ck): eine Karte mit Δ-Pill, Mini-Bruecke
    # und Sparkline. Rollen aus ibcsKpiCard/dist/ibcsKpiCard*.2.3.0.0.pbiviz
    # (pbiviz.json -> capabilities.dataRoles): category = eine Kachel je Kategorie,
    # trend = Zeitachse der Sparkline.
    "ibcsKpiCard": {
        "guid": "ibcsKpiCard2771CF65D0C343A19EAB34E43D7B8682",
        "kinds": ["kpi"],
        "label": "IBCS KPI Card 2.3",
        "roles": ["category", "ac", "py", "pl", "fc", "trend"],
        "required": [["ac"]],
        "source": "ibcsKpiCard/",
        "pbiviz": "ibcsKpiCard/dist/ibcsKpiCard*.2.3.0.0.pbiviz",
    },
}
CUSTOM_BY_GUID = {v["guid"]: k for k, v in CUSTOM_VISUALS.items()}


def custom_visual_info(cv: dict):
    """Registry-Eintrag zu einem `customVisual`-Block — ueber Name oder GUID."""
    if not isinstance(cv, dict):
        return None, None
    name = cv.get("name")
    if name in CUSTOM_VISUALS:
        return name, CUSTOM_VISUALS[name]
    name = CUSTOM_BY_GUID.get(cv.get("guid"))
    return (name, CUSTOM_VISUALS[name]) if name else (None, None)


# Varianz-Paletten (Quelle: assets/mockup/export.js -> design.varianceColors)
VARIANCE_PALETTES = {
    "teal": {"good": "#1E8F9E", "bad": "#D64541"},
    "ibcs": {"good": "#3A9A5B", "bad": "#C8412F"},
}
HEADER_STYLES = ("light", "dark", "accent", "custom")
HEX_RX = re.compile(r"^#[0-9A-Fa-f]{6}$")

# Chrome-Farben des Kitchens (mockup-kitchen.html, Klassen .zone.header/.filter/.footer,
# .tile). Gelten, solange `design.colors` sie nicht selbst mitbringt.
KITCHEN_CHROME = {
    "panel": "#ECEBE5",          # .zone.filter background
    "rule": "#E3E1D8",           # Linie unter dem hellen Kopfband, am Filterbereich, ueber der Fussleiste
    "tileBorder": "#E1DFD6",     # .tile border
    "muted": "#6B7280",          # Fussleisten-Text, Filter-Ueberschrift und -Hinweis
    "slicerBorder": "#D9D6CC",   # .zone.filter .sl border
    "slicerBackground": "#FFFFFF",
    "slicerInk": "#374151",      # .zone.filter .sl color
    "footerNavInk": "#475569",   # .zone.footer .nav span color
}
# Tool 0.15: Oberflaechen-Stile bringen je Zone eigene Text- und Grundfarben mit.
# Fehlen sie, gilt die bisherige Herleitung (Filtertext und Fusstext = muted,
# Nav-Leiste = ink mit weisser Schrift).
ZONE_COLOR_KEYS = ("panelInk", "footerInk", "navBackground", "navInk")
CHROME_COLOR_KEYS = tuple(KITCHEN_CHROME) + ("footerBackground",) + ZONE_COLOR_KEYS
HEADER_RULES = ("line", "shadow", "none")

# Szenario-Farben der IBCS-Skizzen (assets/mockup/sketches.js -> theme(): ac, py,
# plf/pls = PL-Fuellung/-Umriss, fcc = FC). Hell und dunkel.
SCENARIO_COLORS = {
    "light": {"AC": "#404040", "PY": "#B3B3B3", "PLfill": "#FFFFFF", "PLline": "#404040",
              "FC": "#BDBDBD", "line2": "#8A8A8A"},
    "dark": {"AC": "#D9D9D9", "PY": "#8A8A8A", "PLfill": "#1E1E1E", "PLline": "#D9D9D9",
             "FC": "#5A5A5A", "line2": "#A6A6A6"},
}

# Datenfarben der nativen Skizzen (sketches.js -> NPAL). `pbi` = Power-BI-Standard,
# dafuer schreibt der Skill keine dataColors.
NATIVE_PALETTES = {
    "neutral": {
        "light": ["#2F6F85", "#8C8C8C", "#3D3D3D", "#6B6B6B", "#7FA3B3", "#A6A6A6", "#262626", "#595959"],
        "dark": ["#7FB2C4", "#9E9E9E", "#D9D9D9", "#737373", "#A9C7D2", "#BDBDBD", "#858585", "#EDEDED"],
    },
    "kitchen": {
        "light": ["#1E8F9E", "#0F5560", "#A8834A", "#5E7A8A", "#C25A2D", "#3E9C8F", "#7A6446", "#6F8793"],
        "dark": ["#3FB3C2", "#7FD0D8", "#D4B07A", "#9DB4C2", "#E08A5F", "#5FC0B0", "#C49A6C", "#C9D3D9"],
    },
}


def mix(a: str, b: str, t: float) -> str:
    """Farbe a nach b mischen (t = Anteil b), wie mix() in sketches.js."""
    x = [int(a.lstrip("#")[i:i + 2], 16) for i in (0, 2, 4)]
    y = [int(b.lstrip("#")[i:i + 2], 16) for i in (0, 2, 4)]
    return "#" + "".join("%02X" % max(0, min(255, int(round(p + (q - p) * t))))
                         for p, q in zip(x, y))


# Szenario eines Feldes aus seinem Namen (Port von basisOfName/BASIS_RX in
# assets/mockup/app.js, ergaenzt um LY und AC/Ist). Reihenfolge wie im Tool.
BASIS_RX = [
    ("PY", re.compile(r"(^|[^A-Z])(PY|VJ|LY)(TD|YTD)?(?![A-Z])|Vorjahr|[Pp]rior ?[Yy]ear"
                      r"|[Pp]revious ?[Yy]ear|[Ll]ast ?[Yy]ear")),
    ("BU", re.compile(r"(^|[^A-Z])BU(?![A-Z])|Budget")),
    ("FC", re.compile(r"(^|[^A-Z])FC(?![A-Z])|Forecast|Prognose|Hochrechnung")),
    ("PL", re.compile(r"(^|[^A-Z])PL(?![A-Z])|Plan")),
    ("AC", re.compile(r"(^|[^A-Z])AC(?![A-Z])|(^|[^A-Za-z])Ist(?![a-z])|Actual")),
]


def basis_of_name(name):
    """'PY', 'BU', 'FC', 'PL', 'AC' oder None (streng, wie basisOfName(name, true))."""
    text = str(name or "")
    for basis, rx in BASIS_RX:
        if rx.search(text):
            return basis
    return None


def field_name(f: dict) -> str:
    return (f or {}).get("name") or split_ref((f or {}).get("ref", ""))[1]


def title_shown(visual: dict) -> bool:
    """Zeigt die Kachel im Kitchen einen Titel?

    Ab Kitchen 0.5.5 (mockup-live/CONTRACT.md, „Kachel-Anzeige") ist `title` der
    sichtbare Kopf oder "" und `titleShown` sagt es ausdruecklich — beides gewinnt.
    Aeltere Exporte schrieben immer `title = v.title || def.label`, obwohl das Kitchen
    den Kopf nur zeichnet, wenn Titel oder Untertitel gesetzt sind (app.js: `headH =
    v.title || v.sub ? … : 0`). Dort heisst ein Titel gleich dem Katalog-Label ohne
    Untertitel: kein eigener Titel, kein Kopf.
    """
    v = visual or {}
    if isinstance(v.get("titleShown"), bool):
        return v["titleShown"]
    title = str(v.get("title") or "").strip()
    if not title:
        return False
    if v.get("label") and title == str(v["label"]).strip() \
            and not str(v.get("subtitle") or "").strip():
        return False
    return True


def visible_title(visual: dict) -> str:
    """Titeltext, der im Bericht sichtbar sein soll ('' = keiner)."""
    return str((visual or {}).get("title") or "").strip() if title_shown(visual) else ""


def display_name(visual: dict) -> str:
    """Name fuer Auswahlbereich und Meldungen: `displayName` (Kitchen 0.5.5), sonst
    der Titel, sonst das Katalog-Label."""
    v = visual or {}
    return str(v.get("displayName") or v.get("title") or v.get("label") or v.get("id") or "")


def display_block(visual: dict) -> dict:
    """`display` (Kitchen 0.5.5): was die Kachel zeigt. {} bei aelteren Specs."""
    d = (visual or {}).get("display")
    return d if isinstance(d, dict) else {}


def drawn(visual: dict) -> dict:
    """`display.drawn` — was die Skizze in dieser Kachelgroesse zeichnet ({} = unbekannt)."""
    d = display_block(visual).get("drawn")
    return d if isinstance(d, dict) else {}


def design_from_report(nspec: dict) -> bool:
    """`design.sourceReport` (Konverter 0.6, Befund B2 Demo-Test 02.10.2026): Die Gestaltung
    wurde beim Einlesen aus dem Bericht uebernommen und seitdem nicht bewusst geaendert.
    Nur ohne Live-Helfer: das Kitchen setzt es nicht, der Live-Runner entscheidet ueber den
    Vergleich mit der Grundlinie (mockup-live/CONTRACT.md)."""
    return bool(((nspec or {}).get("design") or {}).get("sourceReport"))


def keeps_report_style(nspec: dict, page=None, visual=None) -> bool:
    """True, wenn Seitenhintergrund bzw. Kachelstil so bleiben, wie sie im Bericht stehen:
    `design.sourceReport` ist gesetzt und die Seite (`page.pbir.page`) bzw. die Kachel
    (`visual.pbir.visual`) stammt aus dem Bericht. Neue Seiten und neue Kacheln bekommen
    die Gestaltung wie bisher (sie ist ja die des Berichts)."""
    if not design_from_report(nspec):
        return False
    if visual is not None:
        vp = (visual or {}).get("pbir")
        return isinstance(vp, dict) and bool(vp.get("visual"))
    pp = (page or {}).get("pbir")
    return isinstance(pp, dict) and bool(pp.get("page"))


def tile_numbers(visual: dict):
    """(displayUnits, decimals, unitText) einer Kachel. `display.numbers` (0.5.5)
    gewinnt vor `analysis`; displayUnits None = auto."""
    a = (visual or {}).get("analysis") or {}
    n = display_block(visual).get("numbers")
    du, dec, unit = a.get("displayUnits"), a.get("decimals"), a.get("unit")
    if isinstance(n, dict):
        if "displayUnits" in n:
            du = n.get("displayUnits")
        if "decimals" in n:
            dec = n.get("decimals")
        if n.get("unitText"):
            unit = n["unitText"]
    if du in ("auto", ""):
        du = None
    try:
        dec = None if dec is None else int(dec)
    except (TypeError, ValueError):
        dec = None
    return du, dec, unit
# Ziel einer `kpi`-Kachel mit engine ck: "ck" = ChartKitchen `cards` mit Rolle `trend`
# (Vorgabe ab Tool 0.7.0, braucht ChartKitchen 1.47 oder neuer), "ibcs" = Custom Visual
# ibcsKpiCard 2.3 (Stand 0.6.x). Umschalten ueber die Umgebungsvariable MK_KPI_CARD oder
# `mockup_to_pbir.py --kpi-card ibcs`. Der Live-Runner setzt vorerst "ibcs", weil seine
# Kartengeometrie am Desktop mit ibcsKpiCard abgestimmt wurde.
KPI_CARD_TARGETS = ("ck", "ibcs")
KPI_CARD_DEFAULT = "ck"


def kpi_card_target() -> str:
    val = (os.environ.get("MK_KPI_CARD") or "").strip().lower()
    return val if val in KPI_CARD_TARGETS else KPI_CARD_DEFAULT


def kpi_custom_visual(visual: dict):
    """`kpi` (engine ck) -> customVisual-Block fuer ibcsKpiCard 2.3.

    indicator -> ac; goal -> py/pl/fc nach dem Szenario im Feldnamen (ohne Treffer pl);
    die Zeitrolle des Kitchens (`category`, Label „Sparkline") -> trend, nicht
    category: category hiesse eine Karte je Monat. Gibt (Block, Warnungen) zurueck.
    """
    roles = (visual or {}).get("roles") or {}
    buckets, warn = {}, []

    def put(role, f):
        entry = {"ref": f.get("ref"), "kind": f.get("kind") or "measure",
                 "isNew": bool(f.get("isNew"))}
        buckets.setdefault(role, []).append(entry)

    for f in roles.get("indicator") or roles.get("ac") or []:
        if "ac" in buckets:
            warn.append("ibcsKpiCard nimmt nur eine AC-Kennzahl; %s nicht gebunden."
                        % f.get("ref"))
            continue
        put("ac", f)
    for f in (roles.get("goal") or []) + (roles.get("ref") or []):
        basis = basis_of_name(field_name(f))
        role = {"PY": "py", "FC": "fc"}.get(basis, "pl")
        if role in buckets:
            alt = next((r for r in ("pl", "py") if r not in buckets), None)
            if alt is None:
                warn.append("Referenz %s nicht gebunden: pl und py sind belegt."
                            % f.get("ref"))
                continue
            role = alt
        put(role, f)
    for f in roles.get("category") or []:
        if "trend" in buckets:
            warn.append("trend nimmt ein Feld; %s nicht gebunden." % f.get("ref"))
            continue
        put("trend", f)
    info = CUSTOM_VISUALS["ibcsKpiCard"]
    return {"name": "ibcsKpiCard", "guid": info["guid"], "buckets": buckets}, warn

# --------------------------------------------------------------------------- #
# Typografie, Filterbereich, Seitennavigation, Barrierefreiheit (Tool 0.4.3/0.4.4)
# Quelle: assets/mockup/app.js -> TYPO_DEF, typo(), navPosOf(); export.js -> buildSpec
# --------------------------------------------------------------------------- #
# Basisgroessen in px bei 1280 px Seitenbreite (app.js -> TYPO_DEF)
TYPO_DEFAULT = {"basis": "1280px", "scale": 1.0, "title": 12.0, "sub": 9.5, "chart": 9.0}
TYPO_BASIS_WIDTH = 1280
# px -> pt fuer die Schriftgroessen im Bericht (Power BI rechnet in pt, 1 pt = 4/3 px)
PX_TO_PT = 0.75
# `zones.filter.slicers[].type` (export.js: `f.type || 'dropdown'`)
SLICER_TYPES = ("dropdown", "list", "tile", "between", "date", "search",
                "relative", "button")  # relative/button ab Tool 0.4.6
# `zones.header.navPosition` / `zones.footer.navPosition` (app.js -> navPosOf).
# tabs (Tab-Leiste unten, ab Tool 0.7.1) und burger (Seiten im Burger-Menue, ab 0.8)
# gibt es in Power BI nicht: der Konverter baut sie als Schaltflaechen nach.
NAV_POSITIONS = ("header", "footer", "off", "tabs", "burger")
# Tab-Leiste: hoechstens fuenf Seiten (export.js: navList.slice(0, 5))
TAB_BAR_MAX = 5
# Codes der Barrierefreiheits-Pruefung beginnen alle mit diesem Praefix (a11y.js)
A11Y_PREFIX = "A11Y_"


def half_pt(value: float) -> float:
    """Auf 0,5 pt runden (kaufmaennisch, nicht Banker's Rounding) und begrenzen.

    Ganze Werte kommen als int zurueck, damit JSON `9` statt `9.0` schreibt.
    Der Bereich 6-45 ist der, den pbir fuer Schriftgroessen annimmt.
    """
    v = int(float(value) * 2 + 0.5) / 2.0
    v = max(6.0, min(45.0, v))
    return int(v) if v == int(v) else v


def px_to_pt(px: float) -> float:
    return half_pt(float(px) * PX_TO_PT)


def normalise_typography(value):
    """`design.typography` auf die 0.4.4-Form bringen — oder None, wenn es fehlt.

    Fehlt der Block (Specs vor Tool 0.4.3), bleibt er fehlend: dann gelten die
    bisherigen, fest verdrahteten Schriftgroessen des Skills, und aeltere
    Mockups erzeugen unveraenderte Ausgaben.
    """
    if not isinstance(value, dict):
        return None
    out = dict(TYPO_DEFAULT)
    for key in ("scale", "title", "sub", "chart"):
        try:
            num = float(value.get(key))
        except (TypeError, ValueError):
            continue
        if num > 0:
            out[key] = num
    if isinstance(value.get("basis"), str) and value["basis"].strip():
        out["basis"] = value["basis"].strip()
    # Tool 0.15: "auto" = Groessen aus Seiten- und Kachelgroesse abgeleitet (die
    # Werte stehen schon fertig in der Spec), "manual" = von Hand gesetzt.
    if value.get("mode") in ("auto", "manual"):
        out["mode"] = value["mode"]
    return out


def tile_scale(visual: dict) -> float:
    """`visuals[].typography.scale` (Kachel-Override), sonst 1."""
    ty = (visual or {}).get("typography")
    if isinstance(ty, dict):
        try:
            num = float(ty.get("scale"))
            if num > 0:
                return num
        except (TypeError, ValueError):
            pass
    return 1.0


def type_sizes(nspec: dict, visual=None):
    """Wirksame Schriftgroessen (px und pt) — oder None ohne `design.typography`.

    Titel = title x scale x k, Untertitel = sub x scale x k, Diagramm = chart x
    scale x k, mit k = Seitenbreite / 1280 (steht als `design.fontScale` in der
    Spec). Mit `visual` kommt der Kachel-Faktor `visuals[].typography.scale`
    dazu — wie im Tool (render-png.js: tfk = ty.scale * tileScale).
    """
    ty = (nspec.get("design") or {}).get("typography")
    if not isinstance(ty, dict):
        return None
    k = float((nspec.get("design") or {}).get("fontScale") or 0) or         (float((nspec.get("canvas") or {}).get("width") or TYPO_BASIS_WIDTH)
         / TYPO_BASIS_WIDTH)
    tile = tile_scale(visual) if visual is not None else 1.0
    f = float(ty["scale"]) * tile * k
    px = {key: round(float(ty[key]) * f, 2) for key in ("title", "sub", "chart")}
    return {"k": round(k, 3), "scale": ty["scale"], "tile": tile,
            "titlePx": px["title"], "subPx": px["sub"], "chartPx": px["chart"],
            "titlePt": px_to_pt(px["title"]), "subPt": px_to_pt(px["sub"]),
            "chartPt": px_to_pt(px["chart"])}


def tile_type_sizes(nspec: dict, visual: dict):
    """Wie type_sizes(nspec, visual), aber `display.fontPx`/`fontPt` der Kachel
    (Kitchen 0.5.5, Faktoren schon eingerechnet) gewinnen. Zusaetzlich `axisPx`/
    `axisPt` (Achsenbeschriftung), sonst gleich der Diagrammschrift.
    None, wenn weder Typografie noch Kachel-Schriften bekannt sind."""
    ts = type_sizes(nspec, visual)
    disp = display_block(visual)
    fpx = disp.get("fontPx") if isinstance(disp.get("fontPx"), dict) else {}
    fpt = disp.get("fontPt") if isinstance(disp.get("fontPt"), dict) else {}
    if not fpx and not fpt:
        if ts:
            ts = dict(ts, axisPx=ts["chartPx"], axisPt=ts["chartPt"])
        return ts
    if ts is None:
        k = float((nspec.get("design") or {}).get("fontScale") or 1) or 1.0
        f = tile_scale(visual) * k
        base = {key: round(TYPO_DEFAULT[key] * f, 2) for key in ("title", "sub", "chart")}
        ts = {"k": round(k, 3), "scale": 1.0, "tile": tile_scale(visual),
              "titlePx": base["title"], "subPx": base["sub"], "chartPx": base["chart"],
              "titlePt": px_to_pt(base["title"]), "subPt": px_to_pt(base["sub"]),
              "chartPt": px_to_pt(base["chart"])}
    out = dict(ts, axisPx=ts["chartPx"], axisPt=ts["chartPt"])

    def num(x):
        try:
            return float(x) if x is not None else None
        except (TypeError, ValueError):
            return None

    for key, name in (("title", "title"), ("sub", "subtitle"), ("chart", "label"),
                      ("axis", "axis")):
        p, q = num(fpx.get(name)), num(fpt.get(name))
        if p is None and q is not None:
            p = q / PX_TO_PT
        if p is None:
            continue
        out[key + "Px"] = round(p, 2)
        out[key + "Pt"] = half_pt(q) if q is not None else px_to_pt(p)
    return out


def nav_position(zones: dict) -> str:
    """Wo die Seitennavigation sitzt: `header`, `footer`, `off`, `tabs` oder `burger`.

    Ab Tool 0.4.3 steht `navPosition` im Kopfband und in der Fussleiste. Aeltere
    Specs kennen nur `zones.header.navOn` (ab 0.4.1, Vorgabe true). `tabs` (Tab-Leiste
    in der Fusszone) und `burger` (Seiten im Burger-Menue) kommen aus dem Handy- und
    App-Modus des Tools.
    """
    zones = zones or {}
    for key in ("header", "footer"):
        pos = (zones.get(key) or {}).get("navPosition")
        if pos in NAV_POSITIONS:
            return pos
    header = zones.get("header") or {}
    return "off" if header and header.get("navOn", True) is False else "header"


def footer_nav_entries(zones: dict) -> list:
    """Seitennamen der Fussleisten-Navigation (nur bei navPosition `footer`)."""
    if nav_position(zones) != "footer":
        return []
    footer = (zones or {}).get("footer") or {}
    return [str(n) for n in (footer.get("nav") or []) if str(n).strip()]


def tab_nav_entries(zones: dict) -> list:
    """Seitennamen der Tab-Leiste (nur bei navPosition `tabs`, hoechstens fuenf)."""
    if nav_position(zones) != "tabs":
        return []
    footer = (zones or {}).get("footer") or {}
    return [str(n) for n in (footer.get("nav") or []) if str(n).strip()][:TAB_BAR_MAX]


def burger_nav_entries(zones: dict, pages=None) -> list:
    """Seitennamen im Burger-Menue (nur bei navPosition `burger`).

    export.js schreibt sie nach `zones.header.burgerPages`; fehlt die Liste, gelten
    die Seiten mit Rolle `nav` (wie MK.navNames).
    """
    if nav_position(zones) != "burger":
        return []
    header = (zones or {}).get("header") or {}
    names = header.get("burgerPages")
    if not isinstance(names, list):
        names = [p.get("name") for p in (pages or [])
                 if (p.get("role") or "nav") == "nav"]
    return [str(n) for n in names if n is not None and str(n).strip()]


def chip_row(nspec: dict):
    """Sichtbare Chip-Zeile oder None. Ab Tool 0.13.0 steht `zones.chips` auch bei
    ausgeblendeter Zeile in der Spec, dann mit `on: false` und ohne x/y/w/h; die
    gespeicherten Filter (`views`) bleiben, es gibt nur keine Schaltflächen."""
    chips = ((nspec or {}).get("zones") or {}).get("chips")
    if not isinstance(chips, dict) or chips.get("on") is False:
        return None
    if not all(isinstance(chips.get(k), (int, float)) for k in ("x", "y", "w", "h")):
        return None
    return chips


def saved_filters(nspec: dict) -> list:
    """Gespeicherte Filter (Chip-Zeile, ab Tool 0.7.0): `zones.chips.views`, sonst
    `app.shell.savedFilters`. Jeder Eintrag mit `name` und `filters` (Freitext)."""
    chips = ((nspec or {}).get("zones") or {}).get("chips") or {}
    views = chips.get("views")
    if not isinstance(views, list) or not views:
        views = (((nspec or {}).get("app") or {}).get("shell") or {}).get("savedFilters")
    out = []
    for v in views or []:
        if isinstance(v, dict) and str(v.get("name") or "").strip():
            out.append({"name": str(v["name"]).strip(), "filters": str(v.get("filters") or ""),
                        "parsed": v.get("parsed") if isinstance(v.get("parsed"), list) else []})
    return out


def is_phone(nspec: dict) -> bool:
    """Handy-Format (Tool 0.7.1): `canvas.form == "phone"` oder Basisbreite unter 1280."""
    canvas = (nspec or {}).get("canvas") or {}
    if canvas.get("form") == "phone":
        return True
    try:
        return 0 < float(canvas.get("base") or 0) < 1280
    except (TypeError, ValueError):
        return False


def is_a11y_issue(issue: dict) -> bool:
    return str((issue or {}).get("code") or "").startswith(A11Y_PREFIX)


def a11y_issues(nspec: dict) -> list:
    """Befunde der Barrierefreiheits-Pruefung, Fehler zuerst."""
    order = {"error": 0, "warn": 1, "info": 2}
    found = [i for i in (nspec.get("issues") or []) if is_a11y_issue(i)]
    return sorted(found, key=lambda i: order.get(i.get("level"), 1))


# Rollen, aus denen sich das Drill-through-Feld einer Quellkachel ergibt
DRILL_ROLE_ORDER = ("category", "rows", "subcategory", "series")
# Rollen, aus denen sich die fuehrende Kennzahl ergibt (Sortierung, Top-N)
MEASURE_ROLE_ORDER = ("ac", "indicator", "values", "y", "size", "ref", "goal")

DEFAULT_DESIGN = {
    "cornerRadius": 0,
    "tileStyle": "border",
    "pageBackground": "#F4F4F1",
    "tileBackground": "#FFFFFF",
    "headerStyle": "dark",     # v1 kannte keinen Stil; das Kopfband war Ink
    "accent": "#C25A2D",
    "darkMode": False,
    "fontScale": 1.0,
    # ab Tool 0.4; aeltere Specs bekommen genau diese Vorgaben
    "variancePalette": "teal",
    "varianceColors": None,
    "colors": None,
}
DEFAULT_INK = "#0F1E2E"

DEFAULT_REPORT = {"name": "", "audience": "", "purpose": "", "decision": "",
                  "participants": "", "version": "0.1", "dataDate": ""}

DEFAULT_ANALYSIS = {
    "polarity": "higher", "polarityAuto": True,
    "deltaBasis": None, "deltaBasisAuto": True, "deltaKind": ["abs", "rel"],
    "unit": None, "displayUnits": None, "decimals": None,
    "sort": None, "topN": None, "timeGrain": None, "cumulative": False,
    "scaleGroup": None, "message": None,
    # ab Tool 0.4.1 — `None` heisst „Variante aus"
    "smallMultiples": None, "fieldParam": None,
}
DEFAULT_FIELD_PARAM = {"name": "Achse", "role": "category", "fields": []}
DEFAULT_WORKSHOP = {"priority": None, "status": "open", "openQuestion": False}

# Kennzahl-Namen, die „kleiner ist besser" bedeuten (wie CAT.polarityFor)
LOWER_IS_BETTER = re.compile(
    r"kosten|aufwand|ausschuss|fehler|reklamation|storno|retour|cost|expense|"
    r"defect|churn|complaint|waste|krank|abwesen", re.I)


# --------------------------------------------------------------------------- #
# Helfer
# --------------------------------------------------------------------------- #
def hex_or(value, fallback):
    """Hexfarbe uebernehmen, sonst den Ersatzwert — nie None weiterreichen."""
    return value if isinstance(value, str) and HEX_RX.match(value) else fallback


def is_light(color: str) -> bool:
    """Grobe Helligkeit einer Hexfarbe (fuer den Kopfband-Stil `custom`)."""
    c = hex_or(color, DEFAULT_INK).lstrip("#")
    r, g, b = int(c[0:2], 16), int(c[2:4], 16), int(c[4:6], 16)
    return (0.299 * r + 0.587 * g + 0.114 * b) > 150


def normalise_design(design: dict) -> dict:
    """`design` auf die v3/0.4-Form bringen: Palette, Varianzfarben, Farbsatz.

    Specs ohne die neuen Schluessel bekommen genau die Werte, die der Skill
    vorher fest verdrahtet hatte (Teal-Palette, weisse Kacheln, Ink #0F1E2E) —
    die Ausgabe aelterer Mockups aendert sich dadurch nicht.
    """
    palette = design.get("variancePalette")
    if palette not in VARIANCE_PALETTES:
        palette = "teal"
    design["variancePalette"] = palette
    given_vc = design.get("varianceColors") if isinstance(design.get("varianceColors"), dict) else {}
    design["varianceColors"] = {
        key: hex_or(given_vc.get(key), VARIANCE_PALETTES[palette][key])
        for key in ("good", "bad")}

    style = str(design.get("headerStyle") or "dark").lower()
    if style not in HEADER_STYLES:
        style = "dark"
    design["headerStyle"] = style

    given = design.get("colors") if isinstance(design.get("colors"), dict) else {}
    ink = hex_or(given.get("ink"), DEFAULT_INK)
    accent = hex_or(design.get("accent"), "#C25A2D")
    page_bg = hex_or(given.get("pageBackground"),
                     hex_or(design.get("pageBackground"), "#F4F4F1"))
    tile_bg = hex_or(given.get("tileBackground"),
                     hex_or(design.get("tileBackground"), "#FFFFFF"))
    head_bg = {"dark": ink, "accent": accent, "light": "#FFFFFF"}.get(style, ink)
    head_ink = ink if style == "light" else "#FFFFFF"
    design["colors"] = {
        "pageBackground": page_bg,
        "tileBackground": tile_bg,
        "ink": ink,
        "headerBackground": hex_or(given.get("headerBackground"), head_bg),
        "headerInk": hex_or(given.get("headerInk"), head_ink),
    }
    # Optionale Chrome-Farben (Filterbereich, Linien, Kachelrahmen, Slicer-Kasten). Fehlen
    # sie, nimmt der Konverter die Kitchen-Vorgaben (KITCHEN_CHROME) — nie None weiterreichen.
    for key in CHROME_COLOR_KEYS:
        if isinstance(given.get(key), str) and HEX_RX.match(given[key]):
            design["colors"][key] = given[key]
    # Tool 0.15: Kante unter dem Kopfband (line | shadow | none). Nur normalisieren,
    # wenn gesetzt (Hash, siehe sourceReport); unbekannte Werte fallen weg.
    if "headerRule" in design and design["headerRule"] not in HEADER_RULES:
        design.pop("headerRule")
    design["accent"] = accent
    design["pageBackground"] = page_bg
    design["tileBackground"] = tile_bg
    design["darkMode"] = bool(design.get("darkMode"))
    # Kitchen 0.6: nur normalisieren, wenn gesetzt. Ein fehlender Schluessel bleibt fehlend,
    # sonst aenderte sich der Spec-Hash aller aelteren Mockups (design zaehlt im Hash).
    if "sourceReport" in design:
        design["sourceReport"] = bool(design["sourceReport"])
    return design


def slug(text, limit: int = 40) -> str:
    """Identisch zur slug()-Funktion in assets/mockup/export.js."""
    s = unicodedata.normalize("NFD", str(text or "seite"))
    s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    s = re.sub(r"[^A-Za-z0-9]+", "_", s).strip("_")[:limit]
    return s or "Seite"


def split_ref(ref: str) -> tuple:
    """`Tabelle.Feld` -> (Tabelle, Feld). Punkte im Feldnamen bleiben beim Feld."""
    table, _, field = str(ref).partition(".")
    return table, field


# --------------------------------------------------------------------------- #
# specHash · Kanonisierung (festgelegt in references/spec-format.md,
# Abschnitt „Kanonisierung des specHash"; gleiche Regeln wie fnv()/canon() und
# der Bau-Kern in buildSpec von assets/mockup/export.js)
# --------------------------------------------------------------------------- #
def fnv1a(text: str) -> str:
    """FNV-1a wie fnv() in export.js, ueber UTF-16-Codeeinheiten (charCodeAt)."""
    h = 0x811C9DC5
    for ch in text:
        o = ord(ch)
        units = [o]
        if o > 0xFFFF:                       # JS liefert hier zwei Surrogate
            o -= 0x10000
            units = [0xD800 + (o >> 10), 0xDC00 + (o & 0x3FF)]
        for u in units:
            h ^= u
            h = (h * 0x01000193) & 0xFFFFFFFF
    return ("0000000" + format(h, "x"))[-8:]


_JS_ESC = {0x08: "\\b", 0x09: "\\t", 0x0A: "\\n", 0x0C: "\\f", 0x0D: "\\r",
           0x22: '\\"', 0x5C: "\\\\"}


def _js_string(s: str) -> str:
    """Text wie JSON.stringify: nur Steuerzeichen, Anfuehrungszeichen, Backslash
    und einzelne Surrogate werden maskiert (\\u00xx klein), alles andere bleibt."""
    out = ['"']
    for ch in s:
        o = ord(ch)
        if o in _JS_ESC:
            out.append(_JS_ESC[o])
        elif o < 0x20 or 0xD800 <= o <= 0xDFFF:
            out.append("\\u%04x" % o)
        else:
            out.append(ch)
    out.append('"')
    return "".join(out)


def _js_number(x) -> str:
    """Zahl wie JSON.stringify (Number::toString): 5.0 -> "5", 1e21 -> "1e+21",
    1e-7 -> "1e-7", NaN/Infinity -> "null". Python und JS liefern dieselben
    kuerzesten Ziffern, nur die Schreibweise unterscheidet sich."""
    if isinstance(x, int) and abs(x) <= 2 ** 53:   # darueber rundet auch JS
        return str(x)
    x = float(x)
    if x != x or x in (float("inf"), float("-inf")):
        return "null"
    if x == 0:
        return "0"
    sign = "-" if x < 0 else ""
    mant, _, exp = repr(abs(x)).partition("e")
    whole, _, frac = mant.partition(".")
    digits = whole + frac
    n = len(whole) + (int(exp) if exp else 0)   # Wert = 0.<digits> * 10^n
    stripped = digits.lstrip("0")
    n -= len(digits) - len(stripped)
    digits = stripped.rstrip("0") or "0"
    k = len(digits)
    if k <= n <= 21:
        body = digits + "0" * (n - k)
    elif 0 < n <= 21:
        body = digits[:n] + "." + digits[n:]
    elif -6 < n <= 0:
        body = "0." + "0" * (-n) + digits
    else:
        e = n - 1
        body = (digits[0] + ("." + digits[1:] if k > 1 else "")
                + "e" + ("+" if e >= 0 else "-") + str(abs(e)))
    return sign + body


def _utf16_key(k: str) -> bytes:
    # Array.prototype.sort() vergleicht UTF-16-Codeeinheiten, nicht Codepunkte
    return k.encode("utf-16-be", "surrogatepass")


def _canon(obj) -> str:
    """Kanonische Serialisierung wie canon() in export.js: Schluessel nach
    UTF-16-Codeeinheiten sortiert, ohne Leerraum, Texte und Zahlen wie
    JSON.stringify."""
    if isinstance(obj, (list, tuple)):
        return "[" + ",".join(_canon(o) for o in obj) + "]"
    if isinstance(obj, dict):
        return "{" + ",".join(
            _js_string(str(k)) + ":" + _canon(obj[k])
            for k in sorted(obj.keys(), key=lambda k: _utf16_key(str(k)))) + "}"
    if obj is True:
        return "true"
    if obj is False:
        return "false"
    if obj is None:
        return "null"
    if isinstance(obj, (int, float)):
        return _js_number(obj)
    return _js_string(str(obj))


def _canon_legacy(obj) -> str:
    """Serialisierung der gehobenen v1/v2-Specs, wie sie seit Tool 0.4 gilt
    (Python-JSON-Zahlen: 1.0 bleibt 1.0). Bleibt so, damit deren Hash stabil
    bleibt; fuer v3 gilt `_canon`."""
    if isinstance(obj, list):
        return "[" + ",".join(_canon_legacy(o) for o in obj) + "]"
    if isinstance(obj, dict):
        return "{" + ",".join(
            json.dumps(k, ensure_ascii=False) + ":" + _canon_legacy(obj[k])
            for k in sorted(obj.keys())) + "}"
    if obj is True:
        return "true"
    if obj is False:
        return "false"
    if obj is None:
        return "null"
    return json.dumps(obj, ensure_ascii=False)


# Schluessel, die `normalise_design` ergaenzt. Sie bleiben bei **gehobenen
# v1/v2-Specs** aus dem Hash heraus, damit ein v1/v2-Mockup denselben Hash
# behaelt wie vor Tool 0.4; sonst meldete der naechste Lauf an einem bereits
# gebauten Bericht faelschlich eine Aenderung. Eine v3-Spec aus dem Tool wird
# so gehasht, wie sie in der Datei steht (siehe `spec_hash`).
HASH_SKIP_DESIGN = ("variancePalette", "varianceColors", "colors")

# Analyse-Schluessel, die es erst ab Tool 0.4.1 gibt. Sind sie bei einer
# gehobenen v1/v2-Spec **nicht benutzt** (`None`), bleiben sie aus dem Hash
# heraus, sonst bekaeme ein v1/v2-Mockup einen anderen Hash als vor 0.4.1. Ist
# die Variante gesetzt, zaehlt sie ganz normal mit, damit zwei Mockups sich
# nicht denselben Hash teilen.
HASH_SKIP_ANALYSIS_IF_NULL = ("smallMultiples", "fieldParam")


# Seitenrollen aus dem Kitchen (0.6.1): nav steht in der Navigation, detail und drill sind in
# Power BI ausgeblendet (drill = Drillthrough-Ziel)
PAGE_ROLES = ("nav", "detail", "drill")


def _hash_analysis(analysis):
    if not isinstance(analysis, dict):
        return analysis
    return {k: v for k, v in analysis.items()
            if not (k in HASH_SKIP_ANALYSIS_IF_NULL and v is None)}


def _hash_source_version(spec: dict) -> int:
    """Aus welcher Spec-Version stammt der Inhalt? Gehobene Specs tragen sie
    als `sourceVersion` bzw. `meta.sourceSpecVersion`."""
    meta = spec.get("meta") or {}
    for v in (spec.get("sourceVersion"), meta.get("sourceSpecVersion")):
        if v:
            try:
                return int(v)
            except (TypeError, ValueError):
                break
    return spec_version(spec)


def _pick(obj, keys) -> dict:
    """Nur Schluessel, die da sind: was in der Datei fehlt, faellt auch in JS
    (undefined) aus dem Kern heraus."""
    obj = obj if isinstance(obj, dict) else {}
    return {k: obj[k] for k in keys if k in obj}


# Steckbrief-Angaben, die nur das Protokoll betreffen (wie `workshop.status`):
# Sie zaehlen nicht zum Bau-Hash, damit eine im Workshop bestaetigte Definition
# keinen Delta-Lauf ausloest. Gleiche Liste wie HASH_DOC_KEYS in export.js.
HASH_DOC_KEYS = ("confirmed", "owner", "source", "target", "note", "daxComment",
                 "openQuestion")


def _hash_core_v3(spec: dict) -> dict:
    """Bau-Kern einer v3-Spec, gleiche Felder wie `core` in buildSpec (export.js),
    genau so, wie sie in der Datei stehen."""
    core = {"canvas": _pick(spec.get("canvas"), ("width", "height"))}
    core.update(_pick(spec, ("design", "zones")))
    if "pages" in spec:
        # Seitenrolle (Tool 0.6.1) nur, wenn sie vom Standard abweicht, wie in export.js
        core["pages"] = [dict(_pick(p, ("name", "question")),
                              **({"role": p["role"]} if p.get("role") and p.get("role") != "nav" else {}), **(
            {"visuals": [_pick(v, ("id", "kind", "engine", "title", "content", "rect",
                                   "roles", "analysis", "link", "chartKitchenProps",
                                   "customVisualProps", "visualTemplate", "deneb"))
                         for v in (p.get("visuals") or [])]}
            if isinstance(p, dict) and "visuals" in p else {}))
            for p in (spec.get("pages") or []) if isinstance(p, dict)]
    core.update(_pick(spec, ("fields", "newFields", "links")))
    for key in ("fields", "newFields"):
        if isinstance(core.get(key), list):
            core[key] = [{k: v for k, v in f.items() if k not in HASH_DOC_KEYS}
                         if isinstance(f, dict) else f for f in core[key]]
    return core


# specVersion 4: Ansichten und Visual-Wechsel zaehlen mit (gleiche Liste wie der Kern in export.js)
HASH_PAGE_KEYS_V4 = ("viewGroup", "viewLabel", "views")
HASH_VISUAL_KEYS_V4 = ("switchLabel", "switchIndex", "alternatives")


def _hash_core_v4(spec: dict) -> dict:
    """Bau-Kern ab specVersion 4: v3-Kern plus Ansichten je Seite und Visual-Wechsel je
    Kachel, jeweils nur, wenn sie in der Datei stehen (in JS faellt undefined weg)."""
    core = _hash_core_v3(spec)
    src = [p for p in (spec.get("pages") or []) if isinstance(p, dict)]
    for page, cp in zip(src, core.get("pages") or []):
        cp.update(_pick(page, HASH_PAGE_KEYS_V4))
        for v, cv in zip(page.get("visuals") or [], cp.get("visuals") or []):
            cv.update(_pick(v, HASH_VISUAL_KEYS_V4))
    return core


def _hash_core_legacy(spec: dict) -> dict:
    """Bau-Kern einer gehobenen v1/v2-Spec (Regeln seit Tool 0.4, unveraendert)."""
    return {
        "canvas": {"width": (spec.get("canvas") or {}).get("width"),
                   "height": (spec.get("canvas") or {}).get("height")},
        "design": {k: v for k, v in (spec.get("design") or {}).items()
                   if k not in HASH_SKIP_DESIGN},
        "zones": spec.get("zones") or {},
        "pages": [{
            "name": p.get("name"), "question": p.get("question") or "",
            # engineSource: Engine vor der kpi-Umstellung (ck -> custom), damit der
            # Hash derselbe bleibt wie im Kitchen (export.js kennt nur `engine`)
            "visuals": [{"id": v.get("id"), "kind": v.get("kind"),
                         "engine": v.get("engineSource") or v.get("engine"),
                         "title": v.get("title"),
                         "content": v.get("content") or "", "rect": v.get("rect"),
                         "roles": v.get("roles") or {},
                         "analysis": _hash_analysis(v.get("analysis")),
                         "link": v.get("link")}
                        for v in (p.get("visuals") or [])],
        } for p in (spec.get("pages") or [])],
        "fields": spec.get("fields") or [],
        "newFields": spec.get("newFields") or [],
        "links": spec.get("links") or [],
    }


def spec_hash(spec: dict) -> str:
    """FNV-1a ueber den bau-relevanten Kern.

    v3 (die Datei aus dem Tool, roh wie von `load`): gleiche Felder wie `core`
    in buildSpec (export.js), Werte wie geschrieben; reproduziert
    `meta.specHash` exakt. Ab v4 zaehlen zusaetzlich Ansichten
    (`viewGroup`, `viewLabel`, `views`) und Visual-Wechsel (`switchLabel`,
    `switchIndex`, `alternatives`); eine auf v4 gehobene v3-Datei behaelt ihren
    v3-Hash (`meta.sourceSpecVersion`). Gehobene v1/v2-Specs: alte Regeln mit
    HASH_SKIP_DESIGN, HASH_SKIP_ANALYSIS_IF_NULL und `_canon_legacy`, damit
    ihr Hash stabil bleibt."""
    src = _hash_source_version(spec)
    if src >= 4:
        return fnv1a(_canon(_hash_core_v4(spec)))
    if src >= 3:
        return fnv1a(_canon(_hash_core_v3(spec)))
    return fnv1a(_canon_legacy(_hash_core_legacy(spec)))


def spec_version(spec: dict) -> int:
    meta = spec.get("meta") or {}
    if not isinstance(meta, dict):
        raise SpecError("meta: erwartet ein Objekt, gefunden %s" % type(meta).__name__)
    if meta.get("specVersion"):
        try:
            return int(meta["specVersion"])
        except (TypeError, ValueError):
            raise SpecError("meta.specVersion ist keine Zahl: %r" % meta["specVersion"])
    return 2 if isinstance(spec.get("pages"), list) else 1


def load(path) -> dict:
    p = Path(path).expanduser()
    if not p.is_file():
        raise SpecError("Spec nicht gefunden: %s" % p)
    try:
        # utf-8-sig: eine Spec mit BOM (Editor unter Windows) ist dieselbe Spec (Review E7e)
        data = json.loads(p.read_text(encoding="utf-8-sig"))
    except UnicodeDecodeError as e:
        raise SpecError("mockup-spec.json ist kein UTF-8: %s" % e)
    except json.JSONDecodeError as e:
        raise SpecError("mockup-spec.json ist kein gueltiges JSON: %s (Zeile %d, Spalte %d)"
                        % (e.msg, e.lineno, e.colno))
    if not isinstance(data, dict):
        raise SpecError("mockup-spec.json enthaelt kein Objekt, sondern %s"
                        % type(data).__name__)
    if "zones" not in data or "canvas" not in data:
        raise SpecError("Das sieht nicht nach einer MockupKitchen-Spec aus "
                        "(zones/canvas fehlen).")
    return data


# --------------------------------------------------------------------------- #
# v1/v2 -> v3 heben
# --------------------------------------------------------------------------- #
def _analysis_for(visual: dict) -> dict:
    """Analyse-Vorgaben fuer v1/v2-Kacheln (das Tool kannte den Block noch nicht)."""
    a = dict(DEFAULT_ANALYSIS)
    a["deltaKind"] = ["abs", "rel"]
    scenario = visual.get("scenario") or ""
    for token in ("PL", "PY", "BU", "FC"):
        if re.search(r"\b%s\b" % token, scenario):
            a["deltaBasis"] = token
            break
    roles = visual.get("roles") or {}
    lead = None
    for key in MEASURE_ROLE_ORDER:
        if roles.get(key):
            lead = roles[key][0].get("name") or ""
            break
    name = lead or visual.get("title") or ""
    if LOWER_IS_BETTER.search(str(name)):
        a["polarity"] = "lower"
    return a


def normalise_variants(analysis: dict, visual: dict) -> dict:
    """`smallMultiples` und `fieldParam` auf die 0.4.1-Form bringen.

    Beide Bloecke sind entweder `None` (Variante aus) oder ein Objekt. Das Tool
    schreibt sie vollstaendig; hier werden nur fehlende Schluessel ergaenzt und
    aus den Rollen abgeleitet, was abgeleitet werden kann — damit aeltere oder
    von Hand geschriebene Specs dieselbe Form haben.
    """
    roles = visual.get("roles") or {}
    sm = analysis.get("smallMultiples")
    if isinstance(sm, dict):
        field = sm.get("field")
        if not field:                       # Rolle kennt das Feld, der Block nicht
            first = (roles.get("multiples") or [{}])[0]
            field = first.get("ref") or None
        analysis["smallMultiples"] = {"field": field}
    elif sm:                                # `true` als Kurzform
        first = (roles.get("multiples") or [{}])[0]
        analysis["smallMultiples"] = {"field": first.get("ref") or None}
    else:
        analysis["smallMultiples"] = None

    fp = analysis.get("fieldParam")
    if isinstance(fp, dict):
        out = dict(DEFAULT_FIELD_PARAM)
        out.update({k: val for k, val in fp.items() if val is not None})
        out["name"] = str(out.get("name") or DEFAULT_FIELD_PARAM["name"]).strip() \
            or DEFAULT_FIELD_PARAM["name"]
        out["role"] = out.get("role") or "category"
        if not out.get("fields"):
            out["fields"] = [f.get("ref") for f in (roles.get(out["role"]) or [])
                             if f.get("ref")]
        analysis["fieldParam"] = out
    elif fp:                                # `true` als Kurzform
        analysis["fieldParam"] = dict(
            DEFAULT_FIELD_PARAM,
            fields=[f.get("ref") for f in (roles.get("category") or []) if f.get("ref")])
    else:
        analysis["fieldParam"] = None
    return analysis


def _drill_field_ref(visual: dict):
    roles = (visual or {}).get("roles") or {}
    for key in DRILL_ROLE_ORDER:
        if roles.get(key):
            return roles[key][0].get("ref")
    return None


def _field_record(f: dict) -> dict:
    """Feld auf den v3-Steckbrief heben (leere Felder, nicht erfunden)."""
    out = {"table": f.get("table"), "name": f.get("name"),
           "kind": f.get("kind"), "ref": f.get("ref"),
           "isNew": bool(f.get("isNew"))}
    for key in ("description", "formatString", "dataType", "alias",
                "owner", "source", "target", "unit", "note"):
        out[key] = f.get(key) or ""
    out["renameInModel"] = bool(f.get("renameInModel"))
    out["confirmed"] = bool(f.get("confirmed"))
    return out


def check_version(version: int) -> None:
    """Gelesen werden 1 bis 4. Ab 5 Abbruch: ein neuerer Vertrag darf Felder anders meinen."""
    if version > SUPPORTED_SPEC_VERSION:
        raise SpecError(
            "Spec-Version %d wird von diesem Skill nicht unterstuetzt (bekannt: 1-%d). "
            "MockupKitchen ist neuer als der Skill — Skill aktualisieren, nicht raten."
            % (version, SUPPORTED_SPEC_VERSION))
    if version < 1:
        raise SpecError("Spec-Version %d ist ungueltig." % version)


# Schluessel, die nur die Arbeitsform von upgrade() traegt; sie stehen nicht im Vertrag
INTERNAL_META_KEYS = ("sourceSpecVersion",)
INTERNAL_VISUAL_KEYS = ("engineSource", "kpiCardWarnings")


def upgrade_file(raw: dict) -> dict:
    """Datei mit specVersion 3 oder 4 in der v4-Form des Vertrags (tiefe Kopie).

    v3 -> v4 aendert keine Bedeutung: alle v3-Felder gibt es in v4 unveraendert, v4
    schreibt nur `meta.specVersion: 4` und zaehlt Ansichten und Visual-Wechsel zum
    Hash. Der Hash einer gehobenen v3-Datei bleibt der v3-Hash (er steht in der Datei
    und im gebauten Bericht). v1/v2 haben keine Dateiform in v4 (siehe upgrade())."""
    version = spec_version(raw)
    check_version(version)
    if version < 3:
        raise SpecError("upgrade_file() hebt nur specVersion 3 und 4; v1/v2 laufen ueber upgrade().")
    doc = json.loads(json.dumps(raw))
    meta = doc.setdefault("meta", {})
    if not isinstance(meta, dict):
        raise SpecError("meta: erwartet ein Objekt, gefunden %s" % type(meta).__name__)
    meta["specVersion"] = SUPPORTED_SPEC_VERSION
    for k in INTERNAL_META_KEYS:
        meta.pop(k, None)
    return doc


def upgrade(raw: dict, page_name_override=None) -> dict:
    """Liefert die innere Arbeitsform (v4). v4 und v3 tragen dieselben Felder und
    werden nur ergaenzt, v1/v2 werden aufgebaut."""
    version = spec_version(raw)
    check_version(version)

    spec = json.loads(json.dumps(raw))          # tiefe Kopie, Original bleibt
    # v3/v4: Hash aus der Datei, wie sie ist (vor jeder Normalisierung), wie buildSpec ihn rechnet
    raw_hash = spec_hash(raw) if version >= 3 else None
    meta = dict(spec.get("meta") or {})
    canvas = spec.get("canvas") or {}
    zones = spec.get("zones") or {}
    ui_scale = float(canvas.get("uiScale") or 1) or 1.0

    design = dict(DEFAULT_DESIGN)
    design.update({k: v for k, v in (spec.get("design") or {}).items() if v is not None})
    if not (spec.get("design") or {}).get("fontScale"):
        design["fontScale"] = ui_scale
    design["fontScale"] = float(design["fontScale"] or 1) or 1.0
    normalise_design(design)
    # ab Tool 0.4.3; fehlt der Block, bleibt er fehlend (alte Ausgaben unveraendert)
    typo = normalise_typography(design.get("typography"))
    if typo:
        design["typography"] = typo
    else:
        design.pop("typography", None)

    # ---- Seiten ---------------------------------------------------------- #
    if version >= 2:
        pages = []
        for i, p in enumerate(spec.get("pages") or []):
            page = {
                "id": p.get("id") or "p%d" % (i + 1),
                "index": int(p.get("index") or i + 1),
                "name": p.get("name") or "Seite %d" % (i + 1),
                "question": p.get("question") or "",
                "notes": p.get("notes") or "",
                "contentRect": p.get("contentRect") or zones.get("content") or {},
                "visuals": p.get("visuals") or [],
                "layoutTree": p.get("layoutTree"),
                "role": p.get("role") if p.get("role") in PAGE_ROLES else "nav",
            }
            # Herkunft aus dem Bericht (Kitchen 0.6, mockup-live/CONTRACT.md). Nur wenn
            # gesetzt; zaehlt nicht im Spec-Hash (der kennt je Seite nur Name, Frage, Kacheln).
            if isinstance(p.get("pbir"), dict) and p["pbir"].get("page"):
                page["pbir"] = p["pbir"]
            # Gerahmt aus einer Seite des Berichts (Vertrag 4.x, Kitchen „In DatenWG-Standards
            # bringen"): neue Seite neben der Originalseite, nicht im Spec-Hash
            if isinstance(p.get("framedFrom"), dict) and p["framedFrom"].get("name"):
                page["framedFrom"] = p["framedFrom"]
            # Pixelraster je Seite (Tool 0.13.0): nur Hinweis, nicht im Spec-Hash
            if p.get("pixelFree") is True:
                page["pixelFree"] = True
            if isinstance(p.get("pixelExact"), bool):
                page["pixelExact"] = p["pixelExact"]
            # Ansichten einer Seite (Tool 0.8.0): der Konverter meldet daraus VIEW_SWITCH
            for key in ("viewGroup", "viewLabel", "views"):
                if p.get(key):
                    page[key] = p[key]
            pages.append(page)
        links = spec.get("links") or []
    else:
        name = page_name_override or (spec.get("page") or {}).get("name") or "Seite"
        pages = [{
            "id": "p1", "index": 1, "name": name, "question": "",
            "notes": (spec.get("page") or {}).get("notes") or "",
            "contentRect": zones.get("content") or {},
            "visuals": spec.get("visuals") or [],
            "layoutTree": spec.get("layoutTree"),
        }]
        links = []
        filt = zones.get("filter")
        if filt and not filt.get("mode"):
            filt["mode"] = filt.get("side") or "right"

    if not pages:
        pages = [{"id": "p1", "index": 1, "name": page_name_override or "Seite",
                  "question": "", "notes": "",
                  "contentRect": zones.get("content") or {},
                  "visuals": [], "layoutTree": None}]

    # ---- Kacheln auf v3 heben -------------------------------------------- #
    by_id = {}
    for page in pages:
        for v in page["visuals"]:
            v.setdefault("page", page["name"])
            v.setdefault("link", None)
            v.setdefault("warnings", [])
            v.setdefault("notes", "")
            v.setdefault("subtitle", "")
            v.setdefault("roles", {})
            # `customVisual` gibt es erst ab Tool 0.4; aeltere Specs kennen die
            # Engine `custom` nicht, deshalb reicht der Vorgabewert None.
            if not isinstance(v.get("customVisual"), dict):
                v["customVisual"] = None
            if version < 3:
                v.setdefault("stableId", str(v.get("id") or ""))
                v.setdefault("slug", slug(v.get("title") or v.get("kind") or "Kachel"))
                v.setdefault("content", "")
                if v.get("engine") == "ck":
                    v.setdefault("chartKitchenMode", CK_ORIENTATION.get(v.get("kind")))
                else:
                    v.setdefault("chartKitchenMode", None)
                v.setdefault("chartKitchenType", None)
                v.setdefault("analysis", _analysis_for(v))
                v.setdefault("workshop", dict(DEFAULT_WORKSHOP))
            else:
                v.setdefault("content", "")
                if not isinstance(v.get("analysis"), dict):
                    v["analysis"] = dict(DEFAULT_ANALYSIS)
                if not isinstance(v.get("workshop"), dict):
                    v["workshop"] = dict(DEFAULT_WORKSHOP)
            a = dict(DEFAULT_ANALYSIS)
            a.update({k: val for k, val in (v.get("analysis") or {}).items()})
            v["analysis"] = normalise_variants(a, v)
            w = dict(DEFAULT_WORKSHOP)
            w.update({k: val for k, val in (v.get("workshop") or {}).items()})
            v["workshop"] = w
            by_id[v.get("id")] = (page, v)

    # ---- Links: drillField nachtragen ------------------------------------ #
    norm_links = []
    for l in links:
        l = dict(l)
        if l.get("kind") == "drillthrough" and not l.get("drillField"):
            src = by_id.get(l.get("fromVisual"))
            l["drillField"] = _drill_field_ref(src[1]) if src else None
        l.setdefault("drillField", None)
        norm_links.append(l)
    # v1/v2: Links aus visual.link rekonstruieren, falls die Liste fehlt
    if not norm_links:
        for page in pages:
            for v in page["visuals"]:
                link = v.get("link")
                if not link:
                    continue
                kind = "navigation" if v.get("kind") == "button" else "drillthrough"
                norm_links.append({
                    "fromVisual": v.get("id"), "fromPage": page["name"],
                    "toPage": link.get("pageName"), "toPageId": link.get("pageId"),
                    "kind": kind,
                    "drillField": None if kind == "navigation" else _drill_field_ref(v),
                })

    # ---- Felder / Steckbriefe -------------------------------------------- #
    model = spec.get("model") or {}
    fields = spec.get("fields")
    if not isinstance(fields, list) or not fields:
        seen = {}
        for page in pages:
            for v in page["visuals"]:
                for role_fields in (v.get("roles") or {}).values():
                    for f in role_fields:
                        seen[f.get("ref")] = f
        for s in ((zones.get("filter") or {}).get("slicers") or []):
            seen[s.get("ref")] = s
        base = {f.get("ref"): f for f in (model.get("usedFields") or [])}
        fields = [_field_record(dict(base.get(ref, {}), **f)) for ref, f in seen.items()]
    else:
        fields = [_field_record(f) for f in fields]

    new_fields = []
    used_refs = {f["ref"] for f in fields}
    for f in (spec.get("newFields") or []):
        nf = dict(f)
        for key in ("description", "unit", "target", "owner", "source", "openQuestion"):
            nf[key] = nf.get(key) or ""
        nf["used"] = bool(nf.get("used")) or nf.get("ref") in used_refs
        new_fields.append(nf)

    # ---- Slicer: default ergaenzen --------------------------------------- #
    filt = zones.get("filter")
    if filt:
        for s in (filt.get("slicers") or []):
            s.setdefault("default", None)

    # ---- Issues ----------------------------------------------------------- #
    issues = spec.get("issues")
    if not isinstance(issues, list):
        issues = []
        for page in pages:
            for v in page["visuals"]:
                for w in (v.get("warnings") or []):
                    code = ("ROLE_EMPTY" if str(w).startswith("Pflichtrolle")
                            else "ANTI_PATTERN")
                    level = "error" if (code == "ROLE_EMPTY"
                                        and v.get("engine") == "native") else "warn"
                    issues.append({"level": level, "code": code, "text": w,
                                   "page": page["name"], "visual": v.get("id")})
            if not (page.get("question") or "").strip():
                issues.append({"level": "info", "code": "PAGE_NO_QUESTION",
                               "text": "Seite ohne Fragestellung / Kernbotschaft",
                               "page": page["name"], "visual": None})
        for w in (spec.get("warnings") or []):
            if not any(i["text"] in str(w) for i in issues):
                issues.append({"level": "warn", "code": "EMPTY_TILE", "text": str(w),
                               "page": None, "visual": None})
    else:
        issues = [dict(i, page=i.get("page"), visual=i.get("visual")) for i in issues]

    warnings = spec.get("warnings")
    if not isinstance(warnings, list):
        warnings = [(("Seite „%s\": " % i["page"]) if i.get("page") else "") + i["text"]
                    for i in issues if i.get("level") != "info"]

    report = dict(DEFAULT_REPORT)
    report["name"] = meta.get("name") or ""
    report.update({k: v for k, v in (spec.get("report") or {}).items() if v is not None})

    out = {
        "sourceVersion": version,
        "version": SUPPORTED_SPEC_VERSION,
        "meta": meta,
        "report": report,
        "canvas": canvas,
        "uiScale": ui_scale,
        "spacing": spec.get("spacing") or {},
        "design": design,
        "zones": zones,
        "pages": pages,
        "links": norm_links,
        "model": model,
        "fields": fields,
        "newFields": new_fields,
        "issues": issues,
        "warnings": warnings,
    }
    # Tool 0.7.0: App-Vorgaben (meta.target = app). Der Konverter liest daraus die
    # gespeicherten Filter, wenn die Chip-Zeile fehlt; das Schema prueft den Block mit.
    if isinstance(spec.get("app"), dict):
        out["app"] = spec["app"]
    meta["sourceSpecVersion"] = version
    meta["specVersion"] = SUPPORTED_SPEC_VERSION
    meta.setdefault("name", "Mockup")
    meta.setdefault("lang", "de")
    # Bau-Hash: nachgerechnet, nicht abgeschrieben. Er kommt in die Annotation
    # `mockup-spec-hash` und ins Sollbild, damit eine Handkorrektur an der Spec den
    # naechsten Delta-Lauf ausloest. `meta.specHash` bleibt, wie er in der Datei steht.
    out["specHashComputed"] = raw_hash or spec_hash(out)
    if not meta.get("specHash"):
        meta["specHash"] = out["specHashComputed"]
    # Nur beim Ziel "ibcs" (kpi_card_target) und erst NACH dem Hash: `kpi` mit engine ck
    # wird zum Custom Visual ibcsKpiCard. Der Hash bleibt derselbe (er kennt `engine`).
    # Weil der Live-Runner dieselbe upgrade()-Funktion nutzt, sieht er die Kachel
    # ebenfalls als `custom` und spielt die erzeugte visual.json ein.
    # Vorgabe ab Tool 0.7.0 ist "ck": die Kachel bleibt ein ChartKitchen-Slot (`cards`).
    to_ibcs = kpi_card_target() == "ibcs"
    for page in pages:
        for v in page["visuals"]:
            if to_ibcs and v.get("kind") == "kpi" and v.get("engine") == "ck":
                cv, warn = kpi_custom_visual(v)
                v["engineSource"] = "ck"
                v["engine"] = "custom"
                v["customVisual"] = cv
                v["chartKitchenMode"] = None
                v["kpiCardWarnings"] = warn
    return out


def add_only(nspec: dict) -> bool:
    """Stand aus einem bestehenden Projekt (Vertrag 4.x, `meta.addOnly`): nur neue Seiten
    anlegen; vorhandene Seiten, das berichtsweite Theme und die Berichtseinstellungen nie
    aendern. Gilt auch ohne das Feld, wenn eine Seite aus dem Bericht stammt (`pbir`) oder
    aus einer Seite des Berichts gerahmt wurde (`framedFrom`), wie addOnlyOf() im Tool.
    `meta.addOnly: false` schaltet das ab: so schreibt der Live-Modus die Spec, wenn er am
    eigenen PBIP mit Sicherung arbeitet und eingelesene Seiten bearbeitbar bleiben sollen."""
    meta = nspec.get("meta") or {}
    if meta.get("addOnly") is True:
        return True
    if meta.get("addOnly") is False:
        return False
    return any(isinstance(p, dict) and (p.get("pbir") or p.get("framedFrom"))
               for p in nspec.get("pages") or [])


def kept_page(nspec: dict, page: dict) -> bool:
    """Seite, die es im Bericht schon gibt und die bei addOnly unveraendert bleibt: aus dem
    Bericht eingelesen (`pbir`) und nicht gerahmt. Gerahmte Seiten sind neue Seiten."""
    return add_only(nspec) and bool(page.get("pbir")) and not page.get("framedFrom")


def check_file(raw: dict) -> list:
    """Schema-Pruefung der Datei VOR dem Heben (v3/v4, Review E7f): ein falscher Typ
    (`meta` als Text, `pages` als Zahl …) wird ein Befund mit Feldpfad statt eines
    Tracebacks in upgrade(). v1/v2 haben keine Dateiform im Vertrag; sie werden nach
    upgrade() an der Arbeitsform geprueft (leere Liste hier)."""
    if spec_version(raw) < 3:
        return []
    return validate(upgrade_file(raw))


def build_hash(nspec: dict) -> str:
    """Hash, der fuer Annotation und Delta-Lauf zaehlt (nachgerechnet)."""
    return nspec.get("specHashComputed") or (nspec.get("meta") or {}).get("specHash") or ""


def hash_mismatch(nspec: dict):
    """(gerechnet, eingetragen), wenn eine v3-Spec einen specHash traegt, der
    nicht zum Inhalt passt; sonst None. v1/v2 bleiben aussen vor: ihr Hash
    stammt aus aelteren Tool-Staenden mit anderem Kern."""
    given = (nspec.get("meta") or {}).get("specHash")
    calc = nspec.get("specHashComputed")
    if nspec.get("sourceVersion", 0) >= 3 and given and calc and given != calc:
        return calc, given
    return None


def as_document(nspec: dict) -> dict:
    """Die gehobene Spec in der Form, wie sie das Schema erwartet (ohne die
    Schluessel der Arbeitsform, siehe INTERNAL_*_KEYS)."""
    meta = {k: v for k, v in (nspec.get("meta") or {}).items() if k not in INTERNAL_META_KEYS}
    meta["specVersion"] = SUPPORTED_SPEC_VERSION
    pages = []
    for p in nspec["pages"]:
        p = dict(p)
        p["visuals"] = [{k: v for k, v in vis.items() if k not in INTERNAL_VISUAL_KEYS}
                        if isinstance(vis, dict) else vis for vis in (p.get("visuals") or [])]
        pages.append(p)
    zones = nspec["zones"]
    header = (zones or {}).get("header")
    if isinstance(header, dict) and "logo" in header:
        # v1 (Tool 0.1) kannte nur logo: true/false; der Vertrag kennt logoPos (wie migrate() im Tool)
        header = {k: v for k, v in header.items() if k != "logo"}
        header.setdefault("logoPos", "none" if nspec["zones"]["header"]["logo"] is False else "left")
        zones = dict(zones, header=header)
    return {
        "meta": meta, "report": nspec["report"], "canvas": nspec["canvas"],
        "spacing": nspec["spacing"], "design": nspec["design"], "zones": zones,
        "pages": pages, "links": nspec["links"], "model": nspec["model"],
        "fields": nspec["fields"], "newFields": nspec["newFields"],
        "issues": nspec["issues"], "warnings": nspec["warnings"],
        **({"app": nspec["app"]} if isinstance(nspec.get("app"), dict) else {}),
    }


def file_document(raw: dict, nspec: dict) -> dict:
    """Was gegen das Schema geprueft wird: v3/v4 die Datei selbst in v4-Form (so
    bleibt der Vertrag geschlossen, auch fuer Schluessel, die upgrade() nicht
    uebernimmt); v1/v2 die aufgebaute Arbeitsform."""
    if spec_version(raw) >= 3:
        return upgrade_file(raw)
    return as_document(nspec)


# --------------------------------------------------------------------------- #
# Validierung
# --------------------------------------------------------------------------- #
def _type_ok(value, expected) -> bool:
    types = expected if isinstance(expected, list) else [expected]
    for t in types:
        if t == "object" and isinstance(value, dict):
            return True
        if t == "array" and isinstance(value, list):
            return True
        if t == "string" and isinstance(value, str):
            return True
        if t == "integer" and isinstance(value, int) and not isinstance(value, bool):
            return True
        if t == "number" and isinstance(value, (int, float)) and not isinstance(value, bool):
            return True
        if t == "boolean" and isinstance(value, bool):
            return True
        if t == "null" and value is None:
            return True
    return False


def _resolve(root: dict, ref: str) -> dict:
    node = root
    for part in ref.lstrip("#/").split("/"):
        if not part:
            continue
        node = node[part]
    return node


def _check(value, schema: dict, root: dict, path: str, out: list) -> None:
    """Kompakter Validator fuer die im Schema benutzten Konstrukte."""
    if "$ref" in schema:
        _check(value, _resolve(root, schema["$ref"]), root, path, out)
        return
    for sub in schema.get("allOf") or []:
        _check(value, sub, root, path, out)
    if "type" in schema and not _type_ok(value, schema["type"]):
        want = schema["type"]
        out.append("%s: erwartet %s, gefunden %s"
                   % (path, want if isinstance(want, str) else "/".join(want),
                      "null" if value is None else type(value).__name__))
        return
    if "enum" in schema and value not in schema["enum"]:
        out.append("%s: %r ist nicht erlaubt (erlaubt: %s)"
                   % (path, value, ", ".join(repr(e) for e in schema["enum"])))
        return
    if "const" in schema and value != schema["const"]:
        out.append("%s: erwartet %r" % (path, schema["const"]))
        return
    if isinstance(value, str):
        if "minLength" in schema and len(value) < schema["minLength"]:
            out.append("%s: darf nicht leer sein" % path)
        if "pattern" in schema and not re.search(schema["pattern"], value):
            out.append("%s: %r passt nicht zum Muster %s"
                       % (path, value, schema["pattern"]))
    if isinstance(value, (int, float)) and not isinstance(value, bool):
        if "minimum" in schema and value < schema["minimum"]:
            out.append("%s: %s ist kleiner als %s" % (path, value, schema["minimum"]))
        if "maximum" in schema and value > schema["maximum"]:
            out.append("%s: %s ist groesser als %s" % (path, value, schema["maximum"]))
    if isinstance(value, list):
        if "minItems" in schema and len(value) < schema["minItems"]:
            out.append("%s: braucht mindestens %d Eintrag/Eintraege"
                       % (path, schema["minItems"]))
        item_schema = schema.get("items")
        if item_schema:
            for i, item in enumerate(value):
                _check(item, item_schema, root, "%s[%d]" % (path, i), out)
    if isinstance(value, dict):
        for key in schema.get("required") or []:
            if key not in value or value[key] is None:
                out.append("%s.%s fehlt" % (path, key) if path else "%s fehlt" % key)
        props = schema.get("properties") or {}
        for key, sub in props.items():
            if key in value:
                _check(value[key], sub, root, ("%s.%s" % (path, key)) if path else key, out)
        patterns = schema.get("patternProperties") or {}
        extra = schema.get("additionalProperties", True)
        for key in value:
            if key in props:
                continue
            where = ("%s.%s" % (path, key)) if path else key
            hits = [sub for pat, sub in patterns.items() if re.search(pat, key)]
            for sub in hits:
                _check(value[key], sub, root, where, out)
            if hits:
                continue
            if extra is False:
                out.append("%s: Feld ist im Vertrag nicht vorgesehen (eigene Erweiterungen "
                           "nur mit Praefix x-)" % where)
            elif isinstance(extra, dict):
                _check(value[key], extra, root, where, out)


def validate(document: dict, schema_path=None) -> list:
    """Liste von Meldungen; leere Liste = in Ordnung."""
    path = Path(schema_path or SCHEMA_PATH)
    if not path.is_file():
        return ["Schema nicht gefunden: %s" % path]
    schema = json.loads(path.read_text(encoding="utf-8"))
    try:
        if os.environ.get("MOCKUP_NO_JSONSCHEMA"):           # fuer die Tests
            raise ImportError
        import jsonschema                                    # optional
    except ImportError:
        out: list = []
        _check(document, schema, schema, "", out)
        return out
    validator = jsonschema.Draft202012Validator(schema)
    msgs = []
    for err in sorted(validator.iter_errors(document), key=lambda e: list(e.path)):
        where = "".join("[%d]" % p if isinstance(p, int) else ".%s" % p
                        for p in err.path).lstrip(".")
        msgs.append("%s: %s" % (where or "(Wurzel)", err.message))
    return msgs


# --------------------------------------------------------------------------- #
# Ansichten und Visual-Wechsel (Tool 0.8.0/0.8.1, gebaut ab specVersion 4)
# --------------------------------------------------------------------------- #
# Native Gegenstuecke je Kachel-Typ (Quelle: assets/mockup/catalog.js, `native` je Typ):
# (Visual-Typ, {Rolle: Bucket}). Gebraucht fuer weitere Fassungen einer Kachel, denn
# `visuals[].alternatives` tragen Typ und Rollen, aber keine Buckets. run_tests.py prueft
# die Tabelle gegen catalog.js, wenn das Kitchen-Repo daneben liegt.
NATIVE_OF_KIND = {
    "columns": ("clusteredColumnChart", {"category": "Category", "ac": "Y", "ref": "Y"}),
    "kombi": ("clusteredColumnChart", {"category": "Category", "ac": "Y", "ref": "Y"}),
    "colline": ("lineClusteredColumnComboChart", {"category": "Category", "ac": "Y", "ref": "Y2"}),
    "absvar": ("clusteredColumnChart", {"category": "Category", "ac": "Y"}),
    "relvar": ("clusteredColumnChart", {"category": "Category", "ac": "Y"}),
    "bars": ("clusteredBarChart", {"category": "Category", "ac": "Y", "ref": "Y"}),
    "barskombi": ("clusteredBarChart", {"category": "Category", "ac": "Y", "ref": "Y"}),
    "bullet": ("clusteredBarChart", {"category": "Category", "ac": "Y", "ref": "Y"}),
    "tornado": ("clusteredBarChart", {"category": "Category", "ac": "Y", "ref": "Y"}),
    "dotplot": ("clusteredBarChart", {"category": "Category", "ac": "Y", "ref": "Y"}),
    "pareto": ("lineClusteredColumnComboChart", {"category": "Category", "ac": "Y"}),
    "stackcol": ("columnChart", {"category": "Category", "series": "Series", "ac": "Y"}),
    "stackbar": ("barChart", {"category": "Category", "series": "Series", "ac": "Y"}),
    "line": ("lineChart", {"category": "Category", "ac": "Y", "ref": "Y"}),
    "slope": ("lineChart", {"category": "Category", "ac": "Y", "ref": "Y"}),
    "fan": ("lineChart", {"category": "Category", "ac": "Y", "ref": "Y"}),
    "zchart": ("lineChart", {"category": "Category", "ac": "Y"}),
    "multiples": ("clusteredColumnChart", {"category": "Category", "series": "Rows", "ac": "Y", "ref": "Y"}),
    "area": ("areaChart", {"category": "Category", "ac": "Y", "series": "Series"}),
    "areastack": ("areaChart", {"category": "Category", "series": "Series", "ac": "Y"}),
    "cumline": ("lineChart", {"category": "Category", "ac": "Y", "ref": "Y"}),
    "lineidx": ("lineChart", {"category": "Category", "series": "Series", "ac": "Y"}),
    "waterfall": ("waterfallChart", {"category": "Category", "ac": "Y"}),
    "bridge": ("waterfallChart", {"category": "Category", "ac": "Y"}),
    "tree": ("decompositionTreeVisual", {"ac": "Analyze", "category": "ExplainBy", "subcategory": "ExplainBy"}),
    "heatmap": ("pivotTable", {"category": "Rows", "subcategory": "Columns", "ac": "Values"}),
    "scatter": ("scatterChart", {"category": "Category", "x": "X", "y": "Y", "size": "Size"}),
    "bubshare": ("scatterChart", {"category": "Category", "x": "X", "y": "Y", "size": "Size"}),
    "kpi": ("card", {"indicator": "Values"}),
    "card": ("card", {"indicator": "Values"}),
    "multirow": ("multiRowCard", {"values": "Values"}),
    "table": ("tableEx", {"rows": "Values", "ac": "Values", "ref": "Values"}),
    "ckmatrix": ("pivotTable", {"rows": "Rows", "columns": "Columns", "ac": "Values", "ref": "Values"}),
    "sparktable": ("tableEx", {"rows": "Values", "ac": "Values"}),
    "matrix": ("pivotTable", {"rows": "Rows", "columns": "Columns", "values": "Values"}),
    "gauge": ("gauge", {"indicator": "Y", "goal": "TargetValue"}),
    "ncolumn": ("clusteredColumnChart", {"category": "Category", "series": "Series", "values": "Y"}),
    "nbar": ("clusteredBarChart", {"category": "Category", "series": "Series", "values": "Y"}),
    "nline": ("lineChart", {"category": "Category", "series": "Series", "values": "Y"}),
    "ndonut": ("donutChart", {"category": "Category", "ac": "Y"}),
    "pie": ("pieChart", {"category": "Category", "ac": "Y"}),
    "treemap": ("treemap", {"category": "Group", "ac": "Values"}),
    "decomp": ("decompositionTreeVisual", {"ac": "Analyze", "category": "ExplainBy"}),
    "map": ("map", {"category": "Category", "size": "Size"}),
}

# Rollen, die eine Kennzahl tragen (Feldart, wenn eine Fassung ein Feld bindet, das
# sonst nirgends in der Spec steht)
MEASURE_ROLES = ("ac", "ref", "fc", "values", "indicator", "goal", "x", "y", "size",
                 "share")
# Engines, deren weitere Fassungen der Konverter als Visual baut (Custom Visuals
# brauchen GUID und Buckets aus dem Katalog: bleiben To-do)
ALT_ENGINES = ("native", "ck", "deneb")


def tile_versions(visual: dict) -> list:
    """Fassungen einer Kachel mit Visual-Wechsel in der Reihenfolge des Schalters.

    `alternatives` sind die anderen Fassungen in Reihenfolge, `switchIndex` die Stelle
    der gezeigten (wie altList() in appmode.js). Liefert
    [{"n": 1.., "label", "current": bool, "alt": dict oder None}], leer ohne Wechsel."""
    alts = [a for a in ((visual or {}).get("alternatives") or []) if isinstance(a, dict)]
    if not alts:
        return []
    try:
        ix = int(visual.get("switchIndex") or 0)
    except (TypeError, ValueError):
        ix = 0
    ix = max(0, min(ix, len(alts)))
    rows = [{"label": str(a.get("label") or a.get("kind") or "?"), "alt": a} for a in alts]
    rows.insert(ix, {"label": str(visual.get("switchLabel") or display_name(visual)),
                     "alt": None})
    return [dict(r, n=i + 1, current=r["alt"] is None) for i, r in enumerate(rows)]


def alternative_visual(visual: dict, version: dict, field_kinds: dict) -> dict:
    """Weitere Fassung einer Kachel als eigene Kachel in der Arbeitsform (gleiches
    Rechteck, ID `<id>_v<n>`). Analyse-Vorgaben der Kachel gelten weiter, ohne Small
    Multiples und Feldparameter (die haengen an Rollen der gezeigten Fassung)."""
    a = version["alt"] or {}
    roles = {}
    for key, refs in (a.get("roles") or {}).items():
        out = []
        for ref in refs or []:
            ref = str(ref.get("ref") if isinstance(ref, dict) else ref)
            table, _, name = ref.partition(".")
            kind = field_kinds.get(ref) or ("measure" if key in MEASURE_ROLES else "column")
            out.append({"table": table, "name": name, "kind": kind, "ref": ref,
                        "isNew": False})
        if out:
            roles[key] = out
    engine = a.get("engine") or "native"
    native = None
    nat = NATIVE_OF_KIND.get(a.get("kind"))
    if nat and engine in ("native", "ck"):
        buckets = {}
        for role, bucket in nat[1].items():
            for f in roles.get(role) or []:
                buckets.setdefault(bucket, []).append(
                    {"ref": f["ref"], "kind": f["kind"], "isNew": False})
        native = {"type": nat[0], "buckets": buckets}
    analysis = dict(DEFAULT_ANALYSIS)
    analysis.update(visual.get("analysis") or {})
    analysis.update(smallMultiples=None, fieldParam=None)
    title = str(a.get("title") or "")
    vid = "%s_v%d" % (visual.get("id"), version["n"])
    return {
        "id": vid, "stableId": "%s_v%d" % (visual.get("stableId") or visual.get("id"),
                                           version["n"]),
        "slug": slug(title or version["label"]), "page": visual.get("page"),
        "kind": a.get("kind"), "label": version["label"], "engine": engine,
        "chartKitchenType": None,
        "chartKitchenMode": a.get("chartKitchenMode") if engine == "ck" else None,
        "native": native, "customVisual": None,
        "title": title, "titleShown": bool(title),
        "displayName": title or version["label"], "subtitle": "", "content": "",
        "scenario": visual.get("scenario"), "analysis": analysis,
        "workshop": dict(visual.get("workshop") or DEFAULT_WORKSHOP),
        "typography": visual.get("typography"), "interaction": visual.get("interaction"),
        "rect": dict(visual.get("rect") or {}), "roles": roles, "notes": "",
        "link": None, "warnings": [],
        "altOf": visual.get("id"), "altN": version["n"], "altLabel": version["label"],
    }


def view_switch(page: dict) -> list:
    """Ansichten der Seite fuer den Schalter im Kopfband: [{"n", "label", "page",
    "current"}], leer ohne Ansichten (Tool 0.8.0: jede Ansicht ist eine eigene Seite)."""
    views = [v for v in ((page or {}).get("views") or []) if isinstance(v, dict)]
    if len(views) < 2 or not page.get("viewGroup"):
        return []
    return [{"n": i + 1, "label": str(v.get("label") or v.get("name") or ""),
             "page": str(v.get("name") or ""), "current": v.get("name") == page.get("name")}
            for i, v in enumerate(views)]


# --------------------------------------------------------------------------- #
# Pixelraster (canvas.pixel, visuals[].cell), KONZEPT-PIXELRASTER.md Stufe 2
# --------------------------------------------------------------------------- #
def pixel_block(nspec: dict):
    """`canvas.pixel` im Rastermodus, sonst None."""
    px = (nspec.get("canvas") or {}).get("pixel")
    return px if isinstance(px, dict) and px.get("mode") == "lattice" else None


def pixel_exact(nspec: dict) -> bool:
    """Raster exakt geloest (`canvas.pixel.exact`): dann gilt Toleranz 0."""
    px = pixel_block(nspec)
    return bool(px and px.get("exact"))


def lattice_line(num: int, den: int, pitch: int) -> int:
    """Linie L(num/den) = floor((2·num·P + den) / (2·den)), reine Ganzzahl-Arithmetik
    wie `line()` in assets/mockup/pixelgrid.js. Python-round() waere falsch
    (Bankers Rounding)."""
    a, b = 2 * int(num) * int(pitch) + int(den), 2 * int(den)
    if b < 0:
        a, b = -a, -b
    return a // b


def cell_rect(cell: dict, pixel: dict, content: dict):
    """Rechteck einer Kachel aus ihren Bruechen (`visuals[].cell`) und dem Raster,
    wie `placeFrac()`/`layout()` in pixelgrid.js: x = content.x + L(a),
    w = L(b) - L(a) - g (mindestens 8). None, wenn Angaben fehlen."""
    try:
        n = int(pixel["n"])
        P = {"x": int(round(float(pixel["pitchX"]) * n)),
             "y": int(round(float(pixel["pitchY"]) * n))}
        g = int(pixel["gutter"])
        out = {}
        for axis, pos, size in (("x", "x", "w"), ("y", "y", "h")):
            (a0, d0), (a1, d1) = cell[axis]
            l0 = lattice_line(a0, d0, P[axis])
            l1 = lattice_line(a1, d1, P[axis])
            out[pos] = int(content[pos]) + l0
            out[size] = max(8, l1 - l0 - g)
        return out
    except (KeyError, TypeError, ValueError, ZeroDivisionError):
        return None


def resnap(nspec: dict) -> dict:
    """`--resnap`: Rechtecke aller Kacheln mit `cell` aus `canvas.pixel` und dem
    Inhaltsbereich der Seite neu rechnen, statt `rect` zu uebernehmen.
    Aendert nspec. Liefert {"pixel": bool, "cells": n, "moved": [...], "without": [...]}."""
    px = pixel_block(nspec)
    out = {"pixel": bool(px), "cells": 0, "moved": [], "without": []}
    if not px:
        return out
    for p in nspec.get("pages") or []:
        content = p.get("contentRect") or (nspec.get("zones") or {}).get("content") or {}
        for v in p.get("visuals") or []:
            cell = v.get("cell")
            new = cell_rect(cell, px, content) if isinstance(cell, dict) else None
            if new is None:
                out["without"].append("%s/%s" % (p.get("name"), v.get("id")))
                continue
            out["cells"] += 1
            old = v.get("rect") or {}
            if any(old.get(k) != new[k] for k in ("x", "y", "w", "h")):
                out["moved"].append({"page": p.get("name"), "id": v.get("id"),
                                     "from": {k: old.get(k) for k in ("x", "y", "w", "h")},
                                     "to": dict(new)})
            v["rect"] = new
    return out


def structural_warnings(nspec: dict) -> list:
    """R19 (Review 09.10.), Warnungen statt Abbruch: Kachel ausserhalb des
    Inhaltsbereichs der Seite (1 px Toleranz) und Ueberlappung zweier Kacheln."""
    out = []

    def box(r):
        if not isinstance(r, dict) or not all(isinstance(r.get(k), (int, float))
                                              for k in ("x", "y", "w", "h")):
            return None
        return r["x"], r["y"], r["x"] + r["w"], r["y"] + r["h"]

    for p in nspec["pages"]:
        cr = box(p.get("contentRect") or (nspec.get("zones") or {}).get("content"))
        tiles = [(v.get("id"), box(v.get("rect"))) for v in (p.get("visuals") or [])]
        tiles = [(i, b) for i, b in tiles if b]
        for vid, b in tiles:
            if cr and (b[0] < cr[0] - 1 or b[1] < cr[1] - 1 or b[2] > cr[2] + 1 or b[3] > cr[3] + 1):
                out.append("Seite „%s\": „%s\" ragt aus dem Inhaltsbereich (%d/%d bis %d/%d, "
                           "Inhalt %d/%d bis %d/%d)." % ((p.get("name"), vid) + tuple(b) + tuple(cr)))
        for i, (a_id, a) in enumerate(tiles):
            for b_id, b in tiles[i + 1:]:
                if min(a[2], b[2]) - max(a[0], b[0]) > 1 and min(a[3], b[3]) - max(a[1], b[1]) > 1:
                    out.append("Seite „%s\": „%s\" und „%s\" ueberlappen sich."
                               % (p.get("name"), a_id, b_id))
    return out


def structural_errors(nspec: dict) -> list:
    """Regeln, die ein JSON-Schema nicht ausdruecken kann."""
    out = []
    seen_pages = {}
    for p in nspec["pages"]:
        name = p.get("name") or ""
        if name in seen_pages:
            out.append("pages: Seitenname „%s\" kommt mehrfach vor "
                       "(Seite %s und %s). In Power BI muss jede Seite einen "
                       "eigenen Anzeigenamen haben." % (name, seen_pages[name], p.get("index")))
        seen_pages[name] = p.get("index")
        seen_visuals = set()
        for v in p.get("visuals") or []:
            vid = v.get("id")
            if vid in seen_visuals:
                out.append("pages[%s].visuals: Visualname „%s\" kommt auf der Seite "
                           "mehrfach vor." % (p.get("index"), vid))
            seen_visuals.add(vid)
            if not re.fullmatch(r"[A-Za-z0-9_.\-]+", str(vid or "")):
                out.append("pages[%s].visuals: „%s\" ist kein brauchbarer "
                           "PBIR-Visualname (nur Buchstaben, Ziffern, _ . -)."
                           % (p.get("index"), vid))
            # Der Name des Feldparameters wird zum Tabellen- UND Spaltennamen
            # ('<Name>'[<Name>]) — Anfuehrungszeichen und Klammern zerlegen
            # sowohl das DAX als auch den PBIR-Feldverweis `Tabelle.Feld`.
            fp = (v.get("analysis") or {}).get("fieldParam")
            if isinstance(fp, dict):
                name = str(fp.get("name") or "")
                if not name.strip():
                    out.append("pages[%s].visuals: „%s\" hat einen Feldparameter "
                               "ohne Namen." % (p.get("index"), vid))
                elif re.search(r"[\'\"\[\]\.]", name):
                    out.append("pages[%s].visuals: Feldparameter-Name „%s\" (%s) "
                               "enthaelt ' \" [ ] oder . — daraus laesst sich kein "
                               "Tabellenname und kein Feldverweis Tabelle.Feld "
                               "bauen." % (p.get("index"), name, vid))
            if v.get("engine") == "custom":
                cv = v.get("customVisual")
                if not isinstance(cv, dict) or not cv.get("guid"):
                    out.append("pages[%s].visuals: „%s\" hat engine „custom\", "
                               "aber keinen `customVisual`-Block mit `guid`. Ohne GUID "
                               "laesst sich kein Visual bauen."
                               % (p.get("index"), vid))
                elif not re.fullmatch(r"[A-Za-z0-9]+", str(cv.get("guid"))):
                    out.append("pages[%s].visuals: `customVisual.guid` „%s\" ist keine "
                               "PBIR-Visual-GUID (nur Buchstaben und Ziffern)."
                               % (p.get("index"), cv.get("guid")))
    # Slicer: dasselbe Feld zweimal im Filterbereich (Review E7c). Das Tool laesst es nicht
    # zu; aus einer Handkorrektur wuerden zwei Slicer mit gleicher Wirkung.
    filt = (nspec.get("zones") or {}).get("filter") or {}
    seen_refs = set()
    for s_ in (filt.get("slicers") or []) if isinstance(filt, dict) else []:
        ref = (s_ or {}).get("ref") if isinstance(s_, dict) else None
        if ref and ref in seen_refs:
            out.append("zones.filter.slicers: Feld „%s\" steht zweimal im Filterbereich." % ref)
        seen_refs.add(ref)
    names = {p.get("name") for p in nspec["pages"]}
    by_id = {str(p.get("id")): p.get("name") for p in nspec["pages"] if p.get("id")}
    for l in nspec["links"]:
        if l.get("toPage") not in names:
            out.append("links: Ziel „%s\" ist keine Seite im Mockup." % l.get("toPage"))
        if l.get("fromPage") not in names:
            out.append("links: Quelle „%s\" ist keine Seite im Mockup." % l.get("fromPage"))
        # R19 (Review 09.10.): toPageId muss zur Seite passen, nicht nur der Name
        tid = l.get("toPageId")
        if tid and by_id and str(tid) not in by_id:
            out.append("links: toPageId „%s\" (Ziel „%s\") ist keine Seiten-ID im Mockup."
                       % (tid, l.get("toPage")))
        elif tid and by_id and by_id.get(str(tid)) != l.get("toPage"):
            out.append("links: toPageId „%s\" gehört zur Seite „%s\", nicht zu „%s\"."
                       % (tid, by_id.get(str(tid)), l.get("toPage")))
    # R19: Kacheln liegen auf der Seite (Rechteck innerhalb des Canvas)
    cw = (nspec.get("canvas") or {}).get("width")
    ch = (nspec.get("canvas") or {}).get("height")
    if isinstance(cw, (int, float)) and isinstance(ch, (int, float)):
        for p in nspec["pages"]:
            for v in p.get("visuals") or []:
                r = v.get("rect")
                if not isinstance(r, dict) or not all(isinstance(r.get(k), (int, float))
                                                      for k in ("x", "y", "w", "h")):
                    continue
                if r["x"] < 0 or r["y"] < 0 or r["x"] + r["w"] > cw or r["y"] + r["h"] > ch:
                    out.append("pages[%s].visuals: „%s\" liegt mit %s/%s/%s/%s ausserhalb "
                               "des Canvas %sx%s." % (p.get("index"), v.get("id"), r["x"],
                                                     r["y"], r["w"], r["h"], cw, ch))
    for f in nspec["fields"]:
        if "." not in str(f.get("ref") or ""):
            out.append("fields: „%s\" ist kein Feldverweis der Form Tabelle.Feld"
                       % f.get("ref"))
    return out
