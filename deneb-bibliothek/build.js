#!/usr/bin/env node
/* Baut die Dateien der Bibliothek.
   node deneb-bibliothek/build.js                      Deneb-Vorlagen (de, en) nach vorlagen/ und manifest.json
   node deneb-bibliothek/build.js --alles ZIEL         zusätzlich Vega-Lite, Vega und HTML je Typ nach ZIEL
   Optionen: --typ saeulen,balken  --sprache en  --referenz PL  --palette klassisch                              */
const fs=require('fs'), path=require('path'), CKD=require('./src/alle.js'), H=__dirname, V=path.join(H,'..','assets','js','vendor');
const arg=n=>{ const i=process.argv.indexOf('--'+n); return i<0?undefined:process.argv[i+1]; };
const STAND='2026-12-29T00:00:00.000Z';   /* fester Zeitstempel: Neubau ohne Änderung ergibt keine Änderung */
const schreib=(p,t)=>{ fs.mkdirSync(path.dirname(p),{recursive:true}); fs.writeFileSync(p,t); };
const ids=arg('typ')?arg('typ').split(','):CKD.REIHE;
const ziel=arg('alles');
if(!ziel){
  const liste=[];
  for(const id of ids){ const d=CKD.TYPEN[id];
    for(const sp of ['de','en']) schreib(path.join(H,'vorlagen',sp,id+'.deneb.json'), JSON.stringify(CKD.denebTemplate(id,{sprache:sp},{stand:STAND}),null,1)+'\n');
    liste.push({id,gruppe:d.gruppe,name:d.name,info:d.info,felder:CKD.felder(id).map(f=>({name:f.name,typ:f.typ,art:f.art,info:f.info})),deneb:{de:`vorlagen/de/${id}.deneb.json`,en:`vorlagen/en/${id}.deneb.json`}}); }
  if(!arg('typ')) schreib(path.join(H,'manifest.json'),JSON.stringify({name:'ChartKitchen für Deneb',deneb:'2.x (Template metaVersion 2)',vegaLite:'6.4.3',vega:'6.4.0',typen:liste},null,1)+'\n');
  console.log(ids.length+' Typen, Deneb-Vorlagen de und en gebaut');
} else {
  const lies=f=>fs.readFileSync(path.join(V,f),'utf8'), int=fs.readdirSync(V).find(f=>/^vega-interpreter/.test(f)), m={exports:{}}, w={exports:{}};
  new Function('module','exports','self',lies('vega-6.4.0.min.js'))(w,w.exports,globalThis);
  new Function('module','exports','require',lies('vega-lite-6.4.3.min.js'))(m,m.exports,()=>w.exports);
  const libs={vega:lies('vega-6.4.0.min.js'),interpreter:lies(int),vegaLite:m.exports}, o={}; for(const k of ['sprache','referenz','palette']) if(arg(k)) o[k]=arg(k);
  for(const id of ids){ const p=path.resolve(ziel,id), op=Object.assign({},CKD.TYPEN[id].demo,o); if(o.referenz&&!CKD.TYPEN[id].vorgabe.referenz) delete op.referenz;
    const od=Object.assign({},op); for(const k in CKD.TYPEN[id].demo||{}) delete od[k];   /* Beispielvorgaben gehören nicht in die Deneb-Vorlage */
    schreib(p+'.deneb.json',JSON.stringify(CKD.denebTemplate(id,od,{stand:STAND}),null,1)); schreib(p+'.vl.json',JSON.stringify(CKD.vegaLite(id,op),null,1)); schreib(p+'.vg.json',JSON.stringify(CKD.vega(id,op,libs.vegaLite),null,1)); schreib(p+'.html',CKD.html(id,op,libs)); }
  console.log(ids.length+' Typen als Deneb, Vega-Lite, Vega und HTML nach '+path.resolve(ziel));
}
