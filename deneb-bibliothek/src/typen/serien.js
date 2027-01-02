/* Zwei Dimensionen: Stapel, kleine Vielfache, Sparktabelle, Heatmap, Marimekko */
(function(){ const CKD=globalThis.CKD, {E,lit,achseX,br}=CKD, Z=CKD.zeit, {F_AC,F_FC,refFeld}=Z;
const T=(de,en,f)=>({de:['DataKitchen Inc.',de,f],en:['DataKitchen Inc.',en,f]}), U=['Umsatz in Mio. EUR','Net sales in EUR m'];
const F_K={rolle:'k',name:'Periode',typ:'text',art:'column',info:'Kategorie, z. B. Monat oder Quartal.'}, F_S={rolle:'s',name:'Serie',typ:'text',art:'column',info:'Zweite Dimension, z. B. Produktgruppe.'};
const TON="['#404040','#6B6B6B','#929292','#B5B5B5','#D0D0D0','#E4E4E4','#F1F1F1']", SCHRIFT="['#FFFFFF','#FFFFFF','#262626','#262626','#262626','#262626','#262626']";

/* Reihenfolge aus den Daten: _i/_n Kategorien, _si/_sn Serien. max>0: kleine Serien zu „Übrige“ */
function matrix(c,o,max){
  c.text('_k','k').text('_s','s').zahl('_v','ac'); if(c.hat('fc')) c.zahl('_fcw','fc').calc('_fc','!isValid(datum._v) && isValid(datum._fcw)').calc('_v','isValid(datum._v) ? datum._v : datum._fcw'); else c.calc('_fc','false');
  if(c.hat('ref')) c.zahl('_r','ref'); else c.calc('_r','null');
  c.fenster([['row_number',null,'_q']]).agg([['min','_q','_kq']],['_k']).agg([['min','_q','_sq']],['_s']).fenster([['dense_rank',null,'_i']],{sort:[{field:'_kq'}]}).fenster([['dense_rank',null,'_si']],{sort:[{field:'_sq'}]}).agg([['max','_i','_n'],['max','_si','_sn']]);
  c.calc('_zu','1').agg([['min','_off','_ioff']],['_i']).agg([['min','_off','_soff']],['_s']);
  if(max){ c.calc('_s',`datum._sn > ${max} && datum._si >= ${max} ? ${lit(c.t.rest)} : datum._s`).calc('_si',`min(datum._si, ${max})`).calc('_sn',`min(datum._sn, ${max})`);
    c.agg([['sum','_v','_v'],['count',null,'_zu'],['min','_off','_off']],['_i','_si']).fenster([['row_number',null,'_dup']],{groupby:['_i','_si']}).filter('datum._dup === 1'); }
}
/* Klicks: Übrige heben die Auswahl auf, Kategorie- und Serienköpfe wählen alle ihre Zeilen */
const klick=(c,g,kopf)=>{ if(g) c.decke(Object.assign({wenn:'datum._zu > 1 && isValid(datum._v)'},g)); (kopf||[]).forEach(k=>c.decke(Object.assign({tip:false},k))); };
const farbe=c=>E(`ckHervorheben !== '' && datum._s === ckHervorheben ? ckHervorhebFarbe : ${TON}[min(6, datum._si-1)]`), schriftfarbe=c=>E(`ckHervorheben !== '' && datum._s === ckHervorheben ? '#FFFFFF' : ${SCHRIFT}[min(6, datum._si-1)]`);
const hervor=(c,o)=>{ c.param('ckHervorheben', o.hervorheben||''); c.param('ckHervorhebFarbe','#0064FF'); };
/* Serienname rechts neben dem letzten Segment, entzerrt */
function serienRechts(c,yMitte,x){
  c.schrift({name:'serien', align:'left', x, y:'datum._pz', text:'datum._s', breite:'datum._R-ckF*0.4', auswahl:false,
    vor:[{joinaggregate:[{op:'max',field:'_i',as:'_il'}],groupby:['_s']},{filter:'datum._i === datum._il'},{calculate:yMitte,as:'_ym'},{joinaggregate:[{op:'count',as:'_c'}]},{calculate:'min(ckF*1.18, (datum._U-ckO)/max(1, datum._c))',as:'_h'},
      {window:[{op:'row_number',as:'_j'}],sort:[{field:'_ym'}]},{calculate:'datum._ym-datum._j*datum._h',as:'_pz'},{window:[{op:'max',field:'_pz',as:'_pz'}],sort:[{field:'_j'}],frame:[null,0]},{calculate:'min(datum._pz+datum._j*datum._h, datum._U-(datum._c-datum._j+0.5)*datum._h)',as:'_pz'}]});
}
/* Legende waagrecht über der Fläche: Breiten aus den Textlängen */
function serienOben(c,x0){
  const vor=[{joinaggregate:[{op:'min',field:'_q',as:'_mq'}],groupby:['_s']},{filter:'datum._q === datum._mq'},{calculate:'length(datum._s)*0.57+2',as:'_ll'},{window:[{op:'sum',field:'_ll',as:'_lk'}],sort:[{field:'_si'}],frame:[null,0]},{joinaggregate:[{op:'sum',field:'_ll',as:'_lg'}]},{calculate:`min(1, (width-ckP-(${x0}))/(datum._lg*ckF))*ckF`,as:'_ls'},{calculate:`${x0}+(datum._lk-datum._ll)*datum._ls`,as:'_lx'}];
  c.flaeche({name:'legende', vor, auswahl:false, x:'datum._lx', x2:'datum._lx+datum._ls*0.9', y:'ckO+ckF*0.35', y2:'ckO+ckF*1.1', fuell:farbe(c)});
  c.schrift({name:'legende', vor, auswahl:false, align:'left', x:'datum._lx+datum._ls*1.2', y:'ckO+ckF*0.75', text:'datum._s', farbe:c.farben.leise, breite:'datum._ls*(datum._ll-1.3)'});
}
const stapelwerte=c=>{ c.calc('_vp','max(0, datum._v)').calc('_vm','min(0, datum._v)').fenster([['sum','_vp','_kp'],['sum','_vm','_km']],{groupby:['_i'],sort:[{field:'_si'}],frame:[null,0]}).calc('_bis','datum._v < 0 ? datum._km : datum._kp').calc('_von','datum._bis-(isValid(datum._v) ? datum._v : 0)')
  .agg([['sum','_vp','_sp'],['sum','_vm','_sm'],['sum','_v','_sum'],['min','_si','_s1']],['_i']); br(c,'datum._v'); c.agg([['max','_sp','_mx'],['min','_sm','_mn'],['max','_br','_brch']]).calc('_amax','max(datum._mx, -datum._mn)').calc('_dmaxa','datum._amax').zahlenformat().calc('_tw',c.fW('datum._v')).calc('_ts',c.fW('datum._sum')).calc('_sl2','length(datum._ts)').calc('_wl','length(datum._tw)').calc('_snl','length(datum._s)').agg([['max','_sl2','_tsm'],['max','_snl','_snm']]);
  c.tipp([['Kategorie','datum._k','text'],['Serie','datum._s','text'],['AC','datum._v'],['Summe','datum._sum'],['Anteil','datum._sum !== 0 ? datum._v/datum._sum*100 : null','prozent']]); };

function stapelSaeulen(c,o){
  const F=c.farben; matrix(c,o,7); hervor(c,o); stapelwerte(c);
  achseX(c,null,'min(datum._snm*ckF*0.57+ckF*0.8, width*0.28)');
  c.calc('_u','max(0, datum._H-ckF*1.35*(datum._mn < 0 ? 2 : 1))/max(1e-9, datum._mx-datum._mn)').calc('_y0','datum._U-(datum._mn < 0 ? ckF*1.35 : 0)+datum._mn*datum._u').calc('_bw','min(datum._sl*0.66, 110)');
  const Y=v=>`datum._y0-(${v})*datum._u`;
  c.flaeche({name:'segmente', wenn:'isValid(datum._v) && datum._v !== 0', x:'datum._x-datum._bw/2', x2:'datum._x+datum._bw/2', y:Y('datum._von'), y2:Y('datum._bis'), fuell:farbe(c), strich:F.grund, dicke:0.8});
  c.linie({name:'nulllinie', auswahl:false, wenn:'datum._i === 1 && datum._si === datum._s1', x:'datum._L', x2:'width-ckP-datum._R', y:'datum._y0'});
  c.schrift({name:'werte', wenn:'isValid(datum._v) && abs(datum._v)*datum._u > ckF*1.25 && datum._wl*ckF*0.56 < datum._bw-2', x:'datum._x', y:Y('(datum._von+datum._bis)/2'), text:'datum._tw', farbe:schriftfarbe(c)});
  c.schrift({name:'summen', wenn:'datum._si === datum._s1 && (datum._tsm*ckF*0.6+3 <= datum._sl || datum._i === datum._n)', x:'min(datum._x, width-ckP-datum._R-datum._sl2*ckF*0.3+ckF*0.3)', y:`datum._sp > 0 || datum._sm === 0 ? ${Y('datum._sp')}-ckF*0.8 : ${Y('datum._sm')}+ckF*0.85`, text:'datum._ts', aus:'datum._ioff', fett:true});
  c.achstext({wenn:'datum._si === datum._s1 && datum._kz', aus:'datum._ioff'});
  serienRechts(c,Y('(datum._von+datum._bis)/2'),'width-ckP-datum._R+ckF*0.4');
  klick(c,{x:'datum._x-datum._bw/2', x2:'datum._x+datum._bw/2', y:Y('datum._von'), y2:Y('datum._bis')},[{rolle:'k',wenn:'datum._si === datum._s1',x:'datum._x-datum._sl/2',x2:'datum._x+datum._sl/2',y:'datum._U',y2:'height'}]);
}
const zeilenY=(c,kopf)=>c.calc('_oT',`ckO+${kopf}`).calc('_rh','min((height-ckP-datum._oT)/datum._n, ckF*6.5)').calc('_y','datum._oT+(datum._i-0.5)*datum._rh').calc('_bh','datum._rh*0.66').calc('_kl','length(datum._k)').agg([['max','_kl','_klm']]).calc('_X0','ckP+min(datum._klm*ckF*0.57+ckF*0.8, width*0.34)').calc('_kz','floor(datum._i % max(1, ceil(ckF*1.15/datum._rh))) === 0 || datum._rh >= ckF*1.15');
function stapelBalken(c,o){
  const F=c.farben; matrix(c,o,7); hervor(c,o); c.param('ckAnteil', !!o.anteil); stapelwerte(c); zeilenY(c,'ckF*1.8');
  c.calc('_tb','datum._tsm*ckF*0.6+ckF*0.7').calc('_u','max(0, width-ckP-datum._X0-datum._tb-(datum._mn < 0 ? datum._tb : 0))/(ckAnteil ? 1 : max(1e-9, datum._mx-datum._mn))').calc('_x0','datum._X0+(datum._mn < 0 && !ckAnteil ? datum._tb-datum._mn*datum._u : 0)').calc('_tl','ckAnteil ? max(1e-9, datum._sp-datum._sm) : 1');
  const X=v=>`datum._x0+(${v})/datum._tl*datum._u`;
  c.flaeche({name:'segmente', wenn:'isValid(datum._v) && datum._v !== 0', x:X('datum._von'), x2:X('datum._bis'), y:'datum._y-datum._bh/2', y2:'datum._y+datum._bh/2', fuell:farbe(c), strich:F.grund, dicke:0.8});
  c.calc('_txt',"ckAnteil ? format(datum._v/datum._tl*100, '.0f')+'%' : datum._tw");
  c.schrift({name:'werte', wenn:'isValid(datum._v) && datum._bh > ckF*1.05 && length(datum._txt)*ckF*0.57+2 < abs(datum._v)/datum._tl*datum._u', x:X('(datum._von+datum._bis)/2'), y:'datum._y', text:'datum._txt', farbe:schriftfarbe(c)});
  c.schrift({name:'summen', wenn:'datum._si === datum._s1 && datum._kz', align:'left', x:X('datum._sp')+'+ckF*0.4', y:'datum._y', text:'datum._ts', aus:'datum._ioff', fett:true});
  c.schrift({name:'zeilen', wenn:'datum._si === datum._s1 && datum._kz', align:'left', x:'ckP', y:'datum._y', text:'datum._k', aus:'datum._ioff', breite:'datum._X0-ckP-ckF*0.5'});
  c.linie({name:'nulllinie', auswahl:false, wenn:'datum._i === 1 && datum._si === datum._s1', x:'datum._x0', y:'datum._oT', y2:'datum._oT+datum._n*datum._rh'});
  serienOben(c,'datum._X0');
  klick(c,{x:X('datum._von'), x2:X('datum._bis'), y:'datum._y-datum._bh/2', y2:'datum._y+datum._bh/2'},[{rolle:'k',wenn:'datum._si === datum._s1',x:'0',x2:'datum._X0-1',y:'datum._y-datum._rh/2',y2:'datum._y+datum._rh/2'}]);
}
function marimekko(c,o){
  const F=c.farben; matrix(c,o,7); hervor(c,o); c.calc('_v','max(0, datum._v)'); stapelwerte(c);
  c.calc('_kb','datum._si === datum._s1 ? datum._sp : 0').agg([['sum','_kb','_ges']]).fenster([['sum','_kb','_kc']],{sort:[{field:'_i'},{field:'_si'}],frame:[null,0]}).agg([['max','_kc','_ke']],['_i']);
  c.calc('_R','min(datum._snm*ckF*0.57+ckF*0.8, width*0.28)').calc('_U','height-ckP-ckF*2.6').calc('_oT','ckO+ckF*0.3').calc('_B','(width-2*ckP-datum._R)/max(1e-9, datum._ges)').calc('_x1','ckP+(datum._ke-datum._sp)*datum._B').calc('_x2','ckP+datum._ke*datum._B').calc('_u','(datum._U-datum._oT)/max(1e-9, datum._sp)');
  c.flaeche({name:'segmente', wenn:'datum._v > 0', x:'datum._x1', x2:'datum._x2', y:'datum._U-datum._von*datum._u', y2:'datum._U-datum._bis*datum._u', fuell:farbe(c), strich:F.grund, dicke:1.5});
  c.calc('_tp',"datum._sp > 0 ? format(datum._v/datum._sp*100, '.0f')+'%' : ''");
  c.schrift({name:'anteile', wenn:'datum._v > 0 && datum._v*datum._u > ckF*1.25 && datum._x2-datum._x1 > length(datum._tp)*ckF*0.57+2', x:'(datum._x1+datum._x2)/2', y:'datum._U-(datum._von+datum._bis)/2*datum._u', text:'datum._tp', farbe:schriftfarbe(c)});
  const w='datum._si === datum._s1 && datum._x2-datum._x1 > ckF*2';
  c.schrift({name:'kategorien', wenn:w, x:'(datum._x1+datum._x2)/2', y:'datum._U+ckF*0.85', text:'datum._k', aus:'datum._ioff', breite:'datum._x2-datum._x1-2'});
  c.schrift({name:'summen', wenn:w+' && length(datum._ts)*ckF*0.6 < datum._x2-datum._x1', x:'(datum._x1+datum._x2)/2', y:'datum._U+ckF*2', text:'datum._ts', aus:'datum._ioff', fett:true});
  serienRechts(c,'datum._U-(datum._von+datum._bis)/2*datum._u','width-ckP-datum._R+ckF*0.4');
  klick(c,{x:'datum._x1', x2:'datum._x2', y:'datum._U-datum._von*datum._u', y2:'datum._U-datum._bis*datum._u'},[{rolle:'k',wenn:'datum._si === datum._s1',x:'datum._x1',x2:'datum._x2',y:'datum._U',y2:'height'}]);
}
function heatmap(c,o){
  const F=c.farben; matrix(c,o,0); br(c,'datum._v'); c.agg([['max','_v','_mx'],['min','_v','_mn'],['max','_br','_brch']]).calc('_amax','max(abs(datum._mx), abs(datum._mn))').calc('_dmaxa','datum._amax').zahlenformat().calc('_tw',c.fW('datum._v')).calc('_tl','length(datum._tw)').calc('_snl','length(datum._s)').agg([['max','_tl','_tm'],['max','_snl','_snm']]);
  achseX(c,'ckP+min(datum._snm*ckF*0.57+ckF*0.8, width*0.34)'); c.calc('_oT','ckO+ckF*1.5').calc('_rh','(height-ckP-datum._oT)/datum._sn').calc('_y','datum._oT+(datum._si-0.5)*datum._rh');
  /* nur positive Werte: ein Farbton; mit negativen Werten: gut/schlecht um Null */
  c.calc('_t','datum._mn < 0 ? abs(datum._v)/max(1e-9, datum._amax) : (datum._v-datum._mn)/max(1e-9, datum._mx-datum._mn)*0.92+0.08').calc('_far','datum._mn < 0 ? ((datum._v > 0) === ckHoeherIstBesser ? ckGut : ckSchlecht) : ckHervorhebFarbe'); c.param('ckHervorhebFarbe',F.neutral);
  c.tipp([['Kategorie','datum._k','text'],['Serie','datum._s','text'],['AC','datum._v']]);
  c.flaeche({name:'zellen', wenn:'isValid(datum._v)', x:'datum._x-datum._sl/2+0.75', x2:'datum._x+datum._sl/2-0.75', y:'datum._y-datum._rh/2+0.75', y2:'datum._y+datum._rh/2-0.75', fuell:F.grund});
  const l=c.flaeche({name:'zellen', wenn:'isValid(datum._v)', x:'datum._x-datum._sl/2+0.75', x2:'datum._x+datum._sl/2-0.75', y:'datum._y-datum._rh/2+0.75', y2:'datum._y+datum._rh/2-0.75', fuell:E('datum._far')});
  l.encoding.fillOpacity={value:{expr:'datum._t*0.9'}};
  c.schrift({name:'werte', wenn:'isValid(datum._v) && datum._tm*ckF*0.57+2 < datum._sl && datum._rh > ckF*1.05', x:'datum._x', y:'datum._y', text:'datum._tw', farbe:E(`datum._t > 0.9 ? '#FFFFFF' : ${lit(F.text)}`)});
  c.achstext({name:'spalten', wenn:'datum._si === 1 && datum._kz', y:'ckO+ckF*0.7', aus:'datum._ioff'});
  c.calc('_sz','(datum._si-1) % max(1, ceil(ckF*1.15/datum._rh)) === 0');
  c.schrift({name:'zeilen', vor:[{joinaggregate:[{op:'min',field:'_i',as:'_i1'}],groupby:['_s']}], wenn:'datum._i === datum._i1 && datum._sz', align:'left', x:'ckP', y:'datum._y', text:'datum._s', aus:'datum._soff', breite:'datum._L-ckP-ckF*0.5'});
  klick(c,null,[{rolle:'s',wenn:'datum._i === 1',x:'0',x2:'datum._L-1',y:'datum._y-datum._rh/2',y2:'datum._y+datum._rh/2'},{rolle:'k',wenn:'datum._si === 1',x:'datum._x-datum._sl/2',x2:'datum._x+datum._sl/2',y:'ckO',y2:'datum._oT-1'}]);
}
/* --- Kleine Vielfache: gleiche Skala in allen Feldern --- */
function vielfache(c,o){
  const F=c.farben, ref=o.referenz; matrix(c,o,0);
  c.calc('_W','max(1, width-2*ckP)').calc('_Hh','max(1, height-ckP-ckO)').calc('_mc','max(1, floor(datum._W/(ckF*7)))').calc('_mr','max(1, floor(datum._Hh/(ckF*5.5)))').calc('_gez','min(datum._sn, datum._mc*datum._mr)');
  c.calc('_nc','clamp(ceil(sqrt(datum._gez*datum._W/(datum._Hh*1.7))), ceil(datum._gez/datum._mr), min(datum._mc, datum._gez))').calc('_nr','ceil(datum._gez/datum._nc)').filter('datum._si <= datum._gez');
  c.calc('_hi','max(0, datum._v, datum._r)').calc('_lo','min(0, datum._v, datum._r)'); br(c,'datum._v'); c.agg([['max','_hi','_mx'],['min','_lo','_mn'],['max','_br','_brch']]).agg([['max','_v','_vx'],['sum','_v','_sv'],['sum','_r','_sr']],['_s']).calc('_amax','max(datum._mx, -datum._mn)').calc('_dmaxa','datum._amax').zahlenformat().calc('_tw',c.fW('datum._v'));
  c.calc('_pw','datum._W/datum._nc').calc('_ph','datum._Hh/datum._nr').calc('_px','ckP+((datum._si-1) % datum._nc)*datum._pw').calc('_py','ckO+floor((datum._si-1)/datum._nc)*datum._ph').calc('_iw','datum._pw-ckF*1').calc('_sl','datum._iw/datum._n').calc('_x','datum._px+(datum._i-0.5)*datum._sl').calc('_bw',`datum._sl*${ref?0.56:0.7}`).calc('_vs',ref?'datum._bw*0.16':'0');
  c.calc('_oT','datum._py+ckF*2.7').calc('_uT','datum._py+datum._ph-ckF*1.7').calc('_u','max(0, datum._uT-datum._oT)/max(1e-9, datum._mx-datum._mn)').calc('_y0','datum._uT+datum._mn*datum._u');
  c.tipp([['Serie','datum._s','text'],['Periode','datum._k','text'],['AC/FC','datum._v']].concat(ref?[[ref,'datum._r']]:[]));
  const Y=v=>`datum._y0-(${v})*datum._u`, xa='datum._x+datum._vs', erst='datum._i === 1';
  if(ref) c.szenario(ref,{name:'referenz', wenn:'isValid(datum._r)', x:'datum._x-datum._vs-datum._bw/2', x2:'datum._x-datum._vs+datum._bw/2', y:'datum._y0', y2:Y('datum._r')});
  const g={x:xa+'-datum._bw/2', x2:xa+'+datum._bw/2', y:'datum._y0', y2:Y('datum._v')}; c.szenario('AC',{name:'ist', wenn:'isValid(datum._v) && !datum._fc', ...g}); if(c.hat('fc')) c.szenario('FC',{name:'forecast', wenn:'datum._fc', ...g});
  c.linie({name:'nulllinie', auswahl:false, wenn:erst, x:'datum._px', x2:'datum._px+datum._iw', y:'datum._y0'});
  c.schrift({name:'feldtitel', wenn:erst, align:'left', x:'datum._px', y:'datum._py+ckF*0.7', text:'datum._s', aus:'datum._soff', fett:true, breite:'datum._iw'});
  c.schrift({name:'werte', wenn:'isValid(datum._v) && (length(datum._tw)*ckF*0.57+3 <= datum._sl || datum._i === datum._n || (datum._v === datum._vx && datum._n-datum._i > (length(datum._tw)*ckF*0.6+4)/datum._sl))', align:E("length(datum._tw)*ckF*0.57+3 > datum._sl && datum._i === datum._n ? 'right' : 'center'"), x:`length(datum._tw)*ckF*0.57+3 > datum._sl && datum._i === datum._n ? datum._px+datum._iw : ${xa}`, y:`${Y('max(0, datum._v, datum._r)')}-ckF*0.75`, text:'datum._tw'});
  c.schrift({name:'perioden', wenn:'datum._i === 1 || datum._i === datum._n || length(datum._k)*ckF*0.6+3 <= datum._sl', align:E("length(datum._k)*ckF*0.6+3 <= datum._sl ? 'center' : datum._i === 1 ? 'left' : 'right'"), x:"length(datum._k)*ckF*0.6+3 <= datum._sl ? datum._x : datum._i === 1 ? datum._px : datum._px+datum._iw", y:'datum._uT+ckF*0.85', text:'datum._k', breite:'max(datum._iw*0.46, datum._sl)', farbe:F.leise, groesse:'ckF*0.92'});
  c.schrift({name:'hinweis', auswahl:false, wenn:'ckTitelStufe === 3 && datum._sn > datum._gez && datum._si === 1 && datum._i === 1', align:'right', x:'width-ckP', y:'ckO-ckF*0.3', baseline:'bottom', text:`'+ '+(datum._sn-datum._gez)`, farbe:F.leise});
  klick(c,null,[{rolle:'s',wenn:erst,x:'datum._px',x2:'datum._px+datum._iw',y:'datum._py',y2:'datum._py+ckF*1.4'}]);
  c.legende=['AC'].concat(c.hat('fc')?['FC']:[],ref?[ref]:[]);
}
/* --- Sparktabelle: je Serie Verlauf, letzter Wert, Δ% der Summe --- */
function sparktabelle(c,o){
  const F=c.farben, ref=o.referenz; matrix(c,o,0); c.param('ckGleicheSkala', o.gleicheSkala!==false);
  c.calc('_oT','ckO+ckF*1.7').calc('_m','max(1, floor((height-ckP-datum._oT)/(ckF*1.5)))').calc('_weg','max(0, datum._sn-datum._m)').filter('datum._si <= datum._m').calc('_sn','min(datum._sn, datum._m)');
  c.calc('_vb','isValid(datum._v) && isValid(datum._r) ? datum._v : null').calc('_rb','isValid(datum._vb) ? datum._r : null').agg([['sum','_v','_sv'],['sum','_vb','_svb'],['sum','_rb','_sr'],['max','_v','_zx'],['min','_v','_zn']],['_s']).agg([['max','_v','_gx'],['min','_v','_gn'],['max','_sv','_amax']]).calc('_br','0').calc('_brch','0').calc('_d','datum._svb-datum._sr').calc('_p','datum._sr !== 0 && datum._svb*datum._sr >= 0 ? datum._d/abs(datum._sr)*100 : null').calc('_da','abs(datum._d)').agg([['max','_da','_dmaxa']]).zahlenformat();
  c.calc('_tw',c.fW('datum._sv')).calc('_td',c.fD('datum._d')).calc('_tp',c.fP('datum._p',1,true)).calc('_l1','length(datum._tw)').calc('_l2','length(datum._td)').calc('_l3','length(datum._tp)').calc('_l4','length(datum._s)').agg([['max','_l1','_a1'],['max','_l2','_a2'],['max','_l3','_a3'],['max','_l4','_a4']]);
  c.calc('_c1','datum._a1*ckF*0.57+ckF*1.2').calc('_c2',ref?'width > ckF*34 ? max(4, datum._a2)*ckF*0.57+ckF*1.2 : 0':'0').calc('_c3',ref?'max(5, datum._a3)*ckF*0.57+ckF*1.2':'0').calc('_X0','ckP+min(datum._a4*ckF*0.57+ckF, width*0.34)').calc('_iw','max(0, width-ckP-datum._X0-datum._c1-datum._c2-datum._c3)').calc('_sl','datum._iw/datum._n').calc('_x','datum._X0+(datum._i-0.5)*datum._sl');
  c.calc('_rh','min((height-ckP-datum._oT)/datum._sn, ckF*6.5)').calc('_y','datum._oT+(datum._si-0.5)*datum._rh').calc('_hi','max(0, ckGleicheSkala ? datum._gx : datum._zx)').calc('_lo','min(0, ckGleicheSkala ? datum._gn : datum._zn)').calc('_u','datum._rh*0.72/max(1e-9, datum._hi-datum._lo)').calc('_y0','datum._y+datum._rh*0.36+datum._lo*datum._u');
  c.tipp([['Serie','datum._s','text'],['Periode','datum._k','text'],['AC/FC','datum._v'],['Summe','datum._sv']].concat(ref?[['Δ'+ref+' %','datum._p','prozent']]:[]));   /* ohne Referenz entfallen die Abweichungsspalten */
  const g={x:'datum._x-datum._sl*0.35', x2:'datum._x+datum._sl*0.35', y:'datum._y0', y2:'datum._y0-datum._v*datum._u'}, e='datum._i === 1', k={wenn:'datum._i === 1 && datum._si === 1',auswahl:false,tip:false,y:'ckO+ckF*0.75',farbe:F.leise};
  c.szenario('AC',{name:'ist', wenn:'isValid(datum._v) && !datum._fc', ...g}); if(c.hat('fc')) c.szenario('FC',{name:'forecast', wenn:'datum._fc', ...g});
  c.linie({name:'nulllinie', auswahl:false, wenn:e, x:'datum._X0', x2:'datum._X0+datum._iw', y:'datum._y0', dicke:0.8}); c.linie({name:'trennlinie', auswahl:false, wenn:e, x:'ckP', x2:'width-ckP', y:'datum._y+datum._rh/2', farbe:'#DDDDDD', dicke:0.8});
  c.schrift({name:'zeilen', wenn:e, align:'left', x:'ckP', y:'datum._y', text:'datum._s', aus:'datum._soff', breite:'datum._X0-ckP-ckF*0.4'});
  c.schrift({name:'summe', wenn:e, align:'right', x:'datum._X0+datum._iw+datum._c1', y:'datum._y', text:'datum._tw', aus:'datum._soff', fett:true});
  if(ref) c.schrift({name:'delta', wenn:e+' && datum._c2 > 0', align:'right', x:'datum._X0+datum._iw+datum._c1+datum._c2', y:'datum._y', text:'datum._td', aus:'datum._soff', farbe:c.urteil('datum._d')});
  if(ref) c.schrift({name:'prozent', wenn:e, align:'right', x:'width-ckP', y:'datum._y', text:'datum._tp', aus:'datum._soff', farbe:c.urteil('datum._d')});
  klick(c,null,[{rolle:'s',wenn:e,x:'0',x2:'datum._X0-1',y:'datum._y-datum._rh/2',y2:'datum._y+datum._rh/2'},{rolle:'s',wenn:e,x:'datum._X0+datum._iw+1',x2:'width',y:'datum._y-datum._rh/2',y2:'datum._y+datum._rh/2'}]);
  c.schrift({name:'kopf',...k, align:'left', x:'datum._X0', text:`length(datum._k) > 0 ? ${lit(o.sprache==='en'?'Trend':'Verlauf')}+(!ckGleicheSkala && datum._iw > ckF*12 ? ${lit(', '+c.t.jeZeile)} : '')+(datum._weg > 0 ? '  (+ '+datum._weg+')' : '') : ''`}); c.schrift({name:'kopf',...k, align:'right', x:'datum._X0+datum._iw+datum._c1', text:lit(c.t.summe)});
  if(ref){ c.schrift({name:'kopf',...k, wenn:k.wenn+' && datum._c2 > 0', align:'right', x:'datum._X0+datum._iw+datum._c1+datum._c2', text:lit('Δ'+ref)}); c.schrift({name:'kopf',...k, align:'right', x:'width-ckP', text:lit('Δ'+ref+' %')}); }
  c.legende=['AC'].concat(c.hat('fc')?['FC']:[]);
  c.decke({wenn:k.wenn, tip:false, x:'0', x2:'width', y:'ckO', y2:'ckO+ckF*1.5'});
}
const Q=['Q1','Q2','Q3','Q4'], SER=[['Messer & Bretter',[42,45,47,52],[39,41,44,46]],['Töpfe',[33,35,34,40],[34,36,38,43]],['Pfannen',[30,31,33,34],[28,30,29,31]],['Kleingeräte',[21,24,25,27],[24,25,27,28]],['Textilien',[12,13,13,14],[13,14,13,15]]];
const stapelDaten=()=>Q.flatMap((k,i)=>SER.map(([s,a])=>({k,s,ac:a[i]})));
const monDaten=o=>SER.concat([['Bücher',[7,8,7,9],[7,7,7,7]]]).flatMap(([s,a,r],j)=>Z.MON.map((k,i)=>{ const w=(x)=>Math.round(x[Math.floor(i/3)]/3*(1+0.09*Math.sin(i*1.7+j))*10)/10; return {k,s,ac:i<9?w(a):null,fc:i<9?null:w(a),ref:w(r)}; }));
const typ=(id,de,en,inf,bau,felder,beispiel,titel,vorgabe)=>CKD.typ(id,{gruppe:'serien',name:{de,en},info:{de:inf[0],en:inf[1]},felder,beispiel,titel,vorgabe:Object.assign({referenz:null},vorgabe),bau});
const ksv=()=>[F_K,F_S,F_AC], voll=o=>[F_K,F_S,F_AC,F_FC].concat(o.referenz?[refFeld(o,'ref',o.referenz)]:[]);
typ('stapel-saeulen','Gestapelte Säulen','Stacked columns',['Zusammensetzung über die Zeit. Ab acht Serien wird der Rest zu Übrige.','Composition over time. From eight series on, the rest becomes Others.'],stapelSaeulen,ksv,stapelDaten,T(U[0],U[1],'2026 AC'));
typ('stapel-balken','Gestapelte Balken','Stacked bars',['Zusammensetzung je Kategorie, auf Wunsch als Anteil (ckAnteil).','Composition by category, optionally as shares (ckAnteil).'],stapelBalken,ksv,()=>CKD.TYPEN['tabelle-gruppen'].beispiel().map(z=>({k:z.g,s:z.k,ac:z.ac})),T(U[0],U[1],'2026 AC'));
typ('marimekko','Marimekko','Marimekko',['Breite = Größe der Kategorie, Höhe = Anteil der Serie.','Width = size of the category, height = share of the series.'],marimekko,ksv,()=>CKD.TYPEN['tabelle-gruppen'].beispiel().map(z=>({k:z.g,s:z.k,ac:z.ac})),T(U[0],U[1],o=>o.sprache==='en'?'2026 AC, shares':'2026 AC, Anteile'));
typ('heatmap','Heatmap','Heatmap',['Werte als Farbtiefe. Mit negativen Werten zweifarbig um Null.','Values as colour depth. Diverging around zero when negatives exist.'],heatmap,ksv,()=>monDaten({}).map(z=>({k:z.k,s:z.s,ac:z.ac===null?z.fc:z.ac})),T(U[0],U[1],o=>o.sprache==='en'?'2026 AC and FC':'2026 AC und FC'));
typ('vielfache','Kleine Vielfache','Small multiples',['Ein Feld je Serie, alle mit derselben Skala.','One panel per series, all on the same scale.'],vielfache,voll,monDaten,T(U[0],U[1],o=>'2026 AC, FC'+(o.referenz?', '+o.referenz:'')),{referenz:'PY'});
typ('sparktabelle','Sparktabelle','Sparkline table',['Verlauf je Zeile auf gemeinsamer Skala, dazu Summe und Abweichung. ckGleicheSkala = false gibt jeder Zeile ihre eigene.','Trend per row on one shared scale with total and variance. ckGleicheSkala = false gives every row its own.'],sparktabelle,voll,monDaten,T(U[0],U[1],o=>'2026 AC, FC'+(o.referenz?', Δ'+o.referenz+', Δ'+o.referenz+' %':'')),{referenz:'PY'});
})();
