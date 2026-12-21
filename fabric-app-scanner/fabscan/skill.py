"""Selbstenthaltenden Skill-Ordner bauen: SKILL.md + run.py + eingebettetes fabscan.

Layout:
  fabscan/
    SKILL.md
    run.py               startet fabscan aus scripts/
    scripts/fabscan/*.py
"""
from __future__ import annotations

import os
import shutil
import zipfile

PKG = os.path.dirname(os.path.abspath(__file__))

RUN_PY = '''#!/usr/bin/env python3
"""Startet fabscan aus diesem Skill-Ordner (keine Installation nötig)."""
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "scripts"))
from fabscan.cli import main  # noqa: E402

sys.exit(main())
'''


def _files():
    yield "SKILL.md", os.path.join(PKG, "skilldata", "SKILL.md")
    for fn in sorted(os.listdir(PKG)):
        if fn.endswith(".py"):
            yield f"scripts/fabscan/{fn}", os.path.join(PKG, fn)
    yield "scripts/fabscan/skilldata/SKILL.md", os.path.join(PKG, "skilldata", "SKILL.md")


def _is_skill(target: str) -> bool:
    """Liegt in target schon ein fabscan-Skill (SKILL.md mit name: fabscan im Kopf)?"""
    try:
        with open(os.path.join(target, "SKILL.md"), encoding="utf-8") as fh:
            head = fh.read(600)
    except (OSError, UnicodeError):
        return False
    return any(line.strip().replace('"', "").replace("'", "") == "name: fabscan" for line in head.splitlines())


def install(target: str) -> str:
    """Schreibt den Skill-Ordner nach target. Nur in einen neuen oder leeren Ordner oder über einen vorhandenen
    fabscan-Skill; sonst ValueError, damit kein fremder Ordner (etwa ein Projekt mit eigenem scripts/) überschrieben
    wird. Ersetzt wird nur scripts/fabscan, nicht scripts/."""
    if os.path.lexists(target) and not os.path.isdir(target):
        raise ValueError(f"{target} ist kein Ordner.")
    if os.path.isdir(target) and os.listdir(target) and not _is_skill(target):
        raise ValueError(f"{target} ist nicht leer und enthält keinen fabscan-Skill. Bitte einen eigenen Ordner "
                         "angeben, zum Beispiel .claude/skills/fabscan.")
    own = os.path.join(target, "scripts", "fabscan")
    if os.path.islink(own):
        os.unlink(own)
    elif os.path.isdir(own):
        shutil.rmtree(own)
    os.makedirs(target, exist_ok=True)

    def fresh(dst: str) -> str:
        # nie durch einen Symlink schreiben: erst entfernen, dann neu anlegen
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        if os.path.islink(dst):
            os.unlink(dst)
        return dst

    for rel, src in _files():
        shutil.copyfile(src, fresh(os.path.join(target, rel)))
    with open(fresh(os.path.join(target, "run.py")), "w", encoding="utf-8") as fh:
        fh.write(RUN_PY)
    return target


def write_zip(path: str) -> str:
    """ZIP mit Ordner fabscan/ an der Wurzel, wie claude.ai es zum Hochladen erwartet."""
    with zipfile.ZipFile(path, "w", zipfile.ZIP_DEFLATED) as z:
        for rel, src in _files():
            z.write(src, f"fabscan/{rel}")
        z.writestr("fabscan/run.py", RUN_PY)
    return path
