/* Zeitreihen: Säulen, Linie, Kombination, mit Abweichungen in Ebenen */
(function(){ const CKD=globalThis.CKD, {E,lit}=CKD;

/* Gemeinsame Felder: Kategorie, AC, FC, Referenz(en) */
const F_KAT={rolle:'k', name:'Periode', typ:'text', art:'column', info:'Zeitachse, z. B. Monat. Sortierung kommt aus dem Visual.'};
const F_AC={rolle:'ac', name:'AC', typ:'numeric', art:'measure', info:'Ist. In Forecast-Perioden leer.'};
const F_FC={rolle:'fc', name:'FC', typ:'numeric', art:'measure', info:'Forecast. Wird gezeigt, wo AC leer ist. Kein Forecast? AC noch einmal zuordnen.'};
const refFeld=(o,rolle,sz)=>({rolle, name:sz, typ:'numeric', art:'measure', info:(sz==='PY'?'Vorjahr':sz==='FC'?'Forecast':sz==='BU'?'Budget':'Plan')+' als Referenz.'});
const zeitFelder=o=>[F_KAT,F_AC,F_FC].concat(o.referenz?[refFeld(o,'ref',o.referenz)]:[], o.referenz2?[refFeld(o,'ref2',o.referenz2)]:[]);

const MON=['Jan','Feb','Mrz','Apr','Mai','Jun','Jul','Aug','Sep','Okt','Nov','Dez'];
const AC=[97,102,88,110,105,118,112,96,121,117,124,131], PY=[90,95,96,99,108,104,106,101,107,111,113,118], PL=[92,98,99,103,107,108,110,104,112,114,116,119];
const zeitDaten=o=>MON.map((k,i)=>({k, ac:i<9?AC[i]:null, fc:i<9?null:AC[i], ref:o.referenz==='PY'?PY[i]:PL[i], ref2:o.referenz2==='PY'?PY[i]:PL[i]}));

/* Abweichung. Δ% nur, wo sie deutbar ist: Referenz ungleich 0 und kein Vorzeichenwechsel */
function abw(c){
  c.calc('_d','isValid(datum._v) && isValid(datum._r) ? datum._v-datum._r : null');
  c.calc('_p','isValid(datum._d) && datum._r !== 0 && datum._v*datum._r >= 0 ? datum._d/abs(datum._r)*100 : null');
}
/* Vorbereitung für alle Zeit- und Strukturtypen: _k,_ac,_ist,_fc,_v,_r,_d,_p und Extremwerte */
function werte(c,o){
  c.text('_k','k').zahl('_ist','ac');
  if(c.hat('fc')) c.zahl('_fcw','fc'); else c.calc('_fcw','null');
  c.calc('_v','isValid(datum._ist) ? datum._ist : datum._fcw').calc('_fc','!isValid(datum._ist) && isValid(datum._fcw)');
  if(o.referenz) c.zahl('_r','ref'); else c.calc('_r','null');
  if(o.referenz2) c.zahl('_r2','ref2'); else c.calc('_r2','null');
  abw(c);
  c.fenster([['row_number',null,'_i']]);
  c.agg([['count',null,'_n']]);
}
CKD.zeit={werte, abw, zeitFelder, zeitDaten, MON, AC, PY, PL, F_KAT, F_AC, F_FC, refFeld};

function zeitchart(c,o,b){
  werte(c,o);
  const ref=o.referenz, ref2=o.referenz2, hatRef=!!ref&&b.basis!=='ohne', F=c.farben;
  c.param('ckAbwZoom', 1);          /* Lupe für die Δ-Ebene; 1 = gleiche Skala wie die Basis */
  c.param('ckKappung', 100);        /* Δ% darüber werden gekappt und mit Dreieck markiert */
  c.calc('_hi',`max(0, datum._v, ${b.basis==='ohne'?'0':'datum._r, datum._r2'})`).calc('_lo',`min(0, datum._v, ${b.basis==='ohne'?'0':'datum._r, datum._r2'})`);
  c.calc('_pk','isValid(datum._p) ? clamp(datum._p, -ckKappung, ckKappung) : 0');
  c.calc('_br','(isValid(datum._v) && datum._v !== round(datum._v)) || (isValid(datum._r) && datum._r !== round(datum._r)) ? 1 : 0');
  /* Beschriftungen ab Null und n.a. stehen oberhalb der Achse und brauchen dort Platz */
  c.calc('_nf','isValid(datum._p) && datum._p < 0 ? 0 : 1').calc('_df','isValid(datum._d) && datum._d >= 0 ? 1 : 0');
  c.agg([['max','_nf','_nr'],['max','_df','_dr'],['max','_hi','_mx'],['min','_lo','_mn'],['max','_d','_dx'],['min','_d','_dn'],['max','_pk','_px'],['min','_pk','_pn'],['max','_br','_brch'],['max','_v','_vx'],['min','_v','_vn']]);
  c.calc('_dx','max(0, datum._dx)').calc('_dn','min(0, datum._dn)').calc('_px','max(0, datum._px)').calc('_pn','min(0, datum._pn)');
  c.calc('_dmaxa','max(datum._dx, -datum._dn)').calc('_amax', b.basis==='ohne'?'datum._dmaxa':'max(datum._mx, -datum._mn)').zahlenformat();
  /* senkrecht: Ebenen fallen weg, wenn die Kachel zu flach ist */
  c.calc('_U','height-ckP-ckF*1.5').calc('_H','datum._U-ckO');
  const mitBasis=b.basis!=='ohne';
  c.calc('_zr', b.rel?(mitBasis?'datum._H > ckF*17':(b.abs?'datum._H > ckF*10':'true')):'false').calc('_za', b.abs?(mitBasis?'datum._H > ckF*10':'true'):'false');
  /* waagrecht */
  const eb=(b.abs?1:0)+(b.rel?1:0);
  c.calc('_L', eb&&b.basis!=='ohne'?'datum._za || datum._zr ? ckP+ckF*3.3 : ckP':'ckP').calc('_sl','(width-datum._L-ckP)/datum._n').calc('_x','datum._L+(datum._i-0.5)*datum._sl');
  /* Beschriftung der Zeitachse: passt nicht jede, dann jede zweite, dritte … (vom Ende her) */
  c.achsmass();
  c.calc('_Hr', b.rel?(mitBasis||b.abs?'datum._zr ? datum._H*0.24 : 0':'datum._H'):'0');
  /* Basis und Δ teilen sich EINE Skala: Pixel je Einheit */
  const lab='ckF*1.35';
  c.calc('_spB', mitBasis?'datum._mx-datum._mn':'0').calc('_spA','datum._za ? (datum._dx-datum._dn)*ckAbwZoom : 0');
  c.calc('_fix',`${mitBasis?`${lab}*((datum._mn < 0 ? 1 : 0)+${b.basis==='integriert'?1.9:1})`:'0'} + (datum._za ? ${lab}*((datum._dr ? 1 : 0)+(datum._dn < 0 ? 1 : 0))+ckF*0.6 : 0)`);
  c.calc('_u','max(0, datum._H-datum._Hr-datum._fix)/max(1e-9, datum._spB+datum._spA)');
  c.calc('_y0', mitBasis?`datum._U-(datum._mn < 0 ? ${lab} : 0)+datum._mn*datum._u`:'0');
  c.calc('_ya',`ckO+datum._Hr+(datum._dr ? ${lab} : ckF*0.3)+datum._dx*datum._u*ckAbwZoom`);
  c.calc('_ur',`max(0, datum._Hr-ckF*0.6-${lab}*((datum._nr ? 1 : 0)+(datum._pn < 0 ? 1 : 0)))/max(1e-9, datum._px-datum._pn)`);
  c.calc('_yr',`ckO+(datum._nr ? ${lab} : ckF*0.3)+datum._px*datum._ur`);
  c.calc('_bw',`min(datum._sl*${hatRef&&b.basis==='saeule'?0.52:0.66}, 96)`).calc('_vs', hatRef&&b.basis==='saeule'?'datum._bw*0.18':'0');
  c.calc('_xa',`datum._x+datum._vs${ref2?'-datum._sl*0.09':''}`).calc('_xr',`datum._x-datum._vs${ref2?'-datum._sl*0.09':''}`);
  /* Wertelabels: alle, wenn sie passen, sonst Minimum, Maximum und letzter Wert */
  c.calc('_tw',c.fW('datum._v')).calc('_twl','length(datum._tw)').calc('_td',c.fD('datum._d')).calc('_tdl','length(datum._td)').calc('_tp',c.fP('datum._p','datum._px-datum._pn < 100 ? 1 : 0', b.basis==='ohne')).calc('_tpl','length(datum._tp)');
  c.calc('_wx','datum._v === datum._vx ? datum._i : 0').calc('_wn','datum._v === datum._vn ? datum._i : 0');
  c.agg([['max','_twl','_twm'],['max','_tdl','_tdm'],['max','_tpl','_tpm'],['max','_wx','_ix'],['max','_wn','_in']]);
  const passt=f=>`(datum.${f}*ckF*0.56+3 <= datum._sl)`;
  const abst=f=>`(datum.${f}*ckF*0.84+3)/datum._sl`;
  c.calc('_wz',`${passt('_twm')} || datum._i === datum._n || (datum._i === datum._ix && datum._n-datum._i > ${abst('_twm')}) || (datum._i === datum._in && datum._n-datum._i > ${abst('_twm')} && abs(datum._i-datum._ix) > ${abst('_twm')})`);
  c.calc('_dz',passt('_tdm')).calc('_pz',passt('_tpm'));
  if(b.basis==='ohne'){ /* reine Δ-Typen: wird es eng, bleiben größte und kleinste Abweichung beschriftet */
    const q=b.rel?'_p':'_d', z=b.rel?'_pz':'_dz', m=b.rel?'_tpm':'_tdm';
    c.agg([['max',q,'_qx'],['min',q,'_qn']]).calc('_q1',`isValid(datum.${q}) && datum.${q} === datum._qx ? datum._i : 0`).calc('_q2',`isValid(datum.${q}) && datum.${q} === datum._qn ? datum._i : 0`).agg([['max','_q1','_j1'],['max','_q2','_j2']]);
    c.calc(z,`datum.${z} || datum._i === datum._j1 || (datum._i === datum._j2 && (datum._qx*datum._qn < 0 || abs(datum._j1-datum._j2) > ${abst(m)}))`);
  }
  c.tipp([['Periode','datum._k','text'],['AC/FC','datum._v']].concat(ref?[[ref,'datum._r'],['Δ'+ref,'datum._d','delta'],['Δ'+ref+' %','datum._p','prozent']]:[], ref2?[[ref2,'datum._r2']]:[]));
  const linRef=[ref==='PY'?'linie':b.basis==='integriert'?'linie':'fein',ref,ref==='PY'?F.vorjahr:F.ist];
  c.legende=(b.basis==='linie'?[['linie','AC',F.ist]].concat(c.hat('fc')?[['strich','FC',F.ist]]:[]):['AC'].concat(c.hat('fc')?['FC']:[])).concat(b.basis==='ohne'?[]:ref?[b.basis==='saeule'?ref:linRef]:[], ref2&&b.basis.startsWith('saeule')?[['dreieck',ref2,ref2==='PY'?F.vorjahr:F.grund]]:[]);
  const eins={auswahl:false,tip:false,wenn:'datum._i === 1'}, xl='datum._L', xr='width-ckP';

  /* --- Δ%-Ebene: Nadeln --- */
  if(b.rel){
    const y=`datum._yr-datum._pk*datum._ur`, w='datum._zr && isValid(datum._p)', far=c.urteil('datum._p');
    c.linie({name:'abw_prozent', wenn:w, x:'datum._x', y:'datum._yr', y2:y, farbe:far, dicke:E('clamp(datum._sl*0.09, 1.5, 4)'), tip:undefined});
    c.achse(ref,{...eins, wenn:'datum._zr && datum._i === 1', x:xl, x2:xr, y:'datum._yr'});
    c.kopf({wenn:w+' && abs(datum._p) <= ckKappung', x:'datum._x', y, form:'square', groesse:E('pow(clamp(datum._sl*0.2, 3, ckF*0.62), 2)')});
    c.punkt({wenn:w+' && abs(datum._p) > ckKappung', x:'datum._x', y, form:E(`datum._p > 0 ? 'triangle-up' : 'triangle-down'`), groesse:E('pow(clamp(datum._sl*0.3, 4, ckF*0.8), 2)'), fuell:far, strich:far});
    c.schrift({wenn:'datum._zr && datum._pz && isValid(datum._v)', x:'clamp(datum._x, datum._tpl*ckF*0.28+1, max(datum._tpl*ckF*0.28+1, width-1-datum._tpl*ckF*0.28))', y:`(${y}) + (isValid(datum._p) && datum._p < 0 ? 1 : -1)*ckF*0.95`, text:'datum._tp', farbe:E(`isValid(datum._p) ? ${lit(F.text)} : ${lit(F.leise)}`)});
    if(mitBasis||b.abs) c.schrift({...eins, wenn:'datum._zr && datum._i === 1', align:'left', x:'ckP', y:'datum._yr', text:lit('Δ'+ref+' %'), farbe:F.leise, breite:'ckF*3.2'});
  }
  /* --- Δ-Ebene: Säulen, gleiche Skala wie die Basis --- */
  if(b.abs){
    const g={x:'datum._xa-datum._bw/2', x2:'datum._xa+datum._bw/2', y:'datum._ya', y2:'datum._ya-datum._d*datum._u*ckAbwZoom'}, far=c.urteil('datum._d'), w='datum._za && isValid(datum._d) && datum._d !== 0';
    c.flaeche({name:'abw_absolut', ...g, wenn:w+' && !datum._fc', fuell:far});
    c.flaeche({...g, wenn:w+' && datum._fc', fuell:F.grund, strich:far, dicke:E('max(1, ckF*0.12)')}); c.schraffur({...g, wenn:w+' && datum._fc', farbe:far});
    c.achse(ref,{...eins, wenn:'datum._za && datum._i === 1', x:xl, x2:xr, y:'datum._ya'});
    c.schrift({wenn:'datum._za && datum._dz && isValid(datum._d)', x:'clamp(datum._xa, datum._tdl*ckF*0.28+1, max(datum._tdl*ckF*0.28+1, width-1-datum._tdl*ckF*0.28))', y:'datum._ya-datum._d*datum._u*ckAbwZoom + (datum._d < 0 ? 1 : -1)*ckF*0.75', text:'datum._td'});
    if(mitBasis) c.schrift({...eins, wenn:'datum._za && datum._i === 1', align:'left', x:'ckP', y:'datum._ya', text:lit('Δ'+ref), farbe:F.leise, breite:'ckF*3.2'});
    if(mitBasis) c.schrift({...eins, wenn:'datum._za && datum._i === 1 && ckAbwZoom !== 1', align:'left', x:'ckP', y:'datum._ya+ckF*1.1', text:`${lit(c.t.zoom)}+ckAbwZoom`, farbe:F.leise, groesse:'ckF*0.8'});
  }
  /* --- Basis --- */
  const Y=v=>`datum._y0-(${v})*datum._u`;
  if(b.basis==='saeule'||b.basis==='saeulelinie'){
    if(ref&&b.basis==='saeule') c.szenario(ref,{name:'referenz', wenn:'isValid(datum._r)', x:'datum._xr-datum._bw/2', x2:'datum._xr+datum._bw/2', y:'datum._y0', y2:Y('datum._r')});
    const g={x:'datum._xa-datum._bw/2', x2:'datum._xa+datum._bw/2', y:'datum._y0', y2:Y('datum._v')};
    c.szenario('AC',{name:'ist', wenn:'isValid(datum._v) && !datum._fc', ...g}); c.szenario('FC',{name:'forecast', wenn:'datum._fc', ...g});
    if(ref&&b.basis==='saeulelinie') linieIn(ref,'_r');
    if(ref2) c.punkt({name:'referenz2', wenn:'isValid(datum._r2)', x:'datum._xa+datum._bw/2+min(ckF*0.4, datum._sl*0.1)', y:Y('datum._r2'), form:'triangle-left', groesse:E('pow(clamp(datum._sl*0.17, 3, ckF*0.8), 2)'), fuell:ref2==='PY'?F.vorjahr:F.grund, strich:ref2==='PY'?F.vorjahr:F.ist});
  }
  if(b.basis==='integriert'){
    const g={x:'datum._xa-datum._bw/2', x2:'datum._xa+datum._bw/2', y:'datum._y0', y2:Y('datum._v')}, far=c.urteil('datum._d');
    c.szenario('AC',{name:'ist', wenn:'isValid(datum._v) && !datum._fc', ...g}); c.szenario('FC',{name:'forecast', wenn:'datum._fc', ...g});
    const d={x:'datum._xa-(datum._d < 0 ? 0 : datum._bw/2)', x2:'datum._xa+datum._bw/2', y:Y('datum._r'), y2:Y('datum._v')}, w='isValid(datum._d) && datum._d !== 0';
    c.flaeche({name:'abweichung', ...d, wenn:w+' && !datum._fc', fuell:far});
    c.flaeche({name:'abweichung_fc', ...d, wenn:w+' && datum._fc', fuell:F.grund, strich:far}); c.schraffur({name:'abweichung_fc', ...d, wenn:w+' && datum._fc', farbe:far});
    c.linie({name:'referenz', wenn:'isValid(datum._r)', x:'datum._xa-datum._bw/2-datum._sl*0.09', x2:'datum._xa+datum._bw/2+datum._sl*0.09', y:Y('datum._r'), farbe:ref==='PY'?F.vorjahr:F.ist, dicke:E('max(1.5, ckF*0.16)')});
    c.schrift({name:'delta', wenn:'datum._dz && isValid(datum._d)', x:'datum._xa', y:`${Y('max(0, datum._v, datum._r)')}-ckF*0.8`, text:'datum._td', farbe:far});
  }
  if(b.basis==='linie'){ if(ref) linieIn(ref,'_r'); linieIn('AC','_v'); }
  function linieIn(sz,f){
    const pun='pow(clamp(datum._sl*0.16, 0, ckF*0.55), 2)', y=Y('datum.'+f);
    if(sz==='AC'){
      c.zug({name:'linie_ist', wenn:'isValid(datum._v) && !datum._fc', x:'datum._x', y, dicke:E('max(1.8, ckF*0.22)')});
      /* Forecast schließt am letzten Ist an */
      c.zug({name:'linie_forecast', vor:[{joinaggregate:[{op:'max',field:'_li',as:'_lm'}]}], wenn:'isValid(datum._v) && datum._i >= datum._lm', x:'datum._x', y, muster:[5,3], dicke:E('max(1.8, ckF*0.22)')});
      c.ebenen[c.ebenen.length-1].transform.unshift({calculate:'isValid(datum._ist) ? datum._i : 0', as:'_li'});
      c.kopf({wenn:'isValid(datum._v) && datum._sl > ckF', x:'datum._x', y, groesse:E(pun)});
    } else {
      c.zug({name:'linie_referenz', wenn:`isValid(datum.${f})`, x:'datum._x', y, farbe:sz==='PY'?F.vorjahr:F.ist, dicke:E(sz==='PY'?'max(1.6, ckF*0.18)':'1.2'), muster:sz==='PY'?undefined:[2,2]});
      c.punkt({wenn:`isValid(datum.${f}) && datum._sl > ckF`, x:'datum._x', y, groesse:E(pun+'*0.7'), fuell:sz==='PY'?F.vorjahr:F.grund, strich:sz==='PY'?F.vorjahr:F.ist});
    }
  }
  if(mitBasis){
    c.linie({name:'nulllinie', ...eins, x:xl, x2:xr, y:'datum._y0', dicke:E('max(1, ckF*0.12)')});
    /* Label steht über der höheren der beiden Säulen, damit die Referenz es nicht verdeckt */
    const oben=hatRef?(b.basis==='integriert'?'max(0, datum._v, datum._r)':b.basis==='saeule'?'max(datum._v, isValid(datum._r) ? datum._r : datum._v)':'datum._v'):'datum._v', unten=hatRef&&b.basis==='saeule'?'min(datum._v, isValid(datum._r) ? datum._r : datum._v)':'datum._v';
    const seite=b.basis==='saeule'||!ref?'datum._v < 0':'datum._v < 0 || (isValid(datum._r) && datum._v < datum._r && '+(b.basis==='linie'?'true':'false')+')';
    const ort=b.basis==='saeulelinie'?'max(datum._v, isValid(datum._r) && abs(datum._r-datum._v)*datum._u < ckF*1.5 ? datum._r : datum._v)':oben;
    c.schrift({name:'werte', wenn:'datum._wz && isValid(datum._v)', x:'clamp(datum._xa, datum._twl*ckF*0.28+1, max(datum._twl*ckF*0.28+1, width-ckP*0.4-datum._twl*ckF*0.28))', y:`(${seite}) && ${Y(unten)}+ckF*1.34 <= datum._U ? ${Y(unten)}+ckF*0.85 : ${Y(ort)}-ckF*(${b.basis==='integriert'?'datum._dz && isValid(datum._d) ? 1.95 : 0.8':'0.8'})`, text:'datum._tw'});
  }
  c.achstext();
}
CKD.zeitchart=zeitchart;

const info=(de,en)=>({de,en});
const T=(was,f)=>({de:['DataKitchen Inc.',was[0],f],en:['DataKitchen Inc.',was[1],f]});
const mit=(o)=>(o.sprache==='en'?'AC and FC':'AC und FC')+(o.referenz?', '+o.referenz:'')+(o.referenz2?', '+o.referenz2:'');
const def=(id,de,en,b,inf,vorgabe,abw)=>CKD.typ(id,{gruppe:'zeit', name:{de,en}, info:inf, felder:zeitFelder, beispiel:zeitDaten, vorgabe,
  titel:T(['Umsatz in Mio. EUR','Net sales in EUR m'], o=>'2026 '+(b.basis==='ohne'?abw.map(a=>a.replace('R',o.referenz)).join(', '):mit(o)+(abw?', '+abw.map(a=>a.replace('R',o.referenz)).join(', '):''))), bau:(c,o)=>zeitchart(c,o,b)});
def('saeulen','Säulen','Columns',{basis:'saeule'},info('Ist und Forecast gegen eine Referenz über die Zeit.','Actual and forecast against a reference over time.'),{referenz:'PY'});
def('saeulen-varianz','Säulen mit Δ und Δ%','Columns with Δ and Δ%',{basis:'saeule',abs:true,rel:true},info('Drei Ebenen: Δ% als Nadeln, Δ als Säulen in gleicher Skala, darunter Ist und Plan. In flachen Kacheln fallen die oberen Ebenen weg.','Three tiers: Δ% pins, Δ columns on the same scale, actual and plan below. Upper tiers drop out in flat tiles.'),{referenz:'PL',referenz2:'PY'},['ΔR','ΔR %']);
def('saeulen-linie','Säulen und Linie','Columns and line',{basis:'saeulelinie'},info('Ist als Säule, Referenz als Linie, eine gemeinsame Skala.','Actual as columns, reference as a line, one shared scale.'),{referenz:'PY'});
def('saeulen-integriert','Säulen, Δ integriert','Columns, integrated Δ',{basis:'integriert'},info('Die Abweichung zur Referenz sitzt farbig in der Säule.','The variance to the reference sits inside the column in colour.'),{referenz:'PL'},['ΔR']);
def('linie','Linie','Line',{basis:'linie'},info('Verlauf mit Referenzlinie, für viele Perioden geeignet.','Trend with reference line, suited to many periods.'),{referenz:'PY'});
def('delta-absolut','Δ absolut','Δ absolute',{basis:'ohne',abs:true},info('Nur die absolute Abweichung zur Referenz.','Only the absolute variance to the reference.'),{referenz:'PY'},['ΔR']);
def('delta-prozent','Δ in Prozent','Δ in percent',{basis:'ohne',rel:true},info('Nur die relative Abweichung, Ausreißer werden gekappt und markiert.','Only the relative variance, outliers are capped and marked.'),{referenz:'PY'},['ΔR %']);
})();
