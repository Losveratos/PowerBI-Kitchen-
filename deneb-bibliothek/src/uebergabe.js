/* Übergabe zwischen Chart-Builder (business-chart-builder.html) und Deneb-Bibliothek (deneb-bibliothek.html).
   Beide Seiten laden diese Datei, in die Vorlagen kommt davon nichts.
     CKU.zurBibliothek(cfg)              Builder-Stand (serialize()) → Paket für die Galerie, {grund} oder null
     CKU.zumBuilder(id,felder,o,zeilen)  Chart der Galerie → Builder-Stand oder null
     CKU.packe(x) / CKU.lese(text)       deflate-raw + base64url, dasselbe Format wie der Share-Link des Builders
   Die Daten stehen hinter dem # der Adresse und gehen damit nicht an den Server. */
(function(){
'use strict';
/* Builder-Typ → Chart der Bibliothek. KPI und Wasserfall teilen sich im Builder einen Typ, siehe ziel() */
const NAMEN={
 'saeulen':['Säulen','Columns'],'saeulen-varianz':['Säulen mit Δ und Δ%','Columns with Δ and Δ%'],'saeulen-linie':['Säulen und Linie','Columns and line'],'saeulen-integriert':['Säulen, Δ integriert','Columns, integrated Δ'],
 'linie':['Linie','Line'],'delta-absolut':['Δ absolut','Δ absolute'],'delta-prozent':['Δ in Prozent','Δ in percent'],'slope':['Vorher-Nachher','Slope chart'],'faecher':['Forecast mit Bandbreite','Forecast with range'],
 'z-diagramm':['Z-Diagramm','Z chart'],'stapel-saeulen':['Gestapelte Säulen','Stacked columns'],'wasserfall':['Wasserfall über die Zeit','Waterfall over time'],'guv-wasserfall':['GuV-Wasserfall','P&L waterfall'],
 'guv-varianz':['GuV-Wasserfall mit Δ und Δ%','P&L waterfall with Δ and Δ%'],'guv-kaskaden':['GuV mit zwei Kaskaden','P&L with two waterfalls'],'bruecke':['Abweichungsbrücke','Variance bridge'],
 'balken':['Balken','Bars'],'balken-varianz':['Balken mit Δ und Δ%','Bars with Δ and Δ%'],'bullet':['Bullet','Bullet'],'pareto':['Pareto','Pareto'],'punkte':['Punktvergleich','Dot plot'],'tornado':['Tornado','Tornado'],
 'tabelle':['Tabelle mit Δ-Balken','Table with Δ bars'],'tabelle-gruppen':['Tabelle mit Gruppen','Grouped table'],'stapel-balken':['Gestapelte Balken','Stacked bars'],'stapelbalken-anteil':['Anteilsbalken mit Gesamtwerten','Share bars with totals'],
 'vielfache':['Kleine Vielfache','Small multiples'],'sparktabelle':['Sparktabelle','Sparkline table'],'heatmap':['Heatmap','Heatmap'],'marimekko':['Marimekko','Marimekko'],'rechenbaum':['Rechenbaum über die Jahre','Driver tree over the years'],
 'boxplot':['Boxplot','Box plot'],'kpi':['KPI-Karte','KPI card'],'kpi-status':['KPI-Statusliste','KPI status list'],'kpi-verlauf':['KPI mit Verlauf','KPI with trend'],'kpi-vergleich':['KPI mit Vergleichsbalken','KPI with comparison bars'],
 'streu':['Streudiagramm mit Blasen','Scatter with bubbles'],'projektplan':['Projektplan (Gantt)','Project plan (Gantt)']};
const ZEIT=['saeulen','saeulen-varianz','saeulen-linie','saeulen-integriert','linie','delta-absolut','delta-prozent','z-diagramm','faecher'];   /* kennen ein eigenes Feld FC */
const REF2=['saeulen-varianz','balken-varianz','bullet','tabelle','kpi','kpi-vergleich'];
const OHNE_REF=['pareto','faecher','wasserfall','guv-wasserfall','stapel-saeulen','stapel-balken','stapelbalken-anteil','heatmap','marimekko','streu','boxplot','projektplan'];
const BRAUCHT_REF=['delta-absolut','delta-prozent','bruecke','slope','punkte','tornado','guv-varianz','guv-kaskaden','saeulen-integriert'];
const SERIEN=['stapel-saeulen','stapel-balken','stapelbalken-anteil','vielfache','sparktabelle','heatmap','marimekko'];
const TEXTE={
 primaer:['Die Vorlagen zeigen Ist oder Forecast. Für {x} als Hauptszenario öffnet sich die Vorlage mit Beispieldaten.','The templates show actual or forecast. With {x} as main scenario, the template opens with sample data.'],
 referenz:['Der Vergleich braucht eine Referenz (PY, PL oder BU). Die Vorlage öffnet sich mit Beispieldaten.','This comparison needs a reference (PY, PL or BU). The template opens with sample data.'],
 leer:['Es sind noch keine Daten eingetragen. Die Vorlage öffnet sich mit Beispieldaten.','There is no data yet. The template opens with sample data.'],
 gross:['Die Daten sind für einen Link zu groß. Die Vorlage öffnet sich mit Beispieldaten, die Tabelle bitte dort einfügen.','The data is too large for a link. The template opens with sample data, please paste the table there.'],
 reffc:['FC als Referenz','FC as reference'], ref2:['zweite Referenz {x}','second reference {x}'], polar:['„Kosten: weniger ist besser“ je Zeile','“lower is better” per row'],
 mark:['Markierungen und Kommentare','highlights and comments'], ebenen:['Zwischenebenen der Hierarchie','intermediate hierarchy levels'], anteil:['100-Prozent-Darstellung','100 percent view'], richtung:['Richtung der Brücke (Start ist immer die Referenz)','direction of the bridge (it always starts with the reference)'],
 fcstruktur:['Kennzeichen FC je Zeile','FC flag per row'], karten:['mehrere Karten (daraus wird eine Liste)','several cards (they become a list)'], umriss:['Umriss für den Plan (rechts grau gefüllt)','outline for the plan (filled grey on the right)'], karte1:['weitere Karten (die Vorlage zeigt eine)','further cards (the template shows one)'], kachelwf:['Mini-Wasserfälle','mini waterfalls'], baumfc:['Szenario FC im Baum','scenario FC in the tree'],
 summen:['gelieferte Summen, der Builder rechnet sie selbst','supplied totals, the builder calculates them'], detail:['Zeilen ohne Rechenzeichen und Quoten','rows without sign and ratios'], spanne:['eigene Unter- und Obergrenze','custom lower and upper bound'], fcserie:['Kennzeichen FC','FC flag'] };
const text=(k,sp,x)=>TEXTE[k][sp==='en'?1:0].replace('{x}',x||'');
const zahl=v=>typeof v==='number'&&isFinite(v)?v:null, wort=v=>v==null?'':String(v), da=(...v)=>v.some(x=>zahl(x)!==null), rund=v=>v===null?null:+v.toPrecision(12);
const ANDERE=r=>r==='PY'?'PL':'PY';   /* so wählt auch die Galerie die zweite Referenz */
const einmalig=()=>{ const n=new Map(); return k=>{ const i=(n.get(k)||0)+1; n.set(k,i); return i>1?k+' ('+i+')':k; }; };

/* --- Builder → Bibliothek --- */
function ziel(s,zeilen){
  const ref=s.reference&&s.reference!=='—', stufen=ref&&(s.showAbs||s.showRel), zwei=ref&&s.reference2&&s.reference2!=='—';
  switch(s.type){
    case 'columns': return stufen||zwei?'saeulen-varianz':'saeulen';
    case 'colline': return stufen?'saeulen-varianz':'saeulen-linie';
    case 'kombi': return 'saeulen-varianz';
    case 'bars': return stufen||zwei?'balken-varianz':'balken';
    case 'waterfall': return s.wfOrient==='v'?'guv-wasserfall':'wasserfall';
    case 'wfkombi': return s.wfRefCol?'guv-kaskaden':'guv-varianz';
    case 'table': return zeilen.stufen?'tabelle-gruppen':'tabelle';
    case 'stackbar': return s.stack100?'stapelbalken-anteil':'stapel-balken';
    case 'kpi': return zeilen.verlauf?'kpi-verlauf':zeilen.n>1||s.kpiStyle==='status'?'kpi-status':s.kpiStyle==='bridge'?'kpi-vergleich':'kpi';
  }
  return {absvar:'delta-absolut',relvar:'delta-prozent',line:'linie',slope:'slope',fan:'faecher',zchart:'z-diagramm',stackcol:'stapel-saeulen',bridge:'bruecke',varint:'saeulen-integriert',bullet:'bullet',pareto:'pareto',dotplot:'punkte',tornado:'tornado',barskombi:'balken-varianz',multiples:'vielfache',sparktable:'sparktabelle',heatmap:'heatmap',marimekko:'marimekko',tree:'rechenbaum',boxplot:'boxplot',scatter:'streu',gantt:'projektplan'}[s.type]||null;
}
/* Σ und Δ wie im Builder: die erste Σ ist der Startwert, jede weitere die laufende Summe */
function schema(wrows){
  let a=0, r=0, los=false; const mit=wrows.some(w=>zahl(w.r2)!==null);
  return wrows.filter(w=>wort(w.c).trim()!=='').map(w=>{ const v=zahl(w.v)||0, x=zahl(w.r2)||0;
    if(w.t==='sum'){ if(!los){ a=v; r=x; los=true; } return {k:wort(w.c),summe:true,ac:rund(a),ref:mit?rund(r):null}; }
    los=true; a+=v; r+=x; return {k:wort(w.c),ac:rund(v),ref:mit?zahl(w.r2):null}; });
}
/* Builder-Tabellen mit eingerückten Ebenen oder Dimensionsspalten → Gruppe und Kategorie */
function gruppiert(s,rows){
  const n=s.tableDims||0;
  if(n>=2) return rows.map(r=>({g:wort(r.d0),k:Array.from({length:n-1},(_,i)=>wort(r['d'+(i+1)])).filter(Boolean).join(' · '),r}));
  if(!rows.some(r=>r.lvl>0)) return null;
  let g=''; const aus=[]; rows.forEach((r,i)=>{ const l=r.lvl||0; if(l===0) g=wort(r.c); if(i+1<rows.length&&(rows[i+1].lvl||0)>l) return; aus.push({g,k:wort(r.c),r}); }); return aus;
}
function baum(json){
  const m=typeof json==='string'?JSON.parse(json):json, P=(m.periods||[]).map(wort), S=m.scenarios||[], knoten=new Map(), name=einmalig();
  const gleich=(a,b)=>JSON.stringify(a.values||[])===JSON.stringify(b.values||[]);
  (function geh(n,eltern,tiefe){ if(!n||tiefe>8) return; const l=wort(n.label), alt=knoten.get(l); let k=l;
    if(alt&&alt.eltern.length<2&&eltern&&gleich(alt.n,n)){ alt.eltern.push(eltern); return; }   /* dieselbe Kennzahl unter zwei Eltern */
    k=name(l); knoten.set(k,{n,eltern:eltern?[eltern]:[]}); (n.children||[]).forEach(c=>geh(c,k,tiefe+1)); })(m.root,'',0);
  const z=[]; for(const [k,{n,eltern}] of knoten) P.forEach((p,i)=>{ const v=zahl((n.values||[])[i]), plan=S[i]&&S[i]!=='AC'; z.push({k,eltern:eltern.join(';'),op:(n.children||[]).length?wort(n.op).replace('÷',':').replace('*','×'):'',einheit:wort(n.unit),z:p,ac:plan?null:v,ref:plan?v:null}); });
  return {z,fc:S.includes('FC')};
}
function zurBibliothek(cfg){
  const s=(cfg&&cfg.s)||{}, sp=s.chartLang==='en'?'en':'de', ui=s.uiLang==='en'?'en':'de', T=cfg.titles||{}, H=[], hin=(k,x)=>{ const t=text(k,ui,x); if(!H.includes(t)) H.push(t); };
  let rows=(cfg.rows||[]).filter(r=>wort(r.c).trim()!==''||r.d0), ws=cfg.wrows||[], sr=(cfg.srows||[]).filter(r=>wort(r.c).trim()!==''), se=cfg.series||[];
  const gr=s.type==='table'?gruppiert(s,rows):null, kp=s.type==='kpi'?rows.filter(r=>da(r.v1)):[], verl=s.type==='kpi'&&s.kpiStyle==='trend'&&sr.length&&se.length, j=verl?Math.max(0,kp.length?se.indexOf(kp[0].c):0):-1;   /* ohne passenden Namen zeigt der Builder die Serien-Tabelle */
  const id=ziel(s,{stufen:!!gr,n:kp.length,verlauf:j>=0}); if(!id) return null;
  const aus={v:1,id,sprache:sp,name:NAMEN[id][ui==='en'?1:0],hinweise:H}, nur=(k,x)=>Object.assign(aus,{grund:text(k,ui,x)});
  const prim=s.primary||'AC', ohne=OHNE_REF.includes(id); let ref=s.reference, ref2=s.reference2;
  if(!['projektplan','boxplot','streu','rechenbaum'].includes(id)&&prim!=='AC'&&!(prim==='FC'&&ZEIT.includes(id))) return nur('primaer',prim);
  if(ref==='FC'&&!ohne){ hin('reffc'); ref='—'; } const mitRef=!ohne&&ref&&ref!=='—'; if(BRAUCHT_REF.includes(id)&&!mitRef) return nur('referenz');
  const zwei=mitRef&&REF2.includes(id)&&ref2===ANDERE(ref); if(mitRef&&ref2&&ref2!=='—'&&!zwei&&!['tree','gantt'].includes(s.type)) hin('ref2',ref2);
  const w2=r=>mitRef?zahl(r.v2):null, w3=r=>zwei?zahl(r.v3):null; let z=[];
  const sortiert=s.sortDesc&&['bars','barskombi','table','dotplot','bullet','tornado'].includes(s.type)&&!gr?rows.slice().sort((a,b)=>(zahl(b.v1)??-Infinity)-(zahl(a.v1)??-Infinity)):rows;
  if(ZEIT.includes(id)){ let n=0; z=rows.map(r=>{ const fc=prim==='FC'||!!r.fc, v=zahl(r.v1), o={k:wort(r.c),ac:fc?null:v,fc:fc?v:null,ref:w2(r),ref2:w3(r)};
    if(id==='faecher'){ n=fc&&v!==null?n+1:0; const b=Math.abs(v||0)*0.05*n; o.lo=n?rund(v-b):null; o.hi=n?rund(v+b):null; } return o; }); }   /* dieselbe Öffnung wie im Builder: 5 % je Schritt */
  else if(id==='wasserfall'||id.startsWith('guv-')){ z=schema(ws).map(r=>{ if(id!=='guv-kaskaden'||r.summe) return {k:(r.summe?'=':'')+r.k,ac:r.ac,ref:mitRef?r.ref:null}; const m=(r.ac||r.ref||0)<0?-1:1, d=v=>v===null?null:v*m||0; return {k:(m<0?'- ':'+ ')+r.k,ac:d(r.ac),ref:d(r.ref)}; }); }
  else if(SERIEN.includes(id)){ se.forEach((n,i)=>sr.forEach(r=>z.push({k:wort(r.c),s:wort(n),ac:zahl((r.v||[])[i]),fc:null,ref:mitRef?zahl((r.rv||[])[i]):null}))); if(s.stack100&&id==='stapel-saeulen') hin('anteil'); if(s.type==='multiples'&&s.multiMode==='wf') hin('kachelwf'); }
  else if(id==='rechenbaum'){ let b; try{ b=baum(s.treeJson); }catch(e){ return nur('leer'); } z=b.z; if(b.fc) hin('baumfc'); ref='PL'; }
  else if(id==='projektplan'){ const tag=d=>{ const m=/^\d{4}-\d{2}-\d{2}/.exec(d instanceof Date&&!isNaN(d)?d.toISOString():wort(d)); return m?m[0]:null; }; z=(cfg.gantt||[]).map(g=>({g:wort(g.phase),k:wort(g.task),von:tag(g.start),bis:tag(g.end)||tag(g.start),f:zahl(+g.completion)===null?null:rund(+g.completion/100)})).filter(g=>g.k&&g.von); }
  else if(id==='boxplot') z=rows.filter(r=>da(r.v1)).map((r,i)=>({k:wort(r.c),id:'D'+(i+1),w:zahl(r.v1)}));
  else if(id==='streu'){ z=rows.map(r=>({k:wort(r.c),x:zahl(r.v1),y:zahl(r.v2),g:zahl(r.v3)})); }
  else if(id==='kpi-verlauf') z=sr.map(r=>({k:wort(r.c),ac:zahl((r.v||[])[j]),fc:null,ref:mitRef?zahl((r.rv||[])[j]):null}));
  else if(id==='kpi'||id==='kpi-vergleich') z=kp.slice(0,1).map(r=>({ac:zahl(r.v1),ref:w2(r),ref2:w3(r)}));
  else if(id==='tornado') { z=sortiert.map(r=>({k:wort(r.c),ac:zahl(r.v1),ref:w2(r)})); if(ref!=='PY') hin('umriss'); }   /* links ist dunkel, rechts grau: so passt es zu Ist und Vorjahr */
  else if(gr) z=gr.map(({g,k,r})=>({g,k,ac:zahl(r.v1),ref:w2(r)}));
  else z=(s.type==='kpi'?kp:sortiert).map(r=>({k:wort(r.c),ac:zahl(r.v1),ref:w2(r),ref2:w3(r)}));
  const WERT=['ac','fc','ref','ref2','x','y','w','von']; z=z.filter(r=>WERT.some(k=>r[k]!=null)||wort(r.k).startsWith('=')); if(!z.some(r=>WERT.some(k=>r[k]!=null))) return nur('leer');
  if(id==='kpi-verlauf'?se.length>1:s.type==='kpi'&&kp.length>1&&s.kpiStyle!=='status') hin(id==='kpi-verlauf'?'karte1':'karten');
  if(gr&&((s.tableDims||0)>2||rows.some(r=>r.lvl>1))) hin('ebenen'); if(s.type==='bridge'&&s.bridgeDir==='rev') hin('richtung');
  const nutztRows=!['kpi-verlauf','wasserfall','rechenbaum','projektplan','streu','boxplot'].includes(id)&&!id.startsWith('guv-')&&!SERIEN.includes(id), niedrig=nutztRows?rows.filter(r=>r.polarity==='lower').length:0; if(niedrig&&niedrig<rows.length&&id!=='kpi-status') hin('polar');
  if(nutztRows&&!ZEIT.includes(id)&&rows.some(r=>r.fc)) hin('fcstruktur');
  if([cfg.highlights,cfg.comments,cfg.diffs,s.annos].some(x=>x&&x.length)) hin('mark');
  const rollen=[...new Set(z.flatMap(Object.keys))];
  return Object.assign(aus,{titel1:wort(T.t1),titel2:wort(T.t2),titel3:wort(T.t3),botschaft:wort(s.msg),referenz:SZ.includes(ref)&&(z.some(r=>r.ref!=null)||!ohneReferenz(id))?ref:null,zweite:!!zwei,hoeherIstBesser:!(niedrig&&niedrig===rows.length&&id!=='kpi-status'),niedrig:id==='kpi-status'?rows.filter(r=>r.polarity==='lower').map(r=>wort(r.c)).join('; '):'',
    beschriftung:id==='tornado'?[prim,ref]:id==='streu'?[wort(s.xTitle),wort(s.yTitle)]:null,
    einheit:({'1':1,k:1000,M:1000000})[s.unitScale]||0,nachkomma:s.decimals>0?Math.min(2,s.decimals):-1,palette:s.cbSafe?'barrierearm':'standard',rollen,werte:z.map(r=>rollen.map(k=>r[k]===undefined?null:r[k]))});
}

/* --- Bibliothek → Builder ---  felder = CKD.felder(id,o), zeilen = Objekte mit den Feldnamen */
const ZURUECK={saeulen:'columns','saeulen-varianz':'kombi','saeulen-linie':'colline','saeulen-integriert':'varint',linie:'line','delta-absolut':'absvar','delta-prozent':'relvar',slope:'slope',faecher:'fan','z-diagramm':'zchart','stapel-saeulen':'stackcol',wasserfall:'waterfall','guv-wasserfall':'waterfall','guv-varianz':'wfkombi','guv-kaskaden':'wfkombi',bruecke:'bridge',
  balken:'bars','balken-varianz':'barskombi',bullet:'bullet',pareto:'pareto',punkte:'dotplot',tornado:'tornado',tabelle:'table','tabelle-gruppen':'table','stapel-balken':'stackbar','stapelbalken-anteil':'stackbar',vielfache:'multiples',sparktabelle:'sparktable',heatmap:'heatmap',marimekko:'marimekko',rechenbaum:'tree',boxplot:'boxplot',kpi:'kpi','kpi-status':'kpi','kpi-verlauf':'kpi','kpi-vergleich':'kpi',streu:'scatter',projektplan:'gantt'};
const SZ=['PY','PL','BU'];
/* Der Tornado des Builders vergleicht Szenarien. Zwei beliebige Kennzahlen (Inland, Ausland) bekämen dort falsche Namen. */
const kannBuilder=(id,o)=>Object.prototype.hasOwnProperty.call(ZURUECK,id)&&!(o&&id==='tornado'&&!(o.links==='AC'&&SZ.includes(o.rechts)));
const ohneReferenz=id=>id in NAMEN&&!['saeulen-varianz','balken-varianz','bullet','tabelle','tabelle-gruppen','kpi-status'].includes(id)&&!OHNE_REF.includes(id)&&!BRAUCHT_REF.includes(id)&&!['z-diagramm','rechenbaum'].includes(id);   /* diese Charts sind auch ohne Vergleich sinnvoll */
function zumBuilder(id,felder,o,zeilen){
  if(!kannBuilder(id,o)||!zeilen||!zeilen.length) return null;
  const sp=o.sprache==='en'?'en':'de', H=[], hin=k=>{ const t=text(k,sp); if(!H.includes(t)) H.push(t); };
  const R=zeilen.map(r=>{ const x={}; felder.forEach(f=>x[f.rolle]=r[f.name]===undefined?null:r[f.name]); return x; }), hat=f=>R.some(r=>zahl(r[f])!==null);
  const ref=o.referenz&&hat('ref')?o.referenz:'—', ref2=o.referenz2&&hat('ref2')?o.referenz2:'—', wert=r=>zahl(r.ac)??zahl(r.fc), fc=r=>zahl(r.ac)===null&&zahl(r.fc)!==null, pol=o.hoeherIstBesser===false?{polarity:'lower'}:{};
  const alle=R.flatMap(r=>[r.ac,r.fc,r.ref,r.w,r.x,r.y]).map(zahl).filter(v=>v!==null), bruch=alle.some(v=>v%1!==0)&&(id==='kpi-status'||Math.max(...alle.map(Math.abs))<100);
  const s={type:ZURUECK[id],primary:'AC',reference:ref,reference2:ref2,decimals:o.nachkomma>=0?o.nachkomma:bruch?1:0,unitScale:({1:'1',1000:'k',1000000:'M'})[o.einheit]||'auto',cbSafe:o.palette==='barrierearm',chartLang:sp,uiLang:sp,msg:o.botschaft||'',t3auto:false,view:'single'};
  const cfg={v:1,s,titles:{t1:o.titel1||'',t2:o.titel2||'',t3:o.titel3||''},hinweise:H}, zeile=(c,v1,v2,v3,mehr)=>Object.assign({c:wort(c),v1:zahl(v1),v2:zahl(v2),v3:zahl(v3)},pol,mehr);
  if(['stapel-saeulen','stapel-balken','stapelbalken-anteil','vielfache','sparktabelle','heatmap','marimekko'].includes(id)){
    const K=[...new Set(R.map(r=>wort(r.k)))], S=[...new Set(R.map(r=>wort(r.s)))], m=new Map(R.map(r=>[r.k+'\u0001'+r.s,r])), h=(k,n,f)=>{ const r=m.get(k+'\u0001'+n); return r?f(r):null; };
    cfg.series=S; cfg.srows=K.map(k=>Object.assign({c:k,v:S.map(n=>h(k,n,wert))},hat('ref')?{rv:S.map(n=>h(k,n,r=>zahl(r.ref)))}:{})); if(id==='stapelbalken-anteil') s.stack100=true; if(R.some(fc)) hin('fcserie');
  } else if(id==='wasserfall'||id.startsWith('guv-')){
    let a=0, r2=0, los=false; const vz=id==='guv-kaskaden'; cfg.wrows=[];
    for(const r of R){ let k=wort(r.k).trim(), v=wert(r), x=zahl(r.ref), m=1; const su=k.startsWith('=');
      if(vz&&!su){ const c=k[0]; if(!'+-−'.includes(c)||!c){ hin('detail'); continue; } if(c!=='+') m=-1; k=k.slice(1).trim(); }
      if(su){ k=k.slice(1).trim(); const start=!los; if(start){ a=v||0; r2=x||0; } else if(v!==null&&Math.abs(v-a)>Math.max(1e-6,Math.abs(a)*0.005)) hin('summen'); cfg.wrows.push({c:k,t:'sum',v:start?a:0,r2:start?x:null}); }
      else { v=(v||0)*m; x=x===null?null:x*m; a+=v; r2+=x||0; cfg.wrows.push({c:k,t:'delta',v:rund(v),r2:x===null?null:rund(x)}); if(fc(r)) hin('fcserie'); } los=true; }
    s.wfOrient=id==='wasserfall'?'h':'v'; if(vz) s.wfRefCol=true; if(ref==='—'&&id!=='guv-varianz'&&!vz) delete s.reference;
  } else if(id==='rechenbaum'){
    const P=[...new Set(R.map(r=>wort(r.z)))], K=new Map(); R.forEach(r=>{ const k=wort(r.k); if(!K.has(k)) K.set(k,{r,v:{}}); K.get(k).v[wort(r.z)]=zahl(r.ac)??zahl(r.ref); });
    const plan=P.map(p=>R.some(r=>wort(r.z)===p&&zahl(r.ac)!==null)?'AC':'PL'), elt=r=>wort(r.eltern).split(';').map(x=>x.trim()).filter(x=>x&&K.has(x));
    const bau=(k,weg)=>{ const {r,v}=K.get(k), kinder=weg.length>7?[]:[...K].filter(([n,x])=>elt(x.r).includes(k)&&!weg.includes(n)&&n!==k).map(([n])=>bau(n,weg.concat(k))); return Object.assign({label:k,unit:wort(r.einheit),values:P.map(p=>v[p]??null)},kinder.length?{op:wort(r.op).replace(':','÷')||'+',children:kinder}:{}); };
    const wurzel=[...K].find(([,x])=>!elt(x.r).length); if(!wurzel) return null; s.treeJson=JSON.stringify({periods:P,scenarios:plan,root:bau(wurzel[0],[])},null,2);
  } else if(id==='projektplan') cfg.gantt=R.map((r,i)=>{ const t=x=>wort(x).slice(0,10), m=t(r.von)===t(r.bis); return Object.assign({id:i+1,phase:wort(r.g),task:wort(r.k),start:t(r.von),end:t(r.bis),completion:Math.round((zahl(r.f)||0)*100)},m?{milestone:true}:{}); });
  else if(id==='boxplot') cfg.rows=R.map(r=>zeile(r.k,r.w));
  else if(id==='streu'){ cfg.rows=R.map(r=>zeile(r.k,r.x,r.y,r.g)); s.xTitle=wort(o.achseX).trim(); s.yTitle=wort(o.achseY).trim(); }
  else if(id==='tornado'){ cfg.rows=R.map(r=>zeile(r.k,r.ac,r.ref)); s.reference=o.rechts; }
  else if(id==='tabelle-gruppen'){ s.tableDims=2; cfg.rows=R.map(r=>zeile(r.k,r.ac,r.ref,null,{d0:wort(r.g),d1:wort(r.k)})); }
  else if(id.startsWith('kpi')){
    s.kpiStyle={kpi:'ibcs','kpi-status':'status','kpi-verlauf':'trend','kpi-vergleich':'bridge'}[id]; const n=wort(o.titel2)||'KPI';
    if(id==='kpi-verlauf'){ const ist=R.filter(r=>zahl(r.ac)!==null), l=ist[ist.length-1]||R[R.length-1]; cfg.rows=[zeile(n,wert(l),l.ref)]; cfg.series=[n]; cfg.srows=R.map(r=>({c:wort(r.k),v:[wert(r)],rv:[zahl(r.ref)]})); if(R.some(fc)) hin('fcserie'); }
    else { cfg.rows=R.map(r=>zeile(id==='kpi-status'?r.k:n,r.ac,r.ref,r.ref2)); const N=wort(o.niedrig).split(';').map(x=>x.trim()); if(id==='kpi-status') cfg.rows.forEach(r=>{ if(N.includes(r.c)) r.polarity='lower'; }); }
  } else { cfg.rows=R.map(r=>zeile(r.k,wert(r),r.ref,r.ref2,fc(r)?{fc:true}:{})); if(id==='faecher') hin('spanne'); if(id==='saeulen-integriert') s.varYTD=false; }
  return cfg;
}

/* --- Paket in der Adresse --- */
const GRENZE=60000, VOLL=8e6;   /* Zeichen im Link, Zeichen entpackt */
async function packe(x){
  const b=await new Response(new Blob([JSON.stringify(x)]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer();
  let s=''; new Uint8Array(b).forEach(c=>s+=String.fromCharCode(c)); return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
}
async function lese(t){
  if(t.length>GRENZE*2) throw new Error('zu groß'); const roh=Uint8Array.from(atob(t.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)), l=new Blob([roh]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader(), d=new TextDecoder(); let s='';
  for(;;){ const {done,value}=await l.read(); if(done) break; s+=d.decode(value,{stream:true}); if(s.length>VOLL){ l.cancel(); throw new Error('zu groß'); } } return JSON.parse(s+d.decode());
}
/* Ein Link kann von jedem stammen: nur bekannte Rollen, nur Zahl, Text oder leer. Ergebnis mit Feldnamen der Galerie */
function pruefe(p,felder){
  if(!p||p.v!==1||!Array.isArray(p.rollen)||!Array.isArray(p.werte)||!p.werte.length) return null; const t=x=>typeof x==='string'?x.slice(0,300):'';
  const zeilen=p.werte.slice(0,20000).filter(Array.isArray).map(w=>{ const r={}; felder.forEach(f=>{ const i=p.rollen.indexOf(f.rolle), x=i<0?null:w[i]; r[f.name]=f.typ==='numeric'?zahl(x):t(typeof x==='number'?String(x):x).replace(/[\t\r\n]+/g,' '); }); return r; });
  const be=Array.isArray(p.beschriftung)?p.beschriftung.slice(0,2).map(t):null;
  return zeilen.length?{zeilen,niedrig:t(p.niedrig),beschriftung:be&&be.length===2?be:null,titel1:t(p.titel1),titel2:t(p.titel2),titel3:t(p.titel3),botschaft:t(p.botschaft),hoeherIstBesser:p.hoeherIstBesser!==false,einheit:[1,1000,1000000].includes(p.einheit)?p.einheit:0,nachkomma:[0,1,2].includes(p.nachkomma)?p.nachkomma:-1}:null;
}
const CKU={NAMEN,ZURUECK,GRENZE,kannBuilder,ohneReferenz,zurBibliothek,zumBuilder,packe,lese,pruefe,text};
globalThis.CKU=CKU; if(typeof module!=='undefined') module.exports=CKU;
})();
