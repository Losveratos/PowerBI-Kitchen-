/* Strukturvergleiche: Zeilen untereinander, Balken waagrecht.
   Balken, Bullet, Punkte, GuV-Wasserfall, Brücke, Tabellen, Pareto, Tornado */
(function(){ const CKD=globalThis.CKD, {E,lit}=CKD, {abw,refFeld}=CKD.zeit;

const F_KAT={rolle:'k', name:'Kategorie', typ:'text', art:'column', info:'Zeile, z. B. Produktgruppe. Beginnt der Name mit „=“, gilt die Zeile als Summe.'};
const F_GRP={rolle:'g', name:'Gruppe', typ:'text', art:'column', info:'Übergeordnete Ebene, z. B. Region.'};
const F_AC={rolle:'ac', name:'AC', typ:'numeric', art:'measure', info:'Ist.'};
const strukturFelder=o=>[F_KAT,F_AC].concat(o.referenz?[refFeld(o,'ref',o.referenz)]:[], o.referenz2?[refFeld(o,'ref2',o.referenz2)]:[]);
const gruppenFelder=o=>[F_GRP].concat(strukturFelder(o));

/* Quellwerte lesen */
function roh(c,o){
  c.text('_k','k').calc('_su',"slice(datum._k, 0, 1) === '='").calc('_k','datum._su ? trim(slice(datum._k, 1)) : datum._k');
  if(c.hat('g')) c.text('_g','g');
  c.zahl('_v','ac'); if(c.hat('fc')) c.zahl('_fcw','fc').calc('_fc','!isValid(datum._v) && isValid(datum._fcw)').calc('_v','isValid(datum._v) ? datum._v : datum._fcw'); else c.calc('_fc','false');
  if(o.referenz) c.zahl('_r','ref'); else c.calc('_r','null');
  if(o.referenz2) c.zahl('_r2','ref2'); else c.calc('_r2','null');
}

/* Laufende Summe der GuV: „=“-Zeilen setzen neu auf, fehlende Zwischensummen werden gerechnet */
function laufend(c,f){
  c.calc('_mv',`datum._su || !isValid(datum.${f}) ? 0 : datum.${f}`).calc('_s1',`datum._su && isValid(datum.${f}) ? 1 : 0`);
  c.fenster([['sum','_mv','_lv'],['sum','_s1','_blk']],{sort:[{field:'_q'}],frame:[null,0]});
  c.calc('_ab',`datum._s1 ? datum.${f}-datum._lv : 0`).agg([['sum','_ab','_ver']],['_blk']).calc(f,`datum._su && !isValid(datum.${f}) ? datum._lv+datum._ver : datum.${f}`);
}
/* Zeilenraster. Was nicht passt, wird zusammengefasst: die kleinsten Beträge zu „Übrige (n)“.
   b.gruppe  Gruppenzeilen mit Zwischensumme, b.summe Summenzeile, b.bruecke Start- und Endzeile,
   b.bloecke GuV: Summenzeilen bleiben, die kleinen Posten je Abschnitt werden zusammengefasst,
   b.rest    'summe' | 'hinweis' (nur „+ n“, wenn Zeilen verschiedene Einheiten haben)
   Ergebnis: _i,_n,_y,_rh,_bh,_k,_fett, _ber = gerechnete Zeile ohne eigene Quellzeile */
function zeilen(c,o,b){
  roh(c,o);
  c.fenster([['row_number',null,'_q']]); c.agg([['count',null,'_cnt']]);
  if(b.bloecke){ laufend(c,'_v'); if(o.referenz) laufend(c,'_r'); }
  const diff='abs((isValid(datum._v) ? datum._v : 0)-(isValid(datum._r) ? datum._r : 0))';
  if(b.sortierbar){ c.param('ckSortierung', o.sortierung||b.sort||'daten');  /* daten | absteigend | aufsteigend | abweichung */
    c.calc('_s0',`ckSortierung === 'absteigend' ? -datum._v : ckSortierung === 'aufsteigend' ? datum._v : ckSortierung === 'abweichung' ? (isValid(datum._v) && isValid(datum._r) ? -${diff} : 1e300) : datum._q`);
  } else c.calc('_s0','datum._q');
  if(!b.bloecke) c.param('ckRestzeile', b.rest!=='hinweis');   /* true = Übrige als Summe, false = nur Hinweis auf weitere Zeilen */
  if(b.summe) c.param('ckSumme', o.summe!==false);
  const summen=[['_v','_v'],['_r','_r'],['_r2','_r2']];
  if(b.gruppe){ c.agg([['min','_q','_gq'],['min','_off','_goff']].concat(summen.map(([f])=>['sum',f,'_g'+f])),['_g']); }
  if(b.gruppe||b.summe||b.bruecke){
    c.calc('_v1','datum._su ? null : datum._v').calc('_r1','datum._su ? null : datum._r').calc('_r21','datum._su ? null : datum._r2');
    c.agg([['sum','_v1','_tv'],['sum','_r1','_tr'],['sum','_r21','_tr2']]);
    const erste=b.gruppe?'datum._q === datum._gq':b.bruecke?'datum._q === 1':'false', letzte=b.bruecke?'datum._q === datum._cnt':b.summe?'ckSumme && datum._q === datum._cnt':'false';
    c.calc('_em',`${erste} ? (${letzte} ? [0,1,2] : [0,1]) : ${letzte} ? [1,2] : [1]`).roh({flatten:['_em'],as:['_e']});
    const w=(f,g,t)=>`datum._e === 0 ? ${b.gruppe?g:t} : datum._e === 2 ? ${t} : datum.${f}`;
    c.calc('_v',w('_v','datum._g_v','datum._tv')).calc('_r',o.referenz?w('_r','datum._g_r','datum._tr'):'null').calc('_r2',o.referenz2?w('_r2','datum._g_r2','datum._tr2'):'null');
    c.calc('_fc','datum._fc && datum._e === 1').calc('_off',`datum._e === 1 ? datum._off : ${b.gruppe?'datum._e === 0 ? datum._goff : ':''}0`);
    c.calc('_k',`datum._e === 0 ? ${b.gruppe?'datum._g':lit(o.referenz)} : datum._e === 2 ? ${b.bruecke?lit('AC'):lit(c.t.summe)} : datum._k`);
    c.calc('_o1',`datum._e === 2 ? 1e12 : ${b.gruppe?'datum._gq':'datum._e === 0 ? -1e12 : 0'}`);
  } else c.calc('_e','1').calc('_o1','0');
  c.calc('_kopfH', b.kopf?'(height > ckF*11 ? ckF*1.7 : 0)':'0').calc('_H','height-ckP-ckO-datum._kopfH').calc('_m',`max(${b.bruecke?3:2}, floor(datum._H/(ckF*1.22)))`);
  const ordne=()=>{ c.fenster([['row_number',null,'_i']],{sort:[{field:'_o1'},{field:'_e'},{field:'_s0'}]}); c.agg([['count',null,'_n']]); };
  ordne();
  if(b.bloecke){
    c.calc('_sz','datum._su ? 1 : 0').calc('_dt','1-datum._sz').calc('_bg','-abs(datum._v)').fenster([['sum','_sz','_bl']],{sort:[{field:'_i'}],frame:[null,0]}).calc('_bl','datum._bl-datum._sz');
    c.agg([['sum','_sz','_ns']]).agg([['sum','_dt','_bd']],['_bl']).fenster([['row_number',null,'_dr']],{groupby:['_sz'],sort:[{field:'_bg'},{field:'_i'}]}).fenster([['row_number',null,'_d1']],{groupby:['_bl','_sz'],sort:[{field:'_i'}]}).calc('_e1','datum._dt === 1 && datum._d1 === 1 ? 1 : 0').agg([['sum','_e1','_nb']]);
    /* Die größten Posten der ganzen GuV bleiben einzeln, der Rest je Abschnitt braucht eine Zeile */
    c.calc('_kz','datum._m-datum._ns-datum._nb').filter('datum._n <= datum._m || datum._su || datum._kz >= 0');   /* sehr eng: nur Summenzeilen */
    c.calc('_w0','datum._n > datum._m && !datum._su && datum._dr > datum._kz ? 1 : 0').agg([['sum','_w0','_wb']],['_bl']).calc('_weg','datum._w0 === 1 && datum._wb > 1 ? 1 : 0');
    c.agg([['count',null,'_zc'],['sum','_v','_zv'],['sum','_r','_zr'],['sum','_r2','_zr2'],['min','_off','_zoff']],['_bl','_sz','_weg']).fenster([['row_number',null,'_ze']],{groupby:['_bl','_weg'],sort:[{field:'_i'}]}).filter('datum._weg === 0 || datum._ze === 1');
    const neu=()=>c.fenster([['row_number',null,'_i']],{sort:[{field:'_bl'},{field:'_sz'},{field:'_weg'},{field:'_q'}]}).agg([['count',null,'_n']]);
    neu(); c.filter('datum._n-datum._i < datum._m'); neu();
    c.calc('_rest','datum._weg === 1').calc('_rs','true');
  } else {
    if(b.gruppe){ c.filter('datum._n <= datum._m || datum._e !== 1'); ordne(); }   /* zu eng: nur die Gruppen zeigen */
    const fest=b.bruecke?'1':b.summe?'(ckSumme ? 1 : 0)':'0';
    c.calc('_zb',`datum._e === ${b.gruppe?0:1} ? 1 : 0`).calc('_rg',b.rest==='hinweis'?'datum._i':b.bruecke?`-${diff}`:`${b.sortierbar?`ckSortierung === 'abweichung' ? -${diff} : `:''}-max(abs(datum._v), abs(datum._r))`);
    c.fenster([['row_number',null,'_wr']],{sort:[{field:'_zb',order:'descending'},{field:'_rg'},{field:'_i'}]}).agg([['sum','_zb','_nz']]).calc('_weg','datum._n > datum._m && datum._zb === 1 && datum._wr > datum._m-(datum._n-datum._nz)-1 ? 1 : 0').fenster([['row_number',null,'_j']],{groupby:['_weg'],sort:[{field:'_i'}]});
    c.calc('_z',`datum._n <= datum._m ? datum._i : datum._weg === 1 ? datum._m-${fest} : datum._j >= datum._m-${fest} ? datum._j+1 : datum._j`);
    c.agg([['count',null,'_zc'],['sum','_v','_zv'],['sum','_r','_zr'],['sum','_r2','_zr2'],['max','_su','_zs'],['min','_off','_zoff']],['_z']).fenster([['row_number',null,'_ze']],{groupby:['_z'],sort:[{field:'_i'}]}).filter('datum._ze === 1');
    c.calc('_rest','datum._zc > 1').calc('_rs','ckRestzeile && !datum._zs').calc('_i','datum._z').calc('_n','min(datum._n, datum._m)');
  }
  for(const [f] of summen) c.calc(f,`datum._rest ? (datum._rs ? ${f==='_r'&&!o.referenz||f==='_r2'&&!o.referenz2?'null':'datum._z'+f.slice(1)} : null) : datum.${f}`);
  c.calc('_k',`datum._rest ? (datum._rs ? ${lit(c.t.rest)}+' ('+datum._zc+')' : '+ '+datum._zc) : datum._k`).calc('_fc','datum._fc && !datum._rest').calc('_su','datum._su && !datum._rest');
  c.calc('_off','datum._rest ? datum._zoff : datum._off').calc('_ber','datum._rest || datum._e !== 1').calc('_q','datum._i');
  c.calc('_fett',`datum._su || datum._e === 2${b.gruppe||b.bruecke?' || datum._e === 0':''}`);
  c.calc('_rh','min(datum._H/datum._n, ckF*6.5)').calc('_y','ckO+datum._kopfH+(datum._i-0.5)*datum._rh').calc('_bh','datum._rh*0.66');
  c.calc('_kl',`length(datum._k)*(datum._fett ? 1.08 : 1)+(datum._fett ? 1.2 : 0)${b.gruppe?'+(datum._e === 1 ? 1.8 : 0)':''}`);
  abw(c);
}
/* Klicks auf gerechnete Zeilen: Gruppen wählen ihre Zeilen, Summen und Übrige heben die Auswahl auf */
function klick(c,b){
  const f={x:'0',x2:'width',y:'datum._y-datum._rh/2',y2:'datum._y+datum._rh/2'};
  c.decke({wenn:'datum._i === 1 && datum._kopfH > 0', tip:false, x:'0', x2:'width', y:'ckO', y2:'ckO+datum._kopfH'});   /* Spaltenköpfe */
  if(b&&b.gruppe) c.decke({...f,wenn:'datum._e === 0 && !datum._rest',rolle:'g'});
  c.decke({...f,wenn:b&&b.gruppe?'datum._ber && (datum._e !== 0 || datum._rest)':'datum._ber'});
}

/* Spalten neben der Zeile: Basis | Δ | Δ%. Basis und Δ teilen sich eine Skala. */
function flaechen(c,o,b){
  const ref=o.referenz, ref2=o.referenz2, F=c.farben, breit='ckF*0.57';
  c.param('ckAbwZoom', 1); c.param('ckKappung', b.kappung||100);
  c.calc('_pk','isValid(datum._p) ? clamp(datum._p, -ckKappung, ckKappung) : 0');
  c.calc('_br','(isValid(datum._v) && datum._v !== round(datum._v)) || (isValid(datum._r) && datum._r !== round(datum._r)) ? 1 : 0');
  /* Beschriftungen ab Null und n.a. stehen rechts der Achse und brauchen dort Platz */
  c.calc('_nf','isValid(datum._p) && datum._p < 0 ? 0 : 1').calc('_df','isValid(datum._d) && datum._d >= 0 ? 1 : 0');
  c.agg([['max','_nf','_nr'],['max','_df','_dr'],['max','_hi','_mx'],['min','_lo','_mn'],['max','_d','_dx'],['min','_d','_dn'],['max','_pk','_px'],['min','_pk','_pn'],['max','_br','_brch'],['max','_kl','_klm'],['max','_hiw','_aw']]);
  c.calc('_dx','max(0, datum._dx)').calc('_dn','min(0, datum._dn)').calc('_px','max(0, datum._px)').calc('_pn','min(0, datum._pn)').calc('_mx','max(0, datum._mx)').calc('_mn','min(0, datum._mn)');
  c.calc('_dmaxa','max(datum._dx, -datum._dn)').calc('_amax','datum._aw').zahlenformat();
  c.calc('_tw',c.fW('datum._v')).calc('_tr',c.fW('datum._r')).calc('_tr2',c.fW('datum._r2')).calc('_td',c.fD('datum._d')).calc('_tp',`datum._rest && !isValid(datum._v) ? '' : ${c.fP('datum._p','datum._px-datum._pn < 100 ? 1 : 0',true)}`);
  c.calc('_l1',`max(length(datum._tw)${b.integriert?'+length(datum._td)+3':''}, length(datum._tr), length(datum._tr2))`).calc('_l2','length(datum._td)').calc('_l3','length(datum._tp)');
  if(b.texte) b.texte(); else c.calc('_l0','0');   /* eigene Beschriftung: _l1 rechts, _l0 links */
  c.agg([['max','_l1','_twm'],['max','_l2','_tdm'],['max','_l3','_tpm'],['max','_l0','_tlm']]).calc('_twm','max(3, datum._twm)');
  c.calc('_bw1',`datum._twm*${breit}*${b.fettzahl?1.08:1}+ckF*0.7`).calc('_bw2',`datum._tdm*${breit}+ckF*0.7`).calc('_bw3',`datum._tpm*${breit}+ckF*0.9`);
  c.calc('_bwl',`datum._tlm > 0 ? datum._tlm*${breit}+ckF*0.7 : ckF*0.3`);
  c.calc('_lb',`min(datum._klm*${breit}+ckF*0.8, width*0.36, max(ckF*2, width-2*ckP-datum._bw1))`).calc('_X0','ckP+datum._lb').calc('_W','width-ckP-datum._X0');
  /* was passt? */
  const zahl=b.basis==='zahlen';
  c.calc('_z2',zahl&&ref2?'datum._W > datum._bw1*3+datum._bw2*2+datum._bw3*2':'true');
  if(zahl) c.calc('_z1',ref?'datum._W > datum._bw1*2':'false');
  const basisMin=zahl?`datum._bw1*(${ref?2:1}+(datum._z2 ? ${ref2?1:0} : 0))`:'datum._bw1+ckF*7';
  c.calc('_za', b.abs?`datum._W > ${basisMin}+datum._bw2*2`:'false').calc('_zp', b.rel?`datum._za && datum._W > ${basisMin}+datum._bw2*2+datum._bw3*2+ckF*5`:'false');
  c.calc('_Wr','datum._zp ? max(datum._bw3*2+ckF*3, datum._W*0.2) : 0').calc('_g1','datum._za ? ckF*0.9 : 0').calc('_g2','datum._zp ? ckF*0.9 : 0');
  /* Platz links und rechts der Balken. Reicht es nicht für Balken und Zahl, bleiben nur die Balken (_lz) */
  c.calc('_fl',zahl?'0':b.bruecke?'datum._bwl':b.rechts?'(datum._mn < 0 ? ckF*0.3 : 0)':'(datum._mn < 0 ? datum._bw1 : 0)').calc('_fr',zahl?`datum._bw1*(1+(datum._z1 ? 1 : 0)+${ref2?'(datum._z2 ? 1 : 0)':'0'})`:b.bruecke||b.rechts?'datum._bw1':'(datum._mn < 0 && datum._mx <= 0 ? ckF*0.3 : datum._bw1)');
  c.calc('_lz',zahl?'true':'datum._W > datum._fl+datum._fr+ckF*1.5').calc('_fl','datum._lz ? datum._fl : 0').calc('_fb','datum._lz ? datum._fl+datum._fr : ckF*0.3');
  c.calc('_fa','datum._za ? (datum._dr ? datum._bw2 : ckF*0.3)+(datum._dn < 0 ? datum._bw2 : ckF*0.3) : 0');
  c.calc('_spB',zahl?'0':'datum._mx-datum._mn').calc('_spA','datum._za ? (datum._dx-datum._dn)*ckAbwZoom : 0');
  c.calc('_u',`${zahl?'min(1e300, ':'('}max(0, datum._W-datum._Wr-datum._g1-datum._g2-datum._fb-datum._fa)/max(1e-9, datum._spB+datum._spA))`);
  c.calc('_x0',zahl?'datum._X0':'datum._X0+datum._fl-datum._mn*datum._u').calc('_xb','datum._X0+datum._fb+datum._spB*datum._u');
  c.calc('_xa','datum._xb+datum._g1+(datum._dn < 0 ? datum._bw2 : ckF*0.3)-datum._dn*datum._u*ckAbwZoom');
  c.calc('_ur','max(0, datum._Wr-(datum._nr ? datum._bw3 : ckF*1.6)-(datum._pn < 0 ? datum._bw3 : ckF*1.6))/max(1e-9, datum._px-datum._pn)');
  c.calc('_xp','width-ckP-(datum._nr ? datum._bw3 : ckF*1.6)-datum._px*datum._ur');
  c.tipp([['Kategorie','datum._k','text'],['AC','datum._v']].concat(ref?[[ref,'datum._r'],['Δ'+ref,'datum._d','delta'],['Δ'+ref+' %','datum._p','prozent']]:[], ref2?[[ref2,'datum._r2']]:[]));
  const eins={auswahl:false,tip:false}, oben='ckO+datum._kopfH', unten='ckO+datum._kopfH+datum._n*datum._rh', kopfY='ckO+ckF*0.75';
  /* Zeilenbeschriftung, Summenstriche */
  c.schrift({name:'zeilen', align:'left', x:`ckP${b.gruppe?'+(datum._e === 1 ? ckF*1 : 0)':''}`, y:'datum._y', text:'datum._k', breite:`datum._lb-ckF*0.5${b.gruppe?'-(datum._e === 1 ? ckF : 0)':''}`, fett:E("datum._fett ? 'bold' : 'normal'")});
  c.linie({...eins, name:'summenstrich', wenn:'datum._fett && datum._i > 1', x:'ckP', x2:'width-ckP', y:'datum._y-datum._rh/2', farbe:F.linie, dicke:0.8});
  if(b.kopf&&!zahl&&b.kopfBasis!=='') c.schrift({...eins, name:'kopf', wenn:'datum._i === 1 && datum._kopfH > 0 && (datum._mx > 0 ? datum._xb-datum._x0 : datum._x0-datum._X0) > ckF*2', align:E("datum._mx > 0 ? 'left' : 'right'"), x:'datum._x0', y:kopfY, text:lit(b.kopfBasis||['AC'].concat(ref?[ref]:[],ref2?[ref2]:[]).join(', ')), farbe:F.leise, breite:'datum._mx > 0 ? datum._xb-datum._x0 : datum._x0-datum._X0'});
  /* Δ */
  if(b.abs){
    const far=c.urteil('datum._d'), g={x:'datum._xa', x2:'datum._xa+datum._d*datum._u*ckAbwZoom', y:'datum._y-datum._bh/2', y2:'datum._y+datum._bh/2'}, w='datum._za && isValid(datum._d) && datum._d !== 0';
    c.flaeche({name:'abw_absolut', ...g, wenn:w+' && !datum._fc', fuell:far});
    if(c.hat('fc')){ c.flaeche({...g, wenn:w+' && datum._fc', fuell:F.grund, strich:far}); c.schraffur({...g, wenn:w+' && datum._fc', farbe:far}); }
    c.achse(ref,{...eins, senkrecht:true, wenn:'datum._za && datum._i === 1', x:'datum._xa', y:oben, y2:unten});
    c.schrift({wenn:'datum._za && isValid(datum._d)', align:E("datum._d < 0 ? 'right' : 'left'"), x:'datum._xa+datum._d*datum._u*ckAbwZoom+(datum._d < 0 ? -1 : 1)*ckF*0.4', y:'datum._y', text:'datum._td', fett:E("datum._fett ? 'bold' : 'normal'")});
    if(b.kopf) c.schrift({...eins, wenn:'datum._za && datum._i === 1 && datum._kopfH > 0', x:'datum._xa', y:kopfY, text:`${lit('Δ'+ref)}+(ckAbwZoom !== 1 ? ' ×'+ckAbwZoom : '')`, farbe:F.leise});
  }
  /* Δ% */
  if(b.rel){
    const far=c.urteil('datum._p'), x2='datum._xp+datum._pk*datum._ur', w='datum._zp && isValid(datum._p)';
    c.linie({name:'abw_prozent', wenn:w, x:'datum._xp', x2, y:'datum._y', farbe:far, dicke:E('clamp(datum._rh*0.1, 1.5, 4)')});
    c.achse(ref,{...eins, senkrecht:true, wenn:'datum._zp && datum._i === 1', x:'datum._xp', y:oben, y2:unten});
    c.kopf({wenn:w+' && abs(datum._p) <= ckKappung', x:x2, y:'datum._y', form:'square', groesse:E('pow(clamp(datum._rh*0.26, 3, ckF*0.62), 2)')});
    c.punkt({wenn:w+' && abs(datum._p) > ckKappung', x:x2, y:'datum._y', form:E("datum._p > 0 ? 'triangle-right' : 'triangle-left'"), groesse:E('pow(clamp(datum._rh*0.4, 4, ckF*0.8), 2)'), fuell:far, strich:far});
    c.schrift({wenn:'datum._zp', align:E("isValid(datum._p) && datum._p < 0 ? 'right' : 'left'"), x:`${x2}+(isValid(datum._p) && datum._p < 0 ? -1 : 1)*ckF*0.65`, y:'datum._y', text:'datum._tp', fett:E("datum._fett ? 'bold' : 'normal'"), farbe:E(`isValid(datum._p) ? ${lit(F.text)} : ${lit(F.leise)}`)});
    if(b.kopf) c.schrift({...eins, wenn:'datum._zp && datum._i === 1 && datum._kopfH > 0', x:'datum._xp', y:kopfY, text:lit('Δ'+ref+' %'), farbe:F.leise});
  }
  return {eins, oben, unten, kopfY, X:v=>`datum._x0+(${v})*datum._u`};
}
CKD.struktur={roh, zeilen, klick, laufend, flaechen, F_KAT, F_GRP, F_AC, strukturFelder, gruppenFelder};

/* --- Balken, Bullet, Punkte, Zahlen --- */
function balkenchart(c,o,b){
  const ref=o.referenz, ref2=o.referenz2, F=c.farben, zahl=b.basis==='zahlen';
  zeilen(c,o,b);
  c.calc('_hi','max(0, datum._v, datum._r, datum._r2)').calc('_lo','min(0, datum._v, datum._r, datum._r2)').calc('_hiw','max(datum._hi, -datum._lo)');
  const {eins,oben,unten,kopfY,X}=flaechen(c,o,b), fett=E("datum._fett ? 'bold' : 'normal'");
  if(zahl){
    const sp=[].concat(ref2?[[ref2,'_tr2','datum._z2']]:[], ref?[[ref,'_tr','datum._z1']]:[], [['AC','_tw','true']]);
    sp.forEach(([sz,f,w],i)=>{ const nach=sp.length-1-i, x=`datum._X0+datum._fb-${nach}*datum._bw1`;
      c.schrift({name:'zahl_'+sz.toLowerCase(), wenn:w, align:'right', x:x+'-ckF*0.2', y:'datum._y', text:'datum.'+f, fett});
      c.schrift({...eins, wenn:`datum._i === 1 && datum._kopfH > 0 && ${w}`, align:'right', x:x+'-ckF*0.2', y:kopfY+'-ckF*0.2', text:lit(sz), farbe:F.leise});
      c.szenario(sz,{...eins, name:'kopfnotation', wenn:`datum._i === 1 && datum._kopfH > 0 && ${w}`, x:x+'-datum._bw1+ckF*0.7', x2:x+'-ckF*0.2', y:kopfY+'+ckF*0.45', y2:kopfY+'+ckF*0.75'});
    });
    c.legende=[]; klick(c,b); return;
  }
  const yb={y:'datum._y-datum._bh/2', y2:'datum._y+datum._bh/2'};
  if(b.basis==='balken'){
    const v=ref?'datum._bh*0.16':'0', h=ref?'datum._bh*0.42':'datum._bh/2';
    if(ref) c.szenario(ref,{name:'referenz', wenn:'isValid(datum._r)', x:X('0'), x2:X('datum._r'), y:`datum._y-${v}-${h}`, y2:`datum._y-${v}+${h}`});
    c.szenario('AC',{name:'ist', wenn:'isValid(datum._v)', x:X('0'), x2:X('datum._v'), y:`datum._y+${v}-${h}`, y2:`datum._y+${v}+${h}`});
    c.legende=['AC'].concat(ref?[ref]:[]);
    if(ref2){ c.punkt({name:'referenz2', wenn:'isValid(datum._r2)', x:X('datum._r2'), y:`datum._y+${v}+${h}+min(ckF*0.3, datum._rh*0.1)`, form:'triangle-up', groesse:E('pow(clamp(datum._rh*0.22, 3, ckF*0.7), 2)'), fuell:ref2==='PY'?F.vorjahr:F.grund, strich:ref2==='PY'?F.vorjahr:F.ist}); c.legende.push(['dreieck',ref2,ref2==='PY'?F.vorjahr:F.grund]); }
  }
  if(b.basis==='bullet'){
    if(ref2) c.szenario(ref2,{name:'referenz2', wenn:'isValid(datum._r2)', x:X('0'), x2:X('datum._r2'), ...yb});
    c.szenario('AC',{name:'ist', wenn:'isValid(datum._v)', x:X('0'), x2:X('datum._v'), y:'datum._y-datum._bh*0.27', y2:'datum._y+datum._bh*0.27'});
    c.linie({name:'ziel', wenn:'isValid(datum._r)', x:X('datum._r'), y:'datum._y-datum._bh*0.62', y2:'datum._y+datum._bh*0.62', farbe:F.grund, dicke:E('max(5, ckF*0.6)')});
    c.linie({name:'ziel_marke', wenn:'isValid(datum._r)', x:X('datum._r'), y:'datum._y-datum._bh*0.62', y2:'datum._y+datum._bh*0.62', farbe:c.urteil('datum._d'), dicke:E('max(2.5, ckF*0.3)')});
    c.legende=['AC',ref2].filter(Boolean).concat([['linie','Δ'+ref+' +',F.gut],['linie','Δ'+ref+' −',F.schlecht]]);
  }
  if(b.basis==='punkte'){
    const gr='pow(clamp(datum._rh*0.45, 5, ckF*0.95), 2)';
    c.linie({...eins, name:'fuehrung', x:X('0'), x2:X('datum._hi'), y:'datum._y', farbe:'#E3E3E3', dicke:1});
    c.linie({name:'verbindung', wenn:'isValid(datum._d)', x:X('datum._r'), x2:X('datum._v'), y:'datum._y', farbe:c.urteil('datum._d'), dicke:E('clamp(datum._rh*0.14, 2, 5)')});
    c.punkt({name:'referenz', wenn:'isValid(datum._r)', x:X('datum._r'), y:'datum._y', groesse:E(gr), fuell:ref==='PY'?F.vorjahr:F.grund, strich:ref==='PY'?F.vorjahr:F.ist});
    c.punkt({name:'ist', wenn:'isValid(datum._v)', x:X('datum._v'), y:'datum._y', groesse:E(gr)});
    c.legende=[['punkt','AC',F.ist],['punkt',ref,ref==='PY'?F.vorjahr:F.grund]];
  }
  c.linie({...eins, name:'nulllinie', wenn:'datum._i === 1', x:X('0'), y:oben, y2:unten, dicke:E('max(1, ckF*0.12)')});
  const rechts=b.basis==='balken'?'max(datum._v, isValid(datum._r) ? datum._r : datum._v)':'datum._hi', links=b.basis==='balken'?'min(datum._v, isValid(datum._r) ? datum._r : datum._v)':'datum._lo';
  c.schrift({name:'werte', wenn:'datum._lz && isValid(datum._v)', align:E("datum._v < 0 ? 'right' : 'left'"), x:`datum._v < 0 ? ${X(links)}-ckF*0.4 : ${X(rechts)}+ckF*${b.basis==='punkte'?0.8:0.4}`, y:'datum._y', text:'datum._tw', fett});
  klick(c,b);
}

/* --- Wasserfall in Zeilen (GuV): laufende Summe, „=“-Zeilen setzen auf Null auf --- */
function wasserfall(c,o,b){
  const ref=o.referenz, F=c.farben;
  zeilen(c,o,Object.assign({bloecke:true},b));
  if(ref) laufend(c,'_r'); laufend(c,'_v');   /* noch einmal, weil jetzt Zeilen zusammengefasst sein können */
  c.calc('_bis','datum._su ? datum._v : datum._lv+datum._ver').calc('_von','datum._su ? 0 : datum._bis-datum._mv');
  abw(c);
  c.calc('_vr','datum._von+(isValid(datum._r) ? datum._r : 0)');
  c.calc('_hi',`max(0, datum._von, datum._bis${b.integriert?', datum._vr':''})`).calc('_lo',`min(0, datum._von, datum._bis${b.integriert?', datum._vr':''})`).calc('_hiw','abs(datum._v)');
  const {eins,oben,unten,X}=flaechen(c,o,Object.assign({rechts:true},b,b.integriert?{texte:()=>c.calc('_tw',`datum._tw+(width > ckF*20 ? '  ('+datum._td+')' : '')`).calc('_l1','length(datum._tw)').calc('_l0','0')}:{})), y={y:'datum._y-datum._bh/2', y2:'datum._y+datum._bh/2'};
  c.linie({...eins, name:'verbinder', wenn:'datum._i < datum._n', x:X('datum._bis'), y:'datum._y', y2:'datum._y+datum._rh', farbe:F.linie, dicke:0.8});
  c.szenario('AC',{name:'ist', wenn:'isValid(datum._v)', x:X('datum._von'), x2:X('datum._bis'), ...y});
  if(b.integriert) c.flaeche({name:'abweichung', wenn:'isValid(datum._d) && datum._d !== 0', x:X('datum._vr'), x2:X('datum._bis'), y:'datum._y-datum._bh*0.25', y2:'datum._y+datum._bh*0.25', fuell:c.urteil('datum._d'), strich:F.grund, dicke:0.8});
  c.linie({...eins, name:'nulllinie', wenn:'datum._i === 1', x:X('0'), y:oben, y2:unten, dicke:E('max(1, ckF*0.12)')});
  c.schrift({name:'werte', wenn:'datum._lz && isValid(datum._v)', align:'left', x:X('datum._hi')+'+ckF*0.4', y:'datum._y', text:'datum._tw', fett:E("datum._fett ? 'bold' : 'normal'")});
  klick(c,b);
  c.legende=b.integriert?['AC',['farbe','Δ'+ref+' +',F.gut],['farbe','Δ'+ref+' −',F.schlecht]]:['AC'];
}

/* --- Brücke: Referenz → Abweichung je Kategorie → Ist --- */
function bruecke(c,o,b){
  const F=c.farben, ref=o.referenz;
  zeilen(c,o,Object.assign({bruecke:true, rest:'summe'},b));
  c.calc('_bv',`datum._e === 0 ? datum._r : datum._e === 2 ? datum._v : isValid(datum._d) ? datum._d : (isValid(datum._v) ? datum._v : 0)-(isValid(datum._r) ? datum._r : 0)`).calc('_d','datum._bv').calc('_mv','datum._e === 1 ? datum._bv : 0');
  c.fenster([['sum','_mv','_lv']],{sort:[{field:'_i'}],frame:[null,0]}).calc('_st','datum._e === 0 ? datum._r : 0').agg([['max','_st','_s'],['min','_st','_sm']]).calc('_s','datum._s !== 0 ? datum._s : datum._sm');
  c.calc('_bis','datum._e === 2 ? datum._v : datum._s+datum._lv').calc('_von','datum._e === 1 ? datum._bis-datum._mv : 0');
  /* Lupe: Sind die Schritte klein gegen die Summen, wird die Referenz zur Achse. So bleibt die Skala
     ungekürzt und die Schritte füllen die Fläche. ckLupe: 'auto' | 'an' | 'aus' */
  c.param('ckLupe', o.lupe||'auto');
  c.agg([['max','_bis','_bx'],['min','_bis','_bm']]).calc('_lu',"ckLupe === 'an' || (ckLupe === 'auto' && (datum._bx-datum._bm) < 0.3*max(abs(datum._bx), abs(datum._bm)))");
  c.calc('_pv','datum._lu ? (datum._e === 1 ? datum._von-datum._s : 0) : datum._von').calc('_pb','datum._lu ? datum._bis-datum._s : datum._bis');
  c.calc('_hi','max(0, datum._pv, datum._pb)').calc('_lo','min(0, datum._pv, datum._pb)').calc('_hiw','max(abs(datum._von), abs(datum._bis))').calc('_dg','datum._bis-datum._s').calc('_d','datum._e === 1 ? datum._bv : datum._e === 2 ? datum._dg : null');
  const {eins,oben,unten,kopfY,X}=flaechen(c,o,Object.assign({},b,{abs:false,rel:false,texte:()=>{
    c.calc('_tb',`datum._e === 1 ? ${c.fD('datum._bv')} : ${c.fW('datum._bis')}+(datum._e === 2 && width > ckF*20 ? '  ('+${c.fD('datum._dg')}+')' : '')`);
    c.calc('_li','datum._e === 1 && datum._bv < 0 || (datum._e === 2 && datum._pb < 0)').calc('_l1','datum._li ? 0 : length(datum._tb)').calc('_l0','datum._li ? length(datum._tb) : 0'); }})), y={y:'datum._y-datum._bh/2', y2:'datum._y+datum._bh/2'};
  c.linie({...eins, name:'verbinder', wenn:'datum._i < datum._n', x:X('datum._pb'), y:'datum._y', y2:'datum._y+datum._rh', farbe:F.linie, dicke:0.8});
  c.szenario(ref,{name:'start', wenn:'datum._e === 0 && !datum._lu', x:X('0'), x2:X('datum._pb'), ...y});
  c.szenario('AC',{name:'ende', wenn:'datum._e === 2 && !datum._lu', x:X('0'), x2:X('datum._pb'), ...y});
  c.flaeche({name:'gesamt', wenn:'datum._e === 2 && datum._lu', x:X('0'), x2:X('datum._pb'), ...y, fuell:c.urteil('datum._dg')});
  c.flaeche({name:'schritte', wenn:'datum._e === 1 && datum._bv !== 0', x:X('datum._pv'), x2:X('datum._pb'), ...y, fuell:c.urteil('datum._bv')});
  c.linie({...eins, name:'nulllinie', wenn:'datum._i === 1 && !datum._lu', x:X('0'), y:oben, y2:unten, dicke:E('max(1, ckF*0.12)')});
  c.achse(ref,{...eins, name:'referenzachse', wenn:'datum._i === 1 && datum._lu', senkrecht:true, x:X('0'), y:oben, y2:unten});
  c.schrift({name:'werte', wenn:'datum._lz', align:E("datum._li ? 'right' : 'left'"), x:`datum._li ? ${X('min(datum._pv, datum._pb)')}-ckF*0.4 : ${X('max(datum._pv, datum._pb)')}+ckF*0.4`, y:'datum._y', text:'datum._tb', fett:E("datum._fett ? 'bold' : 'normal'")});
  klick(c,b);
}

/* --- Pareto: Balken absteigend, daneben kumulierter Anteil --- */
function pareto(c,o,b){
  const F=c.farben; c.param('ckSchwelle', 80);
  zeilen(c,o,b);
  c.calc('_pos','max(0, datum._v)').agg([['sum','_pos','_ges']]).fenster([['sum','_pos','_ku']],{sort:[{field:'_i'}],frame:[null,0]}).calc('_kp','datum._ges > 0 ? datum._ku/datum._ges*100 : 0');
  c.calc('_a','datum._kp-(datum._ges > 0 ? datum._pos/datum._ges*100 : 0) < ckSchwelle && !datum._rest');
  c.calc('_hi','max(0, datum._v)').calc('_lo','min(0, datum._v)').calc('_hiw','abs(datum._v)').calc('_lo','0');
  c.calc('_kl','datum._kl');
  /* rechte Fläche: 40 % der Breite, per Δ%-Platz reserviert */
  const {eins,oben,unten,X}=flaechen(c,Object.assign({},o,{referenz:null,referenz2:null}),Object.assign({},b,{abs:false,rel:false}));
  c.calc('_xL','datum._X0+datum._W*0.56').calc('_u','max(0, datum._W*0.56-datum._bw1-ckF)/max(1e-9, datum._mx)').calc('_xR','width-ckP-ckF*3').calc('_xk','datum._xL+(datum._xR-datum._xL)*datum._kp/100');
  c.flaeche({name:'ist', wenn:'isValid(datum._v)', x:X('0'), x2:X('datum._hi'), y:'datum._y-datum._bh/2', y2:'datum._y+datum._bh/2', fuell:E(`datum._a ? ${lit(F.ist)} : ${lit(F.vorjahr)}`)});
  c.schrift({name:'werte', wenn:'isValid(datum._v) && datum._W*0.56 > datum._bw1+ckF', align:'left', x:X('datum._hi')+'+ckF*0.4', y:'datum._y', text:'datum._tw'});
  c.linie({...eins, name:'nulllinie', wenn:'datum._i === 1', x:X('0'), y:oben, y2:unten});
  c.linie({...eins, name:'nulllinie', wenn:'datum._i === 1', x:'datum._xL', y:oben, y2:unten, farbe:F.linie});
  c.linie({...eins, name:'hundert', wenn:'datum._i === 1', x:'datum._xR', y:oben, y2:unten, farbe:F.linie, dicke:0.8});
  c.linie({...eins, name:'schwelle', wenn:'datum._i === 1', x:'datum._xL+(datum._xR-datum._xL)*ckSchwelle/100', y:oben, y2:unten, farbe:F.neutral, muster:[4,3]});
  c.zug({name:'kumuliert', x:'datum._xk', y:'datum._y', dicke:E('max(1.5, ckF*0.18)')}); c.ebenen[c.ebenen.length-1].encoding.order={field:'_i',type:'quantitative'};
  c.punkt({x:'datum._xk', y:'datum._y', groesse:E('pow(clamp(datum._rh*0.3, 3, ckF*0.55), 2)')});
  c.schrift({name:'anteil', align:'right', x:'width-ckP', y:'datum._y', text:"format(datum._kp, '.0f')+'%'"});
  c.schrift({...eins, name:'kopf', wenn:'datum._i === 1 && datum._kopfH > 0', align:'left', x:'datum._x0', y:'ckO+ckF*0.75', text:lit('AC'), farbe:F.leise});
  c.schrift({...eins, name:'kopf', wenn:'datum._i === 1 && datum._kopfH > 0', align:'left', x:'datum._xL', y:'ckO+ckF*0.75', text:lit(o.sprache==='en'?'Cumulative share':'Anteil kumuliert'), farbe:F.leise});
  klick(c,b);
}

/* --- Tornado: zwei Kennzahlen links und rechts der Mitte, gleiche Skala --- */
function tornado(c,o,b){
  const F=c.farben, oo=Object.assign({},o,{referenz2:null});
  c.param('ckLinks', o.links||(o.sprache==='en'?'Domestic':'Inland')); c.param('ckRechts', o.rechts||(o.sprache==='en'?'Abroad':'Ausland'));
  zeilen(c,oo,b);
  c.calc('_hi','max(0, datum._v)+max(0, datum._r)').calc('_lo','0').calc('_hiw','max(datum._v, datum._r)');
  const {eins,oben,unten}=flaechen(c,oo,Object.assign({},b,{abs:false,rel:false}));
  c.tipFelder.length=0; c.tipp([['Kategorie','datum._k','text'],[o.felder.ac,'datum._v'],[o.felder.ref,'datum._r']]);
  c.agg([['max','_v','_ml'],['max','_r','_mr']]).calc('_ml','max(0, datum._ml)').calc('_mr','max(0, datum._mr)').calc('_lz','datum._W > 2*datum._bw1+ckF*2').calc('_b1','datum._lz ? max(datum._bw1, min(datum._W*0.3, (max(length(ckLinks), length(ckRechts))*0.57+0.6)*ckF)) : 0').calc('_u','max(0, datum._W-2*datum._b1)/max(1e-9, datum._ml+datum._mr)').calc('_xm','datum._X0+datum._b1+datum._ml*datum._u');
  const y={y:'datum._y-datum._bh/2', y2:'datum._y+datum._bh/2'};
  c.flaeche({name:'links', wenn:'datum._v > 0', x:'datum._xm-datum._v*datum._u-1', x2:'datum._xm-1', ...y});
  c.flaeche({name:'rechts', wenn:'datum._r > 0', x:'datum._xm+1', x2:'datum._xm+1+datum._r*datum._u', ...y, fuell:'#7F7F7F'});
  c.schrift({name:'wert_links', wenn:'datum._lz && isValid(datum._v)', align:'right', x:'datum._xm-max(0, datum._v)*datum._u-ckF*0.4', y:'datum._y', text:'datum._tw'});
  c.schrift({name:'wert_rechts', wenn:'datum._lz && isValid(datum._r)', align:'left', x:'datum._xm+max(0, datum._r)*datum._u+ckF*0.4', y:'datum._y', text:'datum._tr'});
  c.schrift({...eins, name:'kopf', wenn:'datum._i === 1 && datum._kopfH > 0', align:'right', x:'datum._xm-ckF*0.4', y:'ckO+ckF*0.75', breite:'datum._xm-ckF*0.4-ckP', text:'ckLinks', farbe:F.leise});
  c.schrift({...eins, name:'kopf', wenn:'datum._i === 1 && datum._kopfH > 0', align:'left', x:'datum._xm+ckF*0.4', y:'ckO+ckF*0.75', breite:'width-datum._xm-ckF*0.6', text:'ckRechts', farbe:F.leise});
  klick(c,b);
}

/* Beispieldaten */
const KAT=[['Messer & Bretter',186,170,162],['Töpfe',142,151,139],['Pfannen',128,118,121],['Kleingeräte',97,104,92],['Backformen',74,69,71],['Textilien',52,55,49],['Bücher',31,28,30],['Kurse',24,19,14]];
const katDaten=o=>KAT.map(([k,ac,pl,py])=>({k,ac,ref:o.referenz==='PY'?py:pl,ref2:o.referenz2==='PY'?py:pl}));
const GUV=[['Umsatz',734,714],['Materialaufwand',-298,-280],['=Rohertrag',436,434],['Personal',-182,-186],['Marketing',-58,-49],['Miete & Logistik',-67,-66],['Sonstiges',-21,-24],['=EBITDA',108,109],['Abschreibungen',-26,-26],['=EBIT',82,83]];
const guvDaten=()=>GUV.map(([k,ac,ref])=>({k,ac,ref}));
const HIER=[['DACH',[['Hardware',310,295],['Software',186,170],['Service',92,101]]],['Nordics',[['Hardware',145,150],['Software',98,85],['Service',41,40]]],['Benelux',[['Hardware',88,95],['Software',64,58],['Service',27,29]]]];
const hierDaten=()=>HIER.flatMap(([g,z])=>z.map(([k,ac,ref])=>({g,k,ac,ref})));

const T=(de,en,f)=>({de:['DataKitchen Inc.',de,f],en:['DataKitchen Inc.',en,f]});
const mit=o=>['AC'].concat(o.referenz?[o.referenz]:[],o.referenz2?[o.referenz2]:[]).join(', ');
const wann=b=>o=>'2026 '+mit(o)+(b.abs?', Δ'+o.referenz:'')+(b.rel?', Δ'+o.referenz+' %':'');
const U=['Umsatz in Mio. EUR','Net sales in EUR m'];
const def=(id,de,en,inf,bau,b,x)=>CKD.typ(id,Object.assign({gruppe:'struktur', name:{de,en}, info:{de:inf[0],en:inf[1]}, felder:strukturFelder, beispiel:katDaten, titel:T(U[0],U[1],wann(b)), bau:(c,o)=>bau(c,o,b)},x||{}));
def('balken','Balken','Bars',['Ist gegen Referenz je Kategorie. Was nicht passt, wird zu Übrige summiert.','Actual against a reference by category. What does not fit is summed up as Others.'],balkenchart,{basis:'balken',sortierbar:true,rest:'summe'},{vorgabe:{referenz:'PY'}});
def('balken-varianz','Balken mit Δ und Δ%','Bars with Δ and Δ%',['Ist und Plan, daneben Δ in gleicher Skala und Δ% als Nadeln.','Actual and plan, with Δ on the same scale and Δ% as pins.'],balkenchart,{basis:'balken',abs:true,rel:true,kopf:true,sortierbar:true,rest:'summe'},{vorgabe:{referenz:'PL',referenz2:'PY'}});
def('bullet','Bullet','Bullet',['Ist als Balken, Ziel als Marke, Vorjahr als Hintergrund.','Actual as a bar, target as a marker, previous year as background.'],balkenchart,{basis:'bullet',sortierbar:true,rest:'summe'},{vorgabe:{referenz:'PL',referenz2:'PY'}});
def('punkte','Punktvergleich','Dot plot',['Zwei Szenarien als Punkte, dazwischen die Abweichung.','Two scenarios as dots with the variance in between.'],balkenchart,{basis:'punkte',sortierbar:true,rest:'summe'},{vorgabe:{referenz:'PY'}});
def('tornado','Tornado','Tornado',['Zwei Kennzahlen links und rechts einer Mittelachse, gleiche Skala.','Two measures left and right of a centre axis, same scale.'],tornado,{kopf:true,kopfBasis:'',sortierbar:true,rest:'summe'},{vorgabe:{referenz:'PL'},
  felder:()=>[F_KAT,{rolle:'ac',name:'Links',typ:'numeric',art:'measure',info:'Kennzahl links, z. B. Umsatz Inland.'},{rolle:'ref',name:'Rechts',typ:'numeric',art:'measure',info:'Kennzahl rechts, z. B. Umsatz Ausland.'}], beispiel:()=>KAT.map(([k,ac,pl])=>({k,ac:Math.round(ac*0.58),ref:Math.round(ac*0.42)})), titel:T(U[0],U[1],o=>o.sprache==='en'?'2026 AC, domestic and abroad':'2026 AC, Inland und Ausland')});
def('pareto','Pareto','Pareto',['Absteigend sortiert, daneben der kumulierte Anteil mit 80-%-Schwelle.','Sorted descending, with the cumulative share and the 80% threshold.'],pareto,{kopf:true,kopfBasis:'',sortierbar:true,sort:'absteigend',rest:'summe'},{vorgabe:{referenz:null}});
def('guv-wasserfall','GuV-Wasserfall','P&L waterfall',['Rechenschema von oben nach unten. Kosten negativ liefern, Summenzeilen mit „=“ beginnen.','Calculation scheme from top to bottom. Deliver costs as negatives, start total rows with “=”.'],wasserfall,{},{vorgabe:{referenz:null}, beispiel:guvDaten, titel:T('Gewinn- und Verlustrechnung in Mio. EUR','Income statement in EUR m',wann({}))});
def('guv-varianz','GuV-Wasserfall mit Δ und Δ%','P&L waterfall with Δ and Δ%',['GuV als Wasserfall, daneben Δ in gleicher Skala und Δ% als Nadeln.','P&L waterfall with Δ on the same scale and Δ% as pins.'],wasserfall,{abs:true,rel:true,kopf:true,kopfBasis:'AC'},{vorgabe:{referenz:'PL'}, beispiel:guvDaten, titel:T('Gewinn- und Verlustrechnung in Mio. EUR','Income statement in EUR m',o=>`2026 AC, Δ${o.referenz}, Δ${o.referenz} %`)});
def('guv-integriert','GuV-Wasserfall, Δ integriert','P&L waterfall, integrated Δ',['Die Abweichung zum Plan sitzt direkt im Wasserfallbalken.','The variance to plan sits right inside the waterfall bar.'],wasserfall,{integriert:true},{vorgabe:{referenz:'PL'}, beispiel:guvDaten, titel:T('Gewinn- und Verlustrechnung in Mio. EUR','Income statement in EUR m',o=>`2026 AC, Δ${o.referenz}`)});
def('bruecke','Abweichungsbrücke','Variance bridge',['Von der Referenz zum Ist, je Kategorie ein Schritt.','From the reference to the actual, one step per category.'],bruecke,{bruecke:true,sortierbar:true},{vorgabe:{referenz:'PL'}, titel:T(U[0],U[1],o=>'2026 '+o.referenz+' → AC')});
def('tabelle','Tabelle mit Δ-Balken','Table with Δ bars',['Zahlen je Szenario, Δ als Balken, Δ% als Nadeln, Summenzeile.','Numbers per scenario, Δ as bars, Δ% as pins, total row.'],balkenchart,{basis:'zahlen',abs:true,rel:true,kopf:true,summe:true,sortierbar:true,rest:'summe',fettzahl:true},{vorgabe:{referenz:'PL',referenz2:'PY'}});
def('tabelle-gruppen','Tabelle mit Gruppen','Grouped table',['Zwei Ebenen mit Zwischensummen. Reicht die Höhe nicht, bleiben die Gruppen stehen.','Two levels with subtotals. If height runs out, the groups remain.'],balkenchart,{basis:'zahlen',abs:true,rel:true,kopf:true,summe:true,gruppe:true,rest:'summe',fettzahl:true},{vorgabe:{referenz:'PL'}, felder:gruppenFelder, beispiel:hierDaten});
})();
