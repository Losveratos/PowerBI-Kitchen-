/* Ausgaben: Vega-Lite-Datei, reines Vega, eigenständige HTML-Datei, Prompt.
   Die Bibliotheken werden übergeben, damit derselbe Code in Node und im Browser läuft. */
(function(root){
'use strict';
const CKD=root.CKD;
const kopie=o=>JSON.parse(JSON.stringify(o));
/* Vega-Lite mit eingebetteten Daten (daten:false lässt nur den benannten Datensatz stehen) */
CKD.vegaLite=function(id,opt,daten){ const s=CKD.spec(id,opt); if(daten!==false) s.data={name:'dataset',values:daten||CKD.beispiel(id,opt)}; return s; };
/* Kompiliertes Vega: für Hosts, die nur Vega kennen. Feste Größen kommen aus dem Container. */
CKD.vega=function(id,opt,vegaLite,daten){
  const s=CKD.vegaLite(id,opt,daten), stumm={level(){return this},error(...a){throw new Error(a.join(' '));},warn(){return this},info(){return this},debug(){return this}};
  const v=vegaLite.compile(s,{logger:stumm}).spec; v.description=s.description; return v;
};
const huelle=t=>String(t).replace(/<\/(script)/gi,'<\\/$1');
const attr=t=>String(t).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
const jsonHtml=o=>JSON.stringify(o).replace(/</g,'\\u003c').replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029');
/* Laufzeit der HTML-Datei. Wird als Text eingebettet, deshalb ohne Bezüge nach außen. */
function laufzeit(){
  var lies=function(id){ return JSON.parse(document.getElementById(id).textContent); };
  var ort=document.getElementById('ck'), tip=document.getElementById('ck-tip'), spec=lies('ck-spec'), en=document.documentElement.lang==='en';
  var ansicht=new vega.View(vega.parse(spec,null,{ast:true}),{expr:vega.expressionInterpreter,renderer:'svg',container:ort,logLevel:vega.Error});
  ansicht.tooltip(function(h,ereignis,item,wert){
    if(!wert||typeof wert!=='object'){ tip.hidden=true; return; }
    tip.textContent=''; Object.keys(wert).forEach(function(k){ if(wert[k]===''||wert[k]===null) return; var z=document.createElement('div'),b=document.createElement('b'); z.textContent=k+' '; b.textContent=wert[k]; z.appendChild(b); tip.appendChild(z); });
    tip.hidden=false; var r=tip.getBoundingClientRect(); tip.style.left=Math.max(0,Math.min(innerWidth-r.width-4,ereignis.clientX+12))+'px'; tip.style.top=Math.max(0,Math.min(innerHeight-r.height-4,ereignis.clientY+12))+'px';
  });
  function tabelle(zeilen){ var t=document.getElementById('ck-tabelle'); t.textContent=''; if(!zeilen.length) return; var sp=Object.keys(zeilen[0]); var kopf=t.insertRow(); sp.forEach(function(s){ var h=document.createElement('th'); h.textContent=s; kopf.appendChild(h); }); zeilen.slice(0,500).forEach(function(z){ var r=t.insertRow(); sp.forEach(function(s){ r.insertCell().textContent=z[s]==null?'':z[s]; }); }); }
  function setData(zeilen){
    if(!Array.isArray(zeilen)) throw new Error(en?'setData expects an array of rows':'setData erwartet eine Liste von Zeilen');
    zeilen=zeilen.filter(function(z){ return z&&typeof z==='object'; }).map(function(z){ return Object.assign({},z); }); tabelle(zeilen);
    return ansicht.data('dataset',zeilen).runAsync();
  }
  function setParam(name,wert){ return ansicht.signal(name,wert).runAsync(); }
  var warte=0; function groesse(){ cancelAnimationFrame(warte); warte=requestAnimationFrame(function(){ var w=ort.clientWidth,h=ort.clientHeight; if(w&&h) ansicht.signal('width',w).signal('height',h).runAsync(); }); }
  if(window.ResizeObserver) new ResizeObserver(groesse).observe(ort); else addEventListener('resize',groesse);
  /* Daten von der einbettenden Seite: postMessage({type:'chartkitchen-daten', rows:[…]}) */
  addEventListener('message',function(e){ if(e.source!==parent||!e.data||e.data.type!=='chartkitchen-daten'||!Array.isArray(e.data.rows)) return; setData(e.data.rows); });
  window.ChartKitchen={setData:setData,setParam:setParam,view:ansicht};
  setData(lies('ck-daten')); if(document.fonts&&document.fonts.ready) document.fonts.ready.then(function(){ ansicht.runAsync(); });
}
/* libs: {vega, interpreter} als Quelltext, vegaLite als Objekt */
CKD.html=function(id,opt,libs,daten){
  const o=CKD.optionen(id,opt), def=CKD.TYPEN[id], rows=daten||CKD.beispiel(id,opt), v=CKD.vega(id,opt,libs.vegaLite,false), en=o.sprache==='en', titel=[o.titel1,typeof o.titel2==='string'?o.titel2:'',o.titel3].filter(Boolean).join(' · ')||def.name[o.sprache];
  const felder=CKD.felder(id,opt).map(f=>f.name).join(', ');
  return `<!doctype html>
<html lang="${en?'en':'de'}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<!-- ${en?'No network access, no eval: everything is inside this file.':'Kein Netzabruf, kein eval: alles steckt in dieser Datei.'} -->
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; base-uri 'none'; form-action 'none'">
<title>${attr(titel)}</title>
<style>
html,body{height:100%;margin:0;background:${o.hintergrund?'#fff':'transparent'};font-family:Arial,Helvetica,sans-serif}
#ck{position:absolute;inset:0;overflow:hidden}
#ck-tip{position:fixed;z-index:2;pointer-events:none;background:#262626;color:#fff;font-size:12px;line-height:1.45;padding:6px 9px;border-radius:3px;white-space:nowrap}
#ck-tip[hidden]{display:none}
.nur-vorlesen{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
</style>
</head>
<body>
<div id="ck" role="img" aria-label="${attr(def.name[o.sprache]+': '+titel)}"></div>
<div id="ck-tip" hidden></div>
<div class="nur-vorlesen"><table id="ck-tabelle"></table></div>
<!-- ${en?'Your data goes here. Fields':'Hier stehen Ihre Daten. Felder'}: ${attr(felder).replace(/--/g,'- -')} -->
<script type="application/json" id="ck-daten">
${jsonHtml(rows).replace(/\},\{/g,'},\n{')}
</script>
<script type="application/json" id="ck-spec">${jsonHtml(v)}</script>
<script>/* Vega 6.4.0, BSD-3-Clause, vega.github.io */
${huelle(libs.vega)}</script>
<script>/* vega-interpreter, BSD-3-Clause */
${huelle(libs.interpreter)}</script>
<script>(${huelle(laufzeit.toString())})();</script>
</body>
</html>
`; };
/* Prompt für Copilot-Visuals (z. B. Real-Time-Dashboards), die HTML selbst erzeugen */
CKD.prompt=function(id,opt){
  const o=CKD.optionen(id,opt), def=CKD.TYPEN[id], f=CKD.felder(id,opt), en=o.sprache==='en';
  return en?`Create a custom HTML visual: ${def.name.en}. ${def.info.en}
Fields from the query: ${f.map(x=>`"${x.name}" (${x.typ==='numeric'?'number':x.typ==='dateTime'?'date':'text'})`).join(', ')}.
Rules: draw with inline SVG, no external scripts, fonts or network calls. Compute every position from the current tile size and redraw on resize. Value axis starts at zero, no gridlines, label values directly.
Notation: AC solid #404040, PY solid #B3B3B3, PL white with #404040 outline, FC white with diagonal #404040 hatching and outline. Variances: favourable #1E8F9E, unfavourable #D64541, positive numbers with a plus sign. Base and variance share the same scale.
Title in three lines top left: who, what (bold), when. Hide labels that would overlap; keep first, last, minimum and maximum. Show a short note when there is no data.`
  :`Erstelle ein eigenes HTML-Visual: ${def.name.de}. ${def.info.de}
Felder aus der Abfrage: ${f.map(x=>`„${x.name}“ (${x.typ==='numeric'?'Zahl':x.typ==='dateTime'?'Datum':'Text'})`).join(', ')}.
Regeln: Zeichne mit eingebettetem SVG, ohne fremde Skripte, Schriften oder Netzabrufe. Berechne jede Position aus der aktuellen Kachelgröße und zeichne bei Größenänderung neu. Die Werteachse beginnt bei null, keine Gitterlinien, Werte direkt beschriften.
Notation: AC gefüllt #404040, PY gefüllt #B3B3B3, PL weiß mit Rand #404040, FC weiß mit diagonaler Schraffur #404040 und Rand. Abweichungen: gut #1E8F9E, schlecht #D64541, positive Zahlen mit Pluszeichen. Basis und Abweichung teilen sich dieselbe Skala.
Titel dreizeilig oben links: wer, was (fett), wann. Beschriftungen, die sich überlappen würden, weglassen; Anfang, Ende, Minimum und Maximum behalten. Ohne Daten einen kurzen Hinweis zeigen.`; };
if(typeof module!=='undefined'&&module.exports) module.exports=CKD;
})(typeof globalThis!=='undefined'?globalThis:this);
