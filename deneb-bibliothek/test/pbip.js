/* Baut ein Power-BI-Projekt, in dem jede Vorlage der Bibliothek einmal in Deneb liegt, mit gebundenen Feldern
   und eigenen Testdaten je Typ. Zum Öffnen in Power BI Desktop und für pbir desktop screenshot.

   node deneb-bibliothek/test/pbip.js ZIELORDNER [de|en]

   Die Vorlage wird so eingesetzt, wie Deneb es beim Import tut: Platzhalter gegen Feldnamen getauscht. */
'use strict';
const fs=require('fs'), path=require('path'), CKD=require('../src/alle.js');
const ziel=process.argv[2], sprache=process.argv[3]||'de'; if(!ziel){ console.error('Zielordner fehlt'); process.exit(1); }
const NAME='Deneb-Bibliothek', GUID='deneb7E15AEF80B9E4D4F8E12924291ECE89A';
const S='https://developer.microsoft.com/json-schemas/fabric/';
const schreib=(p,t)=>{ const f=path.join(ziel,p); fs.mkdirSync(path.dirname(f),{recursive:true}); fs.writeFileSync(f, typeof t==='string'?t:JSON.stringify(t,null,2)); };
const lit=v=>({expr:{Literal:{Value:typeof v==='string' ? "'"+v.replace(/'/g,"''")+"'" : typeof v==='number' ? v+'D' : String(v)}}});
const uuid=n=>{ const h=require('crypto').createHash('md5').update(n).digest('hex'); return `${h.slice(0,8)}-${h.slice(8,12)}-4${h.slice(13,16)}-a${h.slice(17,20)}-${h.slice(20,32)}`; };
const q=n=>/^[A-Za-z_][A-Za-z0-9_]*$/.test(n)?n:"'"+n.replace(/'/g,"''")+"'";
const M=v=>v===null||v===undefined?'null':typeof v==='number'?String(v):typeof v==='boolean'?String(v):'"'+String(v).replace(/"/g,'""')+'"';

const tabellen=[], sichten={};
for(const id of CKD.REIHE){
  const opt=Object.assign({}, CKD.TYPEN[id].demo||{}, {sprache}), F=CKD.felder(id,opt), D=CKD.beispiel(id,opt), T='D_'+id.replace(/-/g,'_');
  const spalten=F.map(f=>{ const w=D.map(z=>z[f.name]).filter(v=>v!==null&&v!==undefined);
    const typ=f.typ==='dateTime'?'dateTime':f.typ==='bool'?'boolean':w.length&&w.every(v=>typeof v==='number')?'double':'string'; return {name:f.name, typ, art:f.art}; });
  const extra=[]; /* Reihenfolge der Beispieldaten über eine Sortierspalte je Textspalte, wie in einem echten Modell */
  for(const s of spalten.filter(s=>s.typ==='string')){ const r=[...new Set(D.map(z=>z[s.name]))]; s.sort=s.name+' Sort'; extra.push({name:s.sort, wert:z=>r.indexOf(z[s.name])+1}); }
  const mt={string:'text',double:'number',boolean:'logical',dateTime:'date'};
  const typen=spalten.map(s=>`#"${s.name}" = nullable ${mt[s.typ]}`).concat(extra.map(e=>`#"${e.name}" = number`)).join(', ');
  const zeilen=D.map(z=>'{'+spalten.map(s=>{ const v=z[s.name]; if(s.typ==='dateTime'&&v!=null){ const d=new Date(v); return `#date(${d.getUTCFullYear()}, ${d.getUTCMonth()+1}, ${d.getUTCDate()})`; } return M(v); }).concat(extra.map(e=>M(e.wert(z)))).join(', ')+'}').join(',\n\t\t\t\t\t');
  const tm=[`table ${T}`,''];
  for(const s of spalten){ tm.push(`\tcolumn ${q(s.name)}`,`\t\tdataType: ${s.typ}`); if(s.typ==='dateTime') tm.push('\t\tformatString: yyyy-mm-dd'); tm.push(`\t\tsummarizeBy: ${s.typ==='double'&&s.art==='measure'?'sum':'none'}`,`\t\tsourceColumn: ${s.name}`); if(s.sort) tm.push(`\t\tsortByColumn: ${q(s.sort)}`); tm.push(''); }
  for(const e of extra) tm.push(`\tcolumn ${q(e.name)}`,'\t\tdataType: int64','\t\tisHidden','\t\tsummarizeBy: none',`\t\tsourceColumn: ${e.name}`,'');
  tm.push(`\tpartition ${T} = m`,'\t\tmode: import','\t\tsource =','\t\t\t\tlet',`\t\t\t\t\tQuelle = #table(type table [${typen}], {`,'\t\t\t\t\t'+zeilen,'\t\t\t\t\t})','\t\t\t\tin','\t\t\t\t\tQuelle','');
  schreib(`${NAME}.SemanticModel/definition/tables/${T}.tmdl`, tm.join('\n')); tabellen.push(T);

  const t=CKD.denebTemplate(id,opt,{stand:'2026-12-29T00:00:00Z'}), um=t.usermeta; delete t.usermeta;
  let txt=JSON.stringify(t); um.datasets.dataset.forEach(f=>{ txt=txt.split(f.key).join(JSON.stringify(f.name).slice(1,-1)); });
  sichten[id]={
    visualType:GUID,
    query:{queryState:{dataset:{projections:spalten.map(s=>{ const col={Column:{Expression:{SourceRef:{Entity:T}},Property:s.name}}; const agg=s.art==='measure'&&s.typ==='double';
      return agg?{field:{Aggregation:{Expression:col,Function:0}},queryRef:`Sum(${T}.${s.name})`,nativeQueryRef:s.name,displayName:s.name}:{field:col,queryRef:`${T}.${s.name}`,nativeQueryRef:s.name}; })}}},
    objects:{vega:[{properties:{jsonSpec:lit(txt),jsonConfig:lit(JSON.stringify(JSON.parse(um.config))),provider:lit('vegaLite'),version:lit('6.4.3'),enableTooltips:lit(true),enableContextMenu:lit(true),enableSelection:lit(true),enableHighlight:lit(false),selectionMode:lit('simple'),selectionMaxDataPoints:lit(250)}}]},
    visualContainerObjects:{title:[{properties:{show:lit(false)}}],background:[{properties:{show:lit(true)}}],padding:[{properties:{top:lit(0),bottom:lit(0),left:lit(0),right:lit(0)}}]},
    drillFilterOtherVisuals:true };
}
const seiten=[]; const seite=(titel,ids,sp,ze)=>{ const n='s'+String(seiten.length+1).padStart(2,'0'), G=12, w=(1280-G*(sp+1))/sp, h=(720-G*(ze+1))/ze; seiten.push(n);
  schreib(`${NAME}.Report/definition/pages/${n}/page.json`,{$schema:S+'item/report/definition/page/2.0.0/schema.json',name:n,displayName:titel,displayOption:'FitToPage',height:720,width:1280});
  ids.forEach((id,i)=>{ const v=n+'_'+id.replace(/-/g,'_'); schreib(`${NAME}.Report/definition/pages/${n}/visuals/${v}/visual.json`,{$schema:S+'item/report/definition/visualContainer/2.4.0/schema.json',name:v,position:{x:G+(i%sp)*(w+G),y:G+Math.floor(i/sp)*(h+G),z:i,width:w,height:h,tabOrder:i},visual:sichten[id]}); }); };
for(let i=0;i<CKD.REIHE.length;i+=6) seite('Typen '+(i/6+1),CKD.REIHE.slice(i,i+6),3,2);
for(let i=0;i<CKD.REIHE.length;i+=20) seite('Klein '+(i/20+1),CKD.REIHE.slice(i,i+20),5,4);
schreib(`${NAME}.Report/definition/pages/pages.json`,{$schema:S+'item/report/definition/pagesMetadata/1.0.0/schema.json',pageOrder:seiten,activePageName:seiten[0]});
schreib(`${NAME}.Report/definition/version.json`,{$schema:S+'item/report/definition/versionMetadata/1.0.0/schema.json',version:'2.0.0'});
schreib(`${NAME}.Report/definition/report.json`,{$schema:S+'item/report/definition/report/3.0.0/schema.json',themeCollection:{},publicCustomVisuals:[GUID],settings:{useStylableVisualContainerHeader:true,defaultDrillFilterOtherVisuals:true,useEnhancedTooltips:true}});
schreib(`${NAME}.Report/definition.pbir`,{$schema:S+'item/report/definitionProperties/2.0.0/schema.json',version:'4.0',datasetReference:{byPath:{path:`../${NAME}.SemanticModel`}}});
schreib(`${NAME}.SemanticModel/definition.pbism`,{$schema:S+'item/semanticModel/definitionProperties/1.0.0/schema.json',version:'4.2',settings:{}});
schreib(`${NAME}.SemanticModel/definition/database.tmdl`,'database\n\tcompatibilityLevel: 1600\n');
schreib(`${NAME}.SemanticModel/definition/model.tmdl`,`model Model\n\tculture: ${sprache==='en'?'en-US':'de-DE'}\n\tdefaultPowerBIDataSourceVersion: powerBI_V3\n\tsourceQueryCulture: de-DE\n\n\tannotation __PBI_TimeIntelligenceEnabled = 0\n\n${tabellen.map(t=>'ref table '+t).join('\n')}\n`);
for(const [o,typ] of [['Report','Report'],['SemanticModel','SemanticModel']]) schreib(`${NAME}.${o}/.platform`,{$schema:S+'gitIntegration/platformProperties/2.0.0/schema.json',metadata:{type:typ,displayName:NAME},config:{version:'2.0',logicalId:uuid(NAME+o)}});
schreib(`${NAME}.pbip`,{$schema:S+'pbip/pbipProperties/1.0.0/schema.json',version:'1.0',artifacts:[{report:{path:`${NAME}.Report`}}],settings:{enableAutoRecovery:true}});
console.log(`${tabellen.length} Tabellen, ${seiten.length} Seiten in ${path.join(ziel,NAME+'.pbip')}`);
