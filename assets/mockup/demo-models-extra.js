/* MockupKitchen · weitere Demo-Modelle (ab 0.11.0)
 * GuV-Dashboard, Lager und Bestände, Liquidität und Cashflow. Gleiche Struktur wie demoModel() in catalog.js
 * (Tabellen mit columns und measures), die Measures mit DAX-Ausdruck (expr), damit Export und TMDL-Wunschliste sie tragen.
 * Die Modelle passen zu den Templates der Visuals (templates-visuals.js): Konten mit Zeilentyp, Formel und Vorzeichen für
 * P&L Statement byDatenWG, Bestand und Fluss für ChartKitchen C20, Bilanz und Cashflow für T05A und T05B.
 * Lädt nach catalog.js und vor app.js. Hängt sich an MK_CATALOG.demoModels und demoIds an; catalog.js bleibt unverändert.
 * Szenario-Schema wie im übrigen Kitchen: AC Ist, PY Vorjahr, PL Plan, FC Forecast (Ist plus Erwartung). Keine echten Firmen.
 */
(function () {
  'use strict';
  const I = window.MK_I18N, CAT = window.MK_CATALOG;
  if (!I || !I.dict || !CAT || !CAT.demoModels) return;

  // ------------------------------------------------------------------ Texte (flache Schlüssel wie i18n-app.js)
  // demo.mn.* sind Measure-Namen: catalog.js leitet daraus die Entsprechungen DE ↔ EN ab (fieldAliases), Vorlagen binden in beiden Sprachen
  const DE = {
    // Zwei GuV-Modelle eindeutig benannt (M8, ab 1.0); der Schlüssel für pnl überschreibt den Namen aus i18n.js
    'demo.models.pnl': 'GuV kompakt (AC, PY, PL)', 'demo.models.guv': 'GuV mit Kontenplan (P&L Statement)', 'demo.models.stock': 'Lager und Bestände', 'demo.models.cash': 'Liquidität und Cashflow',
    'demo.x.accountsGuv': 'GuV-Konten mit Hierarchie L1 bis L3, Zeilentyp, Formel und Vorzeichen (Rollen des P&L Statement)',
    'demo.x.formula': 'Formel der Summen- und Kennzahlzeilen, z. B. [Umsatzerlöse] - [Materialaufwand]',
    'demo.x.parent': 'Elternkonto (alternativ zu den Ebenen)', 'demo.x.dispInv': 'Anzeige umkehren: Aufwand positiv zeigen',
    'demo.x.varInv': 'Abweichung umkehren (meist aus, das Vorzeichen bewertet schon)', 'demo.x.factGl': 'Buchungen je Monat, Konto, Gesellschaft und Szenario',
    'demo.x.scenario': 'Szenario der Zeile: AC, PL oder FC', 'demo.x.isActual': '1 = Monat mit Ist-Daten (Berichtsmonat und davor)',
    'demo.x.period': 'Periode als Text, z. B. 2026-08', 'demo.x.companies': 'Gesellschaften und Segmente',
    'demo.x.articles': 'Artikel mit Gruppe und ABC-/XYZ-Klasse', 'demo.x.warehouses': 'Lager und Standorte',
    'demo.x.movements': 'Bewegungsarten für Bestand und Fluss', 'demo.x.rowTypeSf': 'Token für ChartKitchen Bestand und Fluss: stock, inflow, outflow',
    'demo.x.factStock': 'Bestände und Bewegungen je Monat, Artikel, Lager und Szenario', 'demo.x.abc': 'A, B oder C nach Wertanteil',
    'demo.x.xyz': 'X, Y oder Z nach Schwankung des Verbrauchs',
    'demo.x.balance': 'Bilanzkonten: Aktiva und Passiva, Zeilentyp mit Token stock (Bestand am Stichtag)',
    'demo.x.cashflow': 'Cashflow-Positionen: operativ, investiv, finanziell, Anfangs- und Endbestand (Token opening und stock)',
    'demo.x.factBal': 'Bilanzstände je Monatsende', 'demo.x.factCf': 'Zahlungsströme je Monat', 'demo.x.banks': 'Bankkonten',
    'demo.x.rowTypeBs': 'Zeilentyp mit Token: Account stock, Account opening, Formula stock',
    'demo.mn.guvAc': 'GuV AC', 'demo.mn.guvPy': 'GuV PY', 'demo.mn.guvPl': 'GuV PL', 'demo.mn.guvFc': 'GuV FC',
    'demo.mn.guvFcFy': 'GuV FC FY', 'demo.mn.guvPlFy': 'GuV PL FY', 'demo.mn.guvPyYtd': 'GuV PY bis Ist', 'demo.mn.guvPlYtd': 'GuV PL bis Ist',
    'demo.mn.salesAc': 'Umsatzerlöse AC', 'demo.mn.salesPl': 'Umsatzerlöse PL', 'demo.mn.salesPy': 'Umsatzerlöse PY', 'demo.mn.salesFc': 'Umsatzerlöse FC',
    'demo.mn.gpAc': 'Rohertrag AC', 'demo.mn.gpPl': 'Rohertrag PL', 'demo.mn.persAc': 'Personalaufwand AC', 'demo.mn.persPl': 'Personalaufwand PL',
    'demo.mn.ebitdaAc': 'EBITDA AC', 'demo.mn.ebitAc': 'EBIT AC', 'demo.mn.ebitPl': 'EBIT PL', 'demo.mn.ebitPy': 'EBIT PY', 'demo.mn.ebitFc': 'EBIT FC',
    'demo.mn.ebitMarginAc': 'EBIT-Marge % AC', 'demo.mn.ebitMarginPl': 'EBIT-Marge % PL', 'demo.mn.matRatioAc': 'Materialquote % AC',
    'demo.mn.stockAc': 'Lagerwert AC', 'demo.mn.stockPl': 'Lagerwert PL', 'demo.mn.stockPy': 'Lagerwert PY', 'demo.mn.stockFc': 'Lagerwert FC',
    'demo.mn.moveAc': 'Lagerbewegung AC', 'demo.mn.movePl': 'Lagerbewegung PL', 'demo.mn.inAc': 'Wareneingang AC', 'demo.mn.outAc': 'Warenausgang AC',
    'demo.mn.qtyStockAc': 'Bestandsmenge AC', 'demo.mn.coverAc': 'Reichweite Tage AC', 'demo.mn.coverPl': 'Reichweite Tage PL',
    'demo.mn.turnAc': 'Lagerumschlag AC', 'demo.mn.turnPy': 'Lagerumschlag PY', 'demo.mn.serviceAc': 'Lieferbereitschaft % AC', 'demo.mn.servicePl': 'Lieferbereitschaft % PL',
    'demo.mn.shortAc': 'Fehlmengen AC', 'demo.mn.overAc': 'Überbestand AC', 'demo.mn.slowAc': 'Bestand ohne Bewegung AC', 'demo.mn.invDiffAc': 'Inventurdifferenz AC',
    'demo.mn.balAc': 'Bilanz AC', 'demo.mn.balPy': 'Bilanz PY', 'demo.mn.balPl': 'Bilanz PL',
    'demo.mn.cfAc': 'Cashflow AC', 'demo.mn.cfPy': 'Cashflow PY', 'demo.mn.cfPl': 'Cashflow PL',
    'demo.mn.liqAc': 'Liquidität AC', 'demo.mn.liqPl': 'Liquidität PL', 'demo.mn.liqPy': 'Liquidität PY', 'demo.mn.liqFc': 'Liquidität FC',
    'demo.mn.fcfAc': 'Free Cashflow AC', 'demo.mn.fcfPl': 'Free Cashflow PL', 'demo.mn.fcfPy': 'Free Cashflow PY',
    'demo.mn.eqRatioAc': 'Eigenkapitalquote % AC', 'demo.mn.eqRatioPy': 'Eigenkapitalquote % PY', 'demo.mn.nwcAc': 'Net Working Capital AC', 'demo.mn.nwcPl': 'Net Working Capital PL',
    'demo.mn.dsoAc': 'DSO Tage AC', 'demo.mn.dpoAc': 'DPO Tage AC', 'demo.mn.netDebtAc': 'Nettoverschuldung AC',
  };
  const EN = {
    'demo.models.pnl': 'P&L compact (AC, PY, PL)', 'demo.models.guv': 'P&L with chart of accounts (P&L Statement)', 'demo.models.stock': 'Inventory and stock', 'demo.models.cash': 'Liquidity and cash flow',
    'demo.x.accountsGuv': 'P&L accounts with hierarchy L1 to L3, row type, formula and sign (roles of P&L Statement)',
    'demo.x.formula': 'Formula of subtotal and KPI rows, e.g. [Net sales] - [Material]',
    'demo.x.parent': 'Parent account (instead of the levels)', 'demo.x.dispInv': 'Display invert: show expenses as positive',
    'demo.x.varInv': 'Variance invert (mostly off, the sign already rates)', 'demo.x.factGl': 'Postings per month, account, entity and scenario',
    'demo.x.scenario': 'Scenario of the row: AC, PL or FC', 'demo.x.isActual': '1 = month with actuals (reporting month and before)',
    'demo.x.period': 'Period as text, e.g. 2026-08', 'demo.x.companies': 'Legal entities and segments',
    'demo.x.articles': 'Articles with group and ABC/XYZ class', 'demo.x.warehouses': 'Warehouses and sites',
    'demo.x.movements': 'Movement types for stock and flow', 'demo.x.rowTypeSf': 'Token for ChartKitchen stock and flow: stock, inflow, outflow',
    'demo.x.factStock': 'Stock and movements per month, article, warehouse and scenario', 'demo.x.abc': 'A, B or C by value share',
    'demo.x.xyz': 'X, Y or Z by variability of consumption',
    'demo.x.balance': 'Balance sheet accounts: assets and equity and liabilities, row type with token stock (stand at the reporting date)',
    'demo.x.cashflow': 'Cash flow items: operating, investing, financing, opening and closing balance (tokens opening and stock)',
    'demo.x.factBal': 'Balances per month end', 'demo.x.factCf': 'Cash flows per month', 'demo.x.banks': 'Bank accounts',
    'demo.x.rowTypeBs': 'Row type with token: Account stock, Account opening, Formula stock',
    'demo.mn.guvAc': 'P&L AC', 'demo.mn.guvPy': 'P&L PY', 'demo.mn.guvPl': 'P&L PL', 'demo.mn.guvFc': 'P&L FC',
    'demo.mn.guvFcFy': 'P&L FC FY', 'demo.mn.guvPlFy': 'P&L PL FY', 'demo.mn.guvPyYtd': 'P&L PY to date', 'demo.mn.guvPlYtd': 'P&L PL to date',
    'demo.mn.salesAc': 'Net sales AC', 'demo.mn.salesPl': 'Net sales PL', 'demo.mn.salesPy': 'Net sales PY', 'demo.mn.salesFc': 'Net sales FC',
    'demo.mn.gpAc': 'Gross profit AC', 'demo.mn.gpPl': 'Gross profit PL', 'demo.mn.persAc': 'Personnel expenses AC', 'demo.mn.persPl': 'Personnel expenses PL',
    'demo.mn.ebitdaAc': 'EBITDA AC', 'demo.mn.ebitAc': 'EBIT AC', 'demo.mn.ebitPl': 'EBIT PL', 'demo.mn.ebitPy': 'EBIT PY', 'demo.mn.ebitFc': 'EBIT FC',
    'demo.mn.ebitMarginAc': 'EBIT margin % AC', 'demo.mn.ebitMarginPl': 'EBIT margin % PL', 'demo.mn.matRatioAc': 'Material ratio % AC',
    'demo.mn.stockAc': 'Stock value AC', 'demo.mn.stockPl': 'Stock value PL', 'demo.mn.stockPy': 'Stock value PY', 'demo.mn.stockFc': 'Stock value FC',
    'demo.mn.moveAc': 'Stock movement AC', 'demo.mn.movePl': 'Stock movement PL', 'demo.mn.inAc': 'Goods receipt AC', 'demo.mn.outAc': 'Goods issue AC',
    'demo.mn.qtyStockAc': 'Stock quantity AC', 'demo.mn.coverAc': 'Days of cover AC', 'demo.mn.coverPl': 'Days of cover PL',
    'demo.mn.turnAc': 'Inventory turnover AC', 'demo.mn.turnPy': 'Inventory turnover PY', 'demo.mn.serviceAc': 'Service level % AC', 'demo.mn.servicePl': 'Service level % PL',
    'demo.mn.shortAc': 'Shortages AC', 'demo.mn.overAc': 'Excess stock AC', 'demo.mn.slowAc': 'Stock without movement AC', 'demo.mn.invDiffAc': 'Inventory difference AC',
    'demo.mn.balAc': 'Balance sheet AC', 'demo.mn.balPy': 'Balance sheet PY', 'demo.mn.balPl': 'Balance sheet PL',
    'demo.mn.cfAc': 'Cash flow AC', 'demo.mn.cfPy': 'Cash flow PY', 'demo.mn.cfPl': 'Cash flow PL',
    'demo.mn.liqAc': 'Liquidity AC', 'demo.mn.liqPl': 'Liquidity PL', 'demo.mn.liqPy': 'Liquidity PY', 'demo.mn.liqFc': 'Liquidity FC',
    'demo.mn.fcfAc': 'Free cash flow AC', 'demo.mn.fcfPl': 'Free cash flow PL', 'demo.mn.fcfPy': 'Free cash flow PY',
    'demo.mn.eqRatioAc': 'Equity ratio % AC', 'demo.mn.eqRatioPy': 'Equity ratio % PY', 'demo.mn.nwcAc': 'Net working capital AC', 'demo.mn.nwcPl': 'Net working capital PL',
    'demo.mn.dsoAc': 'DSO days AC', 'demo.mn.dpoAc': 'DPO days AC', 'demo.mn.netDebtAc': 'Net debt AC',
  };
  Object.assign(I.dict.de, DE);
  if (I.dict.en) Object.assign(I.dict.en, EN);

  // ------------------------------------------------------------------ Bausteine
  const col = (name, type, desc, hidden) => ({ name, kind: 'column', type, desc: desc || '', hidden: !!hidden, format: '' });
  const mea = (name, format, expr, desc) => ({ name, kind: 'measure', type: 'measure', desc: desc || '', hidden: false, format: format || '#,##0', expr: expr || '' });
  const ref = s => '[' + s + ']';
  // Kalender wie in catalog.js (gleiche Spaltennamen, damit Vorlagen mit DimDate.Month greifen), dazu Ist-Kennzeichen und Periode
  function dimDate(L) {
    return { name: 'DimDate', desc: L('demo.date'), columns: [col('Date', 'dateTime'), col('Year', 'int64'), col('Quarter', 'string'),
      col('Month', 'string', L('demo.month')), col('MonthKey', 'int64'), col('Period', 'string', L('demo.x.period')),
      col('IsForecast', 'int64', L('demo.isForecast')), col('IsActual', 'int64', L('demo.x.isActual'))], measures: [] };
  }
  // Szenario-Satz einer Faktentabelle: AC und PL aus der Spalte Scenario, PY per Zeitintelligenz, FC = Ist bis zum Berichtsmonat, danach Forecast
  function scenarioSet(N, fact, amount, k) {
    const base = `SUM(${fact}[${amount}])`;
    return [
      mea(N(k + 'Ac'), '#,##0', `CALCULATE(${base}, ${fact}[Scenario] = "AC")`),
      mea(N(k + 'Pl'), '#,##0', `CALCULATE(${base}, ${fact}[Scenario] = "PL")`),
      mea(N(k + 'Py'), '#,##0', `CALCULATE(${ref(N(k + 'Ac'))}, SAMEPERIODLASTYEAR(DimDate[Date]))`),
      mea(N(k + 'Fc'), '#,##0', `VAR ist = ${ref(N(k + 'Ac'))}\nRETURN IF(NOT ISBLANK(ist), ist, CALCULATE(${base}, ${fact}[Scenario] = "FC"))`),
    ];
  }

  // ------------------------------------------------------------------ GuV-Dashboard
  function guv(L) {
    const N = k => L('demo.mn.' + k);
    const acct = k => `CALCULATE(${ref(N('guvAc'))}, DimAccount[L2] = "${k}")`;
    return { source: L('demo.sourceOf', { m: L('demo.models.guv') }), tables: [
      dimDate(L),
      { name: 'DimAccount', desc: L('demo.x.accountsGuv'), columns: [col('L1', 'string'), col('L2', 'string'), col('L3', 'string'),
        col('Account', 'string', L('demo.accountItem')), col('AccountID', 'int64'), col('ParentID', 'int64', L('demo.x.parent')),
        col('SortKey', 'int64'), col('RowType', 'string', L('demo.rowType')), col('Formula', 'string', L('demo.x.formula')),
        col('Sign', 'int64', L('demo.sign')), col('DisplayInvert', 'int64', L('demo.x.dispInv')), col('VarianceInvert', 'int64', L('demo.x.varInv'))], measures: [] },
      { name: 'DimCompany', desc: L('demo.x.companies'), columns: [col('Company', 'string'), col('Country', 'string'), col('Segment', 'string'), col('Currency', 'string')], measures: [] },
      { name: 'DimCostCenter', desc: L('demo.costCenters'), columns: [col('CostCenter', 'string'), col('Area', 'string')], measures: [] },
      { name: 'FactGL', desc: L('demo.x.factGl'), columns: [col('Date', 'dateTime', '', true), col('AccountID', 'int64', '', true), col('CompanyID', 'int64', '', true),
        col('CostCenterID', 'int64', '', true), col('Scenario', 'string', L('demo.x.scenario'), true), col('Amount', 'double', '', true)], measures: [] },
      { name: '_Measures', desc: L('demo.measures'), columns: [], measures: [].concat(
        // Betrag mal Vorzeichen: Ertrag positiv, Aufwand negativ; Summen und Formeln rechnet das P&L Statement aus den Kontozeilen
        [mea(N('guvAc'), '#,##0', 'CALCULATE(SUMX(FactGL, FactGL[Amount] * RELATED(DimAccount[Sign])), FactGL[Scenario] = "AC")'),
          mea(N('guvPl'), '#,##0', 'CALCULATE(SUMX(FactGL, FactGL[Amount] * RELATED(DimAccount[Sign])), FactGL[Scenario] = "PL")'),
          mea(N('guvPy'), '#,##0', `CALCULATE(${ref(N('guvAc'))}, SAMEPERIODLASTYEAR(DimDate[Date]))`),
          mea(N('guvFc'), '#,##0', `VAR ist = ${ref(N('guvAc'))}\nRETURN IF(NOT ISBLANK(ist), ist, CALCULATE(SUMX(FactGL, FactGL[Amount] * RELATED(DimAccount[Sign])), FactGL[Scenario] = "FC"))`),
          mea(N('guvFcFy'), '#,##0', `CALCULATE(${ref(N('guvFc'))}, REMOVEFILTERS(DimDate[Month], DimDate[MonthKey], DimDate[Period]))`),
          mea(N('guvPlFy'), '#,##0', `CALCULATE(${ref(N('guvPl'))}, REMOVEFILTERS(DimDate[Month], DimDate[MonthKey], DimDate[Period]))`),
          mea(N('guvPyYtd'), '#,##0', `CALCULATE(${ref(N('guvPy'))}, DimDate[IsActual] = 1)`),
          mea(N('guvPlYtd'), '#,##0', `CALCULATE(${ref(N('guvPl'))}, DimDate[IsActual] = 1)`)],
        [mea(N('salesAc'), '#,##0', acct('Umsatzerlöse')), mea(N('salesPl'), '#,##0', `CALCULATE(${ref(N('guvPl'))}, DimAccount[L2] = "Umsatzerlöse")`),
          mea(N('salesPy'), '#,##0', `CALCULATE(${ref(N('salesAc'))}, SAMEPERIODLASTYEAR(DimDate[Date]))`),
          mea(N('salesFc'), '#,##0', `CALCULATE(${ref(N('guvFc'))}, DimAccount[L2] = "Umsatzerlöse")`),
          mea(N('gpAc'), '#,##0', `CALCULATE(${ref(N('guvAc'))}, DimAccount[L2] IN { "Umsatzerlöse", "Materialaufwand" })`),
          mea(N('gpPl'), '#,##0', `CALCULATE(${ref(N('guvPl'))}, DimAccount[L2] IN { "Umsatzerlöse", "Materialaufwand" })`),
          mea(N('persAc'), '#,##0', '-' + acct('Personalaufwand')), mea(N('persPl'), '#,##0', `-CALCULATE(${ref(N('guvPl'))}, DimAccount[L2] = "Personalaufwand")`),
          mea(N('ebitdaAc'), '#,##0', `CALCULATE(${ref(N('guvAc'))}, DimAccount[L1] = "Betriebsergebnis", DimAccount[L2] <> "Abschreibungen")`),
          mea(N('ebitAc'), '#,##0', `CALCULATE(${ref(N('guvAc'))}, DimAccount[L1] = "Betriebsergebnis")`),
          mea(N('ebitPl'), '#,##0', `CALCULATE(${ref(N('guvPl'))}, DimAccount[L1] = "Betriebsergebnis")`),
          mea(N('ebitPy'), '#,##0', `CALCULATE(${ref(N('ebitAc'))}, SAMEPERIODLASTYEAR(DimDate[Date]))`),
          mea(N('ebitFc'), '#,##0', `CALCULATE(${ref(N('guvFc'))}, DimAccount[L1] = "Betriebsergebnis")`),
          mea(N('ebitMarginAc'), '0.0%', `DIVIDE(${ref(N('ebitAc'))}, ${ref(N('salesAc'))})`),
          mea(N('ebitMarginPl'), '0.0%', `DIVIDE(${ref(N('ebitPl'))}, ${ref(N('salesPl'))})`),
          mea(N('matRatioAc'), '0.0%', `DIVIDE(-${acct('Materialaufwand')}, ${ref(N('salesAc'))})`)]) },
    ] };
  }

  // ------------------------------------------------------------------ Lager und Bestände
  function stock(L) {
    const N = k => L('demo.mn.' + k);
    return { source: L('demo.sourceOf', { m: L('demo.models.stock') }), tables: [
      dimDate(L),
      { name: 'DimArticle', desc: L('demo.x.articles'), columns: [col('Article', 'string'), col('ArticleGroup', 'string'), col('ABCClass', 'string', L('demo.x.abc')),
        col('XYZClass', 'string', L('demo.x.xyz')), col('Supplier', 'string'), col('Unit', 'string')], measures: [] },
      { name: 'DimWarehouse', desc: L('demo.x.warehouses'), columns: [col('Warehouse', 'string'), col('Site', 'string'), col('Region', 'string'), col('WarehouseType', 'string')], measures: [] },
      { name: 'DimMovement', desc: L('demo.x.movements'), columns: [col('MovementType', 'string'), col('RowType', 'string', L('demo.x.rowTypeSf')), col('SortKey', 'int64')], measures: [] },
      { name: 'FactStock', desc: L('demo.x.factStock'), columns: [col('Date', 'dateTime', '', true), col('ArticleID', 'int64', '', true), col('WarehouseID', 'int64', '', true),
        col('MovementID', 'int64', '', true), col('Scenario', 'string', L('demo.x.scenario'), true), col('Quantity', 'double', '', true), col('Value', 'double', '', true)], measures: [] },
      { name: '_Measures', desc: L('demo.measures'), columns: [], measures: [].concat(
        // Lagerwert = Stand am Monatsende (letzter Tag mit Bestand), nicht die Summe über die Monate
        [mea(N('stockAc'), '#,##0', 'CALCULATE(SUM(FactStock[Value]), FactStock[Scenario] = "AC", DimMovement[RowType] = "stock", LASTDATE(DimDate[Date]))'),
          mea(N('stockPl'), '#,##0', 'CALCULATE(SUM(FactStock[Value]), FactStock[Scenario] = "PL", DimMovement[RowType] = "stock", LASTDATE(DimDate[Date]))'),
          mea(N('stockPy'), '#,##0', `CALCULATE(${ref(N('stockAc'))}, SAMEPERIODLASTYEAR(DimDate[Date]))`),
          mea(N('stockFc'), '#,##0', `VAR ist = ${ref(N('stockAc'))}\nRETURN IF(NOT ISBLANK(ist), ist, CALCULATE(SUM(FactStock[Value]), FactStock[Scenario] = "FC", DimMovement[RowType] = "stock", LASTDATE(DimDate[Date])))`),
          // Bestand und Fluss (ChartKitchen C20): eine Kennzahl, die Bewegungsart sagt über RowType, was Bestand, Zugang und Abgang ist
          mea(N('moveAc'), '#,##0', 'CALCULATE(SUM(FactStock[Value]), FactStock[Scenario] = "AC")'),
          mea(N('movePl'), '#,##0', 'CALCULATE(SUM(FactStock[Value]), FactStock[Scenario] = "PL")'),
          mea(N('inAc'), '#,##0', `CALCULATE(${ref(N('moveAc'))}, DimMovement[RowType] = "inflow")`),
          mea(N('outAc'), '#,##0', `-CALCULATE(${ref(N('moveAc'))}, DimMovement[RowType] = "outflow")`),
          mea(N('qtyStockAc'), '#,##0', 'CALCULATE(SUM(FactStock[Quantity]), FactStock[Scenario] = "AC", DimMovement[RowType] = "stock", LASTDATE(DimDate[Date]))'),
          mea(N('coverAc'), '#,##0.0', `DIVIDE(${ref(N('stockAc'))}, ${ref(N('outAc'))}) * 30`),
          mea(N('coverPl'), '#,##0.0', `DIVIDE(${ref(N('stockPl'))}, -CALCULATE(${ref(N('movePl'))}, DimMovement[RowType] = "outflow")) * 30`),
          mea(N('turnAc'), '#,##0.0', `DIVIDE(CALCULATE(${ref(N('outAc'))}, DATESINPERIOD(DimDate[Date], MAX(DimDate[Date]), -12, MONTH)), ${ref(N('stockAc'))})`),
          mea(N('turnPy'), '#,##0.0', `CALCULATE(${ref(N('turnAc'))}, SAMEPERIODLASTYEAR(DimDate[Date]))`),
          mea(N('serviceAc'), '0.0%', `1 - DIVIDE(${ref(N('shortAc'))}, CALCULATE(SUM(FactStock[Quantity]), FactStock[Scenario] = "AC", DimMovement[RowType] = "outflow") * -1)`),
          mea(N('servicePl'), '0.0%', '0.97'),
          mea(N('shortAc'), '#,##0', 'CALCULATE(SUM(FactStock[Quantity]), FactStock[Scenario] = "AC", DimMovement[MovementType] = "Fehlmenge")'),
          mea(N('overAc'), '#,##0', `SUMX(VALUES(DimArticle[Article]), MAX(0, ${ref(N('stockAc'))} - ${ref(N('stockPl'))}))`),
          mea(N('slowAc'), '#,##0', `CALCULATE(${ref(N('stockAc'))}, FILTER(VALUES(DimArticle[Article]), CALCULATE(${ref(N('outAc'))}, DATESINPERIOD(DimDate[Date], MAX(DimDate[Date]), -6, MONTH)) = 0))`),
          mea(N('invDiffAc'), '#,##0', 'CALCULATE(SUM(FactStock[Value]), FactStock[Scenario] = "AC", DimMovement[MovementType] = "Inventurdifferenz")')]) },
    ] };
  }

  // ------------------------------------------------------------------ Liquidität und Bilanz
  function cash(L) {
    const N = k => L('demo.mn.' + k);
    return { source: L('demo.sourceOf', { m: L('demo.models.cash') }), tables: [
      dimDate(L),
      { name: 'DimBalanceAccount', desc: L('demo.x.balance'), columns: [col('L1', 'string'), col('L2', 'string'), col('L3', 'string'), col('Account', 'string', L('demo.accountItem')),
        col('AccountID', 'int64'), col('SortKey', 'int64'), col('RowType', 'string', L('demo.x.rowTypeBs')), col('Formula', 'string', L('demo.x.formula')), col('Sign', 'int64', L('demo.sign'))], measures: [] },
      { name: 'DimCashflowAccount', desc: L('demo.x.cashflow'), columns: [col('L1', 'string'), col('L2', 'string'), col('Account', 'string', L('demo.accountItem')),
        col('AccountID', 'int64'), col('SortKey', 'int64'), col('RowType', 'string', L('demo.x.rowTypeBs')), col('Formula', 'string', L('demo.x.formula')), col('Sign', 'int64', L('demo.sign'))], measures: [] },
      { name: 'DimCompany', desc: L('demo.x.companies'), columns: [col('Company', 'string'), col('Country', 'string'), col('Segment', 'string'), col('Currency', 'string')], measures: [] },
      { name: 'DimBank', desc: L('demo.x.banks'), columns: [col('BankAccount', 'string'), col('Bank', 'string'), col('AccountType', 'string')], measures: [] },
      { name: 'FactBalance', desc: L('demo.x.factBal'), columns: [col('Date', 'dateTime', '', true), col('AccountID', 'int64', '', true), col('CompanyID', 'int64', '', true),
        col('Scenario', 'string', L('demo.x.scenario'), true), col('Amount', 'double', '', true)], measures: [] },
      { name: 'FactCashflow', desc: L('demo.x.factCf'), columns: [col('Date', 'dateTime', '', true), col('AccountID', 'int64', '', true), col('CompanyID', 'int64', '', true),
        col('BankID', 'int64', '', true), col('Scenario', 'string', L('demo.x.scenario'), true), col('Amount', 'double', '', true)], measures: [] },
      { name: '_Measures', desc: L('demo.measures'), columns: [], measures: [].concat(
        // Bilanz: Monatswerte je Stand; den Stand am Stichtag wählt das P&L Statement über die Periode (Token stock)
        [mea(N('balAc'), '#,##0', 'CALCULATE(SUMX(FactBalance, FactBalance[Amount] * RELATED(DimBalanceAccount[Sign])), FactBalance[Scenario] = "AC")'),
          mea(N('balPl'), '#,##0', 'CALCULATE(SUMX(FactBalance, FactBalance[Amount] * RELATED(DimBalanceAccount[Sign])), FactBalance[Scenario] = "PL")'),
          mea(N('balPy'), '#,##0', `CALCULATE(${ref(N('balAc'))}, SAMEPERIODLASTYEAR(DimDate[Date]))`),
          mea(N('cfAc'), '#,##0', 'CALCULATE(SUM(FactCashflow[Amount]), FactCashflow[Scenario] = "AC")'),
          mea(N('cfPl'), '#,##0', 'CALCULATE(SUM(FactCashflow[Amount]), FactCashflow[Scenario] = "PL")'),
          mea(N('cfPy'), '#,##0', `CALCULATE(${ref(N('cfAc'))}, SAMEPERIODLASTYEAR(DimDate[Date]))`)],
        // Liquidität = Kasse und Bank am Monatsende (Bilanzstand), als Bestand für ChartKitchen C20 und die Karten
        scenarioSet(N, 'FactBalance', 'Amount', 'liq').map(m => Object.assign(m, { expr: m.expr.replace(/SUM\(FactBalance\[Amount\]\)/g, 'CALCULATE(SUM(FactBalance[Amount]), DimBalanceAccount[L3] = "Kasse und Bank", LASTDATE(DimDate[Date]))') })),
        [mea(N('fcfAc'), '#,##0', `CALCULATE(${ref(N('cfAc'))}, DimCashflowAccount[L1] IN { "Operativ", "Investiv" })`),
          mea(N('fcfPl'), '#,##0', `CALCULATE(${ref(N('cfPl'))}, DimCashflowAccount[L1] IN { "Operativ", "Investiv" })`),
          mea(N('fcfPy'), '#,##0', `CALCULATE(${ref(N('fcfAc'))}, SAMEPERIODLASTYEAR(DimDate[Date]))`),
          mea(N('eqRatioAc'), '0.0%', `DIVIDE(CALCULATE(${ref(N('balAc'))}, DimBalanceAccount[L2] = "Eigenkapital", LASTDATE(DimDate[Date])), CALCULATE(${ref(N('balAc'))}, DimBalanceAccount[L1] = "Passiva", LASTDATE(DimDate[Date])))`),
          mea(N('eqRatioPy'), '0.0%', `CALCULATE(${ref(N('eqRatioAc'))}, SAMEPERIODLASTYEAR(DimDate[Date]))`),
          mea(N('nwcAc'), '#,##0', `CALCULATE(${ref(N('balAc'))}, DimBalanceAccount[L3] IN { "Vorräte", "Forderungen LuL", "Verbindlichkeiten LuL" }, LASTDATE(DimDate[Date]))`),
          mea(N('nwcPl'), '#,##0', `CALCULATE(${ref(N('balPl'))}, DimBalanceAccount[L3] IN { "Vorräte", "Forderungen LuL", "Verbindlichkeiten LuL" }, LASTDATE(DimDate[Date]))`),
          // DSO und DPO gegen die Zahlungsströme der letzten zwölf Monate (das Modell hat keine GuV)
          mea(N('dsoAc'), '#,##0.0', `DIVIDE(CALCULATE(${ref(N('balAc'))}, DimBalanceAccount[L3] = "Forderungen LuL", LASTDATE(DimDate[Date])), CALCULATE(${ref(N('cfAc'))}, DimCashflowAccount[L2] = "Einzahlungen von Kunden", DATESINPERIOD(DimDate[Date], MAX(DimDate[Date]), -12, MONTH))) * 365`),
          mea(N('dpoAc'), '#,##0.0', `DIVIDE(-CALCULATE(${ref(N('balAc'))}, DimBalanceAccount[L3] = "Verbindlichkeiten LuL", LASTDATE(DimDate[Date])), -CALCULATE(${ref(N('cfAc'))}, DimCashflowAccount[L2] = "Auszahlungen an Lieferanten", DATESINPERIOD(DimDate[Date], MAX(DimDate[Date]), -12, MONTH))) * 365`),
          mea(N('netDebtAc'), '#,##0', `CALCULATE(-${ref(N('balAc'))}, DimBalanceAccount[L3] IN { "Bankverbindlichkeiten", "Kasse und Bank" }, LASTDATE(DimDate[Date]))`)]) },
    ] };
  }

  const BUILD = { guv, stock, cash };
  Object.keys(BUILD).forEach(id => {
    if (CAT.demoIds.includes(id)) return;
    const m = { id, build: lang => BUILD[id]((key, vars) => (lang ? I.tl(lang, key, vars) : I.t(key, vars)), lang) };
    Object.defineProperty(m, 'label', { get: () => I.t('demo.models.' + id), enumerable: true, configurable: true });
    CAT.demoModels.push(m); CAT.demoIds.push(id);
  });
  // Für Tests und templates-visuals.js: Modell direkt bauen
  window.MK_DEMO_EXTRA = { ids: Object.keys(BUILD), build: (id, lang) => { const m = CAT.demoModels.find(x => x.id === id); return m ? m.build(lang) : null; } };
})();
