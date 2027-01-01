#!/usr/bin/env node
/* Prüft die Bibliothek im echten Browser (Chromium über Playwright, global installiert genügt).
   node deneb-bibliothek/test/pruefen.js            alles
   node deneb-bibliothek/test/pruefen.js formate    Deneb, Vega-Lite, Vega und HTML zeichnen dasselbe Bild
   node deneb-bibliothek/test/pruefen.js raender    Randfälle in fünf Größen
   node deneb-bibliothek/test/pruefen.js flaechen   null Pixel, extrem schmal, extrem flach, UHD
   node deneb-bibliothek/test/pruefen.js zahlen     Beschriftungen unabhängig nachgerechnet
   node deneb-bibliothek/test/pruefen.js schema     Aufbau der Deneb-Vorlagen, englische Fassung ohne deutsche Reste
   node deneb-bibliothek/test/pruefen.js regeln     Fachregeln: Auswahl, Restzeile, GuV in kleinen Kacheln, Datum, gleitende Summe
   Zusatz: --typ saeulen,balken   --bilder ORDNER                                                          */
const fs=require('fs'), path=require('path'), {execSync}=require('child_process'), CKD=require('../src/alle.js');
const V=path.join(__dirname,'..','..','assets','js','vendor'), lies=f=>fs.readFileSync(path.join(V,f),'utf8');
const arg=n=>{ const i=process.argv.indexOf('--'+n); return i<0?undefined:process.argv[i+1]; };
const teil=['regeln','formate','raender','flaechen','zahlen','schema'].filter(t=>process.argv.includes(t)), soll=t=>!teil.length||teil.includes(t);
const ids=arg('typ')?arg('typ').split(','):CKD.REIHE, bilder=arg('bilder'); if(bilder) fs.mkdirSync(bilder,{recursive:true});
const fehler=[], hinweise=[]; let geprueft=0; const F=(...a)=>fehler.push(a.join(' '));

function playwright(){ for(const p of [process.env.PW,'playwright',path.join(execSync('npm root -g').toString().trim(),'playwright')]) try{ if(p) return require(p); }catch(e){} throw new Error('Playwright fehlt: npm i -g playwright'); }
const w={exports:{}}, m={exports:{}}; new Function('module','exports',lies('vega-6.4.0.min.js'))(w,w.exports); new Function('module','exports','require',lies('vega-lite-6.4.3.min.js'))(m,m.exports,()=>w.exports);
const libs={vega:lies('vega-6.4.0.min.js'),interpreter:lies('vega-interpreter-2.3.6.js'),vegaLite:m.exports};

/* --- Schema der Vorlagen, Regeln aus dem Deneb-Template-Schema (metaVersion 2) --- */
function schema(){
  for(const id of ids) for(const sprache of ['de','en']){ geprueft++; const t=CKD.denebTemplate(id,{sprache}), u=t.usermeta, wo=id+'/'+sprache+' Schema:', s=JSON.stringify(Object.assign({},t,{usermeta:0}));
    if(u.deneb.metaVersion!==2||u.deneb.provider!=='vegaLite') F(wo,'deneb-Block');
    if(u.information.name.length>100||u.information.description.length>300||u.information.author.length>100) F(wo,'Textlänge');
    if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(u.information.uuid)) F(wo,'uuid',u.information.uuid);
    if(u.interactivity.dataPointLimit<1||u.interactivity.dataPointLimit>250) F(wo,'dataPointLimit');
    if(typeof u.config!=='string') F(wo,'config'); JSON.parse(u.config);
    const namen=new Set();
    for(const f of u.datasets.dataset){ if(!/^__[a-zA-Z0-9_]+\.\d+__$/.test(f.key)||f.key.length>30) F(wo,'key',f.key); if(!['column','measure','parameter','any'].includes(f.kind)||!['bool','text','numeric','dateTime','other'].includes(f.type)) F(wo,'Feldart',f.name); if(f.description.length>300||f.name.length>150) F(wo,'Feldtext'); if(!s.includes(f.key)) F(wo,'Platzhalter ungenutzt',f.name); if(namen.has(f.name)) F(wo,'Feldname doppelt',f.name); namen.add(f.name);
      if(new RegExp('datum\\[\\\\"'+f.name.replace(/[^\w ]/g,'.')+'\\\\"\\]').test(s)) F(wo,'Feldname fest verdrahtet',f.name); }
    if(/https?:\/\//.test(s.replace(/https:\/\/vega\.github\.io\/schema[^"]*/,'').replace(/https?:\/\/datenwg[^"]*/g,''))) F(wo,'fremde Adresse');
    if(sprache==='en'){ const alt=Object.keys(CKD.WORTE).filter(k=>CKD.WORTE[k]!==k), alles=JSON.stringify([s,u.information,u.datasets,CKD.beispiel(id,{sprache})]); for(const x of alt) if(new RegExp('(^|[^\\wäöüß])'+x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'($|[^\\wäöüß])').test(alles)&&!Object.values(CKD.WORTE).some(y=>y.includes(x))) F(wo,'deutsch in der englischen Ausgabe:',x); if(/[äöüß„]/.test(alles)) F(wo,'deutsch in der englischen Ausgabe:',(alles.match(/.{0,25}[äöüß„].{0,25}/)||[])[0]); }
    const ebenen=t.layer.map(l=>l.name).filter(Boolean); if(new Set(ebenen).size!==ebenen.length) F(wo,'Ebenenname doppelt');
  }
  if(process.env.CKD_NUR) return;   /* Teilbestand in Entwicklung: Vorlagen noch nicht gebaut */
  const p=path.join(__dirname,'..','vorlagen'); for(const id of CKD.REIHE) for(const sp of ['de','en']){ const d=path.join(p,sp,id+'.deneb.json'); if(!fs.existsSync(d)) { F(id,sp,'Vorlage fehlt, build.js laufen lassen'); continue; } const a=JSON.parse(fs.readFileSync(d,'utf8')), b=CKD.denebTemplate(id,{sprache:sp},{stand:a.usermeta.information.generated}); if(JSON.stringify(a)!==JSON.stringify(b)) F(id,sp,'Vorlage veraltet, build.js laufen lassen'); }
}

/* --- Browser: eine Seite mit Vega; zeichnet eine Vega-Spec und misst --- */
const SEITE='<!doctype html><meta charset=utf-8><style>body{margin:0;background:#fff}#c{position:absolute;left:0;top:0;overflow:hidden}</style><div id=c></div>';
const messen=`window.messen=function(svg,W,H){ const o=svg.getBoundingClientRect(), T=[]; let cut=[], nan=/NaN|undefined|Infinity/.test(svg.outerHTML);
  svg.querySelectorAll('text').forEach(e=>{ const s=e.textContent; if(!s.trim()) return; const r=e.getBoundingClientRect(); if(!r.width) return; let g=e.closest('g[class*="role-mark"]'); const q={s,l:r.left-o.left,t:r.top-o.top,r:r.right-o.left,b:r.bottom-o.top,f:parseFloat(getComputedStyle(e).fontSize),n:(g?g.getAttribute('class'):'').replace(/^.*role-mark\\s*/,'').replace(/_marks.*$/,'')}; T.push(q); if(q.l<-1.5||q.t<-1.5||q.r>W+1.5||q.b>H+1.5) cut.push(s); });
  const ov=[]; for(let i=0;i<T.length;i++) for(let j=i+1;j<T.length;j++){ const a=T[i],d=T[j],x=Math.min(a.r,d.r)-Math.max(a.l,d.l),y=Math.min(a.b,d.b)-Math.max(a.t,d.t); if(x>2&&y>Math.min(a.f,d.f)*0.45) ov.push(a.s+' × '+d.s); }
  const formen=[...svg.querySelectorAll('g[class*="role-mark"] path, g[class*="role-mark"] line')].map(e=>{ const r=e.getBoundingClientRect(); return [r.left-o.left,r.top-o.top,r.width,r.height].map(Math.round).join(','); });
  return {T,cut,ov,nan,klein:T.length?Math.min(...T.map(t=>t.f)):99,sig:JSON.stringify([T.map(t=>[t.s,Math.round(t.l),Math.round(t.t)].join()).sort(),formen.sort()])}; };
 window.zeichne=async function(spec,W,H,rows,opt){ const c=document.getElementById('c'); c.style.width=W+'px'; c.style.height=H+'px'; if(window.v) window.v.finalize(); c.textContent=''; const meld=[], L={level(){return this},error(...a){meld.push(a.map(String).join(' '));return this},warn(...a){meld.push(a.map(String).join(' '));return this},info(){return this},debug(){return this}};
  try{ if(opt&&opt.vl) spec=vegaLite.compile(spec,{logger:L}).spec; const ip=opt&&opt.ast; window.v=new vega.View(vega.parse(spec,null,ip?{ast:true}:{}),Object.assign({renderer:'svg',container:c,logger:L},ip?{expr:vega.expressionInterpreter}:{})); if(rows) window.v.data('dataset',rows); await window.v.runAsync(); const e=messen(c.querySelector('svg'),W,H); e.meld=meld; return e; }catch(e){ return {err:String(e).slice(0,220),meld}; } };`;
async function neueSeite(b){ const k0=await b.newContext({viewport:{width:1300,height:820}}), p=await k0.newPage(); await p.setContent(SEITE); for(const k of [libs.vega,lies('vega-lite-6.4.3.min.js'),libs.interpreter,messen]) await p.addScriptTag({content:k}); return p; }
async function parallel(b,liste,arbeit,n=6){ const q=liste.slice(); await Promise.all(Array.from({length:Math.min(n,q.length)},async()=>{ const p=await neueSeite(b); let x; while((x=q.shift())!==undefined) await arbeit(p,x); await p.context().close(); })); }
const demo=id=>Object.assign({},CKD.TYPEN[id].demo);

/* --- Alle vier Ausgaben, gleiches Bild. Verglichen wird ohne Reihenfolge: nach einer Größenänderung hängt Vega neu
   sichtbare Marken hinten an, das Bild ist dasselbe --- */
/* Feldnamen wie sie Deneb liefert: Leerzeichen, Umlaute, Hochkomma, Prozent, Klammern */
const boese=n=>`Kenn'zahl ${n} (%) & Größe`;
function alsDeneb(id,o){ const t=CKD.denebTemplate(id,o); let s=JSON.stringify(t); const fl=t.usermeta.datasets.dataset; fl.forEach(f=>{ s=s.split(f.key).join(JSON.stringify(boese(f.name)).slice(1,-1)); }); const sp=JSON.parse(s); sp.config=JSON.parse(sp.usermeta.config); delete sp.usermeta;
  const rows=CKD.beispiel(id,o).map((z,i)=>{ const q={__row__:i,__selected__:'neutral'}; fl.forEach(f=>q[boese(f.name)]=z[f.name]); return q; }); return {sp,rows}; }
const abstand=(a,b)=>{ const x=JSON.parse(a).flat(), y=JSON.parse(b).flat(), n=x.filter(z=>!y.includes(z)), m=y.filter(z=>!x.includes(z)); return `${n.length}/${m.length} von ${y.length}, z. B. ${n.slice(0,3).join(' | ')} statt ${m.slice(0,3).join(' | ')}`; };
async function formate(b){
  const GR=[[240,130],[640,360],[1280,720]];
  await parallel(b,ids,async(p,id)=>{ const o=demo(id), d=alsDeneb(id,o), vl=CKD.vegaLite(id,o), vg=JSON.parse(JSON.stringify(CKD.vega(id,o,libs.vegaLite))), htm=CKD.html(id,o,libs), hp=await p.context().newPage(), hm=[]; await hp.addInitScript({content:messen}); hp.on('console',x=>hm.push(x.text())); hp.on('pageerror',x=>hm.push(String(x)));
    for(const [W,H] of GR){ geprueft+=4; const e={}; e.deneb=await p.evaluate(([s,W,H,r])=>zeichne(s,W,H,r,{vl:true}),[d.sp,W,H,d.rows]); e.vegalite=await p.evaluate(([s,W,H])=>zeichne(s,W,H,null,{vl:true,ast:true}),[vl,W,H]); e.vega=await p.evaluate(([s,W,H])=>zeichne(s,W,H,null,{}),[vg,W,H]);
      await hp.setViewportSize({width:W,height:H}); if(W===GR[0][0]){ await hp.route('http://ck.test/*',r=>r.fulfill({contentType:'text/html; charset=utf-8',body:htm})); await hp.goto('http://ck.test/'+id+'.html'); } /* warten, bis das Bild die neue Größe hat und stillsteht, höchstens 4 s */
      e.html=await hp.evaluate(async([W,H])=>{ let alt='', r=null; for(let i=0;i<50;i++){ await new Promise(q=>setTimeout(q,80)); const v=document.querySelector('#ck svg'); if(!v) continue; r=messen(v,W,H); const b=v.getBoundingClientRect(), da=Math.abs(b.width-W)<3&&Math.abs(b.height-H)<3; if(da&&r.sig===alt) return r; alt=r.sig; } return r||{err:'kein Bild'}; },[W,H]).catch(x=>({err:String(x).slice(0,200)})); e.html.meld=hm.slice();
      for(const k in e){ const r=e[k], wo=`${id} ${k} ${W}×${H}:`; if(r.err) { F(wo,r.err); continue; } if(r.meld.length) F(wo,'Meldung',r.meld[0].slice(0,160)); if(r.nan) F(wo,'NaN im Bild'); if(!r.T.length&&H>200) F(wo,'kein Text'); if(k==='vega'&&(r.cut.length||r.ov.length)) F(wo,'Text',r.cut.concat(r.ov).slice(0,4).join(' | ')); if(r.sig!==e.vega.sig) F(wo,'Bild weicht von Vega ab:',abstand(r.sig,e.vega.sig)); }
      if(bilder){ await p.locator('#c').screenshot({path:path.join(bilder,`${id}_${W}x${H}.png`)}); } }
    await hp.close(); });
}

/* --- Randfälle --- */
const LANG='Geschäftsbereich Süddeutschland und angrenzende Regionen mit sehr langem Namen';
function faelle(id){ const o=demo(id), fl=CKD.felder(id,o), basis=CKD.beispiel(id,o), num=fl.filter(f=>f.typ==='numeric').map(f=>f.name), txt=fl.filter(f=>f.typ==='text'&&f.rolle!=='id').map(f=>f.name), ab=fn=>basis.map((z,i)=>{ const q=Object.assign({},z); fn(q,i); return q; });
  const viele=n=>Array.from({length:n},(_,i)=>{ const q=Object.assign({},basis[i%basis.length]); const k=fl.find(f=>f.rolle==='k'); if(k) q[k.name]='Pos '+(i+1); return q; }), A={
    leer:[], eine:basis.slice(0,1), zwei:basis.slice(0,2), allesNull:ab(q=>num.forEach(n=>q[n]=null)), nullen:ab(q=>num.forEach(n=>q[n]=0)), ohneReferenz:ab(q=>fl.filter(f=>/^ref/.test(f.rolle)).forEach(f=>q[f.name]=null)), refLuecke:ab((q,i)=>{ if(i%2) fl.filter(f=>/^ref/.test(f.rolle)).forEach(f=>q[f.name]=null); }), acLuecke:ab((q,i)=>{ if(i%2) num.slice(0,1).forEach(n=>q[n]=null); }), refNull:ab((q,i)=>{ if(i%2) fl.filter(f=>/^ref/.test(f.rolle)).forEach(f=>q[f.name]=0); }),
    negativ:ab(q=>num.forEach(n=>{ if(q[n]!==null) q[n]=-Math.abs(q[n]); })), gemischt:ab((q,i)=>num.forEach(n=>{ if(q[n]!==null&&i%3===1) q[n]=-q[n]; })), milliarden:ab(q=>num.forEach(n=>{ if(q[n]!==null) q[n]=q[n]*1.2345e8; })), winzig:ab(q=>num.forEach(n=>{ if(q[n]!==null) q[n]=q[n]/1e4; })), ausreisser:ab((q,i)=>num.slice(0,1).forEach(n=>{ if(q[n]!==null&&i===1) q[n]=q[n]*40; })),
    lang:ab((q,i)=>txt.forEach(n=>q[n]=(String(q[n]).startsWith('=')?'=':'')+String(q[n]).replace('=','')+' '+LANG)), leerText:ab((q,i)=>{ if(i===1) txt.forEach(n=>q[n]=null); }), leerString:ab((q,i)=>{ if(i===1) txt.forEach(n=>q[n]=''); }), gruppeLeer:ab(q=>fl.filter(f=>txt.includes(f.name)&&!['k','s','z'].includes(f.rolle)).forEach(f=>q[f.name]='')), zeichen:ab((q,i)=>txt.forEach(n=>q[n]=q[n]+' <b>&"\'{}\\')), viele60:viele(60) };
  if(fl.some(f=>f.rolle==='k')) A.viele400=viele(400); if(arg('fall')) for(const k in A) if(!arg('fall').split(',').includes(k)) delete A[k]; return A; }
async function raender(b){
  const GR=[[130,80],[320,200],[640,360],[420,760],[1280,720]], liste=ids.flatMap(id=>Object.entries(faelle(id)).map(([n,r])=>({id,n,r}))), spec={}; for(const id of ids){ spec[id]=CKD.vega(id,demo(id),libs.vegaLite,false); }
  await parallel(b,liste,async(p,{id,n,r})=>{ for(const [W,H] of GR){ geprueft++; const e=await p.evaluate(([s,W,H,r])=>zeichne(s,W,H,r.map((z,i)=>Object.assign({__row__:i},z)),{}),[spec[id],W,H,r]), wo=`${id} [${n}] ${W}×${H}:`;
      if(e.err){ F(wo,e.err); continue; } if(e.meld.length) F(wo,'Meldung',e.meld[0].slice(0,140)); if(e.nan) F(wo,'NaN im Bild'); if(e.cut.length) F(wo,'abgeschnitten:',e.cut.slice(0,3).join(' | ').slice(0,120)); if(e.ov.length) (W<200?hinweise:fehler).push(`${wo} überlappt (${e.ov.length}): ${e.ov.slice(0,3).join(' | ').slice(0,150)}`); if(e.klein<7.9) F(wo,'Schrift',e.klein); if(n==='leer'&&!e.T.some(t=>/Keine Daten/.test(t.s))) F(wo,'Hinweis auf leere Auswahl fehlt');
      if(bilder&&W===640) await p.locator('#c').screenshot({path:path.join(bilder,`rand_${id}_${n}.png`)}); } },7);
}

/* --- Entartete Flächen: Hosts messen beim Aufbau kurz 0 oder wenige Pixel. Lesbar muss das nicht sein, aber gültig --- */
async function flaechen(b){
  const GR=[[0,0],[0,239],[411,0],[1,1],[12,8],[40,30],[60,500],[900,24],[3840,2160]];
  await parallel(b,ids,async(p,id)=>{ const s=CKD.vega(id,demo(id),libs.vegaLite); for(const [W,H] of GR){ geprueft++; const e=await p.evaluate(([s,W,H])=>zeichne(s,W,H,null,{}),[s,W,H]), wo=`${id} [Fläche] ${W}×${H}:`; if(e.err) F(wo,e.err); else { if(e.nan) F(wo,'NaN im Bild'); if(e.meld.length) F(wo,'Meldung',e.meld[0].slice(0,140)); if(W>3000&&(e.cut.length||e.ov.length)) F(wo,'Text',e.cut.concat(e.ov).slice(0,3).join(' | ')); } } });
}

/* --- Zahlen: Erwartung hier getrennt gerechnet, mit Dezimalkomma wie in den Beschriftungen --- */
const de=(x,d,plus)=>{ const r=Math.abs(x)<0.5*10**-d?0:x, s=Math.abs(r).toFixed(d).split('.'); s[0]=s[0].replace(/\B(?=(\d{3})+$)/g,'.'); return (r<0?'−':plus&&r>0?'+':'')+s.join(','); };
/* Typen aus den Vorlagenblättern: Summen, Reste, Brücken und Kumulierung aus denselben Zufallsdaten nachgerechnet */
function blattzahlen(nimm,z,pr,summe){
  const nu=(id,o,roh,text,ohne)=>{ if(!CKD.TYPEN[id]) return; const fl=CKD.felder(id,Object.assign({},demo(id),o)); nimm(id,o,roh.map(x=>{ const q={}; fl.forEach(f=>{ if(f.rolle in x) q[f.name]=x[f.rolle]; }); return q; }),ohne?{text,ohne}:{text}); };
  const d=v=>de(v,0), D=v=>de(v,0,true);
  for(let r=0;r<3;r++){
    const kat=Array.from({length:7+r},(_,i)=>({k:'K'+(i+1),ac:z(200,900),ref:z(200,900),ref2:z(200,900)})), sa=summe(kat,'ac'), sr=summe(kat,'ref'), s2=summe(kat,'ref2');
    nu('balken-rest',{},kat,[...kat.map(x=>d(x.ac)),...kat.map(x=>D(x.ac-x.ref)),d(sa),D(sa-sr)]);
    nu('bruecke-balken',{},kat,[...kat.map(x=>D(x.ac-x.ref)),d(sa),d(sr),d(s2),D(sa-sr),D(sa-s2)]);
    const g=['A','B','C'].flatMap(G=>['x','y','q'].map(k=>({g:G,k:G+k,ac:z(200,900),ref:z(200,900),ref2:z(200,900),acb:z(2000,9000),refb:z(2000,9000),ref2b:z(2000,9000)}))), je=G=>g.filter(x=>x.g===G);
    for(const id of ['zweiblock-zahlen','zweiblock-varianz']) nu(id,{},g,[...g.map(x=>d(x.ac)),...g.map(x=>D(x.ac-x.ref)),...['A','B','C'].flatMap(G=>[d(summe(je(G),'ac')),d(summe(je(G),'acb')),D(summe(je(G),'acb')-summe(je(G),'refb'))]),d(summe(g,'ac')),d(summe(g,'refb')),D(summe(g,'ac')-summe(g,'ref'))]);
    /* GuV: Aufwand positiv geliefert, Vorzeichen steht im Namen */
    const u=z(5000,9000),e=z(300,900),m=z(1000,2500),p=z(500,1500),t=z(100,400), f=()=>0.8+z(0,40)/100, guv=[['+ Umsatz',u],['+ Erträge',e],['- Material',m],['= Rohertrag',null],['- Personal',p],['- Steuern',t],['= Ergebnis',null]].map(([k,v])=>({k,ac:v,ref:v===null?null:Math.round(v*f()),ref2:v===null?null:Math.round(v*f())}));
    const roh=q=>guv[0][q]+guv[1][q]-guv[2][q], erg=q=>roh(q)-guv[4][q]-guv[5][q];
    for(const id of ['guv-tabelle','guv-tabelle-wasserfall','guv-kaskaden']) nu(id,{},guv,[d(roh('ac')),d(erg('ac')),d(erg('ref')),D(roh('ac')-roh('ref')),D(erg('ac')-erg('ref')),D(guv[2].ac-guv[2].ref).replace(/^/,'')]);
    /* Kaskaden: Posten ohne Zeichen zählen nie doppelt, auch wenn sie nicht zur Summe passen; Aufwand negativ geliefert; Brücke mit abweichender Summe */
    const w=(q,x)=>q===null?null:Math.round(q*x), teile=[['+ Umsatz',u,0.9],['Einzelposten',m,0.8],['- Material',m,0.8],['Löhne',p-200,0.9],['- Personal',p,0.9],['= Ergebnis',null,1]].map(([k,v,x])=>({k,ac:v,ref:w(v,x)})), te=q=>teile[0][q]-teile[2][q]-teile[4][q], erwT=[d(te('ac')),d(te('ref')),D(te('ac')-te('ref')),'Posten ≠ Summe',d(200)];
    nu('guv-kaskaden',{},teile,erwT); nu('guv-kaskaden',{},teile.map((x,i)=>i>0&&i<5?{...x,ac:-x.ac,ref:-x.ref}:x),erwT);
    nu('bruecke-balken',{},[...kat,{k:'= Summe',ac:sa+500,ref:sr-300,ref2:s2}],[...kat.map(x=>D(x.ac-x.ref)),'Differenz',D(800),d(sa+500),d(sr-300),D(sa-sr+800)]); nu('bruecke-balken',{},[...kat,{k:'= Summe',ac:sa+1,ref:sr-1,ref2:s2}],[D(sa-sr+2)],['Differenz']);
    /* Tabellen: Marge auf den Umsatz mit und ohne „= Umsatz“, Aufwand negativ geliefert, zweiter Block und PY ohne Werte */
    const P=(a,b)=>de(a/b*100,1)+'%', mg=[['+ Umsatz',u],['- Material',m],['= Rohertrag',null],['% Rohmarge',null],['- Personal',p],['= EBIT',null],['% EBIT-Marge',null]].map(([k,v])=>({k,ac:v,ref:v===null?null:Math.round(v*f())})), mr=q=>[mg[0][q]-mg[1][q],mg[0][q]-mg[1][q]-mg[4][q]], erwM=['ac','ref'].flatMap(q=>mr(q).flatMap(x=>[d(x),P(x,mg[0][q])])).concat(d(mg[1].ac),D(mg[1].ac-mg[1].ref));
    for(const id of ['guv-tabelle','guv-tabelle-wasserfall']){ nu(id,{},mg,erwM); nu(id,{},[mg[0],{k:'= Netto',ac:null,ref:null},...mg.slice(1)],erwM); nu(id,{},mg.map(x=>x.k[0]==='-'?{...x,ac:-x.ac,ref:-x.ref}:x),erwM); }
    for(const id of ['zweiblock-zahlen','zweiblock-varianz']) nu(id,{},g.map(x=>({g:x.g,k:x.k,ac:x.ac,ref:x.ref})),[...g.map(x=>D(x.ac-x.ref)),d(summe(g,'ac')),D(summe(g,'ac')-summe(g,'ref'))],['kumuliert','PY','ΔPY']);
    const zeit=Array.from({length:12},(_,i)=>{ const v=z(200,900), fc=i>8; return {k:'M'+(i+1),v,ac:fc?null:v,fc:fc?v:null,ref:z(200,900),ref2:z(200,900)}; }), ja=summe(zeit,'v'), jr=summe(zeit,'ref'), jy=summe(zeit,'ref2'), ytd=summe(zeit.slice(0,9),'v'), yr=summe(zeit.slice(0,9),'ref');
    nu('saeulen-jahr',{},zeit,[...zeit.map(x=>d(x.v)),...zeit.map(x=>D(x.v-x.ref)),d(ja),d(ytd),d(ja-ytd),D(ja-jr)]);
    nu('saeulen-bruecke',{},zeit,[...zeit.map(x=>D(x.v-x.ref)),d(ja),d(jr),d(jy),D(ja-jr),D(ja-jy)]);
    nu('saeulen-kumuliert',{},zeit,[d(ja),d(jr),D(ytd-yr),D(ja-jr)]);
    /* Unvollständige Jahre: verglichen wird nur, was auf beiden Seiten steht. Einmal ohne Forecast, einmal mit zwei Lücken im Ist */
    { let eig=101+r; const z=(a,b)=>{ eig=(eig*16807)%2147483647; return Math.round(a+(b-a)*(eig/2147483647)); };   /* eigener Zufall, verschiebt die Daten der anderen Typen nicht */
    const y9=summe(zeit.slice(0,9),'ref2'), ohneFC=zeit.map(x=>({...x,fc:null})), lue=zeit.map((x,i)=>i===2||i===5?{...x,ac:null}:x), da=zeit.filter((x,i)=>i!==2&&i!==5), lv=summe(da,'v'), lr=summe(da,'ref'), l2=summe(da,'ref2'), ytl=ytd-zeit[2].v-zeit[5].v, yrl=yr-zeit[2].ref-zeit[5].ref;
    nu('saeulen-jahr',{},ohneFC,[d(ytd),D(ytd-yr),'M1..M9'],[D(ytd-jr),'Summe']); const nah=ohneFC.map(x=>({...x,ref:x.v+z(-40,40)})); nu('saeulen-jahr',{},nah,[d(ytd),D(ytd-summe(nah.slice(0,9),'ref')),'PL '+d(summe(nah,'ref'))]); nu('saeulen-jahr',{},lue,[d(lv),D(lv-lr),'10 von 12'],[D(lv-jr),'Summe']);
    nu('saeulen-bruecke',{},ohneFC,[...zeit.slice(0,9).map(x=>D(x.v-x.ref)),d(ytd),d(yr),d(y9),D(ytd-yr),D(ytd-y9),'M1..M9'],['AC+FC',D(ytd-jr),...zeit.slice(9).map(x=>D(-x.ref))]); nu('saeulen-bruecke',{},lue,[d(lv),d(lr),d(l2),D(lv-lr),D(lv-l2),'AC+FC','10 von 12'],[D(lv-jr),D(-zeit[2].ref),D(-zeit[5].ref)]);
    nu('saeulen-kumuliert',{},ohneFC,[d(ytd),d(yr),d(jr),D(ytd-yr)],[D(ytd-jr)]); nu('saeulen-kumuliert',{},lue,[d(lv),d(lr),d(jr),D(ytl-yrl),D(lv-lr)],[D(lv-jr)]);
    let bs=5000; const fl=['Ist','Actual','Forecast','Prognose','Plan','Budget'].map((s,i)=>{ const ein=z(200,900), aus=z(200,900); bs+=ein-aus; return {k:'M'+(i+1),b:'2026',z:s,ein,aus,stand:i===0?bs:null,erw:bs}; });
    nu('bestand-fluss',{},fl,[...fl.map(x=>d(x.erw)),...fl.map(x=>D(x.ein-x.aus)),...fl.map(x=>d(x.ein)),'AC','FC','PL'],['Forecast','Prognose','Budget']);
    const ix=[['A',200,z(320,600)],['B',400,z(410,480)],['C',-5,90]].flatMap(([s,a,e])=>[0,1,2,3].map(i=>({k:'M'+(i+1),b:'M'+(i+1),s,wert:a+(e-a)*i/3}))), ie=s=>{ const w=ix.filter(x=>x.s===s); return w[3].wert/w[0].wert*100; };
    nu('index-linien',{},ix,[`A ${d(ie('A'))}`,`${D(ie('A')-100)}%`,`B ${d(ie('B'))}`,'1 Reihe ohne Index']);
    const vm=['A','B','C'].flatMap(s=>[0,1,2,3].map(i=>{ const v=z(200,900); return {k:'M'+(i+1),s,v,ac:i<3?v:null,fc:i<3?null:v}; })), mi=k=>summe(vm.filter(x=>x.k===k),'v')/3;
    nu('vielfache-mittel',{},vm,[...vm.map(x=>d(x.v)),...['M1','M2','M3','M4'].map(k=>d(mi(k)))]); nu('vielfache-mittel',{ansicht:'absolut'},vm,vm.map(x=>D(x.v-mi(x.k)))); }
    const st=['X','Y','Z'].flatMap(k=>['a','b','c'].map(q=>({k,g:k==='Z'?'H2':'H1',s:q,ac:z(200,900)}))), sj=k=>st.filter(x=>x.k===k);
    nu('stapelbalken-gruppen',{},st,[...['X','Y','Z'].map(k=>d(summe(sj(k),'ac'))),d(summe(st.filter(x=>x.g==='H1'),'ac')),d(summe(st,'ac'))]);
    nu('stapelbalken-anteil',{},st,['X','Y','Z'].map(k=>d(summe(sj(k),'ac'))));
    nu('marimekko-waagrecht',{},st,['X','Y','Z'].map(k=>d(summe(sj(k),'ac'))));
    nu('stapel-szenario',{klammern:'='},st,['X','Y','Z'].map(k=>d(summe(sj(k),'ac'))));
    /* Negative Werte: X mit einem negativen Teil, Z mit negativer Nettosumme. Summen netto und mit Stern, Anteile mit Vorzeichen, Z ohne Anteil */
    const mi=st.map(x=>({...x,g:'',ac:x.k==='X'&&x.s==='b'?-Math.round(x.ac/4):x.k==='Z'&&x.s!=='c'?-2*x.ac-900:x.ac})), mj=k=>mi.filter(x=>x.k===k), net=k=>summe(mj(k),'ac'), pos=k=>summe(mj(k).filter(x=>x.ac>0),'ac'), A=(x,k)=>de(x.ac/net(k)*100,1), alle=summe(mi,'ac');
    nu('stapel-flaechen',{},mi,[d(net('X'))+'*',d(net('Y')),d(net('Z'))+'*','* enthält negative Werte, nicht gezeichnet'],[d(net('X')),d(net('Z')),d(pos('X')),d(pos('X'))+'*']);
    nu('marimekko-waagrecht',{},mi,[d(net('X'))+'*',d(net('Y')),d(net('Z'))+'*',d(alle)+'*','* enthält negative Werte, nicht gezeichnet'],[d(net('X')),d(net('Z')),d(alle),d(pos('X'))+'*']);
    nu('stapelbalken-anteil',{},mi,[...mj('X').map(x=>A(x,'X')),...mj('Y').map(x=>A(x,'Y')),'n.a.',...['X','Y','Z'].map(k=>d(net(k))),d(alle)]);
    nu('stapel-szenario',{anteil:true},mi,[...mj('X').map(x=>A(x,'X')),'n.a.']);
  }
}
async function zahlen(b){
  let saat=7; const z=(a,b)=>{ saat=(saat*16807)%2147483647; return Math.round(a+(b-a)*(saat/2147483647)); };
  const pr=(v,r)=>r!==0&&v*r>=0?de((v-r)/Math.abs(r)*100,1,true)+'%':'n.a.', summe=(l,f)=>l.reduce((a,x)=>a+x[f],0);
  const L=[]; const nimm=(id,o,rows,erw)=>L.push({id,o,rows,erw});
  for(let r=0;r<4;r++){
    const n=5+r, kat=Array.from({length:n},(_,i)=>({k:'K'+(i+1),ac:z(200,900),ref:z(200,900),ref2:z(200,900)}));
    nimm('balken-varianz',{},kat.map(x=>({Kategorie:x.k,AC:x.ac,PL:x.ref,PY:x.ref2})),{werte:kat.map(x=>de(x.ac,0)),text:kat.flatMap(x=>[de(x.ac-x.ref,0,true)])});
    nimm('tabelle',{},kat.map(x=>({Kategorie:x.k,AC:x.ac,PL:x.ref,PY:x.ref2})),{zahl_ac:kat.map(x=>de(x.ac,0)).concat(de(summe(kat,'ac'),0)),zahl_pl:kat.map(x=>de(x.ref,0)).concat(de(summe(kat,'ref'),0)),text:[de(summe(kat,'ac')-summe(kat,'ref'),0,true)]});
    nimm('bruecke',{},kat.map(x=>({Kategorie:x.k,AC:x.ac,PL:x.ref})),{werte:[de(summe(kat,'ref'),0)].concat(kat.map(x=>de(x.ac-x.ref,0,true)),de(summe(kat,'ac'),0)+' ('+de(summe(kat,'ac')-summe(kat,'ref'),0,true)+')')});
    const zeit=Array.from({length:12},(_,i)=>({k:'M'+(i+1),v:z(200,900),fc:i>8,ref:z(200,900),py:z(200,900)}));
    nimm('saeulen-varianz',{},zeit.map(x=>({Periode:x.k,AC:x.fc?null:x.v,FC:x.fc?x.v:null,PL:x.ref,PY:x.py})),{werte:zeit.map(x=>de(x.v,0)),text:zeit.map(x=>de(x.v-x.ref,0,true))});
    nimm('delta-prozent',{},zeit.map(x=>({Periode:x.k,AC:x.fc?null:x.v,FC:x.fc?x.v:null,PY:Math.round(x.v*(0.7+0.05*(x.v%9)))})),{prozent:zeit.map(x=>{ const y=Math.round(x.v*(0.7+0.05*(x.v%9))); return pr(x.v,y); })});
    const lauf=zeit.reduce((a,x)=>a+x.v,0); nimm('z-diagramm',{},zeit.map(x=>({Periode:x.k,AC:x.fc?null:x.v,FC:x.fc?x.v:null,PY:x.py})),{text:[de(lauf,0),de(zeit[11].v,0)]});
    const bew=[['=Start',5000]].concat(zeit.map(x=>[x.k,x.v-550])), ende=5000+zeit.reduce((a,x)=>a+x.v-550,0); nimm('wasserfall',{},bew.concat([['=Ende',null]]).map(([k,v])=>({Periode:k,AC:v,FC:null})),{text:['5.000',de(ende,0)]});
    const u=z(5000,9000), m1=-z(1000,3000), p1=-z(500,1500), a1=-z(100,400); nimm('guv-wasserfall',{},[['Umsatz',u],['Material',m1],['=Rohertrag',null],['Personal',p1],['=EBITDA',null],['AfA',a1],['=EBIT',null]].map(([k,v])=>({Kategorie:k,AC:v})),{werte:[u,m1,u+m1,p1,u+m1+p1,a1,u+m1+p1+a1].map(x=>de(x,0))});
    const g=['A','B','C'].flatMap(G=>['x','y','q'].slice(0,2+(r%2)).map(k=>({G,k,ac:z(200,900),ref:z(200,900)}))), je=G=>g.filter(x=>x.G===G);
    nimm('tabelle-gruppen',{},g.map(x=>({Gruppe:x.G,Kategorie:x.k,AC:x.ac,PL:x.ref})),{zahl_ac:['A','B','C'].flatMap(G=>[de(summe(je(G),'ac'),0)].concat(je(G).map(x=>de(x.ac,0)))).concat(de(summe(g,'ac'),0))});
    nimm('stapel-balken',{},g.map(x=>({Periode:x.G,Serie:x.k,AC:x.ac})),{summen:['A','B','C'].map(G=>de(summe(je(G),'ac'),0))});
    nimm('kennzahlenbaum',{},g.map(x=>({Gruppe:x.G,Kategorie:x.k,AC:x.ac,PL:x.ref})),{text:[de(summe(g,'ac'),0),pr(summe(g,'ac'),summe(g,'ref'))].concat(['A','B','C'].map(G=>pr(summe(je(G),'ac'),summe(je(G),'ref'))))});
    nimm('kpi',{},[{AC:kat[0].ac,PL:kat[0].ref,PY:kat[0].ref2}],{wert:[de(kat[0].ac,0)],text:[pr(kat[0].ac,kat[0].ref),pr(kat[0].ac,kat[0].ref2),de(kat[0].ac-kat[0].ref,0,true)]});
    /* Restzeile: 40 Zeilen, Summe aller Beschriftungen bleibt die Gesamtsumme */
    const lang=Array.from({length:40},(_,i)=>({k:'P'+i,ac:z(200,900),ref:z(200,900)})); nimm('balken',{referenz:'PL'},lang.map(x=>({Kategorie:x.k,AC:x.ac,PL:x.ref})),{gesamt:summe(lang,'ac')});
    nimm('pareto',{},kat.map(x=>({Kategorie:x.k,AC:x.ac})),{werte:kat.map(x=>x.ac).sort((a,b)=>b-a).map(x=>de(x,0)),anteil:(()=>{ let k=0; const s=summe(kat,'ac'); return kat.map(x=>x.ac).sort((a,b)=>b-a).map(x=>Math.round((k+=x)/s*100-1e-9)+'%'); })()});
  }
  blattzahlen(nimm,z,pr,summe);
  await parallel(b,L.filter(x=>ids.includes(x.id)),async(p,{id,o,rows,erw})=>{ geprueft++; const e=await p.evaluate(([s])=>zeichne(s,1280,720,null,{}),[CKD.vega(id,Object.assign({nachkomma:0,einheit:1},o,id==='delta-prozent'||id==='kpi'||id==='kennzahlenbaum'?{}:{}),libs.vegaLite,rows)]); if(e.err) return F(id,'Zahlen:',e.err);
    const n=x=>x.replace(/\s+/g,' ').replace(/-/g,'−'), nach=k=>e.T.slice().sort((a,b)=>id==='pareto'?a.t-b.t:0).filter(t=>t.n===k||t.n.replace(/_\d+$/,'')===k).map(t=>n(t.s));
    for(const k in erw){ if(k==='gesamt'){ const s=nach('werte').map(t=>+t.replace(/\./g,'').replace('−','-')).reduce((a,x)=>a+x,0); if(s!==erw.gesamt) F(id,'Restzeile: Summe',s,'statt',erw.gesamt); }
      else if(k==='text'){ const alle=e.T.map(t=>n(t.s)); for(const t of erw.text) if(!alle.includes(t)) F(id,'Zahl fehlt:',t,'in',alle.slice(3,40).join(' ')); }
      else if(k==='ohne'){ const alle=e.T.map(t=>n(t.s)); for(const t of erw.ohne) if(alle.includes(t)) F(id,'gehört nicht ins Bild:',t); }
      else if(k==='prozent'){ const alle=e.T.map(t=>n(t.s)).filter(t=>/%$|n\.a\./.test(t)&&!/Δ/.test(t)); if(JSON.stringify(alle)!==JSON.stringify(erw.prozent)) F(id,'Prozent',alle.join(' '),'statt',erw.prozent.join(' ')); }
      else if(JSON.stringify(nach(k))!==JSON.stringify(erw[k])) F(id,k+':',nach(k).join(' '),'statt',erw[k].join(' ')); } });
}

/* --- Fachregeln, je Fall eine unabhängige Erwartung --- */
async function regeln(b){
  const M=['Jan','Feb','Mrz','Apr','Mai','Jun','Jul','Aug','Sep','Okt','Nov','Dez'], L=[], nimm=(name,id,o,rows,W,H,ok)=>L.push({name,id,o,rows,W,H,ok});
  const T=(e,n)=>e.T.filter(t=>t.n.replace(/_\d+$/,'')===n).sort((a,b)=>Math.round(a.t-b.t)||a.l-b.l).map(t=>t.s), I=(e,n)=>e.I.filter(t=>t.n.replace(/_\d+$/,'')===n), hat=(e,s)=>e.T.some(t=>t.s===s), zahl=s=>+s.replace(/\./g,'').replace(',','.').replace('−','-');
  /* Power BI entfernt Zeilen, in denen jede Kennzahl leer ist: im Beispiel darf es keine geben */
  for(const id of ids) for(const sprache of ['de','en']){ geprueft++; const o=Object.assign({},demo(id),{sprache}), num=CKD.felder(id,o).filter(f=>f.typ==='numeric').map(f=>f.name), leer=CKD.beispiel(id,o).filter(r=>num.every(n=>r[n]===null||r[n]===undefined)).length; if(leer) F(`${id} [${sprache}]:`,leer+' Beispielzeilen ohne Wert'); }
  /* Leere Summen und Margen ergeben dasselbe Bild wie gelieferte */
  for(const id of ['guv-kaskaden','guv-ausblick','guv-tabelle','guv-tabelle-wasserfall','wasserfall'].filter(x=>ids.includes(x))){ const num=CKD.felder(id,{}).filter(f=>f.typ==='numeric').map(f=>f.name), voll=CKD.beispiel(id,{}), ohne=voll.map(r=>{ const k=Object.values(r).find(x=>typeof x==='string'), q=Object.assign({},r); if(/^[=%]/.test(k)&&k!=='=Bestand') num.forEach(n=>q[n]=null); return q; }); const bild={}, passt=(k,a)=>e=>{ bild[k]=e.T.map(t=>t.s).sort().join('|'); return bild[k].length>50&&(bild[a]===undefined||bild[a]===bild[k]); };
    nimm(id+' mit Summen',id,{},voll,900,520,passt('voll','ohne')); nimm(id+' ohne Summen',id,{},ohne,900,520,passt('ohne','voll')); }
  /* Name der vergrößerten Skala bleibt in der Monatsfläche, bei Enge kurz */
  for(const [W,H] of [[242,165],[300,220],[460,300],[900,520]]) nimm('Skalenhinweis bleibt links der Jahressäule '+W,'saeulen-bruecke',{},CKD.beispiel('saeulen-bruecke',{}),W,H,e=>{ const h=e.T.filter(t=>/Skala ×/.test(t.s)), j=e.T.filter(t=>t.s==='419'); return !h.length||j.length>0&&h[0].l+h[0].s.length*4<Math.min(...j.map(t=>t.l)); });
  /* Auswahl: Summe bleibt kräftig, abgewählte Zeile blass; Klickflächen ohne Zeilenkennung */
  const kat=[['A',900,800],['B',500,600],['C',300,280],['D',200,210]].map(([Kategorie,AC,PL],i)=>({Kategorie,AC,PL,PY:PL-10,__selected__:i===1?'on':'off',__row__:i}));
  nimm('Summe nicht blass','tabelle',{},kat,640,360,e=>{ const z=Object.fromEntries(I(e,'zeilen').map(x=>[x.t,x.o])); return z.Summe===1&&z.B===1&&z.A===0.3; });
  nimm('Summe ohne Zeilenkennung','tabelle',{},kat,640,360,e=>{ const a=I(e,'auswahl'); return a.length===2&&a.every(x=>!('__row__' in x.d)&&!('Kategorie' in x.d)); });
  const gr=kat.map((x,i)=>Object.assign({},x,{Gruppe:i<2?'G1':'G2',__selected__:i<2?'on':'off'}));
  nimm('Gruppe wählt ihre Zeilen','tabelle-gruppen',{},gr,640,360,e=>{ const a=I(e,'auswahl').map(x=>x.d.Gruppe), z=Object.fromEntries(I(e,'zeilen').map(x=>[x.t,x.o])); return a.filter(Boolean).sort().join()==='G1,G2'&&a.length===4&&z.G1===1&&z.G2===0.3&&z.Summe===1; });
  nimm('KPI nie blass','kpi',{},kat.map(x=>Object.assign({},x,{__selected__:'off'})),400,240,e=>I(e,'wert').every(x=>x.o===1&&!('__row__' in x.d))&&hat(e,'1.900'));
  nimm('Brücke: Start und Ende kräftig','bruecke',{},kat,640,360,e=>{ const z=Object.fromEntries(I(e,'zeilen').map(x=>[x.t,x.o])); return z.PL===1&&z.AC===1&&z.A===0.3; });
  /* gleitende Summe */
  const mon=n=>Array.from({length:n},(_,i)=>({Periode:'P'+i,AC:100+i,FC:null,PY:90+i}));
  nimm('Z mit 6 Monaten ohne gleitende Linie','z-diagramm',{},mon(6),900,500,e=>!I(e,'gleitend').length&&!hat(e,'12 M gleitend')&&hat(e,'615'));
  nimm('Z mit 15 Monaten: Summe der letzten zwölf','z-diagramm',{},mon(15),900,500,e=>hat(e,String(Array.from({length:12},(_,i)=>103+i).reduce((a,x)=>a+x,0)).replace(/(\d)(\d{3})$/,'$1.$2'))&&hat(e,'kumuliert 1.605'));
  nimm('Z: Referenz bleibt PY','z-diagramm',{referenz:'PL'},mon(12),900,500,e=>hat(e,'12 M gleitend'));
  /* Datum */
  const dat=l=>l.map((d,i)=>({Periode:{datum:d},AC:10+i,FC:null,PY:9+i}));
  nimm('Datum: Monate deutsch','saeulen',{},dat(['2026-04-01','2026-05-01','2026-06-01']),640,360,e=>T(e,'perioden').join()==='Apr 26,Mai 26,Jun 26');
  nimm('Datum: Monatsende','saeulen',{},dat(['2026-04-30','2026-05-31','2026-06-30']),640,360,e=>T(e,'perioden').join()==='Apr 26,Mai 26,Jun 26');
  nimm('Datum: Jahre','saeulen',{},dat(['2024-01-01','2025-01-01','2026-01-01']),640,360,e=>T(e,'perioden').join()==='2024,2025,2026');
  nimm('Datum: Tage','saeulen',{},dat(['2026-05-04','2026-05-05','2026-05-06']),640,360,e=>T(e,'perioden').join()==='04.05.,05.05.,06.05.');
  nimm('Datum: Matrix trennt Tage','heatmap',{},['2026-05-04','2026-05-05'].flatMap(d=>['x','y'].map((s,i)=>({Periode:{datum:d},Serie:s,AC:5+i}))),640,360,e=>T(e,'spalten').join()==='04.05.,05.05.');
  /* Wasserfall: gerechneter Endbestand ist Forecast */
  nimm('Endbestand als Forecast','wasserfall',{},[['=A',100,null],['Jan',10,null],['Feb',null,5],['=E',null,null]].map(([Periode,AC,FC])=>({Periode,AC,FC})),640,360,e=>I(e,'bestand_fc').length>0&&I(e,'bestand').length===1&&hat(e,'115'));
  nimm('Endbestand als Ist','wasserfall',{},[['=A',100,null],['Jan',10,null],['=E',null,null]].map(([Periode,AC,FC])=>({Periode,AC,FC})),640,360,e=>!I(e,'bestand_fc').length&&I(e,'bestand').length===2&&hat(e,'110'));
  /* Restzeile: die kleinsten Beträge, auch wenn sie nicht am Ende stehen */
  const v40=Array.from({length:40},(_,i)=>({Kategorie:'P'+i,AC:100+(i*37)%40*10,PY:90})), gross=v40.slice().sort((a,b)=>b.AC-a.AC);
  nimm('Restzeile fasst die kleinsten zusammen','balken',{},v40,640,360,e=>{ const z=T(e,'zeilen'), n=z.length-1; return z[n]===`Übrige (${40-n})`&&n>5&&gross.slice(0,n).every(x=>z.includes(x.Kategorie))&&T(e,'werte').map(zahl).reduce((a,x)=>a+x,0)===v40.reduce((a,x)=>a+x.AC,0); });
  nimm('Restzeile vor der Summe','tabelle',{},v40.map(x=>({...x,PL:x.PY})),900,360,e=>{ const z=T(e,'zeilen'); return z[z.length-1]==='Summe'&&/^Übrige/.test(z[z.length-2]); });
  nimm('Sortierung nach Abweichung: ohne Referenz ans Ende','balken',{sortierung:'abweichung'},[['A',10,null],['B',10,9],['C',10,3]].map(([Kategorie,AC,PY])=>({Kategorie,AC,PY})),640,360,e=>T(e,'zeilen').join()==='C,B,A');
  /* GuV */
  const guv=[['Umsatz',1000],['Material',-400],['=Rohertrag',null],['Personal',-200],['Miete',-30],['Reise',-20],['Porto',-10],['=EBITDA',null],['AfA',-50],['=EBIT',null]].map(([Kategorie,AC])=>({Kategorie,AC,PL:AC}));
  nimm('GuV klein: Ergebnis bleibt und stimmt','guv-wasserfall',{},guv,240,130,e=>{ const z=T(e,'zeilen'), w=T(e,'werte'); return z.includes('EBIT')&&z.includes('EBITDA')&&w[z.indexOf('EBIT')]==='290'&&w[z.indexOf('EBITDA')]==='340'; });
  nimm('GuV mittel: Posten je Abschnitt zusammengefasst','guv-wasserfall',{},guv,640,120,e=>{ const z=T(e,'zeilen'), w=T(e,'werte'), r=z.filter(x=>/^Übrige/.test(x)); return z[0]==='Umsatz'&&r.length>0&&z.every((x,i)=>!/^Übrige/.test(x)||['Rohertrag','EBITDA','EBIT'].includes(z[i+1]))&&w[z.indexOf('EBIT')]==='290'&&w.map(zahl).filter((x,i)=>!['Rohertrag','EBITDA','EBIT'].includes(z[i])).reduce((a,x)=>a+x,0)===290; });
  /* Projektplan, Einheit, Quoten */
  nimm('Fortschritt 1 von 100 ist nicht fertig','projektplan',{stichtag:'2026-06-01'},[[1,'a'],[80,'b']].map(([Fortschritt,Vorgang])=>({Phase:'P',Vorgang,Beginn:'2026-05-01T00:00',Ende:'2026-07-01T00:00',Fortschritt})),640,360,e=>{ const f=I(e,'fertig').map(x=>x.w); return f.length===2&&f[0]<f[1]/50; });
  nimm('Feste Einheit ist gekennzeichnet','balken',{einheit:1e6},[{Kategorie:'A',AC:5e6,PY:4e6}],640,360,e=>/ M$/.test(T(e,'werte')[0]));
  nimm('Quote in Prozentpunkten','kpi-status',{},[['Marge in Prozent',11.2,11.6],['Neukunden',110,100]].map(([Kennzahl,AC,PL])=>({Kennzahl,AC,PL})),640,360,e=>T(e,'prozent').join()==='−0,4 pp,+10,0%'&&I(e,'abw_prozent').length===1);
  await parallel(b,L.filter(x=>ids.includes(x.id)),async(p,{name,id,o,rows,W,H,ok})=>{ geprueft++;
    const e=await p.evaluate(async([s,W,H,r])=>{ r=r.map(z=>{ z=Object.assign({},z); for(const k in z) if(z[k]&&z[k].datum) z[k]=new Date(z[k].datum+'T00:00'); return z; }); const e=await zeichne(s,W,H,r,{}); if(e.err) return e; e.I=[]; const geh=(m)=>(m.items||[]).forEach(i=>{ if(i.items) i.items.forEach(geh); else if(m.name) e.I.push({n:m.name.replace(/_marks$/,''),t:i.text===undefined?null:String(i.text),o:i.opacity===undefined?1:i.opacity,w:i.width||0,d:Object.fromEntries(Object.keys(i.datum||{}).filter(k=>!/^_[a-z]/.test(k)).map(k=>[k,i.datum[k]]))}); }); geh(window.v.scenegraph().root); return e; },[CKD.vega(id,Object.assign({nachkomma:id==='kpi-status'?-1:0},o),libs.vegaLite,false),W,H,rows]);
    if(e.err) return F('Regel „'+name+'“:',e.err); let g=false; e.T.forEach(t=>t.s=t.s.replace(/-/g,'−')); try{ g=ok(e); }catch(x){ F('Regel „'+name+'“:',x); return; } if(!g) F('Regel „'+name+'“ verletzt:',e.T.map(t=>t.s).slice(0,40).join(' | ')); });
}

(async()=>{ const t0=Date.now(); if(soll('schema')) schema();
  if(['regeln','formate','raender','flaechen','zahlen'].some(soll)){ const b=await playwright().chromium.launch(); if(soll('regeln')) await regeln(b); if(soll('zahlen')) await zahlen(b); if(soll('formate')) await formate(b); if(soll('raender')) await raender(b); if(soll('flaechen')) await flaechen(b); await b.close(); }
  if(process.argv.includes('--alle-hinweise')) hinweise.forEach(x=>console.log('  Hinweis',x)); fehler.forEach(x=>console.log('  FEHLER',x));
  console.log(`${teil.join(', ')||'alles'}: ${geprueft} Prüfungen, ${fehler.length} Fehler, ${hinweise.length} Hinweise, ${((Date.now()-t0)/1000).toFixed(0)} s`); process.exit(fehler.length?1:0); })();
