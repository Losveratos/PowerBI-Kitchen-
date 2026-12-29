/* Stapel nach Vorlagenblatt: Säulen mit Szenarien, Balken mit Gruppen, Marimekko waagrecht, Flächen.
   Reihenfolge immer aus den Daten (_i Periode, _si Serie, _vi Sicht), alle Maße aus width und height. */
(function(){ const CKD=globalThis.CKD, {E,lit,br}=CKD, Z=CKD.zeit, {F_AC,F_FC}=Z;
Object.assign(CKD.WORTE,{ 'Sicht':'View','Szenario':'Scenario','Zeile':'Row','Plan. Wird gezeigt, wo AC und FC leer sind.':'Plan. Shown where AC and FC are empty.',
  'Gliederung, z. B. nach Produktgruppe. Die erste Sicht steht links über die Zeit, weitere als Zusatzsäulen rechts.':'Breakdown, e.g. by product group. The first view runs over time, further views become extra columns on the right.',
  'Serie im Stapel, z. B. Produktgruppe. Reihenfolge aus dem Visual.':'Series in the stack, e.g. product group. Order comes from the visual.','Zeile, z. B. Land. Beginnt der Name mit dem ganzen Wort Rest, Übrige, Sonstige oder Andere, gilt er als Restzeile.':'Row, e.g. country. A name starting with the whole word Rest, Other, Others or Remaining counts as a remainder row.',
  'Übergeordnete Ebene mit Zwischensumme, z. B. Region. Leer: keine Zwischensumme.':'Parent level with subtotal, e.g. region. Empty: no subtotal.','Segment im Balken, z. B. Vertriebskanal.':'Segment in the bar, e.g. sales channel.',
  'Nach Produktgruppe':'By product group','Nach Kanal':'By channel','Nach Region':'By region','Direkt':'Direct','Handel':'Retail','Onlineshop':'Online shop','Großhandel':'Wholesale','Inland':'Domestic','Ausland':'Abroad','Übrige Welt':'Rest of world','Übriges Europa':'Rest of Europe',
  'Deutschland':'Germany','Österreich':'Austria','Schweiz':'Switzerland','Frankreich':'France','Italien':'Italy','Niederlande':'Netherlands','Polen':'Poland','Spanien':'Spain','Japan':'Japan','Kanada':'Canada','Europa':'Europe','Welt':'World',
  'Dringend':'Urgent','Hoch':'High','Normal':'Normal','Niedrig':'Low','Rückfrage':'Question' });

/* Benachbarte Serien wechseln zwischen dunkel und hell, damit die Kanten ohne Linie zu sehen sind */
const TON="['#404040','#BFBFBF','#737373','#DADADA','#595959','#A6A6A6','#E8E8E8']", BLAU='#0064FF', ton=`${TON}[min(6, datum._si-1)]`, offen='datum._sz > 0 && datum._si === 1';
const hellesFeld=`(${offen} || indexof([2,4,6,7], datum._si) >= 0)`, fuellung=E(`${offen} ? '#FFFFFF' : ${ton}`), schriftfarbe=E(`${hellesFeld} ? '#262626' : '#FFFFFF'`), strichfarbe=E(`${hellesFeld} ? '#404040' : '#E0E0E0'`);
/* toString('') ist in Vega null, deshalb leere Texte eigens abfangen */
const text=(c,as,rolle)=>c.text(as,rolle).calc(as,`isValid(datum.${as}) ? datum.${as} : ''`);
const ohne=(x,m)=>`(length(${x})-length(replace(${x}, regexp('${m}', 'g'), '')))`;
/* Breite einer Zahl in Schriftgrößen; Punkt und Komma sind halb so breit wie Ziffern */
const zb=x=>`((length(${x})-(indexof(${x}, '.') >= 0 || indexof(${x}, ',') >= 0 ? 0.45 : 0))*0.56)`;
/* Zahlen dürfen in engen Säulen bis auf 80 Prozent schrumpfen */
const klein=(platz,b)=>`min(ckF, max(8.5, ckF*0.8, (${platz})/max(0.5, ${b})))`;
/* Breite eines Textes in Schriftgrößen: schmale, große und breite Zeichen zählen verschieden */
const tb=x=>`((length(${x})*0.556-${ohne(x,'[iIjltfr .,:;|!()-]')}*0.27+${ohne(x,'[A-HJ-LN-VX-ZÄÖÜw]')}*0.16+${ohne(x,'[mMW%&@↓]')}*0.32)*1.04)`;
const FCK='M-1,0A1,1,0,1,1,1,0A1,1,0,1,1,-1,0ZM-0.71,0.71L0.71,-0.71M-0.22,0.97L0.97,-0.22M-0.97,0.22L0.22,-0.97';   /* schraffierter Punkt wie im Kern */
const MAX=7, gut=x=>`(isValid(${x}) ? ${x} : 0)`;
/* Hervorheben: Liste mit Semikolon, z. B. „Dez 2026;Dez 2026/Pfannen“ */
const hv=n=>`(${n} !== '' && indexof(';'+ckHervor+';', ';'+${n}+';') >= 0)`, liste=x=>Array.isArray(x)?x.join(';'):x||'';
function ellipse(c,o){ const f=`'M-1,0A1,'+(${o.h})/max(1, ${o.w})+',0,1,1,1,0A1,'+(${o.h})/max(1, ${o.w})+',0,1,1,-1,0Z'`;
  return c.punkt({name:'hervor', vor:o.vor, wenn:o.wenn, auswahl:false, tip:false, deck:1, x:o.x, y:o.y, form:E(f), groesse:E(`pow(max(1, ${o.w}), 2)`), fuell:o.fuell||'transparent', strich:BLAU, dicke:E('max(1.2, ckF*0.11)')}); }
const breite=n=>`(length(${n})*ckF*0.56+ckF*1.1)`;
/* Nummerierte Kommentare: Marke am Ziel, Text im freien Feld. o.kommentare=[{bei:'Kategorie/Serie', text:'…'}] */
function kommentare(c,o,m){ (o.kommentare||[]).forEach((t,i)=>{ const n='ckKommentar'+(i+1), zeile=o.kommentare.slice(0,i).reduce((a,x)=>a+x.text.split('\n').length+0.6,0), alle=o.kommentare.reduce((a,x)=>a+x.text.split('\n').length+0.6,0), oben=`(${m.unten})-ckF*1.15*${(alle-zeile).toFixed(2)}`; c.param(n,t.text);
    const [k,s]=t.bei.split('/'), wenn=`(${m.zeigt}) && `+(s?`datum._k === ${lit(k)} && datum._s === ${lit(s)}`:`datum._k === ${lit(k)} && datum._si === datum._s1`)+(m.nur?` && ${m.nur}`:'');
    const rund=(g)=>c.punkt({name:'kommentarmarke', auswahl:false, tip:false, deck:1, groesse:E('pow(ckF*1.35, 2)'), fuell:'#FFFFFF', strich:BLAU, ...g}), zahl=g=>c.schrift({name:'kommentarmarke', auswahl:false, text:lit(i+1), farbe:BLAU, groesse:'ckF*0.92', ...g});
    const a={wenn, x:s?m.xs:m.xk, y:s?m.ys:m.yk}, b={wenn:`(${m.zeigt}) && datum._erste === 1`, x:`(${m.x})+ckF*0.7`, y:oben+'+ckF*0.6'}; rund(a); zahl(a); rund(b); zahl(b);
    /* Überschrift fett: bis zum Doppelpunkt der ersten Zeile, sonst die ganze erste Zeile. Einzeiler ohne Doppelpunkt bleiben normal */
    const z1=`split(${n}, '\\n')[0]`, dp=`indexof(${z1}, ':')`, fettes=`(${dp} > 0 ? slice(${z1}, 0, ${dp}+1) : length(split(${n}, '\\n')) > 1 ? ${z1} : '')`, txt={name:'kommentar', wenn:b.wenn, auswahl:false, align:'left', baseline:'top', y:oben};
    c.schrift({...txt, x:`(${m.x})+ckF*1.8`, text:fettes, fett:true}); c.schrift({...txt, x:`(${m.x})+ckF*1.8+${tb(fettes)}*ckF*1.04+(${dp} > 0 ? ckF*0.1 : 0)`, text:`slice(${z1}, length(${fettes}))`});
    c.schrift({...txt, zeilen:true, x:`(${m.x})+ckF*1.8`, y:oben+'+ckF*1.15', text:`join(slice(split(${n}, '\\n'), 1), '\\n')`}); }); }
/* Zeichen für einen gekappten Balken: weißer Schrägstrich mit zwei Linien */
const kappung=(c,wenn,x,y,h,quer)=>{ for(const [d,f,w] of [[0,'#FFFFFF','max(3, ckF*0.42)'],[-0.24,null,'1'],[0.24,null,'1']]) c.linie({name:'kappung', auswahl:false, wenn, farbe:f||c.farben.ist, dicke:E(w), ...(quer?{x:`(${x})-(${h})*0.58`,x2:`(${x})+(${h})*0.58`,y:`(${y})+ckF*${0.2+d}`,y2:`(${y})+ckF*${-0.2+d}`}:{x:`(${x})+ckF*${-0.2+d}`,x2:`(${x})+ckF*${0.2+d}`,y:`(${y})+(${h})*0.58`,y2:`(${y})-(${h})*0.58`})}); };

/* --- Zellen Sicht × Periode × Serie, doppelte Zeilen summiert, ab acht Serien „Übrige“ --- */
function zellen(c,o){
  text(c,'_k','k'); text(c,'_s','s'); if(c.hat('d')) text(c,'_d','d'); else c.calc('_d',"''");
  c.zahl('_v','ac').calc('_sz','0'); for(const [r,n] of [['fc',1],['pl',2]]) if(c.hat(r)) c.zahl('_e'+n,r).calc('_sz',`!isValid(datum._v) && isValid(datum._e${n}) ? ${n} : datum._sz`).calc('_v',`isValid(datum._v) ? datum._v : datum._e${n}`);
  c.calc('_hw','isValid(datum._v) ? 1 : 0').calc('_szv','datum._hw ? datum._sz : null');
  c.fenster([['row_number',null,'_q']]).agg([['min','_q','_dq']],['_d']).agg([['min','_q','_kq']],['_d','_k']).agg([['min','_q','_sq']],['_d','_s']);
  c.fenster([['dense_rank',null,'_vi']],{sort:[{field:'_dq'}]}).fenster([['dense_rank',null,'_i']],{groupby:['_vi'],sort:[{field:'_kq'}]}).fenster([['dense_rank',null,'_si']],{groupby:['_vi'],sort:[{field:'_sq'}]}).agg([['max','_i','_n'],['max','_si','_sn']],['_vi']).agg([['max','_vi','_nv']]);
  c.calc('_s',`datum._sn > ${MAX} && datum._si >= ${MAX} ? ${lit(c.t.rest)} : datum._s`).calc('_si',`min(datum._si, ${MAX})`).calc('_sn',`min(datum._sn, ${MAX})`);
  c.agg([['sum','_v','_v'],['sum','_hw','_hw'],['min','_szv','_sz'],['count',null,'_zu'],['min','_off','_off']],['_vi','_i','_si']).fenster([['row_number',null,'_dup']],{groupby:['_vi','_i','_si']}).filter('datum._dup === 1').calc('_v','datum._hw > 0 ? datum._v : null');
  c.agg([['min','_off','_ioff'],['min','_si','_s1']],['_vi','_i']).agg([['min','_off','_soff']],['_vi','_si']);
}
/* Flächen und Marimekko können negative Werte nicht zeichnen. Summen rechnen trotzdem netto, tragen einen Stern, und
   der Hinweis steht in jeder Größe: neben dem Titel, wenn dort Platz ist, sonst in einer eigenen Zeile (_hz) */
function hinweisMass(c,o){ const [lang,kurz]=o.sprache==='en'?['* includes negative values, not drawn','* neg. not drawn']:['* enthält negative Werte, nicht gezeichnet','* neg. nicht gezeichnet'], br=t=>`ckF*${(t.length*0.47+0.6).toFixed(2)}`;
  c.calc('_ha0',`ckTitelZeilen === 0 ? 0 : width-2*ckP-ckF*1.2-ckF*(ckTitelStufe === 3 && ckTitel3 !== '' ? length(ckTitel3)*0.6 : ckTitel2 !== '' ? length(ckTitel2)*0.66 : length(ckTitel1)*0.6)`).calc('_hz',`datum._negn > 0 && datum._ha0 < ${br(kurz)} ? ckF*1.15 : 0`);
  c.calc('_ht',`datum._negn > 0 ? ((datum._hz > 0 ? width-2*ckP : datum._ha0) >= ${br(lang)} ? ${lit(lang)} : ${lit(kurz)}) : ''`); }
const negHinweis=(c,wenn)=>c.schrift({name:'hinweis', auswahl:false, wenn:wenn+' && datum._negn > 0', align:'right', x:'width-ckP', y:'datum._hz > 0 ? ckO+ckF*0.35 : ckO-ckF*1.15', text:'datum._ht', groesse:'max(8.2, ckF*0.88)', farbe:c.farben.leise, breite:'width-2*ckP'});
/* Stapel je Säule oder Zeile. Anteil = Wert durch Nettosumme, mit Vorzeichen; ohne positive Nettosumme gibt es keinen (_ok).
   b.nurPositiv: negative Werte zählen in der Summe, bekommen aber kein Stück. b.breit: Breite nach den gezeichneten Werten */
function stapeln(c,je,b){ b=b||{};
  c.calc('_sr','ckErsteOben ? datum._sn+1-datum._si : datum._si').calc('_vp','max(0, datum._v)').calc('_vm',b.nurPositiv?'0':'min(0, datum._v)').fenster([['sum','_vp','_kp'],['sum','_vm','_km']],{groupby:je,sort:[{field:'_sr'}],frame:[null,0]});
  c.agg([['sum','_vp','_sp'],['sum','_vm','_sm'],['sum','_v','_net'],['sum','_vp','_bp'],['sum','_hw','_hk']],je).calc('_sum','datum._hk > 0 ? datum._net : null').calc('_npos','datum._net > 1e-9*datum._bp ? 1 : 0').calc('_ok',b.breit?'datum._sp > 0 ? 1 : 0':'ckAnteil ? datum._npos : 1').calc('_tl',b.breit?'max(1e-9, datum._sp)':'ckAnteil && datum._ok ? datum._net : 1');
  c.calc('_bis',`datum._ok ? (${b.nurPositiv?'datum._kp':'(datum._v < 0 ? datum._km : datum._kp)'})/datum._tl : 0`).calc('_von',`datum._bis-(datum._ok ? ${b.nurPositiv?'datum._vp':'datum._v'}/datum._tl : 0)`).calc('_ob','datum._ok ? datum._sp/datum._tl : 0').calc('_un','datum._ok ? datum._sm/datum._tl : 0'); br(c,'datum._v');
  c.calc('_ant','datum._npos && isValid(datum._v) ? datum._v/datum._net*100 : null');
}
/* Stapel, die über die Skala _mn.._mx hinausragen, gestaucht zeichnen und kennzeichnen (_kap) */
const kappen=c=>{ c.calc('_fak','1/max(1, datum._mx > 0 ? datum._ob/datum._mx : 1, datum._mn < 0 ? datum._un/datum._mn : 1)').calc('_kap','datum._fak < 0.999 ? 1 : 0'); ['_von','_bis','_ob','_un'].forEach(f=>c.calc(f,`datum.${f}*datum._fak`)); };
const LMAX=2.5, LMIN=-1.5;   /* Anteile über 250 oder unter −150 Prozent werden gekappt */
const formate=(c,stern)=>{ c.calc('_dmaxa','datum._amax').zahlenformat().calc('_ts',c.fW('datum._sum')+(stern?"+(datum._nq > 0 ? '*' : '')":'')).calc('_sl2','length(datum._ts)').agg([['max','_sl2','_tsm']]); };
const SZ=o=>`['AC','FC',${lit(o.plan||'PL')}][datum._sz]`;

/* --- Zeitachse mit zweiter Zeile: „Jan 2026“ wird zu Jan und 2026, dazu das Szenario --- */
function achseVor(c,o){
  c.agg([['min','_szv','_szk']],['_vi','_i']).calc('_tk',"split(datum._k, ' ')").calc('_jt',"length(datum._tk) > 1 ? datum._tk[length(datum._tk)-1] : ''");
  c.calc('_jz',`length(datum._jt) === 4 && toNumber(datum._jt) >= 1900 && toNumber(datum._jt) <= 2100 || length(datum._jt) === 2 && toNumber(datum._jt) >= 0 && length(datum._tk[0]) === 3 && indexof(${lit(c.t.monate)}, datum._tk[0]) >= 0 ? 1 : 0`);
  c.agg([['min','_jz','_ja']],['_vi']).agg([['min','_szk','_sz0'],['max','_szk','_sz9'],['max','_ja','_jx']]);
  c.calc('_zl','(datum._jx === 1 || datum._sz0 !== datum._sz9) && height > ckF*13 ? 1 : 0').calc('_kj',"datum._ja === 1 ? (length(datum._jt) === 2 ? '20' : '')+datum._jt : ''").calc('_kt','datum._ja === 1 && datum._zl === 1 ? slice(datum._k, 0, length(datum._k)-length(datum._jt)-1) : datum._k');
}
/* braucht _x,_sl und je Sicht _vl,_re (linker und rechter Rand der Achsbeschriftung) */
function achseMass(c){ c.calc('_kl',tb('datum._kt')).agg([['max','_kl','_klm']],['_vi']).calc('_kb','min(datum._klm*ckF, max(ckF*3, (datum._re-datum._vl)*0.3))').calc('_ks','max(1, ceil((datum._kb+ckF*0.5+max(0, (datum._kb-datum._sl)/2))/max(1e-9, datum._sl)))').calc('_kz','(datum._n-datum._i) % datum._ks === 0');
  c.calc('_kw','min(datum._kl*ckF, datum._kb)').calc('_kx','clamp(datum._x, datum._vl+datum._kw/2, max(datum._vl+datum._kw/2, datum._re-datum._kw/2))'); }
function achseBild(c,o){
  const e='datum._si === datum._s1', n=`['AC','FC',${lit(o.plan||'PL')}][datum._szk]`;
  c.schrift({name:'perioden', wenn:e+' && datum._kz', aus:'datum._ioff', x:'datum._kx', y:'datum._Ua+ckF*0.85', text:'datum._kt', breite:'max(ckF, datum._ks === 1 ? max(datum._kb*1.08, datum._sl-ckF*0.3) : datum._kb*1.08)'});
  const vor=[{filter:e+' && datum._zl === 1'},{window:[{op:'lag',field:'_szk',as:'_ls'},{op:'lag',field:'_kj',as:'_lj'}],groupby:['_vi'],sort:[{field:'_vi'},{field:'_i'}]},{filter:'datum._i === 1 || datum._ls !== datum._szk || datum._lj !== datum._kj'},{window:[{op:'lead',field:'_i',as:'_ni'}],groupby:['_vi'],sort:[{field:'_vi'},{field:'_i'}]}];
  c.linie({name:'szenariogrenze', vor, wenn:'datum._i > 1', auswahl:false, x:'datum._x-datum._sl/2', y:'datum._U-min(ckF*1.6, (datum._U-datum._oT)*0.12)', y2:'datum._Ua+ckF*2.6', dicke:E('datum._ls !== datum._szk ? max(1, ckF*0.1) : 0.7')});
  const t=`datum._t2`; c.schrift({name:'szenario', vor:vor.concat({calculate:`(datum._kj !== '' && (datum._i === 1 || datum._lj !== datum._kj) ? datum._kj+' ' : '')+(datum._sz0 !== datum._sz9 || datum._vi > 1 || datum._i === 1 ? ${n} : '')`,as:'_t2'},{calculate:"datum._kj === '' && datum._n > 1",as:'_mi'}),
    wenn:`length(${t})*ckF*0.6+ckF*0.45 <= ((isValid(datum._ni) ? datum._ni : datum._n+1)-datum._i)*datum._sl+ckF*0.2`, auswahl:false, align:E("datum._mi || datum._n === 1 ? 'center' : 'left'"), x:'datum._mi || datum._n === 1 ? datum._x : datum._x-min(datum._sl*0.33, ckF*1.6)', y:'datum._Ua+ckF*2.05', text:t});
}
/* Seriennamen neben der ersten oder letzten Säule, entzerrt */
function seitenNamen(c,seite,wenn,yMitte,x,oben,da){
  const l=seite==='links';
  c.schrift({name:'serien', align:l?'right':'left', x, y:'datum._pz', text:'datum._s', breite:'datum._nb-ckF*0.5', auswahl:false,
    vor:[{filter:`${wenn} && ${da||'datum._hw > 0'}`},{joinaggregate:[{op:l?'min':'max',field:'_i',as:'_il'}],groupby:['_vi','_si']},{filter:'datum._i === datum._il'},{calculate:`max(${yMitte}, ${oben})`,as:'_ym'},{joinaggregate:[{op:'count',as:'_c'}],groupby:['_vi']},{calculate:'min(ckF*1.18, max(0, datum._U-datum._oT)/max(1, datum._c))',as:'_h'},
      {window:[{op:'row_number',as:'_j'}],groupby:['_vi'],sort:[{field:'_vi'},{field:'_ym'},{field:'_sr',order:'descending'}]},{calculate:'datum._ym-datum._j*datum._h',as:'_pz'},{window:[{op:'max',field:'_pz',as:'_pz'}],groupby:['_vi'],sort:[{field:'_vi'},{field:'_j'}],frame:[null,0]},{calculate:'min(datum._pz+datum._j*datum._h, datum._U-(datum._c-datum._j+0.5)*datum._h)',as:'_pz'}]});
}

/* --- Gestapelte Säulen mit AC, FC und PL, Differenzklammern und Zusatzsäulen --- */
function saeulen(c,o){
  const F=c.farben; zellen(c,o);
  c.param('ckAnteil', !!o.anteil);                          /* true = 100-Prozent-Säulen */
  c.param('ckNamen', o.namen||'links');                     /* links | rechts | beide */
  c.param('ckErsteOben', !!o.ersteOben);
  c.param('ckKlammern', liste(o.klammern).split(';').map(x=>CKD.wort(x,o.sprache)).join(';').replace(/^==/,'='));                 /* Differenzen: „=“ Summe, sonst Serienname, mit Semikolon */
  c.param('ckKlammerVon', o.klammerVon||''); c.param('ckKlammerBis', o.klammerBis||'');   /* leer: letzte AC-Periode bis letzte Periode */
  c.param('ckHervor', liste(o.hervor));                     /* „Periode“, „Periode/Serie“, „Δ%“ */
  stapeln(c,['_vi','_i']); achseVor(c,o); c.fenster([['row_number',null,'_erste']],{sort:[{field:'_vi'},{field:'_i'},{field:'_si'}]});
  c.agg([['max','_ob','_mx'],['min','_un','_mn'],['max','_br','_brch'],['max','_sp','_sx'],['min','_sm','_sy']]).calc('_amax','max(datum._sx, -datum._sy)').calc('_mx',`ckAnteil ? clamp(datum._mx, 1, ${LMAX}) : datum._mx`).calc('_mn',`ckAnteil ? max(datum._mn, ${LMIN}) : datum._mn`); kappen(c); formate(c); c.calc('_tw',c.fW('datum._v'));
  /* Klammern */
  c.calc('_h1',"datum._vi === 1 && datum._k === ckKlammerBis && ckKlammerBis !== '' ? datum._i : 0").calc('_h2',"datum._vi === 1 && (ckKlammerVon !== '' ? datum._k === ckKlammerVon : datum._szk === 0 && datum._i < datum._n) ? datum._i : 0").agg([['max','_h1','_ib'],['max','_h2','_ia'],['max','_n','_nh']],['_vi']).calc('_ib','datum._ib > 0 ? datum._ib : datum._n');
  /* Werte an beiden Enden je Serie; fehlt die Serie an einem Ende, zählt sie dort null. Träger ist die erste Zeile der Serie */
  const an=(p,f)=>`datum._i === datum.${p} && datum._hw > 0 ? ${f} : null`;
  [['_rs','_ia','datum._v'],['_rh','_ia','1'],['_rn','_ia','datum._von'],['_zs','_ib','datum._v'],['_zh','_ib','1'],['_zn','_ib','datum._von']].forEach(([n,p,f])=>c.calc(n,an(p,f)).agg([['max',n,n]],['_vi','_si']));
  [['_rt','_ia'],['_zt','_ib']].forEach(([n,p])=>c.calc(n,`datum._i === datum.${p} ? datum._sum : null`).calc(n+'h',`isValid(datum.${n}) ? 1 : 0`).agg([['max',n,n],['max',n+'h',n+'h']],['_vi']));
  c.fenster([['row_number',null,'_tr']],{groupby:['_vi','_si'],sort:[{field:'_i'}]});
  c.calc('_kja','!ckAnteil && datum._vi === 1 && datum._ia > 0 && datum._ia !== datum._ib && datum._tr === 1').calc('_kma',`!datum._kja ? 0 : (datum._rh+datum._zh > 0 && indexof(';'+ckKlammern+';', ';'+datum._s+';') >= 0 && datum._s !== '' ? 1 : 0)+(datum._erste === 1 && datum._rth && datum._zth && indexof(';'+ckKlammern+';', ';=;') >= 0 ? 2 : 0)`);
  const pr=(a,b)=>`(${b}) !== 0 && (${a})*(${b}) >= 0 ? ((${a})-(${b}))/abs(${b})*100 : null`;
  c.calc('_d1','datum._zs-datum._rs').calc('_d2','datum._zt-datum._rt').calc('_p1',pr('datum._zs','datum._rs')).calc('_p2',pr('datum._zt','datum._rt'));
  for(const i of [1,2]) c.calc('_td'+i,c.fD('datum._d'+i)).calc('_tq'+i,c.fP('datum._p'+i,0,true));
  /* Jede Klammer hat ihre Spur; ab drei Klammern steht der Name vor dem Wert */
  c.calc('_kac','datum._kma === 3 ? 2 : datum._kma > 0 ? 1 : 0').agg([['sum','_kac','_ka']]).calc('_kl1',`datum._kma % 2 === 1 ? (datum._ka > 2 ? ${tb('datum._s')}+0.5 : 0)+(length(datum._td1)+length(datum._tq1))*0.57 : 0`).calc('_kl2',`datum._kma > 1 ? (length(datum._td2)+length(datum._tq2))*0.57 : 0`).calc('_kl3',`datum._kma > 1 && datum._ka > 2 ? datum._kl2+${tb(lit(c.t.summe))}+0.5 : datum._kl2`).calc('_kl1','max(datum._kl1, datum._kl3)').agg([['max','_kl1','_klx'],['max','_kl2','_klz']]);
  c.param('ckKommentarZeigen', E(`${(o.kommentare||[]).length > 0} && width > ckF*60 && height > ckF*26`));
  c.calc('_kom',`ckKommentarZeigen ? ckF*${(5+0.48*Math.max(0,...(o.kommentare||[]).flatMap(t=>t.text.split('\n').map(z=>z.length)))).toFixed(1)} : 0`).calc('_kfa','max(datum._klx > 0 ? ckF*(datum._klx+3.4+datum._ka) : 0, datum._kom)').calc('_kfs','max(datum._klz > 0 ? ckF*(datum._klz+4.4) : 0, datum._kom)').calc('_kf','datum._kfa');
  /* Breiten: zuerst fallen die Zusatzsäulen weg, dann die Klammern der Serien, zuletzt die der Summe */
  c.calc('_snl',tb('datum._s')).agg([['max','_snl','_snm']],['_vi']).calc('_nb','min(datum._snm*ckF+ckF*0.8, width*0.26)').calc('_re2','datum._vi > 1 && datum._vi === datum._nv && datum._nv > 2');
  c.calc('_nL',"(datum._vi === 1 ? ckNamen !== 'rechts' : !datum._re2) ? datum._nb : 0").calc('_nR',"(datum._vi === 1 ? ckNamen !== 'links' : datum._re2) ? datum._nb : 0").calc('_ga','datum._vi > 1 ? ckF*2 : 0');
  c.fenster([['row_number',null,'_vr']],{groupby:['_vi'],sort:[{field:'_i'},{field:'_si'}]}).calc('_vf','datum._vr === 1 ? 1 : 0').calc('_fv','datum._vf*(datum._nL+datum._nR+datum._ga)').calc('_nn','datum._vf*datum._n').calc('_f1','datum._vi === 1 ? datum._fv : 0').calc('_n1','datum._vi === 1 ? datum._nn : 0').agg([['sum','_fv','_fa'],['sum','_nn','_na'],['sum','_f1','_f1'],['sum','_n1','_n1']]);
  c.calc('_W','max(1, width-2*ckP)').calc('_zv','(datum._W-datum._fa-datum._kf)/max(1, datum._na) >= ckF*2.4 ? 1 : 0').filter('datum._vi === 1 || datum._zv === 1').calc('_fx','datum._zv ? datum._fa : datum._f1').calc('_nx','max(1, datum._zv ? datum._na : datum._n1)');
  c.calc('_kst',`height <= ckF*12 ? 0 : (datum._W-datum._fx-datum._kfa)/datum._nx >= ckF*1.8 && height-ckO > ckF*(4+datum._ka*1.5) ? 3 : (datum._W-datum._fx-datum._kfs)/datum._nx >= ckF*1.8 ? 2 : 0`).calc('_kf','datum._kst === 3 ? datum._kfa : datum._kst === 2 ? datum._kfs : 0').calc('_ka','datum._kst === 3 ? datum._ka : 1').calc('_sl','min(max(1, datum._W-datum._fx-datum._kf)/datum._nx, max(ckF*9, width*0.14))').calc('_lz','max(0, datum._W-datum._fx-datum._kf-datum._nx*datum._sl)');
  c.calc('_vb','datum._nL+datum._nR+datum._ga+datum._n*datum._sl').calc('_vw','datum._vf*datum._vb').fenster([['sum','_vw','_vc']],{sort:[{field:'_vi'},{field:'_vr'}],frame:[null,0]});
  c.calc('_vl','ckP+datum._vc-datum._vb+datum._ga+(datum._vi > 1 ? datum._kf+datum._lz : 0)').calc('_L','datum._vl+datum._nL').calc('_xr','datum._L+datum._n*datum._sl').calc('_re','datum._xr+(datum._nv === 1 || datum._zv === 0 ? min(datum._nR+ckP*0.4, ckF*2) : 0)').calc('_x','datum._L+(datum._i-0.5)*datum._sl').calc('_bw','min(datum._sl*0.67, max(110, width*0.06))');
  /* Höhen */
  c.calc('_tz',c.hat('d')?'datum._zv === 1 && height > ckF*15 ? ckF*1.5 : 0':'0').calc('_oT','ckO+datum._tz').calc('_Ua','height-ckP-ckF*(1.35+datum._zl*1.25)').calc('_U','datum._Ua-(datum._mn < 0 ? ckF*1.35 : 0)').calc('_u','max(0, datum._U-datum._oT-ckF*1.45)/max(1e-9, datum._mx-datum._mn)').calc('_y0','datum._U+datum._mn*datum._u');
  achseMass(c);
  c.calc('_tw',`!ckAnteil ? datum._tw : !isValid(datum._ant) ? '' : ${c.fmt('datum._ant',"datum._bw > ckF*2.5 ? '.1f' : '.0f'")}`).calc('_wl',zb('datum._tw')).agg([['max','_wl','_wlm']]).agg([['max','_wl','_wls']],['_vi','_si']).calc('_fs',klein('datum._bw-6','datum._wlm')).calc('_sbr',zb('datum._ts')).agg([['max','_sbr','_sbm']]).calc('_ft',klein('datum._sl-6','datum._sbm'));
  /* niedrige Segmente: Zahl schrumpft im selben Rahmen */
  c.calc('_fs','isValid(datum._v) ? min(datum._fs, max(8.5, ckF*0.8, abs(datum._bis-datum._von)*datum._u/1.03)) : datum._fs');
  c.tipp([['Periode','datum._k','text'],['Serie','datum._s','text'],['Szenario',SZ(o),'text'],['Wert','datum._v'],['Summe','datum._sum'],['Anteil','datum._ant','prozent']]);
  const Y=v=>`datum._y0-(${v})*datum._u`, eins='datum._si === datum._s1', mitte=Y('(datum._von+datum._bis)/2'), g={x:'datum._x-datum._bw/2', x2:'datum._x+datum._bw/2', y:Y('datum._von'), y2:Y('datum._bis')}, da='datum._ok && isValid(datum._v) && datum._v !== 0';
  /* Hilfslinien der Klammern liegen hinter den Säulen */
  const kv=[{filter:'datum._kma > 0 && datum._kf > 0 && (datum._kst === 3 || datum._kma > 1)'},{calculate:'datum._kst === 2 ? [2] : datum._kma === 3 ? [1, 2] : [datum._kma]',as:'_ke'},{flatten:['_ke']},{calculate:'datum._ke === 2 ? 1 : 0',as:'_kg'},{calculate:'datum._kg ? 0 : datum._zh ? datum._zn : datum._rn',as:'_kn'},{calculate:'datum._kg ? datum._rt : datum._kn+datum._rs',as:'_ku'},{calculate:'datum._kg ? datum._zt : datum._kn+datum._zs',as:'_kv'},
    {window:[{op:'row_number',as:'_kr'}],sort:[{field:'_kg'},{field:'_kn'}]},{calculate:'datum._xr+datum._nR+ckF*(0.9+datum._kr)',as:'_kxb'},{calculate:'datum._kg ? datum._d2 : datum._d1',as:'_kd'},{calculate:`(datum._ka > 2 ? (datum._kg ? ${lit(c.t.summe)} : datum._s)+' ' : '')+(datum._kg ? datum._td2 : datum._td1)`,as:'_ktd'},{calculate:'datum._kg ? datum._tq2 : datum._tq1',as:'_ktq'}], xb=p=>`datum._L+(datum.${p}-0.5)*datum._sl+datum._bw/2`;
  if(o.klammern){ c.linie({name:'klammerlinie', vor:kv, wenn:'datum._kg || datum._kn === 0 && datum._rh', auswahl:false, x:xb('_ia'), x2:'datum._kxb', y:Y('datum._ku'), farbe:F.linie, dicke:0.8}); c.linie({name:'klammerlinie', vor:kv, wenn:'datum._kg || datum._zh', auswahl:false, x:xb('_ib'), x2:'datum._kxb', y:Y('datum._kv'), farbe:F.linie, dicke:0.8}); }
  /* 100-Prozent-Marke; ragen Stapel darüber hinaus, liegt die Linie hinter den Säulen */
  const h='ckAnteil && datum._vr === 1 && datum._hok > 0', re="(ckNamen === 'rechts' && datum._vi === 1)", hl=w=>c.linie({name:'hundert', auswahl:false, wenn:h+' && '+w, x:'datum._L', x2:'datum._xr', y:Y('1'), farbe:F.linie}); c.agg([['max','_ok','_hok']],['_vi']); hl('(datum._mx > 1 || datum._mn < 0)');
  c.flaeche({name:'segmente', wenn:da+' && datum._sz === 0', ...g, fuell:fuellung, strich:F.grund, dicke:0.8});
  if(c.hat('fc')||c.hat('pl')) c.flaeche({name:'segmente_offen', wenn:da+' && datum._sz > 0', ...g, fuell:fuellung, strich:F.ist, dicke:E('max(1, ckF*0.11)')});
  if(c.hat('fc')) c.schraffur({name:'segmente_fc', wenn:da+' && datum._sz === 1', ...g, farbe:strichfarbe, dicke:E('max(0.9, ckF*0.1)')});
  const passt='datum._ok && isValid(datum._v) && abs(datum._bis-datum._von)*datum._u > datum._fs*1.02 && datum._wls*datum._fs <= datum._bw-3', hs=hv("datum._k+'/'+datum._s"), zwei=`(${hs} && !ckAnteil && abs(datum._v)*datum._u > ckF*3)`;
  if(c.hat('fc')) c.flaeche({name:'wertgrund', wenn:passt+` && datum._sz === 1 && !${hs}`, auswahl:false, tip:false, x:'datum._x-datum._wl*datum._fs*0.52', x2:'datum._x+datum._wl*datum._fs*0.52', y:mitte+'-ckF*0.52', y2:mitte+'+ckF*0.52', fuell:fuellung});
  /* Hervorgehobenes Segment: Wert oder Anteil in der Ellipse */
  c.calc('_ha',`${zwei} ? ${c.fmt(gut('datum._ant'),"'.0f'")}+'%' : datum._tw`);
  c.flaeche({name:'wertgrund', wenn:passt+` && ${zwei}`, auswahl:false, tip:false, x:'datum._x-datum._wl*datum._fs*0.52', x2:'datum._x+datum._wl*datum._fs*0.52', y:mitte+'+ckF*0.28', y2:mitte+'+ckF*1.32', fuell:fuellung});
  ellipse(c,{wenn:passt+` && ${hs}`, x:'datum._x', y:`${mitte}-(${zwei} ? ckF*0.8 : 0)`, w:breite('datum._ha'), h:'ckF*1.6', fuell:'#FFFFFF'});
  c.schrift({name:'werte', wenn:passt, x:'datum._x', y:`${mitte}+(${zwei} ? ckF*0.8 : 0)`, text:'datum._tw', groesse:'datum._fs', farbe:E(`${hs} && !${zwei} ? '#262626' : ${schriftfarbe.e}`)});
  kappung(c,`datum._kap && ${eins}`,'datum._x',`datum._ob >= datum._mx*0.999 ? ${Y('datum._ob')}+ckF*0.7 : ${Y('datum._un')}-ckF*0.7`,'datum._bw',true); c.schrift({name:'keinanteil', wenn:`ckAnteil && !datum._ok && datum._hk > 0 && ${eins} && datum._sl > ckF*1.8`, x:'datum._x', y:Y('0')+'-ckF*0.8', text:lit(c.t.na), aus:'datum._ioff'});
  c.schrift({name:'anteil', wenn:passt+` && ${zwei}`, x:'datum._x', y:`${mitte}-ckF*0.8`, text:'datum._ha', fett:true});
  c.linie({name:'nulllinie', auswahl:false, wenn:'datum._vr === 1', x:'datum._L', x2:'datum._xr', y:'datum._y0', dicke:E('max(1, ckF*0.1)')});
  /* Summen; bei 100 Prozent stattdessen die Marke */
  const hk=hv('datum._k'), eng='datum._sbm*datum._ft+2', sx='clamp(datum._x, max(2, datum._vl-ckP)+datum._sbr*datum._ft*0.5, max(datum._vl+datum._sbr*datum._ft*0.5, width-2-datum._sbr*datum._ft*0.5))', sy=`(datum._sp > 0 || datum._sm === 0 ? ${Y('datum._ob')}-ckF*0.8 : ${Y('datum._un')}+ckF*0.85)`, sw=`!ckAnteil && ${eins} && (${eng} <= datum._sl || datum._i === datum._n || ${hk} && (datum._n-datum._i)*datum._sl > ${eng})`;
  ellipse(c,{wenn:`${sw} && ${hk}`, x:sx, y:sy, w:'datum._sbr*datum._ft+ckF*0.95', h:'ckF*1.6', fuell:'#FFFFFF'});
  c.schrift({name:'summen', wenn:sw, x:sx, y:sy, text:'datum._ts', aus:'datum._ioff', groesse:'datum._ft', fett:true});
  hl('datum._mx <= 1 && datum._mn >= 0'); c.calc('_ht1','datum._mx <= 1 && datum._mn >= 0 || datum._u >= ckF*(datum._sn*1.05+1.3) ? 1 : 0');
  c.punkt({name:'hundert', auswahl:false, tip:false, deck:1, wenn:h+' && datum._vi === 1 && datum._ht1', x:`${re} ? datum._xr+ckF*0.35 : datum._L-ckF*0.35`, y:Y('1'), form:E(`${re} ? 'triangle-left' : 'triangle-right'`), groesse:E('ckF*ckF*0.4')});
  c.schrift({name:'hundert', auswahl:false, wenn:h+' && datum._vi === 1 && datum._ht1', align:E(`${re} ? 'left' : 'right'`), x:`${re} ? datum._xr+ckF*0.8 : datum._L-ckF*0.8`, y:Y('1'), text:lit('100%'), fett:true});
  achseBild(c,o);
  const oben=`(ckAnteil && datum._ht1 ? ${Y('1')}+ckF*1.15 : 0)`;
  seitenNamen(c,'links','datum._nL > 0',mitte,'datum._L-ckF*0.35+min(0, datum._bw/2-datum._sl/2)+max(0, datum._sl/2-datum._bw/2)',oben);
  seitenNamen(c,'rechts','datum._nR > 0',mitte,'datum._xr+ckF*0.3',oben);
  if(c.hat('d')) c.schrift({name:'sichten', auswahl:false, wenn:'datum._vr === 1 && datum._tz > 0', align:E("datum._vi === 1 || datum._nR > 0 ? 'left' : 'right'"), x:'datum._vi === 1 ? datum._L : datum._nR > 0 ? datum._x-datum._bw/2 : datum._x-datum._sl/2+(datum._sl+datum._bw)/2+(datum._n-datum._i)*datum._sl', y:'ckO+ckF*0.6', text:'datum._d', breite:'datum._vi === 1 ? datum._n*datum._sl : datum._nL+datum._nR+datum._n*datum._sl'});
  if(o.klammern){
    c.flaeche({name:'klammern', vor:kv, auswahl:false, tip:false, x:'datum._kxb', x2:'datum._kxb+max(3, ckF*0.32)', y:Y('datum._ku'), y2:Y('datum._kv'), fuell:c.urteil('datum._kd')});
    const kt=kv.concat({calculate:Y('(datum._ku+datum._kv)/2'),as:'_ym'},{joinaggregate:[{op:'count',as:'_c'}]},{window:[{op:'row_number',as:'_j'}],sort:[{field:'_ym'}]},{calculate:'datum._ym-datum._j*ckF*1.5',as:'_pz'},{window:[{op:'max',field:'_pz',as:'_pz'}],sort:[{field:'_j'}],frame:[null,0]},{calculate:'min(datum._pz+datum._j*ckF*1.5, datum._U-(datum._c-datum._j+0.5)*ckF*1.5)',as:'_pz'},{calculate:'datum._xr+datum._nR+ckF*(1.8+datum._ka)',as:'_ktx'},{calculate:`datum._ktx+(datum._ka > 2 ? ${tb('datum._ktd')} : length(datum._ktd)*0.57)*ckF+ckF*0.7`,as:'_kpx'});
    c.schrift({name:'klammerwert', vor:kt, auswahl:false, align:'left', x:'datum._ktx', y:'datum._pz', text:'datum._ktd'});
    ellipse(c,{vor:kt, wenn:hv(lit('Δ%')), x:'datum._kpx+length(datum._ktq)*ckF*0.28', y:'datum._pz', w:breite('datum._ktq'), h:'ckF*1.6'});
    c.schrift({name:'klammerwert', vor:kt, auswahl:false, align:'left', x:'datum._kpx', y:'datum._pz', text:'datum._ktq'}); }
  kommentare(c,o,{zeigt:'ckKommentarZeigen', nur:'true', xs:'datum._x+datum._bw/2+ckF*0.4', ys:mitte+'-ckF*1.1', xk:'datum._x+datum._bw/2+ckF*0.4', yk:sy, x:'ckP+datum._f1+datum._n1*datum._sl+ckF*(1.8+datum._ka)', unten:'datum._Ua+ckF*2.6'});
  c.decke({wenn:'datum._zu > 1 && isValid(datum._v)', ...g}); c.decke({rolle:'k', tip:false, wenn:eins, x:'datum._x-datum._sl/2', x2:'datum._x+datum._sl/2', y:'datum._Ua', y2:'height'});
}

/* --- Zeilen Gruppe × Kategorie × Serie mit Zwischensummen. b.gewicht: Zeilenhöhe nach Summe (Marimekko) --- */
function zeilen(c,o,b){
  text(c,'_k','k'); text(c,'_s','s'); if(c.hat('g')) text(c,'_g','g'); else c.calc('_g',"''"); c.zahl('_v','ac');
  c.param('ckAnteil', b.gewicht?true:!!o.anteil); c.param('ckErsteOben', false);
  c.param('ckSortierung', o.sortierung||'summe');   /* summe | serie (erste Serie) | daten */
  /* Restzeilen stehen kursiv und am Ende ihrer Gruppe. Erkannt werden ganze Wörter am Namensanfang; eigene Wörter mit Semikolon */
  c.param('ckRestWorte', liste(o.restWorte));       /* leer = Rest, Übrige(s), Sonstige(s), Andere(s), Other(s), Remaining */
  c.param('ckRestUnten', o.restUnten!==false); c.param('ckRestEnde', liste(o.restEnde));   /* nur diese Namen ans Ende, leer = alle Restzeilen */
  c.param('ckSumme', o.summe!==false); c.param('ckSummenname', o.summenname||c.t.summe); c.param('ckHervor', liste(o.hervor));
  const wort=l=>`test(regexp('^(' + ${l} + ')([^A-Za-z\\u00c0-\\u024f]|$)', 'i'), datum._k)`, muster=p=>`replace(replace(${p}, regexp('[^A-Za-z0-9\\u00c0-\\u024f; ]', 'g'), '.'), regexp(' *; *', 'g'), '|')`;
  c.calc('_hw','isValid(datum._v) ? 1 : 0').fenster([['row_number',null,'_q']]).agg([['min','_q','_gq']],['_g']).agg([['min','_q','_sq']],['_s']).fenster([['dense_rank',null,'_gi']],{sort:[{field:'_gq'}]}).fenster([['dense_rank',null,'_si']],{sort:[{field:'_sq'}]}).agg([['max','_gi','_ng'],['max','_si','_sn']]);
  c.calc('_s',`datum._sn > ${MAX} && datum._si >= ${MAX} ? ${lit(c.t.rest)} : datum._s`).calc('_si',`min(datum._si, ${MAX})`).calc('_sn',`min(datum._sn, ${MAX})`);
  if(b.gewicht){ c.agg([['sum','_v','_cv']],['_gi','_k','_si']).calc('_nz','datum._cv < 0 ? 1 : 0').agg([['max','_nz','_negn']]); hinweisMass(c,o); }
  b.hoehen(c); c.calc('_m','max(1, floor(datum._H/(ckF*1.22)))');
  /* zu eng für Gruppen und Zeilen: nur die Gruppen */
  c.calc('_fl','datum._ng > 1 && datum._m < 3*datum._ng+2').calc('_k',`datum._fl ? (datum._g !== '' ? datum._g : ${lit(c.t.rest)}) : datum._k`).calc('_gi','datum._fl ? 1 : datum._gi').calc('_ng','datum._fl ? 1 : datum._ng');
  c.calc('_kur',`${wort(`(ckRestWorte !== '' ? ${muster('ckRestWorte')} : 'rest|restliche[rs]?|\\u00fcbrige[rs]?|sonstige[rs]?|andere[rs]?|others?|remaining|remainder')`)} && datum._k !== ''`).calc('_end',`ckRestUnten && datum._kur && (ckRestEnde === '' || ${wort(muster('ckRestEnde'))})`).agg([['min','_q','_kq']],['_gi','_k']);
  c.calc('_v0','datum._si === 1 ? datum._v : 0').agg([['sum','_v','_rt'],['sum','_v0','_r1']],['_gi','_k']).calc('_gr0','datum._kur ? 1 : -abs(datum._rt)').fenster([['dense_rank',null,'_gr']],{groupby:['_gi'],sort:[{field:'_gr0'},{field:'_kq'}]}).agg([['max','_gr','_gn']],['_gi']);
  c.calc('_su',"datum._ng > 1 && datum._g !== '' ? 1 : 0").fenster([['row_number',null,'_gz']],{groupby:['_gi'],sort:[{field:'_q'}]}).calc('_z1','datum._gz === 1 ? datum._su : 0').calc('_z2','datum._gz === 1 ? datum._gn : 0').agg([['sum','_z1','_ns'],['sum','_z2','_zn'],['sum','_v','_ges'],['sum','_v0','_ges1']]);
  if(b.gewicht){ /* Höhe nach der Summe der gezeichneten Werte (_rp). Zu dünne Zeilen werden zu Übrige */
    c.fenster([['row_number',null,'_cz']],{groupby:['_gi','_k','_si'],sort:[{field:'_q'}]}).fenster([['row_number',null,'_rz']],{groupby:['_gi','_k'],sort:[{field:'_q'}]}).calc('_cp','datum._cz === 1 ? max(0, datum._cv) : 0').agg([['sum','_cp','_rp']],['_gi','_k']).agg([['sum','_cp','_gp']]);
    c.calc('_hm','max(9.4, ckF*0.8)').calc('_H1','max(1, datum._H-(datum._negn > 0 ? ckF*1.3 : 0))').calc('_dn','datum._rp/max(1e-9, datum._gp)*datum._H1/datum._hm').calc('_d1','datum._dn < 1').calc('_dz','datum._d1 && datum._rz === 1 ? 1 : 0').calc('_dz7','datum._rp <= 0 ? 1 : 0').agg([['sum','_dz','_z8'],['max','_dz7','_z7']]).calc('_d2','datum._z8 > 1 ? datum._d1 : datum._z8 === 1 && !datum._z7 && datum._dn < 1.7').calc('_dy','datum._d2 && datum._rz === 1 ? 1 : 0').agg([['sum','_dy','_zc']]).calc('_weg','datum._d2 && datum._zc > 1');
    /* Wäre Übrige größer als die Hälfte, bleiben die größten Zeilen stehen, soweit lesbar. Übrige steht dann gekappt darunter */
    c.calc('_wp','datum._weg && datum._rz === 1 ? datum._rp : 0').agg([['sum','_wp','_wps']]).calc('_kap0','datum._wps > datum._gp/2 && datum._H1 > datum._hm+ckF*1.7').calc('_rm','-datum._rp').calc('_r1p','datum._rz === 1 ? datum._rp : 0').calc('_r1n','datum._rz === 1 ? 1 : 0').fenster([['sum','_r1p','_rc'],['sum','_r1n','_rr']],{sort:[{field:'_rm'},{field:'_kq'},{field:'_rz'}],frame:[null,0]});
    c.calc('_fi','datum._rz === 1 && datum._rp > 0 && datum._rp/max(1e-9, datum._rc)*(datum._H1-ckF*1.7) >= datum._hm ? datum._rr : 0').calc('_rr','datum._rz === 1 ? datum._rr : 0').agg([['max','_fi','_fi'],['max','_rr','_rn']]).agg([['max','_rr','_rr']],['_gi','_k']).calc('_kap0','datum._kap0 && datum._fi > datum._rn-datum._zc').calc('_fi','min(datum._fi, datum._rn-2)').calc('_weg','datum._kap0 ? datum._rr > datum._fi : datum._weg').calc('_zc','datum._kap0 ? datum._rn-datum._fi : datum._zc'); }
  else c.calc('_mz','datum._m-datum._ns-(ckSumme ? 1 : 0)-ceil((datum._ng-1)*0.5)').calc('_gm','datum._zn <= datum._mz ? datum._gn : max(1, floor(datum._mz*datum._gn/max(1, datum._zn)))').calc('_weg','datum._gn > datum._gm && datum._gr > datum._gm-1').calc('_zc','datum._gn-datum._gm+1');
  c.calc('_k',`datum._weg ? ${lit(c.t.rest)}+' ('+datum._zc+')' : datum._k`).calc('_kur','datum._kur || datum._weg').calc('_o0','datum._weg ? 2 : datum._end ? 1 : 0').calc('_kq','datum._weg ? 0 : datum._kq').calc('_o1',"datum._weg || ckSortierung === 'daten' ? 0 : ckSortierung === 'serie' ? -(ckAnteil ? datum._r1/max(1e-9, abs(datum._rt)) : datum._r1) : -datum._rt");
  c.calc('_em','datum._su ? (ckSumme ? [1,2,3] : [1,2]) : (ckSumme ? [1,3] : [1])').roh({flatten:['_em'],as:['_e']}).calc('_gi','datum._e === 3 ? datum._ng+1 : datum._gi').calc('_k','datum._e === 3 ? ckSummenname : datum._e === 2 ? datum._g : datum._k').calc('_kur','datum._kur && datum._e === 1');
  ['_o0','_o1','_kq'].forEach(f=>c.calc(f,`datum._e > 1 ? 0 : datum.${f}`)); c.fenster([['dense_rank',null,'_z']],{sort:['_gi','_e','_o0','_o1','_kq'].map(field=>({field}))});
  if(b.gewicht) c.agg([['max','_nz','_nq']],['_z']); c.agg([['sum','_v','_v'],['sum','_hw','_hw'],['count',null,'_zu'],['min','_off','_off']],['_z','_si']).fenster([['row_number',null,'_dup']],{groupby:['_z','_si']}).filter('datum._dup === 1').calc('_v','datum._hw > 0 ? datum._v : null').agg([['max','_z','_n']]).agg([['min','_off','_ioff'],['min','_si','_s1']],['_z']).calc('_off','datum._e > 1 ? 0 : datum._off').calc('_ioff','datum._e > 1 ? 0 : datum._ioff');
  stapeln(c,['_z'],b.gewicht?{nurPositiv:true, breit:true}:{}); c.fenster([['row_number',null,'_erste']],{sort:[{field:'_z'},{field:'_si'}]}).calc('_sz','0').calc('_eb','datum._e === 1 || ckAnteil').calc('_ez','datum._e === 1 && !datum._weg');
  /* Skala und Einheit aus den Einzelzeilen. Übrige ragt meist hinaus und wird dann gekappt */
  c.calc('_o1b','datum._eb ? datum._ob : 0').calc('_u1b','datum._eb ? datum._un : 0').calc('_o2b','datum._ez ? datum._ob : 0').calc('_u2b','datum._ez ? datum._un : 0').calc('_a1','datum._e === 1 ? max(datum._sp, -datum._sm) : 0').calc('_a2','datum._ez ? datum._a1 : 0').agg([['max','_o1b','_mx'],['min','_u1b','_mn'],['max','_o2b','_mx2'],['min','_u2b','_mn2'],['max','_br','_brch'],['max','_a1','_amax'],['max','_a2','_am2']]);
  c.calc('_lim','max(datum._mx2, -datum._mn2)').calc('_mx',`ckAnteil ? clamp(datum._mx, 1, ${LMAX}) : datum._lim > 0 ? min(datum._mx, datum._lim) : datum._mx`).calc('_mn',`ckAnteil ? max(datum._mn, ${LMIN}) : datum._lim > 0 ? max(datum._mn, -datum._lim) : datum._mn`).calc('_amax','datum._am2 > 0 ? datum._am2 : datum._amax'); kappen(c); formate(c,b.gewicht); c.calc('_tw',c.fW('datum._v'));
  c.calc('_kl',tb('datum._k')+'*(datum._e > 1 ? 1.08 : 1)').agg([['max','_kl','_klm']]);
  c.tipp([['Zeile','datum._k','text'],['Serie','datum._s','text'],['AC','datum._v'],['Summe','datum._sum'],['Anteil','datum._ant','prozent']]);
}
const kursiv=l=>{ l.mark.fontStyle={expr:"datum._kur ? 'italic' : 'normal'"}; return l; }, fett=E("datum._e > 1 ? 'bold' : 'normal'");
/* Seriennamen über der ersten Zeile, wenn sie dort hinpassen, sonst Legende mit Farbfeldern */
function kopfNamen(c,X,y,sortiert){
  const n=`datum._s+(${sortiert||'false'} && datum._si === 1 ? ' (↓)' : '')`, vor=[{filter:'datum._z === 1 && datum._hw > 0'},{calculate:n,as:'_sx'},{calculate:`${tb('datum._sx')}*ckF+ckF*0.7`,as:'_sb'},{calculate:X('(datum._von+datum._bis)/2')+'-datum._sb/2',as:'_sa'},{window:[{op:'sum',field:'_sb',as:'_sk'}],sort:[{field:'_si'}],frame:[null,0]},{joinaggregate:[{op:'count',as:'_c'},{op:'sum',field:'_sb',as:'_sg'}]},
    {calculate:'datum._sa-(datum._sk-datum._sb)',as:'_p0'},{window:[{op:'max',field:'_p0',as:'_p1'}],sort:[{field:'_si'}],frame:[null,0]},{calculate:'min(datum._p1+datum._sk-datum._sb, datum._XR-datum._sg+datum._sk-datum._sb)',as:'_p2'},{calculate:'abs(datum._p2-datum._sa)',as:'_ab'},{joinaggregate:[{op:'max',field:'_ab',as:'_am'}]}];
  c.schrift({name:'serien', vor, wenn:'datum._c === datum._sn && datum._am <= ckF*1.6 && datum._XR-datum._X0 >= datum._sg-1', auswahl:false, x:'datum._p2+datum._sb/2', y, text:'datum._sx'});
  /* Legende: alle Serien, eine Zeile je Serie genügt */
  const leg=[{joinaggregate:[{op:'min',field:'_erste',as:'_me'}],groupby:['_si']},{calculate:X('(datum._von+datum._bis)/2'),as:'_sc'},{calculate:'datum._z === 1 && datum._hw > 0 ? 1 : 0',as:'_z9'},{joinaggregate:[{op:'sum',field:'_z9',as:'_c'}]},
    /* gleiche Prüfung wie oben, damit genau eine der beiden Fassungen erscheint */
    {calculate:`datum._z9 ? ${tb(`(${n})`)}*ckF+ckF*0.7 : 0`,as:'_sb2'},{window:[{op:'sum',field:'_sb2',as:'_sk'}],sort:[{field:'_z9',order:'descending'},{field:'_si'}],frame:[null,0]},{joinaggregate:[{op:'sum',field:'_sb2',as:'_sg'}]},{calculate:'datum._z9 ? datum._sc-datum._sb2/2 : null',as:'_sa'},{calculate:'datum._z9 ? datum._sa-(datum._sk-datum._sb2) : null',as:'_p0'},{window:[{op:'max',field:'_p0',as:'_p1'}],sort:[{field:'_z9',order:'descending'},{field:'_si'}],frame:[null,0]},{calculate:'datum._z9 ? abs(min(datum._p1+datum._sk-datum._sb2, datum._XR-datum._sg+datum._sk-datum._sb2)-datum._sa) : 0',as:'_ab'},{joinaggregate:[{op:'max',field:'_ab',as:'_am'}]},
    {filter:'datum._erste === datum._me && !(datum._c === datum._sn && datum._am <= ckF*1.6 && datum._XR-datum._X0 >= datum._sg-1)'},{calculate:`${tb('datum._s')}+2.1`,as:'_ll'},{window:[{op:'sum',field:'_ll',as:'_lk'}],sort:[{field:'_si'}],frame:[null,0]},{joinaggregate:[{op:'sum',field:'_ll',as:'_lg'}]},{calculate:'clamp(datum._XR-datum._lg*ckF, ckP, datum._X0)',as:'_l0'},{calculate:'min(1, max(0, datum._XR-datum._l0)/(datum._lg*ckF))*ckF',as:'_ls'},{calculate:'datum._l0+(datum._lk-datum._ll)*datum._ls',as:'_lx'}];
  c.flaeche({name:'legende', vor:leg, auswahl:false, tip:false, x:'datum._lx', x2:'datum._lx+datum._ls*0.9', y:`${y}-ckF*0.4`, y2:`${y}+ckF*0.35`, fuell:E(ton)});
  c.schrift({name:'legende', vor:leg, auswahl:false, align:'left', x:'datum._lx+datum._ls*1.2', y, text:'datum._s', farbe:c.farben.leise, breite:'datum._ls*(datum._ll-1.3)'});
}
const hundertUnten=(c,wenn,y,x)=>{ c.punkt({name:'hundert', auswahl:false, tip:false, deck:1, wenn, x, y:y+'+ckF*0.4', form:'triangle-up', groesse:E('ckF*ckF*0.4')}); c.schrift({name:'hundert', auswahl:false, wenn, x:`min(${x}, width-ckP-ckF*1.2)`, y:y+'+ckF*1.25', text:lit('100%'), fett:true}); };

/* --- Gestapelte Balken mit Gruppen; als Anteil mit Balken der Gesamtwerte daneben --- */
function balken(c,o){
  const F=c.farben, PFEIL='M-0.32,-1H0.32V0.1H0.8L0,1L-0.8,0.1H-0.32Z'; c.param('ckSummenbalken', o.summenbalken!==false); c.param('ckKopfSumme', o.kopfSumme||c.t.summe); c.param('ckKopfEinheit', o.kopfEinheit||'');
  zeilen(c,o,{hoehen:c=>c.calc('_k1',`ckAnteil && ckKopfEinheit !== '' && height > ckF*20 ? ckF*1.3 : 0`).calc('_fu','ckAnteil && height > ckF*14 ? ckF*1.7 : 0').calc('_oT','ckO+datum._k1+ckF*1.5').calc('_H','max(1, height-ckP-datum._oT-datum._fu)')});
  c.param('ckPfeil', liste(o.pfeil));                /* Pfeil am Balkenende: „Zeile“ oder „Zeile/Serie“ */
  c.param('ckReferenzlinie', o.referenzlinie||0);    /* Prozentwert, nur bei Anteilen */
  c.param('ckErsteZeilen', o.ersteZeilen||0);        /* fasst die ersten n Zeilen zusammen: Anteil an der ersten Serie */
  c.calc('_zus','(min(datum._gi, datum._ng)-1)*0.5+(datum._e === 3 && (ckAnteil || datum._ng > 1) ? 0.25 : 0)').agg([['max','_zus','_zm']]);
  c.calc('_ml','ckErsteZeilen > 0 && width > ckF*40 ? ckF*4 : 0').calc('_X0','ckP+datum._ml+min(datum._klm*ckF+ckF*0.7, width*0.34)');
  /* Anteil an der Gesamtsumme: hinter Zwischensummen und hervorgehobenen Zeilen */
  c.calc('_pz',`datum._ges > 0 && isValid(datum._sum) ? ${c.fmt("datum._sum/datum._ges*100","'.0f'")}+'%' : ''`).calc('_pw',`datum._e > 1 && datum._ng > 1 || datum._e === 1 && (${hv('datum._k')} || ${hv("datum._k+' %'")}) ? 1 : 0`).calc('_pd','datum._e === 1 ? datum._pw : 0').agg([['max','_pd','_pda']]);
  c.calc('_tb1','datum._e === 1 ? datum._sl2 : 0').agg([['max','_tb1','_tbm']]).calc('_tb','datum._tbm*ckF*0.6+ckF*0.7').calc('_pb','datum._pda ? ckF*3.6 : 0').calc('_W','max(1, width-ckP-datum._X0)').calc('_pan','ckAnteil && ckSummenbalken && datum._W > ckF*32');
  c.calc('_s0','datum._e === 1 ? datum._sum : 0').calc('_s9','datum._ez ? datum._sum : 0').agg([['max','_s0','_px'],['min','_s0','_pn'],['max','_s9','_px2'],['min','_s9','_pn2']]).calc('_li2','max(datum._px2, -datum._pn2)').calc('_px','datum._li2 > 0 ? min(datum._px, datum._li2) : datum._px').calc('_pn','datum._li2 > 0 ? max(datum._pn, -datum._li2) : datum._pn').calc('_sg','clamp(datum._sum, datum._pn, datum._px)').calc('_tb3','max(datum._tb, datum._tsm*ckF*0.62+ckF*0.7)');
  c.calc('_Wp','datum._pan ? datum._W*0.16+datum._tb3+(datum._pn < 0 ? datum._tb : 0) : 0').calc('_Wm','max(1, datum._W-(datum._pan ? datum._Wp+ckF*2 : ckAnteil ? datum._tb3 : datum._tb)-datum._pb-(datum._mn < 0 && !ckAnteil ? datum._tb : 0))').calc('_u','datum._Wm/max(1e-9, datum._mx-datum._mn)').calc('_x0','datum._X0-datum._mn*datum._u+(datum._mn < 0 && !ckAnteil ? datum._tb : 0)').calc('_XR','ckAnteil ? datum._x0+datum._mx*datum._u : width-ckP').calc('_Xp','datum._X0+datum._Wm+ckF*2+(datum._pn < 0 ? datum._tb : 0)').calc('_up','max(0, datum._Wp-datum._tb3-(datum._pn < 0 ? datum._tb : 0))/max(1e-9, datum._px-datum._pn)').calc('_xp0','datum._Xp-datum._pn*datum._up');
  const X=v=>`datum._x0+(${v})*datum._u`, xref=X('ckReferenzlinie/100');
  /* Bezugslinie: steht ihre Marke auf einem Seriennamen, bekommt sie eine eigene Zeile unter den Namen (_rk) */
  c.calc('_kol',`ckAnteil && ckReferenzlinie > 0 && datum._z === 1 && (datum._Wm < ckF*28 || abs(${xref}-(${X('(datum._von+datum._bis)/2')})) < ${tb('datum._s')}*ckF/2+ckF*1.4) ? 1 : 0`).agg([['max','_kol','_kol']]).calc('_rk','datum._kol && height > ckF*14 ? ckF*1.25 : 0').calc('_oT','datum._oT+datum._rk').calc('_H','max(1, datum._H-datum._rk)');
  c.calc('_rh','min(datum._H/(datum._n+datum._zm), ckF*3.6)').calc('_y','datum._oT+(datum._z-0.5+datum._zus)*datum._rh').calc('_bh','datum._rh*(datum._rh < ckF*1.5 ? 0.84 : 0.72)').calc('_kz','datum._rh >= ckF*1.05 || (datum._n-datum._z) % max(1, ceil(ckF*1.1/max(1e-9, datum._rh))) === 0');
  const kopfY='datum._oT-datum._rk-ckF*0.7', unten='datum._oT+(datum._n+datum._zm)*datum._rh', h='ckAnteil && datum._erste === 1 && datum._ges > 0', drueber='(datum._mx > 1 || datum._mn < 0)', hl=w=>c.linie({name:'hundert', auswahl:false, wenn:h+' && '+w, x:X('1'), y:'datum._oT', y2:unten, dicke:E('max(1, ckF*0.1)')});
  hl(drueber);   /* ragen Balken über 100 Prozent hinaus, liegt die Linie dahinter */
  const eins='datum._si === datum._s1', bar='(datum._e === 1 || ckAnteil)', g={x:X('datum._von'), x2:X('datum._bis'), y:'datum._y-datum._bh/2', y2:'datum._y+datum._bh/2'}, mitte=X('(datum._von+datum._bis)/2');
  c.flaeche({name:'segmente', wenn:`${bar} && datum._ok && isValid(datum._v) && datum._v !== 0`, ...g, fuell:E(ton), strich:F.grund, dicke:0.8});
  c.calc('_txt',`ckAnteil ? (isValid(datum._ant) ? ${c.fmt('datum._ant',"datum._Wm > ckF*28 ? '.1f' : '.0f'")} : '') : datum._tw`);
  const passt=`${bar} && datum._ok && isValid(datum._v) && datum._bh > ckF*0.95 && length(datum._txt)*ckF*(datum._e > 1 ? 0.61 : 0.57)+2+(datum._kap ? ckF*2.2 : 0) < abs(datum._bis-datum._von)*datum._u`, hs=hv("datum._k+'/'+datum._s");
  kappung(c,`datum._kap && ${bar} && ${eins}`,`datum._ob >= datum._mx*0.999 ? ${X('datum._ob')}-ckF*0.7 : ${X('datum._un')}+ckF*0.7`,'datum._y','datum._bh'); c.schrift({name:'keinanteil', wenn:`ckAnteil && !datum._ok && datum._hk > 0 && datum._kz && ${eins}`, align:'left', x:X('0')+'+ckF*0.4', y:'datum._y', text:lit(c.t.na), aus:'datum._ioff', fett});
  /* Nach der ersten Serie sortiert: Linie bis zur letzten Zeile vor der ersten, die darunter liegt. Sonst Marke über die volle Höhe */
  if(o.referenzlinie){ const v=[{filter:'ckAnteil && ckReferenzlinie > 0 && datum._e === 1'},{calculate:`${passt} && abs(${mitte}-(${xref})) < length(datum._txt)*ckF*0.29+3 ? 1 : 0`,as:'_im'},{joinaggregate:[{op:'max',field:'_im',as:'_im'}],groupby:['_z']},{filter:'datum._si === datum._s1'},{calculate:"ckSortierung !== 'serie' || datum._si === 1 && datum._ant > ckReferenzlinie ? 0 : 1",as:'_dr'},{window:[{op:'max',field:'_dr',as:'_dr'}],sort:[{field:'_z'}],frame:[null,0]},{filter:'!datum._dr'}],
      b={vor:v, auswahl:false, name:'bezugslinie', farbe:BLAU}, l={...b, x:xref, dicke:E("ckSortierung === 'serie' ? max(1.2, ckF*0.13) : 1")}, yo="datum._y-datum._rh/2-(datum._z === 1 ? ckF*0.4 : 0)", t={...b, text:"ckReferenzlinie+'%'"};
    for(const m of [undefined,[4,3]]) for(const [w,y,y2] of [['!datum._im',yo,'datum._y+datum._rh/2'],['datum._im && datum._rh > ckF*1.2',yo,'datum._y-ckF*0.55'],['datum._im && datum._rh > ckF*1.2','datum._y+ckF*0.55','datum._y+datum._rh/2']]) c.linie({...l, wenn:`ckSortierung ${m?'!==':'==='} 'serie' && ${w}`, y, y2, muster:m});   /* Zahlen bleiben ausgespart */
    c.punkt({...b, wenn:'datum._z === 1', tip:false, deck:1, x:xref, y:'datum._oT-ckF*0.6', form:'triangle-down', groesse:E('ckF*ckF*0.5'), fuell:BLAU, strich:BLAU}); c.schrift({...t, wenn:'datum._z === 1 && datum._rk === 0', x:xref, y:'datum._oT-ckF*1.6'}); c.schrift({...t, wenn:'datum._z === 1 && datum._rk > 0', align:'left', x:xref+'+ckF*0.7', y:'datum._oT-ckF*0.65'}); }
  ellipse(c,{wenn:`${passt} && ${hs}`, x:mitte, y:'datum._y', w:breite('datum._txt'), h:'ckF*1.4', fuell:'#FFFFFF'});
  kursiv(c.schrift({name:'werte', wenn:passt, x:mitte, y:'datum._y', text:'datum._txt', fett, farbe:E(`${hs} ? '#262626' : ${schriftfarbe.e}`)}));
  /* Gesamtwerte: neben dem Balken, als eigener Balken oder in der Summenzeile */
  c.calc('_cw','datum._tsm*ckF*0.62+ckF*2').calc('_cz','(datum._sn+1)*datum._cw+ckF*3.4 < datum._W');
  const links='(datum._sum < 0 && datum._sp === 0)', xs=`datum._pan ? (datum._e > 1 ? datum._xp0+ckF*0.4 : datum._xp0+datum._sg*datum._up+(datum._sum < 0 ? -1 : 1)*ckF*0.4) : ckAnteil ? datum._XR+ckF*0.4 : datum._e > 1 ? datum._X0+(datum._cz ? datum._sn*datum._cw : 0)+ckF*0.4 : ${links} ? ${X('datum._un')}-ckF*0.4 : ${X('datum._ob')}+ckF*0.4`;
  c.calc('_tx',xs).calc('_ta',`datum._e === 1 && (datum._pan ? datum._sum < 0 : !ckAnteil && ${links}) ? -1 : 1`).calc('_twb','datum._sl2*ckF*(datum._e > 1 ? 0.6 : 0.57)');
  c.flaeche({name:'gesamtbalken', wenn:`datum._pan && datum._e === 1 && ${eins} && isValid(datum._sum)`, aus:'datum._ioff', x:'datum._xp0', x2:'datum._xp0+datum._sg*datum._up', y:g.y, y2:g.y2, fuell:F.ist}); kappung(c,`datum._pan && datum._e === 1 && ${eins} && isValid(datum._sum) && abs(datum._sum-datum._sg) > abs(datum._sg)*1e-3`,'datum._xp0+datum._sg*datum._up-(datum._sum < 0 ? -1 : 1)*ckF*0.7','datum._y','datum._bh');
  c.linie({name:'gesamtachse', auswahl:false, wenn:'datum._pan && datum._erste === 1', x:'datum._xp0', y:'datum._oT', y2:'datum._oT+(datum._n+datum._zm)*datum._rh'});
  c.flaeche({name:'farbfelder', wenn:'datum._e > 1 && !ckAnteil && datum._cz && datum._hw > 0', auswahl:false, x:'datum._X0+(datum._si-1)*datum._cw+ckF*0.4', x2:'datum._X0+(datum._si-1)*datum._cw+ckF*1.05', y:'datum._y-ckF*0.33', y2:'datum._y+ckF*0.33', fuell:E(ton)});
  c.schrift({name:'summenwerte', wenn:'datum._e > 1 && !ckAnteil && datum._cz && datum._hw > 0 && datum._kz', align:'left', x:'datum._X0+(datum._si-1)*datum._cw+ckF*1.35', y:'datum._y', text:'datum._tw', fett:true});
  const sw=`${eins} && datum._kz && isValid(datum._sum)`, px='datum._tx+datum._twb+ckF*0.7+length(datum._pz)*ckF*0.28';
  ellipse(c,{wenn:`${sw} && ${hv('datum._k')} && !(datum._e > 1 && datum._ng > 1)`, x:'datum._tx+datum._ta*datum._twb/2', y:'datum._y', w:'datum._twb+ckF*0.9', h:'ckF*1.4'});
  kursiv(c.schrift({name:'summen', wenn:sw, align:E("datum._ta < 0 ? 'right' : 'left'"), x:'datum._tx', y:'datum._y', text:'datum._ts', aus:'datum._ioff', fett}));
  const pw=`${sw} && datum._pw === 1 && datum._ta > 0 && !(datum._pan && datum._e > 1) && ${px}+ckF*1.6 < width`;
  ellipse(c,{wenn:`${pw} && (${hv('datum._k')} || ${hv("datum._k+' %'")})`, x:px+'+ckF*0.2', y:'datum._y', w:breite('datum._pz'), h:'ckF*1.4'});
  c.schrift({name:'gesamtanteil', wenn:pw, x:px+'+ckF*0.2', y:'datum._y', text:'datum._pz', aus:'datum._ioff'});
  kursiv(c.schrift({name:'zeilen', wenn:`${eins} && datum._kz`, align:'right', x:'datum._X0-ckF*0.4', y:'datum._y', text:'datum._k', aus:'datum._ioff', fett, breite:'datum._X0-ckP-datum._ml-ckF*0.4'}));
  c.linie({name:'summenstrich', auswahl:false, wenn:`${eins} && datum._e > 1 && datum._z > 1`, x:'ckP+datum._ml', x2:'ckAnteil ? (datum._pan ? datum._xp0+datum._up*datum._px*0.6 : datum._XR) : min(width-ckP, datum._tx+datum._twb+ckF*0.4)', y:'datum._y-datum._rh*(datum._e === 3 && (ckAnteil || datum._ng > 1) ? 0.62 : 0.5)', dicke:E('max(1, ckF*0.08)')});
  c.linie({name:'nulllinie', auswahl:false, wenn:'datum._erste === 1 && (ckAnteil || datum._mn >= 0)', x:'datum._x0', y:'datum._oT', y2:unten, dicke:E('max(1, ckF*0.1)')});
  c.linie({name:'nulllinie', auswahl:false, wenn:eins+' && datum._e === 1 && !ckAnteil && datum._mn < 0', x:'datum._x0', y:'datum._y-datum._rh/2', y2:'datum._y+datum._rh/2', dicke:E('max(1, ckF*0.1)')});   /* in Summenzeilen stünden dort Zahlen */
  /* Kopf und 100-Prozent-Marke */
  kopfNamen(c,X,kopfY,"ckSortierung === 'serie'");
  c.schrift({name:'kopf', auswahl:false, wenn:'datum._pan && datum._erste === 1', align:'left', x:`min(datum._xp0, max(datum._X0+datum._Wm+ckF, width-ckP-ckF*${tb("(ckKopfSumme+(ckSortierung === 'summe' ? ' (↓)' : ''))")}))`, y:kopfY, text:"ckKopfSumme+(ckSortierung === 'summe' ? ' (↓)' : '')", breite:'width-ckP*0.5-datum._xp0+max(0, datum._xp0-datum._X0-datum._Wm-ckF)'});
  c.schrift({name:'kopf', auswahl:false, wenn:'datum._k1 > 0 && datum._erste === 1', align:'left', x:'datum._x0', y:'ckO+ckF*0.6', text:lit('in %'), fett:true}); c.schrift({name:'kopf', auswahl:false, wenn:'datum._k1 > 0 && datum._pan && datum._erste === 1', align:'left', x:'datum._xp0', y:'ckO+ckF*0.6', text:'ckKopfEinheit', fett:true, breite:'width-ckP-datum._xp0'});
  hl('!'+drueber); hundertUnten(c,h+' && datum._fu > 0',unten,X('1'));
  if(o.ersteZeilen){ const v=[{filter:'datum._e === 1 && datum._si === 1 && ckErsteZeilen > 0 && datum._ml > 0 && datum._z <= ckErsteZeilen'},{joinaggregate:[{op:'sum',field:'_v',as:'_es'},{op:'max',field:'_z',as:'_ez'},{op:'mean',field:'_y',as:'_ey'}]},{calculate:X('datum._bis'),as:'_ex'}], l={auswahl:false, farbe:BLAU, dicke:E('max(1.2, ckF*0.12)')};
    c.zug({name:'erste_zeilen', vor:v, x:'datum._ex', y:'datum._y', ordnung:'_z', ...l}); c.linie({name:'erste_zeilen', vor:v, wenn:'datum._z === datum._ez', x:'ckP', x2:'datum._ex', y:'datum._y+datum._rh/2', ...l}); c.linie({name:'erste_zeilen', vor:v, wenn:'datum._z === datum._ez', x:'datum._ex', y:'datum._y', y2:'datum._y+datum._rh/2', ...l});
    const t={vor:v.concat({calculate:`datum._ges1 !== 0 ? ${c.fmt('datum._es/datum._ges1*100',"'.0f'")}+'%' : ''`,as:'_et'}), wenn:'datum._z === datum._ez', x:'ckP+ckF*1.7', y:'datum._ey'}; ellipse(c,{...t, w:breite('datum._et'), h:'ckF*1.5'}); c.schrift({name:'erste_zeilen', ...t, auswahl:false, text:'datum._et'}); }
  if(o.pfeil){ c.fenster([['lag','_zus','_zul']],{groupby:['_si'],sort:[{field:'_z'}]}).calc('_ph','datum._z === 1 ? ckF*1.6 : min(ckF*1.6, datum._rh*(1+datum._zus-(isValid(datum._zul) ? datum._zul : datum._zus))-datum._bh/2-ckF*0.55)');   /* Platz über der Zeile */
    const p=(n)=>`indexof(';'+ckPfeil+';', ';'+${n}+';') >= 0`; c.punkt({name:'pfeil', auswahl:false, tip:false, deck:1, wenn:`datum._e === 1 && datum._ph >= ckF && (${eins} && ${p('datum._k')} || ${p("datum._k+'/'+datum._s")})`, x:`${p("datum._k+'/'+datum._s")} ? ${X('datum._bis')} : ${X('datum._ob')}`, y:'datum._y-datum._bh/2-datum._ph/2', form:PFEIL, groesse:E('pow(max(1, datum._ph), 2)'), fuell:BLAU, strich:BLAU, dicke:0}); }
  c.param('ckKommentarZeigen', E(`${(o.kommentare||[]).length > 0} && width > ckF*50 && height > ckF*26`));
  kommentare(c,o,{zeigt:'ckKommentarZeigen', nur:'datum._e === 1', xs:mitte+'+length(datum._txt)*ckF*0.28+ckF*1', ys:'datum._y', xk:'datum._tx+datum._twb+ckF*1', yk:'datum._y', x:`width-ckP-ckF*${(2.2+0.55*Math.max(0,...(o.kommentare||[]).flatMap(t=>t.text.split('\n').map(z=>z.length)))).toFixed(1)}`, unten:unten});
  klickZeilen(c,g,'datum._y-datum._rh/2','datum._y+datum._rh/2',['datum._pan','datum._xp0']);
}
function klickZeilen(c,g,y,y2,oben){ const kopf={x:'0', x2:'datum._X0-1', y, y2}; c.decke({wenn:'(datum._e === 3 || datum._e === 1 && datum._zu > 1) && isValid(datum._v)', ...g}); c.decke({wenn:'datum._si === datum._s1 && datum._e === 1 && !datum._weg && !datum._fl', rolle:'k', tip:false, ...kopf}); if(c.hat('g')) c.decke({wenn:'datum._si === datum._s1 && (datum._e === 2 || datum._e === 1 && datum._fl && !datum._weg)', rolle:'g', tip:false, ...kopf, x2:'width'});
  c.decke({wenn:'datum._si === datum._s1 && (datum._e === 3 || datum._e === 1 && datum._weg'+(c.hat('g')?')':' || datum._e === 2)'), tip:false, ...kopf, x2:'width'});   /* Summe und Übrige heben die Auswahl auf */
  c.decke({wenn:'datum._erste === 1 && '+oben[0], tip:false, x:oben[1], x2:'width', y:'ckO', y2:'datum._oT'}); }

/* --- Marimekko waagrecht: Zeilenhöhe = Summe der Zeile, Breite = Anteil der Serie --- */
function marimekko(c,o){
  const F=c.farben; c.param('ckKopfSumme', o.kopfSumme||c.t.summe); c.param('ckKopfAnteil', o.sprache==='en'?'Share':'Anteil'); c.param('ckWerte', o.werte||'werte');   /* werte | anteile */
  zeilen(c,o,{gewicht:true, hoehen:c=>c.calc('_fu','height > ckF*16 ? ckF*1.7 : 0').calc('_oT','ckO+datum._hz+ckF*1.5').calc('_sh','ckSumme ? ckF*2.1 : 0').calc('_H','max(1, height-ckP-datum._oT-datum._fu-datum._sh)')});
  /* Zeilenhöhe = Summe der gezeichneten Werte, damit jede Fläche ihrem Wert entspricht. Feste Höhe (_fh) für Zeilen ohne
     positive Werte und für Übrige, wenn sie gekappt ist oder sonst unlesbar wäre */
  c.calc('_h0','datum._e === 1 && datum._si === datum._s1 ? datum._sp : 0').agg([['sum','_h0','_gz1']]).calc('_kap','datum._kap0 && datum._weg && datum._e === 1').calc('_fh','datum._e !== 1 ? 0 : datum._kap ? ckF*1.7 : datum._sp <= 0 || datum._weg && datum._sp/max(1e-9, datum._gz1)*datum._H1 < datum._hm ? ckF*1.3 : 0').calc('_f0','datum._si === datum._s1 ? datum._fh : 0').calc('_h0','datum._fh > 0 ? 0 : datum._h0').agg([['sum','_f0','_fhs'],['sum','_h0','_gz1']]).calc('_uh','max(0, datum._H-datum._fhs)/max(1e-9, datum._gz1)').calc('_h1','datum._f0+datum._h0*datum._uh');
  c.fenster([['sum','_h1','_hc']],{sort:[{field:'_z'},{field:'_si'}],frame:[null,0]}).agg([['max','_hc','_hb'],['max','_h1','_rh']],['_z']).calc('_ya','datum._e === 3 ? datum._oT+datum._H+ckF*0.6 : datum._oT+datum._hb-datum._rh').calc('_yb','datum._e === 3 ? datum._ya+ckF*1.5 : datum._oT+datum._hb').calc('_rh','datum._yb-datum._ya').calc('_y','(datum._ya+datum._yb)/2').calc('_fs','min(ckF, max(8.2, datum._rh*0.86))').calc('_les','datum._rh >= 9.2');
  c.calc('_pz',`!isValid(datum._sum) ? '' : datum._ges <= 0 ? ${lit(c.t.na)} : ${c.fmt('datum._sum/datum._ges*100',"datum._e === 3 ? '.0f' : '.1f'")}+'%'`);
  c.calc('_X0','ckP+min(datum._klm*ckF+ckF*0.7, width*0.3)').calc('_b1','max(datum._tsm, length(ckKopfSumme)+4)*ckF*0.6+ckF*0.8').calc('_b2','ckF*4.4').calc('_z2','width-ckP-datum._X0 > datum._b1+datum._b2+ckF*14').calc('_z1','width-ckP-datum._X0 > datum._b1+ckF*8').calc('_XR','width-ckP-(datum._z1 ? datum._b1 : 0)-(datum._z2 ? datum._b2 : 0)-(datum._z1 ? 0 : ckF*0.4)').calc('_Wm','max(1, datum._XR-datum._X0)');
  const X=v=>`datum._X0+(${v})*datum._Wm`, eins='datum._si === datum._s1', mitte=X('(datum._von+datum._bis)/2'), g={x:X('datum._von'), x2:X('datum._bis'), y:'datum._ya', y2:'datum._yb'}, fs='datum._fs';
  c.flaeche({name:'segmente', wenn:'isValid(datum._v) && datum._v > 0', ...g, fuell:E(ton), strich:F.grund, dicke:E('min(1.5, datum._rh*0.2)')});
  c.calc('_txt',`ckWerte === 'anteile' ? (isValid(datum._ant) ? ${c.fmt('datum._ant',"'.0f'")}+'%' : '') : datum._tw`); const hs=hv("datum._k+'/'+datum._s"), passt='datum._v > 0 && datum._les && length(datum._txt)*datum._fs*(datum._e > 1 ? 0.61 : 0.57)+3+(datum._kap && datum._si === datum._sn ? ckF*2.8 : 0) < (datum._bis-datum._von)*datum._Wm';
  ellipse(c,{wenn:`${passt} && ${hs}`, x:mitte, y:'datum._y', w:breite('datum._txt'), h:'min(ckF*1.6, datum._rh)', fuell:'#FFFFFF'});
  kursiv(c.schrift({name:'werte', wenn:passt, x:mitte, y:'datum._y', text:'datum._txt', groesse:fs, fett, farbe:E(`${hs} ? '#262626' : ${schriftfarbe.e}`)}));
  kursiv(c.schrift({name:'zeilen', wenn:`${eins} && datum._les`, align:'right', x:'datum._X0-ckF*0.4', y:'datum._y', text:'datum._k', aus:'datum._ioff', groesse:fs, fett, breite:'datum._X0-ckP-ckF*0.4'}));
  ellipse(c,{wenn:`${eins} && datum._les && datum._z1 && ${hv('datum._k')}`, x:'datum._XR+datum._b1-datum._sl2*ckF*0.285', y:'datum._y', w:breite('datum._ts'), h:'min(ckF*1.6, max(ckF, datum._rh))'});
  kursiv(c.schrift({name:'summen', wenn:`${eins} && datum._les && datum._z1`, align:'right', x:'datum._XR+datum._b1', y:'datum._y', text:'datum._ts', aus:'datum._ioff', groesse:fs, fett}));
  kursiv(c.schrift({name:'gesamtanteil', wenn:`${eins} && datum._les && datum._z2`, align:'right', x:'width-ckP', y:'datum._y', text:'datum._pz', aus:'datum._ioff', groesse:fs, fett}));
  const un='datum._oT+datum._H+(ckSumme ? datum._sh : 0)', e='datum._erste === 1';
  c.linie({name:'summenstrich', auswahl:false, wenn:e+' && ckSumme', x:'ckP', x2:'width-ckP', y:'datum._oT+datum._H+ckF*0.3', dicke:0.9});
  c.linie({name:'nulllinie', auswahl:false, wenn:e, x:'datum._X0', y:'datum._oT', y2:un, dicke:E('max(1, ckF*0.1)')}); c.linie({name:'hundert', auswahl:false, wenn:e, x:'datum._XR', y:'datum._oT', y2:un, dicke:E('max(1, ckF*0.1)')});
  kappung(c,'datum._kap && datum._si === datum._s1','datum._XR-ckF*0.6','datum._y','ckF*0.9',true);
  hundertUnten(c,e+' && datum._fu > 0 && datum._ges > 0 && datum._negn === 0',un,'datum._XR'); kopfNamen(c,X,'datum._oT-ckF*0.75',"ckSortierung === 'serie'");
  c.schrift({name:'kopf', auswahl:false, wenn:e+' && datum._z1', align:'right', x:'datum._XR+datum._b1', y:'datum._oT-ckF*0.75', text:"ckKopfSumme+(ckSortierung === 'summe' ? ' (↓)' : '')"}); c.schrift({name:'kopf', auswahl:false, wenn:e+' && datum._z2', align:'right', x:'width-ckP', y:'datum._oT-ckF*0.75', text:'ckKopfAnteil'});
  negHinweis(c,e); klickZeilen(c,g,'datum._ya','datum._yb',['datum._z1','datum._XR']);
}

/* --- Gestapelte Flächen mit Summenlinie --- */
function flaechen(c,o){
  const F=c.farben; zellen(c,o); c.calc('_nz','isValid(datum._v) && datum._v < 0 ? 1 : 0').agg([['max','_nz','_negn']]).agg([['max','_nz','_nq']],['_i']); c.param('ckAnteil', !!o.anteil); c.param('ckErsteOben', o.ersteOben!==false); c.param('ckHervor', liste(o.hervor)); c.param('ckPunktfarbe', o.punktfarbe||F.ist);
  /* Fehlende Zellen als null ergänzen, sonst reißen die Flächen auf. Danach die Angaben je Periode und Serie neu verteilen */
  c.calc('_ii','datum._i').calc('_iv',gut('datum._v')).calc('_da','1').roh({impute:'_iv',key:'_ii',groupby:['_si'],value:0});
  c.calc('_i','datum._ii').calc('_v','datum._iv').calc('_vi','1').calc('_hw','datum._da === 1 ? datum._hw : 0').agg([['max','_n','_n'],['max','_sn','_sn'],['max','_negn','_negn']]).agg([['min','_kq','_kq'],['max','_nq','_nq'],['max','_ioff','_ioff'],['min','_szv','_szk']],['_i']).agg([['max','_soff','_soff']],['_si']);
  c.calc('_kx0','datum._da === 1 ? datum._k : null').calc('_sx0','datum._da === 1 ? datum._s : null').roh({joinaggregate:[{op:'max',field:'_kx0',as:'_km'}],groupby:['_i']}).roh({joinaggregate:[{op:'max',field:'_sx0',as:'_sm0'}],groupby:['_si']}).calc('_k',"isValid(datum._km) ? datum._km : ''").calc('_s',"isValid(datum._sm0) ? datum._sm0 : ''").calc('_szv','datum._szk').calc('_sz','datum._szk').calc('_s1','1');
  stapeln(c,['_i'],{nurPositiv:true}); hinweisMass(c,o); achseVor(c,o); /* _ln: Höhe der Summenlinie, netto, bei negativer Summe unter der Achse */
  c.calc('_ln',`ckAnteil ? 0 : ${gut('datum._sum')}`).agg([['max','_ob','_mx'],['min','_ln','_mn'],['max','_br','_brch'],['max','_sp','_amax']]).calc('_mn','min(0, datum._mn)').calc('_amax','max(datum._amax, -datum._mn)').calc('_mx',`ckAnteil ? min(datum._mx, ${LMAX}) : datum._mx`); kappen(c); formate(c,true); c.calc('_ts',"ckAnteil ? (datum._nq > 0 ? '*' : '') : datum._ts"); c.calc('_tw',`ckAnteil ? (isValid(datum._ant) ? ${c.fmt('datum._ant',"'.0f'")}+'%' : '') : ${c.fW('datum._v')}`).calc('_wl',zb('datum._tw')).agg([['max','_wl','_wlm']]);
  c.calc('_snl',tb('datum._s')).agg([['max','_snl','_snm']]).calc('_nb','min(datum._snm*ckF+ckF*0.8, width*0.26)').calc('_ra','width > ckF*45 && datum._n > 2').calc('_B0','max(1, width-2*ckP-datum._nb-min(ckF*1.5, width*0.03))').calc('_mg','datum._ra ? max(0, datum._wlm*ckF*0.92+ckF*0.5-datum._B0/max(1, datum._n)/2) : 0').calc('_L','ckP+datum._mg').calc('_sl','max(1, datum._B0-2*datum._mg)/max(1, datum._n)').calc('_xr','datum._L+datum._n*datum._sl').calc('_vl','ckP').calc('_re','datum._xr+min(datum._nb, ckF*2)').calc('_x','datum._L+(datum._i-0.5)*datum._sl');
  c.calc('_oT','ckO+datum._hz').calc('_Ua','height-ckP-ckF*(1.35+datum._zl*1.25)').calc('_U','datum._Ua-(datum._mn < 0 ? ckF*0.5 : 0)').calc('_u','max(0, datum._U-datum._oT-ckF*1.8)/max(1e-9, datum._mx-datum._mn)').calc('_y0','datum._U+datum._mn*datum._u'); achseMass(c);
  const Y=v=>`datum._y0-(${v})*datum._u`, mitte=Y('(datum._von+datum._bis)/2'), eins='datum._si === 1';
  c.tipp([['Periode','datum._k','text'],['Serie','datum._s','text'],['Szenario',SZ(o),'text'],['Wert','datum._v'],['Summe','datum._sum'],['Anteil','datum._ant','prozent']]);
  c.calc('_yu',Y('datum._von')).calc('_yo',Y('datum._bis')).fenster([['lag','_yu','_yul'],['lag','_yo','_yol'],['lead','_szk','_szn']],{groupby:['_si'],sort:[{field:'_i'}]}).calc('_fcz','datum._szk > 0 || datum._szn > 0');
  const fl=c.band({name:'flaechen', wenn:'datum._n > 1', x:'datum._x', y:'datum._yu', y2:'datum._yo', fuell:E(ton)});
  fl.encoding.detail={field:'_si',type:'nominal'}; fl.encoding.x={field:'_x',type:'quantitative',scale:null,axis:null};   /* als Feld, damit Vega-Lite die Punkte nach x sortiert: ergänzte Zeilen stehen am Ende */
  if(c.hat('fc')){ /* Forecast je Abschnitt zwischen zwei Perioden: erste Serie auf Weiß, alle schraffiert */
    const w=c.band({name:'flaechen_fc', x:'datum._x-datum._sl*datum._pp', y:'datum._pp ? datum._yul : datum._yu', y2:'datum._pp ? datum._yol : datum._yo', fuell:'#FFFFFF', vor:[{filter:'datum._szk > 0 && datum._i > 1 && datum._si === 1'},{calculate:'[0, 1]',as:'_pp'},{flatten:['_pp']}]}); w.encoding.detail={field:'_i',type:'quantitative'};
    /* Diagonalen, je Abschnitt zwischen zwei Perioden am Trapez beschnitten: Linie y = _h-p, p = 0 … _sl */
    const hell=`(datum._si === 1 || indexof([2,4,6,7], datum._si) >= 0)`;
    c.linie({name:'flaechen_fc_schraffur', auswahl:false, x:'datum._x-datum._sl+datum._pa', x2:'datum._x-datum._sl+datum._pe', y:'datum._h-datum._pa', y2:'datum._h-datum._pe', farbe:E(`${hell} ? '#404040' : '#E0E0E0'`), dicke:E('max(0.9, ckF*0.1)'), wenn:'datum._pe > datum._pa',
      vor:[{filter:'datum._szk > 0 && datum._i > 1'},{calculate:'(datum._yo-datum._yol)/datum._sl+1',as:'_mo'},{calculate:'(datum._yu-datum._yul)/datum._sl+1',as:'_mu'},{calculate:'min(datum._yol, datum._yo+datum._sl)',as:'_ha'},{calculate:'max(datum._yul, datum._yu+datum._sl)',as:'_hb'},{calculate:'max(ckF*0.55, (datum._hb-datum._ha)/160)',as:'_hs'},{calculate:'sequence(ceil(datum._ha/datum._hs)*datum._hs, datum._hb, datum._hs)',as:'_h'},{flatten:['_h']},
        {calculate:'max(0, datum._mu > 1e-6 ? (datum._h-datum._yul)/datum._mu : 0, datum._mo < -1e-6 ? (datum._h-datum._yol)/datum._mo : 0)',as:'_pa'},{calculate:'min(datum._sl, datum._mo > 1e-6 ? (datum._h-datum._yol)/datum._mo : datum._sl, datum._mu < -1e-6 ? (datum._h-datum._yul)/datum._mu : datum._sl)',as:'_pe'}]});
    c.linie({name:'flaechenrand', auswahl:false, wenn:'datum._szk > 0 && datum._i > 1', x:'datum._x-datum._sl', x2:'datum._x', y:'datum._yol', y2:'datum._yo', dicke:0.8}); }
  c.flaeche({name:'einzelsaeule', wenn:'datum._n === 1 && datum._ok && datum._v > 0', x:'datum._x-min(datum._sl*0.33, 55)', x2:'datum._x+min(datum._sl*0.33, 55)', y:'datum._yu', y2:'datum._yo', fuell:E(ton), strich:F.grund});
  /* Hilfslinien je Periode, blass */
  c.linie({name:'periodenlinien', auswahl:false, wenn:eins+' && datum._sl > ckF*1.6 && datum._n > 1', x:'datum._x', y:'datum._y0', y2:Y('datum._ob'), farbe:F.grund, dicke:0.8}).encoding.opacity={value:0.35};
  /* Werte und Summen im selben Takt, damit sie bei steilen Verläufen nicht ineinander laufen */
  c.calc('_sbr',zb('datum._ts')).agg([['max','_sbr','_sbm']]).calc('_ft','min(ckF, max(8.5, ckF*0.76, (datum._sl-3)/max(0.5, datum._sbm)))').calc('_sb','datum._sbm*datum._ft+2');
  c.calc('_fs',klein('datum._sl-3','datum._wlm')).calc('_nah','datum._wlm*datum._fs+2').calc('_sw','max(1, ceil(max(datum._nah, ckAnteil ? 0 : datum._sb)/datum._sl))').calc('_ss','datum._sw').calc('_se','datum._ra ? datum._sw : max(1, ceil(datum._nah*1.5/datum._sl))').calc('_aus','datum._ra && (datum._i === 1 || datum._i === datum._n)');
  const hs=hv("datum._k+'/'+datum._s");
  /* Randwerte stehen außen neben der Fläche, in schmalen Kacheln innen an der Kante. Der letzte Ist-Wert vor dem Forecast rückt auf die Ist-Seite */
  c.agg([['max','_wl','_wls']],['_si']).calc('_wb','datum._wl*datum._fs*0.5').calc('_wex','datum._szk === 0 && datum._szn > 0 && datum._i > 1').calc('_wx',`datum._n === 1 ? datum._x : datum._aus ? datum._x+(datum._i === 1 ? -1 : 1)*(datum._wb+ckF*0.4) : datum._i === 1 ? datum._x+datum._wb+ckF*0.2 : datum._i === datum._n || datum._wex ? datum._x-datum._wb-ckF*0.2 : datum._x`).fenster([['lead','_yu','_yun'],['lead','_yo','_yon']],{groupby:['_si'],sort:[{field:'_i'}]});
  /* Ober- und Unterkante der Serie an der Stelle dx neben der Periode */
  const bei=(a,l,n,dx)=>`(${dx} > 0 && isValid(datum.${n}) ? datum.${a}+(datum.${n}-datum.${a})*min(1, (${dx})/datum._sl) : ${dx} < 0 && isValid(datum.${l}) ? datum.${a}+(datum.${l}-datum.${a})*min(1, -(${dx})/datum._sl) : datum.${a})`;
  c.calc('_wl1','datum._aus ? 0 : datum._wx-datum._x-datum._wb').calc('_wl2','datum._aus ? 0 : datum._wx-datum._x+datum._wb');
  c.calc('_wu',`min(${bei('_yu','_yul','_yun','datum._wl1')}, ${bei('_yu','_yul','_yun','datum._wl2')}, datum._wl1*datum._wl2 < 0 ? datum._yu : 1e9)`).calc('_wo',`max(${bei('_yo','_yol','_yon','datum._wl1')}, ${bei('_yo','_yol','_yon','datum._wl2')}, datum._wl1*datum._wl2 < 0 ? datum._yo : -1e9)`).calc('_wy','(datum._wu+datum._wo)/2').calc('_wh','datum._wu-datum._wo');
  c.fenster([['lag','_ob','_ol'],['lead','_ob','_on']],{groupby:['_si'],sort:[{field:'_i'}]});
  /* Neben den eingerückten Randwerten bleibt Luft */
  const passt='datum._ok && datum._hw > 0 && datum._v > 0 && datum._wh > datum._fs*0.8 && (!datum._wex || datum._sl*datum._sw >= datum._wls*datum._fs*1.45+2) && (datum._negn === 0 || ckAnteil || abs('+Y('datum._ln')+'-datum._wy) > ckF) && (datum._n-datum._i) % datum._sw === 0 && (datum._i === datum._n || datum._n-datum._i >= datum._se) && (datum._i === 1 || datum._i-1 >= datum._se) && (datum._i > 1 && datum._i < datum._n || datum._n < 3 || datum._aus || ckAnteil || abs('+Y('(datum._i === 1 ? datum._on : datum._ol)')+'-ckF*1.05-datum._wy) > ckF*1.2)';
  if(c.hat('fc')) c.flaeche({name:'wertgrund', wenn:passt+' && datum._szk > 0 && !datum._aus', auswahl:false, tip:false, x:'datum._wx-datum._wl*datum._fs*0.52', x2:'datum._i === datum._n && datum._n > 1 ? datum._x : datum._wx+datum._wl*datum._fs*0.52', y:'datum._wy-ckF*0.52', y2:'datum._wy+ckF*0.52', fuell:fuellung});
  ellipse(c,{wenn:`${passt} && ${hs}`, x:'datum._wx', y:'datum._wy', w:breite('datum._tw'), h:'ckF*1.5', fuell:'#FFFFFF'});
  c.schrift({name:'werte', wenn:passt, x:'datum._wx', y:'datum._wy', text:'datum._tw', groesse:'datum._fs', farbe:E(`${hs} || datum._aus ? '#262626' : ${schriftfarbe.e}`)});
  c.linie({name:'nulllinie', auswahl:false, wenn:eins+' && datum._i === 1', x:'datum._L', x2:'datum._xr', y:'datum._y0'});
  /* Summenlinie, Punkte und Summen */
  const lz={wenn:eins+' && !ckAnteil && datum._n > 1', x:'datum._x', y:Y('datum._ln')}; c.zug({...lz, name:'summenlinie', wenn:lz.wenn+' && datum._negn > 0', farbe:F.grund, dicke:4}); c.zug({...lz, name:'summenlinie', farbe:F.ist, dicke:1.4});   /* mit negativen Werten läuft sie durch die Flächen, dann weiß hinterlegt */
  const pk={name:'summenpunkte', aus:'datum._ioff', x:'datum._x', y:Y('datum._ln'), groesse:E('ckF*ckF*0.42')}, pw=eins+' && !ckAnteil && datum._sl > ckF*0.9 && datum._hk > 0';
  c.punkt({...pk, wenn:pw+' && datum._szk === 0', fuell:E('ckPunktfarbe'), strich:E('datum._negn > 0 ? '+lit(F.grund)+' : ckPunktfarbe')}); if(c.hat('fc')) c.punkt({...pk, wenn:pw+' && datum._szk > 0', form:FCK, groesse:E('ckF*ckF*0.52'), fuell:F.grund, strich:E('ckPunktfarbe'), dicke:0.8});   /* Forecast schraffiert, hohl bleibt dem Plan vorbehalten */
  /* Stehen die Seriennamen so hoch wie die letzte Summe, rückt diese nach links */
  c.calc('_oe','datum._i === datum._n ? datum._ob*datum._u : 0').agg([['max','_oe','_oe']]).calc('_eng','datum._n > 1 && datum._oe < (datum._sn+1)*ckF*1.2');
  const hk=hv('datum._k'), sx='clamp(datum._x-(datum._eng && datum._i === datum._n ? max(0, datum._sbr*datum._ft*0.5-ckF*0.4) : 0), ckP*0.4+datum._sbr*datum._ft*0.5, max(ckP+datum._sbr*datum._ft*0.5, width-ckP-datum._sbr*datum._ft*0.5))', sw=`${eins} && datum._ts !== '' && datum._hk > 0 && (datum._n-datum._i) % datum._ss === 0 && (!datum._eng || datum._i === datum._n || (datum._n-datum._i)*datum._sl >= datum._sb*1.5) && (datum._sl >= datum._sb*1.3 || datum._x+datum._sl*datum._ss-datum._sb/2 > max(datum._x+datum._sb/2, ckP*0.4+datum._sb))`;
  c.calc('_la','datum._ob <= 0 && datum._ln < 0 ? datum._ln : datum._ob');
  /* Text in einem Tal steht höher, sonst läuft die steile Fläche hinein; heller Grund hält ihn lesbar */
  c.flaeche({name:'summengrund', wenn:sw, auswahl:false, tip:false, x:sx+'-datum._sbr*datum._ft*0.52', x2:sx+'+datum._sbr*datum._ft*0.52', y:Y('datum._la')+'-ckF*1.55', y2:Y('datum._la')+'-ckF*0.5', fuell:F.grund, deck:0.85});
  ellipse(c,{wenn:`${sw} && ${hk}`, x:sx, y:Y('datum._la')+'-ckF*1.05', w:breite('datum._ts'), h:'ckF*1.5', fuell:'#FFFFFF'});
  c.schrift({name:'summen', wenn:sw, x:sx, y:Y('datum._la')+'-ckF*1.05', text:'datum._ts', aus:'datum._ioff', groesse:'datum._ft', fett:true});
  kappung(c,eins+' && datum._kap','datum._x',Y('datum._ob')+'+ckF*0.7','min(datum._sl*0.6, ckF*2)',true); c.schrift({name:'keinanteil', wenn:eins+' && ckAnteil && !datum._ok && datum._hk > 0 && datum._sl > ckF*1.8', x:'clamp(datum._x, ckP+ckF, width-ckP-ckF)', y:Y('0')+'-ckF*0.7', text:lit(c.t.na), aus:'datum._ioff'});
  c.schrift({name:'hundert', auswahl:false, wenn:eins+' && ckAnteil && datum._i === 1 && datum._mx > 0 && datum._mx < 1.0001 && datum._ok', align:'left', x:'datum._x', y:Y('1')+'-ckF*0.75', text:lit('100%'), fett:true});
  achseBild(c,o); seitenNamen(c,'rechts','true',mitte,'(datum._n === 1 ? datum._x+min(datum._sl*0.33, 55) : datum._x+(datum._aus ? datum._wlm*datum._fs+ckF*0.5 : 0))+ckF*0.6','0','datum._i === datum._n && datum._mx > 0'); negHinweis(c,eins+' && datum._i === 1');
  c.decke({rolle:'k', tip:true, wenn:eins, x:'datum._x-datum._sl/2', x2:'datum._x+datum._sl/2', y:Y('datum._ob')+'-ckF*0.6', y2:'height'});
}

/* --- Beispieldaten: DataKitchen Inc. --- */
const F_K={rolle:'k',name:'Periode',typ:'text',art:'column',info:'Zeitachse, z. B. Monat. Sortierung kommt aus dem Visual.'}, F_S={rolle:'s',name:'Serie',typ:'text',art:'column',info:'Serie im Stapel, z. B. Produktgruppe. Reihenfolge aus dem Visual.'}, F_D={rolle:'d',name:'Sicht',typ:'text',art:'column',info:'Gliederung, z. B. nach Produktgruppe. Die erste Sicht steht links über die Zeit, weitere als Zusatzsäulen rechts.'};
const F_Z={rolle:'k',name:'Kategorie',typ:'text',art:'column',info:'Zeile, z. B. Land. Beginnt der Name mit dem ganzen Wort Rest, Übrige, Sonstige oder Andere, gilt er als Restzeile.'}, F_G={rolle:'g',name:'Gruppe',typ:'text',art:'column',info:'Übergeordnete Ebene mit Zwischensumme, z. B. Region. Leer: keine Zwischensumme.'}, F_KANAL={rolle:'s',name:'Serie',typ:'text',art:'column',info:'Segment im Balken, z. B. Vertriebskanal.'}, F_IST={rolle:'ac',name:'AC',typ:'numeric',art:'measure',info:'Ist.'};
const f_pl=o=>({rolle:'pl',name:o.plan||'PL',typ:'numeric',art:'measure',info:'Plan. Wird gezeigt, wo AC und FC leer sind.'});
const SER=['Messer & Bretter','Töpfe','Pfannen','Textilien'], GR=[41,30,24,11];
const verlauf=(j,i)=>Math.round(GR[j]*(1+0.035*i+0.1*Math.sin(i*1.3+j*1.9))*10)/10;
const quartale=['2024','2025','2026','2027'].flatMap(J=>['Q1','Q2','Q3','Q4'].map(q=>q+' '+J)).slice(3,12);
const szDaten=()=>quartale.flatMap((k,i)=>SER.map((s,j)=>({k,s,ac:i<6?verlauf(j,i):null,fc:i===6||i===7?verlauf(j,i):null,pl:i>7?verlauf(j,i):null})));
const jahre=[['2023',[88,64,50,22]],['2024',[97,70,46,24]],['2025',[109,73,57,21]],['2026',[118,81,62,27]]];
const aufriss=()=>jahre.flatMap(([k,w])=>SER.map((s,j)=>({d:'Nach Produktgruppe',k,s,ac:k<'2026'?w[j]:null,fc:null,pl:k<'2026'?null:w[j]}))).concat([['Direkt',96],['Onlineshop',83],['Handel',81]].map(([s,ac])=>({d:'Nach Kanal',k:'2025',s,ac,fc:null,pl:null})),[['Inland',142],['Österreich',49],['Ausland',69]].map(([s,ac])=>({d:'Nach Region',k:'2025',s,ac,fc:null,pl:null})));
const LAND=[['Europa','Deutschland',148,112,96],['Europa','Österreich',72,58,31],['Europa','Schweiz',64,47,38],['Europa','Frankreich',35,61,22],['Europa','Italien',28,40,19],['Europa','Niederlande',24,21,17],['Europa','Polen',12,26,15],['Europa','Übriges Europa',31,44,20],['','USA',58,49,66],['','Japan',21,17,28],['','Kanada',16,11,9],['','Übrige Welt',18,23,12]];
const landDaten=()=>LAND.flatMap(([g,k,...w])=>['Direkt','Onlineshop','Handel'].map((s,j)=>({g,k,s,ac:w[j]})));
const vorgang=o=>['2025','2026'].flatMap((J,y)=>Z.MON.map((m,i)=>[CKD.wort(m,o.sprache)+' '+J,y*12+i])).flatMap(([k,i])=>['Dringend','Hoch','Normal','Niedrig','Rückfrage'].map((s,j)=>{ const w=Math.round([310,520,980,640,210][j]*(1+0.12*Math.sin(i*0.9+j*1.4)+0.004*i)); return {k,s,ac:i<20?w:null,fc:i<20?null:w}; }));
const T=(was,en,f)=>({de:['DataKitchen Inc.',was,f],en:['DataKitchen Inc.',en,f]}), wann=(de,en)=>o=>o.sprache==='en'?en:de;
const typ=(id,de,en,inf,bau,felder,beispiel,titel,vorgabe)=>CKD.typ(id,{gruppe:'serien',name:{de,en},info:{de:inf[0],en:inf[1]},felder,beispiel,titel,vorgabe:Object.assign({referenz:null},vorgabe),bau});
typ('stapel-szenario','Gestapelte Säulen mit Szenarien','Stacked columns with scenarios',['Zusammensetzung über Ist, Forecast und Plan. Klammern zeigen Differenzen, ckAnteil macht 100-Prozent-Säulen.','Composition across actual, forecast and plan. Brackets show differences, ckAnteil turns columns into 100 percent.'],saeulen,o=>[F_K,F_S,F_AC,F_FC,f_pl(o)],szDaten,T('Umsatz in Mio. EUR','Net sales in EUR m',wann('Q4 2024 bis Q4 2026, AC, FC und PL','Q4 2024..Q4 2026, AC, FC and PL')),{klammern:'=;Pfannen'});
typ('stapel-aufriss','Gestapelte Säulen mit Zusatzsäulen','Stacked columns with breakdowns',['Entwicklung nach einer Gliederung, rechts dieselbe Summe nach weiteren Gliederungen auf gleicher Skala.','Development by one breakdown, on the right the same total by further breakdowns on the same scale.'],saeulen,o=>[F_D,F_K,F_S,F_AC,F_FC,f_pl(o)],aufriss,T('Umsatz in Mio. EUR','Net sales in EUR m',wann('2023 bis 2026, AC und PL','2023..2026, AC and PL')),{klammern:'='});
typ('stapelbalken-gruppen','Gestapelte Balken mit Zwischensummen','Stacked bars with subtotals',['Sortierte Zeilen je Gruppe, Restzeilen kursiv, Zwischensummen als Zahlen mit Anteil an der Gesamtsumme.','Sorted rows per group, remainder rows in italics, subtotals as numbers with their share of the total.'],balken,[F_G,F_Z,F_KANAL,F_IST],landDaten,T('Umsatz in Mio. EUR','Net sales in EUR m','2026 AC'),{});
typ('stapelbalken-anteil','Anteilsbalken mit Gesamtwerten','Share bars with totals',['100-Prozent-Balken je Zeile, rechts die Gesamtwerte als eigene Balken. ckSortierung: summe, serie oder daten.','100 percent bars per row with totals as separate bars on the right. ckSortierung: summe, serie or daten.'],balken,[F_Z,F_KANAL,F_IST],()=>landDaten().map(({g,...z})=>z),T('Umsatz in Prozent und in Mio. EUR','Net sales in percent and in EUR m','2026 AC'),{anteil:true});
typ('marimekko-waagrecht','Marimekko waagrecht','Horizontal Marimekko',['Höhe der Zeile = Summe, Breite = Anteil der Serie. Rechts Summe und Anteil. Zu dünne Zeilen werden zu Übrige. Negative Werte zählen in der Summe (*), bekommen aber keine Fläche.','Row height = total, width = share of the series. Total and share on the right. Very thin rows become Others. Negative values count in the total (*) but get no area.'],marimekko,[F_Z,F_KANAL,F_IST],()=>landDaten().map(({g,...z})=>z),T('Umsatz in Mio. EUR','Net sales in EUR m','2026 AC'),{});
typ('stapel-flaechen','Gestapelte Flächen','Stacked areas',['Zusammensetzung über viele Perioden mit Summenlinie. Forecast schraffiert. Negative Werte zählen in der Summe (*), bekommen aber keine Fläche.','Composition over many periods with a total line. Forecast is hatched. Negative values count in the total (*) but get no area.'],flaechen,[F_K,F_S,F_AC,F_FC],vorgang,T('Anfragen im Kundenservice','Customer service requests',wann('Jan 2025 bis Dez 2026, AC und FC','Jan 2025..Dec 2026, AC and FC')),{});
CKD.WORTE['Umsatz in Prozent und in Mio. EUR']='Net sales in percent and in EUR m'; CKD.WORTE['Anfragen im Kundenservice']='Customer service requests';
})();
