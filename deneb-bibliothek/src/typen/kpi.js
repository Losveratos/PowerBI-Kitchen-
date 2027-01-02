/* Kennzahlen: Karte, Verlaufskarte, Vergleichskarte, Statusliste */
(function(){ const CKD=globalThis.CKD, {E,lit,br}=CKD, Z=CKD.zeit, {F_AC,F_FC,F_KAT,refFeld}=Z;
const T=(de,en,f)=>({de:['DataKitchen Inc.',de,f],en:['DataKitchen Inc.',en,f]}), U=['Umsatz in Mio. EUR','Net sales in EUR m'];
const refs=o=>[].concat(o.referenz?[refFeld(o,'ref',o.referenz)]:[],o.referenz2?[refFeld(o,'ref2',o.referenz2)]:[]);
const wann=o=>'2026 AC'+(o.referenz?', '+o.referenz:'')+(o.referenz2?', '+o.referenz2:'');

/* Eine Zeile: Summe über alle gelieferten Zeilen, dann nur die erste behalten */
function eins(c,o){
  c.zahl('_v','ac'); for(const [a,r] of [['_r','ref'],['_r2','ref2']]) c.hat(r)?c.zahl(a,r):c.calc(a,'null');
  /* aggregate statt joinaggregate: Die Zeile gehört zu allen Quellzeilen und trägt deshalb keine Zeilenkennung */
  c.roh({aggregate:[['sum','_v','_sv'],['sum','_r','_sr'],['sum','_r2','_sr2'],['valid','_v','_cv'],['valid','_r','_cr'],['valid','_r2','_cr2'],['count',null,'_cz']].map(([op,field,as])=>field?{op,field,as}:{op,as})}).filter('datum._cz > 0');
  c.calc('_v','datum._cv > 0 ? datum._sv : null').calc('_r','datum._cr > 0 ? datum._sr : null').calc('_r2','datum._cr2 > 0 ? datum._sr2 : null');
  abw(c);
}
function abw(c){ for(const [r,d,p] of [['_r','_d','_p'],['_r2','_d2','_p2']]) c.calc(d,`isValid(datum._v) && isValid(datum.${r}) ? datum._v-datum.${r} : null`).calc(p,`isValid(datum.${d}) && datum.${r} !== 0 && datum._v*datum.${r} >= 0 ? datum.${d}/abs(datum.${r})*100 : null`); }
function zahlen(c){ br(c,'datum._v'); c.calc('_brch','datum._br').calc('_amax','abs(datum._v)').calc('_dmaxa','max(abs(isValid(datum._d) ? datum._d : 0), abs(isValid(datum._d2) ? datum._d2 : 0))').zahlenformat().calc('_tw',c.fW('datum._v')); }
const tipps=(c,o)=>c.tipp([['AC','datum._v']].concat(o.referenz?[[o.referenz,'datum._r'],['Δ'+o.referenz,'datum._d','delta'],['Δ'+o.referenz+' %','datum._p','prozent']]:[],o.referenz2?[[o.referenz2,'datum._r2'],['Δ'+o.referenz2,'datum._d2','delta'],['Δ'+o.referenz2+' %','datum._p2','prozent']]:[]));
const paare=o=>[].concat(o.referenz?[[o.referenz,'datum._d','datum._p','datum._r']]:[],o.referenz2?[[o.referenz2,'datum._d2','datum._p2','datum._r2']]:[]);

/* --- Karte: große Zahl, darunter oder daneben die Abweichungen --- */
function karte(c,o){
  const F=c.farben, P=paare(o), n=P.length; eins(c,o); zahlen(c); tipps(c,o);
  c.calc('_H','height-ckP-ckO').calc('_breit',`width-2*ckP > datum._H*2.4 || datum._H < ckF*${(2.2+n*1.5).toFixed(1)}`);
  c.calc('_Fz','max(ckF*1.1, min(ckF*9, datum._breit ? datum._H*0.8 : datum._H*0.46, (width-2*ckP)*(datum._breit ? 0.44 : 0.96)/(length(datum._tw)*0.6)))');
  c.calc('_yz','datum._breit ? ckO+datum._H/2 : ckO+datum._Fz*0.55').calc('_f2',`clamp((datum._breit ? datum._H : datum._H-datum._Fz*1.15)/(${n||1}*1.55), 8, min(ckF*2.8, (width-2*ckP)*(datum._breit ? 0.5 : 0.8)/12))`);
  c.calc('_x2','datum._breit ? ckP+(width-2*ckP)*0.48 : ckP').calc('_y2',`datum._breit ? ckO+datum._H/2-datum._f2*1.5*${(n-1)/2} : ckO+datum._Fz*1.2+datum._f2*0.75`);
  c.schrift({name:'wert', wenn:'isValid(datum._v)', align:'left', x:'ckP', y:'datum._yz', text:'datum._tw', groesse:'datum._Fz', fett:true, tip:undefined});
  P.forEach(([sz,d,p],i)=>{ const y=`datum._y2+datum._f2*1.5*${i}`, g=y+'+datum._f2*0.55', x=k=>`datum._x2+datum._f2*${k}`;
    c.schrift({name:'name_'+sz.toLowerCase(), align:'left', x:'datum._x2', y, text:lit('Δ'+sz), groesse:'datum._f2', farbe:F.leise});
    c.achse(sz,{name:'notation_'+sz.toLowerCase(), auswahl:false, tip:false, x:'datum._x2', x2:x(2), y:g});
    c.schrift({name:'delta_'+sz.toLowerCase(), wenn:`isValid(${d})`, align:'right', x:x(6.9), y, text:c.fD(d), groesse:'datum._f2', farbe:c.urteil(d), fett:true});
    c.schrift({name:'prozent_'+sz.toLowerCase(), wenn:`isValid(${d})`, align:'right', x:x(11.8), y, text:c.fP(p,undefined,true), groesse:'datum._f2', farbe:c.urteil(d)});
  });
}
CKD.typ('kpi',{gruppe:'kpi', name:{de:'KPI-Karte',en:'KPI card'}, info:{de:'Große Zahl mit Abweichung zu Plan und Vorjahr. Ordnet sich je nach Kachelform unter- oder nebeneinander.',en:'Large number with variance to plan and previous year. Stacks or sits side by side depending on the tile.'}, titelMin:1, vorgabe:{referenz:'PL',referenz2:'PY'},
  felder:o=>[F_AC].concat(refs(o)), beispiel:()=>[{ac:734,ref:714,ref2:678}], titel:T(U[0],U[1],wann), bau:karte});

/* --- Vergleichskarte: Balken je Szenario auf einer Skala --- */
function vergleich(c,o){
  const F=c.farben, P=paare(o), n=P.length+1; eins(c,o); zahlen(c); tipps(c,o);
  c.calc('_hi','max(0, datum._v, datum._r, datum._r2)').calc('_lo','min(0, datum._v, datum._r, datum._r2)').calc('_H','height-ckP-ckO').calc('_rh',`min(datum._H/${n}, ckF*10)`).calc('_bh','datum._rh*0.62');
  c.calc('_wl',`max(length(datum._tw), ${P.map(p=>`length(${c.fW(p[3])})`).concat('1').join(', ')})*ckF*0.6+ckF*0.7`).calc('_dl',`width > ckF*22 ? ckF*9.5 : ckF*4.2`).calc('_x0','ckP+ckF*2.2+(datum._lo < 0 ? datum._wl : 0)').calc('_u','max(0, width-ckP-ckP-ckF*2.2-datum._wl*(datum._lo < 0 ? 2 : 1)-datum._dl)/max(1e-9, datum._hi-datum._lo)').calc('_x0','datum._x0-datum._lo*datum._u');
  [['AC',null,null,'datum._v']].concat(P).forEach(([sz,d,p,v],i)=>{ const y=`ckO+datum._rh*${i+0.5}`, w=`isValid(${v})`, n1=sz.toLowerCase();
    c.szenario(sz,{name:'balken_'+n1, wenn:w, x:'datum._x0', x2:`datum._x0+${v}*datum._u`, y:y+'-datum._bh/2', y2:y+'+datum._bh/2'});
    c.schrift({name:'name_'+n1, align:'left', x:'ckP', y, text:lit(sz), farbe:i?F.leise:F.text, fett:!i});
    c.schrift({name:'wert_'+n1, wenn:w, align:E(`${v} < 0 ? 'right' : 'left'`), x:`datum._x0+${v}*datum._u+(${v} < 0 ? -1 : 1)*ckF*0.4`, y, text:c.fW(v), fett:!i});
    if(d){ c.schrift({name:'delta_'+n1, wenn:`isValid(${d}) && width > ckF*22`, align:'right', x:'width-ckP-ckF*4.6', y, text:c.fD(d), farbe:c.urteil(d), fett:true}); c.schrift({name:'prozent_'+n1, wenn:`isValid(${d})`, align:'right', x:'width-ckP', y, text:c.fP(p,undefined,true), farbe:c.urteil(d)}); }
  });
  c.linie({name:'nulllinie', auswahl:false, x:'datum._x0', y:'ckO', y2:`ckO+datum._rh*${n}`});
}
CKD.typ('kpi-vergleich',{gruppe:'kpi', name:{de:'KPI mit Vergleichsbalken',en:'KPI with comparison bars'}, info:{de:'Ist, Plan und Vorjahr als Balken auf einer Skala, daneben die Abweichungen.',en:'Actual, plan and previous year as bars on one scale with their variances.'}, titelMin:1, vorgabe:{referenz:'PL',referenz2:'PY'},
  felder:o=>[F_AC].concat(refs(o)), beispiel:()=>[{ac:734,ref:714,ref2:678}], titel:T(U[0],U[1],wann), bau:vergleich});

/* --- Verlaufskarte: letzter Istwert groß, darunter der Verlauf --- */
function verlauf(c,o){
  const F=c.farben, ref=o.referenz; Z.werte(c,o); c.param('ckKumuliert', !!o.kumuliert);
  c.calc('_li','isValid(datum._ist) ? datum._i : 0').agg([['max','_li','_lm']]).calc('_lm','datum._lm > 0 ? datum._lm : datum._n').calc('_ja','datum._i <= datum._lm ? datum._v : null').calc('_jr','datum._i <= datum._lm ? datum._r : null').calc('_ea','datum._i === datum._lm ? datum._v : null').calc('_er','datum._i === datum._lm ? datum._r : null').calc('_ek',"datum._i === datum._lm ? 1 : 0");
  c.agg([['sum','_ja','_ka'],['sum','_jr','_kr'],['sum','_ea','_la'],['sum','_er','_lr'],['valid','_er','_clr'],['max','_v','_vx'],['max','_r','_rx'],['min','_v','_vn'],['min','_r','_rn']]);
  c.calc('_gv','ckKumuliert ? datum._ka : datum._la').calc('_gr','datum._clr > 0 ? (ckKumuliert ? datum._kr : datum._lr) : null').calc('_gd','isValid(datum._gr) ? datum._gv-datum._gr : null').calc('_gp','isValid(datum._gr) && datum._gr !== 0 && datum._gv*datum._gr >= 0 ? datum._gd/abs(datum._gr)*100 : null');
  c.calc('_br','datum._gv !== round(datum._gv) ? 1 : 0').calc('_brch','datum._br').calc('_amax','abs(datum._gv)').calc('_dmaxa','abs(isValid(datum._gd) ? datum._gd : 0)').zahlenformat().calc('_tw',c.fW('datum._gv'));
  c.calc('_H','height-ckP-ckO').calc('_sp','datum._H > ckF*6').calc('_Fz','max(ckF*1.1, min(ckF*4.5, datum._sp ? datum._H*0.32 : datum._H*0.8, (width-2*ckP)*0.45/(length(datum._tw)*0.6)))').calc('_yz','datum._sp ? ckO+datum._Fz*0.55 : ckO+datum._H/2').calc('_xz','ckP+length(datum._tw)*datum._Fz*0.62+ckF*0.6').calc('_f2','clamp(datum._Fz*0.42, 8, ckF*1.6)');
  c.tipp([['Periode','datum._k','text'],['AC/FC','datum._v']].concat(ref?[[ref,'datum._r'],['Δ'+ref+' %','datum._p','prozent']]:[]));
  const e='datum._ek === 1', rechts='width-datum._xz-ckP > datum._f2*9';
  c.schrift({name:'wert', wenn:e, align:'left', x:'ckP', y:'datum._yz', text:'datum._tw', groesse:'datum._Fz', fett:true, aus:'0'});
  if(ref){ c.calc('_t2',c.fP('datum._gp',undefined,true)).calc('_t1',`${c.fD('datum._gd')}+' ('+datum._t2+')'`);
    c.schrift({name:'delta', wenn:`${e} && isValid(datum._gd)`, align:'left', x:'datum._xz', y:'datum._yz-datum._f2*0.65', text:`datum._xz+length(datum._t1)*datum._f2*0.6 < width-ckP*0.5 ? datum._t1 : datum._xz+length(datum._t2)*datum._f2*0.6 < width-ckP*0.5 ? datum._t2 : ''`, groesse:'datum._f2', farbe:c.urteil('datum._gd'), fett:true, aus:'0'});
    c.schrift({name:'bezug', wenn:e, align:'left', x:'datum._xz', y:'datum._yz+datum._f2*0.65', text:`${lit((o.sprache==='en'?'vs ':'zu ')+ref+', ')}+(ckKumuliert ? '_' : '')+datum._k`, groesse:'max(8, datum._f2*0.85)', farbe:F.leise, breite:'width-datum._xz-ckP*0.5', aus:'0'}); }
  c.calc('_oT','ckO+datum._Fz*1.25+ckF*0.8').calc('_uT','height-ckP-ckF*1.3').calc('_mx','max(0, datum._vx, isValid(datum._rx) ? datum._rx : 0)').calc('_mn','min(0, datum._vn, isValid(datum._rn) ? datum._rn : 0)').calc('_u','max(0, datum._uT-datum._oT)/max(1e-9, datum._mx-datum._mn)').calc('_y0','datum._uT+datum._mn*datum._u').calc('_sl','(width-2*ckP)/datum._n').calc('_x','ckP+(datum._i-0.5)*datum._sl').calc('_bw',`min(datum._sl*${ref?0.52:0.62}, 96)`).calc('_vs',`${ref?'datum._bw*0.18':'0'}`);
  const s='datum._sp && ', Y=v=>`datum._y0-(${v})*datum._u`, g={x:'datum._x+datum._vs-datum._bw/2', x2:'datum._x+datum._vs+datum._bw/2', y:'datum._y0', y2:Y('datum._v')};
  if(ref) c.szenario(ref,{name:'referenz', wenn:s+'isValid(datum._r)', x:'datum._x-datum._vs-datum._bw/2', x2:'datum._x-datum._vs+datum._bw/2', y:'datum._y0', y2:Y('datum._r')});
  c.szenario('AC',{name:'ist', wenn:s+'isValid(datum._v) && !datum._fc', ...g}); c.szenario('FC',{name:'forecast', wenn:s+'datum._fc', ...g});
  c.linie({name:'nulllinie', auswahl:false, wenn:s+'datum._i === 1', x:'ckP', x2:'width-ckP', y:'datum._y0'});
  c.schrift({name:'perioden', wenn:s+'(datum._i === 1 || datum._i === datum._n || (datum._i === datum._lm && datum._lm*datum._sl > ckF*6 && (datum._n-datum._lm)*datum._sl > ckF*5 && min(datum._lm, datum._n-datum._lm)*datum._sl > min(length(datum._k)*ckF*0.86, (width-2*ckP)*0.45)+ckF*0.6))', align:E("datum._i === 1 ? 'left' : datum._i === datum._n ? 'right' : 'center'"), x:"datum._i === 1 ? ckP : datum._i === datum._n ? width-ckP : datum._x", y:'height-ckP-ckF*0.5', text:'datum._k', breite:'(width-2*ckP)*0.3', farbe:F.leise, groesse:'ckF*0.95'});
  c.legende=['AC'].concat(c.hat('fc')?['FC']:[],ref?[ref]:[]);
}
CKD.typ('kpi-verlauf',{gruppe:'kpi', name:{de:'KPI mit Verlauf',en:'KPI with trend'}, info:{de:'Letzter Istwert groß, darunter der Verlauf mit Referenzmarken. Auf Wunsch kumuliert (ckKumuliert).',en:'Latest actual in large type, trend with reference marks below. Optionally cumulative (ckKumuliert).'}, titelMin:1, vorgabe:{referenz:'PL'}, felder:Z.zeitFelder, beispiel:Z.zeitDaten, titel:T(U[0],U[1],o=>'2026 AC, FC'+(o.referenz?', '+o.referenz:'')), bau:verlauf});

/* --- Statusliste: viele Kennzahlen mit eigener Einheit, vergleichbar über Δ% --- */
function status(c,o){
  const F=c.farben, ref=o.referenz; c.param('ckNiedrigIstBesser', o.niedrig===undefined?['Reklamationen','Lieferzeit in Tagen'].map(x=>CKD.wort(x,o.sprache)).join('; '):o.niedrig); c.param('ckQuoten', o.quoten===undefined?CKD.wort('Marge in Prozent',o.sprache):o.quoten);   /* Namen, mit Semikolon getrennt; Quoten zeigen Prozentpunkte */
  const inListe=p=>`indexof(';'+join(split(${p}, '; '), ';')+';', ';'+datum._k+';') >= 0`;
  c.param('ckToleranz', 2); c.param('ckKappung', 25);
  CKD.struktur.zeilen(c,o,{kopf:true,rest:'hinweis'});
  c.calc('_quo',inListe('ckQuoten')).calc('_pol',`${inListe('ckNiedrigIstBesser')} ? -1 : 1`).calc('_pol','ckHoeherIstBesser ? datum._pol : -datum._pol').calc('_ur','isValid(datum._p) ? (abs(datum._p) <= ckToleranz ? 0 : datum._p*datum._pol > 0 ? 1 : -1) : null');
  br(c,'datum._v','datum._r'); c.calc('_brch','datum._br').calc('_amax','max(abs(datum._v), abs(datum._r))').calc('_dmaxa','abs(datum._d)').zahlenformat().calc('_tw',c.fW('datum._v')).calc('_tr',c.fW('datum._r')).calc('_tp',`datum._quo && isValid(datum._d) ? (abs(datum._d) < 1000 ? ${c.fmt('datum._d',"'+,.1f'")} : ${c.fD('datum._d')})+' pp' : ${c.fP('datum._p',undefined,true)}`).calc('_l1','max(length(datum._tw), length(datum._tr))').agg([['max','_l1','_a1'],['max','_kl','_klm']]).calc('_a1','max(3, datum._a1)');
  c.calc('_lb','min(datum._klm*ckF*0.57+ckF*0.8, width*0.4)').calc('_c1','datum._a1*ckF*0.6+ckF*1').calc('_zr','width-2*ckP-datum._lb > datum._c1*2+ckF*12').calc('_xA','ckP+datum._lb+(datum._zr ? datum._c1 : 0)+datum._c1-ckF*0.4').calc('_xs','datum._xA+ckF*1.5').calc('_pb','width-ckP-datum._xs-ckF*1.2').calc('_xm','datum._xs+ckF*1.2+datum._pb/2').calc('_hb','max(0, datum._pb/2-ckF*4.4)').calc('_nad','isValid(datum._p) && !datum._quo').calc('_pk','datum._nad ? clamp(datum._p, -ckKappung, ckKappung) : 0').calc('_far',`datum._ur === 0 || !isValid(datum._ur) ? ${lit(F.neutral)} : datum._ur > 0 ? ckGut : ckSchlecht`).calc('_mp','max(abs(datum._pk), 1e-9)').agg([['max','_mp','_mp']]).calc('_xe','datum._xm+datum._pk/datum._mp*datum._hb');
  c.tipp([['Kennzahl','datum._k','text'],['AC','datum._v'],[ref,'datum._r'],['Δ'+ref+' %','datum._p','prozent']]);
  const fett=E("datum._fett ? 'bold' : 'normal'"), k={wenn:'datum._i === 1 && datum._kopfH > 0',auswahl:false,tip:false,y:'ckO+ckF*0.75',farbe:F.leise}, far=E('datum._far');
  c.linie({name:'trennlinie', auswahl:false, wenn:'datum._i < datum._n', x:'ckP', x2:'width-ckP', y:'datum._y+datum._rh/2', farbe:'#E3E3E3', dicke:0.8});
  c.schrift({name:'zeilen', align:'left', x:'ckP', y:'datum._y', text:'datum._k', breite:'datum._lb-ckF*0.4', fett});
  c.schrift({name:'referenz', wenn:'datum._zr', align:'right', x:'datum._xA-datum._c1', y:'datum._y', text:'datum._tr', farbe:F.leise}); c.schrift({name:'ist', align:'right', x:'datum._xA', y:'datum._y', text:'datum._tw', fett:true});
  c.punkt({name:'status', wenn:'isValid(datum._ur)', x:'datum._xs', y:'datum._y', form:E("datum._ur === 0 ? 'circle' : datum._p > 0 ? 'triangle-up' : 'triangle-down'"), groesse:E('ckF*ckF*0.6'), fuell:far, strich:far});
  c.linie({name:'abw_prozent', wenn:'datum._nad && datum._hb > ckF', x:'datum._xm', x2:'datum._xe', y:'datum._y', farbe:far, dicke:E('clamp(datum._rh*0.1, 2, 5)')});
  c.achse(ref,{auswahl:false, tip:false, senkrecht:true, wenn:'datum._i === 1 && datum._hb > ckF', x:'datum._xm', y:'ckO+datum._kopfH', y2:'ckO+datum._kopfH+datum._n*datum._rh'});
  c.punkt({wenn:'datum._nad && datum._hb > ckF', x:'datum._xe', y:'datum._y', form:E("abs(datum._p) <= ckKappung ? 'square' : datum._p > 0 ? 'triangle-right' : 'triangle-left'"), groesse:E('ckF*ckF*0.35'), fuell:E(`abs(datum._p) <= ckKappung ? ${lit(F.ist)} : datum._far`), strich:E(`abs(datum._p) <= ckKappung ? ${lit(F.ist)} : datum._far`)});
  c.schrift({name:'prozent', align:E("datum._hb <= ckF ? 'right' : datum._p < 0 ? 'right' : 'left'"), x:"datum._hb <= ckF ? width-ckP : datum._xe+(datum._p < 0 ? -1 : 1)*ckF*0.65", y:'datum._y', text:'datum._tp', farbe:E(`isValid(datum._p) ? ${lit(F.text)} : ${lit(F.leise)}`)});
  c.schrift({name:'kopf',...k, wenn:k.wenn+' && datum._zr', align:'right', x:'datum._xA-datum._c1', text:lit(ref)}); c.schrift({name:'kopf',...k, align:'right', x:'datum._xA', text:lit('AC')}); c.schrift({name:'kopf',...k, x:'datum._hb <= ckF ? width-ckP : datum._xm', align:E("datum._hb <= ckF ? 'right' : 'center'"), text:lit('Δ'+ref+' %')});
  CKD.struktur.klick(c);
}
CKD.typ('kpi-status',{gruppe:'kpi', name:{de:'KPI-Statusliste',en:'KPI status list'}, info:{de:'Kennzahlen mit eigener Einheit je Zeile, vergleichbar über Δ%. Form und Farbe zeigen die Lage, kein Ampelpunkt.',en:'KPIs with their own unit per row, comparable by Δ%. Shape and colour show the status, no traffic lights.'}, vorgabe:{referenz:'PL'},
  felder:o=>[Object.assign({},F_KAT,{name:'Kennzahl',info:'Name samt Einheit, z. B. „Lieferzeit in Tagen“.'}),F_AC].concat(refs(o)),
  beispiel:()=>[['Umsatz in Mio. EUR',734,714],['EBIT in Mio. EUR',82,83],['Marge in Prozent',11.2,11.6],['Neukunden',1284,1150],['Reklamationen',212,185],['Lieferzeit in Tagen',3.4,3.9],['Bestellungen',48210,47500]].map(([k,ac,ref])=>({k,ac,ref})), titel:T('Kennzahlen im Überblick','Key figures at a glance',o=>'2026 AC, '+o.referenz+', Δ'+o.referenz+' %'), bau:status});
})();
