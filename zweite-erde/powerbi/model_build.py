#!/usr/bin/env python3
"""Baut die Semantikmodell-Haelfte des PBIP "Second Earth" (TMDL, Daten eingebettet).

Aufruf (aus dem Repo-Wurzelordner):
    python3 -I zweite-erde/powerbi/model_build.py --out zweite-erde/powerbi/SecondEarth --name SecondEarth

Schreibt <out>/<name>.pbip, <out>/<name>.SemanticModel/... und
zweite-erde/powerbi/modell_felder.json (Feldvertrag fuer den Report-Agenten).
Deterministisch: gleiche Eingabe -> gleiche Bytes. Der Report-Ordner <name>.Report
wird hier NICHT angelegt.
"""
import argparse
import base64
import json
import uuid
import zlib
from pathlib import Path

import numpy as np
import pandas as pd

HERE = Path(__file__).resolve().parent
DATA = HERE.parent / "data"
CSV_ANALYSE = DATA / "analyse" / "planeten_analyse.csv"
CSV_REF = DATA / "referenz_sonnensystem.csv"
FELDER_JSON = HERE / "modell_felder.json"

CHUNK = 8000  # max. Zeichen pro Base64-Literal

# ---------------------------------------------------------------- Spaltenvertrag
# (name, dataType, formatString, sortByColumn, hidden)
TEXT, INT, DBL, BOOL = "string", "int64", "double", "boolean"


def lab(en, de, order, sort):
    """Label-Spalte EN + DE (beide nach <order> sortiert) und versteckte Ordnungsspalte."""
    return [(en, TEXT, None, order, False), (de, TEXT, None, order, False), (order, INT, None, None, True)]


COLUMNS = (
    [("Planet", TEXT, None, None, False), ("Planet DE", TEXT, None, None, False), ("Star", TEXT, None, None, False),
     ("Group", TEXT, None, None, False), ("Gruppe", TEXT, None, None, False)]
    + lab("Verdict", "Urteil", "Verdict order", None)
    + lab("Exclusion reason", "Ausschlussgrund", "Exclusion order", None)
    + lab("Distance class", "Entfernungsklasse", "Distance order", None)
    + lab("Star class", "Sternklasse", "Star order", None)
    + lab("Discovery method", "Entdeckung", "Discovery order", None)
    + lab("Data basis", "Datenlage", "Data order", None)
    + lab("Composition", "Zusammensetzung", "Composition order", None)
    + lab("Shortlist tier", "Shortlist-Stufe", "Tier order", None)
    + lab("Shortlist group", "Shortlist-Gruppe", "Shortlist group order", None)
    + [("Notes", TEXT, None, None, False), ("Hinweise", TEXT, None, None, False),
       ("Score range", TEXT, None, None, False),
       ("Gravity range", TEXT, None, None, False), ("Schwerkraftspanne", TEXT, None, None, False)]
    + [
        ("Distance ly", DBL, "#,##0.0", None, False),
        ("Distance ly min", DBL, "#,##0.0", None, False),
        ("Distance ly max", DBL, "#,##0.0", None, False),
        ("Radius", DBL, "#,##0.00", None, False),
        ("Mass", DBL, "#,##0.00", None, False),
        ("Gravity", DBL, "0.00", None, False),
        ("Gravity low", DBL, "0.00", None, False),
        ("Gravity high", DBL, "0.00", None, False),
        ("Insolation", DBL, "#,##0.000", None, False),
        ("Chance", DBL, "0 %", None, False),
        ("Chance strict", DBL, "0 %", None, False),
        ("Chance generous", DBL, "0 %", None, False),
        ("Quality", DBL, "0.0", None, False),
        ("Quality low", DBL, "0.0", None, False),
        ("Quality high", DBL, "0.0", None, False),
        ("Score", DBL, "0.0", None, False),
        ("Score without atmosphere", DBL, "0.0", None, False),
        ("Score min", DBL, "0.0", None, False),
        ("Score max", DBL, "0.0", None, False),
        ("Rank", INT, "0", None, False),
        ("Rank without atmosphere", INT, "0", None, False),
        ("Rank best", INT, "0", None, False),
        ("Rank worst", INT, "0", None, False),
        ("Top 10 share", DBL, "0 %", None, False),
        ("Rocky probability", DBL, "0 %", None, False),
        ("Discovery year", INT, "0", None, False),
        ("Radius measured", BOOL, None, None, False),
        ("Gravity measured", BOOL, None, None, False),
        ("Gravity plausible", BOOL, None, None, False),
        ("In catalog chart", BOOL, None, None, False),
        ("On shortlist", BOOL, None, None, False),
        ("Disputed", BOOL, None, None, False),
    ]
)

# (name, DAX, formatString) -- Tabelle 'Key figures'
EXO = 'Planets[Group] = "Exoplanet"'
MEASURES = [
    ("Planets", f"CALCULATE ( COUNTROWS ( Planets ), {EXO} )", "#,##0"),
    ("Certainly excluded", f'CALCULATE ( COUNTROWS ( Planets ), {EXO}, Planets[Verdict] = "Certainly excluded" )', "#,##0"),
    ("Not assessable", f'CALCULATE ( COUNTROWS ( Planets ), {EXO}, Planets[Verdict] = "Not assessable" )', "#,##0"),
    ("Unlikely", f'CALCULATE ( COUNTROWS ( Planets ), {EXO}, Planets[Verdict] = "Unlikely" )', "#,##0"),
    ("Candidates", f'CALCULATE ( COUNTROWS ( Planets ), {EXO}, Planets[Verdict] = "Candidate" )', "#,##0"),
    ("Still in the race", f'CALCULATE ( COUNTROWS ( Planets ), {EXO}, Planets[Exclusion reason] = "Not excluded" )', "#,##0"),
    ("Shortlisted", f"CALCULATE ( COUNTROWS ( Planets ), {EXO}, Planets[On shortlist] = TRUE () )", "#,##0"),
    ("Share excluded", "DIVIDE ( [Certainly excluded], [Planets] )", "0 %"),
    ("Candidates strict", f'CALCULATE ( COUNTROWS ( Planets ), {EXO}, Planets[Verdict] IN {{ "Candidate", "Unlikely" }}, Planets[Chance strict] >= 0.5 )', "#,##0"),
    ("Candidates generous", f'CALCULATE ( COUNTROWS ( Planets ), {EXO}, Planets[Verdict] IN {{ "Candidate", "Unlikely" }}, Planets[Chance generous] >= 0.5 )', "#,##0"),
    ("Nearest distance ly", f"CALCULATE ( MIN ( Planets[Distance ly] ), {EXO} )", "#,##0.0"),
    ("Measured gravity", f"CALCULATE ( COUNTROWS ( Planets ), {EXO}, Planets[Gravity plausible] = TRUE () )", "#,##0"),
    ("Average score", f"CALCULATE ( AVERAGE ( Planets[Score] ), {EXO} )", "0.0"),
    ("Planets in chart", f"CALCULATE ( COUNTROWS ( Planets ), {EXO}, Planets[In catalog chart] = TRUE () )", "#,##0"),
]

# ---------------------------------------------------------------- Uebersetzungen
VERDICT = {
    "sicher_ausgeschlossen": ("Certainly excluded", "sicher ausgeschlossen", 1),
    "nicht_bewertbar": ("Not assessable", "nicht bewertbar", 2),
    "eher_nicht": ("Unlikely", "eher nicht", 3),
    "kandidat": ("Candidate", "Kandidat", 4),
}
REASON_PRIO = ["zu_heiss", "kein_fester_boden", "zu_kalt", "stern", "schwerkraft", "luftlos"]
REASON = {
    "zu_heiss": ("Too hot", "zu heiß", 1),
    "kein_fester_boden": ("No solid ground", "kein fester Boden", 2),
    "zu_kalt": ("Too cold", "zu kalt", 3),
    "stern": ("Unsuitable star", "Stern ungeeignet", 4),
    "schwerkraft": ("Gravity above 4 g", "Schwerkraft über 4 g", 5),
    "luftlos": ("Airless", "luftlos", 6),
}
REASON_MIXED = ("Several limits combined", "mehrere Grenzen zusammen", 7)
REASON_NA = ("Not assessable", "nicht bewertbar", 8)
REASON_NONE = ("Not excluded", "nicht ausgeschlossen", 9)
STAR = {
    "M": ("Red dwarf (M)", "roter Zwerg (M)", 1),
    "K": ("Orange dwarf (K)", "oranger Zwerg (K)", 2),
    "G": ("Sun-like (G)", "sonnenähnlich (G)", 3),
    "F": ("Brighter (F)", "heller (F)", 4),
    "A/B": ("Very hot (A/B)", "sehr heiß (A/B)", 5),
}
STAR_UNKNOWN = ("Unknown", "unbekannt", 6)
METHOD = {
    "Transit": ("Transit", "Transit", 1),
    "Radial Velocity": ("Radial velocity", "Radialgeschwindigkeit", 2),
}
METHOD_OTHER = ("Other methods", "andere Verfahren", 3)
BASIS = {
    "radius_und_masse_gemessen": ("Radius and mass measured", "Radius und Masse gemessen", 1),
    "nur_radius_gemessen": ("Radius only", "nur Radius gemessen", 2),
    "nur_masse_bekannt": ("Mass only", "nur Masse bekannt", 3),
    "weder_radius_noch_masse": ("Neither", "weder noch", 4),
}
COMP_ROCKY = ("Probably rocky", "wahrscheinlich Gestein", 1)
COMP_GAS = ("Gas or ice envelope", "Gas- oder Eishülle", 2)
COMP_HEAVY = ("Certainly above 4 g", "sicher über 4 g", 3)
TIER = {
    "A_kern": ("A · Core", "A · Kern", 1),
    "B_erweitert": ("B · Extended", "B · erweitert", 2),
    "C_beobachten": ("C · Watch", "C · beobachten", 3),
}
# Shortlist-Gruppe fuer Seite 5: Shortlist (Stufe A und Erwartungswert im
# schlechtesten Fall >= 50) und die, die knapp scheitern
SHORTLIST_GROUP = {
    "shortlist": ("Shortlist", "Shortlist", 1),
    "A_unter": ("Tier A, below minimum score", "Stufe A, unter Mindestnote", 2),
    "B_erweitert": ("Tier B", "Stufe B", 3),
    "C_beobachten": ("Tier C", "Stufe C", 4),
}
SIEVE_STEPS = [  # (Ordnung, EN, DE, Zahl aus story_data.json -> zahlen)
    (1, "All planets", "Alle Planeten", "n_gesamt"),
    (2, "Not too hot", "Nicht zu heiß", "rest_nach_heiss"),
    (3, "Solid ground possible", "Fester Boden möglich", "rest_nach_boden"),
    (4, "Not certainly excluded", "Nicht sicher ausgeschlossen", "rest_nach_sieb"),
    (5, "Assessable", "Bewertbar", "n_rest"),
    (6, "Candidates", "Kandidaten", "n_kandidat"),
    (7, "Shortlist", "Shortlist", "n_shortlist"),
]
STORY = DATA / "story_data.json"

NOTE = {
    "umstritten": ("existence disputed", "Existenz umstritten"),
    "einstrahlung_widerspruch": ("insolation values conflict", "Einstrahlung widersprüchlich"),
    "exzentrizitaet_unbekannt": ("orbit shape unknown", "Bahnform unbekannt"),
    "nur_mindestmasse": ("minimum mass only", "nur Mindestmasse"),
    "standardfehler_genutzt": ("error assumed", "Fehler angenommen"),
    "dichte_unplausibel": ("implausible density", "Dichte unplausibel"),
    "grenzfall_kandidat": ("borderline at 50 %", "Grenzfall bei 50 %"),
    "qualitaet_nicht_belastbar": ("quality not reliable", "Qualität nicht belastbar"),
}
SOLAR_EN = {"Merkur": "Mercury", "Venus": "Venus", "Erde": "Earth", "Mars": "Mars",
            "Jupiter": "Jupiter", "Saturn": "Saturn", "Uranus": "Uranus", "Neptun": "Neptune"}
SOLAR_ROCKY = {"Mercury", "Venus", "Earth", "Mars"}


def nn(v):
    """pandas/numpy-Fehlwert -> None."""
    if v is None:
        return None
    if isinstance(v, float) and np.isnan(v):
        return None
    if v is pd.NA or v is pd.NaT:
        return None
    try:
        if pd.isna(v):
            return None
    except (TypeError, ValueError):
        pass
    return v


def distance_class(x):
    x = nn(x)
    if x is None:
        return ("Unknown", "unbekannt", 6)
    if x <= 20:
        return ("Up to 20 ly", "bis 20 Lj", 1)
    if x <= 50:
        return ("20 to 50 ly", "20 bis 50 Lj", 2)
    if x <= 100:
        return ("50 to 100 ly", "50 bis 100 Lj", 3)
    if x <= 500:
        return ("100 to 500 ly", "100 bis 500 Lj", 4)
    return ("Over 500 ly", "über 500 Lj", 5)


def build_frame():
    a = pd.read_csv(CSV_ANALYSE)
    ref = pd.read_csv(CSV_REF)
    rows = []

    for _, r in a.iterrows():
        o = {}
        o["Planet"] = r["planet"]
        o["Planet DE"] = r["planet"]
        o["Star"] = nn(r["stern"])
        o["Group"], o["Gruppe"] = "Exoplanet", "Exoplanet"

        v = VERDICT[r["klasse"]]
        o["Verdict"], o["Urteil"], o["Verdict order"] = v

        gruende = [] if nn(r["sichere_gruende"]) is None else str(r["sichere_gruende"]).split(";")
        if r["klasse"] == "sicher_ausgeschlossen":
            first = next((g for g in REASON_PRIO if g in gruende), None)
            e = REASON[first] if first else REASON_MIXED
        elif r["klasse"] == "nicht_bewertbar":
            e = REASON_NA
        else:
            e = REASON_NONE
        o["Exclusion reason"], o["Ausschlussgrund"], o["Exclusion order"] = e

        d = distance_class(r["entfernung_lj"])
        o["Distance class"], o["Entfernungsklasse"], o["Distance order"] = d
        s = STAR.get(nn(r["sternklasse"]), STAR_UNKNOWN)
        o["Star class"], o["Sternklasse"], o["Star order"] = s
        m = METHOD.get(r["entdeckung_methode"], METHOD_OTHER)
        o["Discovery method"], o["Entdeckung"], o["Discovery order"] = m
        b = BASIS[r["datenlage"]]
        o["Data basis"], o["Datenlage"], o["Data order"] = b

        if bool(r["schwerkraft_gemessen"]):
            if r["p_schwerkraft_ueber_4g"] >= 0.95:
                c = COMP_HEAVY
            elif r["p_felsig"] >= 0.5:
                c = COMP_ROCKY
            else:
                c = COMP_GAS
            o["Composition"], o["Zusammensetzung"], o["Composition order"] = c
        else:
            o["Composition"], o["Zusammensetzung"], o["Composition order"] = None, None, 9

        t = TIER.get(nn(r["shortlist_stufe"]))
        if t:
            o["Shortlist tier"], o["Shortlist-Stufe"], o["Tier order"] = t
        else:
            o["Shortlist tier"], o["Shortlist-Stufe"], o["Tier order"] = None, None, 9

        smin = nn(r["erwartungswert_min"])
        on_list = bool(r["shortlist_stufe"] == "A_kern" and smin is not None and smin >= 50)
        if on_list:
            g = SHORTLIST_GROUP["shortlist"]
        elif r["shortlist_stufe"] == "A_kern":
            g = SHORTLIST_GROUP["A_unter"]
        else:
            g = SHORTLIST_GROUP.get(nn(r["shortlist_stufe"]))
        if g:
            o["Shortlist group"], o["Shortlist-Gruppe"], o["Shortlist group order"] = g
        else:
            o["Shortlist group"], o["Shortlist-Gruppe"], o["Shortlist group order"] = None, None, 9

        codes = [] if nn(r["datenhinweise"]) is None else str(r["datenhinweise"]).split(";")
        o["Notes"] = ", ".join(NOTE[c][0] for c in codes) or None
        o["Hinweise"] = ", ".join(NOTE[c][1] for c in codes) or None

        ins = nn(r["einstrahlung_mittel_median"])
        if ins is not None and ins <= 0:
            ins = None
        rad = nn(r["radius_re_median"])
        num = {
            "Distance ly": "entfernung_lj", "Distance ly min": "entfernung_lj_min",
            "Distance ly max": "entfernung_lj_max", "Mass": "masse_me_median",
            "Gravity": "schwerkraft_g_median", "Gravity low": "schwerkraft_g_p05",
            "Gravity high": "schwerkraft_g_p95", "Chance": "chance",
            "Chance strict": "chance_streng", "Chance generous": "chance_grosszuegig",
            "Quality": "qualitaet_median", "Quality low": "qualitaet_p05",
            "Quality high": "qualitaet_p95", "Score": "erwartungswert",
            "Score without atmosphere": "erwartungswert_ohne_atmosphaere",
            "Score min": "erwartungswert_min", "Score max": "erwartungswert_max",
            "Rank": "rang", "Rank without atmosphere": "rang_ohne_atmosphaere",
            "Rank best": "rang_bester", "Rank worst": "rang_schlechtester",
            "Top 10 share": "anteil_top10_andere_gewichte", "Rocky probability": "p_felsig",
            "Discovery year": "entdeckung_jahr",
        }
        for k, src in num.items():
            o[k] = nn(r[src])
        o["Radius"] = rad
        o["Insolation"] = ins
        o["Radius measured"] = bool(r["radius_herkunft"] == "gemessen")
        o["Gravity measured"] = bool(r["schwerkraft_gemessen"])
        o["Gravity plausible"] = bool(r["schwerkraft_gemessen"]) and not bool(r["dichte_unplausibel"])
        lo, hi = nn(r["erwartungswert_min"]), nn(r["erwartungswert_max"])
        o["Score range"] = None if lo is None or hi is None else "%d\u2013%d" % (round(lo), round(hi))
        glo, ghi = nn(r["schwerkraft_g_p05"]), nn(r["schwerkraft_g_p95"])
        if glo is None or ghi is None:
            o["Gravity range"] = o["Schwerkraftspanne"] = None
        else:
            o["Gravity range"] = "%.1f\u2013%.1f" % (glo, ghi)
            o["Schwerkraftspanne"] = o["Gravity range"].replace(".", ",")
        o["In catalog chart"] = bool(rad is not None and ins is not None and ins > 0)
        o["On shortlist"] = on_list
        o["Disputed"] = bool(r["umstritten"])
        rows.append(o)

    # Sonnensystem: nur Planet / Gasriese / Eisriese
    sol = ref[ref["typ"].isin(["Planet", "Gasriese", "Eisriese"])]
    assert len(sol) == 8, len(sol)
    for _, r in sol.iterrows():
        en = SOLAR_EN[r["koerper"]]
        o = {c[0]: None for c in COLUMNS}
        o["Planet"], o["Star"] = en, "Sun"
        o["Planet DE"] = r["koerper"]        # deutsche Namen nur für die acht Planeten des Sonnensystems
        o["Group"], o["Gruppe"] = "Solar system", "Sonnensystem"
        o["Verdict order"] = 9
        o["Exclusion order"] = 10
        o["Distance order"] = 9
        o["Star order"] = 9
        o["Discovery order"] = 9
        o["Data order"] = 9
        o["Tier order"] = 9
        o["Shortlist group order"] = 9
        if en in SOLAR_ROCKY:
            c = COMP_ROCKY
        else:
            c = COMP_GAS
        o["Composition"], o["Zusammensetzung"], o["Composition order"] = c
        o["Radius"] = float(r["radius_erde"])
        o["Mass"] = float(r["masse_erde"])
        o["Gravity"] = float(r["schwerkraft_g"])
        o["Insolation"] = 1.0 / float(r["halbachse_au"]) ** 2
        o["Radius measured"] = True
        o["Gravity measured"] = True
        o["Gravity plausible"] = True
        o["In catalog chart"] = True
        o["On shortlist"] = False
        o["Disputed"] = False
        rows.append(o)

    df = pd.DataFrame(rows, columns=[c[0] for c in COLUMNS])
    groups = df["Shortlist group"].value_counts().to_dict()
    assert groups == {"Shortlist": 13, "Tier A, below minimum score": 7, "Tier B": 13,
                      "Tier C": 18}, groups
    assert (df["Shortlist group"] == "Shortlist").sum() == df["On shortlist"].sum()
    return df


def story_number(key):
    """German-formatted number from story_data.json -> zahlen ("6.470" -> 6470)."""
    z = json.loads(STORY.read_text(encoding="utf-8"))["zahlen"]
    return int(str(z[key]).replace(".", ""))


def sieve_steps(df):
    """Remaining planets after each step of the sieve, from the Planets rows
    (not hard-coded); each value is asserted against the story number."""
    e = df[df["Group"] == "Exoplanet"]
    reason, verdict = e["Exclusion reason"], e["Verdict"]
    counts = [
        len(e),
        int((reason != "Too hot").sum()),
        int((~reason.isin(["Too hot", "No solid ground"])).sum()),
        int((verdict != "Certainly excluded").sum()),
        int(verdict.isin(["Unlikely", "Candidate"]).sum()),
        int((verdict == "Candidate").sum()),
        int(e["On shortlist"].sum()),
    ]
    out = []
    for (order, en, de, key), n in zip(SIEVE_STEPS, counts):
        assert n == story_number(key), (en, n, key, story_number(key))
        out.append((order, en, de, n))
    return out


def sieve_tmdl(steps):
    T = "\t"
    out = ["table 'Sieve steps'", ""]
    cols = [("Step order", INT, "0", None, True), ("Step", TEXT, None, "Step order", False),
            ("Schritt", TEXT, None, "Step order", False), ("Remaining", INT, "#,##0", None, False)]
    for name, dt, fmt, sort, hidden in cols:
        out.append(f"{T}column {q(name)}")
        out.append(f"{T}{T}dataType: {dt}")
        if fmt:
            out.append(f"{T}{T}formatString: {fmt}")
        if hidden:
            out.append(f"{T}{T}isHidden")
        out.append(f"{T}{T}summarizeBy: {'sum' if name == 'Remaining' else 'none'}")
        out.append(f"{T}{T}sourceColumn: {name}")
        if sort:
            out.append(f"{T}{T}sortByColumn: {q(sort)}")
        out.append("")
    rows = ", ".join('{%d, "%s", "%s", %d}' % s for s in steps)
    out += [f"{T}partition 'Sieve steps' = m", f"{T}{T}mode: import", f"{T}{T}source =",
            f"{T}{T}{T}let",
            f'{T}{T}{T}    Source = #table(type table [#"Step order" = Int64.Type, Step = text, '
            f'Schritt = text, Remaining = Int64.Type], {{{rows}}})',
            f"{T}{T}{T}in", f"{T}{T}{T}    Source"]
    return "\n".join(out) + "\n", cols


# ---------------------------------------------------------------- Serialisierung
def cell(v, dtype):
    v = nn(v)
    if v is None:
        return None
    if dtype == BOOL:
        return "true" if bool(v) else "false"
    if dtype == INT:
        return str(int(v))
    if dtype == DBL:
        return repr(float(v))
    return str(v)


def frame_to_rows(df):
    dts = [c[1] for c in COLUMNS]
    return [[cell(v, dt) for v, dt in zip(rec, dts)] for rec in df.itertuples(index=False, name=None)]


def pack(rows):
    raw = json.dumps(rows, ensure_ascii=False, separators=(",", ":")).encode("utf-8")
    co = zlib.compressobj(9, zlib.DEFLATED, -15)
    comp = co.compress(raw) + co.flush()
    return base64.b64encode(comp).decode("ascii")


def unpack(b64):
    return json.loads(zlib.decompress(base64.b64decode(b64), -15).decode("utf-8"))


M_TYPE = {TEXT: "type text", INT: "Int64.Type", DBL: "type number", BOOL: "type logical"}


def q(name):
    """TMDL-Name: in Hochkommas, sobald etwas anderes als Buchstaben/Ziffern/_ vorkommt."""
    if name.replace("_", "").isalnum() and name.isascii() and not name[0].isdigit():
        return name
    return "'" + name.replace("'", "''") + "'"


def planets_tmdl(b64):
    T = "\t"
    out = ["table Planets", ""]
    for name, dt, fmt, sort, hidden in COLUMNS:
        out.append(f"{T}column {q(name)}")
        out.append(f"{T}{T}dataType: {dt}")
        if fmt:
            out.append(f"{T}{T}formatString: {fmt}")
        if hidden:
            out.append(f"{T}{T}isHidden")
        out.append(f"{T}{T}summarizeBy: none")
        out.append(f"{T}{T}sourceColumn: {name}")
        if sort:
            out.append(f"{T}{T}sortByColumn: {q(sort)}")
        out.append("")
    ind = T * 3
    out += [f"{T}partition Planets = m", f"{T}{T}mode: import", f"{T}{T}source =",
            f"{ind}let", f"{ind}    Source = Table.FromRows("]
    chunks = [b64[i:i + CHUNK] for i in range(0, len(b64), CHUNK)]
    out.append(f"{ind}        Json.Document(Binary.Decompress(Binary.FromText(")
    for i, ch in enumerate(chunks):
        out.append(f'{ind}            "{ch}"' + (" &" if i < len(chunks) - 1 else ","))
    out.append(f"{ind}            BinaryEncoding.Base64), Compression.Deflate)),")
    out.append(f"{ind}        let _t = ((type nullable text) meta [Serialized.Text = true]) in type table [")
    for i, c in enumerate(COLUMNS):
        out.append(f'{ind}            #"{c[0]}" = _t' + ("," if i < len(COLUMNS) - 1 else ""))
    out.append(f"{ind}        ]),")
    trans = [f'{{"{c[0]}", {M_TYPE[c[1]]}}}' for c in COLUMNS if c[1] != TEXT]
    out.append(f"{ind}    Typed = Table.TransformColumnTypes(Source, {{")
    for i, t in enumerate(trans):
        out.append(f"{ind}        {t}" + ("," if i < len(trans) - 1 else ""))
    out.append(f'{ind}    }}, "en-US")')
    out += [f"{ind}in", f"{ind}    Typed", ""]
    # Tabelle endet wie die Samples mit einem Zeilenumbruch ohne Leerzeile
    return "\n".join(out[:-1]) + "\n"


def measures_tmdl():
    T = "\t"
    out = ["table 'Key figures'", "", f"{T}column Placeholder", f"{T}{T}dataType: string",
           f"{T}{T}isHidden", f"{T}{T}summarizeBy: none", f"{T}{T}sourceColumn: Placeholder", ""]
    for name, dax, fmt in MEASURES:
        out.append(f"{T}measure {q(name)} = {dax}")
        out.append(f"{T}{T}formatString: {fmt}")
        out.append("")
    out += [f"{T}partition 'Key figures' = m", f"{T}{T}mode: import", f"{T}{T}source =",
            f"{T}{T}{T}let",
            f"{T}{T}{T}    Source = #table(type table [Placeholder = text], {{}})",
            f"{T}{T}{T}in", f"{T}{T}{T}    Source"]
    return "\n".join(out) + "\n"


def write(path, text):
    path.parent.mkdir(parents=True, exist_ok=True)
    with open(path, "w", encoding="utf-8", newline="\n") as f:
        f.write(text)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", required=True)
    ap.add_argument("--name", required=True)
    args = ap.parse_args()
    out = Path(args.out)
    name = args.name

    df = build_frame()
    steps = sieve_steps(df)
    sieve_text, sieve_cols = sieve_tmdl(steps)
    rows = frame_to_rows(df)
    b64 = pack(rows)
    assert unpack(b64) == rows, "Rundreise Deflate/Base64 fehlgeschlagen"

    sm = out / f"{name}.SemanticModel"
    write(out / f"{name}.pbip", json.dumps({
        "$schema": "https://developer.microsoft.com/json-schemas/fabric/pbip/pbipProperties/1.0.0/schema.json",
        "version": "1.0",
        "artifacts": [{"report": {"path": f"{name}.Report"}}],
        "settings": {"enableAutoRecovery": True},
    }, indent=2) + "\n")
    write(sm / ".platform", json.dumps({
        "$schema": "https://developer.microsoft.com/json-schemas/fabric/gitIntegration/platformProperties/2.0.0/schema.json",
        "metadata": {"type": "SemanticModel", "displayName": name},
        "config": {"version": "2.0", "logicalId": str(uuid.uuid5(uuid.NAMESPACE_URL, f"datenwg-zweite-erde/{name}/SemanticModel"))},
    }, indent=2) + "\n")
    write(sm / "definition.pbism", json.dumps({
        "$schema": "https://developer.microsoft.com/json-schemas/fabric/item/semanticModel/definitionProperties/1.0.0/schema.json",
        "version": "4.0",
        "settings": {},
    }, indent=2) + "\n")
    write(sm / "definition" / "database.tmdl", "database\n\tcompatibilityLevel: 1600\n")
    write(sm / "definition" / "model.tmdl",
          "model Model\n\tculture: en-US\n\tdefaultPowerBIDataSourceVersion: powerBI_V3\n"
          "\tsourceQueryCulture: en-US\n\n\tannotation __PBI_TimeIntelligenceEnabled = 0\n\n"
          "ref table Planets\nref table 'Key figures'\nref table 'Sieve steps'\n")
    write(sm / "definition" / "tables" / "Planets.tmdl", planets_tmdl(b64))
    write(sm / "definition" / "tables" / "Key figures.tmdl", measures_tmdl())
    write(sm / "definition" / "tables" / "Sieve steps.tmdl", sieve_text)

    contract = {
        "tables": [
            {"name": "Planets",
             "columns": [dict({"name": n, "dataType": dt, "formatString": fmt},
                              **({"sortByColumn": s} if s else {}),
                              **({"isHidden": True} if h else {}))
                         for n, dt, fmt, s, h in COLUMNS],
             "measures": []},
            {"name": "Key figures",
             "columns": [{"name": "Placeholder", "dataType": "string", "formatString": None, "isHidden": True}],
             "measures": [{"name": n, "dax": d, "formatString": f} for n, d, f in MEASURES]},
            {"name": "Sieve steps",
             "columns": [dict({"name": n, "dataType": dt, "formatString": fmt},
                              **({"sortByColumn": s} if s else {}),
                              **({"isHidden": True} if h else {}))
                         for n, dt, fmt, s, h in sieve_cols],
             "measures": [],
             "rows": [dict(zip(["Step order", "Step", "Schritt", "Remaining"], st)) for st in steps]},
        ],
    }
    write(FELDER_JSON, json.dumps(contract, indent=2, ensure_ascii=False) + "\n")
    print(f"{len(df)} Zeilen, {len(COLUMNS)} Spalten, Base64 {len(b64)} Zeichen")


if __name__ == "__main__":
    main()
