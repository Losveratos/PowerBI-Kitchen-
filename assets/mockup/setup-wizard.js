/* MockupKitchen · Start-Assistent (ab 0.12.0)
 *
 * Ganzseitiger Dialog beim ersten Öffnen und über „Neu": sieben Fragen (Ziel, Auflösung, Daten, Use Case, Seiten mit Rolle,
 * Filter, Oberfläche), jede mit Vorgabe, danach eine Vorschau der Seiten. „Anlegen" baut das Grundgerüst aus vorhandenen Bausteinen:
 * Zielmodus (MK_APPMODE.applyTarget), Canvas-Presets, Rahmen, Seitenvorlagen (catalog.js, IBCS-inspired Templates „vt-*"),
 * Seitenrollen (p.role) und Demo-Modelle. Alles läuft über MK.reset(build): ein Rückgängig-Schritt holt den vorigen Stand.
 * „Start ohne Voreinstellung": eine leere Seite (2 × 2), Power BI, Full HD.
 *
 * Use Case = Fachthema mit passendem Demo-Modell. Je Seitenart (Übersicht, Filter, Details, Drill) nennt das Thema eine
 * Vorlage oder einen eigenen Baum (Format wie catalog.js: leaf/row/col mit roleRefs 'Tabelle.Feld'). Die Seitenart Filter
 * ist keine eigene Rolle: in Spec und Export bleibt sie eine Navigationsseite. Auf dem Handy werden die Bäume gestapelt.
 *
 * Lädt nach app.js, appmode.js, tour.js und templates-visuals.js. API: window.MK_WIZARD = { open(mode), plan(w), defaults(),
 * themes, treeFor(theme, kind, w), build(w), blank() }. Ohne DOM (Node-Test) gibt es nur die Planung.
 */
(function () {
  'use strict';
  if (window.MK_WIZARD) return;
  const MK = window.MK, I = window.MK_I18N, CAT = window.MK_CATALOG;
  if (!MK || !I || !CAT) return;
  const t = (k, v) => I.t(k, v);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const LS = 'mockupkitchen.wizard.v1';
  const lsGet = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* privat */ } };

  // ------------------------------------------------------------------ Texte
  // Kacheltitel liegen unter tpl.t.wz*: markTemplate() erkennt sie dann als Standardtext, ein Sprachwechsel übersetzt sie mit
  Object.assign(I.dict.de, {
    'tip.new': 'Neues Projekt mit dem Start-Assistenten: Ziel, Auflösung, Daten, Use Case, Seiten, Filter und Oberfläche wählen oder ohne Voreinstellung starten. Ein geänderter Entwurf wird erst nach Rückfrage ersetzt.',
    'mkw.title': 'Neues Projekt', 'mkw.sub': 'Sieben kurze Fragen, dann steht das Grundgerüst. Jede Frage hat eine Vorgabe, du kannst jederzeit überspringen.',
    'mkw.blank': 'Start ohne Voreinstellung', 'mkw.blankSub': 'Eine leere Seite (2 × 2), Power BI, Full HD',
    'mkw.back': 'Zurück', 'mkw.next': 'Weiter', 'mkw.skip': 'Überspringen', 'mkw.skipTip': 'Restliche Fragen mit der Vorgabe beantworten und zur Vorschau springen',
    'mkw.create': 'Projekt anlegen', 'mkw.createReplace': 'Entwurf ersetzen und anlegen', 'mkw.close': 'Schließen, nichts ändern',
    'mkw.progress': 'Schritt {i} von {n}', 'mkw.lang': 'English',
    'mkw.replace': 'Der aktuelle Entwurf ({n} Kacheln auf {p} Seiten) wird ersetzt. Strg+Z holt ihn zurück, das geladene Modell bleibt.',
    'mkw.step.target': 'Ziel', 'mkw.step.res': 'Auflösung', 'mkw.step.data': 'Daten', 'mkw.step.usecase': 'Use Case', 'mkw.step.pages': 'Seiten', 'mkw.step.filter': 'Filter', 'mkw.step.look': 'Oberfläche', 'mkw.step.preview': 'Vorschau',
    'mkw.q.look': 'Wie sollen die Zonen zueinander aussehen?', 'mkw.h.look': 'Töne für Seite, Kacheln, Kopfband, Filterbereich, Navigation und Fußleiste, dazu Linien, Ecken und Schatten. Ändern geht später im Reiter Design.',
    'mkw.look.live': 'So sieht Seite 1 aus', 'mkw.look.custom': 'Eigene Farben je Zone', 'mkw.look.customHint': 'Die Schrift jeder Zone wählt das Tool passend zur Fläche. Feiner einstellen geht im Reiter Design.',
    'mkw.pv.look': 'Oberfläche',
    'mkw.res.uhd': 'Ultra HD', 'mkw.res.uhd.sub': '3840 × 2160 · große Bildschirme und Wände',
    'mkw.q.target': 'Wofür entsteht der Entwurf?', 'mkw.h.target': 'Das Ziel legt Navigation, Rahmen und Kennzeichen fest. Wechseln geht später über die Pille oben.',
    'mkw.q.res': 'Welche Auflösung hat die Seite?', 'mkw.h.res': 'Schriften und Abstände skalieren mit. Ändern geht später im Reiter Design.',
    'mkw.q.data': 'Mit welchen Daten?', 'mkw.h.data': 'Demo-Modelle bringen Felder mit DAX in DE und EN. Ein eigenes Modell bleibt im Browser.',
    'mkw.q.usecase': 'Worum geht es?', 'mkw.h.usecase': 'Das Thema füllt jede Seite mit passenden Kacheln. Mit eigenem Modell kommen Layout und Visuals, die Felder ordnest du im Einrichten zu.',
    'mkw.q.pages': 'Wie viele Seiten, mit welcher Rolle?', 'mkw.h.pages': 'Die Rolle bestimmt, ob eine Seite in der Navigation steht. Mehr Seiten gehen später mit „+ Seite".',
    'mkw.q.filter': 'Wo sitzen die Filter?', 'mkw.h.filter': 'Die Felder des Themas kommen gleich in den Filterbereich.',
    'mkw.q.preview': 'So sieht das Grundgerüst aus', 'mkw.h.preview': 'Alles lässt sich danach ändern. Ein Klick auf einen Punkt springt zur Frage.',
    'mkw.res.fhd': 'Full HD', 'mkw.res.fhd.sub': '1920 × 1080 · Vorgabe für Bildschirme',
    'mkw.res.hd': 'HD', 'mkw.res.hd.sub': '1280 × 720 · Power-BI-Standard',
    'mkw.res.r43': '4:3', 'mkw.res.r43.sub': '1280 × 960 · Beamer, Tablet',
    'mkw.res.phone': 'Handy · Hochformat', 'mkw.res.phone.sub': '1080 × 1920, gestapelte Kacheln, Tab-Leiste unten',
    'mkw.res.phonePbi': 'In Power BI eine Seite im Hochformat; das Handy-Layout von Power BI ist ein eigener Schritt.',
    'mkw.data.demo': 'Demo-Modell', 'mkw.data.tmdl': 'Eigenes Modell (TMDL)', 'mkw.data.tmdlSub': 'Ordner *.SemanticModel/definition oder einzelne .tmdl-Dateien. Die Dateien bleiben im Browser.',
    'mkw.data.pickDir': 'Ordner wählen …', 'mkw.data.pickFiles': 'Dateien wählen …', 'mkw.data.loaded': '„{s}": {n} Tabellen, {m} Measures',
    'mkw.data.fail': 'Keine Tabellen gefunden. Bitte den Ordner definition bzw. die .tmdl-Dateien wählen.',
    'mkw.data.keep': 'Aktuelles Modell behalten', 'mkw.data.keepSub': '„{s}" · {n} Tabellen', 'mkw.data.newBadge': 'neu',
    'mkw.demo.controlling': 'Umsatz, Marge, Kosten nach Produkt, Region, Kunde', 'mkw.demo.sales': 'Vertrieb mit Aufträgen, Pipeline, Vertriebsteams',
    'mkw.demo.hr': 'Headcount, Fluktuation, Personalkosten', 'mkw.demo.marketing': 'Kanäle, Kampagnen, Conversions, ROAS',
    'mkw.demo.pnl': 'GuV nach Konten, Kostenstellen, Gesellschaften', 'mkw.demo.guv': 'GuV mit Kontenrahmen und Zeilentypen, FC Gesamtjahr',
    'mkw.demo.stock': 'Lagerwert, Bewegungen, Reichweite, Lieferbereitschaft', 'mkw.demo.cash': 'Bilanz, Cashflow, Liquidität je Bank',
    'mkw.uc.mgmt': 'Management-Übersicht', 'mkw.uc.mgmt.sub': 'Vier Kennzahlen, Monatsverlauf, Abweichungen und Drill',
    'mkw.uc.sales': 'Vertrieb', 'mkw.uc.sales.sub': 'Brücke zum Vorjahr, Top-Kunden, Mengen gegen Marge',
    'mkw.uc.cost': 'Kosten', 'mkw.uc.cost.sub': 'Kosten gegen Plan, je Konto und Monat',
    'mkw.uc.guv': 'GuV und Ergebnis', 'mkw.uc.guv.sub': 'GuV-Statement, Ergebnisbrücke, Kostenstellen',
    'mkw.uc.stock': 'Lager und Bestände', 'mkw.uc.stock.sub': 'Bestandsentwicklung, Lager, Artikel, Reichweite',
    'mkw.uc.cash': 'Liquidität und Cashflow', 'mkw.uc.cash.sub': 'Cashflow-Rechnung, Bilanz, Liquidität je Bank',
    'mkw.uc.hr': 'Personal', 'mkw.uc.hr.sub': 'Headcount, Fluktuation, Personalkosten je Bereich',
    'mkw.uc.mkt': 'Online-Marketing', 'mkw.uc.mkt.sub': 'Sessions, Conversions, Kampagnen, Landingpages',
    'mkw.uc.free': 'Freies Raster', 'mkw.uc.free.sub': 'Leere Kacheln, du entscheidest selbst',
    'mkw.uc.fit': 'passt zu deinen Daten', 'mkw.uc.other': 'Felder aus „{m}": bleiben offen', 'mkw.uc.own': 'Layout und Visuals, Felder offen',
    'mkw.pg.count': 'Anzahl Seiten', 'mkw.pg.n1': '1 Seite', 'mkw.pg.n': '{n} Seiten', 'mkw.pg.dflt': 'Vorgabe: {k}. Je Seite die Art unten ändern.',
    'mkw.pg.tabs': 'Die Tab-Leiste unten zeigt fünf Seiten, die übrigen Navigationsseiten liegen im Burger-Menü. Der Filter sitzt deshalb dort.',
    'mkw.pg.slot': 'Seite {n}', 'mkw.pg.inSpec': 'In der Spec: {r}',
    'mkw.pk.overview': 'Übersicht', 'mkw.pk.overview.sub': 'Kennzahlen und Hauptgrafik, in der Navigation',
    'mkw.pk.filter': 'Filter', 'mkw.pk.filter.sub': 'Slicer-Seite, z. B. fürs Handy, in der Navigation',
    'mkw.pk.detail': 'Details', 'mkw.pk.detail.sub': 'Sprung aus der Übersicht, nicht in der Navigation',
    'mkw.pk.drill': 'Drill', 'mkw.pk.drill.sub': 'Drillthrough per Rechtsklick, nicht in der Navigation',
    'mkw.pn.overview': 'Übersicht', 'mkw.pn.filter': 'Filter', 'mkw.pn.detail': 'Details', 'mkw.pn.drill': 'Drill',
    'mkw.f.right': 'Rechts', 'mkw.f.right.sub': 'Panel rechts neben den Kacheln, wie in Power BI üblich',
    'mkw.f.left': 'Links', 'mkw.f.left.sub': 'Panel links, Lesefluss beginnt bei den Filtern',
    'mkw.f.burger': 'Burger-Menü', 'mkw.f.burger.sub': 'Im Kopfband, klappt auf. In Power BI über ein Lesezeichen',
    'mkw.f.top': 'Oben', 'mkw.f.top.sub': 'Leiste über den Kacheln', 'mkw.f.none': 'Ohne', 'mkw.f.none.sub': 'Kein Filterbereich',
    'mkw.f.more': 'Weitere', 'mkw.f.phoneWarn': 'Auf dem Handy wird das eng; das Burger-Menü passt besser.',
    'mkw.pv.target': 'Ziel', 'mkw.pv.res': 'Auflösung', 'mkw.pv.data': 'Daten', 'mkw.pv.usecase': 'Use Case', 'mkw.pv.pages': 'Seiten', 'mkw.pv.filter': 'Filter',
    'mkw.pv.na': '{n} Kachel(n) als {t} nicht baubar ({k}); im Editor gekennzeichnet.', 'mkw.pv.open': '{n} Pflichtfeld(er) ohne passendes Feld: im Einrichten „Felder vorschlagen".',
    'mkw.pv.navOff': 'nicht in der Navigation',
    'mkw.done': 'Grundgerüst angelegt: {p} Seite(n) · {t}', 'mkw.doneBlank': 'Leere Seite angelegt',
    'mkw.t.result': 'Ergebnis', 'tpl.t.wzStockByWh': 'Lagerwert je Lager', 'tpl.t.wzStockByArticle': 'Lagerwert je Artikel', 'tpl.t.wzArticleList': 'Artikel mit Bestand',
    'tpl.t.wzLiqMonth': 'Liquidität im Monatsverlauf', 'tpl.t.wzLiqByBank': 'Liquidität je Bankkonto', 'tpl.t.wzHcTrend': 'Headcount im Verlauf', 'tpl.t.wzHcByDept': 'Headcount je Abteilung',
    'tpl.t.wzCostDiv': 'Personalkosten je Bereich', 'tpl.t.wzCostDept': 'Personalkosten je Abteilung', 'tpl.t.wzEmployees': 'Mitarbeitende', 'tpl.t.wzHcAge': 'Headcount je Altersgruppe',
    'tpl.t.wzSessions': 'Sessions im Verlauf', 'tpl.t.wzConvChannel': 'Conversions je Kanal', 'tpl.t.wzCampaigns': 'Kampagnen: Budget gegen Plan', 'tpl.t.wzSpendConv': 'Budget gegen Conversions',
    'tpl.t.wzLanding': 'Landingpages', 'tpl.t.wzBounceDevice': 'Bounce-Rate je Gerät', 'tpl.t.wzPnlTable': 'GuV nach Konten', 'tpl.t.wzCostCenters': 'Kostenstellen gegen Plan', 'tpl.t.wzResult': 'Ergebnis',
    // Platzhalter für Textkacheln (M9, ab 1.0): eine Kachel ohne Text käme leer im Bericht an und der Export warnte. Als tpl.t.*
    // markiert (Standardtext): ein Sprachwechsel übersetzt sie, eigener Text löscht den Merker.
    'tpl.t.wzPhMsg': 'Beispiel: Umsatz 4 % über Plan, getragen von Region Nord. Im Workshop durch die eigene Kernbotschaft ersetzen.',
    'tpl.t.wzPhComment': 'Beispiel: Die Abweichung kommt vor allem aus einer Region. Im Workshop durch den eigenen Kommentar ersetzen.',
    'tpl.t.wzPhDetail': 'Beispiel: Die Auswahl liegt 2 % unter Vorjahr. Im Workshop durch die eigene Aussage ersetzen.',
    'tpl.t.wzPhMsgMgmt': 'Beispiel: Umsatz 4 % über Plan, Marge stabil. Region Nord trägt das Plus.',
    'tpl.t.wzPhCommentMgmt': 'Beispiel: Die gewählte Region liegt 3 % unter Vorjahr, vor allem durch Zubehör.',
    'tpl.t.wzPhDetailMgmt': 'Beispiel: Produktlinie Outdoor mit 1,2 Mio. Umsatz, 5 % über Plan.',
    'tpl.t.wzPhMsgSales': 'Beispiel: Umsatz 6 % über Vorjahr, Neukunden im Mittelstand tragen das Wachstum.',
    'tpl.t.wzPhCommentSales': 'Beispiel: Top-Kunden wachsen, Rabatte drücken die Marge um einen Punkt.',
    'tpl.t.wzPhDetailSales': 'Beispiel: Produktlinie Outdoor mit Auftragseingang 8 % über Vorjahr.',
    'tpl.t.wzPhMsgCost': 'Beispiel: Kosten 2 % über Plan, getrieben von Fremdleistungen in der IT.',
    'tpl.t.wzPhCommentCost': 'Beispiel: Die Mehrkosten liegen fast ganz in zwei Kostenstellen.',
    'tpl.t.wzPhDetailCost': 'Beispiel: Kontengruppe Material 3 % unter Plan.',
  });
  if (I.dict.en) Object.assign(I.dict.en, {
    'tip.new': 'New project with the start assistant: choose target, resolution, data, use case, pages, filters and surface, or start without presets. A changed draft is only replaced after you confirm.',
    'mkw.title': 'New project', 'mkw.sub': 'Seven short questions, then the frame is ready. Every question has a default, and you can skip at any time.',
    'mkw.blank': 'Start without presets', 'mkw.blankSub': 'One empty page (2 × 2), Power BI, Full HD',
    'mkw.back': 'Back', 'mkw.next': 'Next', 'mkw.skip': 'Skip', 'mkw.skipTip': 'Answer the remaining questions with the defaults and go to the preview',
    'mkw.create': 'Create project', 'mkw.createReplace': 'Replace draft and create', 'mkw.close': 'Close without changes',
    'mkw.progress': 'Step {i} of {n}', 'mkw.lang': 'Deutsch',
    'mkw.replace': 'The current draft ({n} tiles on {p} pages) will be replaced. Ctrl+Z brings it back, the loaded model stays.',
    'mkw.step.target': 'Target', 'mkw.step.res': 'Resolution', 'mkw.step.data': 'Data', 'mkw.step.usecase': 'Use case', 'mkw.step.pages': 'Pages', 'mkw.step.filter': 'Filters', 'mkw.step.look': 'Surface', 'mkw.step.preview': 'Preview',
    'mkw.q.look': 'How should the zones look next to each other?', 'mkw.h.look': 'Tones for page, tiles, header, filter area, navigation and footer, plus lines, corners and shadow. Change it later on the Design tab.',
    'mkw.look.live': 'This is page 1', 'mkw.look.custom': 'Custom colours per zone', 'mkw.look.customHint': 'The tool picks the text colour of each zone to match its surface. Fine-tune it on the Design tab.',
    'mkw.pv.look': 'Surface',
    'mkw.res.uhd': 'Ultra HD', 'mkw.res.uhd.sub': '3840 × 2160 · large screens and video walls',
    'mkw.q.target': 'What is the draft for?', 'mkw.h.target': 'The target sets navigation, frame and markers. You can switch later with the pill at the top.',
    'mkw.q.res': 'Which resolution does the page have?', 'mkw.h.res': 'Fonts and spacing scale along. Change it later on the Design tab.',
    'mkw.q.data': 'Which data?', 'mkw.h.data': 'Demo models come with fields and DAX in German and English. Your own model stays in the browser.',
    'mkw.q.usecase': 'What is it about?', 'mkw.h.usecase': 'The topic fills every page with matching tiles. With your own model you get layout and visuals and map the fields in set-up.',
    'mkw.q.pages': 'How many pages, with which role?', 'mkw.h.pages': 'The role decides whether a page shows in the navigation. Add more pages later with “+ Page”.',
    'mkw.q.filter': 'Where do the filters go?', 'mkw.h.filter': 'The fields of the topic go straight into the filter area.',
    'mkw.q.preview': 'This is the frame', 'mkw.h.preview': 'Everything can be changed afterwards. Click an item to jump to its question.',
    'mkw.res.fhd': 'Full HD', 'mkw.res.fhd.sub': '1920 × 1080 · default for screens',
    'mkw.res.hd': 'HD', 'mkw.res.hd.sub': '1280 × 720 · Power BI default',
    'mkw.res.r43': '4:3', 'mkw.res.r43.sub': '1280 × 960 · projector, tablet',
    'mkw.res.phone': 'Phone · portrait', 'mkw.res.phone.sub': '1080 × 1920, stacked tiles, tab bar at the bottom',
    'mkw.res.phonePbi': 'In Power BI a portrait page; the Power BI mobile layout is a separate step.',
    'mkw.data.demo': 'Demo model', 'mkw.data.tmdl': 'Own model (TMDL)', 'mkw.data.tmdlSub': 'Folder *.SemanticModel/definition or single .tmdl files. The files stay in the browser.',
    'mkw.data.pickDir': 'Choose folder …', 'mkw.data.pickFiles': 'Choose files …', 'mkw.data.loaded': '“{s}”: {n} tables, {m} measures',
    'mkw.data.fail': 'No tables found. Please choose the definition folder or the .tmdl files.',
    'mkw.data.keep': 'Keep current model', 'mkw.data.keepSub': '“{s}” · {n} tables', 'mkw.data.newBadge': 'new',
    'mkw.demo.controlling': 'Revenue, margin, cost by product, region, customer', 'mkw.demo.sales': 'Sales with orders, pipeline, sales teams',
    'mkw.demo.hr': 'Headcount, turnover, personnel cost', 'mkw.demo.marketing': 'Channels, campaigns, conversions, ROAS',
    'mkw.demo.pnl': 'P&L by account, cost centre, company', 'mkw.demo.guv': 'P&L with chart of accounts and row types, full-year FC',
    'mkw.demo.stock': 'Stock value, movements, days of cover, service level', 'mkw.demo.cash': 'Balance sheet, cash flow, liquidity by bank',
    'mkw.uc.mgmt': 'Management overview', 'mkw.uc.mgmt.sub': 'Four KPIs, monthly trend, variances and drill',
    'mkw.uc.sales': 'Sales', 'mkw.uc.sales.sub': 'Bridge to prior year, top customers, quantity against margin',
    'mkw.uc.cost': 'Cost', 'mkw.uc.cost.sub': 'Cost against plan, by account and month',
    'mkw.uc.guv': 'P&L and result', 'mkw.uc.guv.sub': 'P&L statement, result bridge, cost centres',
    'mkw.uc.stock': 'Inventory', 'mkw.uc.stock.sub': 'Stock development, warehouses, articles, days of cover',
    'mkw.uc.cash': 'Liquidity and cash flow', 'mkw.uc.cash.sub': 'Cash flow statement, balance sheet, liquidity by bank',
    'mkw.uc.hr': 'People', 'mkw.uc.hr.sub': 'Headcount, turnover, personnel cost by division',
    'mkw.uc.mkt': 'Online marketing', 'mkw.uc.mkt.sub': 'Sessions, conversions, campaigns, landing pages',
    'mkw.uc.free': 'Free grid', 'mkw.uc.free.sub': 'Empty tiles, you decide',
    'mkw.uc.fit': 'fits your data', 'mkw.uc.other': 'Fields from “{m}”: stay open', 'mkw.uc.own': 'Layout and visuals, fields open',
    'mkw.pg.count': 'Number of pages', 'mkw.pg.n1': '1 page', 'mkw.pg.n': '{n} pages', 'mkw.pg.dflt': 'Default: {k}. Change the type of each page below.',
    'mkw.pg.tabs': 'The tab bar at the bottom shows five pages, the other navigation pages sit in the burger menu. That is why the filters go there too.',
    'mkw.pg.slot': 'Page {n}', 'mkw.pg.inSpec': 'In the spec: {r}',
    'mkw.pk.overview': 'Overview', 'mkw.pk.overview.sub': 'KPIs and main chart, in the navigation',
    'mkw.pk.filter': 'Filters', 'mkw.pk.filter.sub': 'Slicer page, e.g. for phones, in the navigation',
    'mkw.pk.detail': 'Details', 'mkw.pk.detail.sub': 'Jump from the overview, not in the navigation',
    'mkw.pk.drill': 'Drill', 'mkw.pk.drill.sub': 'Drill-through by right-click, not in the navigation',
    'mkw.pn.overview': 'Overview', 'mkw.pn.filter': 'Filters', 'mkw.pn.detail': 'Details', 'mkw.pn.drill': 'Drill-through',
    'mkw.f.right': 'Right', 'mkw.f.right.sub': 'Pane right of the tiles, as usual in Power BI',
    'mkw.f.left': 'Left', 'mkw.f.left.sub': 'Pane on the left, reading starts with the filters',
    'mkw.f.burger': 'Burger menu', 'mkw.f.burger.sub': 'In the header, opens on click. In Power BI via a bookmark',
    'mkw.f.top': 'Top', 'mkw.f.top.sub': 'Bar above the tiles', 'mkw.f.none': 'None', 'mkw.f.none.sub': 'No filter area',
    'mkw.f.more': 'More', 'mkw.f.phoneWarn': 'On a phone this gets tight; the burger menu fits better.',
    'mkw.pv.target': 'Target', 'mkw.pv.res': 'Resolution', 'mkw.pv.data': 'Data', 'mkw.pv.usecase': 'Use case', 'mkw.pv.pages': 'Pages', 'mkw.pv.filter': 'Filters',
    'mkw.pv.na': '{n} tile(s) cannot be built as {t} ({k}); marked in the editor.', 'mkw.pv.open': '{n} required field(s) without a match: use “Suggest fields” in set-up.',
    'mkw.pv.navOff': 'not in the navigation',
    'mkw.done': 'Frame created: {p} page(s) · {t}', 'mkw.doneBlank': 'Empty page created',
    'mkw.t.result': 'Result', 'tpl.t.wzStockByWh': 'Stock value by warehouse', 'tpl.t.wzStockByArticle': 'Stock value by article', 'tpl.t.wzArticleList': 'Articles in stock',
    'tpl.t.wzLiqMonth': 'Liquidity by month', 'tpl.t.wzLiqByBank': 'Liquidity by bank account', 'tpl.t.wzHcTrend': 'Headcount trend', 'tpl.t.wzHcByDept': 'Headcount by department',
    'tpl.t.wzCostDiv': 'Personnel cost by division', 'tpl.t.wzCostDept': 'Personnel cost by department', 'tpl.t.wzEmployees': 'Employees', 'tpl.t.wzHcAge': 'Headcount by age group',
    'tpl.t.wzSessions': 'Sessions trend', 'tpl.t.wzConvChannel': 'Conversions by channel', 'tpl.t.wzCampaigns': 'Campaigns: budget against plan', 'tpl.t.wzSpendConv': 'Budget against conversions',
    'tpl.t.wzLanding': 'Landing pages', 'tpl.t.wzBounceDevice': 'Bounce rate by device', 'tpl.t.wzPnlTable': 'P&L by account', 'tpl.t.wzCostCenters': 'Cost centres against plan', 'tpl.t.wzResult': 'Result',
    'tpl.t.wzPhMsg': 'Example: revenue 4 % above plan, driven by region North. Replace it with your own key message in the workshop.',
    'tpl.t.wzPhComment': 'Example: the variance comes mainly from one region. Replace it with your own comment in the workshop.',
    'tpl.t.wzPhDetail': 'Example: the selection is 2 % below prior year. Replace it with your own statement in the workshop.',
    'tpl.t.wzPhMsgMgmt': 'Example: revenue 4 % above plan, margin stable. Region North carries the gain.',
    'tpl.t.wzPhCommentMgmt': 'Example: the selected region is 3 % below prior year, mainly due to accessories.',
    'tpl.t.wzPhDetailMgmt': 'Example: product line Outdoor with 1.2 m revenue, 5 % above plan.',
    'tpl.t.wzPhMsgSales': 'Example: revenue 6 % above prior year, new mid-market customers carry the growth.',
    'tpl.t.wzPhCommentSales': 'Example: top customers grow, discounts cut the margin by one point.',
    'tpl.t.wzPhDetailSales': 'Example: product line Outdoor with order intake 8 % above prior year.',
    'tpl.t.wzPhMsgCost': 'Example: cost 2 % above plan, driven by external services in IT.',
    'tpl.t.wzPhCommentCost': 'Example: the extra cost sits almost entirely in two cost centres.',
    'tpl.t.wzPhDetailCost': 'Example: account group Material 3 % below plan.',
  });

  // ------------------------------------------------------------------ Bausteine
  const STEPS = ['target', 'res', 'data', 'usecase', 'pages', 'filter', 'look', 'preview'];
  const TARGETS = (MK.TARGETS || ['pbi', 'app', 'wire']);
  const RES = {
    fhd: { w: 1920, h: 1080, preset: '1920x1080' },
    uhd: { w: 3840, h: 2160, preset: '3840x2160' },     // ab 0.15.0; Schriften, Abstände und Raster skalieren mit Faktor 3
    hd: { w: 1280, h: 720, preset: '1280x720' },
    r43: { w: 1280, h: 960, preset: '1280x960' },
    phone: { w: 1080, h: 1920, preset: '1080x1920@400', base: 400 },   // wie die Handy-Vorlage (Faktor 2,7)
  };
  const KINDS = ['overview', 'filter', 'detail', 'drill'];
  const ROLE = { overview: 'nav', filter: 'nav', detail: 'detail', drill: 'drill' };
  const FILTERS = ['right', 'left', 'burger', 'top', 'none'];

  const M = f => '_Measures.' + f;
  const N = k => M(t('demo.mn.' + k));            // Demo-Measure in der UI-Sprache
  const TT = k => t('tpl.t.' + k);
  const MON = 'DimDate.Month';
  function leaf(kind, title, roles, opts) { return { type: 'leaf', visual: kind ? Object.assign({ kind, title: title || '', roleRefs: roles || {} }, opts || {}) : null }; }
  function row(ch) { return { type: 'split', dir: 'row', children: ch.map(([size, node]) => ({ size, node })) }; }
  function col(ch) { return { type: 'split', dir: 'col', children: ch.map(([size, node]) => ({ size, node })) }; }
  const KPI = (title, ac, ref, unit) => leaf('kpi', title, { indicator: [ac], goal: ref ? [ref] : [], category: [MON] }, unit ? { analysis: { unit } } : undefined);
  const mn = k => t('demo.mn.' + k);
  const days = () => (I.dict[I.lang] && I.dict[I.lang]['vt.days']) ? t('vt.days') : (I.lang === 'en' ? 'days' : 'Tage');
  const tpl = id => () => { const x = CAT.templates.find(y => y.id === id); return x ? x.tree() : null; };

  // Use Cases: Fachthema mit Demo-Modell; je Seitenart eine Vorlage (String) oder ein Baum (Funktion).
  // dims: Felder für Filterbereich und Filterseite; measure: Kennzahl der Ergebnistabelle auf der Filterseite.
  // alt: Bäume für ein weiteres Demo-Modell desselben Themas; phone: eigene Handy-Seiten (sonst gestapelt).
  const THEMES = [
    { id: 'mgmt', demo: 'controlling', dims: ['DimDate.Year', 'DimRegion.Region', 'DimProduct.Category'], measure: () => N('revenue'),
      overview: 'kpi4-main-detail', detail: 'app-detail', drill: 'drill', phone: { overview: 'app-phone' } },
    { id: 'sales', demo: 'sales', dims: ['DimDate.Year', 'DimRegion.Region', 'DimCustomer.Segment', 'DimSalesRep.Team'], measure: () => N('revenue'),
      overview: 'exec', detail: 'sales', drill: 'drill' },
    { id: 'cost', demo: 'controlling', dims: ['DimDate.Year', 'DimAccount.AccountGroup', 'DimRegion.Region'], measure: () => N('cost'),
      overview: 'cost', detail: 'pnl', drill: 'drill' },
    { id: 'guv', demo: 'guv', dims: ['DimDate.Year', 'DimCompany.Company', 'DimCostCenter.CostCenter'], measure: () => N('guvAc'),
      overview: 'vt-12A', detail: 'vt-C12', drill: 'vt-T03B',
      alt: { pnl: { measure: () => M('AC'),
        overview: () => col([
          [1, row([[1, KPI(mn('netSales'), N('netSales'))], [1, KPI('EBITDA', M('EBITDA'))], [1, KPI('EBIT', M('EBIT'))], [1, KPI(mn('ebitdaMarginPct'), N('ebitdaMarginPct'), null, '%')]])],
          [3, row([[1, leaf('waterfall', TT('pnlWaterfall'), { category: ['DimAccount.L2'], ac: [M('AC')] })], [1, leaf('pnl', TT('pnlStatement'), { rows: ['DimAccount.L1', 'DimAccount.L2'], ac: [M('AC')], ref: [M('PL'), M('PY')], rowType: ['DimAccount.RowType'] })]])]]),
        detail: () => row([[1, leaf('bridge', TT('resultBridge'), { category: ['DimAccount.L2'], ac: [M('AC')], ref: [M('PL')] }, { scenario: 'AC/PL' })], [1, leaf('table', TT('wzCostCenters'), { rows: ['DimCostCenter.Area', 'DimCostCenter.CostCenter'], ac: [M('AC')], ref: [M('PL')] }, { scenario: 'AC/PL' })]]),
        drill: () => leaf('table', TT('wzPnlTable'), { rows: ['DimAccount.L1', 'DimAccount.L2', 'DimAccount.L3', 'DimAccount.Account'], ac: [M('AC')], ref: [M('PL'), M('PY')] }, { scenario: 'AC/PL/PY' }) } } },
    { id: 'stock', demo: 'stock', dims: ['DimDate.Year', 'DimWarehouse.Warehouse', 'DimArticle.ArticleGroup', 'DimArticle.ABCClass'], measure: () => N('stockAc'),
      overview: 'vt-C20',
      detail: () => row([[3, leaf('bars', TT('wzStockByWh'), { category: ['DimWarehouse.Warehouse'], ac: [N('stockAc')], ref: [N('stockPl')] }, { scenario: 'AC/PL' })],
        [4, leaf('table', TT('wzStockByArticle'), { rows: ['DimArticle.ArticleGroup', 'DimArticle.Article'], ac: [N('stockAc')], ref: [N('stockPy')] }, { scenario: 'AC/PY' })]]),
      drill: () => col([[1, row([[1, KPI(mn('coverAc').replace(/ AC$/, ''), N('coverAc'), N('coverPl'), days())], [1, KPI(mn('serviceAc').replace(/ AC$/, ''), N('serviceAc'), N('servicePl'), '%')], [1, KPI(mn('shortAc').replace(/ AC$/, ''), N('shortAc'))]])],
        [3, leaf('table', TT('wzArticleList'), { rows: ['DimArticle.Article', 'DimWarehouse.Warehouse'], ac: [N('qtyStockAc')] }, { scenario: 'AC' })]]) },
    { id: 'cash', demo: 'cash', dims: ['DimDate.Year', 'DimCompany.Company', 'DimBank.Bank'], measure: () => N('liqAc'),
      overview: 'vt-T05B', detail: 'vt-T05A',
      drill: () => col([[3, leaf('line', TT('wzLiqMonth'), { category: [MON], ac: [N('liqAc')], ref: [N('liqPl')], fc: ['DimDate.IsForecast'] }, { scenario: 'AC/PL' })],
        [2, leaf('table', TT('wzLiqByBank'), { rows: ['DimBank.Bank', 'DimBank.BankAccount'], ac: [N('liqAc')], ref: [N('liqPy')] }, { scenario: 'AC/PY' })]]) },
    { id: 'hr', demo: 'hr', dims: ['DimDate.Year', 'DimOrgUnit.Division', 'DimEmployee.Location', 'DimEmployee.ContractType'], measure: () => M('Headcount'),
      overview: () => col([[1, row([[1, KPI('Headcount', M('Headcount'))], [1, KPI('FTE', M('FTE'))], [1, KPI(mn('turnoverPct'), N('turnoverPct'), null, '%')], [1, KPI(mn('sickPct'), N('sickPct'), null, '%')]])],
        [3, row([[3, leaf('line', TT('wzHcTrend'), { category: [MON], ac: [M('Headcount')] }, { scenario: 'AC' })], [2, leaf('bars', TT('wzHcByDept'), { category: ['DimEmployee.Department'], ac: [M('Headcount')] }, { scenario: 'AC', analysis: { sort: { by: 'value', dir: 'desc' } } })]])]]),
      detail: () => row([[1, leaf('bars', TT('wzCostDiv'), { category: ['DimOrgUnit.Division'], ac: [N('persCostAc')], ref: [N('persCostPl')] }, { scenario: 'AC/PL' })],
        [1, leaf('table', TT('wzCostDept'), { rows: ['DimEmployee.Department'], ac: [N('persCostAc')], ref: [N('persCostPy')] }, { scenario: 'AC/PY' })]]),
      drill: () => row([[3, leaf('table', TT('wzEmployees'), { rows: ['DimEmployee.Employee', 'DimEmployee.Department', 'DimEmployee.Location'], ac: [M('FTE')] }, { scenario: 'AC' })],
        [2, leaf('bars', TT('wzHcAge'), { category: ['DimEmployee.AgeGroup'], ac: [M('Headcount')] }, { scenario: 'AC' })]]) },
    { id: 'mkt', demo: 'marketing', dims: ['DimDate.Year', 'DimChannel.Channel', 'DimChannel.Device', 'DimLanding.Country'], measure: () => M('Sessions'),
      overview: () => col([[1, row([[1, KPI('Sessions', M('Sessions'))], [1, KPI('Conversions', M('Conversions'))], [1, KPI('ROAS', M('ROAS'))], [1, KPI(mn('revenue'), N('revenue'), N('revenuePy'))]])],
        [3, row([[3, leaf('line', TT('wzSessions'), { category: [MON], ac: [M('Sessions')] }, { scenario: 'AC' })], [2, leaf('bars', TT('wzConvChannel'), { category: ['DimChannel.Channel'], ac: [M('Conversions')] }, { scenario: 'AC', analysis: { sort: { by: 'value', dir: 'desc' } } })]])]]),
      detail: () => row([[3, leaf('table', TT('wzCampaigns'), { rows: ['DimChannel.Channel', 'DimChannel.Campaign'], ac: [M('Ad Spend')], ref: [M('Ad Spend PL')] }, { scenario: 'AC/PL' })],
        [2, leaf('scatter', TT('wzSpendConv'), { category: ['DimChannel.Campaign'], x: [M('Ad Spend')], y: [M('Conversions')], size: [N('revenue')] })]]),
      drill: () => row([[3, leaf('table', TT('wzLanding'), { rows: ['DimLanding.LandingPage', 'DimLanding.Funnel'], ac: [M('Sessions')] }, { scenario: 'AC' })],
        [2, leaf('bars', TT('wzBounceDevice'), { category: ['DimChannel.Device'], ac: [M('Bounce-Rate%')] }, { scenario: 'AC' })]]) },
    { id: 'free', demo: null, dims: [], overview: 'empty', detail: 'empty', drill: 'empty' },
  ];
  const THEME = {}; THEMES.forEach(x => { THEME[x.id] = x; });

  // Filterseite: Slicer oben, Ergebnistabelle darunter (Handy: untereinander)
  function filterTree(th, phone, variant) {
    const dims = th.dims.length ? th.dims.slice(0, 4) : [null, null, null];
    const sl = dims.map(d => leaf('slicer', d ? d.split('.')[1] : '', d ? { field: [d] } : {}));
    const ms = (variant && variant.measure) || th.measure;
    const res = th.dims.length ? leaf('table', t('mkw.t.result'), { rows: [th.dims[1] || th.dims[0]], ac: [ms ? ms() : ''] }, { scenario: 'AC' }) : leaf();
    if (phone) return col(sl.map(s => [2, s]).concat([[7, res]]));
    return col([[1, row(sl.map(s => [1, s]))], [4, res]]);
  }
  // Handy: Kacheln untereinander, Karten paarweise (wie die Handy-Vorlage); höchstens vier Karten und drei weitere Kacheln
  function walk(n, out) { if (!n) return out; if (n.type === 'leaf') out.push(n); else (n.children || []).forEach(c => walk(c.node, out)); return out; }
  function phonify(tree) {
    const ls = walk(tree, []); const vis = ls.filter(l => l.visual);
    if (!vis.length) return col([[1, leaf()], [1, leaf()], [1, leaf()]]);
    const kpis = vis.filter(l => l.visual.kind === 'kpi').slice(0, 4);
    let rest = vis.filter(l => l.visual.kind !== 'kpi' && l.visual.kind !== 'text');
    if (!rest.length) rest = vis.filter(l => l.visual.kind === 'text');
    rest = rest.slice(0, kpis.length ? 2 : 3);
    const out = [];
    for (let i = 0; i < kpis.length; i += 2) out.push([7, kpis[i + 1] ? row([[1, kpis[i]], [1, kpis[i + 1]]]) : kpis[i]]);
    rest.forEach(l => out.push([12, l]));
    return out.length === 1 ? out[0][1] : col(out);
  }
  function variantOf(th, w) { return (th.alt && w.data && w.data.mode === 'demo' && th.alt[w.data.demo]) || null; }
  function treeFor(th, kind, w) {
    th = typeof th === 'string' ? THEME[th] : th; if (!th) return null;
    const v = variantOf(th, w); const phone = w.res === 'phone';
    const phoneSrc = phone && !v && th.phone && th.phone[kind];   // eigene Handy-Seite des Themas, sonst gestapelt
    const src = phoneSrc || (v && v[kind]) || th[kind];
    if (kind === 'filter' && !src) return filterTree(th, phone, v);
    const tree = typeof src === 'string' ? tpl(src)() : typeof src === 'function' ? src() : null;
    if (!tree) return leaf();
    return fillTexts(phone && !phoneSrc ? phonify(tree) : tree, th);
  }
  // Textkacheln ohne Text bekommen einen Platzhalter je Thema (M9): Kernbotschaft, Kommentar oder Detailzeile, erkannt am Titel
  // der Vorlage. Ohne eigenen Text des Themas gilt der allgemeine. So meldet ein frischer Export keine leere Textkachel.
  const PH_THEME = { mgmt: 'Mgmt', sales: 'Sales', cost: 'Cost' };
  function phKey(th, title) {
    const slot = title === TT('keyMessage') ? 'Msg' : title === TT('detailLine') ? 'Detail' : 'Comment';
    const own = PH_THEME[th.id] ? 'tpl.t.wzPh' + slot + PH_THEME[th.id] : null;
    return own && I.has && I.has(own) ? own : 'tpl.t.wzPh' + slot;
  }
  function fillTexts(tree, th) {
    walk(tree, []).forEach(l => { const v = l.visual; if (v && (v.kind === 'text' || v.kind === 'button') && !String(v.content || '').trim()) v.content = t(phKey(th, v.title)); });
    return tree;
  }

  // ------------------------------------------------------------------ Planung
  function curState() { try { return MK.state; } catch (e) { return null; } }
  function ownModel(s) { s = s || curState(); return !!(s && s.model && s.model.loadedAt && s.model.tables && s.model.tables.length); }
  function themeForData(d) {
    if (!d || d.mode !== 'demo') return 'mgmt';
    const x = THEMES.find(th => th.demo === d.demo) || THEMES.find(th => th.alt && th.alt[d.demo]);
    return x ? x.id : 'mgmt';
  }
  function defaultFilter(w) { return (w.target === 'app' || w.res === 'phone') ? 'burger' : 'right'; }
  function defaults() {
    const s = curState();
    const data = ownModel(s) ? { mode: 'keep' } : { mode: 'demo', demo: (s && s.demoId && CAT.demoModels.some(m => m.id === s.demoId)) ? s.demoId : 'controlling' };
    const w = { target: 'pbi', res: 'fhd', data, usecase: themeForData(data), count: 3, kinds: [], filter: 'right', scheme: 'kitchen', look: 'kitchen', lookCustom: null, touched: {} };
    w.filter = defaultFilter(w); return w;
  }
  // Abhängige Vorgaben nachziehen, solange die Frage nicht selbst beantwortet wurde
  function settle(w) {
    if (!w.touched.usecase) w.usecase = themeForData(w.data);
    if (!w.touched.filter) w.filter = defaultFilter(w);
    // Oberfläche (0.15.0): zum Farbschema „Klar" passt „Hell und fein", sonst Kitchen
    if (!w.touched.look) w.look = w.scheme === 'clean' ? 'fine' : 'kitchen';
    // Handy: die Tab-Leiste trägt fünf Seiten, weitere Navigationsseiten gehen ins Burger-Menü (wie die dwg-Handy-Shell)
    if (tabOverflow(w)) w.filter = 'burger';
    return w;
  }
  // Seitenzahl 1 bis 6 (ab 0.13.1). Vorgabe der Seitenarten je Anzahl: erst Übersicht, dann Filter, Details, Drill;
  // ab fünf Seiten wiederholt sich eine Art (Nummer im Namen, gleiches Layout wie die erste Seite dieser Art).
  const MAX_PAGES = 6, TAB_MAX = 5;
  const DEF_KINDS = { 1: ['overview'], 2: ['overview', 'detail'], 3: ['overview', 'detail', 'drill'], 4: ['overview', 'filter', 'detail', 'drill'],
    5: ['overview', 'filter', 'detail', 'detail', 'drill'], 6: ['overview', 'overview', 'filter', 'detail', 'detail', 'drill'] };
  const countOf = w => Math.max(1, Math.min(MAX_PAGES, Math.round(+w.count) || 1));
  function slots(w) { const n = countOf(w); const k = w.kinds || []; return DEF_KINDS[n].map((d, i) => (KINDS.includes(k[i]) ? k[i] : d)); }
  function tabOverflow(w) { return w.res === 'phone' && slots(w).filter(k => ROLE[k] === 'nav').length > TAB_MAX; }
  function plan(w) {
    const th = THEME[w.usecase] || THEME.mgmt; const ks = slots(w); const seen = {};
    const pages = ks.map(k => {
      seen[k] = (seen[k] || 0) + 1; const n = ks.filter(x => x === k).length > 1 ? seen[k] : 0;
      return { kind: k, role: ROLE[k], nameKey: 'mkw.pn.' + k, n, name: t('mkw.pn.' + k) + (n ? ' ' + n : ''), tree: treeFor(th, k, w) };
    });
    return { theme: th, pages, canvas: RES[w.res] || RES.fhd };
  }
  // Modell, gegen das die Bindungen laufen: Demo (je Sprache zwischengespeichert), eigenes oder das aktuelle
  const demoCache = {};
  function modelOf(w) {
    if (w.data.mode === 'demo') { const k = w.data.demo + ':' + I.lang; if (!demoCache[k]) { const m = CAT.demoModels.find(x => x.id === w.data.demo); demoCache[k] = m ? m.build() : null; } return demoCache[k]; }
    if (w.data.mode === 'tmdl') return w.data.model || null;
    const s = curState(); return s ? s.model : null;
  }
  function hasField(model, ref) {
    if (!model || !ref) return false; const i = ref.indexOf('.'); if (i < 0) return false;
    const tb = (model.tables || []).find(x => x.name === ref.slice(0, i)); if (!tb) return false;
    const names = [ref.slice(i + 1)].concat(CAT.fieldAliases ? CAT.fieldAliases(ref.slice(i + 1)) : []);
    return names.some(nm => tb.measures.some(x => x.name === nm) || tb.columns.some(x => x.name === nm));
  }
  // Prüfung je Plan: Kacheln, die im Ziel nicht baubar sind, und Pflichtrollen ohne passendes Feld
  function check(w, p) {
    p = p || plan(w); const model = modelOf(w); const na = {}; let nNa = 0, open = 0, tiles = 0;
    p.pages.forEach(pg => walk(pg.tree, []).forEach(l => {
      const v = l.visual; if (!v) return; tiles++; const def = CAT.byId[v.kind]; if (!def) return;
      if (def.targets && !def.targets.includes(w.target)) { nNa++; na[def.label] = 1; }
      def.roles.filter(r => r.req).forEach(r => { const refs = (v.roleRefs || {})[r.key] || []; if (!refs.some(ref => hasField(model, ref))) open++; });
    }));
    return { tiles, na: nNa, naKinds: Object.keys(na), open };
  }

  // ------------------------------------------------------------------ Anlegen
  function resolve(s, ref) {
    const i = ref.indexOf('.'); const tb = s.model.tables.find(x => x.name === ref.slice(0, i)); if (!tb) return null;
    const c = tb.columns.find(x => x.name === ref.slice(i + 1)); return c ? { table: tb.name, name: c.name, kind: 'column', isNew: false } : null;
  }
  function applyChrome(s, w, p) {
    const c = s.chrome; const phone = w.res === 'phone'; const navCount = p.pages.filter(pg => pg.role === 'nav').length;
    if (phone) {
      c.navPos = navCount > 1 ? 'tabs' : 'off'; c.header.navOn = false;
      Object.assign(c.header, { on: true, h: 56, logoPos: 'none' }); Object.assign(c.footer, { on: true, h: 56 });
    }
    const f = w.filter; c.filter.on = f !== 'none';
    if (f !== 'none') c.filter.side = f;
    if (c.filter.on && p.theme.dims.length) {
      p.theme.dims.forEach(d => { if (c.filter.fields.length >= 3) return; const fld = resolve(s, d); if (fld && !c.filter.fields.some(x => x.table === fld.table && x.name === fld.name)) c.filter.fields.push(fld); });
    }
  }
  // Oberfläche im Assistenten: Design wie nach dem Anlegen (Akzent je Farbschema), daraus die Zonentöne
  const LOOK_IDS = ['kitchen', 'fine', 'calm', 'contrast', 'framed', 'dark', 'custom'];
  function lookCustomOf(w) { return Object.assign({ pageBg: '#F2F3F5', tileBg: '#FFFFFF', headerBg: '#FFFFFF', filterBg: '#E6E8EC', navBg: '#E6E8EC', footerBg: '#F2F3F5', line: '#DADDE2', headerRule: 'shadow' }, w.lookCustom || {}); }
  function lookDesign(w, id) {
    const d = { accent: w.scheme === 'clean' ? '#404040' : '#C25A2D', radius: 8, tile: 'border', pageBg: 'light', header: 'light', tileBg: '#FFFFFF', ink: '#0F1E2E' };
    if (MK.surface) MK.surface.apply(d, (id || w.look) === 'custom' ? 'custom' : (id || w.look), (id || w.look) === 'custom' ? lookCustomOf(w) : null);
    return d;
  }
  function lookOf(w, id) { return MK.surface ? MK.surface.of(lookDesign(w, id)) : null; }
  function build(w) {
    const p = plan(w); let pages = 0;
    MK.reset(s => {
      if (w.data.mode === 'demo') { const m = CAT.demoModels.find(x => x.id === w.data.demo); if (m) { s.model = m.build(); s.demoId = m.id; } }
      else if (w.data.mode === 'tmdl' && w.data.model) { s.model = w.data.model; delete s.demoId; }
      s.canvas = Object.assign({}, p.canvas); if (!p.canvas.base) delete s.canvas.base;
      if (window.MK_APPMODE) window.MK_APPMODE.applyTarget(w.target, { defaults: true, demo: w.target === 'app' });
      else s.target = w.target;
      s.pages = p.pages.map(pg => {
        const page = { id: MK.uid(), name: pg.name, notes: '', layout: MK.layoutOf(pg.tree) };
        if (!pg.n) page.dflt = { name: pg.nameKey };
        if (pg.role !== 'nav') page.role = pg.role;
        return page;
      });
      s.cur = s.pages[0].id; pages = s.pages.length;
      // Übersicht → erste Detailseite: die erste Grafik der Übersicht springt dorthin (wie „Kacheln verknüpfen")
      const ov = s.pages[p.pages.findIndex(pg => pg.kind === 'overview')]; const dt = s.pages[p.pages.findIndex(pg => pg.kind === 'detail')];
      if (ov && dt) { const l = MK.leaves(ov.layout).find(x => x.visual && !['kpi', 'text', 'slicer'].includes(x.visual.kind)); if (l) l.visual.link = dt.id; }
      applyChrome(s, w, p);
      if (p.theme.id !== 'free') {
        const key = 'mkw.uc.' + p.theme.id;
        s.name = t(key); s.dflt = Object.assign({}, s.dflt, { name: key });
        s.chrome.header.title = t(key); s.chrome.header.dflt = Object.assign({}, s.chrome.header.dflt, { title: key });
      }
      if (w.scheme === 'clean' && window.MK_APPMODE) window.MK_APPMODE.applyScheme('clean');
      // Oberfläche zuletzt: sie legt Töne, Linien, Ecken und Schatten aller Zonen fest
      if (MK.surface) MK.surface.apply(s.design, w.look === 'custom' ? 'custom' : w.look, w.look === 'custom' ? lookCustomOf(w) : null);
      try { MK.fitZoom(); } catch (e) { /* Ansicht folgt beim Rendern */ }
    });
    return { pages, target: w.target };
  }
  function blank() {
    MK.reset(s => {
      const x = CAT.templates.find(y => y.id === 'empty');
      s.pages[0].layout = MK.layoutOf(x.tree());
      try { MK.fitZoom(); } catch (e) { /* Ansicht folgt beim Rendern */ }
    });
  }

  const API = { MAX_PAGES, DEF_KINDS, slots, STEPS, THEMES, RES, KINDS, FILTERS, LOOK_IDS, defaults, settle, plan, check, treeFor, phonify, build, blank, lookOf, open: () => {} };
  window.MK_WIZARD = API;

  // ------------------------------------------------------------------ Oberfläche
  if (typeof document === 'undefined' || !document.body || !document.getElementById) return;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const css = `
  dialog.mkw{position:fixed;inset:0;width:100vw;height:100vh;max-width:none;max-height:none;margin:0;padding:0;border:0;border-radius:0;background:var(--bg);color:var(--ink);font-family:var(--ff-sans);overflow:hidden}
  dialog.mkw::backdrop{background:rgba(15,30,46,.35)}
  .mkw-wrap{display:grid;grid-template-columns:250px 1fr;grid-template-rows:auto 1fr;height:100%}
  .mkw-head{grid-column:1/-1;display:flex;align-items:center;gap:14px;padding:14px 22px;border-bottom:1px solid var(--line);background:var(--bg-card)}
  .mkw-head .mkw-brand{display:flex;flex-direction:column;line-height:1.2}
  .mkw-head .mkw-brand b{font-size:17px;font-weight:700;letter-spacing:-.01em}
  .mkw-head .mkw-brand small{font-size:12px;color:var(--ink-mute)}
  .mkw-head .sp{flex:1}
  .mkw-link{border:1px solid var(--line-strong);background:var(--bg-card);border-radius:999px;padding:6px 14px;font-size:12.5px;font-weight:500;display:inline-flex;flex-direction:column;align-items:flex-start;line-height:1.25;text-align:left}
  .mkw-link small{font-weight:400;color:var(--ink-mute);font-size:11px}
  .mkw-link:hover{background:var(--bg-soft)}
  .mkw-x{border:0;background:transparent;font-size:18px;color:var(--ink-mute);padding:4px 8px;border-radius:6px}
  .mkw-x:hover{background:var(--bg-soft);color:var(--ink)}
  .mkw-rail{border-right:1px solid var(--line);padding:18px 12px;overflow:auto;background:var(--bg-card)}
  .mkw-rail ol{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:2px}
  .mkw-rail button{width:100%;display:flex;align-items:center;gap:10px;border:0;background:transparent;border-radius:8px;padding:8px 10px;font-size:13px;color:var(--ink-soft);text-align:left}
  .mkw-rail button:hover{background:var(--bg-soft)}
  .mkw-rail .n{width:22px;height:22px;border-radius:50%;display:grid;place-items:center;font-size:11px;font-weight:600;border:1.5px solid var(--line-strong);flex:none;background:var(--bg-card)}
  .mkw-rail .val{display:block;font-size:11px;color:var(--ink-mute);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:160px}
  .mkw-rail li.done .n{background:var(--ink);border-color:var(--ink);color:#fff}
  .mkw-rail li.cur button{background:var(--accent-soft);color:var(--ink);font-weight:600}
  .mkw-rail li.cur .n{border-color:var(--accent-strong);color:var(--accent-strong)}
  .mkw-bar{height:4px;background:var(--bg-soft);border-radius:999px;margin:16px 10px 6px;overflow:hidden}
  .mkw-bar i{display:block;height:100%;background:var(--accent-strong);border-radius:999px;transition:width .2s}
  .mkw-prog{font-size:11px;color:var(--ink-mute);margin:0 10px}
  .mkw-main{display:flex;flex-direction:column;min-height:0}
  .mkw-body{flex:1;overflow:auto;padding:26px 34px 18px}
  .mkw-inner{max-width:1080px;margin:0 auto}
  .mkw-body h2{font-size:22px;font-weight:650;margin:0 0 4px;letter-spacing:-.01em}
  .mkw-body .lead{margin:0 0 18px;color:var(--ink-soft);font-size:13px}
  .mkw-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:12px}
  .mkw-grid.g3{grid-template-columns:repeat(3,1fr)}
  .mkw-grid.g2{grid-template-columns:repeat(2,minmax(0,360px))}
  @media (max-width:900px){.mkw-grid.g3,.mkw-grid.g2{grid-template-columns:1fr}.mkw-wrap{grid-template-columns:1fr}.mkw-rail{display:none}}
  .mkw-card{position:relative;text-align:left;border:1.5px solid var(--line);border-radius:12px;background:var(--bg-card);padding:12px 12px 13px;display:flex;flex-direction:column;gap:6px;transition:transform .12s,box-shadow .12s,border-color .12s;min-width:0;color:var(--ink)}
  .mkw-card:hover{transform:translateY(-2px);box-shadow:0 8px 22px rgba(15,30,46,.09)}
  .mkw-card[aria-checked="true"]{border-color:var(--accent-strong);box-shadow:0 0 0 3px color-mix(in srgb,var(--accent-strong) 20%,transparent)}
  .mkw-card b{font-size:14px;font-weight:600}
  .mkw-card p{margin:0;color:var(--ink-soft);font-size:12px;line-height:1.4}
  .mkw-card small{color:var(--ink-mute);font-size:11px;line-height:1.35}
  .mkw-card .tick{position:absolute;top:9px;right:9px;width:20px;height:20px;border-radius:50%;background:var(--accent-strong);color:#fff;display:none;place-items:center;font-size:12px}
  .mkw-card[aria-checked="true"] .tick{display:grid}
  .mkw-card .art{height:96px;border-radius:8px;border:1px solid var(--line);background:linear-gradient(180deg,#fff,#FAFAF7);display:grid;place-items:center;overflow:hidden}
  .mkw-card .art svg{max-width:100%;max-height:100%;display:block}
  .mkw-card.sm{padding:9px 11px}
  .mkw-card .badge{align-self:flex-start;font-size:10px;line-height:15px;padding:0 7px;border-radius:999px;background:var(--bg-soft);color:var(--ink-soft)}
  .mkw-card .badge.fit{background:#EAF5F3;color:#16453E}
  .mkw-card .badge.new{background:var(--accent-soft);color:var(--accent-strong)}
  .mkw-card .badge.warn{background:#FFF8DC;color:#5A4500}
  .mkw-card[aria-disabled="true"]{opacity:.55}
  .mkw-sec{font-size:11px;font-weight:600;color:var(--ink-mute);text-transform:uppercase;letter-spacing:.06em;margin:20px 0 8px}
  .mkw-note{margin:14px 0 0;padding:9px 12px;border-radius:8px;background:var(--accent-soft);font-size:12.5px;line-height:1.45}
  .mkw-note.warn{background:#FFF8DC;border:1px solid #E6C86E;color:#5A4500}
  .mkw-note.info{background:#EAF5F3;border:1px solid #B9D8D2;color:#16453E}
  .mkw-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:8px}
  .mkw-chip{border:1.5px solid var(--line);background:var(--bg-card);border-radius:999px;padding:5px 13px;font-size:12.5px;font-weight:500}
  .mkw-chip[aria-checked="true"]{border-color:var(--accent-strong);background:var(--accent-soft)}
  .mkw-slots{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin-top:16px}
  .mkw-slots.one{grid-template-columns:minmax(0,420px)}
  .mkw-slot{border:1px solid var(--line);border-radius:12px;background:var(--bg-card);padding:12px;display:flex;flex-direction:column;gap:8px;min-width:0}
  .mkw-slot h4{margin:0;font-size:12px;font-weight:600;color:var(--ink-mute);text-transform:uppercase;letter-spacing:.05em}
  .mkw-kinds{display:grid;grid-template-columns:1fr 1fr;gap:6px}
  .mkw-kinds button{border:1.5px solid var(--line);background:var(--bg-card);border-radius:8px;padding:6px 8px;text-align:left;font-size:12.5px;font-weight:600;display:flex;flex-direction:column;gap:1px}
  .mkw-kinds button small{font-weight:400;font-size:10.5px;color:var(--ink-mute);line-height:1.3}
  .mkw-kinds button[aria-checked="true"]{border-color:var(--accent-strong);background:var(--accent-soft)}
  .mkw-role{font-size:11px;color:var(--ink-mute)}
  .mkw-pages{display:flex;gap:18px;flex-wrap:wrap;align-items:flex-start}
  .mkw-pg{display:flex;flex-direction:column;gap:6px;min-width:0}
  .mkw-pg .cap{display:flex;gap:6px;align-items:center;font-size:12.5px;font-weight:600}
  .mkw-pg .cap i{font-style:normal;font-weight:500;font-size:10px;line-height:15px;padding:0 6px;border-radius:999px;border:1px solid var(--line-strong);color:var(--ink-mute)}
  .mkw-page{position:relative;background:#F4F4F1;border:1px solid var(--line-strong);border-radius:6px;overflow:hidden;box-shadow:0 6px 18px rgba(15,30,46,.08)}
  .mkw-page .z{position:absolute;box-sizing:border-box}
  .mkw-page .z.hd{background:#0F1E2E;display:flex;align-items:center;gap:4px;padding:0 6px}
  .mkw-page .z.hd span{height:4px;border-radius:2px;background:rgba(255,255,255,.4)}
  .mkw-page .z.hd span.t{background:#fff;width:28%}
  .mkw-page .z.hd span.act{background:var(--accent)}
  .mkw-page .z.hd.lk span{background:currentColor;opacity:.35}
  .mkw-page .z.hd.lk span.t{opacity:1}
  .mkw-page .z.hd.lk span.act{opacity:1}
  .mkw-page .z.hd.lk .bg span{background:currentColor;opacity:1}
  .mkw-look{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.15fr);gap:22px;align-items:start}
  @media (max-width:1100px){.mkw-look{grid-template-columns:1fr}}
  .mkw-look .mkw-grid{grid-template-columns:repeat(2,minmax(0,1fr))}
  .mkw-look .mkw-card .art{height:auto;padding:0;background:none;border:0}
  .mkw-look .mkw-card .art svg{width:100%;height:auto}
  .mkw-live{position:sticky;top:0;display:flex;flex-direction:column;gap:10px}
  .mkw-live h4{margin:0;font-size:12px;font-weight:600;color:var(--ink-mute);text-transform:uppercase;letter-spacing:.05em}
  .mkw-cr{display:flex;flex-wrap:wrap;gap:5px;font-size:11.5px}
  .mkw-cr span{border:1px solid var(--line);border-radius:999px;padding:1px 9px;background:var(--bg-card)}
  .mkw-cr span.bad{border-color:#E6C86E;background:#FFF8DC;color:#5A4500}
  .mkw-cz{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px 12px;margin-top:4px}
  .mkw-cz label{display:flex;align-items:center;gap:8px;font-size:12.5px}
  .mkw-cz input{width:38px;height:26px;padding:1px;border:1px solid var(--line-strong);border-radius:6px;background:#fff}
  .mkw-page .z.hd .bg{width:12px;height:9px;display:flex;flex-direction:column;justify-content:space-between}
  .mkw-page .z.hd .bg span{height:1.5px;background:#fff;border-radius:1px;width:100%}
  .mkw-page .z.ft{background:#ECEBE5;border:1px dashed #C9C6BA}
  .mkw-page .z.fo{background:#fff;border-top:1px solid #E3E1D8;display:flex;justify-content:space-around;align-items:center}
  .mkw-page .z.fo span{width:9px;height:9px;border-radius:2px;border:1.2px solid #9AA1AC}
  .mkw-page .z.fo span.act{border-color:var(--accent);background:color-mix(in srgb,var(--accent) 20%,#fff)}
  .mkw-page .tl{position:absolute;box-sizing:border-box;background:#fff;border:1px solid #DAD8CF;border-radius:3px;overflow:hidden;display:grid;place-items:center}
  .mkw-page .tl.empty{border-style:dashed;background:repeating-linear-gradient(135deg,#fff 0 6px,#FAFAF7 6px 12px)}
  .mkw-page .tl.na{border:1.5px dashed #C99A1E;background:#FFFBEA}
  .mkw-page .tl.na::after{content:"!";position:absolute;top:1px;right:3px;font-size:9px;font-weight:700;color:#8A6500}
  .mkw-page .tl svg{width:100%;height:100%;display:block}
  .mkw-sum{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:0 0 18px}
  .mkw-sum button{border:1px solid var(--line);background:var(--bg-card);border-radius:10px;padding:8px 11px;text-align:left;display:flex;flex-direction:column;gap:2px;min-width:0}
  .mkw-sum button:hover{border-color:var(--line-strong);background:var(--bg-soft)}
  .mkw-sum small{font-size:10.5px;color:var(--ink-mute);text-transform:uppercase;letter-spacing:.05em}
  .mkw-sum b{font-size:13px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .mkw-foot{border-top:1px solid var(--line);background:var(--bg-card);padding:12px 34px 16px}
  .mkw-foot .in{max-width:1080px;margin:0 auto;display:flex;flex-direction:column;gap:8px}
  .mkw-foot .sec{display:flex;gap:8px;align-items:center}
  .mkw-foot .sec .sp{flex:1}
  .mkw-foot .btn.accent.full{justify-content:center;padding:11px 14px;font-size:14px;font-weight:600;width:100%}
  .mkw-file{display:none}
  `;
  document.head.appendChild(Object.assign(document.createElement('style'), { textContent: css }));

  const dlg = document.createElement('dialog');
  dlg.id = 'dlgWizard'; dlg.className = 'mkw'; dlg.setAttribute('aria-labelledby', 'mkwTitle');
  dlg.innerHTML = `<div class="mkw-wrap">
    <div class="mkw-head"><div class="mkw-brand"><b id="mkwTitle"></b><small id="mkwSub"></small></div><span class="sp"></span>
      <button type="button" class="mkw-link" id="mkwLang"></button>
      <button type="button" class="mkw-link" id="mkwBlank"><span id="mkwBlankL"></span><small id="mkwBlankS"></small></button>
      <button type="button" class="mkw-x" id="mkwClose">✕</button></div>
    <nav class="mkw-rail"><ol id="mkwSteps"></ol><div class="mkw-bar"><i id="mkwBarI"></i></div><p class="mkw-prog" id="mkwProg"></p></nav>
    <div class="mkw-main"><div class="mkw-body" id="mkwBody"></div>
      <div class="mkw-foot"><div class="in"><div class="sec"><button type="button" class="btn ghost" id="mkwBack"></button><span class="sp"></span><button type="button" class="btn ghost" id="mkwSkip"></button></div>
        <button type="button" class="btn accent full" id="mkwGo"></button></div></div></div>
  </div>
  <input type="file" class="mkw-file" id="mkwDir" webkitdirectory multiple><input type="file" class="mkw-file" id="mkwFiles" accept=".tmdl" multiple>`;
  document.body.appendChild(dlg);

  let W = null, step = 0, firstRun = false, dataMsg = '', opener = null, built = false, onCancel = null;
  const opt = (k, val, title, sub, extra, attrs) => `<button type="button" class="mkw-card${attrs && attrs.sm ? ' sm' : ''}" role="radio" data-k="${k}" data-v="${esc(val)}" aria-checked="${attrs && attrs.on ? 'true' : 'false'}"${attrs && attrs.disabled ? ' aria-disabled="true"' : ''}><span class="tick">✓</span>${extra || ''}<b>${esc(title)}</b>${sub ? `<p>${esc(sub)}</p>` : ''}${attrs && attrs.foot ? attrs.foot : ''}</button>`;
  const TG_COLOR = { pbi: '#B8860B', app: '#1F7A6D', wire: '#5B6472' };
  function targetArt(tg) {
    const c = TG_COLOR[tg];
    if (tg === 'app') return `<svg viewBox="0 0 200 96"><rect x="8" y="6" width="184" height="84" rx="9" fill="#fff" stroke="#C9C6BB"/><g stroke="#0F1E2E" stroke-width="2" stroke-linecap="round"><line x1="17" y1="15" x2="27" y2="15"/><line x1="17" y1="19" x2="27" y2="19"/><line x1="17" y1="23" x2="27" y2="23"/></g><rect x="34" y="14" width="46" height="8" rx="3" fill="#0F1E2E" opacity=".8"/><line x1="8" y1="30" x2="192" y2="30" stroke="#C9C6BB"/><rect x="16" y="36" width="34" height="9" rx="4.5" fill="${c}" opacity=".85"/><rect x="54" y="36" width="34" height="9" rx="4.5" fill="#fff" stroke="#C9C6BB"/><rect x="16" y="50" width="80" height="32" rx="5" fill="#EEF4F2"/><rect x="102" y="50" width="82" height="32" rx="5" fill="#EEF4F2"/></svg>`;
    if (tg === 'pbi') return `<svg viewBox="0 0 200 96"><rect x="8" y="6" width="184" height="84" rx="5" fill="#fff" stroke="#C9C6BB"/><rect x="8" y="6" width="184" height="14" rx="5" fill="#0F1E2E"/><rect x="120" y="10" width="18" height="6" rx="2" fill="${c}"/><rect x="142" y="10" width="18" height="6" rx="2" fill="#fff" opacity=".35"/><rect x="164" y="10" width="18" height="6" rx="2" fill="#fff" opacity=".35"/><rect x="154" y="25" width="32" height="60" rx="3" fill="#ECEBE5"/><rect x="14" y="25" width="64" height="26" rx="3" fill="#F3F1EA"/><rect x="84" y="25" width="64" height="26" rx="3" fill="#F3F1EA"/><rect x="14" y="56" width="134" height="29" rx="3" fill="#F3F1EA"/></svg>`;
    return `<svg viewBox="0 0 200 96"><rect x="8" y="6" width="184" height="84" rx="3" fill="#fff" stroke="#8A8F98" stroke-dasharray="4 3"/><rect x="16" y="13" width="168" height="10" fill="#E3E5E8"/><g fill="none" stroke="#8A8F98"><rect x="16" y="30" width="52" height="24"/><line x1="16" y1="30" x2="68" y2="54"/><line x1="68" y1="30" x2="16" y2="54"/><rect x="74" y="30" width="52" height="24"/><line x1="74" y1="30" x2="126" y2="54"/><line x1="126" y1="30" x2="74" y2="54"/><rect x="132" y="30" width="52" height="24"/><rect x="16" y="60" width="168" height="24"/></g></svg>`;
  }
  function resArt(k) {
    const r = RES[k]; const H = 80, Wd = 170; const sc = Math.min(Wd / r.w, H / r.h); const w = Math.round(r.w * sc), h = Math.round(r.h * sc);
    return `<svg viewBox="0 0 180 90" width="180" height="90"><rect x="${(180 - w) / 2}" y="${(90 - h) / 2}" width="${w}" height="${h}" rx="${k === 'phone' ? 7 : 3}" fill="#fff" stroke="#8A8F98"/><rect x="${(180 - w) / 2}" y="${(90 - h) / 2}" width="${w}" height="${Math.max(5, h * 0.09)}" rx="2" fill="#0F1E2E" opacity=".85"/><text x="90" y="${(90 + h) / 2 - 6}" text-anchor="middle" font-size="10" fill="#66707F" font-family="Geist,system-ui">${r.w} × ${r.h}</text></svg>`;
  }
  function filterArt(f) {
    const hd = '<rect x="10" y="8" width="160" height="12" rx="2" fill="#0F1E2E"/>';
    const tiles = (x, w) => `<rect x="${x}" y="26" width="${w}" height="58" rx="3" fill="#F3F1EA"/>`;
    const pane = (x) => `<rect x="${x}" y="26" width="34" height="58" rx="3" fill="#ECEBE5" stroke="#B5B2A6" stroke-dasharray="3 2"/><g fill="#fff" stroke="#C9C6BA"><rect x="${x + 4}" y="32" width="26" height="7" rx="2"/><rect x="${x + 4}" y="43" width="26" height="7" rx="2"/><rect x="${x + 4}" y="54" width="26" height="7" rx="2"/></g>`;
    let inner = '';
    if (f === 'right') inner = tiles(10, 120) + pane(136);
    else if (f === 'left') inner = pane(10) + tiles(50, 120);
    else if (f === 'top') inner = '<rect x="10" y="24" width="160" height="10" rx="2" fill="#ECEBE5" stroke="#B5B2A6" stroke-dasharray="3 2"/><rect x="10" y="38" width="160" height="46" rx="3" fill="#F3F1EA"/>';
    else if (f === 'burger') inner = tiles(10, 160) + '<g stroke="#fff" stroke-width="1.6" stroke-linecap="round"><line x1="15" y1="11" x2="23" y2="11"/><line x1="15" y1="14" x2="23" y2="14"/><line x1="15" y1="17" x2="23" y2="17"/></g><rect x="10" y="22" width="52" height="62" rx="3" fill="#fff" stroke="#B5B2A6" opacity=".95"/><g fill="#ECEBE5"><rect x="15" y="30" width="42" height="7" rx="2"/><rect x="15" y="41" width="42" height="7" rx="2"/><rect x="15" y="52" width="42" height="7" rx="2"/></g>';
    else inner = tiles(10, 160);
    return `<svg viewBox="0 0 180 92" width="180" height="92"><rect x="4" y="4" width="172" height="84" rx="4" fill="#fff" stroke="#C9C6BB"/>${hd}${inner}</svg>`;
  }

  // Seitenvorschau: Rahmen (Kopfband, Filter, Navigation) und Kacheln mit Skizze; nicht baubare Kacheln gelb gestrichelt
  function rects(node, r, gap, out) {
    if (!node) return out;
    if (node.type === 'leaf') { out.push({ node, r }); return out; }
    const ch = node.children || []; const tot = ch.reduce((a, c) => a + (c.size || 1), 0) || 1;
    const horiz = node.dir === 'row'; const free = (horiz ? r.w : r.h) - gap * (ch.length - 1); let pos = horiz ? r.x : r.y;
    ch.forEach(c => { const len = free * (c.size || 1) / tot; rects(c.node, horiz ? { x: pos, y: r.y, w: len, h: r.h } : { x: r.x, y: pos, w: r.w, h: len }, gap, out); pos += len + gap; });
    return out;
  }
  function pageHtml(w, p, pg, idx, boxW) {
    const cv = p.canvas; const phone = w.res === 'phone'; const H = Math.round(boxW * cv.h / cv.w);
    const hdH = Math.max(9, Math.round(H * (phone ? 0.055 : 0.08))); const navPages = p.pages.filter(x => x.role === 'nav');
    const f = w.filter; const pad = Math.max(3, Math.round(boxW * 0.015)); let cx = pad, cy = hdH + pad, cw = boxW - 2 * pad, ch = H - hdH - 2 * pad; let z = '';
    const navInHeader = !phone && w.target !== 'app'; const burger = w.target === 'app' || f === 'burger';
    // Zonentöne der gewählten Oberfläche (0.15.0), als Inline-Stil über den Grundfarben der Vorschau
    const sf = lookOf(w); const hs = sf ? `;background:${sf.header.bg};color:${sf.header.ink}${sf.header.rule === 'line' ? `;border-bottom:1px solid ${sf.line}` : sf.header.rule === 'shadow' ? ';box-shadow:0 1px 3px rgba(15,30,46,.14);z-index:1' : ''}` : '';
    const fs = sf ? `;background:${sf.filter.bg};border:0;${f === 'left' ? 'border-right' : f === 'top' ? 'border-bottom' : 'border-left'}:1px solid ${sf.filter.line}` : '';
    const ts = sf ? `;background:${sf.tile.bg};border-radius:${Math.min(5, Math.round((sf.tile.radius || 0) / 2.5))}px;${sf.tile.style === 'border' ? `border-color:${sf.tile.line}` : sf.tile.style === 'shadow' ? 'border-color:transparent;box-shadow:0 1px 3px rgba(15,30,46,.12)' : 'border-color:transparent'}` : '';
    z += `<div class="z hd${sf ? ' lk' : ''}" style="left:0;top:0;width:${boxW}px;height:${hdH}px${hs}">${burger ? '<span class="bg"><span></span><span></span><span></span></span>' : ''}<span class="t"></span>${navInHeader && navPages.length > 1 ? '<span style="flex:1;background:none"></span>' + navPages.map(x => `<span style="width:${Math.max(8, boxW * 0.07)}px" class="${x === pg ? 'act' : ''}"></span>`).join('') : ''}</div>`;
    let footH = 0;
    if (phone && navPages.length > 1) { const fh = Math.round(H * 0.05); ch -= fh; footH = fh; z += `<div class="z fo" style="left:0;top:${H - fh}px;width:${boxW}px;height:${fh}px">${navPages.slice(0, TAB_MAX).map(x => `<span class="${x === pg ? 'act' : ''}"></span>`).join('')}</div>`; }
    // Mit Oberfläche: Fußleiste als Band unten, Filterbereich bündig am Rand (wie auf der Seite), sonst die bisherige Skizze
    if (sf && !(phone && navPages.length > 1)) { const fh = Math.max(3, Math.round(H * 0.028)); ch -= fh; footH = fh; z += `<div class="z" style="left:0;top:${H - fh}px;width:${boxW}px;height:${fh}px;background:${sf.footer.bg};border-top:1px solid ${sf.footer.line}"></div>`; }
    if (sf && (f === 'right' || f === 'left')) { const fw = Math.round(boxW * (phone ? 0.3 : 0.13)); z += `<div class="z ft" style="left:${f === 'left' ? 0 : boxW - fw}px;top:${hdH}px;width:${fw}px;height:${H - hdH - footH}px${fs}"></div>`; if (f === 'left') cx += fw; cw -= fw; }
    else if (sf && f === 'top') { const fh = Math.round(H * 0.06); z += `<div class="z ft" style="left:0;top:${hdH}px;width:${boxW}px;height:${fh}px${fs}"></div>`; cy += fh; ch -= fh; }
    else if (f === 'right' || f === 'left') { const fw = Math.round(cw * (phone ? 0.3 : 0.13)); z += `<div class="z ft" style="left:${f === 'left' ? cx : cx + cw - fw}px;top:${cy}px;width:${fw}px;height:${ch}px"></div>`; if (f === 'left') cx += fw + pad; cw -= fw + pad; }
    else if (f === 'top') { const fh = Math.round(H * 0.06); z += `<div class="z ft" style="left:${cx}px;top:${cy}px;width:${cw}px;height:${fh}px"></div>`; cy += fh + pad; ch -= fh + pad; }
    const out = rects(pg.tree, { x: cx, y: cy, w: cw, h: ch }, Math.max(2, Math.round(boxW * 0.008)), []);
    const tiles = out.map((o, i) => {
      const v = o.node.visual; const r = o.r; const st = `left:${r.x.toFixed(1)}px;top:${r.y.toFixed(1)}px;width:${r.w.toFixed(1)}px;height:${r.h.toFixed(1)}px`;
      if (!v) return `<div class="tl empty" style="${st}${sf ? `;border-radius:${Math.min(5, Math.round((sf.tile.radius || 0) / 2.5))}px` : ''}"></div>`;
      const def = CAT.byId[v.kind] || {}; const na = def.targets && !def.targets.includes(w.target);
      let sk = '';
      if (window.MK_SKETCH && r.w > 34 && r.h > 22) { try { sk = window.MK_SKETCH(def.sketch || v.kind, Math.round(r.w), Math.round(r.h), { scenario: v.scenario || 'AC/PL', seed: idx * 7 + i, lang: I.lang, fontScale: 0.6 }); } catch (e) { sk = ''; } }
      return `<div class="tl${na ? ' na' : ''}" style="${st}${na ? '' : ts}" title="${esc((v.title || def.label || '') + (na ? ' · ' + t('mkw.pv.na', { n: 1, t: t('target.' + w.target), k: def.label || v.kind }) : ''))}">${sk}</div>`;
    }).join('');
    return `<div class="mkw-page" style="width:${boxW}px;height:${H}px${sf ? ';background:' + sf.page : ''}">${z}${tiles}</div>`;
  }

  function lookLive(w) {
    const p = plan(w); const box = w.res === 'phone' ? 190 : 470;
    const cr = MK.surface ? MK.surface.contrast(lookDesign(w), { filter: { on: w.filter !== 'none' }, nav: { on: false }, footer: { on: true } }) : [];
    const loc = I.lang === 'en' ? 'en' : 'de';
    return `<h4>${esc(t('mkw.look.live'))}</h4>${pageHtml(w, p, p.pages[0], 0, box)}<p class="lead" style="margin:0">${esc(t('look.check'))}</p><div class="mkw-cr">${cr.map(x => `<span class="${x.ok ? '' : 'bad'}">${esc(t('look.z.' + x.zone))} ${x.ratio.toLocaleString(loc)}:1 ${x.ok ? '✓' : '⚠'}</span>`).join('')}</div>`;
  }
  function stepVal(k) {
    const w = W; if (!w) return '';
    if (k === 'target') return t('target.' + w.target);
    if (k === 'res') return t('mkw.res.' + w.res);
    if (k === 'data') return w.data.mode === 'demo' ? (CAT.demoModels.find(m => m.id === w.data.demo) || {}).label : w.data.mode === 'tmdl' ? (w.data.model ? w.data.model.source : t('mkw.data.tmdl')) : t('mkw.data.keep');
    if (k === 'usecase') return t('mkw.uc.' + w.usecase);
    if (k === 'pages') return slots(w).map(x => t('mkw.pk.' + x)).join(' · ');
    if (k === 'filter') return t('mkw.f.' + w.filter);
    if (k === 'look') return t('look.s.' + w.look);
    return '';
  }
  function renderRail() {
    $('#mkwSteps', dlg).innerHTML = STEPS.map((k, i) => `<li class="${i === step ? 'cur' : i < step ? 'done' : ''}"><button type="button" data-step="${i}"${i === step ? ' aria-current="step"' : ''}><span class="n">${i < step ? '✓' : i + 1}</span><span>${esc(t('mkw.step.' + k))}${k !== 'preview' ? `<span class="val">${esc(stepVal(k))}</span>` : ''}</span></button></li>`).join('');
    $('#mkwBarI', dlg).style.width = Math.round(step / (STEPS.length - 1) * 100) + '%';
    $('#mkwProg', dlg).textContent = t('mkw.progress', { i: step + 1, n: STEPS.length });
  }
  function dirtyInfo() {
    const s = curState(); if (!s || MK.isUnchanged()) return null;
    const n = s.pages.reduce((a, p) => a + MK.leaves(p.layout).filter(l => l.visual).length, 0);
    return (n || s.pages.length > 1) ? { n, p: s.pages.length } : null;
  }
  function body() {
    const w = W, k = STEPS[step]; let h = `<h2>${esc(t('mkw.q.' + k))}</h2><p class="lead">${esc(t('mkw.h.' + k))}</p>`;
    if (k === 'target') {
      h += `<div class="mkw-grid g3" role="radiogroup" aria-label="${esc(t('mkw.q.target'))}">${TARGETS.map(tg => opt('target', tg, t('target.' + tg), t('target.' + tg + '.sub'), `<span class="art">${targetArt(tg)}</span>`, { on: w.target === tg, foot: `<small>${esc(t('target.feat.' + tg))}</small>` })).join('')}</div>`;
      h += `<div class="mkw-sec">${esc(t('scheme.sec'))}</div><div class="mkw-row" role="radiogroup" aria-label="${esc(t('scheme.sec'))}">${['kitchen', 'clean'].map(x => `<button type="button" class="mkw-chip" role="radio" data-k="scheme" data-v="${x}" aria-checked="${w.scheme === x}">${esc(t('scheme.' + x))}</button>`).join('')}</div>`;
      const d = dirtyInfo(); if (d) h += `<p class="mkw-note warn">${esc(t('mkw.replace', d))}</p>`;
    } else if (k === 'res') {
      h += `<div class="mkw-grid" role="radiogroup" aria-label="${esc(t('mkw.q.res'))}">${Object.keys(RES).map(r => opt('res', r, t('mkw.res.' + r), t('mkw.res.' + r + '.sub'), `<span class="art">${resArt(r)}</span>`, { on: w.res === r })).join('')}</div>`;
      if (w.res === 'phone' && w.target !== 'app') h += `<p class="mkw-note info">${esc(t('mkw.res.phonePbi'))}</p>`;
    } else if (k === 'data') {
      const s = curState();
      if (ownModel(s)) h += `<div class="mkw-grid g2" role="radiogroup" aria-label="${esc(t('mkw.data.keep'))}">${opt('data', 'keep', t('mkw.data.keep'), t('mkw.data.keepSub', { s: s.model.source || 'TMDL', n: s.model.tables.length }), '', { on: w.data.mode === 'keep' })}</div>`;
      h += `<div class="mkw-sec">${esc(t('mkw.data.demo'))}</div>`;
      const NEW = ['guv', 'stock', 'cash'];
      h += `<div class="mkw-grid" role="radiogroup" aria-label="${esc(t('mkw.data.demo'))}">${CAT.demoModels.map(m => opt('demo', m.id, m.label, t('mkw.demo.' + m.id), '', { sm: true, on: w.data.mode === 'demo' && w.data.demo === m.id, foot: NEW.includes(m.id) ? `<span class="badge new">${esc(t('mkw.data.newBadge'))}</span>` : '' })).join('')}</div>`;
      const dm = w.data.mode === 'tmdl' && w.data.model;
      h += `<div class="mkw-sec">${esc(t('mkw.data.tmdl'))}</div><div class="mkw-grid g2">${opt('data', 'tmdl', t('mkw.data.tmdl'), t('mkw.data.tmdlSub'), '', { on: w.data.mode === 'tmdl', foot: `<span class="mkw-row"><span class="mkw-chip" data-pick="dir">${esc(t('mkw.data.pickDir'))}</span><span class="mkw-chip" data-pick="files">${esc(t('mkw.data.pickFiles'))}</span></span>${dm ? `<span class="badge fit">${esc(t('mkw.data.loaded', { s: dm.source, n: dm.tables.length, m: dm.tables.reduce((a, x) => a + x.measures.length, 0) }))}</span>` : ''}` })}</div>`;
      if (dataMsg) h += `<p class="mkw-note warn">${esc(dataMsg)}</p>`;
    } else if (k === 'usecase') {
      const demo = w.data.mode === 'demo' ? w.data.demo : null;
      const fits = th => demo && (th.demo === demo || (th.alt && th.alt[demo]));
      const order = THEMES.slice().sort((a, b) => (fits(b) ? 1 : 0) - (fits(a) ? 1 : 0));
      h += `<div class="mkw-grid g3" role="radiogroup" aria-label="${esc(t('mkw.q.usecase'))}">${order.map(th => {
        let badge = '';
        if (th.id !== 'free') {
          if (!demo) badge = `<span class="badge">${esc(t('mkw.uc.own'))}</span>`;
          else if (fits(th)) badge = `<span class="badge fit">${esc(t('mkw.uc.fit'))}</span>`;
          else badge = `<span class="badge warn">${esc(t('mkw.uc.other', { m: (CAT.demoModels.find(m => m.id === th.demo) || {}).label || th.demo }))}</span>`;
        }
        const wp = Object.assign({}, w, { usecase: th.id, count: 1, kinds: ['overview'] }); const pp = plan(wp);
        const pv = pageHtml(wp, pp, pp.pages[0], 0, w.res === 'phone' ? 60 : 200);
        return opt('usecase', th.id, t('mkw.uc.' + th.id), t('mkw.uc.' + th.id + '.sub'), `<span class="art" style="height:${w.res === 'phone' ? 116 : 122}px">${pv}</span>`, { on: w.usecase === th.id, foot: badge });
      }).join('')}</div>`;
    } else if (k === 'pages') {
      const n = countOf(w);
      h += `<div class="mkw-sec">${esc(t('mkw.pg.count'))}</div><div class="mkw-row" role="radiogroup" aria-label="${esc(t('mkw.pg.count'))}">${Array.from({ length: MAX_PAGES }, (_, i) => i + 1).map(c => `<button type="button" class="mkw-chip" role="radio" data-k="count" data-v="${c}" aria-checked="${n === c}">${esc(c === 1 ? t('mkw.pg.n1') : t('mkw.pg.n', { n: c }))}</button>`).join('')}</div>`;
      h += `<p class="lead" style="margin:8px 0 0">${esc(t('mkw.pg.dflt', { k: DEF_KINDS[n].map(x => t('mkw.pk.' + x)).join(' · ') }))}</p>`;
      if (tabOverflow(w)) h += `<p class="mkw-note info">${esc(t('mkw.pg.tabs'))}</p>`;
      const p = plan(w); const box = w.res === 'phone' ? 120 : (n === 1 ? 380 : 280);
      h += `<div class="mkw-slots${n === 1 ? ' one' : ''}">${p.pages.map((pg, i) => `<div class="mkw-slot"><h4>${esc(t('mkw.pg.slot', { n: i + 1 }))}</h4><div class="mkw-kinds" role="radiogroup" aria-label="${esc(t('mkw.pg.slot', { n: i + 1 }))}">${KINDS.map(kd => `<button type="button" role="radio" data-slot="${i}" data-kind="${kd}" aria-checked="${pg.kind === kd}">${esc(t('mkw.pk.' + kd))}<small>${esc(t('mkw.pk.' + kd + '.sub'))}</small></button>`).join('')}</div>${pageHtml(w, p, pg, i, box)}<span class="mkw-role">${esc(t('mkw.pg.inSpec', { r: t('pgl.' + pg.role) }))}</span></div>`).join('')}</div>`;
    } else if (k === 'filter') {
      const main = ['right', 'left', 'burger'], more = ['top', 'none'];
      h += `<div class="mkw-grid g3" role="radiogroup" aria-label="${esc(t('mkw.q.filter'))}">${main.map(f => opt('filter', f, t('mkw.f.' + f), t('mkw.f.' + f + '.sub'), `<span class="art">${filterArt(f)}</span>`, { on: w.filter === f })).join('')}</div>`;
      h += `<div class="mkw-sec">${esc(t('mkw.f.more'))}</div><div class="mkw-row" role="radiogroup" aria-label="${esc(t('mkw.f.more'))}">${more.map(f => `<button type="button" class="mkw-chip" role="radio" data-k="filter" data-v="${f}" aria-checked="${w.filter === f}" title="${esc(t('mkw.f.' + f + '.sub'))}">${esc(t('mkw.f.' + f))}</button>`).join('')}</div>`;
      if (tabOverflow(w)) h += `<p class="mkw-note info">${esc(t('mkw.pg.tabs'))}</p>`;
      else if (w.res === 'phone' && ['left', 'right', 'top'].includes(w.filter)) h += `<p class="mkw-note warn">${esc(t('mkw.f.phoneWarn'))}</p>`;
    } else if (k === 'look') {
      // Stilkarten links (kleine Skizze je Stil), rechts Seite 1 in der gewählten Oberfläche und der Kontrast je Zone
      const fl = w.filter === 'burger' ? 'none' : w.filter;
      h += `<div class="mkw-look"><div><div class="mkw-grid" role="radiogroup" aria-label="${esc(t('mkw.q.look'))}">${LOOK_IDS.map(id => { const sf = lookOf(w, id);
        return opt('look', id, t('look.s.' + id), t('look.d.' + id), sf && MK.surface.art ? `<span class="art">${MK.surface.art(sf, { w: 160, h: 90, filter: fl })}</span>` : '', { on: w.look === id, sm: true }); }).join('')}</div>`;
      if (w.look === 'custom') {
        const c = lookCustomOf(w); const F = (key, lab) => `<label><input type="color" data-lc="${key}" value="${String(c[key]).toLowerCase()}">${esc(lab)}</label>`;
        h += `<div class="mkw-sec">${esc(t('mkw.look.custom'))}</div><div class="mkw-cz">${F('pageBg', t('look.z.page'))}${F('tileBg', t('look.z.tile'))}${F('headerBg', t('look.z.header'))}${F('filterBg', t('look.z.filter'))}${F('navBg', t('look.z.nav'))}${F('footerBg', t('look.z.footer'))}${F('line', t('look.z.line'))}</div>`;
        h += `<div class="mkw-sec">${esc(t('look.rule'))}</div><div class="mkw-row" role="radiogroup" aria-label="${esc(t('look.rule'))}">${['line', 'shadow', 'none'].map(r => `<button type="button" class="mkw-chip" role="radio" data-k="lookRule" data-v="${r}" aria-checked="${c.headerRule === r}">${esc(t('look.rule' + r[0].toUpperCase() + r.slice(1)))}</button>`).join('')}</div>`;
        h += `<p class="lead" style="margin:8px 0 0">${esc(t('mkw.look.customHint'))}</p>`;
      }
      h += `</div><div class="mkw-live" id="mkwLive">${lookLive(w)}</div></div>`;
    } else {
      const p = plan(w); const c = check(w, p); const box = w.res === 'phone' ? 150 : (p.pages.length === 1 ? 560 : 330);
      h += `<div class="mkw-sum">${STEPS.slice(0, -1).map((s, i) => `<button type="button" data-step="${i}"><small>${esc(t('mkw.pv.' + s))}</small><b>${esc(stepVal(s))}</b></button>`).join('')}</div>`;
      h += `<div class="mkw-pages">${p.pages.map((pg, i) => `<div class="mkw-pg"><span class="cap">${i + 1} · ${esc(pg.name)} <i>${esc(t('pgl.' + pg.role + 'S'))}</i></span>${pageHtml(w, p, pg, i, box)}${pg.role !== 'nav' ? `<span class="mkw-role">${esc(t('mkw.pv.navOff'))}</span>` : ''}</div>`).join('')}</div>`;
      if (c.na) h += `<p class="mkw-note warn">${esc(t('mkw.pv.na', { n: c.na, t: t('target.' + w.target), k: c.naKinds.join(', ') }))}</p>`;
      if (c.open && w.usecase !== 'free') h += `<p class="mkw-note info">${esc(t('mkw.pv.open', { n: c.open }))}</p>`;
      if (w.res === 'phone' && w.target !== 'app') h += `<p class="mkw-note info">${esc(t('mkw.res.phonePbi'))}</p>`;
      const d = dirtyInfo(); if (d) h += `<p class="mkw-note warn">${esc(t('mkw.replace', d))}</p>`;
    }
    $('#mkwBody', dlg).innerHTML = `<div class="mkw-inner">${h}</div>`;
    rove();
  }
  // Radiogruppen (S5): ein Tabstopp je Gruppe (die gewählte Karte), Pfeiltasten wandern und wählen
  const radiosOf = g => Array.from(g.querySelectorAll('[role="radio"]')).filter(r => r.closest('[role="radiogroup"]') === g);
  function rove() {
    dlg.querySelectorAll('[role="radiogroup"]').forEach(g => { const rs = radiosOf(g); const cur = rs.find(r => r.getAttribute('aria-checked') === 'true') || rs[0]; rs.forEach(r => { r.tabIndex = r === cur ? 0 : -1; }); });
  }
  function arrow(e) {
    const r = e.target.closest && e.target.closest('[role="radio"]'); if (!r) return false;
    const g = r.closest('[role="radiogroup"]'); if (!g) return false;
    const d = (e.key === 'ArrowRight' || e.key === 'ArrowDown') ? 1 : (e.key === 'ArrowLeft' || e.key === 'ArrowUp') ? -1 : 0; if (!d) return false;
    e.preventDefault(); const rs = radiosOf(g); const nx = rs[(rs.indexOf(r) + d + rs.length) % rs.length]; if (!nx) return true;
    // Eigenes Modell öffnet beim Wählen die Dateiauswahl: dort nur den Fokus setzen
    if (nx.dataset.k === 'data' && nx.dataset.v === 'tmdl') { rs.forEach(x => { x.tabIndex = x === nx ? 0 : -1; }); nx.focus(); return true; }
    const slot = nx.dataset.slot, kind = nx.dataset.kind; nx.click();
    const again = slot != null ? dlg.querySelector(`[data-slot="${slot}"][data-kind="${kind}"]`) : null; if (again) again.focus({ preventScroll: true });
    return true;
  }
  function render() {
    if (!W) return;
    $('#mkwTitle', dlg).textContent = t('mkw.title'); $('#mkwSub', dlg).textContent = t('mkw.sub');
    $('#mkwBlankL', dlg).textContent = t('mkw.blank'); $('#mkwBlankS', dlg).textContent = t('mkw.blankSub');
    $('#mkwLang', dlg).textContent = t('mkw.lang');
    const cl = $('#mkwClose', dlg); cl.title = t('mkw.close'); cl.setAttribute('aria-label', t('mkw.close'));
    const last = step === STEPS.length - 1;
    $('#mkwBack', dlg).textContent = '‹ ' + t('mkw.back'); $('#mkwBack', dlg).disabled = step === 0;
    const sk = $('#mkwSkip', dlg); sk.textContent = t('mkw.skip') + ' »'; sk.title = t('mkw.skipTip'); sk.hidden = last;
    $('#mkwGo', dlg).textContent = last ? t(dirtyInfo() ? 'mkw.createReplace' : 'mkw.create') : t('mkw.next') + ' ›';
    renderRail(); body();
  }
  function go(i) { step = Math.max(0, Math.min(STEPS.length - 1, i)); render(); const b = $('#mkwBody', dlg); if (b) b.scrollTop = 0; const cur = $('.mkw-card[aria-checked="true"]', dlg) || $('#mkwGo', dlg); if (cur) cur.focus({ preventScroll: true }); }

  dlg.addEventListener('click', e => {
    const pick = e.target.closest('[data-pick]');
    if (pick) { e.stopPropagation(); $(pick.dataset.pick === 'dir' ? '#mkwDir' : '#mkwFiles', dlg).click(); return; }
    const st = e.target.closest('[data-step]'); if (st) { go(+st.dataset.step); return; }
    const sl = e.target.closest('[data-slot]'); if (sl) { W.kinds[+sl.dataset.slot] = sl.dataset.kind; settle(W); render(); return; }
    const c = e.target.closest('[data-k]'); if (!c) return;
    const k = c.dataset.k, v = c.dataset.v;
    if (k === 'target') { W.target = v; }
    else if (k === 'scheme') W.scheme = v;
    else if (k === 'res') W.res = v;
    else if (k === 'demo') { W.data = { mode: 'demo', demo: v }; dataMsg = ''; }
    else if (k === 'data') { if (v === 'keep') W.data = { mode: 'keep' }; else if (v === 'tmdl') { if (W.data.mode !== 'tmdl') W.data = { mode: 'tmdl', model: null }; if (!W.data.model) $('#mkwDir', dlg).click(); } }
    else if (k === 'usecase') { W.usecase = v; W.touched.usecase = true; }
    else if (k === 'count') { W.count = countOf({ count: v }); }
    else if (k === 'filter') { W.filter = v; W.touched.filter = true; }   // bei Tab-Überlauf setzt settle() wieder das Burger-Menü
    else if (k === 'look') { W.look = v; W.touched.look = true; }
    else if (k === 'lookRule') { W.lookCustom = Object.assign({}, lookCustomOf(W), { headerRule: v }); }
    settle(W); render();
    const again = $(`[data-k="${k}"][data-v="${CSS.escape(v)}"]`, dlg); if (again) again.focus({ preventScroll: true });
  });
  // Eigene Farben je Zone (Schritt Oberfläche): Vorschau sofort nachziehen, Fokus bleibt im Farbfeld
  // input: nur die Vorschau rechts (der Farbwähler bleibt offen), change: alles neu (Karte „Eigene" zeigt die neuen Töne)
  dlg.addEventListener('input', e => { const el = e.target.closest && e.target.closest('[data-lc]'); if (!el || !W) return; W.lookCustom = Object.assign({}, lookCustomOf(W)); W.lookCustom[el.dataset.lc] = el.value.toUpperCase();
    const lv = $('#mkwLive', dlg); if (lv) lv.innerHTML = lookLive(W); });
  dlg.addEventListener('change', e => { const el = e.target.closest && e.target.closest('[data-lc]'); if (!el || !W) return; const key = el.dataset.lc; render(); const again = dlg.querySelector(`[data-lc="${key}"]`); if (again) again.focus({ preventScroll: true }); });
  dlg.addEventListener('dblclick', e => { const c = e.target.closest('.mkw-card'); if (c && !e.target.closest('[data-pick]')) $('#mkwGo', dlg).click(); });
  dlg.addEventListener('keydown', e => {
    if (arrow(e)) return;
    if (e.key === 'Enter' && e.target.closest('.mkw-card,.mkw-chip,[data-slot]') && !e.target.closest('[data-pick]')) {
      // Enter auf einer Karte: wählen und weiter (wie im Dialog „Neu")
      e.preventDefault(); e.target.click(); $('#mkwGo', dlg).click();
    }
  });
  function onFiles(input) {
    const files = Array.from(input.files || []); input.value = ''; if (!files.length) return;
    MK.ingestTmdlFiles(files, { parse: true }).then(m => {
      if (m && m.tables) { W.data = { mode: 'tmdl', model: m }; dataMsg = ''; }
      else { dataMsg = t('mkw.data.fail'); if (W.data.mode === 'tmdl' && !W.data.model) W.data = defaults().data; }
      settle(W); render();
    });
  }
  $('#mkwDir', dlg).addEventListener('change', e => onFiles(e.target));
  $('#mkwFiles', dlg).addEventListener('change', e => onFiles(e.target));

  function finish(fn) {
    built = true; dlg.close();
    try { fn(); } catch (err) { MK.toast(String(err && err.message || err)); }
  }
  function undoToast(msg) {
    MK.toast(msg); const el = $('#toast'); const u = $('#btnUndo'); if (!el || !u) return;
    const b = document.createElement('button'); b.type = 'button'; b.textContent = t('toast.undoBtn'); b.onclick = () => { el.classList.remove('show'); u.click(); };
    el.appendChild(document.createTextNode(' ')); el.appendChild(b); el.classList.add('act');
  }
  const ask = async () => { const d = dirtyInfo(); return !d || MK.askYes(t('ask.newReplace', d)); };
  $('#mkwGo', dlg).onclick = async () => {
    if (step < STEPS.length - 1) { go(step + 1); return; }
    if (W.data.mode === 'tmdl' && !W.data.model) { go(STEPS.indexOf('data')); dataMsg = t('mkw.data.fail'); render(); return; }
    if (!(await ask())) return;
    const w = W; finish(() => {
      const r = build(w);
      const ds = $('#demoModelSel'); if (ds && w.data.mode === 'demo') ds.value = w.data.demo;   // Auswahl links zeigt das geladene Demo
      undoToast(t('mkw.done', { p: r.pages, t: t('target.' + r.target) }));
    });
  };
  $('#mkwBack', dlg).onclick = () => go(step - 1);
  $('#mkwSkip', dlg).onclick = () => go(STEPS.length - 1);
  $('#mkwBlank', dlg).onclick = () => { if (!ask()) return; finish(() => { blank(); undoToast(t('mkw.doneBlank')); }); };
  $('#mkwClose', dlg).onclick = () => dlg.close();
  $('#mkwLang', dlg).onclick = () => { MK.setLang(I.lang === 'de' ? 'en' : 'de'); };
  if (I.onChange) I.onChange(() => { if (dlg.open) render(); });
  dlg.addEventListener('close', () => {
    document.body.classList.remove('mkw-open'); W = null;
    // Aus dem Einstieg (start-page.js, 0.13.2) geöffnet und ohne Anlegen geschlossen: zurück auf den Einstieg
    const cancel = !built && onCancel; onCancel = null;
    if (cancel) { built = false; opener = null; setTimeout(cancel, 0); return; }
    // Fokus zurück auf den Auslöser (S5), nach dem Anlegen auf die Seite; sonst läge er auf body
    const back = built ? document.getElementById('page') : opener; built = false; opener = null;
    if (back && back.isConnected && back !== document.body && back.focus) setTimeout(() => { try { back.focus({ preventScroll: true }); } catch (e) { /* weg */ } }, 0);
    if (firstRun) { firstRun = false; lsSet(LS, 'seen'); setTimeout(() => { try { if (window.MK_TOUR && window.MK_TOUR.offer) window.MK_TOUR.offer(); } catch (e) { /* Tour optional */ } }, 700); }
  });

  // o.onCancel: Schließen ohne Anlegen ruft das statt Fokus-Rückgabe und Tour-Angebot (Einstieg, 0.13.2)
  function open(mode, o) {
    if (dlg.open) return;
    onCancel = (o && typeof o.onCancel === 'function') ? o.onCancel : null;
    W = defaults(); const s = curState();
    if (s && mode !== 'first') { W.target = s.target || 'pbi'; settle(W); }
    step = 0; dataMsg = ''; firstRun = mode === 'first'; built = false;
    opener = document.activeElement && document.activeElement !== document.body ? document.activeElement : (mode === 'first' ? null : document.getElementById('btnNew'));
    document.body.classList.add('mkw-open');
    render(); dlg.showModal(); go(0);
  }
  API.open = open; API.isOpen = () => dlg.open;
  // „Neu" öffnet den Assistenten (bisher: Dialog mit drei Zielkarten in appmode.js; der bleibt für „Ziel wechseln").
  // Ab 0.13.2 hängt start-page.js „Neu" auf den Einstieg um und öffnet beim Start selbst; der Erststart hier entfällt dann.
  { const bn = $('#btnNew'); if (bn) { bn.onclick = () => open('new'); if (I.apply) I.apply(bn.parentElement); } }
  // Erstes Öffnen: kein gespeicherter Stand, Assistent noch nie gesehen, kleiner Bildschirm ohne Hinweis
  const hadState = !!lsGet('mockupkitchen.state.v1');
  // Hinweis für schmale Bildschirme liegt vorn (wie in tour.js): dann nicht von selbst öffnen, „Neu" geht trotzdem
  const small = () => { const m = $('#mobileNote'); if (!m) return false; const r = m.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  if (!lsGet(LS) && !hadState) setTimeout(() => { try { if (!window.MK_START && !dlg.open && !small() && MK.isUnchanged()) open('first'); } catch (e) { console.warn('MockupKitchen: Start-Assistent', e); } }, 300);
})();
