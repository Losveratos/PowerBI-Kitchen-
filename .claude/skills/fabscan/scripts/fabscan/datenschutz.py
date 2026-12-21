"""Datenschutz (seit 0.8.2): Geheimnisse und Klarnamen werden vor jedem Speichern maskiert.

Eine Stelle für alles, was den Lauf verlässt (Bericht, Zusammenfassung, befunde.json, befunde.csv, Delta-Tabelle,
Rohdaten). Zwei Stufen:

- Geheimnisse, immer, auch mit --klarnamen: Werte von pwd, password, secret, key, token, sig … in
  Verbindungszeichenfolgen und Code, Query-Strings und user:pass@ in Adressen, Token-Muster (JWT, GitHub, AWS,
  private Schlüssel). Ersetzt durch ***.
- Personen, außer mit --klarnamen: E-Mail-Adressen und Nutzerkennungen in Pfaden und Adressen (C:\\Users\\<name>\\,
  \\\\server\\users\\<name>\\, \\\\server\\home$\\<name>\\, /Users/<name>/, /home/<name>/, OneDrive personal/<konto>,
  d.docs.live.net/<cid>, cid=<cid>) werden zum Pseudonym „Kennung-<12 Zeichen>“.

Pseudonym: HMAC-SHA256 mit einem Salz je Installation. Reihenfolge: Umgebung FABSCAN_PSEUDONYM_SALZ, sonst die Datei
aus FABSCAN_SALZ_DATEI, sonst ~/.fabscan/pseudonym-salz (beim ersten Lauf mit 32 Zufallszeichen angelegt). Ohne
lesbares und schreibbares Salz gilt ein Zufallssalz nur für diesen Lauf (Pseudonyme dann nicht über Läufe gleich),
fabscan meldet das. Alle Funktionen sind idempotent: ein schon maskierter Text bleibt gleich.

Nur Python-Standardbibliothek.
"""
from __future__ import annotations

import hashlib
import hmac
import os
import re
import secrets
import sys

SALT_ENV = "FABSCAN_PSEUDONYM_SALZ"
SALT_FILE_ENV = "FABSCAN_SALZ_DATEI"
PSEUDONYM_LEN = 12
MIN_SALT = 16
MASK = "***"
PSEUDONYM_RX = re.compile(r"Kennung-[0-9a-f]{8,}")

_salt_cache: tuple[str, str] | None = None
_warned: set[str] = set()


def _warn(msg: str) -> None:
    if msg not in _warned:
        _warned.add(msg)
        print(f"Hinweis Datenschutz: {msg}", file=sys.stderr)


def default_salt_file() -> str:
    return os.path.join(os.path.expanduser("~"), ".fabscan", "pseudonym-salz")


def salt() -> tuple[str, str]:
    """(Salz, Herkunft). Herkunft: „Umgebung“, „Datei“ oder „nur dieser Lauf“."""
    global _salt_cache
    env = os.environ.get(SALT_ENV, "")
    if env:
        if len(env) < MIN_SALT:
            _warn(f"{SALT_ENV} ist kürzer als {MIN_SALT} Zeichen; Pseudonyme lassen sich mit einer Namensliste leichter zurückrechnen.")
        return env, "Umgebung"
    if _salt_cache is not None:
        return _salt_cache
    path = os.environ.get(SALT_FILE_ENV) or default_salt_file()
    try:
        if os.path.exists(path):
            with open(path, encoding="utf-8") as fh:
                value = fh.read().strip()
            if len(value) < MIN_SALT:
                _warn(f"Salz in {path} ist kürzer als {MIN_SALT} Zeichen.")
        else:
            value = secrets.token_hex(16)
            os.makedirs(os.path.dirname(path) or ".", exist_ok=True)
            with open(path, "w", encoding="utf-8") as fh:
                fh.write(value + "\n")
            try:
                os.chmod(path, 0o600)
            except OSError:
                pass
        if not value:
            raise OSError("leer")
        _salt_cache = (value, "Datei")
    except OSError as err:
        _warn(f"kein Salz für Pseudonyme lesbar oder anlegbar ({path}: {err}). Pseudonyme gelten nur für diesen Lauf; "
              f"für gleiche Pseudonyme über Läufe {SALT_ENV} setzen.")
        _salt_cache = (secrets.token_hex(16), "nur dieser Lauf")
    return _salt_cache


def reset_salt() -> None:
    """Für Tests und das Notebook: Salz neu bestimmen (nach Änderung der Umgebung)."""
    global _salt_cache
    _salt_cache = None


def pseudonym(value: str) -> str:
    """„Kennung-<12 Zeichen>“, HMAC-SHA256 über die klein geschriebene Kennung. Schon pseudonymisiert: unverändert."""
    v = (value or "").strip()
    if not v or PSEUDONYM_RX.fullmatch(v):
        return v
    key = salt()[0].encode("utf-8")
    return "Kennung-" + hmac.new(key, v.lower().encode("utf-8"), hashlib.sha256).hexdigest()[:PSEUDONYM_LEN]


# ---------------------------------------------------------------- Geheimnisse

_KEYS = (r"pwd|password|passwort|passwd|pass|secret|client_?secret|clientsecret|api_?key|apikey|access_?key|accountkey|"
         r"shared_?access_?key|key|token|access_?token|auth_?token|refresh_?token|sig|signature|sharedaccesssignature|"
         r"sas|sastoken|credential|credentials|private_?key")
# Verbindungszeichenfolge und Query-Parameter: Pwd=geheim; api_key=…& (Wert bis ; & Leerzeichen oder Anführungszeichen)
_KV = re.compile(r"(?i)(?<![\w-])(" + _KEYS + r")(\s*=\s*)(?!\*\*\*)([^;&\s\"'`,)\]}]+)")
# Code und JSON: client_secret: "…", "password": '…', apiKey = `…`
_CODE = re.compile(r"(?i)(?<![\w-])([\"']?(?:" + _KEYS + r"|\w+(?:_secret|_token|_key|Secret|Token|Key))[\"']?)(\s*[:=]\s*)"
                   r"([\"'`])(?!\*\*\*)([^\"'`\n]{1,})\3")
_URL_USER = re.compile(r"(?i)\b([a-z][a-z0-9+.-]*://)([^/\s@:\"'`]+):([^/\s@\"'`]+)@")
_URL_QUERY = re.compile(r"(?i)\b((?:https?|wss?|ftp)://[^\s\"'`?#<>]+)\?(?!\*\*\*)[^\s\"'`#<>)\]]+")
_TOKENS = [
    re.compile(r"\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{5,}"),
    re.compile(r"-----BEGIN [A-Z ]*PRIVATE KEY-----.*?(?:-----END [A-Z ]*PRIVATE KEY-----|$)", re.S),
    re.compile(r"\bgh[pousr]_[A-Za-z0-9]{36}\b"),
    re.compile(r"\bAKIA[0-9A-Z]{16}\b"),
]


def mask_secrets(text: str) -> str:
    """Geheimnisse durch *** ersetzen. Gilt immer, auch mit --klarnamen."""
    if not text:
        return text or ""
    t = text
    for rx in _TOKENS:
        t = rx.sub(MASK, t)
    t = _URL_USER.sub(lambda m: m.group(1) + MASK + "@", t)
    t = _URL_QUERY.sub(lambda m: m.group(1) + "?" + MASK, t)
    t = _CODE.sub(lambda m: m.group(1) + m.group(2) + m.group(3) + MASK + m.group(3), t)
    t = _KV.sub(lambda m: m.group(1) + m.group(2) + MASK, t)
    return t


# ---------------------------------------------------------------- Personen

_EMAIL = re.compile(r"(?<![\w.+-])([A-Za-z0-9][\w.+-]*@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+)")
# Pfade: Name bis zum nächsten Trenner (auch mit Leerzeichen, „Max Muster“)
_NAME = r"([^\\/\"'`<>|\r\n]+?)(?=[\\/\"'`<>|\r\n]|\s+/\s|\s*$)"
_PATHS = [
    re.compile(r"(?i)((?<![\w])[A-Za-z]:[\\/]+(?:Users|Benutzer|Documents and Settings)[\\/]+)" + _NAME),
    re.compile(r"(?i)((?:\\\\|//)[^\\/\s\"']+[\\/]+(?:[^\\/\"'\r\n]+[\\/]+)*?(?:users|user|home\$?|homes|profiles?\$?|"
               r"benutzer|homedrive\$?|redirect(?:ed)?\$?)[\\/]+)" + _NAME),
    re.compile(r"((?<![\w.:])/(?:Users|home)/)" + _NAME),
    re.compile(r"(?i)(/personal/)([^/?#\"'\s]+)"),
    re.compile(r"(?i)(d\.docs\.live\.net/)([0-9a-f]{8,})"),
    re.compile(r"(?i)([?&;]cid=)([0-9a-f]{8,})"),
    re.compile(r"(?i)(onedrive\.live\.com/(?:[^\s\"']*?[?&])?(?:resid|id)=)([0-9a-f]{8,})"),
]


def _pseudo_user(value: str) -> str:
    from .querylog import is_service_principal
    v = value.strip()
    if not v or PSEUDONYM_RX.fullmatch(v) or v in (MASK, "Public", "Default", "All Users", "Shared"):
        return value
    if is_service_principal(v):
        return value
    tail = value[len(value.rstrip()):]
    return pseudonym(v) + tail


def mask_people(text: str) -> str:
    """E-Mail-Adressen und Nutzerkennungen in Pfaden und Adressen als Pseudonym."""
    if not text:
        return text or ""
    t = text
    for rx in _PATHS:
        t = rx.sub(lambda m: m.group(1) + _pseudo_user(m.group(2)), t)
    t = _EMAIL.sub(lambda m: _pseudo_user(m.group(1)), t)
    return t


def text(value, klarnamen: bool = False):
    """Ein Text, wie er gespeichert werden darf: Geheimnisse immer maskiert, Personen außer mit klarnamen."""
    if not isinstance(value, str) or not value:
        return value
    t = mask_secrets(value)
    return t if klarnamen else mask_people(t)


# ---------------------------------------------------------------- Anwendung auf Befunde und Rohdaten

def finding(f, klarnamen: bool = False) -> None:
    f.title = text(f.title, klarnamen)
    f.detail = text(f.detail, klarnamen)
    f.evidence = text(f.evidence, klarnamen)
    f.advice = text(f.advice, klarnamen)
    f.occurrences = [(text(o[0], klarnamen), o[1], text(o[2], klarnamen)) + tuple(o[3:]) for o in f.occurrences]


def apps(app_list, klarnamen: bool = False) -> None:
    """Alle Befunde aller Apps bzw. Clients maskieren (an Ort und Stelle). Gleiche Befunde, die erst nach dem
    Maskieren gleich heißen, bleiben getrennt; das ändert nur die Anzeige, nicht die Wertung."""
    for a in app_list:
        a.path = text(a.path, klarnamen)
        for f in list(a.findings) + list(getattr(a, "accepted", [])):
            finding(f, klarnamen)


USER_KEYS = {"executinguser", "user", "username", "userprincipalname", "upn", "emailaddress", "email",
             "configuredby", "createdby", "modifiedby", "owner", "identifier"}


def raw(obj, klarnamen: bool = False):
    """Rohdaten (Scan-Ergebnis, Abfrage-Log) zum Speichern: Kennungsfelder pseudonymisiert (außer klarnamen),
    alle Texte wie text(). Gibt eine Kopie zurück."""
    if isinstance(obj, dict):
        out = {}
        for k, v in obj.items():
            if not klarnamen and isinstance(v, str) and str(k).lower() in USER_KEYS:
                out[k] = _pseudo_user(v) if v else v
            else:
                out[k] = raw(v, klarnamen)
        return out
    if isinstance(obj, (list, tuple)):
        return [raw(x, klarnamen) for x in obj]
    if isinstance(obj, str):
        return text(obj, klarnamen)
    return obj


def describe(klarnamen: bool = False) -> dict:
    """Block „datenschutz“ für befunde.json und den Berichtskopf."""
    if klarnamen:
        return {"pseudonym": "aus (--klarnamen)", "geheimnisse": "maskiert", "salz": ""}
    return {"pseudonym": f"Kennung-<{PSEUDONYM_LEN} Zeichen>, HMAC-SHA256", "geheimnisse": "maskiert",
            "salz": salt()[1]}


def header_line(klarnamen: bool = False) -> str:
    d = describe(klarnamen)
    if klarnamen:
        return ("Nutzerkennungen im Klartext (--klarnamen). Geheimnisse wie Passwörter und Schlüssel sind trotzdem "
                "durch *** ersetzt.")
    src = {"Umgebung": f"Salz aus {SALT_ENV}", "Datei": "Salz dieser Installation",
           "nur dieser Lauf": "Salz nur für diesen Lauf, Pseudonyme nicht mit anderen Läufen vergleichbar"}[d["salz"]]
    return (f"Nutzerkennungen als Pseudonym ({d['pseudonym']}, {src}). Geheimnisse wie Passwörter, Schlüssel und "
            "Query-Strings sind durch *** ersetzt.")
