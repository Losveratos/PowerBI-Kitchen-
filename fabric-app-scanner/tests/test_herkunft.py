"""0.8.0: Herkunft der App-Modelle offline (recherche/05-lineage.md, Stufe A). M- und TMDL-Ausschnitte sind
anonymisierte Muster aus dem Lesetest (Namen, Pfade, IDs ersetzt)."""
import base64
import json
import os
import shutil
import sys
import tempfile
import unittest
import uuid

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, ".."))
sys.path.insert(0, HERE)

from fabscan import ausnahmen, checks, cli, config, export, herkunft, querylog, report, scanapi, themen, tmdl  # noqa: E402

TENANT = "11111111-2222-3333-4444-555555555555"
WS = "aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee"
ENDPOINT = "79ca832d-0000-48f0-bc09-8646155cafcf"
LAKEHOUSE = "0d64a64c-4f06-4235-9c27-ffacd98c7193"


def b32(g):
    return base64.b32encode(uuid.UUID(g).bytes_le).decode().rstrip("=").lower()


HOST = f"{b32(TENANT)}-{b32(WS)}.datawarehouse.fabric.microsoft.com"


def part_m(name, code):
    body = "\n".join("\t\t\t\t" + line for line in code.strip().splitlines())
    return f"\n\tpartition '{name}' = m\n\t\tmode: import\n\t\tsource =\n{body}\n\n\tannotation PBI_ResultType = Table\n"


def table(name, part, columns=("Wert",), measures=(), hidden=False):
    cols = "".join(f"\n\tcolumn {c}\n\t\tdataType: string\n" + ("\t\tisHidden\n" if hidden else "") + f"\t\tsourceColumn: {c}\n"
                   for c in columns)
    ms = "".join(f"\n\tmeasure '{m}' = 1\n" for m in measures)
    return f"table '{name}'\n\tlineageTag: x\n{ms}{cols}{part}"


ENTITY = "\n\tpartition {0} = entity\n\t\tmode: directLake\n\t\tsource\n\t\t\tentityName: {1}\n\t\t\tschemaName: dbo\n\t\t\texpressionSource: DatabaseQuery\n"

TABLES = {
    "Umsatz": table("Umsatz", part_m("Umsatz", '''let
    Quelle = Excel.Workbook(File.Contents("C:\\Users\\Max.Muster\\Documents\\Umsatz 2026.xlsx"), null, true),
    Blatt = Quelle{[Item="Umsatz",Kind="Sheet"]}[Data]
in
    Blatt''')),
    "Plan": table("Plan", part_m("Plan", '''let
    Quelle = SharePoint.Files("https://contoso-my.sharepoint.com/personal/max_muster_contoso_com/", [ApiVersion = 15]),
    Datei = Quelle{[Name="Plan.xlsx"]}[Content]
in
    Excel.Workbook(Datei)''')),
    "Ziele": table("Ziele", part_m("Ziele", '''let
    Quelle = Excel.Workbook(Web.Contents("https://contoso-my.sharepoint.com/personal/erika_beispiel_contoso_com/Documents/Ziele.xlsx"), null, true)
in
    Quelle''')),
    "Regionen": table("Regionen", part_m("Regionen", '''let
    Quelle = Table.FromRows(Json.Document(Binary.Decompress(Binary.FromText("i45WMjCwMjBQ0lEyMLcytQTSfpnpGSVKsTpAGQuIjKEhRMY3vygvMy8dLGdoBJWD6nJMK0ktysvPz4PIQnUaGUNkXctSITpjAQ==", BinaryEncoding.Base64), Compression.Deflate)), let _t = ((type nullable text) meta [Serialized.Text = true]) in type table [Region = _t])
in
    Quelle''')),
    "Nutzung": table("Nutzung", part_m("Nutzung", '''let
    Source = UsageMetricsDataConnector.GetMetricsData(BaseUrl & "/metadata/v201906/metrics/workspace/" & WorkspaceId & "/reportviews"),
    metricsTable = Table.FromRecords(Source)
in
    metricsTable''')),
    "Kalender": table("Kalender", part_m("Kalender", '''let
    Start = #date(2025, 1, 1),
    Tage = List.Dates(Start, 730, #duration(1, 0, 0, 0)),
    T = Table.FromList(Tage, Splitter.SplitByNothing(), {"Datum"})
in
    T''')),
    "Kennzahlen": table("Kennzahlen", part_m("Kennzahlen", '''let
    Quelle = Table.FromRows(Json.Document(Binary.Decompress(Binary.FromText("i44FAA==", BinaryEncoding.Base64), Compression.Deflate)), let _t = ((type nullable text) meta [Serialized.Text = true]) in type table [Spalte = _t])
in
    Quelle'''), columns=("Spalte",), measures=("Umsatz gesamt",), hidden=True),
    "Bestand": table("Bestand", ENTITY.format("Bestand", "bestand")),
    "Kunden": table("Kunden", part_m("Kunden", '''let
    Quelle = Sql.Database("sql.contoso.example", "crm"),
    dbo_Kunden = Quelle{[Schema="dbo",Item="Kunden"]}[Data]
in
    dbo_Kunden''')),
}
EXPRESSIONS = f'''expression DatabaseQuery =
\t\tlet
\t\t\tdatabase = Sql.Database("{HOST}", "{ENDPOINT}")
\t\tin
\t\t\tdatabase
\tlineageTag: 9bdcbc8b-171c-5d2a-afb6-ea8f3b36c585
'''

DAX = "EVALUATE SUMMARIZECOLUMNS('Umsatz'[Wert], 'Bestand'[Wert], \"U\", [Umsatz gesamt])\n"

RAYFIN = """id: herkunft-app
services:
  auth:
    enabled: true
  staticHosting:
    assetAccess: protected
connectors:
  - name: zahlen
    type: fabric-semanticmodel
    config:
      workspaceId: aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee
      itemId: 56f44b5a-9b2f-4540-86aa-a400d0c2a7c2
    auth:
      type: delegated
"""


def make_repo(tmp, tables=TABLES, expressions=EXPRESSIONS):
    root = os.path.join(tmp, "repo")
    mdl = os.path.join(root, "Zahlen.SemanticModel")
    os.makedirs(os.path.join(mdl, "definition", "tables"))
    with open(os.path.join(mdl, ".platform"), "w", encoding="utf-8") as fh:
        json.dump({"metadata": {"type": "SemanticModel", "displayName": "Zahlen"},
                   "config": {"logicalId": tmdl.item_to_logical("56f44b5a-9b2f-4540-86aa-a400d0c2a7c2")}}, fh)
    for name, text in tables.items():
        with open(os.path.join(mdl, "definition", "tables", f"{name}.tmdl"), "w", encoding="utf-8") as fh:
            fh.write(text)
    if expressions:
        with open(os.path.join(mdl, "definition", "expressions.tmdl"), "w", encoding="utf-8") as fh:
            fh.write(expressions)
    app = os.path.join(root, "apps", "herkunft-app")
    os.makedirs(os.path.join(app, "rayfin"))
    os.makedirs(os.path.join(app, "src", "queries", "zahlen"))
    with open(os.path.join(app, "rayfin", "rayfin.yml"), "w", encoding="utf-8") as fh:
        fh.write(RAYFIN)
    with open(os.path.join(app, "src", "queries", "zahlen", "kpi.dax"), "w", encoding="utf-8") as fh:
        fh.write(DAX)
    return root


def scan(root, catalog=None, klarnamen=False):
    models = tmdl.find_models(root)
    apps = [checks.scan_app(d, root, models, {}) for d in checks.find_apps(root)]
    block = herkunft.pruefen(apps, catalog or herkunft.Catalog(), klarnamen)
    return apps, block


class Parser(unittest.TestCase):
    def test_tmdl_partitions_and_expressions(self):
        parts = tmdl.read_partitions(TABLES["Bestand"])
        self.assertEqual(parts[0]["kind"], "entity")
        self.assertEqual((parts[0]["entityName"], parts[0]["schemaName"], parts[0]["expressionSource"]),
                         ("bestand", "dbo", "DatabaseQuery"))
        self.assertIn("File.Contents", tmdl.read_partitions(TABLES["Umsatz"])[0]["body"])
        self.assertEqual(list(tmdl.read_expressions(EXPRESSIONS)), ["DatabaseQuery"])

    def test_old_gen2_destination_is_output(self):
        """Lücke 2: älteres Gen2-Format (Muster aus dem Lesetest): Ziel ist DestinationFor…, nicht Eingang."""
        doc = f'''section Section1;
[Staging = "DefaultModelStorage"]
shared Abfrage = let
  Quelle = OData.Feed("https://services.odata.org/TripPinRESTierService/People", null, [Implementation = "2.0"]),
  #"Andere Spalten entfernt" = Table.SelectColumns(Quelle, {{"UserName", "FirstName", "LastName"}})
in
  #"Andere Spalten entfernt";
shared DestinationForWriteToDatabaseTableFrom_Abfrage = let
  Pattern = Lakehouse.Contents([]),
  Navigation_1 = Pattern{{[workspaceId = "{WS}"]}}[Data],
  Navigation_2 = Navigation_1{{[lakehouseId = "{LAKEHOUSE}"]}}[Data],
  TableNavigation = Navigation_2{{[Id = "odata_people", ItemKind = "Table"]}}?[Data]?,
  Table = NavigationTable.CreateTableOnDemand(TableNavigation, #table(type table[UserName = text], {{}}), [DeleteWhenEmpty = true])
in
  Table;
[Staging = "DefaultModelStorage"]
shared WriteToDatabaseTableFrom_TransformForOutputToDatabaseTableFrom_Abfrage = let
  W = Pipeline.ExecuteAction(ValueAction.WithTransaction([Target = DestinationForWriteToDatabaseTableFrom_Abfrage], (txn) => {{TableAction.DeleteRows(txn[Target]), TableAction.InsertRows(txn[Target], TransformForOutputToDatabaseTableFrom_Abfrage), Action.DoNothing}}))
in
  W;
shared TransformForOutputToDatabaseTableFrom_Abfrage = let
    SourceTable = Table.SelectColumns(Abfrage, {{"UserName"}})
in
    SourceTable;
'''
        inputs, outputs = herkunft.parse_mashup(doc)
        self.assertEqual([r[0] for r in inputs], ["source"])
        self.assertEqual(inputs[0][1], "OData.Feed")
        self.assertEqual([(r[0], r[3]) for r in outputs], [("table", "odata_people")])
        g = herkunft.Graph()
        g.add_mashup({"id": "df1", "name": "OData", "type": "DataflowGen2", "ws_id": WS, "text": doc})
        tbl = f"{LAKEHOUSE}.dbo.odata_people"
        self.assertIn(("df1", tbl), g.edges, "Dataflow schreibt die Tabelle (Richtung Quelle → Ziel)")
        self.assertNotIn((tbl, "df1"), g.edges)

    def test_new_gen2_destination(self):
        doc = f'''section Section1;
shared Abfrage = let Quelle = Web.Contents("https://example.org/daten.csv") in Csv.Document(Quelle);
shared Abfrage_DataDestination = let
  Pattern = Lakehouse.Contents([CreateNavigationProperties = false]),
  Navigation_1 = Pattern{{[workspaceId = "{WS}"]}}[Data],
  Navigation_2 = Navigation_1{{[lakehouseId = "{LAKEHOUSE}"]}}[Data],
  TableNavigation = Navigation_2{{[Id = "daten", ItemKind = "Table"]}}?[Data]?
in
  TableNavigation;
'''
        inputs, outputs = herkunft.parse_mashup(doc)
        self.assertEqual(inputs[0][1:3], ("Web.Contents", "https://example.org/daten.csv"))
        self.assertEqual(outputs[0][3], "daten")

    def test_fabric_host(self):
        """Lücke 3: Workspace aus dem Hostnamen, geprüft gegen die Tenant-ID, mit Rückfall."""
        self.assertEqual(herkunft.fabric_host(HOST, TENANT)["workspace"], WS)
        self.assertIn("abgeleitet", herkunft.fabric_host(HOST, TENANT)["hinweis"])
        self.assertIn("Tenant nicht geprüft", herkunft.fabric_host(HOST)["hinweis"])
        other = herkunft.fabric_host(HOST, "99999999-2222-3333-4444-555555555555")
        self.assertEqual(other["workspace"], "")
        self.assertIn("Workspace unbekannt", other["hinweis"])
        self.assertEqual(herkunft.fabric_host("xyz.datawarehouse.fabric.microsoft.com")["workspace"], "")
        self.assertIsNone(herkunft.fabric_host("sql.contoso.example"))

    def test_classify_unrecognised(self):
        """Lücke 1: ohne erkannte Quelle einordnen statt still verschwinden."""
        self.assertEqual(herkunft.classify_m('UsageMetricsDataConnector.GetMetricsData("x")')[0], "unbekannt")
        self.assertEqual(herkunft.classify_m('Table.FromRows(Json.Document(Binary.Decompress(Binary.FromText("abc", '
                                             'BinaryEncoding.Base64), Compression.Deflate)))')[0], "eingebettet")
        self.assertEqual(herkunft.classify_m('#table({"A"}, {{1}, {2}})')[0], "eingebettet")
        self.assertEqual(herkunft.classify_m('#table({"A"}, {})')[0], "erzeugt")
        self.assertEqual(herkunft.classify_m("List.Dates(#date(2026,1,1), 365, #duration(1,0,0,0))")[0], "erzeugt")
        self.assertEqual(herkunft.classify_m('Text.From("Foo.Bar(1)")')[0], "erzeugt", "Text in Zeichenketten zählt nicht")

    def test_fabric_sources_are_not_external(self):
        g = herkunft.Graph()
        kusto = g.nodes[g.node_source("AzureDataExplorer.Contents", "https://trd-abc.z5.kusto.fabric.microsoft.com", "db")]
        adx = g.nodes[g.node_source("AzureDataExplorer.Contents", "https://help.kusto.windows.net", "Samples")]
        self.assertEqual(herkunft.source_rule(kusto), "", "Eventhouse liegt in Fabric")
        self.assertEqual(herkunft.source_rule(adx), "LIN-SRC-EXTERNAL")

    def test_pseudo(self):
        p = herkunft.pseudo("File.Contents: C:\\Users\\Max.Muster\\Documents\\a.xlsx")
        self.assertNotIn("Max.Muster", p)
        self.assertIn("C:\\Users\\Kennung-", p)
        p = herkunft.pseudo("https://contoso-my.sharepoint.com/personal/max_muster_contoso_com/Documents/a.xlsx")
        self.assertNotIn("max_muster", p)
        self.assertIn("/personal/Kennung-", p)
        self.assertIn("max_muster", herkunft.pseudo("/personal/max_muster/", klarnamen=True))
        self.assertEqual(herkunft.pseudo("\\\\server\\share\\a.csv"), "\\\\server\\share\\a.csv")


class Model(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.mkdtemp(prefix="fabscan-herkunft-")
        self.root = make_repo(self.tmp)

    def tearDown(self):
        shutil.rmtree(self.tmp, ignore_errors=True)

    def test_statuses(self):
        m = tmdl.find_models(self.root)[0]
        res = herkunft.analyse(m, herkunft.Catalog(tenant=TENANT))
        st = {t: o.status for t, o in res.tables.items()}
        self.assertEqual(st, {"Umsatz": "quelle", "Plan": "quelle", "Ziele": "quelle", "Regionen": "eingebettet",
                              "Nutzung": "unbekannt", "Kalender": "erzeugt", "Kennzahlen": "erzeugt",
                              "Bestand": "lakehouse", "Kunden": "quelle"})
        self.assertIn("UsageMetricsDataConnector.GetMetricsData", res.tables["Nutzung"].detail)
        self.assertEqual(res.reach(), "bis Lakehouse")
        end = res.tables["Bestand"].ends[0]
        self.assertEqual(end, f"{ENDPOINT}.dbo.bestand")
        self.assertEqual(res.graph.nodes[ENDPOINT]["ws_id"], WS, "Workspace aus dem Hostnamen")
        self.assertIn("abgeleitet", res.graph.fabric_notes[ENDPOINT])

    def test_findings_and_themes(self):
        apps, block = scan(self.root)
        a = apps[0]
        by = {}
        for f in a.findings:
            if f.rule.startswith("LIN-SRC-"):
                by.setdefault(f.rule, []).append(f)
        self.assertEqual({r: len(v) for r, v in by.items()},
                         {"LIN-SRC-PERSONAL": 2, "LIN-SRC-LOCAL": 1, "LIN-SRC-EMBEDDED": 1, "LIN-SRC-UNKNOWN": 1,
                          "LIN-SRC-EXTERNAL": 1})
        self.assertTrue(all(f.severity == "fail" for f in by["LIN-SRC-PERSONAL"]))
        self.assertEqual(by["LIN-SRC-LOCAL"][0].severity, "warn")
        self.assertEqual(by["LIN-SRC-EXTERNAL"][0].severity, "info")
        text = json.dumps([f.title + f.detail + str(f.occurrences) for f in a.findings], ensure_ascii=False)
        self.assertNotIn("Max.Muster", text)
        self.assertNotIn("max_muster", text)
        self.assertNotIn("Kalender", by["LIN-SRC-UNKNOWN"][0].detail, "erzeugte Tabellen sind kein Befund")
        ts = themen.theme_status(a)
        self.assertEqual(ts["weg"][0], "rot", "persönliches OneDrive ist in der Vorgabe rot")
        self.assertEqual(themen.reach(a), "Herkunft geprüft bis Lakehouse")
        self.assertEqual(block["abdeckung"]["modelle"], 1)
        self.assertEqual(block["abdeckung"]["tabellen"], 9)
        self.assertEqual(block["abdeckung"]["bis_lakehouse"], 1)
        types = {n["typ"] for n in block["knoten"]}
        self.assertTrue({"SemanticModel", "SemanticModelTable", "SemanticModelExpression", "DataSource", "Table"} <= types)
        self.assertNotIn("max_muster", json.dumps(block))
        self.assertNotIn("definition", json.dumps(block["knoten"][0]))

    def test_actions_bundled_per_model(self):
        apps, _ = scan(self.root)
        ausnahmen.apply(apps, [])
        acts = [g for g in themen.actions(apps) if g["rule"] == "LIN-SRC-PERSONAL"]
        self.assertEqual(len(acts), 1, "zwei Quellen, eine Maßnahme je Modell")
        self.assertEqual(acts[0]["occurrences"], 2)
        self.assertEqual(acts[0]["who"], "Modell-Verantwortliche")
        self.assertEqual(acts[0]["model"], "Zahlen")

    def test_finding_id_stable_on_table_rename(self):
        apps, _ = scan(self.root)
        ausnahmen.apply(apps, [])
        before = {f.id for f in apps[0].findings if f.rule == "LIN-SRC-LOCAL"}
        tables = dict(TABLES)
        tables["Umsatz"] = TABLES["Umsatz"].replace("table 'Umsatz'", "table 'Erlöse'")
        tmp2 = tempfile.mkdtemp(prefix="fabscan-herkunft-")
        try:
            apps2, _ = scan(make_repo(tmp2, tables))
            ausnahmen.apply(apps2, [])
            after = {f.id for f in apps2[0].findings if f.rule == "LIN-SRC-LOCAL"}
        finally:
            shutil.rmtree(tmp2, ignore_errors=True)
        self.assertEqual(before, after)

    def test_no_partitions_not_checked(self):
        """Modelle ohne Partitionen (INFO.VIEW, alte Testdaten): kein Befund, keine Abdeckung."""
        from test_cli import fixture_repo
        root = fixture_repo(os.path.join(self.tmp, "alt"))
        apps, block = scan(root)
        self.assertIsNone(block)
        self.assertFalse([f for a in apps for f in a.findings if f.rule.startswith("LIN-SRC")])

    def test_nothing_recognised_is_grey(self):
        tables = {"Nutzung": TABLES["Nutzung"].replace("table 'Nutzung'", "table 'Umsatz'")}
        tmp2 = tempfile.mkdtemp(prefix="fabscan-herkunft-")
        try:
            apps, _ = scan(make_repo(tmp2, tables, ""))
        finally:
            shutil.rmtree(tmp2, ignore_errors=True)
        self.assertEqual(themen._grey(apps[0]).get("weg"), "Herkunft des Modells nicht erkennbar")


class Severity(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.mkdtemp(prefix="fabscan-sev-")
        self.root = make_repo(self.tmp)

    def tearDown(self):
        shutil.rmtree(self.tmp, ignore_errors=True)

    def test_parse(self):
        sev, warns = config.parse_severity({"lin-src-personal": "WARN", "X": "laut"})
        self.assertEqual(sev, {"LIN-SRC-PERSONAL": "warn"})
        self.assertEqual(len(warns), 1)

    def test_cli_severity_and_contract(self):
        with open(os.path.join(self.root, "fabscan.json"), "w", encoding="utf-8") as fh:
            json.dump({"severity": {"LIN-SRC-PERSONAL": "warn", "SEC-BUILD": "off"}}, fh)
        out = os.path.join(self.tmp, "out")
        self.assertEqual(cli.main([self.root, "-o", out, "-q", "--kein-vorlauf"]), 0)
        with open(os.path.join(out, "befunde.json"), encoding="utf-8") as fh:
            data = json.load(fh)
        self.assertEqual(data["schema_version"], 5)
        self.assertEqual(data["settings"]["severity"], {"LIN-SRC-PERSONAL": "warn", "SEC-BUILD": "off"})
        rules = {(r["rule"], r["severity"]) for r in data["findings"]}
        self.assertIn(("LIN-SRC-PERSONAL", "warn"), rules)
        self.assertNotIn("SEC-BUILD", {r for r, _ in rules})
        self.assertTrue(all(r["theme"] == "weg" for r in data["findings"] if r["rule"].startswith("LIN-SRC")))
        self.assertEqual(data["themes"]["herkunft-app"]["weg"], "gelb", "auf ⚠ gesetzt: gelb statt rot")
        self.assertIn("herkunft", data)
        with open(os.path.join(out, "bericht.html"), encoding="utf-8") as fh:
            page = fh.read()
        self.assertIn("Regel LIN-SRC-PERSONAL auf ⚠ gesetzt", page)
        self.assertIn("Herkunft der Modelltabellen", page)
        self.assertIn("Herkunft geprüft bis Lakehouse", page)
        self.assertIn("Workspace aus dem SQL-Hostnamen abgeleitet", page)
        self.assertNotIn("Max.Muster", page)
        self.assertNotIn("max_muster", page)
        self.assertNotIn("fonts.googleapis", page)
        with open(os.path.join(out, "zusammenfassung.md"), encoding="utf-8") as fh:
            md = fh.read()
        self.assertIn("Eingestellte Schwere", md)

    def test_klarnamen(self):
        out = os.path.join(self.tmp, "out")
        cli.main([self.root, "-o", out, "-q", "--kein-vorlauf", "--klarnamen"])
        with open(os.path.join(out, "bericht.html"), encoding="utf-8") as fh:
            self.assertIn("Max.Muster", fh.read())


class Tenant(unittest.TestCase):
    def test_scanner_source_and_definition_format(self):
        """Scanner-API (source mit M-Ausdruck) und getDefinition (partitions) liefern dieselbe Herkunft."""
        scan_result = {"workspaces": [{"id": WS, "name": "Finanzen", "datasets": [{
            "id": "56f44b5a-9b2f-4540-86aa-a400d0c2a7c2", "name": "Zahlen",
            "expressions": [{"name": "Pfad", "expression": '"C:\\Daten\\umsatz.csv" meta [IsParameterQuery=true]'}],
            "tables": [{"name": "Umsatz", "columns": [], "measures": [],
                        "source": [{"expression": "let Q = Csv.Document(File.Contents(Pfad)) in Q"}]},
                       {"name": "Bestand", "columns": [], "measures": [],
                        "partitions": [{"name": "Bestand", "kind": "entity", "body": "", "entityName": "bestand",
                                        "schemaName": "dbo", "expressionSource": "DL"}]}]}]}]}
        scan_result["workspaces"][0]["datasets"][0]["expressions"].append(
            {"name": "DL", "expression": f'let S = AzureStorage.DataLake("https://onelake.dfs.fabric.microsoft.com/{WS}/{LAKEHOUSE}") in S'})
        m = scanapi.load_scan(scan_result)[0]
        self.assertEqual(m.item_id, "56f44b5a-9b2f-4540-86aa-a400d0c2a7c2")
        res = herkunft.analyse(m)
        self.assertEqual(res.tables["Umsatz"].status, "quelle")
        self.assertEqual(res.graph.nodes[res.tables["Umsatz"].ends[0]]["name"], "File.Contents: C:\\Daten\\umsatz.csv",
                         "Parameter aufgelöst")
        self.assertEqual(res.tables["Bestand"].ends, [f"{LAKEHOUSE}.dbo.bestand"])
        self.assertEqual(res.model_id, "56f44b5a-9b2f-4540-86aa-a400d0c2a7c2", "ID wie lineage_artifacts")
        self.assertIn("1 aus Quelle (lokal)", herkunft.short(m))

    def test_definition_parts_keep_partitions(self):
        from fabscan import fetch
        parts = [{"path": "definition/tables/Bestand.tmdl",
                  "payload": base64.b64encode(TABLES["Bestand"].encode()).decode()},
                 {"path": "definition/expressions.tmdl", "payload": base64.b64encode(EXPRESSIONS.encode()).decode()}]
        ds = fetch._dataset_from_parts("Zahlen", parts)
        self.assertEqual(ds["tables"][0]["partitions"][0]["kind"], "entity")
        self.assertEqual(ds["expressions"][0]["name"], "DatabaseQuery")

    def test_staging_items_hidden(self):
        self.assertTrue(herkunft.SYSTEM_ITEMS.match("DataflowsStagingLakehouse"))
        self.assertTrue(herkunft.SYSTEM_ITEMS.match("DataflowsStagingWarehouse"))
        self.assertTrue(herkunft.SYSTEM_ITEMS.match("DataflowsStagingLakehouse (1)"))
        self.assertTrue(herkunft.SYSTEM_ITEMS.match("StagingLakehouseForDataflows"))
        self.assertFalse(herkunft.SYSTEM_ITEMS.match("Finanzen Lakehouse"))


if __name__ == "__main__":
    unittest.main()
