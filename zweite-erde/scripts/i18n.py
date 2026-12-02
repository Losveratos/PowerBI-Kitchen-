#!/usr/bin/env python3
"""Übersetzung der Zweite-Erde-Seiten: eine Struktur, zwei Sprachen.

Die deutschen Quellen (story_template.html, analyse_template.html, assets/zweite-erde/sieb.js und die Beschriftungen
in den Daten) bleiben die einzige Fassung von Markup, Diagrammen und Logik. Die englischen Seiten entstehen beim Bauen
daraus, indem jedes Textstück durch seine Übersetzung ersetzt wird. Die Übersetzungen stehen in zweite-erde/i18n/*.en.txt,
je Eintrag eine feste Kennung, der deutsche Text und der englische:

    === story.akt1.3
    --- de
    Zwei Angaben genügen für ein erstes Bild
    --- en
    Two values are enough for a first picture

Ein Textstück ist
  * in HTML: ein zusammenhängender Text zwischen Block-Tags, samt Inline-Tags (<b>, <span>, <a>, <br> …) und {{platzhaltern}};
    dazu die Attribute aria-label, title, placeholder, alt und content von <meta name="description">/og:*;
  * in JavaScript: ein String-Literal mit Text ('…', "…"), in Template-Literalen ein Textlauf wie in HTML, bei dem jeder
    Ausdruck ${…} unverändert mitkommt (im Englischen frei umstellbar, aber vollständig).

Gesucht wird nach dem deutschen Text, nicht nach der Kennung (die Kennung ist nur ein Name zum Wiederfinden). Ein Eintrag
kann mit `--- kontext` (regulärer Ausdruck) auf einen Ort beschränkt werden, wenn dasselbe deutsche Wort im Englischen
verschieden heißt; Ort ist die id davor (HTML) bzw. `js.<abschnitt>` (JavaScript), bei Literalen in einem Ausdruck
`… in:<Anfang des äußeren Texts>`. Der Lauf bricht ab, wenn
  * ein deutsches Textstück keinen Eintrag hat (neu oder nach der Übersetzung geändert),
  * ein Eintrag zu keinem Textstück mehr passt (deutscher Text geändert oder entfernt),
  * ein englischer Text leer ist, andere {{platzhalter}} oder ${ausdrücke} hat als der deutsche
    oder das Trennzeichen seines Literals/Attributs enthält,
  * in der englischen Fassung noch Deutsch steht (Umlaute, häufige Wörter; `deutsch_rest`).
Texte, die im Englischen gleich bleiben (Planetennamen, „Transit“ …), stehen im Abschnitt `=== gleich` je eine Zeile
(mehrzeilige als Eintrag mit gleichem `--- en`). Code-Stellen, die sich im Englischen ändern (Zahlenformat „de-DE“,
CSV-Trennzeichen, Verweise auf Dateien), stehen als `=== <kennung> [code]` mit genauem Ausschnitt aus dem deutschen
Quelltext; sie werden nach der Übersetzung ersetzt und müssen mindestens einmal vorkommen. `[code vorher]` ersetzt
schon vor der Übersetzung; so kann der neue Code deutschen Text enthalten, der dann wie jeder andere übersetzt wird
(etwa eine kürzere Beschriftung nur für das Handy). Zeilen mit `# ` am Anfang
sind Kommentare.

Werkzeug für Textänderungen im Deutschen:
    python3 -I zweite-erde/scripts/i18n.py pruefen     # Vorlagen und sieb.js prüfen, Befunde mit nächstem Eintrag zeigen
    python3 -I zweite-erde/scripts/i18n.py nachtragen  # fehlende Textstücke als Einträge mit leerem `--- en` anhängen
    python3 -I zweite-erde/scripts/i18n.py liste       # alle Textstücke mit Ort
Die Beschriftungen aus den Daten (sieb-daten.en.txt, story-daten.en.txt) prüfen build_analyse.py und build_story.py.
"""
import difflib
import re
import sys
from dataclasses import dataclass, field
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
I18N = ROOT / "zweite-erde" / "i18n"

INLINE = {"a", "b", "i", "em", "strong", "span", "br", "code", "small", "sup", "sub", "u", "output", "abbr", "wbr"}
TEXT_ATTR = {"aria-label", "title", "placeholder", "alt"}
BUCHSTABE = "A-Za-zÄÖÜäöüß"
RX_WORT = re.compile(f"[{BUCHSTABE}]{{2,}}")
RX_PLATZ = re.compile(r"\{\{([a-z0-9_]+)\}\}")
# Klein geschriebene Strings in JavaScript sind meist Code (Klassen, Schlüssel, Ereignisse). Text sind sie nur mit einem
# dieser Wörter: einzeln (EINZEL) oder in einer Wortgruppe (KLEIN).
EINZEL = {"gemessen", "luftlos", "unbekannt", "keine", "ja", "nein", "besteht", "ohne", "bis", "von", "entdeckt"}
KLEIN = EINZEL | {"eher", "nicht", "nur", "weder", "noch", "bis", "mit", "und", "oder", "von", "der", "die", "das", "den",
                  "kein", "im", "am", "zu", "ab", "alle", "alles", "über", "unter", "zum", "zur", "sicher", "ausgeschlossen",
                  "wahrscheinlich", "bewertbar", "bewertbaren", "gezeitengebunden", "nach", "sortiert"}
RX_CODE = re.compile(r"^\s*(var\(|#|rgba?\(|url\(|\(|\[|\.[a-zA-Z]|@|[a-z-]+\s*:\s*[^ ]|[\w.-]+\.(js|css|html|csv|json)\b|https?:)")


# ----------------------------------------------------------------------------------------------- Übersetzungsdatei
@dataclass
class Eintrag:
    id: str
    de: str
    en: str
    code: bool = False
    vorher: bool = False    # Code-Stelle vor der Übersetzung ersetzen (der neue Code darf deutschen Text enthalten)
    kontext: str = ""       # regulärer Ausdruck auf den Ort (HTML-id davor bzw. js.<abschnitt>); leer = überall
    genutzt: int = 0


@dataclass
class Woerterbuch:
    pfad: Path
    eintraege: list = field(default_factory=list)
    gleich: set = field(default_factory=set)
    gleich_genutzt: set = field(default_factory=set)

    def __post_init__(self):
        self.nach_de = {}
        for e in self.eintraege:
            if not e.code:
                gleiche = self.nach_de.setdefault(e.de, [])
                if any(x.kontext == e.kontext for x in gleiche):
                    raise SystemExit(f"{self.pfad.name}: deutscher Text doppelt ({gleiche[0].id}, {e.id})")
                gleiche.append(e)

    def suche(self, de, kontext=""):
        """Englischer Text zu einem deutschen; Einträge mit passendem `kontext` gehen vor."""
        kandidaten = self.nach_de.get(de, [])
        e = next((x for x in kandidaten if x.kontext and re.search(x.kontext, kontext)), None) \
            or next((x for x in kandidaten if not x.kontext), None)
        if e:
            e.genutzt += 1
            return e.en
        if de in self.gleich:
            self.gleich_genutzt.add(de)
            return de
        return None


def lade(pfad):
    pfad = Path(pfad)
    eintraege, gleich, akt, teil, puffer = [], set(), None, None, []

    def ablegen():
        if akt is None or teil is None:
            return
        text = "\n".join(puffer).strip("\n")
        if akt["id"] == "gleich":
            gleich.update(z for z in (l.rstrip() for l in puffer) if z and not z.startswith("#"))
        else:
            akt[teil] = text

    for zeile in pfad.read_text(encoding="utf-8").split("\n"):
        if zeile == "#" or zeile.startswith("# "):
            continue
        if zeile.startswith("=== "):
            ablegen()
            if akt and akt["id"] != "gleich":
                eintraege.append(akt)
            kopf = zeile[4:].strip()
            akt = {"id": re.sub(r"\[code( vorher)?\]", "", kopf).strip(), "code": "[code" in kopf, "vorher": "[code vorher]" in kopf}
            teil, puffer = None, []
        elif zeile.startswith("--- ") and akt is not None:
            ablegen()
            teil, puffer = zeile[4:].strip(), []
        elif teil is not None:
            puffer.append(zeile)
    ablegen()
    if akt and akt["id"] != "gleich":
        eintraege.append(akt)
    fehler = [a["id"] for a in eintraege if "de" not in a or "en" not in a]
    if fehler:
        raise SystemExit(f"{pfad.name}: Einträge ohne --- de/--- en: {', '.join(fehler)}")
    ids = [a["id"] for a in eintraege]
    doppelt = sorted({i for i in ids if ids.count(i) > 1})
    if doppelt:
        raise SystemExit(f"{pfad.name}: Kennung doppelt: {', '.join(doppelt)}")
    return Woerterbuch(pfad, [Eintrag(a["id"], a["de"], a["en"], a["code"], a["vorher"], a.get("kontext", ""))
                              for a in eintraege], gleich)


# ----------------------------------------------------------------------------------------------- Zerlegung
@dataclass
class Stueck:
    a: int              # Anfang im Quelltext
    b: int              # Ende
    art: str            # html, attr, str, tpl
    kontext: str = ""
    ausdruecke: list = field(default_factory=list)     # [(a, b)] der ${…} innerhalb (nur tpl/attr in Templates)


def textartig_html(s):
    """HTML-Lauf oder Attribut: Text, sobald zwei Buchstaben außerhalb von Tags und Platzhaltern stehen."""
    s = re.sub(r"<[^>]*>", " ", s)
    s = RX_PLATZ.sub(" ", s)
    s = s.replace("\x01", " ")
    return bool(RX_WORT.search(s) or re.search(r"\d,\d", s))


def textartig_js(s):
    """JavaScript-String: Text, wenn er nach Sprache aussieht (Umlaut, Pfeil, Großschreibung, mehrere Wörter,
    bestimmte deutsche Wörter), nicht nach Code (CSS, Selektor, Pfad, Klasse, Schlüssel, Ereignisname)."""
    s0 = re.sub(r"<[^>]*>", " ", s.replace("\x01", " ")).strip()
    if not RX_WORT.search(s0):
        return False
    if re.search("[äöüÄÖÜß]", s0):
        return True
    if ("_" in s0 and " " not in s0) or RX_CODE.match(s0) or re.search(r"[A-Za-z]\(", s0):
        return False
    if re.search("[→←↓↑]", s0):
        return True
    w = [re.sub(r"[^\wäöüß]", "", t) for t in s0.split() if re.search(f"[{BUCHSTABE}]", t)]
    if not re.search("[A-Z]", s0):
        return (w[0] in EINZEL) if len(w) == 1 else any(x in KLEIN for x in w)
    if re.search(r"(^|[^A-Za-z0-9_$.-])[A-ZÄÖÜ][a-zäöüß]", s0):
        return True
    return len(w) >= 2 and not re.search(r"[{};=]", s0)


def _tag_ende(s, i):
    """Ende eines Tags ab '<' (Anführungszeichen in Attributen beachten)."""
    q = None
    j = i + 1
    while j < len(s):
        c = s[j]
        if q:
            if c == q:
                q = None
        elif c in "\"'":
            q = c
        elif c == ">":
            return j + 1
        j += 1
    return len(s)


RX_ATTR = re.compile(r'([a-zA-Z_:][-a-zA-Z0-9_:.]*)(?:\s*=\s*("([^"]*)"|\'([^\']*)\'|[^\s"\'>]+))?')


def _attribute(s, a, b):
    """Attribute eines Tags s[a:b] als (name, wert_a, wert_b)."""
    m = re.match(r"<\s*/?\s*([a-zA-Z0-9-]+|\x01+)", s[a:b])
    if not m:
        return None, []
    name = m.group(1).lower()
    out = []
    for am in RX_ATTR.finditer(s, a + m.end(), b - 1):
        if am.group(3) is not None:
            out.append((am.group(1).lower(), am.start(3), am.end(3)))
        elif am.group(4) is not None:
            out.append((am.group(1).lower(), am.start(4), am.end(4)))
    return name, out


def html_stuecke(s, a=0, b=None, kontext="", maske=None, js_rekursion=True):
    """Textstücke in HTML s[a:b]. maske: Kopie von s, in der ${…} durch \\x01 ersetzt ist (für Template-Literale)."""
    b = len(s) if b is None else b
    m = maske if maske is not None else s
    out = []
    lauf = None        # [anfang, ende]
    ctx = kontext

    def lauf_ende():
        nonlocal lauf
        if lauf:
            la, lb = lauf
            while la < lb and m[la].isspace():
                la += 1
            while lb > la and m[lb - 1].isspace():
                lb -= 1
            if la < lb and textartig_html(m[la:lb]):
                out.append(Stueck(la, lb, "html", ctx))
        lauf = None

    i = a
    while i < b:
        if m.startswith("<!--", i):
            lauf_ende()
            j = m.find("-->", i)
            i = b if j < 0 else j + 3
            continue
        if m[i] == "<" and i + 1 < b and (m[i + 1].isalpha() or m[i + 1] in "/\x01"):
            j = min(_tag_ende(m, i), b)
            name, attrs = _attribute(m, i, j)
            schliessend = m[i + 1] == "/"
            if name in INLINE:
                if lauf is None:
                    lauf = [i, j]
                lauf[1] = j
            else:
                lauf_ende()
                if not schliessend:
                    meta = name == "meta" and re.search(r'(name="description"|property="og:(title|description)")', m[i:j])
                    for an, va, vb in attrs:
                        if an == "id":
                            ctx = re.sub(r"\x01+", "", m[va:vb]).strip("-") or ctx
                        if (an in TEXT_ATTR or (meta and an == "content")) and textartig_html(m[va:vb]):
                            out.append(Stueck(va, vb, "attr", ctx))
                    if name in ("script", "style"):
                        k = m.lower().find(f"</{name}", j)
                        k = b if k < 0 else k
                        if name == "script" and js_rekursion and 'type="application/ld+json"' not in m[i:j]:
                            out.extend(js_stuecke(s, j, k, ctx))
                        i = k
                        continue
            i = j
            continue
        if lauf is None:
            lauf = [i, i + 1]
        lauf[1] = i + 1
        i += 1
    lauf_ende()
    return out


RX_VOR_REGEX = re.compile(r"(^|[=(,:\[!&|?{};+\-*%<>~^]|\breturn|\btypeof|\bcase)\s*$")


def _js_ende_string(s, i, q):
    j = i + 1
    while j < len(s):
        if s[j] == "\\":
            j += 2
            continue
        if s[j] == q:
            return j
        j += 1
    raise SystemExit(f"String ohne Ende ab {i}")


def _js_ausdruck_ende(s, i):
    """i zeigt hinter '${': Ende des Ausdrucks (Position der schließenden '}')."""
    tiefe = 0
    j = i
    while j < len(s):
        c = s[j]
        if c in "\"'":
            j = _js_ende_string(s, j, c) + 1
            continue
        if c == "`":
            j = _js_template_ende(s, j) + 1
            continue
        if c == "/" and s.startswith("//", j):
            j = s.find("\n", j)
            continue
        if c == "/" and s.startswith("/*", j):
            j = s.find("*/", j) + 2
            continue
        if c == "/" and RX_VOR_REGEX.search(s[max(0, j - 30):j]):
            j = _js_regex_ende(s, j) + 1
            continue
        if c == "{":
            tiefe += 1
        elif c == "}":
            if tiefe == 0:
                return j
            tiefe -= 1
        j += 1
    raise SystemExit("Ausdruck ohne Ende")


def _js_template_ende(s, i):
    j = i + 1
    while j < len(s):
        if s[j] == "\\":
            j += 2
            continue
        if s[j] == "`":
            return j
        if s.startswith("${", j):
            j = _js_ausdruck_ende(s, j + 2) + 1
            continue
        j += 1
    raise SystemExit(f"Template ohne Ende ab {i}")


def _js_regex_ende(s, i):
    j = i + 1
    klasse = False
    while j < len(s):
        c = s[j]
        if c == "\\":
            j += 2
            continue
        if c == "[":
            klasse = True
        elif c == "]":
            klasse = False
        elif c == "/" and not klasse:
            return j
        elif c == "\n":
            raise SystemExit(f"Regex ohne Ende ab {i}: {s[i:i+40]!r}")
        j += 1
    raise SystemExit("Regex ohne Ende")


def js_stuecke(s, a=0, b=None, kontext="js"):
    """Textstücke in JavaScript s[a:b]."""
    b = len(s) if b is None else b
    out = []
    i = a
    while i < b:
        c = s[i]
        if s.startswith("//", i):
            i = s.find("\n", i)
            i = b if i < 0 else i
            continue
        if s.startswith("/*", i):
            i = s.find("*/", i) + 2
            continue
        if c in "\"'":
            j = _js_ende_string(s, i, c)
            if textartig_js(s[i + 1:j]):
                out.append(Stueck(i + 1, j, "str", kontext))
            i = j + 1
            continue
        if c == "`":
            j = _js_template_ende(s, i)
            out.extend(template_stuecke(s, i + 1, j, kontext))
            i = j + 1
            continue
        if c == "/" and RX_VOR_REGEX.search(s[max(a, i - 30):i]):
            i = _js_regex_ende(s, i) + 1
            continue
        i += 1
    return out


def template_stuecke(s, a, b, kontext):
    """Template-Literal s[a:b] (ohne Backticks): Ausdrücke maskieren, Textläufe wie HTML, Ausdrücke rekursiv."""
    ausdruecke = []
    i = a
    while i < b:
        if s[i] == "\\":
            i += 2
            continue
        if s.startswith("${", i):
            j = _js_ausdruck_ende(s, i + 2)
            ausdruecke.append((i, j + 1))
            i = j + 1
            continue
        i += 1
    maske = list(s)
    for x, y in ausdruecke:
        for k in range(x, y):
            maske[k] = "\x01"
    maske = "".join(maske)
    out = []
    for st in html_stuecke(s, a, b, kontext, maske=maske, js_rekursion=False):
        st.art = "tpl" if st.art == "html" else "attr"
        # Text in Templates: als Lauf, wenn er Sprache enthält; reine Code-Templates (translate(…), Pfade) bleiben
        statisch = maske[st.a:st.b]
        if st.art == "tpl" and not textartig_js(re.sub(r"<[^>]*>", " ", statisch)):
            continue
        st.ausdruecke = [(x, y) for x, y in ausdruecke if st.a <= x and y <= st.b]
        out.append(st)
    for x, y in ausdruecke:
        out.extend(js_stuecke(s, x + 2, y - 1, kontext))
    return out


# ----------------------------------------------------------------------------------------------- Übersetzen
def _ausdruecke(text):
    """${…} in einem Text (mit Verschachtelung)."""
    out, i = [], 0
    while True:
        i = text.find("${", i)
        if i < 0:
            return out
        j = _js_ausdruck_ende(text, i + 2)
        out.append(text[i:j + 1])
        i = j + 1


def stuecke(s, art):
    """Alle Textstücke; JavaScript-Stücke bekommen als Ort den Abschnitt (Kommentar-Überschrift /* ==== … davor)."""
    out = html_stuecke(s) if art == "html" else js_stuecke(s)
    skripte = [(m.end(), m.end() + s[m.end():].find("</script")) for m in re.finditer(r"<script[^>]*>", s)] if art == "html" \
        else [(0, len(s))]
    koepfe = [(m.start(), m.group(1)) for m in re.finditer(r"/\* =+\n\s*([^\n]+)", s)]
    for st in out:
        if any(a <= st.a < b for a, b in skripte):
            kopf = [t for p, t in koepfe if p < st.a]
            st.kontext = "js." + (re.sub(r"[^a-z0-9]+", "-", kopf[-1].split(":")[0].split("(")[0].lower()).strip("-")[:24]
                                  if kopf else "start")
    return out


def uebersetze(s, art, wb, quelle="", probleme=None):
    """Übersetzt den Quelltext s (art: 'html' oder 'js') mit dem Wörterbuch wb. Gibt den neuen Text zurück."""
    eigene = probleme is None
    probleme = [] if eigene else probleme
    # Code-Stellen „vorher“: im deutschen Quelltext ersetzen; enthält der neue Code Text, wird er danach übersetzt
    for e in wb.eintraege:
        if e.code and e.vorher:
            n = s.count(e.de)
            if n == 0:
                probleme.append(("code", quelle, None, e.de))
            else:
                e.genutzt += n
                s = s.replace(e.de, e.en)
    alle = stuecke(s, art)
    # Verschachtelte Stücke (Literale in Ausdrücken eines Template-Laufs) werden beim äußeren Stück übersetzt
    aussen = [st for st in alle if not any(o is not st and o.a <= st.a and st.b <= o.b for o in alle)]
    innen = [st for st in alle if st not in aussen]

    def text_von(st):
        de = s[st.a:st.b]
        en = wb.suche(de, st.kontext)
        if en is None:
            probleme.append(("fehlt", quelle, st, de))
            return de
        if en == "" and de != "":
            probleme.append(("leer", quelle, st, de))
            return de
        if sorted(set(RX_PLATZ.findall(de))) != sorted(set(RX_PLATZ.findall(en))):
            probleme.append(("platzhalter", quelle, st, de))
        if st.art in ("tpl", "attr") and st.ausdruecke:
            de_ausdr = [s[x:y] for x, y in st.ausdruecke]
            en_ausdr = _ausdruecke(en)
            if sorted(set(de_ausdr)) != sorted(set(en_ausdr)):
                probleme.append(("ausdruck", quelle, st, de))
                return de
            # Ausdrücke selbst übersetzen (verschachtelte Literale; ihr Ort ist „<ort> in:<Anfang des äußeren Texts>“)
            for (x, y), roh in zip(st.ausdruecke, de_ausdr):
                drin = [i for i in innen if x <= i.a and i.b <= y]
                for i in drin:
                    if " in:" not in i.kontext:
                        i.kontext += " in:" + " ".join(de.split())[:40]
                neu = "${" + _ersetze(s, x + 2, y - 1, drin) + "}"
                en = en.replace(roh, neu)
        if st.art == "str" and s[st.a - 1] in en.replace("\\" + s[st.a - 1], ""):
            probleme.append(("trennzeichen", quelle, st, de))
        if st.art == "attr" and '"' in en:
            probleme.append(("trennzeichen", quelle, st, de))
        return en

    def _ersetze(text, a, b, liste):
        out, i = [], a
        for st in sorted(liste, key=lambda x: x.a):
            if st.a < i:
                continue
            # nur äußerste innerhalb von [a, b)
            if any(o is not st and o.a <= st.a and st.b <= o.b for o in liste):
                continue
            out.append(text[i:st.a])
            out.append(text_von(st))
            i = st.b
        out.append(text[i:b])
        return "".join(out)

    # Ausdrücke außerhalb von Textläufen (z. B. Code-Templates) enthalten ebenfalls Literale: die sind in `aussen`.
    neu = _ersetze(s, 0, len(s), aussen)
    # Code-Stellen danach: Ausschnitte aus dem deutschen Quelltext ohne Text (Zahlenformat, Trennzeichen, Dateien)
    for e in wb.eintraege:
        if e.code and not e.vorher:
            n = neu.count(e.de)
            if n == 0:
                probleme.append(("code", quelle, None, e.de))
            else:
                e.genutzt += n
                neu = neu.replace(e.de, e.en)
    if eigene:
        melde(probleme, [wb])
    return neu


def wert(wb, de, ort, probleme):
    """Ein Text aus den Daten (Beschriftung, Name): englische Fassung oder Befund „fehlt“."""
    en = wb.suche(de, ort)
    if en is None:
        probleme.append(("fehlt", wb.pfad.name, Stueck(0, 0, "daten", ort), de))
        return de
    return en


# Deutsch, das nach der Übersetzung nicht mehr vorkommen darf (Umlaute, häufige Wörter und Begriffe der Seiten)
RX_DEUTSCH = re.compile(r"[äöüÄÖÜß]|\b(und|der|das|nicht|mit|von|für|ist|sind|eine|einen|ein|auf|bei|aus|nach|oder|auch|"
                        r"wird|kein|keine|noch|nur|schon|wie|zum|zur|im|dem|den|des|sich|bis|ohne|alle|ja|nein|weiter|"
                        r"gemessen|unbekannt|sicher|eher|Planeten|Erde|Licht|Stern|Sterne|Schwerkraft|Lichtjahre|Kandidat|"
                        r"Kandidaten|Entfernung|Erwartungswert|Grenze|Grenzen|Gestein|Liste|Sieb|Stufe|Auswahl|Fach|Urteil|"
                        r"Spanne|Masse|Bahn|Klima|Akt|Schritt|Punkt|Punkte|Seite|Lj|Mittel|Wert|Werte)\b")


def deutsch_rest(s, art, woerterbuecher, quelle):
    """Befunde für Textstücke der englischen Fassung, die noch deutsch aussehen. Absichtlich gleich gebliebene Texte
    (Einträge mit en = de, Zeilen unter „gleich“) zählen nicht."""
    gleich = set()
    for wb in woerterbuecher:
        gleich |= wb.gleich | {e.en for e in wb.eintraege if e.en == e.de}
    out = []
    for st in stuecke(s, art):
        t = s[st.a:st.b]
        if t in gleich:
            continue
        sichtbar = RX_PLATZ.sub(" ", re.sub(r"<[^>]*>", " ", re.sub(r"\$\{[^}]*\}", " ", t)))
        m = RX_DEUTSCH.search(sichtbar) or re.search(r"(?<![\d,])\d+,\d{1,2}(?!\d)|\b\d{2}\.\d{2}\.\d{4}\b", sichtbar)
        if m:
            out.append(("deutsch", quelle, st, f"„{m.group(0)}“ in: {t}"))
    return out


def melde(probleme, woerterbuecher, abbrechen=True):
    """Probleme und ungenutzte Einträge ausgeben; bei Fehlern abbrechen."""
    zeilen = []
    for art, quelle, st, de in probleme:
        wo = f"{quelle} [{st.kontext}]" if st else quelle
        if art == "fehlt":
            wb = woerterbuecher[0]
            nah = difflib.get_close_matches(de, [e.de for e in wb.eintraege if not e.code], n=1, cutoff=0.5)
            hinweis = ""
            if nah:
                e = wb.nach_de[nah[0]][0]
                hinweis = f"\n      nächster Eintrag {e.id} (geändert?):\n      de: {_kurz(e.de)}"
            zeilen.append(f"  ohne Übersetzung: {wo}\n      {_kurz(de)}{hinweis}")
        elif art == "leer":
            zeilen.append(f"  englischer Text leer: {wo}: {_kurz(de)}")
        elif art == "platzhalter":
            zeilen.append(f"  andere {{{{platzhalter}}}} im Englischen: {wo}: {_kurz(de)}")
        elif art == "ausdruck":
            zeilen.append(f"  andere ${{ausdrücke}} im Englischen: {wo}: {_kurz(de)}")
        elif art == "trennzeichen":
            zeilen.append(f"  Trennzeichen im englischen Text: {wo}: {_kurz(de)}")
        elif art == "deutsch":
            zeilen.append(f"  noch deutsch in der englischen Fassung: {wo}: {_kurz(de)}")
        elif art == "code":
            zeilen.append(f"  Code-Stelle nicht gefunden (Code geändert?): {wo}: {_kurz(de)}")
        else:
            zeilen.append(f"  {art}: {wo}: {_kurz(de)}")
    for wb in woerterbuecher:
        for e in wb.eintraege:
            if not e.genutzt:
                zeilen.append(f"  Eintrag {wb.pfad.name}:{e.id} passt zu keinem deutschen Text mehr (geändert oder entfernt):\n"
                              f"      de: {_kurz(e.de)}")
        for g in sorted(wb.gleich - wb.gleich_genutzt):
            zeilen.append(f"  {wb.pfad.name}: Zeile unter „gleich“ kommt nicht mehr vor: {g}")
    if zeilen and abbrechen:
        raise SystemExit("Übersetzung unvollständig:\n" + "\n".join(zeilen) +
                         "\n\nAblauf: zweite-erde/README.md, Abschnitt „Englische Fassung“.")
    return zeilen


def _kurz(t, n=160):
    t = " ".join(t.split())
    return t if len(t) <= n else t[:n] + " …"


# ----------------------------------------------------------------------------------------------- Werkzeug
QUELLEN = {  # Übersetzungsdatei → (Quelltext, Art)
    "story.en.txt": (ROOT / "zweite-erde" / "story_template.html", "html"),
    "analyse.en.txt": (ROOT / "zweite-erde" / "analyse_template.html", "html"),
    "sieb.en.txt": (ROOT / "assets" / "zweite-erde" / "sieb.js", "js"),
}


def _nachtragen(datei, quelle, art):
    s = quelle.read_text(encoding="utf-8")
    wb = lade(I18N / datei) if (I18N / datei).exists() else Woerterbuch(I18N / datei)
    neu, gesehen, zaehler = [], set(), {}
    for st in stuecke(s, art):
        de = s[st.a:st.b]
        if wb.suche(de, st.kontext) is not None or de in gesehen:
            continue
        gesehen.add(de)
        k = st.kontext or "text"
        zaehler[k] = zaehler.get(k, 0) + 1
        basis = f"{datei.split('.')[0]}.{k}"
        nr = zaehler[k]
        while f"{basis}.{nr}" in {e.id for e in wb.eintraege} | {x[0] for x in neu}:
            nr += 1
        neu.append((f"{basis}.{nr}", de))
    if neu:
        with open(I18N / datei, "a", encoding="utf-8") as f:
            for i, de in neu:
                f.write(f"\n=== {i}\n--- de\n{de}\n--- en\n\n")
    print(f"{datei}: {len(neu)} neue Einträge angehängt")


def main():
    befehl = sys.argv[1] if len(sys.argv) > 1 else "pruefen"
    if befehl == "nachtragen":
        I18N.mkdir(parents=True, exist_ok=True)
        for datei, (quelle, art) in QUELLEN.items():
            _nachtragen(datei, quelle, art)
        return
    if befehl == "pruefen":
        ok = True
        for datei, (quelle, art) in QUELLEN.items():
            wb = lade(I18N / datei)
            probleme = []
            uebersetze(quelle.read_text(encoding="utf-8"), art, wb, quelle.name, probleme)
            zeilen = melde(probleme, [wb], abbrechen=False)
            print(f"{datei}: {len(wb.eintraege)} Einträge, {len(wb.gleich)} gleich, {len(zeilen)} Befunde")
            for z in zeilen:
                print(z)
            ok = ok and not zeilen
        print("Hinweis: Beschriftungen aus den Daten (sieb-daten.en.txt, story-daten.en.txt) prüfen build_analyse.py und build_story.py.")
        sys.exit(0 if ok else 1)
    if befehl == "liste":
        for datei, (quelle, art) in QUELLEN.items():
            s = quelle.read_text(encoding="utf-8")
            for st in stuecke(s, art):
                print(f"{datei} {st.art:4} [{st.kontext}] {_kurz(s[st.a:st.b], 120)}")
        return
    raise SystemExit(__doc__)


if __name__ == "__main__":
    main()
