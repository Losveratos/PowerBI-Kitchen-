/* =====================================================================
   ChartKitchen für Deneb · Kern
   ---------------------------------------------------------------------
   Eine Quelle, vier Ausgaben: Deneb-Template, Vega-Lite, Vega, HTML.

   Prinzip: Jede Position wird aus der ECHTEN Kachelgröße (Signale width und
   height) in Pixeln gerechnet, wie in einem Custom Visual. Es gibt keine
   Vega-Achsen und kein vconcat/hconcat. Deshalb füllt jeder Typ jede Kachel,
   und keine Ebene kann anders sortiert sein als eine andere.

   Läuft im Browser (window.CKD) und in Node (require). Keine Abhängigkeiten.
   ===================================================================== */
(function(root){
'use strict';

/* Farben wie im Visual ChartKitchen byDatenWG (Standardwerte dort) */
const FARBEN = {
  ist:'#404040', vorjahr:'#B3B3B3', gut:'#1E8F9E', schlecht:'#D64541', neutral:'#2F75B5',
  text:'#262626', leise:'#6B6B6B', linie:'#8C8C8C', grund:'#FFFFFF',
};
const PALETTEN = {
  standard:{gut:'#1E8F9E', schlecht:'#D64541'},
  klassisch:{gut:'#5E8C00', schlecht:'#E02200'},
  barrierearm:{gut:'#2C7BB6', schlecht:'#E66101'},
};
const TEXTE = {
  de:{ rest:'Übrige', na:'n.a.', leer:'Keine Daten für diese Auswahl', summe:'Summe', und:'und', zoom:'Skala ×',
       klein:'Kachel zu klein', mittel:'Ø', kum:'kumuliert', gleit:'12 M gleitend', monat:'Monat', monate:'Jan,Feb,Mrz,Apr,Mai,Jun,Jul,Aug,Sep,Okt,Nov,Dez', jeZeile:'Skala je Zeile' },
  en:{ rest:'Others', na:'n/a', leer:'No data for this selection', summe:'Total', und:'and', zoom:'Scale ×',
       klein:'Tile too small', mittel:'⌀', kum:'cumulative', gleit:'12M rolling', monat:'Month', monate:'Jan,Feb,Mar,Apr,May,Jun,Jul,Aug,Sep,Oct,Nov,Dec', jeZeile:'own scale per row' },
};
/* Feldnamen, Feldbeschreibungen, Quickinfo-Titel und Beispielwerte auf Englisch. test/pruefen.js meldet Lücken. */
const WORTE={
  'Periode':'Period','Kategorie':'Category','Gruppe':'Group','Serie':'Series','Untergrenze':'Lower bound','Obergrenze':'Upper bound','Kennzahl':'KPI','X-Wert':'X value','Y-Wert':'Y value','Größe':'Size','Datensatz':'Record','Wert':'Value','Phase':'Phase','Vorgang':'Task','Beginn':'Start','Ende':'End','Fortschritt':'Progress','Links':'Left','Rechts':'Right',
  'Veränderung/Bestand':'Movement/balance','Stand':'Balance','Summe':'Total','Anteil':'Share','Fertig':'Done','Knoten':'Node','Median':'Median','Unteres Quartil':'Lower quartile','Oberes Quartil':'Upper quartile','Anzahl':'Count',
  'Zeitachse, z. B. Monat. Sortierung kommt aus dem Visual.':'Time axis, e.g. month. The sort order comes from the visual.','Ist. In Forecast-Perioden leer.':'Actual. Empty in forecast periods.','Forecast. Wird gezeigt, wo AC leer ist. Kein Forecast? AC noch einmal zuordnen.':'Forecast. Shown where AC is empty. No forecast? Assign AC again.',
  'Vorjahr als Referenz.':'Previous year as reference.','Plan als Referenz.':'Plan as reference.','Budget als Referenz.':'Budget as reference.','Forecast als Referenz.':'Forecast as reference.',
  'Zeile, z. B. Produktgruppe. Beginnt der Name mit „=“, gilt die Zeile als Summe.':'Row, e.g. product group. A name starting with “=” marks a total row.','Übergeordnete Ebene, z. B. Region.':'Parent level, e.g. region.','Ist.':'Actual.',
  'Schritt oder Monat. „=“ am Anfang macht daraus einen Bestand, ohne Wert wird er gerechnet. Power BI liefert Zeilen ohne jeden Wert nur mit „Elemente ohne Daten anzeigen“.':'Step or month. A leading “=” turns it into a balance, calculated if empty. Power BI only delivers rows without any value with “Show items with no data”.','Unteres Ende der Spanne.':'Lower end of the range.','Oberes Ende der Spanne.':'Upper end of the range.',
  'Kategorie, z. B. Monat oder Quartal.':'Category, e.g. month or quarter.','Zweite Dimension, z. B. Produktgruppe.':'Second dimension, e.g. product group.','Name samt Einheit, z. B. „Lieferzeit in Tagen“.':'Name with unit, e.g. “Delivery time in days”.',
  'Kennzahl waagrecht.':'Measure on the horizontal axis.','Kennzahl senkrecht.':'Measure on the vertical axis.','Fläche der Blase.':'Area of the bubble.','Schlüssel je Einzelwert, damit Power BI nicht zusammenfasst.':'Key per record so that Power BI does not aggregate.','Einzelwert, z. B. Lieferzeit.':'Single value, e.g. delivery time.',
  'Phase oder Teilprojekt.':'Phase or workstream.','Name des Vorgangs. Beginn = Ende macht einen Meilenstein.':'Name of the task. Start = end makes a milestone.','Startdatum.':'Start date.','Enddatum.':'End date.','0 bis 1 oder 0 bis 100.':'0 to 1 or 0 to 100.','Kennzahl links, z. B. Umsatz Inland.':'Measure on the left, e.g. domestic sales.','Kennzahl rechts, z. B. Umsatz Ausland.':'Measure on the right, e.g. sales abroad.',
  'Mrz':'Mar','Mai':'May','Okt':'Oct','Dez':'Dec','Bestand':'Opening',
  'Messer & Bretter':'Knives & boards','Töpfe':'Pots','Pfannen':'Pans','Kleingeräte':'Small appliances','Backformen':'Baking tins','Textilien':'Textiles','Bücher':'Books','Kurse':'Courses',
  'Umsatz':'Net sales','Materialaufwand':'Cost of materials','Rohertrag':'Gross profit','Personal':'Personnel','Marketing':'Marketing','Miete & Logistik':'Rent & logistics','Sonstiges':'Other','Abschreibungen':'Depreciation',
  'Umsatz in Mio. EUR':'Net sales in EUR m','EBIT in Mio. EUR':'EBIT in EUR m','Marge in Prozent':'Margin in percent','Neukunden':'New customers','Reklamationen':'Complaints','Lieferzeit in Tagen':'Delivery time in days','Bestellungen':'Orders',
  'Köln':'Cologne','München':'Munich','Vorbereitung':'Preparation','Umsetzung':'Build','Einführung':'Rollout','Auftrag klären':'Clarify scope','Daten sichten':'Review data','Freigabe Konzept':'Concept approval','Modell bauen':'Build model','Berichte bauen':'Build reports','Schnittstelle ERP':'ERP interface','Schulung':'Training','Pilotbetrieb':'Pilot',
};
/* Übersetzt ein Wort; ein „=“ am Anfang (Summenzeile) bleibt stehen */
const wort=(s,sprache)=>{ if(sprache!=='en'||typeof s!=='string') return s; const g=s[0]==='=', x=g?s.slice(1):s; return (g?'=':'')+(WORTE[x]||x); };
const TYPEN = {};
const REIHE = [];
function typ(id, def){ def.id=id; TYPEN[id]=def; if(!REIHE.includes(id)) REIHE.push(id); }

/* Ausdruck-Literale sicher schreiben */
const lit = s => JSON.stringify(String(s));
/* Schraffierte Pinköpfe und Linienpunkte für Forecast; hohl bleibt dem Plan vorbehalten */
const FCQ='M-1,-1H1V1H-1ZM-1,0L0,-1M-1,1L1,-1M0,1L1,0', FCK='M-1,0A1,1,0,1,1,1,0A1,1,0,1,1,-1,0ZM-0.71,0.71L0.71,-0.71M-0.22,0.97L0.97,-0.22M-0.97,0.22L0.22,-0.97';
const V = e => ({value:{expr:String(e)}});
const isExpr = v => v && typeof v==='object' && 'e' in v;
const wert = v => isExpr(v) ? {value:{expr:v.e}} : {value:v};
const E = e => ({e:String(e)});
const ACHSBREITE='max(ckF, min(datum._ks === 1 ? max(datum._sl-ckF*0.3, datum._kb) : datum._kb*1.08, 2*min(datum._kx, width-datum._kx)))';

/* ---------------------------------------------------------------------
   Kontext: sammelt Parameter, Transformationen und Ebenen eines Typs
   --------------------------------------------------------------------- */
class Kontext{
  constructor(def, opt){
    this.def=def; this.o=opt; this.params=[]; this.tf=[]; this.ebenen=[]; this.t=TEXTE[opt.sprache]||TEXTE.de;
    this.farben=Object.assign({}, FARBEN, PALETTEN[opt.palette]||PALETTEN.standard);
    this.ref=opt.referenz; this.ref2=opt.referenz2;
    this.tipFelder=[];
  }
  /* -- Parameter: oben im Spec, mit sprechenden Namen, vom Nutzer änderbar -- */
  param(name, value, extra){ this.params.push(Object.assign({name}, isExpr(value)?{expr:value.e}:{value}, extra||{})); return name; }
  /* -- Transformationen -- */
  calc(as, expr){ this.tf.push({calculate:String(expr), as}); return this; }
  filter(expr){ this.tf.push({filter:String(expr)}); return this; }
  agg(liste, groupby){ const t={joinaggregate:liste.map(([op,field,as])=> field?{op,field,as}:{op,as})}; if(groupby) t.groupby=groupby; this.tf.push(t);
    /* Ohne einen einzigen gültigen Wert liefert Vega undefined, daraus würde NaN im Bild */
    liste.forEach(([op,,as])=>{ if(['max','min','sum','mean','median'].includes(op)) this.calc(as, `isValid(datum.${as}) ? datum.${as} : 0`); }); return this; }
  /* Vega bemerkt geänderte Gruppen in einem Fenster nicht, geänderte Sortierfelder schon. Deshalb stehen die
     Gruppenfelder auch vorn in der Sortierung; innerhalb einer Gruppe sind sie konstant. */
  fenster(liste, opt){ if(opt&&opt.groupby) opt=Object.assign({},opt,{sort:opt.groupby.map(field=>({field})).concat(opt.sort||[])}); this.tf.push(Object.assign({window:liste.map(([op,field,as,param])=>{const w={op,as}; if(field) w.field=field; if(param!==undefined) w.param=param; return w;})}, opt||{})); return this; }
  roh(t){ this.tf.push(t); return this; }
  /* Quellfeld lesen. NUR hier tauchen die Feldnamen des Modells auf. */
  feld(rolle){ return 'datum['+lit(this.o.felder[rolle])+']'; }
  /* Datumsspalten: Jahr, Monat oder Tag, je nachdem, worin sich die Werte unterscheiden. Monatsnamen kommen aus TEXTE,
     weil Vega sie sonst in der Sprache des Hosts schreibt. */
  /* toString('') ergibt in Vega null, length(null) bricht das Bild ab: leere Texte bleiben '' */
  text(as, rolle, roh){ const f=this.feld(rolle); if(roh) return this.calc(as, `isValid(${f}) && ${f} !== '' ? toString(${f}) : ''`);
    this.calc('_dan',`!isDate(${f}) ? null : date(${f}) !== 1 ? 0 : month(${f}) === 0 ? 2 : 1`).calc('_den',`!isDate(${f}) ? null : date(time(${f})+86400000) !== 1 ? 0 : month(${f}) === 11 ? 2 : 1`).calc('_dja',`isDate(${f}) ? year(${f}) : null`);
    this.agg([['min','_dan','_dan'],['min','_den','_den'],['min','_dja','_dj1'],['max','_dja','_dj2']]).calc('_dan','max(datum._dan, datum._den)');
    const mon=`split(${lit(this.t.monate)}, ',')[month(${f})]`, jj=`timeFormat(${f}, '%y')`, tag=this.o.sprache==='en'?`timeFormat(${f}, '%d ')+${mon}+(datum._dj1 < datum._dj2 ? ' '+${jj} : '')`:`timeFormat(${f}, '%d.%m.')+(datum._dj1 < datum._dj2 ? ${jj} : '')`;
    return this.calc(as, `!isValid(${f}) || ${f} === '' ? '' : !isDate(${f}) ? toString(${f}) : datum._dan === 2 && datum._dj1 < datum._dj2 ? toString(year(${f})) : datum._dan > 0 ? ${mon}+' '+${jj} : ${tag}`); }
  zahl(as, rolle){ const f=this.feld(rolle); return this.calc(as, `isValid(${f}) && ${f} !== '' && isFinite(toNumber(${f})) ? toNumber(${f}) : null`); }
  hat(rolle){ return !!this.o.felder[rolle]; }

  /* Beschriftung waagrechter Kategorien. Braucht _k,_i,_n,_sl,_x. Passt nicht jede, dann jede zweite, dritte …
     vom Ende her. Erste und letzte rücken in die Kachel, sehr lange Namen werden gekürzt. */
  achsmass(){
    return this.calc('_kl','length(datum._k)').agg([['max','_kl','_klm']])
      .calc('_kb','min(datum._klm*ckF*0.58, max(ckF*3, (width-2*ckP)*0.3))')
      .calc('_ks','max(1, ceil((datum._kb+ckF*0.5+max(0, (datum._kb-datum._sl)/2-ckP))/datum._sl))').calc('_kz','(datum._n-datum._i) % datum._ks === 0')
      .calc('_kw','min(length(datum._k)*ckF*0.58, datum._kb)').calc('_kx','clamp(datum._x, ckP+datum._kw/2, max(ckP+datum._kw/2, width-ckP*0.6-datum._kw/2))');
  }
  achstext(o){ return this.schrift(Object.assign({name:'perioden', wenn:'datum._kz', x:'datum._kx', y:'height-ckP-ckF*0.55', text:'datum._k', breite:ACHSBREITE, tip:false}, o||{})); }

  /* Zahlenformat: gemeinsamer Teiler und gemeinsame Nachkommastellen je Chart.
     Erwartet _amax (größter Betrag), _dmaxa (größter Betrag der Abweichung),
     _brch (1, wenn irgendein Wert Nachkommastellen hat). */
  zahlenformat(){
    this.calc('_div', `ckEinheit > 0 ? ckEinheit : datum._amax >= 1e10 ? 1e9 : datum._amax >= 1e7 ? 1e6 : datum._amax >= 1e4 ? 1e3 : 1`);
    this.calc('_suf', `!ckEinheitZeigen || datum._div === 1 ? '' : datum._div === 1e3 ? ${lit(this.o.sprache==='en'?'k':' T')} : datum._div === 1e6 ? ${lit(this.o.sprache==='en'?'M':' M')} : datum._div === 1e9 ? ${lit(this.o.sprache==='en'?'B':' Mrd')} : ' ×'+datum._div`);
    this.calc('_dez', `ckNachkomma >= 0 ? ckNachkomma : datum._div === 1 && !datum._brch ? 0 : datum._amax/datum._div < 0.1 ? 3 : datum._amax/datum._div < 1 ? 2 : datum._amax/datum._div < 100 ? 1 : 0`);
    this.calc('_ddez', `ckNachkomma >= 0 ? ckNachkomma : datum._dez > 0 ? datum._dez : datum._div === 1 && !datum._brch ? 0 : datum._dmaxa/datum._div < 10 ? 1 : 0`);
    return this;
  }
  /* Ausdruck: Wert bzw. Abweichung formatiert */
  fmt(x, muster){ const f=`format(${x}, ${muster})`; return this.o.sprache==='en' ? f : `join(split(join(split(join(split(${f}, ','), '~'), '.'), ','), '~'), '.')`; }
  fW(v){ return `(isValid(${v}) ? ${this.fmt(`(${v})/datum._div`, "',.'+datum._dez+'f'")}+datum._suf : '')`; }
  fD(v){ return `(isValid(${v}) ? (abs((${v})/datum._div) < 0.5*pow(10,-datum._ddez) ? '0' : ${this.fmt(`(${v})/datum._div`, "'+,.'+datum._ddez+'f'")}+datum._suf) : '')`; }
  fP(v, dez, zeichen){ const d=dez===undefined?`(abs(${v}) < 99.95 ? 1 : 0)`:`(${dez})`;
    return `(isValid(${v}) ? (abs(${v}) < 0.5*pow(10, -${d}) ? ${this.fmt('0',`'.'+${d}+'f'`)} : ${this.fmt(v,`'+,.'+${d}+'f'`)})${zeichen?"+'%'":''} : ${lit(this.t.na)})`; }
  /* Quickinfo: [Titel, Ausdruck] je Zeile, Zahlen ungekürzt */
  tipp(liste){ liste.forEach(([titel,ausdruck,art],i)=>{ const n='_tt'+i;
      this.calc(n, art==='text'?ausdruck:`isValid(${ausdruck}) ? ${this.fmt(ausdruck, art==='delta'?"'+,.2~f'":art==='prozent'?"'+,.1f'":"',.2~f'")}${art==='prozent'?"+' %'":''} : ''`);
      this.tipFelder.push({field:n, type:'nominal', title:wort(titel,this.o.sprache)}); }); return this; }

  /* -- Zeichen -- alle Koordinaten sind Ausdrücke in Pixeln -- */
  _basis(o, mark, enc){
    const l={};
    if(o.daten) l.data=o.daten;
    const tf=[]; if(o.vor) o.vor.forEach(t=>tf.push(t)); if(o.wenn) tf.push({filter:String(o.wenn)});
    if(tf.length) l.transform=tf;
    mark.clip=true; l.mark=mark;
    if(o.tip!==false && !o.daten && this.tipFelder.length){ enc.tooltip=this.tipFelder; }
    else if(mark.type!=='text' || o.tip===false) mark.tooltip=null;
    if(o.auswahl!==false && !o.daten && ['rect','point','line','text','rule'].includes(mark.type)){
      const op=o.deck===undefined?1:o.deck;
      enc.opacity={condition:{test:(o.aus||'datum._off')+' === 1', value:0.3}, value: isExpr(op)?{expr:op.e}:op};
    } else if(o.deck!==undefined) enc.opacity=wert(o.deck);
    l.encoding=enc;
    if(o.name){ let n=o.name, i=2; while(this.ebenen.some(e=>e.name===n)) n=o.name+'_'+(i++); l.name=n; }
    this.ebenen.push(l); return l;
  }
  flaeche(o){ /* Rechteck x..x2, y..y2 */
    const m={type:'rect'}; if(o.rund) m.cornerRadius=isExpr(o.rund)?{expr:o.rund.e}:o.rund;
    const enc={x:V(o.x), x2:V(o.x2), y:V(o.y), y2:V(o.y2), fill:wert(o.fuell===undefined?this.farben.ist:o.fuell)};
    if(o.strich){ enc.stroke=wert(o.strich); enc.strokeWidth=wert(o.dicke===undefined?1.2:o.dicke); }
    return this._basis(o, m, enc);
  }
  /* Unsichtbare Fläche über gerechneten Teilen (Summe, Gruppe, Übrige, Zeilenköpfe). Deneb sucht beim Klick erst die
     Zeilennummer __row__; ein gerechneter Teil trüge die einer beliebigen Quellzeile. Diese Fläche trägt keine. Mit o.rolle
     bleibt nur das Quellfeld stehen, dann wählt Deneb alle Zeilen mit diesem Wert. Ohne o.rolle hebt der Klick die Auswahl auf. */
  decke(o){
    const p=['x','x2','y','y2'], vor=(o.vor||[]).concat({filter:String(o.wenn)}, p.map(q=>({calculate:String(o[q]),as:'_c'+q}))), by=p.map(q=>'_c'+q).concat(o.tip===false?[]:this.tipFelder.map(t=>t.field));
    if(o.rolle){ vor.push({calculate:this.feld(o.rolle),as:'_croh'}); by.push('_croh'); }
    vor.push({aggregate:[{op:'count',as:'_cz'}],groupby:by}); if(o.rolle) vor.push({calculate:'datum._croh',as:this.o.felder[o.rolle]});
    return this.flaeche({name:'auswahl', vor, auswahl:false, tip:o.tip, fuell:'transparent', x:'datum._cx', x2:'datum._cx2', y:'datum._cy', y2:'datum._cy2'});
  }
  linie(o){ /* einzelne Strecke je Datenzeile */
    const m={type:'rule', strokeCap:o.kappe||'butt'}; if(o.muster) m.strokeDash=o.muster;
    return this._basis(Object.assign({tip:false},o), m, {x:V(o.x), x2:V(o.x2===undefined?o.x:o.x2), y:V(o.y), y2:V(o.y2===undefined?o.y:o.y2),
      stroke:wert(o.farbe===undefined?this.farben.ist:o.farbe), strokeWidth:wert(o.dicke===undefined?1:o.dicke)});
  }
  zug(o){ /* verbundene Linie über die Datenzeilen, sortiert nach o.ordnung */
    const m={type:'line', strokeJoin:'round'}; if(o.muster) m.strokeDash=o.muster;
    const enc={x:V(o.x), y:V(o.y), order:{field:o.ordnung||'_i', type:'quantitative'}, stroke:wert(o.farbe===undefined?this.farben.ist:o.farbe), strokeWidth:wert(o.dicke===undefined?2:o.dicke)};
    if(o.je) enc.detail=[].concat(o.je).map(f=>({field:f, type:'nominal'}));
    return this._basis(Object.assign({tip:false, auswahl:false},o), m, enc);
  }
  band(o){ /* Fläche zwischen y und y2 */
    return this._basis(Object.assign({tip:false, auswahl:false},o), {type:'area', orient:'vertical'}, {x:V(o.x), y:V(o.y), y2:V(o.y2), /* kein order: bei Flächen gruppiert Vega-Lite danach */ fill:wert(o.fuell||this.farben.vorjahr)});
  }
  punkt(o){
    const m={type:'point', filled:false};
    return this._basis(o, m, {x:V(o.x), y:V(o.y), size:wert(o.groesse===undefined?E('ckF*ckF*0.45'):o.groesse), shape:wert(o.form||'circle'),
      fill:wert(o.fuell===undefined?this.farben.ist:o.fuell), stroke:wert(o.strich===undefined?this.farben.ist:o.strich), strokeWidth:wert(o.dicke===undefined?1.2:o.dicke)});
  }
  /* Pinkopf 'square' oder Linienpunkt 'circle' in Szenario-Notation: Ist gefüllt, Forecast schraffiert */
  kopf(o){ const f=o.farbe||this.farben.ist, fc=this.hat('fc'), form=o.form||'circle';
    return this.punkt(Object.assign({},o,{form:fc?E(`datum._fc ? ${lit(form==='square'?FCQ:FCK)} : ${lit(form)}`):form, fuell:fc?E(`datum._fc ? ${lit(this.farben.grund)} : ${lit(f)}`):f, strich:f, dicke:fc?E('datum._fc ? 0.8 : 1.2'):1.2})); }
  schrift(o){
    const m={type:'text', align:'center', baseline:'middle', fontSize:{expr:o.groesse||'ckF'}};
    ['align','baseline'].forEach(k=>{ if(o[k]!==undefined) m[k]=isExpr(o[k])?{expr:o[k].e}:o[k]; });
    if(o.fett) m.fontWeight=isExpr(o.fett)?{expr:o.fett.e}:'bold';
    if(o.breite) m.limit={expr:`max(1, ${o.breite})`};   /* 0 hieße in Vega: unbegrenzt */
    if(o.zeilen) { m.lineBreak='\n'; m.lineHeight={expr:'ckF*1.15'}; }
    if(o.winkel) m.angle=o.winkel;
    const enc={x:V(o.x), y:V(o.y), text:V(o.text), fill:wert(o.farbe===undefined?this.farben.text:o.farbe)};
    return this._basis(Object.assign({tip:false},o), m, enc);
  }
  /* Schraffur für Forecast: echte Diagonalen, exakt am Rechteck beschnitten.
     Kommt ohne Muster-Füllungen aus, läuft also in SVG, Canvas und jedem Host. */
  schraffur(o){
    const vor=(o.vor||[]).slice(); if(o.wenn) vor.push({filter:String(o.wenn)});
    vor.push({calculate:`min(${o.x}, ${o.x2})`, as:'_hx'},{calculate:`abs((${o.x2})-(${o.x}))`, as:'_hw'},
             {calculate:`min(${o.y}, ${o.y2})`, as:'_hy'},{calculate:`abs((${o.y2})-(${o.y}))`, as:'_hh'},
             {calculate:`datum._hw > 0 && datum._hh > 0 ? sequence(ckF*0.28, datum._hw+datum._hh, max(ckF*0.5, (datum._hw+datum._hh)/160)) : []`, as:'_hc'},
             {flatten:['_hc']});
    return this.linie({vor, daten:o.daten, auswahl:o.auswahl, farbe:o.farbe, dicke:o.dicke||E('max(1, ckF*0.13)'), name:o.name?o.name+'_schraffur':undefined,
      x:'datum._hx + max(0, datum._hc-datum._hh)', x2:'datum._hx + min(datum._hc, datum._hw)',
      y:'datum._hy + min(datum._hc, datum._hh)', y2:'datum._hy + max(0, datum._hc-datum._hw)'});
  }
  /* Säule/Balken in Szenario-Notation. szen: AC | PY | PL | BU | FC */
  szenario(szen, o){
    const F=this.farben, farbe=o.farbe||F.ist;
    if(szen==='AC') return this.flaeche(Object.assign({},o,{fuell:farbe}));
    if(szen==='PY') return this.flaeche(Object.assign({},o,{fuell:o.farbe||F.vorjahr}));
    this.flaeche(Object.assign({},o,{fuell:F.grund, strich:farbe, dicke:E('max(1, ckF*0.12)')}));
    if(szen==='FC') this.schraffur(Object.assign({},o,{farbe}));
  }
  /* Achse in Notation der Referenz: PY = dicker heller Strich, PL/BU = Doppellinie */
  achse(szen, o){
    const F=this.farben, b=Object.assign({auswahl:false,tip:false},o), senk=o.senkrecht;
    if(szen==='PY') return this.linie(Object.assign(b,{farbe:F.vorjahr, dicke:E('max(3, ckF*0.32)')}));
    if(szen==='PL'||szen==='BU'||szen==='FC'){
      for(const d of ['-1.6','+1.6']) this.linie(Object.assign({},b,{farbe:F.ist, dicke:1}, senk?{x:`(${o.x})${d}`}:{y:`(${o.y})${d}`}));
      return;
    }
    return this.linie(Object.assign(b,{farbe:F.ist, dicke:E('max(1, ckF*0.12)')}));
  }
  urteil(v){ return E(`!isValid(${v}) || (${v}) === 0 ? ${lit(this.farben.neutral)} : ((${v}) > 0) === ckHoeherIstBesser ? ckGut : ckSchlecht`); }
}

/* Jede erneute Zuweisung bekommt einen eigenen Feldnamen (_k, _k_2, _k_3 …). Ändert sich die Kachelgröße, rechnet
   Vega nur die abhängigen Schritte neu. Ein Schritt, der sein eigenes Feld überschreibt, läse dann seinen alten
   Stand: „Übrige (2)“ bliebe stehen, obwohl wieder alle Zeilen passen. */
function eindeutig(transform, ebenen){
  const RX=/datum\.(_[A-Za-z0-9_]+)/g;
  const lauf=(tf, karte, zaehler)=>tf.map(t=>{
    t=JSON.parse(JSON.stringify(t)); const alt=n=>karte[n]||n, ex=e=>e.replace(RX,(m,n)=>'datum.'+alt(n)), neu=[];
    const aus=n=>{ const k=(zaehler[n]||0)+1; neu.push([n, k===1?n:n+'_v'+k, k]); return neu[neu.length-1][1]; };
    if(t.calculate!==undefined) t.calculate=ex(t.calculate);
    if(typeof t.filter==='string') t.filter=ex(t.filter);
    if(t.groupby) t.groupby=t.groupby.map(alt);
    if(t.sort) t.sort.forEach(x=>{ x.field=alt(x.field); });
    if(t.flatten) t.flatten=t.flatten.map(alt);
    (t.joinaggregate||t.window||t.aggregate||[]).forEach(x=>{ if(x.field) x.field=alt(x.field); x.as=aus(x.as); });
    if(Array.isArray(t.as)) t.as=t.as.map(aus); else if(t.as) t.as=aus(t.as);
    neu.forEach(([n,v,k])=>{ karte[n]=v; zaehler[n]=k; }); return t; });
  const karte={}, zaehler={}, tf=lauf(transform, karte, zaehler);
  const layer=ebenen.map(e=>{ const k=Object.assign({},karte), z=Object.assign({},zaehler), q=Object.assign({},e); if(e.transform) q.transform=lauf(e.transform, k, z);
    const geh=x=>{ if(typeof x==='string') return x.replace(RX,(m,n)=>'datum.'+(k[n]||n)); if(Array.isArray(x)) return x.map(geh); if(x&&typeof x==='object'){ const o={}; for(const i in x) o[i]=i==='field'&&typeof x[i]==='string'?(k[x[i]]||x[i]):geh(x[i]); return o; } return x; };
    q.mark=geh(e.mark); q.encoding=geh(e.encoding); return q; });
  return {tf, layer};
}

/* ---------------------------------------------------------------------
   Spec zusammensetzen
   --------------------------------------------------------------------- */
function optionen(def, opt){
  const o=Object.assign({sprache:'de', referenz:'PY', referenz2:null, palette:'standard', hoeherIstBesser:true, botschaft:'', nachkomma:-1, einheit:0, titelZeigen:true, hintergrund:true}, def.vorgabe||{}, opt||{}, def.fest||{});
  const t=(def.titel && (def.titel[o.sprache]||def.titel.de))||['','',''];
  ['titel1','titel2','titel3'].forEach((k,i)=>{ if(o[k]===undefined) o[k]=typeof t[i]==='function'?t[i](o):t[i]; });
  o.felder=Object.assign({}, felder(def,o).reduce((a,f)=>(a[f.rolle]=f.name,a),{}), o.felder||{});
  return o;
}
/* Feldliste eines Typs: [{rolle,name,typ,art,info}] */
function felder(def, o){ return (typeof def.felder==='function'?def.felder(o):def.felder).map(f=>Object.assign({},f,{name:wort(f.name,o.sprache),info:wort(f.info,o.sprache)})); }

function spec(id, opt){
  const def=TYPEN[id]; if(!def) throw new Error('Unbekannter Typ '+id);
  const o=optionen(def,opt), c=new Kontext(def,o), F=c.farben;
  /* Vom Nutzer änderbare Werte */
  c.param('ckTitel1', o.titelZeigen?o.titel1:''); c.param('ckTitel2', o.titelZeigen?o.titel2:''); c.param('ckTitel3', o.titelZeigen?o.titel3:'');
  c.param('ckBotschaft', o.botschaft||'');
  c.param('ckHoeherIstBesser', !!o.hoeherIstBesser);
  c.param('ckGut', F.gut); c.param('ckSchlecht', F.schlecht);
  c.param('ckNachkomma', o.nachkomma); c.param('ckEinheit', o.einheit); c.param('ckEinheitZeigen', o.einheitZeigen!==false);
  c.param('ckSchriftfaktor', o.schriftfaktor||1);
  /* Abgeleitete Maße */
  c.param('ckF', E('clamp(sqrt(width*height)/44, 9, 17)*ckSchriftfaktor'));
  c.param('ckP', E('ckF*0.7'));
  c.param('ckTitelStufe', E('height < ckF*'+(def.titelMin?'4':'9')+' ? 0 : height < ckF*17 ? 1 : 3'));
  c.param('ckTitelZeilen', E('ckTitelStufe === 0 ? 0 : ckTitelStufe === 1 ? (ckTitel2 !== "" || ckTitel1 !== "" ? 1 : 0) : (ckTitel1 !== "" ? 1 : 0) + (ckTitel2 !== "" ? 1 : 0) + (ckTitel3 !== "" ? 1 : 0)'));
  c.param('ckBotschaftH', E('ckBotschaft !== "" && ckTitelStufe === 3 ? ckF*1.75 : 0'));
  c.param('ckO', E('ckP + ckBotschaftH + ckTitelZeilen*ckF*1.32 + (ckTitelZeilen > 0 ? ckF*0.55 : 0)'));   /* Oberkante Inhalt */
  c.calc('_off',"datum.__selected__ === 'off' ? 1 : 0");   /* von Deneb: Zeile ist abgewählt */
  def.bau(c, o);
  const kopf={values:[{}]}, fest={daten:kopf, tip:false, align:'left', baseline:'top', x:'ckP', breite:'width-2*ckP'};
  c.schrift(Object.assign({name:'botschaft', text:'ckBotschaftH > 0 ? ckBotschaft : ""', y:'ckP', groesse:'ckF*1.25', fett:true},fest));
  c.schrift(Object.assign({name:'titel_wer', text:'ckTitelStufe === 3 ? ckTitel1 : ckTitelStufe === 1 && ckTitel2 === "" ? ckTitel1 : ""', y:'ckP+ckBotschaftH', groesse:'ckF*1.08'},fest));
  c.schrift(Object.assign({name:'titel_was', text:'ckTitelStufe >= 1 ? ckTitel2 : ""', y:'ckP+ckBotschaftH+(ckTitelStufe === 3 && ckTitel1 !== "" ? ckF*1.32 : 0)', groesse:'ckF*1.08', fett:true},fest));
  c.schrift(Object.assign({name:'titel_wann', text:'ckTitelStufe === 3 ? ckTitel3 : ""', y:'ckP+ckBotschaftH+((ckTitel1 !== "" ? 1 : 0)+(ckTitel2 !== "" ? 1 : 0))*ckF*1.32', groesse:'ckF*1.08'},fest));
  /* Legende: rechts in der dritten Titelzeile, nur wenn daneben Platz ist */
  if(c.legende && c.legende.length && o.legende!==false){
    c.param('ckLegende', true);
    const yL='ckP+ckBotschaftH+(ckTitelZeilen-0.5)*ckF*1.32-ckF*0.1'; let off=0;
    const teile=c.legende.slice().reverse().map(l=>{ const [art,name,farbe]=Array.isArray(l)?l:[l,l]; off+=name.length*0.6+0.2; const xt=off; off+=1.35; const xs=off; off+=0.9; return {art,name,farbe,xt,xs}; });
    c.param('ckLegendeSichtbar', E(`ckLegende && ckTitelStufe === 3 && width-2*ckP > ckF*(${off.toFixed(2)}+0.56*length(ckTitel3))`));
    teile.forEach(t=>{ const b={daten:kopf, tip:false, auswahl:false, wenn:'ckLegendeSichtbar', name:'legende'}, x=`width-ckP-ckF*${t.xs.toFixed(2)}`;
      const g={x, x2:`${x}+ckF`, y:`${yL}-ckF*0.36`, y2:`${yL}+ckF*0.36`};
      if(t.art==='linie'||t.art==='strich'||t.art==='fein') c.linie(Object.assign({},b,{x, x2:`${x}+ckF`, y:yL, farbe:t.farbe, dicke:t.art==='fein'?1.2:E('max(1.8, ckF*0.22)'), muster:t.art==='strich'?[3,2]:t.art==='fein'?[2,2]:undefined}));
      else if(t.art==='dreieck') c.punkt(Object.assign({},b,{x:`${x}+ckF*0.5`, y:yL, form:'triangle-left', groesse:E('ckF*ckF*0.4'), fuell:t.farbe, strich:t.farbe==='#FFFFFF'?F.ist:t.farbe}));
      else if(t.art==='punkt') c.punkt(Object.assign({},b,{x:`${x}+ckF*0.5`, y:yL, groesse:E('ckF*ckF*0.5'), fuell:t.farbe||F.ist, strich:t.farbe==='#FFFFFF'?F.ist:t.farbe}));
      else if(t.art==='farbe') c.flaeche(Object.assign({},b,g,{fuell:t.farbe}));
      else c.szenario(t.art, Object.assign({},b,g));
      c.schrift(Object.assign({},b,{align:'left', x:`width-ckP-ckF*${t.xt.toFixed(2)}`, y:yL, text:lit(t.name), farbe:F.leise}));
    });
  }
  /* Hinweis bei leerer Auswahl. Ein Aggregat über null Zeilen liefert in Vega nichts, deshalb die Länge des Datensatzes */
  c.schrift({daten:kopf, tip:false, name:'leer', x:'width/2', y:'height/2', groesse:'ckF*1.1', breite:'width-2*ckP', text:`length(data('dataset')) === 0 ? ${lit(c.t.leer)} : ''`, farbe:F.leise});
  const fertig=eindeutig(c.tf, c.ebenen);
  const s={
    $schema:'https://vega.github.io/schema/vega-lite/v6.json',
    description:o.sprache==='en'?`ChartKitchen for Deneb · ${def.name.en} · Notation inspired by IBCS (independent, not certified) · datenwgknowledgekitchen.com`:`ChartKitchen für Deneb · ${def.name.de} · Notation angelehnt an IBCS (unabhängig, nicht zertifiziert) · datenwgknowledgekitchen.com`,
    width:'container', height:'container', padding:0, autosize:{type:'fit', contains:'padding'},
    background:o.hintergrund?F.grund:'transparent',
    config:{ view:{stroke:null, cursor:'default'}, font:'Arial, Helvetica, sans-serif', text:{font:'Arial, Helvetica, sans-serif'} },
    params:c.params, data:{name:'dataset'}, transform:fertig.tf, layer:fertig.layer,
  };
  return s;
}

/* Deneb-Template (Format von Deneb 2.x, metaVersion 2) */
function uuid(saat){ /* stabil je Typ, damit Neubauten keinen Lärm in Git machen */
  let h=2166136261; const z=[]; for(let r=0;r<32;r++){ const s=saat+'#'+r; for(let i=0;i<s.length;i++){ h^=s.charCodeAt(i); h=Math.imul(h,16777619)>>>0; } z.push((h>>>8&15).toString(16)); }
  z[12]='4'; z[16]='89ab'[parseInt(z[16],16)&3]; const u=z.join(''); return [u.slice(0,8),u.slice(8,12),u.slice(12,16),u.slice(16,20),u.slice(20)].join('-');
}
function platzhalter(def, o){ return felder(def,o).map((f,i)=>Object.assign({key:`__dataset.${i}__`}, f)); }
function denebTemplate(id, opt, extra){
  const def=TYPEN[id], o=optionen(def,opt), ph=platzhalter(def,o), fm={}; ph.forEach(f=>fm[f.rolle]=f.key);
  const s=spec(id, Object.assign({}, o, {felder:fm})); const cfg=s.config; delete s.config;
  const bes=(def.info[o.sprache]||def.info.de);
  return Object.assign({}, s, {usermeta:{
    deneb:{build:'2.0.1.0', metaVersion:2, provider:'vegaLite', providerVersion:'6.4.3'},
    information:{ name:('ChartKitchen · '+(def.name[o.sprache]||def.name.de)).slice(0,100), description:bes.slice(0,300), author:'Daten-WG Knowledge Kitchen',
      uuid:uuid('ck-deneb-'+id+'-'+o.sprache), generated:(extra&&extra.stand)||new Date().toISOString(), supportUri:'https://datenwgknowledgekitchen.com/deneb-bibliothek.html' },
    datasets:{dataset:ph.map(f=>({key:f.key, name:f.name, description:(f.info||'').slice(0,300), kind:f.art, type:f.typ}))},
    interactivity:{tooltip:true, contextMenu:true, contextMenuSelector:true, selection:true, selectionMode:'simple', highlight:false, dataPointLimit:250},
    config:JSON.stringify(cfg, null, 2),
  }});
}
function beispiel(id, opt){ const def=TYPEN[id], o=optionen(def,opt); const roh=typeof def.beispiel==='function'?def.beispiel(o):def.beispiel; const fl=felder(def,o);
  return roh.map(z=>{ const q={}; fl.forEach(f=>{ q[f.name]= z[f.rolle]===undefined?null:wort(z[f.rolle],o.sprache); }); return q; }); }

const CKD={typ, TYPEN, REIHE, FARBEN, PALETTEN, TEXTE, WORTE, wort, spec, denebTemplate, beispiel, felder:(id,opt)=>felder(TYPEN[id],optionen(TYPEN[id],opt)), optionen:(id,opt)=>optionen(TYPEN[id],opt), E, V, lit, ACHSBREITE, Kontext};
root.CKD=CKD; if(typeof module!=='undefined' && module.exports) module.exports=CKD;
})(typeof globalThis!=='undefined'?globalThis:this);
