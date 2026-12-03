"""UX-Review 03.12.2026, Paket 1 (FB-1, FB-2, FC-2, FC-3): Links aus Windows-Läufen, Zählsatz im Kopf,
Meldungen zu Ausnahmen, Aufrufe mit fehlenden Pfaden und unbekannten Schlüsseln."""
import contextlib
import glob
import io
import json
import os
import re
import shutil
import sys
import tempfile
import unittest
from unittest import mock

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, ".."))

from fabscan import ausnahmen, cli, config, export, report, texts, themen  # noqa: E402
from test_bericht import repo_apps  # noqa: E402
from test_cli import fixture_repo  # noqa: E402

META = {"remote": "https://github.com/beispiel/repo", "sha": "abc1234def", "branch": "main", "slug": "beispiel/repo"}


def run(argv):
    """cli.main mit abgefangenem stdout und stderr: (Exit-Code, stdout, stderr)."""
    out, err = io.StringIO(), io.StringIO()
    with contextlib.redirect_stdout(out), contextlib.redirect_stderr(err):
        rc = cli.main(argv)
    return rc, out.getvalue(), err.getvalue()


def write_json(path, data):
    with open(path, "w", encoding="utf-8") as fh:
        json.dump(data, fh, ensure_ascii=False)


def read(path):
    with open(path, encoding="utf-8") as fh:
        return fh.read()


class Links(unittest.TestCase):
    """FB-2: Code-Links aus Windows-Läufen führten mit %5C statt / auf 404."""

    def test_link_uses_slashes(self):
        url = report._link(META, "apps\\meine app\\src\\calc.ts", 7)
        self.assertEqual(url, "https://github.com/beispiel/repo/blob/abc1234def/apps/meine%20app/src/calc.ts#L7")

    def test_no_backslash_in_links_or_shown_paths(self):
        tmp = tempfile.mkdtemp(prefix="fabscan-links-")
        try:
            apps = list(repo_apps(fixture_repo(tmp)).values())
            for a in apps:                      # wie unter Windows: Pfade aus os.path.relpath mit Rückstrich
                for f in a.findings:
                    f.occurrences = [(o[0].replace("/", "\\"), o[1], o[2]) for o in f.occurrences]
            self.assertTrue(any("\\" in o[0] for a in apps for f in a.findings for o in f.occurrences))
            with mock.patch.object(report, "repo_meta", return_value=META):
                html = report.to_html(apps, tmp)
            self.assertIn("/blob/abc1234def/apps/bad-app/", html)
            self.assertNotIn("%5C", html)
            shown = re.findall(r"<div class='loc mono'>(?:<a [^>]*>)?([^<]*)", html)
            self.assertTrue(shown)
            self.assertFalse([s for s in shown if "\\" in s], "angezeigte Pfade mit Rückstrich")
        finally:
            shutil.rmtree(tmp, ignore_errors=True)


def worst_counts(themes: dict) -> dict:
    """Je App die schlechteste Themenfarbe, gezählt (wie der Zählsatz)."""
    out = {s: 0 for s in themen.STATES}
    for states in themes.values():
        out[min(states.values(), key=themen.STATE_ORDER.get)] += 1
    return out


class Kopf(unittest.TestCase):
    """FB-1: Kopfkacheln zählten Befunde nach Schwere, die Ampel Themen: „0 kritisch“ über einem roten Kreuz."""

    def setUp(self):
        self.tmp = tempfile.mkdtemp(prefix="fabscan-kopf-")
        apps = repo_apps(fixture_repo(self.tmp))
        good = apps["good-app"]
        # ⚠ ohne ✗, färbt das Thema Abfluss trotzdem rot (anonyme Datenrolle)
        good.name = "anon-app"
        good.add("security", "warn", "SEC-ANON", "Anonyme Rolle mit Lesezugriff", "", "apps/good-app/rayfin/rayfin.yml")
        ausnahmen.apply([good], [])
        self.apps = [good]
        self.assertEqual(sum(1 for f in good.findings if f.severity == "fail"), 0)
        self.assertEqual(themen.theme_status(good)["abfluss"][0], "rot")

    def tearDown(self):
        shutil.rmtree(self.tmp, ignore_errors=True)

    def head(self, html):
        return html[html.index("<h1>"):html.index("<h2>")]

    def test_red_theme_without_fail_has_no_contradiction(self):
        out = os.path.join(self.tmp, "o")
        paths = export.write_run(self.apps, out, "", extra={"ausnahmen": {"akzeptiert": 0, "abgelaufen": 0, "unbenutzt": []}})
        html = read(paths["html"])
        head = self.head(html)
        self.assertNotRegex(head, r">0</b><span>[^<]*kritisch")
        data = json.loads(read(paths["json"]))
        c = worst_counts(data["themes"])
        self.assertEqual(c["rot"], 1)
        self.assertIn(f"{c['rot']} von 1 Apps hat mindestens ein rotes Thema", head)
        self.assertIn(f"<b class='s fail'>{c['rot']}</b>", head)
        self.assertIn(f"{c['rot']} von 1 Apps hat mindestens ein rotes Thema", read(paths["md"]))
        self.assertNotIn("0 kritisch", read(paths["md"]))

    def test_sentence_matches_themes_in_json(self):
        tmp_apps = repo_apps(fixture_repo(os.path.join(self.tmp, "b")))
        apps = list(tmp_apps.values()) + self.apps
        out = os.path.join(self.tmp, "o2")
        paths = export.write_run(apps, out, "")
        data = json.loads(read(paths["json"]))
        c = worst_counts(data["themes"])
        sent = themen.count_sentence(apps, "Apps")
        self.assertIn(f"{c['rot']} von {len(apps)} Apps", sent)
        self.assertEqual(c["gruen"], 1)
        self.assertIn(f"{c['gruen']} ist in allen Themen unauffällig", sent)
        self.assertIn(report.html.escape(sent), read(paths["html"]))

    def test_exception_counts_in_head(self):
        aus = {"akzeptiert": 2, "abgelaufen": 1, "unbenutzt": [{"regel": "CALC-RAW"}],
               "abgelaufene": [{"id": "3f2a9c1b7d4e", "bis": "2020-01-31"}]}
        paths = export.write_run(self.apps, os.path.join(self.tmp, "o3"), "", extra={"ausnahmen": aus})
        head = self.head(read(paths["html"]))
        self.assertIn("2 bewusst akzeptiert", head)
        self.assertIn("1 wieder offen (Ausnahme abgelaufen)", head)
        self.assertIn("1 Ausnahme ohne Treffer", head)
        head0 = self.head(read(export.write_run(self.apps, os.path.join(self.tmp, "o4"), "")["html"]))
        self.assertIn("Befunde mit Ausnahme: 0 bewusst akzeptiert, 0 wieder offen", head0)


class AusnahmenMeldungen(unittest.TestCase):
    """FC-2: abgelaufene und wirkungslose Ausnahmen nur im HTML, falscher Schlüssel still ignoriert."""

    def setUp(self):
        self.tmp = tempfile.mkdtemp(prefix="fabscan-aus-")
        self.root = fixture_repo(self.tmp)
        self.out = os.path.join(self.tmp, "o")

    def tearDown(self):
        shutil.rmtree(self.tmp, ignore_errors=True)

    def test_expired_and_unused_on_stderr_and_in_summary(self):
        write_json(os.path.join(self.root, ausnahmen.FILE_NAME), {"ausnahmen": [
            {"regel": "SEC-CDN", "client": "bad-app", "begruendung": "Übergang", "bis": "2020-01-31"},
            {"regel": "CALC-RAW", "client": "gibt-es-nicht", "begruendung": "alt"},
        ]})
        rc, _, err = run([self.root, "-o", self.out, "-q"])
        self.assertEqual(rc, 0)
        line = [x for x in err.splitlines() if x.startswith("Ausnahmen:")]
        self.assertEqual(len(line), 1, err)
        self.assertIn("1 abgelaufen", line[0])
        self.assertIn("SEC-CDN bis 2020-01-31", line[0])
        self.assertIn("1 ohne Treffer", line[0])
        self.assertIn("CALC-RAW", line[0])
        md = read(os.path.join(self.out, "zusammenfassung.md"))
        self.assertIn("## Ausnahmen", md)
        para = md.split("## Ausnahmen", 1)[1]
        self.assertIn("SEC-CDN", para)
        self.assertIn("CALC-RAW", para)
        data = json.loads(read(os.path.join(self.out, "befunde.json")))
        self.assertEqual([x.get("regel") for x in data["ausnahmen"]["abgelaufene"]], ["SEC-CDN"])

    def test_quiet_when_all_exceptions_match(self):
        write_json(os.path.join(self.root, ausnahmen.FILE_NAME), {"ausnahmen": [
            {"regel": "SEC-CDN", "client": "bad-app", "begruendung": "Schrift wird bald lokal"}]})
        rc, _, err = run([self.root, "-o", self.out, "-q"])
        self.assertEqual(rc, 0)
        self.assertNotIn("Ausnahmen:", err)
        self.assertNotIn("## Ausnahmen", read(os.path.join(self.out, "zusammenfassung.md")))

    def test_unknown_keys_are_reported(self):
        write_json(os.path.join(self.root, ausnahmen.FILE_NAME), {"exceptions": [
            {"regel": "SEC-CDN", "begruendung": "x"}]})
        rc, _, err = run([self.root, "-o", self.out, "-q"])
        self.assertEqual(rc, 0)
        self.assertRegex(err, r"Hinweis Ausnahmen: .*„exceptions“.*„ausnahmen“")
        _, warns = ausnahmen.load(os.path.join(self.root, ausnahmen.FILE_NAME))
        self.assertEqual(len(warns), 1)
        write_json(os.path.join(self.root, ausnahmen.FILE_NAME), {"ausnahmen": [
            {"regel": "SEC-CDN", "begruendung": "x", "reason": "y", "verantwortich": "Team"}]})
        rules, warns = ausnahmen.load(os.path.join(self.root, ausnahmen.FILE_NAME))
        self.assertEqual(len(rules), 1)
        self.assertTrue(any("„reason“" in w and "„begruendung“" in w for w in warns), warns)
        self.assertTrue(any("„verantwortich“" in w and "„verantwortlich“" in w for w in warns), warns)


class Konfiguration(unittest.TestCase):
    """FC-3: --config und --models auf nichts liefen still durch, Tippfehler in fabscan.json blieben unbemerkt."""

    def setUp(self):
        self.tmp = tempfile.mkdtemp(prefix="fabscan-konf-")
        self.root = fixture_repo(self.tmp)
        self.out = os.path.join(self.tmp, "o")

    def tearDown(self):
        shutil.rmtree(self.tmp, ignore_errors=True)

    def test_missing_config_is_usage_error(self):
        rc, _, err = run([self.root, "-o", self.out, "-q", "--config", os.path.join(self.tmp, "fehlt.json")])
        self.assertEqual(rc, 2)
        self.assertEqual(len(err.strip().splitlines()), 1, err)
        self.assertIn("fehlt.json", err)
        self.assertFalse(os.path.exists(self.out))

    def test_missing_models_is_usage_error(self):
        rc, _, err = run([self.root, "-o", self.out, "-q", "--models", "gibt-es-nicht"])
        self.assertEqual(rc, 2)
        self.assertEqual(len(err.strip().splitlines()), 1, err)
        self.assertIn("gibt-es-nicht", err)

    def test_fetch_missing_config_is_usage_error(self):
        rc, _, err = run(["fetch", "--config", os.path.join(self.tmp, "fehlt.json"), "-o", self.out])
        self.assertEqual(rc, 2)
        self.assertIn("fehlt.json", err)

    def test_unknown_key_with_suggestion(self):
        write_json(os.path.join(self.root, config.FILE_NAME), {"modells": ["x"], "severity": {}})
        rc, _, err = run([self.root, "-o", self.out, "-q"])
        self.assertEqual(rc, 0)
        hints = [x for x in err.splitlines() if "modells" in x]
        self.assertEqual(len(hints), 1, err)
        self.assertIn("„models“", hints[0])

    def test_unknown_rule_with_suggestion(self):
        write_json(os.path.join(self.root, config.FILE_NAME), {"severity": {"SEC-NORLS": "warn", "LIN-NO-RAYFIN": "off"}})
        rc, _, err = run([self.root, "-o", self.out, "-q"])
        self.assertEqual(rc, 0)
        hints = [x for x in err.splitlines() if "SEC-NORLS" in x]
        self.assertEqual(len(hints), 1, err)
        self.assertIn("SEC-NO-RLS", hints[0])
        self.assertNotIn("LIN-NO-RAYFIN", err)
        data = json.loads(read(os.path.join(self.out, "befunde.json")))
        self.assertEqual(data["settings"]["severity"], {"LIN-NO-RAYFIN": "off"})

    def test_rule_list_covers_every_rule_in_the_code(self):
        found = set()
        for fn in glob.glob(os.path.join(HERE, "..", "fabscan", "*.py")):
            found |= set(re.findall(r'"((?:CALC|LIN|SEC|QRY|DEV)-[A-Z0-9]+(?:-[A-Z0-9]+)*)"', read(fn)))
        found |= {"CALC-DEFINE-COLUMN", "CALC-DEFINE-TABLE"}     # zusammengesetzt aus "CALC-DEFINE-" + Art
        self.assertEqual(sorted(found - set(texts.RULE_IDS)), [])


if __name__ == "__main__":
    unittest.main()
