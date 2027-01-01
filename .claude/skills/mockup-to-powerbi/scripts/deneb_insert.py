#!/usr/bin/env python3
"""Fertige Deneb-Visuals einer Seite in einen PBIR-Bericht setzen.

    python deneb_insert.py "<Name>.Report" "<Ausgabeordner>/<Seitenslug>" "<Seitenname>"

Liest <Seitenslug>/deneb-visuals/<id>.visual.json (geschrieben von mockup_to_pbir.py),
legt je Datei den Visualordner auf der Seite an oder ersetzt dessen visual.json und
traegt die GUID von Deneb in report.json unter publicCustomVisuals ein. `pbir` kennt
Deneb nicht als Visualtyp, deshalb schreibt dieses Skript die Dateien selbst.
Danach `pbir validate` laufen lassen. Mehrfach ausfuehrbar: ein vorhandener
Visualfilter (filterConfig, z. B. Top N) bleibt stehen, ein fremdes Visual mit
gleichem Namen wird nicht ersetzt. Power BI Desktop vorher schliessen oder die
Aenderung danach uebernehmen. Exit 0 = alles gesetzt, 1 = etwas ausgelassen, 2 = Abbruch.
"""
import json
import os
import re
import sys
from pathlib import Path

DENEB_GUID = "deneb7E15AEF80B9E4D4F8E12924291ECE89A"
NAME_RX = re.compile(r"^[\w][\w-]{0,79}$")


def read(path: Path) -> dict:
    return json.loads(path.read_text(encoding="utf-8-sig"))


def write(path: Path, data: dict) -> None:
    """Erst daneben schreiben, dann tauschen: ein Abbruch laesst keine halbe Datei zurueck."""
    tmp = path.with_name(path.name + ".tmp")
    tmp.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    os.replace(tmp, path)


def find_page(report: Path, name: str):
    """Seitenordner nach Anzeigename (oder interner ID). None, wenn nicht eindeutig."""
    hits = []
    for pj in sorted((report / "definition" / "pages").glob("*/page.json")):
        data = read(pj)
        if name in (data.get("displayName"), data.get("name"), pj.parent.name):
            hits.append(pj.parent)
    return hits[0] if len(hits) == 1 else None


def register(report: Path) -> bool:
    """GUID in report.json eintragen. True, wenn etwas geaendert wurde."""
    path = report / "definition" / "report.json"
    data = read(path)
    have = data.get("publicCustomVisuals") or []
    if DENEB_GUID in have:
        return False
    data["publicCustomVisuals"] = have + [DENEB_GUID]
    write(path, data)
    return True


def insert(report: Path, out: Path, page_name: str):
    """(gesetzte Namen, Hinweise)"""
    page = find_page(report, page_name)
    if page is None:
        raise SystemExit("Seite „%s“ nicht (eindeutig) in %s gefunden. Erst die Seite anlegen, "
                         "siehe commands.md." % (page_name, report))
    done, notes = [], []
    for src in sorted((out / "deneb-visuals").glob("*.visual.json")):
        data = read(src)
        name = str(data.get("name") or "")
        if not NAME_RX.match(name):
            notes.append("%s: ungueltiger Visualname, ausgelassen" % src.name)
            continue
        dst = page / "visuals" / name / "visual.json"
        if dst.is_file():
            old = read(dst)
            typ = (old.get("visual") or {}).get("visualType")
            if typ not in (DENEB_GUID, "shape"):
                notes.append("%s: dort steht ein anderes Visual (%s), nicht ersetzt" % (name, typ))
                continue
            if old.get("filterConfig") and "filterConfig" not in data:
                data["filterConfig"] = old["filterConfig"]
        dst.parent.mkdir(parents=True, exist_ok=True)
        write(dst, data)
        done.append(name)
    if done and register(report):
        notes.append("Deneb in report.json eingetragen (publicCustomVisuals)")
    return done, notes


def main() -> int:
    for stream in (sys.stdout, sys.stderr):
        try:
            stream.reconfigure(encoding="utf-8", errors="replace")
        except Exception:                        # noqa: BLE001
            pass
    if len(sys.argv) != 4:
        print(__doc__, file=sys.stderr)
        return 2
    report, out = Path(sys.argv[1]).expanduser(), Path(sys.argv[2]).expanduser()
    if not (report / "definition" / "report.json").is_file():
        print("Kein PBIR-Bericht: %s" % report, file=sys.stderr)
        return 2
    done, notes = insert(report, out, sys.argv[3])
    print("%d Deneb-Visual(s) gesetzt: %s" % (len(done), ", ".join(done) or "keine"))
    for n in notes:
        print("  - %s" % n)
    return 1 if any("ausgelassen" in n or "nicht ersetzt" in n for n in notes) or not done else 0


if __name__ == "__main__":
    sys.exit(main())
