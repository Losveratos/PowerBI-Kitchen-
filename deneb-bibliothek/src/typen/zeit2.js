/* Weitere Zeittypen: Wasserfall in Säulen, Z-Diagramm, Fächer, Vorher-Nachher */
(function(){ const CKD=globalThis.CKD, {E,lit}=CKD, Z=CKD.zeit, {F_KAT,F_AC,F_FC,refFeld,MON,AC,PY}=Z;
const T=(de,en,f)=>({de:['DataKitchen Inc.',de,f],en:['DataKitchen Inc.',en,f]});
const U=['Umsatz in Mio. EUR','Net sales in EUR m'];

/* Zeitachse in Pixeln: _L Rand links, _R Rand rechts, _sl Rasterweite, _x Mitte, _kz Beschriftung zeigen */
function achseX(c,links,rechts){
  c.calc('_L',links||'ckP').calc('_R',rechts||'0').calc('_sl','max(0.01, (width-datum._L-ckP-datum._R)/datum._n)').calc('_x','datum._L+(datum._i-0.5)*datum._sl');
  c.achsmass().calc('_U','height-ckP-ckF*1.5').calc('_H','datum._U-ckO');
}
const achsText=c=>c.achstext();
const br=(c,...f)=>c.calc('_br',f.map(x=>`(isValid(${x}) && ${x} !== round(${x}))`).join(' || ')+' ? 1 : 0');
CKD.achseX=achseX; CKD.achsText=achsText; CKD.br=br;

/* --- Wasserfall in Säulen: „=“ am Anfang des Namens macht eine Bestandssäule --- */
function wasserfall(c,o){
  const F=c.farben; CKD.struktur.roh(c,o);
  c.fenster([['row_number',null,'_i']]).agg([['count',null,'_n']]);
  c.calc('_mv','datum._su || !isValid(datum._v) ? 0 : datum._v').calc('_s1','datum._su && isValid(datum._v) ? 1 : 0');   /* nur gelieferte Bestände setzen neu auf */
  c.fenster([['sum','_mv','_lv'],['sum','_s1','_blk']],{sort:[{field:'_i'}],frame:[null,0]});
  /* Ein gerechneter Bestand ist Forecast, sobald seit dem letzten gelieferten Bestand Forecast eingeflossen ist */
  c.calc('_fz','datum._fc ? 1 : 0').fenster([['max','_fz','_fz']],{groupby:['_blk'],sort:[{field:'_i'}],frame:[null,0]}).calc('_fc','datum._su && !isValid(datum._v) ? datum._fz === 1 : datum._fc');
  c.calc('_ab','datum._s1 ? datum._v-datum._lv : 0').agg([['sum','_ab','_ver']],['_blk']).calc('_v','datum._su && !isValid(datum._v) ? datum._lv+datum._ver : datum._v');
  c.calc('_bis','datum._su ? datum._v : datum._lv+datum._ver').calc('_von','datum._su ? 0 : datum._bis-datum._mv').calc('_hi','max(0, datum._von, datum._bis)').calc('_lo','min(0, datum._von, datum._bis)').calc('_da','datum._su ? 0 : abs(datum._mv)');
  br(c,'datum._v'); c.agg([['max','_hi','_mx'],['min','_lo','_mn'],['max','_br','_brch'],['max','_da','_dmaxa']]).calc('_amax','max(datum._mx, -datum._mn)').zahlenformat();
  achseX(c);
  c.calc('_u','max(0, datum._H-ckF*1.35*(datum._mn < 0 ? 2 : 1))/max(1e-9, datum._mx-datum._mn)').calc('_y0','datum._U-(datum._mn < 0 ? ckF*1.35 : 0)+datum._mn*datum._u').calc('_bw','min(datum._sl*0.66, 96)');
  c.calc('_tw',`datum._su ? ${c.fW('datum._v')} : ${c.fD('datum._v')}`).calc('_tl','length(datum._tw)').agg([['max','_tl','_tm']]).calc('_wz','datum._tm*ckF*0.56+3 <= datum._sl || datum._su && datum._tl*ckF*0.56 <= datum._sl*2');
  c.tipp([['Periode','datum._k','text'],['Veränderung/Bestand','datum._v'],['Stand','datum._bis']]);
  const Y=v=>`datum._y0-(${v})*datum._u`, g={x:'datum._x-datum._bw/2', x2:'datum._x+datum._bw/2', y:Y('datum._von'), y2:Y('datum._bis')}, far=c.urteil('datum._v');
  c.linie({name:'verbinder', auswahl:false, wenn:'datum._i < datum._n', x:'datum._x', x2:'datum._x+datum._sl', y:Y('datum._bis'), farbe:F.linie, dicke:0.8});
  c.szenario('AC',{name:'bestand', wenn:'datum._su && !datum._fc', ...g}); c.szenario('FC',{name:'bestand_fc', wenn:'datum._su && datum._fc', ...g});
  c.flaeche({name:'bewegung', wenn:'!datum._su && !datum._fc && isValid(datum._v)', ...g, fuell:far});
  c.flaeche({name:'bewegung_fc', wenn:'!datum._su && datum._fc', ...g, fuell:F.grund, strich:far}); c.schraffur({name:'bewegung_fc', wenn:'!datum._su && datum._fc', ...g, farbe:far});
  c.linie({name:'nulllinie', auswahl:false, wenn:'datum._i === 1', x:'datum._L', x2:'width-ckP', y:'datum._y0', dicke:E('max(1, ckF*0.12)')});
  c.schrift({name:'werte', wenn:'datum._wz && isValid(datum._v)', x:'datum._x', y:`datum._v < 0 ? ${Y('min(datum._von, datum._bis)')}+ckF*0.85 : ${Y('max(datum._von, datum._bis)')}-ckF*0.8`, text:'datum._tw', fett:E("datum._su ? 'bold' : 'normal'")});
  /* Bestände immer beschriften, ihre Nachbarn weichen, wenn es eng ist */
  c.calc('_sa','datum._su ? datum._i : -1e9').calc('_sb','datum._su ? datum._i : 1e9').fenster([['max','_sa','_sa']],{sort:[{field:'_i'}],frame:[null,0]}).fenster([['min','_sb','_sb']],{sort:[{field:'_i'}],frame:[0,null]});
  c.schrift({name:'perioden', wenn:'datum._su || (datum._kz && (datum._i-datum._sa >= datum._ks && datum._sb-datum._i >= datum._ks))', x:'datum._kx', y:'height-ckP-ckF*0.55', text:'datum._k', breite:CKD.ACHSBREITE});
  c.legende=['AC'].concat(c.hat('fc')?['FC']:[]);
}
const BEW=[['=Bestand',640,null],['Jan',22,null],['Feb',-14,null],['Mrz',31,null],['Apr',18,null],['Mai',-27,null],['Jun',12,null],['Jul',24,null],['Aug',-9,null],['Sep',16,null],['Okt',null,14],['Nov',null,-11],['Dez',null,19],['=Ende',null,735]];
CKD.typ('wasserfall',{gruppe:'zeit', name:{de:'Wasserfall über die Zeit',en:'Waterfall over time'}, info:{de:'Bestand, Veränderungen, Endbestand. Namen mit „=“ am Anfang sind Bestände, leere Werte werden gerechnet.',en:'Opening balance, movements, closing balance. Names starting with “=” are balances, empty ones are calculated.'},
  felder:()=>[Object.assign({},F_KAT,{info:'Schritt oder Monat. „=“ am Anfang macht daraus einen Bestand, ohne Wert wird er gerechnet. Power BI liefert Zeilen ohne jeden Wert nur mit „Elemente ohne Daten anzeigen“.'}),F_AC,F_FC], vorgabe:{referenz:null}, beispiel:()=>BEW.map(([k,ac,fc])=>({k,ac,fc})),
  titel:T('Kundenbestand in Tausend','Customers in thousands',o=>o.sprache==='en'?'2026 AC and FC':'2026 AC und FC'), bau:wasserfall});

/* --- Z-Diagramm: Monat, kumuliert, gleitende 12 Monate auf einer Skala --- */
function zdiagramm(c,o){
  const F=c.farben, sz=o.referenz; Z.werte(c,o);
  c.calc('_v0','isValid(datum._v) ? datum._v : 0').calc('_r0','isValid(datum._r) ? datum._r : 0').agg([['sum','_r0','_rg'],['valid','_r','_cr']]);
  c.fenster([['sum','_v0','_ku'],['sum','_r0','_kr']],{sort:[{field:'_i'}],frame:[null,0]});
  /* Gleitende zwölf Monate: aus den Istwerten, sobald zwölf vorliegen; sonst nur bei genau zwölf Monaten mit vollem Vorjahr. Alles andere wäre keine Zwölfmonatssumme. */
  c.fenster([['sum','_v0','_j12']],{sort:[{field:'_i'}],frame:[-11,0]}).calc('_gl','datum._i >= 12 ? datum._j12 : datum._n === 12 && datum._cr === 12 ? datum._rg-datum._kr+datum._ku : null').calc('_gg','isValid(datum._gl) ? datum._gl : datum._ku');
  c.calc('_ho','max(datum._v0, datum._ku, datum._gl)').calc('_ti','min(0, datum._v0, datum._ku, datum._gl)'); br(c,'datum._v');
  c.agg([['max','_ho','_mx'],['min','_ti','_mn'],['max','_br','_brch']]).calc('_amax','datum._mx').calc('_dmaxa','datum._mx').zahlenformat();
  const nam=[c.t.gleit,c.t.kum,c.t.monat]; c.calc('_rl',`(max(length(${c.fW('datum._gg')}), length(${c.fW('datum._ku')}))+1)*ckF*0.57`);
  c.agg([['max','_rl','_rm']]).calc('_rb',`width > ckF*32 ? max(datum._rm, ${Math.max(...nam.map(n=>n.length))}*ckF*0.55, (datum._n > 12 ? ${nam[1].length+1}+length(${c.fW('datum._ku')}) : 0)*ckF*0.55)+ckF*0.6 : datum._rm+ckF*0.9`);
  achseX(c,null,'datum._rb'); c.calc('_u','max(0, datum._H-ckF*1.2)/max(1e-9, datum._mx-datum._mn)').calc('_y0','datum._U+datum._mn*datum._u');
  /* Endbeschriftungen nur, wenn sie sich nicht in die Quere kommen */
  c.calc('_ab',`(datum._gg-datum._v0)*datum._u`).calc('_gt','abs(datum._gg-datum._ku)*datum._u > 1').calc('_bv','datum._ab >= ckF*2.4 || datum._ab <= -ckF*2.4').calc('_bn','width > ckF*32 && (datum._ab >= ckF*3.5 || datum._ab <= -ckF*2.4)').calc('_bk','width > ckF*32 && datum._y0-datum._ku*datum._u+ckF*1.7 <= datum._U && ((datum._ku-datum._v0)*datum._u >= ckF*3.5 || datum._ku <= datum._v0) && (!datum._gt || (datum._gg-datum._ku)*datum._u >= -ckF*0.2 || (datum._ku-datum._gg)*datum._u >= ckF*3.6)');
  c.tipp([['Periode','datum._k','text'],[c.t.monat,'datum._v'],[c.t.kum,'datum._ku'],[c.t.gleit,'datum._gl']]);
  const Y=v=>`datum._y0-(${v})*datum._u`, pun='pow(clamp(datum._sl*0.14, 0, ckF*0.5), 2)';
  [['_gl',F.neutral,nam[0]],['_ku',F.ist,nam[1]],['_v0','#7F7F7F',nam[2]]].forEach(([f,farbe,n],i)=>{
    c.zug({name:['gleitend','kumuliert','monat'][i], wenn:`!datum._fc && isValid(datum._v) && isValid(datum.${f})`, x:'datum._x', y:Y('datum.'+f), farbe, dicke:E('max(1.8, ckF*0.2)')});
    c.zug({name:['gleitend','kumuliert','monat'][i]+'_fc', vor:[{calculate:'!datum._fc && isValid(datum._v) ? datum._i : 0',as:'_li'},{joinaggregate:[{op:'max',field:'_li',as:'_lm'}]}], wenn:`datum._i >= datum._lm && isValid(datum._v) && isValid(datum.${f})`, x:'datum._x', y:Y('datum.'+f), farbe, muster:[5,3], dicke:E('max(1.8, ckF*0.2)')});
    c.kopf({wenn:`isValid(datum._v) && isValid(datum.${f}) && datum._sl > ckF`, x:'datum._x', y:Y('datum.'+f), groesse:E(pun), farbe});
    /* Endbeschriftung; kumuliert und gleitend enden beim vollen Jahr im selben Wert, dann steht er einmal */
    c.schrift({name:'endwert', wenn:`datum._i === datum._n${i===1?' && datum._bk':i===2?' && datum._bv':''}`, align:'left', x:'datum._x+ckF*0.7', y:i===1?`${Y('datum._ku')}+ckF*1.15`:i===0?Y('datum._gg'):Y('datum._v0'), breite:'width-datum._x-ckF*0.7', text:i===0?c.fW('datum._gg'):i===1?`${lit(n)}+(datum._gt ? ' '+${c.fW('datum._ku')} : '')`:c.fW('datum._v'), farbe:i===0?F.text:farbe, fett:i===0});
    if(i===0) c.schrift({name:'endname', wenn:'datum._i === datum._n && width > ckF*32 && isValid(datum._gl)', align:'left', x:'datum._x+ckF*0.7', y:Y('datum._gl')+'-ckF*1.15', text:lit(n), farbe});
    if(i===2) c.schrift({name:'endname', wenn:'datum._i === datum._n && datum._bn', align:'left', x:'datum._x+ckF*0.7', y:Y('datum._v0')+'-ckF*1.15', text:lit(n), farbe});
  });
  c.linie({name:'nulllinie', auswahl:false, wenn:'datum._i === 1', x:'datum._L', x2:'width-ckP-datum._R', y:'datum._y0'}); achsText(c);
}
CKD.typ('z-diagramm',{gruppe:'zeit', name:{de:'Z-Diagramm',en:'Z chart'}, info:{de:'Monatswert, kumulierter Wert und gleitende zwölf Monate auf einer Skala. Die gleitende Linie braucht zwölf Monate mit Vorjahr oder mehr als zwölf Monate Ist.',en:'Monthly value, cumulative value and rolling twelve months on one scale. The rolling line needs twelve months with previous year or more than twelve months of actuals.'},
  felder:Z.zeitFelder, vorgabe:{referenz:'PY'}, fest:{referenz:'PY',referenz2:null}, beispiel:Z.zeitDaten, titel:T(U[0],U[1],o=>o.sprache==='en'?'2026 AC and FC, monthly, cumulative, rolling 12M':'2026 AC und FC, Monat, kumuliert, gleitend 12 M'), bau:zdiagramm});

/* --- Fächer: Ist, Forecast und Bandbreite --- */
function faecher(c,o){
  const F=c.farben; Z.werte(c,Object.assign({},o,{referenz:null,referenz2:null})); c.zahl('_lw','lo').zahl('_hw','hi');
  c.calc('_li','isValid(datum._ist) ? datum._i : 0').agg([['max','_li','_lm']]);
  c.calc('_lw','datum._i === datum._lm ? datum._v : datum._lw').calc('_hw','datum._i === datum._lm ? datum._v : datum._hw');
  c.calc('_ho','max(0, datum._v, datum._hw)').calc('_ti','min(0, datum._v, datum._lw)'); br(c,'datum._v');
  c.agg([['max','_ho','_mx'],['min','_ti','_mn'],['max','_br','_brch'],['max','_v','_vx'],['min','_v','_vn']]).calc('_amax','max(datum._mx, -datum._mn)').calc('_dmaxa','datum._amax').zahlenformat();
  c.calc('_tw',c.fW('datum._v')).calc('_tl','length(datum._tw)').agg([['max','_tl','_tm']]);
  achseX(c,null,'(datum._tm+1)*ckF*0.57+ckF*0.7'); c.calc('_u','max(0, datum._H-ckF*1.6-(datum._mn < 0 ? ckF*1.4 : 0))/max(1e-9, datum._mx-datum._mn)').calc('_y0','datum._U-(datum._mn < 0 ? ckF*1.4 : 0)+datum._mn*datum._u');
  c.calc('_wx','datum._v === datum._vx ? datum._i : 0').calc('_wn','datum._v === datum._vn ? datum._i : 0').agg([['max','_wx','_ix'],['max','_wn','_in']]).calc('_ab','(datum._tm*ckF*0.84+3)/datum._sl');
  c.calc('_wz','datum._i < datum._lm && (datum._tm*ckF*0.56+3 <= datum._sl || (datum._i === datum._ix && datum._lm-datum._i > datum._ab) || (datum._i === datum._in && datum._lm-datum._i > datum._ab && abs(datum._i-datum._ix) > datum._ab)) || (datum._i === datum._lm && datum._i < datum._n)');
  c.tipp([['Periode','datum._k','text'],['AC/FC','datum._v'],['Untergrenze','datum._lw'],['Obergrenze','datum._hw']]);
  const Y=v=>`datum._y0-(${v})*datum._u`, d=E('max(1.8, ckF*0.22)');
  c.band({name:'bandbreite', wenn:'datum._i >= datum._lm && isValid(datum._lw) && isValid(datum._hw)', x:'datum._x', y:Y('datum._lw'), y2:Y('datum._hw'), fuell:'#DDDDDD'});
  c.zug({name:'linie_ist', wenn:'isValid(datum._ist)', x:'datum._x', y:Y('datum._v'), dicke:d});
  c.zug({name:'linie_forecast', wenn:'datum._i >= datum._lm && isValid(datum._v)', x:'datum._x', y:Y('datum._v'), muster:[5,3], dicke:d});
  c.kopf({wenn:'isValid(datum._v) && datum._sl > ckF', x:'datum._x', y:Y('datum._v'), groesse:E('pow(clamp(datum._sl*0.16, 0, ckF*0.55), 2)')});
  c.linie({name:'nulllinie', auswahl:false, wenn:'datum._i === 1', x:'datum._L', x2:'width-ckP-datum._R', y:'datum._y0'});
  c.schrift({name:'werte', wenn:'datum._wz && isValid(datum._v)', x:'max(datum._x, datum._tl*ckF*0.28+1)', y:Y('datum._v')+'-ckF*0.95', text:'datum._tw'});
  /* Endwerte: Forecast mittig, Grenzen mit Mindestabstand */
  c.calc('_ye',`datum._fc && isValid(datum._lw) ? min(${Y('datum._v')}, datum._U-ckF*1.75) : ${Y('datum._v')}`);
  const w='datum._i === datum._n && isValid(datum._v)', x='datum._x+ckF*0.7';
  c.schrift({name:'endwert', wenn:w, align:'left', x, y:'datum._ye', text:'datum._tw', fett:true});
  c.schrift({name:'endwert', wenn:w+' && datum._fc && isValid(datum._hw)', align:'left', x, y:`min(${Y('datum._hw')}, datum._ye-ckF*1.15)`, text:c.fW('datum._hw'), farbe:F.leise});
  c.schrift({name:'endwert', wenn:w+' && datum._fc && isValid(datum._lw)', align:'left', x, y:`min(max(${Y('datum._lw')}, datum._ye+ckF*1.15), datum._U-ckF*0.6)`, text:c.fW('datum._lw'), farbe:F.leise});
  achsText(c); c.legende=[['linie','AC',F.ist],['strich','FC',F.ist],['farbe',o.sprache==='en'?'Range':'Bandbreite','#DDDDDD']];
}
CKD.typ('faecher',{gruppe:'zeit', name:{de:'Forecast mit Bandbreite',en:'Forecast with range'}, info:{de:'Ist, Forecast und eine Spanne aus Unter- und Obergrenze.',en:'Actual, forecast and a range from lower to upper bound.'}, vorgabe:{referenz:null},
  felder:()=>[F_KAT,F_AC,F_FC,{rolle:'lo',name:'Untergrenze',typ:'numeric',art:'measure',info:'Unteres Ende der Spanne.'},{rolle:'hi',name:'Obergrenze',typ:'numeric',art:'measure',info:'Oberes Ende der Spanne.'}],
  beispiel:()=>MON.map((k,i)=>({k,ac:i<9?AC[i]:null,fc:i<9?null:AC[i],lo:i<9?null:AC[i]-[6,13,21][i-9],hi:i<9?null:AC[i]+[6,13,21][i-9]})), titel:T(U[0],U[1],o=>o.sprache==='en'?'2026 AC and FC with range':'2026 AC und FC mit Bandbreite'), bau:faecher});

/* --- Vorher-Nachher (Slope) --- */
function slope(c,o){
  const F=c.farben, ref=o.referenz; CKD.struktur.roh(c,o); c.filter('isValid(datum._v) && isValid(datum._r)').calc('_ho','max(datum._v, datum._r)').calc('_ti','min(datum._v, datum._r)'); Z.abw(c); br(c,'datum._v','datum._r');
  c.agg([['count',null,'_n'],['max','_ho','_mx'],['min','_ti','_mn'],['max','_br','_brch']]).calc('_mx','max(0, datum._mx)').calc('_mn','min(0, datum._mn)').calc('_amax','max(datum._mx, -datum._mn)').calc('_dmaxa','datum._amax').zahlenformat();
  c.calc('_tl',`${c.fW('datum._r')}`).calc('_tr',`${c.fW('datum._v')}+'  '+datum._k`).calc('_l1','length(datum._tl)').calc('_l2','length(datum._tr)').calc('_l3',`length(${c.fP('datum._p',undefined,true)})`).agg([['max','_l1','_a1'],['max','_l2','_a2'],['max','_l3','_a3']]);
  c.calc('_xl','ckP+datum._a1*ckF*0.57+ckF*0.8').calc('_xr','width-ckP-min(datum._a2*ckF*0.57, width*0.42)-ckF*0.8-(width > ckF*30 ? datum._a3*ckF*0.57+ckF*0.6 : 0)').calc('_oT','ckO+ckF*1.6').calc('_uT','height-ckP-ckF*0.8');
  c.calc('_u','(datum._uT-datum._oT)/max(1e-9, datum._mx-datum._mn)').calc('_yl','datum._oT+(datum._mx-datum._r)*datum._u').calc('_yr','datum._oT+(datum._mx-datum._v)*datum._u');
  /* Beschriftungen entzerren: von oben nach unten schieben, dann am unteren Rand auffangen */
  c.calc('_h','min(ckF*1.18, (datum._uT-datum._oT)/max(1, datum._n-1))');
  for(const [y,p,q] of [['_yl','_pl','_jl'],['_yr','_pr','_jr']]){
    c.fenster([['row_number',null,q]],{sort:[{field:y}]}).calc(p,`datum.${y}-datum.${q}*datum._h`).fenster([['max',p,p]],{sort:[{field:q}],frame:[null,0]}).calc(p,`datum.${p}+datum.${q}*datum._h`);
    c.calc(p,`datum.${p}-(datum._uT-(datum._n-datum.${q})*datum._h)`).calc(p,`min(0, datum.${p})+(datum._uT-(datum._n-datum.${q})*datum._h)`);
  }
  c.tipp([['Kategorie','datum._k','text'],[ref,'datum._r'],['AC','datum._v'],['Δ'+ref,'datum._d','delta'],['Δ'+ref+' %','datum._p','prozent']]);
  c.fenster([['row_number',null,'_i']]).calc('_kk','max(1, ceil(ckF*1.08/max(0.01, datum._h)))');
  const far=c.urteil('datum._d'), eins={wenn:'datum._i === 1',auswahl:false,tip:false};
  c.linie({name:'achse',...eins, x:'datum._xl', y:'datum._oT-ckF*0.4', y2:'datum._uT+ckF*0.4', farbe:ref==='PY'?F.vorjahr:F.ist}); c.linie({name:'achse',...eins, x:'datum._xr', y:'datum._oT-ckF*0.4', y2:'datum._uT+ckF*0.4'});
  c.linie({name:'verlauf', x:'datum._xl', x2:'datum._xr', y:'datum._yl', y2:'datum._yr', farbe:far, dicke:E('max(1.6, ckF*0.17)'), tip:undefined});
  c.punkt({name:'referenz', x:'datum._xl', y:'datum._yl', fuell:ref==='PY'?F.vorjahr:F.grund, strich:ref==='PY'?F.vorjahr:F.ist}); c.punkt({name:'ist', x:'datum._xr', y:'datum._yr'});
  c.schrift({name:'wert_referenz', align:'right', x:'datum._xl-ckF*0.7', y:'datum._pl', text:'datum._tl', wenn:'(datum._jl-1) % datum._kk === 0'}); c.schrift({name:'wert_ist', align:'left', x:'datum._xr+ckF*0.7', y:'datum._pr', text:'datum._tr', wenn:'(datum._jr-1) % datum._kk === 0', breite:'width*0.42'});
  c.schrift({name:'prozent', align:'right', x:'width-ckP', y:'datum._pr', text:c.fP('datum._p',undefined,true), farbe:far, wenn:'width > ckF*30 && (datum._jr-1) % datum._kk === 0'});
  c.schrift({...eins, name:'kopf', x:'datum._xl', y:'ckO+ckF*0.6', text:lit(ref), farbe:F.leise}); c.schrift({...eins, name:'kopf', x:'datum._xr', y:'ckO+ckF*0.6', text:lit('AC'), farbe:F.leise});
  c.decke({wenn:'datum._i === 1', tip:false, x:'0', x2:'width', y:'ckO', y2:'ckO+ckF*1.2'});
}
CKD.typ('slope',{gruppe:'struktur', name:{de:'Vorher-Nachher',en:'Slope chart'}, info:{de:'Referenz links, Ist rechts, je Kategorie eine Linie. Beschriftungen weichen einander aus.',en:'Reference left, actual right, one line per category. Labels avoid each other.'}, vorgabe:{referenz:'PY'},
  felder:CKD.struktur.strukturFelder, beispiel:o=>CKD.TYPEN.balken.beispiel(o), titel:T(U[0],U[1],o=>'2026 AC, '+o.referenz), bau:slope});
})();
