"""0.8.1: Herkunft online. Hinter der Lakehouse-Tabelle Dataflows (Gen1, Gen2 beide Formate) und Shortcuts über eine
nachgebaute Fabric- und Power-BI-API (keine echten Aufrufe). Nur GET und getDefinition."""
import base64
import os
import shutil
import sys
import tempfile
import unittest

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, ".."))
sys.path.insert(0, HERE)

from fabscan import ausnahmen, checks, fetch, herkunft, themen, tmdl  # noqa: E402
from test_herkunft import ENTITY, HOST, TENANT, WS, b32, make_repo, table  # noqa: E402

FAB = fetch.FABRIC
PBI = fetch.POWERBI
LH = "1a1a1a1a-0000-4000-8000-000000000001"           # Lakehouse im App-Workspace
EP = "79ca832d-0000-48f0-bc09-8646155cafcf"           # SQL-Endpunkt dieses Lakehouse (wie in test_herkunft)
WS2 = "bbbbbbbb-0000-4000-8000-000000000002"          # Workspace hinter einem Shortcut
LH2 = "2b2b2b2b-0000-4000-8000-000000000002"
WS3 = "cccccccc-0000-4000-8000-000000000003"          # Workspace ohne Zugriff
LH3 = "3c3c3c3c-0000-4000-8000-000000000003"
DF2 = "d2d2d2d2-0000-4000-8000-000000000002"          # Dataflow Gen2 (CI/CD), älteres Format
DF1 = "d1d1d1d1-0000-4000-8000-000000000001"          # Dataflow Gen1 in WS2
DFX = "dddddddd-0000-4000-8000-00000000000d"          # Dataflow Gen1 ohne Exportrecht

GEN2 = f'''section Section1;
shared Abfrage = let
  Quelle = Excel.Workbook(Web.Contents("https://contoso-my.sharepoint.com/personal/max_muster_contoso_com/Documents/Umsatz.xlsx"), null, true)
in
  Quelle;
shared DestinationForWriteToDatabaseTableFrom_Abfrage = let
  Pattern = Lakehouse.Contents([]),
  Navigation_1 = Pattern{{[workspaceId = "{WS}"]}}[Data],
  Navigation_2 = Navigation_1{{[lakehouseId = "{LH}"]}}[Data],
  TableNavigation = Navigation_2{{[Id = "umsatz", ItemKind = "Table"]}}?[Data]?
in
  TableNavigation;
shared WriteToDatabaseTableFrom_Abfrage = let
  W = Pipeline.ExecuteAction(ValueAction.WithTransaction([Target = DestinationForWriteToDatabaseTableFrom_Abfrage], (txn) => {{TableAction.InsertRows(txn[Target], Abfrage)}}))
in
  W;
'''
GEN1 = f'''section Section1;
shared Kunden = let
  Quelle = Sql.Database("crm.contoso.example", "crm"),
  dbo_Kunden = Quelle{{[Schema="dbo",Item="Kunden"]}}[Data]
in
  dbo_Kunden;
shared Kunden_DataDestination = let
  Pattern = Lakehouse.Contents([CreateNavigationProperties = false]),
  Navigation_1 = Pattern{{[workspaceId = "{WS2}"]}}[Data],
  Navigation_2 = Navigation_1{{[lakehouseId = "{LH2}"]}}[Data],
  TableNavigation = Navigation_2{{[Id = "kunden", ItemKind = "Table"]}}?[Data]?
in
  TableNavigation;
'''
EXPRESSIONS = f'''expression DatabaseQuery =
\t\tlet
\t\t\tdatabase = Sql.Database("{HOST}", "{EP}")
\t\tin
\t\t\tdatabase
expression Fremd =
\t\tlet
\t\t\tQuelle = AzureStorage.DataLake("https://onelake.dfs.fabric.microsoft.com/{WS3}/{LH3}", [HierarchicalNavigation=true])
\t\tin
\t\t\tQuelle
'''
TABLES = {
    "Umsatz": table("Umsatz", ENTITY.format("Umsatz", "umsatz")),
    "Kunden": table("Kunden", ENTITY.format("Kunden", "kunden")),
    "Fremd": table("Fremd", ENTITY.format("Fremd", "fremd").replace("expressionSource: DatabaseQuery",
                                                                    "expressionSource: Fremd")),
}


def b64(s):
    return base64.b64encode(s.encode()).decode()


class FakeApi:
    """Antwortet wie die Fabric- und Power-BI-API. Merkt sich alle Aufrufe."""

    def __init__(self):
        self.calls = []

    def __call__(self, method, url, token, body=None):
        self.calls.append((method, url))
        u = url.split("?")[0]
        if method == "POST":
            if u == f"{FAB}/workspaces/{WS}/dataflows/{DF2}/getDefinition":
                return 200, {"definition": {"parts": [{"path": "queryMetadata.json", "payload": b64("{}")},
                                                      {"path": "mashup.pq", "payload": b64(GEN2)}]}}
            return 404, {"error": "unbekannt"}
        ws_items = {
            WS: [{"id": LH, "displayName": "Vertrieb", "type": "Lakehouse"},
                 {"id": EP, "displayName": "Vertrieb", "type": "SQLEndpoint"},
                 {"id": "eeee0000-0000-4000-8000-00000000000e", "displayName": "Lager", "type": "Warehouse"},
                 {"id": DF2, "displayName": "Umsatz laden", "type": "Dataflow"}],
            WS2: [{"id": LH2, "displayName": "Stammdaten", "type": "Lakehouse"}],
        }
        routes = {
            f"{FAB}/workspaces/{WS}": (200, {"id": WS, "displayName": "Vertrieb Apps"}),
            f"{FAB}/workspaces/{WS2}": (200, {"id": WS2, "displayName": "Stammdaten"}),
            f"{FAB}/workspaces/{WS3}": (403, {"error": "kein Zugriff"}),
            f"{FAB}/workspaces/{WS}/items": (200, {"value": ws_items[WS]}),
            f"{FAB}/workspaces/{WS2}/items": (200, {"value": ws_items[WS2]}),
            f"{FAB}/workspaces/{WS}/lakehouses": (200, {"value": [{"id": LH, "displayName": "Vertrieb", "properties": {
                "sqlEndpointProperties": {"id": EP, "connectionString": HOST}}}]}),
            f"{FAB}/workspaces/{WS}/warehouses": (400, {"error": "SkuNotSupported"}),
            f"{FAB}/workspaces/{WS2}/lakehouses": (200, {"value": [{"id": LH2, "displayName": "Stammdaten", "properties": {}}]}),
            f"{FAB}/workspaces/{WS}/dataflows": (200, {"value": [{"id": DF2, "displayName": "Umsatz laden"}]}),
            f"{FAB}/workspaces/{WS2}/dataflows": (200, {"value": []}),
            f"{PBI}/groups/{WS}/dataflows": (200, {"value": [{"objectId": DF2, "name": "Umsatz laden", "generation": 2}]}),
            f"{PBI}/groups/{WS2}/dataflows": (200, {"value": [{"objectId": DF1, "name": "Kunden Gen1"},
                                                              {"objectId": DFX, "name": "Fremder Gen1"}]}),
            f"{PBI}/groups/{WS2}/dataflows/{DF1}": (200, {"pbi:mashup": {"document": GEN1}}),
            f"{PBI}/groups/{WS2}/dataflows/{DFX}": (401, {"error": "DataflowUnauthorizedError"}),
            f"{FAB}/workspaces/{WS}/items/{LH}/shortcuts": (200, {"value": [
                {"name": "kunden", "path": "Tables", "target": {"type": "OneLake", "oneLake": {
                    "workspaceId": WS2, "itemId": LH2, "path": "Tables/kunden"}}}]}),
            f"{FAB}/workspaces/{WS2}/items/{LH2}/shortcuts": (200, {"value": []}),
        }
        return routes.get(u, (404, {"error": "unbekannt"}))


def online_catalog(api):
    f = fetch.Fetcher(type("A", (), {"tenant": TENANT, "method": "Test", "token": lambda self, r: "t"})(),
                      request=api, log=lambda *a: None, sleep=lambda s: None, admin=False)
    cat = herkunft.Catalog(tenant=TENANT)
    cat.loader = fetch.herkunft_loader(f)
    return cat


class Online(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.mkdtemp(prefix="fabscan-online-")
        self.root = make_repo(self.tmp, TABLES, EXPRESSIONS)
        self.api = FakeApi()

    def tearDown(self):
        shutil.rmtree(self.tmp, ignore_errors=True)

    def analyse(self):
        m = tmdl.find_models(self.root)[0]
        return herkunft.analyse(m, online_catalog(self.api))

    def test_dataflow_behind_lakehouse(self):
        res = self.analyse()
        t = res.tables["Umsatz"]
        self.assertEqual(t.status, "quelle", "Weg reicht über den Dataflow bis zur Quelle")
        g = res.graph
        self.assertEqual(g.nodes[f"{LH}.dbo.umsatz"]["name"], "Vertrieb.dbo.umsatz", "Endpunkt auf Lakehouse aufgelöst")
        self.assertIn(DF2, g.upstream(f"{res.model_id}.table.umsatz"))
        self.assertTrue(any(g.nodes[e]["name"].startswith("Web.Contents: https://contoso-my") for e in t.ends))
        self.assertTrue(res.online)

    def test_shortcut_and_gen1_in_other_workspace(self):
        res = self.analyse()
        g = res.graph
        up = g.upstream(f"{res.model_id}.table.kunden")
        self.assertIn(f"{LH2}.dbo.kunden", up, "Shortcut auf die Tabelle im anderen Workspace")
        self.assertIn(DF1, up)
        self.assertEqual(g.nodes[DF1]["type"], "DataflowGen1")
        self.assertEqual(res.tables["Kunden"].status, "quelle")

    def test_no_access_and_400_do_not_abort(self):
        res = self.analyse()
        self.assertEqual(res.tables["Fremd"].status, "ohne_zugriff")
        self.assertIn(WS3, res.graph.cat.denied)
        notes = " ".join(res.graph.cat.notes)
        self.assertIn("warehouses", notes, "400 auf warehouses wird Hinweis")
        self.assertIn("Fremder Gen1", notes, "401 auf einen Gen1-Export wird Hinweis")
        self.assertEqual(res.graph.cat.ws[WS], "Vertrieb Apps", "Rest des Workspace trotzdem geladen")

    def test_read_only(self):
        self.analyse()
        posts = [u for m, u in self.api.calls if m != "GET"]
        self.assertTrue(posts)
        self.assertTrue(all(u.split("?")[0].endswith("/getDefinition") for u in posts), posts)
        self.assertFalse([u for _, u in self.api.calls if "/admin/" in u])

    def test_loads_only_along_edges(self):
        self.analyse()
        loaded = {u.split("/workspaces/")[1].split("/")[0] for _, u in self.api.calls if "/workspaces/" in u}
        self.assertEqual(loaded, {WS, WS2, WS3})

    def test_findings(self):
        models = tmdl.find_models(self.root)
        apps = [checks.scan_app(d, self.root, models, {}) for d in checks.find_apps(self.root)]
        herkunft.pruefen(apps, online_catalog(self.api))
        ausnahmen.apply(apps, [])
        rules = {f.rule: f for f in apps[0].findings if f.rule.startswith("LIN-SRC")}
        self.assertIn("LIN-SRC-PERSONAL", rules, "OneDrive hinter dem Dataflow")
        self.assertIn("LIN-SRC-GEN1", rules)
        self.assertIn("LIN-SRC-EXTERNAL", rules)
        self.assertIn("ohne Zugriff", rules["LIN-SRC-UNKNOWN"].title)
        self.assertNotIn("max_muster", rules["LIN-SRC-PERSONAL"].title)
        self.assertEqual(themen.reach(apps[0]), "Herkunft geprüft bis Lakehouse", "ein Weg endet ohne Zugriff")


    def test_cli_repo_with_herkunft(self):
        """fabscan <repo> --herkunft lädt über den Fetcher nach; ohne den Schalter keine Aufrufe."""
        import io
        import json
        from contextlib import redirect_stdout
        from unittest import mock
        from fabscan import cli
        real = fetch.Fetcher

        def fake_fetcher(auth=None, admin=None, **kw):
            return real(type("A", (), {"tenant": TENANT, "method": "Test", "token": lambda self, r: "t"})(),
                        request=self.api, log=lambda *a: None, sleep=lambda s: None, admin=False)
        out = os.path.join(self.tmp, "out")
        with mock.patch.object(fetch, "Fetcher", fake_fetcher), redirect_stdout(io.StringIO()),                 mock.patch("sys.stderr", new=io.StringIO()):
            cli.main([self.root, "-o", out, "-q", "--kein-vorlauf"])
            self.assertEqual(self.api.calls, [], "ohne --herkunft keine API-Aufrufe")
            cli.main([self.root, "-o", out, "-q", "--kein-vorlauf", "--herkunft"])
        self.assertTrue(self.api.calls)
        with open(os.path.join(out, "befunde.json"), encoding="utf-8") as fh:
            data = json.load(fh)
        self.assertTrue(data["herkunft"]["abdeckung"]["online"])
        self.assertIn("LIN-SRC-GEN1", {r["rule"] for r in data["findings"]})
        with open(os.path.join(out, "bericht.html"), encoding="utf-8") as fh:
            page = fh.read()
        self.assertIn("mit Dataflows und Shortcuts", page)
        self.assertIn("Umsatz laden", page)
        self.assertNotIn("max_muster", page)


if __name__ == "__main__":
    unittest.main()
