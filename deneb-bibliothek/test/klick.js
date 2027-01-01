/* Klickt jede sichtbare Beschriftung und jede Klickfläche an und löst den Klick so auf, wie Deneb 2.0.1 es tut
   (packages/powerbi-host/src/lib/interactivity/data-point.ts): erst Zeilennummer, dann Vergleich der Quellfelder.
   Erwartung: Eine Kategorie wählt genau ihre Zeilen, Summen und Übrige heben die Auswahl auf.

   node deneb-bibliothek/test/klick.js [--typ a,b] */
'use strict';
const fs=require('fs'), path=require('path'), CKD=require('../src/alle.js'), V=path.join(__dirname,'../../assets/js/vendor')+'/';
const pw=require(process.env.PW||path.join(require('child_process').execSync('npm root -g').toString().trim(),'playwright'));
const lies=f=>fs.readFileSync(V+f,'utf8'), w={exports:{}}, m={exports:{}}; new Function('module','exports',lies('vega-6.4.0.min.js'))(w,w.exports); new Function('module','exports','require',lies('vega-lite-6.4.3.min.js'))(m,m.exports,()=>w.exports);
const i=process.argv.indexOf('--typ'), ids=i>0?process.argv[i+1].split(','):CKD.REIHE;

/* Nachbildung der Auflösung in Deneb */
function aufloesen(d, zeilen, felder){
  const r=d.__row__; if(Number.isInteger(r)&&r>=0&&r<zeilen.length) return [r];
  const passt=f=>{ const k=f.filter(x=>x.name in d); return zeilen.map((z,n)=>n).filter(n=>k.every(x=>{ const a=x.typ==='numeric'?parseFloat(d[x.name]):d[x.name], b=zeilen[n][x.name]; return a instanceof Date||b instanceof Date?+new Date(a)===+new Date(b):a===b; })); };
  let l=passt(felder); if(!l.length) l=passt(felder.filter(x=>x.art!=='measure')); return l.length===zeilen.length?[]:l;
}
(async()=>{ const b=await pw.chromium.launch(), schlange=ids.slice(); let n=0, fehler=0;
  await Promise.all(Array.from({length:4},async()=>{ const p=await b.newPage(); await p.setContent('<div id=c></div>'); await p.addScriptTag({content:lies('vega-6.4.0.min.js')});
    for(let id;id=schlange.shift();){ const o=Object.assign({},CKD.TYPEN[id].demo), F=CKD.felder(id,o), roh=CKD.beispiel(id,o), zeilen=roh.map((z,k)=>Object.assign({},z,{__row__:k,__selected__:'neutral'}));
      for(const [W,H] of [[900,500],[420,260]]){
        const t=await p.evaluate(async([s,W,H])=>{ const c=document.querySelector('#c'); c.textContent=''; c.style.cssText=`width:${W}px;height:${H}px`; const v=new vega.View(vega.parse(s),{renderer:'svg',container:'#c'}); await v.width(W).height(H).runAsync(); const T=[], g=v.scenegraph().root;
          /* oberstes Element unter einem Punkt, wie beim echten Klick */
          const svg=document.querySelector('#c svg'), box=svg.getBoundingClientRect();
          const oben=(x,y)=>{ const e=document.elementFromPoint(x,y); return e&&e.__data__?e.__data__:null; };
          const datum=it=>{ const d=(it&&it.datum)||{}; return Object.fromEntries(Object.entries(d).map(([k,x])=>[k,x instanceof Date?{datum:+x}:x])); };
          document.querySelectorAll('#c svg text').forEach(e=>{ const r=e.getBoundingClientRect(); if(!e.textContent||!r.width) return; const it=oben(r.x+r.width/2,r.y+r.height/2); T.push({s:(e.__data__&&e.__data__.text!=null?String(e.__data__.text):e.textContent),name:it&&it.mark&&it.mark.name||'',d:datum(it)}); });
          return T; },[CKD.vega(id,o,m.exports,zeilen),W,H]);
        for(const x of t){ for(const k in x.d) if(x.d[k]&&x.d[k].datum) x.d[k]=new Date(x.d[k].datum); if(!x.name) continue; n++;
          const l=aufloesen(x.d,zeilen,F), s=x.s.replace(/^[=+\-−] ?/,''), txt=F.filter(f=>f.typ==='text'), soll=txt.map(f=>zeilen.map((z,k)=>k).filter(k=>String(zeilen[k][f.name]).replace(/^[=+\-−] ?/,'')===s)).find(a=>a.length);
          const wo=id+' '+W+'×'+H+' „'+x.s+'“ ('+x.name+')', melde=q=>{ fehler++; console.log('  FEHLER '+wo+': '+q); };
          if(/^(Übrige \(|Summe$|Gesamt$|\+ \d)/.test(x.s)||/^kopf/.test(x.name)){ if(l.length) melde('wählt '+l.length+' Zeilen, sollte die Auswahl aufheben'); }
          else if(soll&&soll.length<zeilen.length&&!(l.length&&l.every(k=>soll.includes(k)))) melde('wählt '+(l.length?l.slice(0,4).map(k=>txt.map(f=>zeilen[k][f.name]).join('/')).join(', '):'nichts')); } } } }));
  await b.close(); console.log(`klick: ${n} Klicks, ${fehler} Fehler`); process.exit(fehler?1:0); })();
