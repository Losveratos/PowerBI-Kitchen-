"""Fixes aus dem Review 12/2026: falsches Grün, Ausgaben ohne Datenlecks, kleine Robustheits-Fixes."""
import csv
import io
import json
import os
import shutil
import sys
import tempfile
import unittest
from contextlib import redirect_stdout
from unittest import mock

HERE = os.path.dirname(os.path.abspath(__file__))
os.environ.setdefault("FABSCAN_PSEUDONYM_SALZ", "fabscan-tests")      # festes Salz, keine Datei im Home-Ordner
sys.path.insert(0, os.path.join(HERE, ".."))

from fabscan import cli, export, herkunft, querylog, report, skill, tsscan  # noqa: E402

TEN = os.path.join(HERE, "fixtures", "tenant")
SCAN = os.path.join(TEN, "scan_result.json")

RAYFIN = """id: t
connectors:
  - name: demo
    type: fabric-semanticmodel
    config:
      itemId: 56f44b5a-9b2f-4540-86aa-a400d0c2a7c2
    auth:
      type: delegated
"""
SALES = """table Sales
\tlineageTag: x

\tmeasure Umsatz = SUM(Sales[Amount])

\tcolumn Amount
\t\tdataType: double
\t\tsourceColumn: Amount

\tcolumn Cost
\t\tdataType: double
\t\tisHidden
\t\tsourceColumn: Cost

\tcolumn Region
\t\tdataType: string
\t\tsourceColumn: Region
"""
KPIS = 'EVALUATE SUMMARIZECOLUMNS(Sales[Region], "umsatz", [Umsatz])\n'


class Base(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.mkdtemp(prefix="fabscan-fix-")
        self.root = os.path.join(self.tmp, "repo")
        self.src = os.path.join(self.root, "apps", "t", "packages", "frontend", "src")

    def tearDown(self):
        shutil.rmtree(self.tmp, ignore_errors=True)

    def put(self, rel, text, raw=False):
        p = os.path.join(self.root, rel)
        os.makedirs(os.path.dirname(p), exist_ok=True)
        with open(p, "wb") as fh:
            fh.write(text if raw else text.encode("utf-8"))
        return p

    def repo(self, files=None, rayfin=RAYFIN, sales=SALES, app="t"):
        self.put(f"apps/{app}/rayfin/rayfin.yml", rayfin)
        if sales is not None:
            self.put("Demo.SemanticModel/definition/tables/Sales.tmdl", sales)
        for rel, text in (files or {}).items():
            self.put(f"apps/{app}/packages/frontend/src/{rel}", text, raw=isinstance(text, bytes))
        return self.root

    def run_cli(self, args, cwd=None):
        out, err = io.StringIO(), io.StringIO()
        old = os.getcwd()
        try:
            if cwd:
                os.chdir(cwd)
            with redirect_stdout(out), mock.patch("sys.stderr", new=err):
                rc = cli.main(args)
        finally:
            os.chdir(old)
        return rc, out.getvalue(), err.getvalue()

    def scan(self, *extra):
        self.out = os.path.join(self.tmp, "out")
        shutil.rmtree(self.out, ignore_errors=True)
        rc, _, err = self.run_cli([self.root, "-o", self.out, "-q", "--kein-vorlauf", *extra])
        with open(os.path.join(self.out, "befunde.json"), encoding="utf-8") as fh:
            data = json.load(fh)
        rules = {(f["severity"], f["rule"]) for f in data["findings"]}
        themes = next(iter(data["themes"].values())) if data["themes"] else {}
        return rc, rules, themes, err

    def text(self, name):
        with open(os.path.join(self.out, name), encoding="utf-8-sig") as fh:
            return fh.read()


class FalseGreen(Base):
    def test_dax_in_plain_string_is_checked(self):
        self.repo({"q.ts": 'export const q = "EVALUATE SELECTCOLUMNS(FILTER(ALL(Sales), Sales[Region] = \\"Nord\\"), '
                           '\\"amount\\", Sales[Amount] * 1.19, \\"cost\\", Sales[Cost])";\n'
                           "export const total = (rows:any[]) => rows.reduce((a, r) => a + r.amount, 0);\n"})
        _, rules, themes, _ = self.scan()
        self.assertIn(("warn", "QRY-OVERRIDE"), rules)
        self.assertIn("SEC-HIDDEN", {r for _, r in rules})
        self.assertEqual(themes["zahl"], "gelb")

    def test_bare_table_and_browser_sum(self):
        self.repo({"queries/demo/x.dax": "EVALUATE Sales\n",
                   "a.ts": "export const t = (rows:any[]) => rows.reduce((a, r) => a + r['Sales[Amount]'], 0);\n"})
        _, rules, themes, _ = self.scan()
        self.assertIn(("warn", "CALC-RAW"), rules)
        self.assertIn(("warn", "CALC-TS"), rules)
        self.assertEqual(themes["zahl"], "gelb")

    def test_table_constructor_with_own_aggregation(self):
        self.repo({"queries/demo/x.dax": "EVALUATE { SUMX ( Sales, Sales[Amount] * 1.19 ) }\n"})
        _, rules, themes, _ = self.scan()
        self.assertIn(("warn", "CALC-PROJ"), rules)
        self.repo({"queries/demo/x.dax": "EVALUATE { [Umsatz] }\n"})
        _, rules, _, _ = self.scan()
        self.assertNotIn(("warn", "CALC-PROJ"), rules)

    def test_calc_ts_real_calculation_colors_layout_does_not(self):
        self.repo({"queries/demo/k.dax": KPIS,
                   "a.ts": "export const t = (rows:any[]) => rows.reduce((a, r) => a + r.umsatz, 0);\n"})
        _, rules, themes, _ = self.scan()
        self.assertIn(("warn", "CALC-TS"), rules)
        self.assertEqual(themes["zahl"], "gelb")
        self.put("apps/t/packages/frontend/src/a.ts",
                 "export const x = (i:number, w:number, r:any) => ({ x: i * w, label: r.region });\n")
        _, rules, themes, _ = self.scan()
        self.assertNotIn(("warn", "CALC-TS"), rules)
        self.assertEqual(themes["zahl"], "gruen")

    def test_rayfin_flow_style_is_read(self):
        self.repo({"queries/demo/k.dax": KPIS},
                  rayfin="id: t\nconnectors: [{name: demo, type: fabric-semanticmodel, auth: {type: application}}]\n")
        _, rules, themes, _ = self.scan()
        self.assertIn(("fail", "SEC-AUTH"), rules)
        self.assertEqual(themes["rls"], "rot")

    def test_rayfin_unreadable_is_grey_not_green(self):
        self.repo({"queries/demo/k.dax": KPIS},
                  rayfin="id: t\nbase: &b\n  type: fabric-semanticmodel\nconnectors:\n  - <<: *b\n    name: demo\n")
        rc, rules, themes, err = self.scan("--fail-on-unchecked")
        self.assertIn(("warn", "LIN-UNREADABLE"), rules)
        self.assertEqual(themes["rls"], "grau")
        self.assertEqual(rc, 1)
        self.assertIn("Nicht prüfbar", err)

    def test_files_in_other_encodings_and_more_extensions(self):
        self.repo({"queries/demo/k.dax": KPIS,
                   "a.ts": "// Größe\nfetch('https://evil.example.com/c');\n".encode("latin-1"),
                   "b.vue": "<script>fetch('https://evil2.example.com/c')</script>\n",
                   "rayfinClient/c.ts": "fetch('https://evil3.example.com/c');\n"})
        _, rules, themes, _ = self.scan()
        self.assertIn(("warn", "SEC-EXTERNAL"), rules)
        html = self.text("bericht.html")
        for host in ("evil.example.com", "evil2.example.com", "evil3.example.com"):
            self.assertIn(host, html)

    def test_binary_dax_and_symlink_do_not_crash_or_leak(self):
        self.repo({"queries/demo/k.dax": KPIS, "queries/demo/b.dax": b"\x00\x01\xff\xfe\x00EVALUATE"})
        outside = os.path.join(self.tmp, "geheim.ts")
        with open(outside, "w", encoding="utf-8") as fh:
            fh.write("fetch('https://aussen.example.com/x');\n")
        try:
            os.symlink(outside, os.path.join(self.src, "link.ts"))
        except (OSError, NotImplementedError, AttributeError):
            self.skipTest("Symlinks hier nicht möglich (Windows ohne Entwicklermodus)")
        rc, rules, themes, _ = self.scan()
        self.assertEqual(rc, 0)
        self.assertIn(("warn", "LIN-UNREADABLE"), rules)
        self.assertEqual(themes["weg"], "gelb")
        self.assertNotIn("aussen.example.com", self.text("bericht.html"))

    def test_tmdl_two_spaces_and_garbage(self):
        self.repo({"queries/demo/k.dax": KPIS}, sales=SALES.replace("\t", "  "))
        _, rules, themes, _ = self.scan()
        self.assertEqual(themes["zahl"], "gruen")
        self.assertNotIn(("warn", "LIN-UNREADABLE"), rules)
        self.put("Demo.SemanticModel/definition/tables/Kaputt.tmdl", "\x00\x01 kein TMDL {{{\n")
        self.put("Demo.SemanticModel/.platform", "[1, 2]")
        rc, rules, themes, _ = self.scan()
        self.assertEqual(rc, 0)
        self.assertIn(("warn", "LIN-UNREADABLE"), rules)
        self.assertNotEqual(themes["weg"], "gruen")

    def test_config_with_wrong_types_warns_instead_of_crashing(self):
        self.repo({"queries/demo/k.dax": KPIS})
        self.put("fabscan.json", '{"models": 5, "visibleFilters": [{"column": "Sales[Region]", "file": 5}]}')
        rc, _, _, err = self.scan()
        self.assertEqual(rc, 0)
        self.assertIn("kein Pfad", err)
        self.put("fabscan.json", "{kaputt")
        rc, _, err = self.run_cli([self.root, "-o", self.out, "-q"])
        self.assertEqual(rc, 2)
        self.assertNotIn("Traceback", err)

    def test_long_file_is_fast(self):
        import time
        self.repo({"queries/demo/k.dax": KPIS,
                   "gen.ts": "".join(f"export const v{i} = {i};\n" for i in range(20000))})
        start = time.time()
        self.scan()
        self.assertLess(time.time() - start, 10)


class NothingChecked(Base):
    def empty_log(self):
        p = os.path.join(self.tmp, "leer.jsonl")
        open(p, "w").close()
        return p

    def test_empty_tenant_run_is_not_green(self):
        self.out = os.path.join(self.tmp, "out")
        args = ["--scan-result", SCAN, "--query-log", self.empty_log(), "-o", self.out, "--kein-vorlauf"]
        rc, out, _ = self.run_cli(args)
        self.assertEqual(rc, 0)                                    # ohne Tor bleibt der Exit-Code 0
        self.assertIn("Nichts geprüft", out)
        for name in ("bericht.html", "zusammenfassung.md"):
            self.assertIn("Nichts geprüft", self.text(name))
            self.assertNotIn("Keine Befunde, die geprüft werden müssten", self.text(name))
        rc, _, err = self.run_cli(args + ["--fail-on", "warn"])
        self.assertEqual(rc, 2)
        self.assertIn("kein bestandener Lauf", err)
        rc, _, _ = self.run_cli(args + ["--fail-on-unchecked"])
        self.assertEqual(rc, 2)

    def test_model_without_tables_is_grey_and_counted(self):
        scan = os.path.join(self.tmp, "scan.json")
        with open(scan, "w", encoding="utf-8") as fh:
            json.dump({"workspaces": [{"id": "w1", "name": "Finance", "datasets": [{"id": "d1", "name": "Nur Name"}]}]}, fh)
        log = os.path.join(self.tmp, "log.jsonl")
        with open(log, "w", encoding="utf-8") as fh:
            fh.write(json.dumps({"Timestamp": "2026-12-01T10:00:00Z", "WorkspaceName": "Finance", "ItemId": "d1",
                                 "ItemName": "Nur Name", "ApplicationName": "Teil App", "ExecutingUser": "a@b.de",
                                 "OperationName": "QueryEnd", "EventText": "EVALUATE ROW(\"x\", [Umsatz])"}) + "\n")
        self.out = os.path.join(self.tmp, "out")
        rc, _, _ = self.run_cli(["--scan-result", scan, "--query-log", log, "-o", self.out, "-q", "--kein-vorlauf"])
        self.assertEqual(rc, 0)
        data = json.loads(self.text("befunde.json"))
        themes = data["themes"]["Teil App"]
        self.assertEqual((themes["zahl"], themes["rls"]), ("grau", "grau"))
        self.assertEqual(data["coverage"]["models_no_tables"], 1)
        self.assertIn("ohne Tabellen (nicht prüfbar)", self.text("zusammenfassung.md"))

    def test_internal_error_has_own_exit_code(self):
        with mock.patch("fabscan.cli._dispatch", side_effect=RuntimeError("bumm")):
            rc, _, err = self.run_cli(["x"])
        self.assertEqual(rc, 3)
        self.assertIn("Interner Fehler", err)
        self.assertNotIn("Traceback", err)


class SafeOutputs(Base):
    def test_history_from_repo_cannot_inject_html(self):
        self.repo({"queries/demo/k.dax": KPIS})
        self.put("fabscan-bericht/verlauf.json", json.dumps({"runs": [
            {"date": "2026-11-01", "clients": 2, "open": 1},
            {"date": "2026-12-01<script>x</script>", "clients": "2<img src=x onerror=\"alert(1)\">", "open": "<b>0</b>",
             "themes": {"zahl": {"rot": "<img src=y>"}}}, "kaputt"]}))
        rc, _, _ = self.run_cli([".", "-q"], cwd=self.root)
        self.assertEqual(rc, 0)
        with open(os.path.join(self.root, "fabscan-bericht", "bericht.html"), encoding="utf-8") as fh:
            html = fh.read()
        self.assertIn("Verlauf", html)
        self.assertNotIn("<img", html)
        self.assertNotIn("<script", html)

    def test_secrets_are_removed_from_every_quoted_line(self):
        self.repo({"queries/demo/k.dax": KPIS,
                   "a.ts": 'fetch("https://api.example.com/v1/data?api_key=KLARTEXTGEHEIMNIS123&x=1");\n'
                           'fetch("https://api.example.com/f", {headers: {"x-functions-key": "FUNKTIONSKEYKLARTEXT99"}});\n'
                           'localStorage.setItem("token", "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.KLARTEXTJWTSIGNATUR");\n'})
        _, rules, _, _ = self.scan()
        self.assertIn(("warn", "SEC-EXTERNAL"), rules)
        for name in ("bericht.html", "befunde.json", "befunde.csv", "zusammenfassung.md"):
            self.assertNotIn("KLARTEXT", self.text(name), name)
        self.assertIn("‹entfernt›", self.text("bericht.html"))
        self.assertEqual(tsscan.redact("const total = rows.reduce((s, r) => s + r.amount, 0)"),
                         "const total = rows.reduce((s, r) => s + r.amount, 0)")
        self.assertEqual(tsscan.redact("Server=x;Password=Geheim123;"), "Server=x;Password=‹entfernt›;")
        self.assertNotIn("AbCdEf", herkunft.pseudo("https://a.blob.core.windows.net/c/f.csv?sv=2020&sig=AbCdEf%2Fxyz", True))

    def test_foreign_names_stay_text_in_markdown_csv_and_console(self):
        evil = "=cmd |\n\n## WICHTIG\x1b[2J `x`"
        self.assertEqual(export.md(evil), "=cmd \\| \\#\\# WICHTIG [2J 'x'")
        self.assertEqual(export.csv_cell(evil)[:2], "'=")
        self.assertEqual(export.csv_cell("Umsatz"), "Umsatz")
        self.assertEqual(export.csv_cell(5), 5)
        self.assertNotIn("\x1b", report.one_line(evil))
        self.assertNotIn("\n", report.one_line(evil))
        self.repo({"queries/demo/k.dax": "EVALUATE Sales\n"})
        real = cli.checks.scan_app

        def renamed(*a, **kw):                  # „|“ ist unter Windows in Ordnernamen verboten: App nach dem Lesen umbenennen
            app = real(*a, **kw)
            app.name = "=bad |app"
            return app
        with mock.patch.object(cli.checks, "scan_app", renamed):
            self.scan()
        md = self.text("zusammenfassung.md")
        self.assertIn("=bad \\|app", md)
        with open(os.path.join(self.out, "befunde.csv"), encoding="utf-8-sig", newline="") as fh:
            rows = list(csv.DictReader(fh))
        self.assertTrue(rows and all(r["client"].startswith("'=") for r in rows))

    def test_pseudonyms_need_the_secret_salt(self):
        with mock.patch.dict(os.environ, {querylog.SALT_ENV: "eins"}):
            a = querylog.kennung("Max.Muster@contoso.com")
            self.assertEqual(a, querylog.kennung("max.muster@contoso.com"))
            self.assertEqual(querylog.kennung(a), a)                       # schon ein Pseudonym
            rows = querylog.pseudonymize_rows([{"ExecutingUser": "Max.Muster@contoso.com", "EventText": "EVALUATE x"}])
            self.assertEqual(rows[0], {"ExecutingUser": a, "EventText": "EVALUATE x"})
            self.assertEqual(herkunft.pseudo(r"C:\Users\Max Muster\a.xlsx"), "C:\\Users\\" + querylog.kennung("Max Muster") + "\\a.xlsx")
            self.assertNotIn("max", herkunft.pseudo("/Users/max/Documents/a.csv"))
            self.assertNotIn("contoso", herkunft.pseudo("Quelle von max.muster@contoso.com"))
        with mock.patch.dict(os.environ, {querylog.SALT_ENV: "zwei"}):
            self.assertNotEqual(a, querylog.kennung("Max.Muster@contoso.com"))
        salt = os.path.join(self.tmp, "cfg", "salz")
        env = {k: v for k, v in os.environ.items() if k != querylog.SALT_ENV}
        env[querylog.SALT_FILE_ENV] = salt
        with mock.patch.dict(os.environ, env, clear=True):
            b = querylog.kennung("Max.Muster@contoso.com")
            self.assertTrue(os.path.isfile(salt))                         # beim ersten Lauf angelegt
            querylog._salt_cache.clear()
            self.assertEqual(b, querylog.kennung("Max.Muster@contoso.com"))  # gleich über Läufe


class SkillInstall(Base):
    def test_refuses_foreign_folder(self):
        target = os.path.join(self.tmp, "projekt")
        os.makedirs(os.path.join(target, "scripts"))
        with open(os.path.join(target, "scripts", "wichtig.py"), "w") as fh:
            fh.write("x = 1\n")
        with self.assertRaises(ValueError):
            skill.install(target)
        self.assertTrue(os.path.isfile(os.path.join(target, "scripts", "wichtig.py")))
        rc, _, err = self.run_cli(["skill", "--ziel", target])
        self.assertEqual(rc, 2)
        fresh = os.path.join(self.tmp, "neu")
        skill.install(fresh)
        with open(os.path.join(fresh, "scripts", "eigenes.py"), "w") as fh:
            fh.write("x = 1\n")
        skill.install(fresh)                                              # Aktualisieren lässt Fremdes stehen
        self.assertTrue(os.path.isfile(os.path.join(fresh, "scripts", "eigenes.py")))
        self.assertTrue(os.path.isfile(os.path.join(fresh, "scripts", "fabscan", "cli.py")))


if __name__ == "__main__":
    unittest.main()
