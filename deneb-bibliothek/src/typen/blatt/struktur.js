/* Strukturblätter: Balken mit Rest- und Summenzeile, Balken mit Abweichungsbrücke, doppelte GuV-Kaskade, Rechenbaum */
(function(){ const CKD=globalThis.CKD, {E,lit}=CKD, {abw,refFeld}=CKD.zeit, {roh,flaechen,klick,strukturFelder}=CKD.struktur;
Object.assign(CKD.WORTE,{
  'Rechenzeichen':'Operator','Übergeordnet':'Parent','Einheit':'Unit',
  'Zeile, z. B. Filiale. „=“ am Anfang liefert die Summe. Namen, die mit dem Wort Rest, Übrige, Sonstige, Andere oder Other(s) beginnen, bleiben unten; der Parameter ckRest nennt die Restzeile sonst genau. ckHervor: Namen getrennt mit „|“.':'Row, e.g. branch. A leading “=” delivers the total. Names starting with the word Rest or Other(s), also in German, stay at the bottom; the parameter ckRest names the remainder row exactly instead. ckHervor: names separated by “|”.',
  '„+“ Ertrag, „-“ Aufwand (alle Beträge positiv oder alle negativ), „=“ Ergebnis, „%“ Marge als Anteil (0,12 für 12 %). Leere Summen und Margen werden gerechnet, Power BI liefert Zeilen ohne jeden Wert aber nur mit „Elemente ohne Daten anzeigen“. Ohne Zeichen: Bestandteil der nächsten „+“- oder „-“-Zeile, ganz oben und größer als diese: Ertrag. ckHervor: Namen ohne Zeichen, getrennt mit „|“.':'“+” income, “-” expense (all amounts positive or all negative), “=” result, “%” margin as a share (0.12 for 12%). Empty totals and margins are calculated, but Power BI only delivers rows without any value with “Show items with no data”. No sign: component of the next “+” or “-” row; at the very top and larger than that row: income. ckHervor: names without sign, separated by “|”.',
  'Ist, bei „=“-Zeilen leer oder geliefert.':'Actual, empty or delivered for “=” rows.','Ist des bisherigen Jahres (YTD), nicht das ganze Jahr. Zeilen ohne FC gelten als reines Ist.':'Actual year to date (YTD), not the full year. Rows without FC count as pure actual.','Forecast für den Rest des Jahres, wird auf AC gestapelt.':'Forecast for the rest of the year, stacked on AC.','Plan, der mit der Referenz verglichen wird.':'Plan to be compared with the reference.',
  'Name der Kennzahl.':'Name of the measure.','Kennzahl, in deren Berechnung diese eingeht. Zwei mit „;“ trennen. Leer = Wurzel.':'Measure that this one feeds into. Separate two with “;”. Empty = root.','Wie die Kennzahl aus ihren Bestandteilen entsteht: ×, :, + oder −.':'How the measure results from its components: ×, :, + or −.','Einheit, z. B. % oder Mio. EUR. Gleiche Einheit heißt gleiche Skala.':'Unit, e.g. % or EUR m. Same unit means same scale.','Periode, z. B. Jahr.':'Period, e.g. year.','Ist, in Planperioden leer.':'Actual, empty in planned periods.','Plan für künftige Perioden.':'Plan for future periods.',
  'Frankfurt':'Frankfurt','Nürnberg':'Nuremberg','Düsseldorf':'Dusseldorf','Übrige Filialen':'Other branches',
  '+ Küchen':'+ Kitchens','+ Zubehör':'+ Accessories','+ Kochkurse':'+ Cooking classes','+ Sonstige Erlöse':'+ Other revenue','+ Sonstige Erträge':'+ Other income','Material':'Material','Energie':'Energy','- Betriebsaufwand':'- Operating expenses','- Steuern':'- Taxes','+ Finanzergebnis':'+ Financial result','Ergebnis vor Steuern':'Profit before tax','Jahresergebnis':'Net profit','% Umsatzrendite':'% Return on sales','Logistik':'Logistics',
  'Gesamtkapitalrendite':'Return on assets','Umsatzrendite':'Return on sales','Kapitalumschlag':'Asset turnover','Betriebsergebnis':'Operating profit','Kapitaleinsatz':'Capital employed','Mio. EUR':'EUR m','Umsatzrendite;Kapitalumschlag':'Return on sales;Asset turnover',
});
const EINS={auswahl:false,tip:false}, FETT=E("datum._fett ? 'bold' : 'normal'"), KB='ckF*0.57';
/* Ellipse um eine Zahl: x ist der Anker der Beschriftung, seite -1 = Text steht links davon */
function ellipse(c,o){ const w=`(length(${o.text})*ckF*0.29)`, a=`(${w}+ckF*0.6)`, b='(ckF*0.85)';
  c.punkt({...EINS, name:'hervor', wenn:o.wenn, x:`${o.x}+(${o.seite||'1'})*${w}`, y:o.y, groesse:4, form:E(`'M-'+${a}+',0A'+${a}+','+${b}+',0,1,1,'+${a}+',0A'+${a}+','+${b}+',0,1,1,-'+${a}+',0Z'`), deck:1, fuell:'transparent', strich:c.farben.neutral, dicke:E('max(1.5, ckF*0.14)')}); }
/* Blauer Pfeil, Spitze bei x,y: zeigt, wonach sortiert ist oder worauf man schauen soll */
function pfeil(c,o){ c.punkt({...EINS, name:'pfeil', wenn:o.wenn, x:o.x, y:o.y, groesse:E('4*ckF*ckF'), form:'M0,0L-0.6,-0.65H-0.27V-1.55H0.27V-0.65H0.6Z', deck:1, fuell:c.farben.neutral, strich:c.farben.neutral, dicke:0}); }
const gewaehlt="datum._k !== '' && indexof(split(ckHervor, '|'), datum._k) >= 0";
function zeigen(c,o,spalte,pf){ c.param('ckHervor',o.hervor||''); c.param('ckHervorSpalte',o.hervorSpalte||spalte); if(pf) c.param('ckPfeil',o.pfeil||''); }   /* Namen mit „|“ getrennt; Spalte wert | abw | prozent */
/* Rundungsspiel: halbe letzte gezeigte Stelle je Zeile. Liefert _tol, vor der eigentlichen Formatierung */
function spiel(c,v,r){ CKD.br(c,v,r); c.calc('_x0',`max(abs(${v}), abs(${r}))`).agg([['max','_x0','_amax'],['max','_br','_brch']]).calc('_dmaxa','datum._amax').zahlenformat().calc('_tol','0.5*datum._div*pow(10, -datum._dez)*1.0001'); }
/* Platz für die Zahl an einem Balken von a nach b (Werte): in Wachstumsrichtung, aber nie über die Nulllinie x0 und nie über den linken Rand.
   Liefert _li+n (links) und _lx+n (Anker), o.auch = weitere Linie, die frei bleiben soll */
function zahlplatz(c,n,X,a,b,breite,x0,rand,auch){ const l=`${X(b)}-ckF*0.6-${breite}`, m=X(`max(${a}, ${b})`)+'+ckF*0.4';
  c.calc('_li'+n,`${b} < ${a} && ${l} > ${rand} && (${b} <= 0 || ${l} > ${x0})${auch?` && !(${l} < ${auch} && ${X(b)} > ${auch})`:''}`).calc('_lx'+n,`datum._li${n} ? ${X(b)}-ckF*0.4 : max(${a}, ${b}) < 0 && ${m}+${breite} > ${x0} ? ${x0}+ckF*0.4 : ${m}`);
  if(auch) c.calc('_lx'+n,`!datum._li${n} && datum._lx${n} < ${auch} && datum._lx${n}+${breite} > ${auch}-ckF*0.2 ? ${auch}+ckF*0.45 : datum._lx${n}`); }

/* Δ%-Nadeln. Kappung: ckKappung oder das Vierfache des mittleren Betrags, mindestens 100 %. Je weiter der Ausreißer, desto mehr Spitzen.
   nadelmass liefert _pk, _tp und den Platz für Zahlen rechts (_bw3) und links (_bw4); nadeln zeichnet an _xp mit _ur Pixeln je Prozentpunkt, wo o.wenn gilt */
function nadelmass(c,o,wenn){ c.param('ckKappung',o.kappung||0);
  c.calc('_pa',`${wenn} && isValid(datum._p) ? abs(datum._p) : null`).agg([['median','_pa','_pmd']]).agg([['max','_pa','_pmx']]).calc('_cap','ckKappung > 0 ? ckKappung : max(100, 4*datum._pmd)').calc('_pk','isValid(datum._p) ? clamp(datum._p, -datum._cap, datum._cap) : 0');
  c.calc('_tp',`${wenn} ? ${c.fP('datum._p','datum._pmx < 9.95 ? 1 : 0',true)} : ''`).calc('_l3',`${wenn} && !(isValid(datum._p) && datum._p < 0) ? length(datum._tp) : 0`).calc('_l4',`${wenn} && isValid(datum._p) && datum._p < 0 ? length(datum._tp) : 0`).calc('_nf',`${wenn} && !(isValid(datum._p) && datum._p < 0) ? 1 : 0`).calc('_nn',`${wenn} && isValid(datum._p) && datum._p < 0 ? 1 : 0`).calc('_pq',`${wenn} ? datum._pk : 0`);
  c.agg([['max','_l3','_tpm'],['max','_l4','_tpn'],['max','_nf','_nr'],['max','_nn','_nl'],['max','_pq','_px'],['min','_pq','_pn']]).calc('_px','max(0, datum._px)').calc('_pn','min(0, datum._pn)').calc('_bw3',`datum._nr ? datum._tpm*${KB}*1.06+ckF*0.95 : ckF`).calc('_bw4',`datum._nl ? datum._tpn*${KB}*1.06+ckF*0.95 : ckF`); }
/* Rechte Fläche der Breite _Wr */
function nadelraum(c){ c.calc('_ur','max(0, datum._Wr-datum._bw3-datum._bw4)/max(1e-9, datum._px-datum._pn)').calc('_xp','width-ckP-datum._bw3-datum._px*datum._ur'); }
function nadeln(c,o,b){ const F=c.farben, far=c.urteil(b.urteil||'datum._p'), x2='datum._xp+datum._pk*datum._ur', w=`datum._zp && ${b.wenn} && isValid(datum._p)`, aus='abs(datum._p) > datum._cap', gr=E('pow(clamp(datum._rh*0.3, 3, ckF*0.62), 2)');
  c.linie({name:'abw_prozent', wenn:w, x:'datum._xp', x2, y:'datum._y', farbe:far, dicke:E('clamp(datum._rh*0.12, 1.5, 4)')});
  if(b.hohl) c.punkt({name:'nadelkopf', wenn:`${w} && !(${aus})`, x:x2, y:'datum._y', form:'square', groesse:gr, fuell:F.grund, strich:F.ist, dicke:1.2}); else c.kopf({name:'nadelkopf', wenn:`${w} && !(${aus})`, x:x2, y:'datum._y', form:'square', groesse:gr});
  c.punkt({name:'ausreisser', vor:[{filter:`${w} && ${aus}`},{calculate:'abs(datum._p) > 8*datum._cap ? [0,1,2] : abs(datum._p) > 5*datum._cap ? [0,1] : [0]',as:'_sz'},{flatten:['_sz']}], x:`${x2}-(datum._p > 0 ? 1 : -1)*datum._sz*ckF*0.62`, y:'datum._y', form:E("datum._p > 0 ? 'triangle-right' : 'triangle-left'"), groesse:E('pow(clamp(datum._rh*0.45, 4, ckF*0.8), 2)'), fuell:far, strich:far});
  c.schrift({name:'prozent', wenn:`datum._zp && ${b.wenn}`, align:E("isValid(datum._p) && datum._p < 0 ? 'right' : 'left'"), x:`${x2}+(isValid(datum._p) && datum._p < 0 ? -1 : 1)*ckF*0.65`, y:'datum._y', text:'datum._tp', fett:FETT, farbe:E(`isValid(datum._p) ? ${lit(F.text)} : ${lit(F.leise)}`)});
  ellipse(c,{wenn:`datum._zp && ${b.wenn} && ckHervorSpalte === 'prozent' && ${gewaehlt}`, x:`${x2}+(isValid(datum._p) && datum._p < 0 ? -1 : 1)*ckF*0.65`, seite:'isValid(datum._p) && datum._p < 0 ? -1 : 1', y:'datum._y', text:'datum._tp'}); }

/* Zeilen für Balken mit Restzeile: Rest bleibt unten, was nicht passt, wandert hinein, sortiert wird erst danach.
   m = Ausdruck, wie viele Zeilen passen. Danach _i,_n,_rest und die Summen _tv,_tr,_tr2. Mit luecke zusätzlich _dv: wie weit
   die gelieferte Gesamtabweichung von der Summe der Zeilen abweicht, _dif: mehr als Rundung */
const RESTWORT='^(rest|others?|\\u00fcbrig(e[nrs]?)?|sonstige[nrs]?|andere[nrs]?)($|[^a-z0-9\\u00c0-\\u024f])';   /* ganze Wörter am Anfang (Rest, Other(s), Übrige, Sonstige, Andere), unabhängig von der Sprache der Vorlage */
/* Fehlt nur eine Seite, zählt sie als 0, wie in der Summe; Δ% bleibt dann n.a. */
function abwRest(c){ abw(c); c.calc('_d','isValid(datum._tv) && isValid(datum._tr) && isValid(datum._v) !== isValid(datum._r) ? (isValid(datum._v) ? datum._v : 0)-(isValid(datum._r) ? datum._r : 0) : datum._d'); }
function restzeilen(c,o,m,luecke){
  c.param('ckSortierung', o.sortierung||'daten');   /* daten | absteigend | aufsteigend | abw | abw_prozent */
  c.param('ckRest', o.restzeile||'');   /* Name der Restzeile, leer = am Namen erkannt */
  c.param('ckLinienAlle', o.linienAlle===undefined?4:o.linienAlle);   /* Trennlinie nach so vielen Zeilen, 0 = keine */
  roh(c,o); c.fenster([['row_number',null,'_q']]).calc('_nsu','datum._su ? 0 : 1').agg([['sum','_nsu','_anz']]).calc('_su','datum._su && datum._anz > 0');
  c.calc('_rz',`ckRest !== '' ? (datum._k === ckRest ? 1 : 0) : test(regexp('${RESTWORT}'), lower(trim(datum._k))) ? 1 : 0`);
  for(const [f,t] of [['_v','_tv'],['_r','_tr'],['_r2','_tr2']]) c.calc('_h1',`datum._su ? null : datum.${f}`).calc('_h2',`datum._su ? datum.${f} : null`).agg([['sum','_h1',t],['valid','_h1','_c1'],['sum','_h2','_ts'],['valid','_h2','_c2']]).calc('_s'+t,`datum._c1 > 0 ? datum.${t} : 0`).calc(t,`datum._c2 > 0 ? datum._ts : datum._c1 > 0 ? datum.${t} : null`);
  c.filter('!datum._su').agg([['count',null,'_n0']]); if(luecke){ spiel(c,'datum._v','datum._r'); c.calc('_dv','isValid(datum._tv) && isValid(datum._tr) ? datum._tv-datum._tr-datum._s_tv+datum._s_tr : 0').calc('_dif','abs(datum._dv) > datum._tol*(datum._n0+1)'); }
  c.calc('_kopfH','height > ckF*11 ? ckF*1.7 : 0').calc('_H','height-ckP-ckO-datum._kopfH').calc('_m',`max(1, floor(${m}))`);
  c.calc('_gr','-max(abs(datum._v), abs(datum._r))').fenster([['row_number',null,'_wr']],{sort:[{field:'_rz'},{field:'_gr'},{field:'_q'}]}).calc('_weg','datum._n0 > datum._m && datum._wr >= datum._m ? 1 : 0');
  const S=['_v','_r','_r2']; c.agg([['count',null,'_zc'],['min','_off','_zoff']].concat(S.flatMap(f=>[['sum',f,'_z'+f],['valid',f,'_g'+f]])),['_weg']).fenster([['row_number',null,'_ze']],{groupby:['_weg'],sort:[{field:'_q'}]}).filter('datum._weg === 0 || datum._ze === 1').calc('_rest','datum._weg === 1');
  S.forEach(f=>c.calc(f,`datum._rest ? (datum._g${f} > 0 ? datum._z${f} : null) : datum.${f}`));
  c.calc('_k',`datum._rest ? ${lit(c.t.rest)}+' ('+datum._zc+')' : datum._k`).calc('_off','datum._rest ? datum._zoff : datum._off').calc('_rz','datum._rest ? 1 : datum._rz').calc('_fc','false'); abwRest(c);
  const s=(f,z)=>`(isValid(datum.${f}) ? ${z}datum.${f} : 1e300)`; c.calc('_s0',`ckSortierung === 'absteigend' ? ${s('_v','-')} : ckSortierung === 'aufsteigend' ? ${s('_v','')} : ckSortierung === 'abw' ? ${s('_d','-')} : ckSortierung === 'abw_prozent' ? ${s('_p','-')} : datum._q`);
  c.fenster([['row_number',null,'_i']],{sort:[{field:'_rz'},{field:'_s0'},{field:'_q'}]}).agg([['count',null,'_nz']]);
}
const trennlinien=(c,x2)=>c.linie({...EINS, name:'trennlinie', wenn:'datum._e === 1 && ckLinienAlle > 0 && datum._i % max(1, ckLinienAlle) === 0 && datum._i < datum._nz', x:'ckP', x2, y:'datum._y+datum._rh/2', farbe:c.farben.vorjahr, dicke:1});

/* Balken: Referenz oben dahinter, Ist unten davor. Reicht die Referenz weit über das Ist hinaus, steht die Ist-Zahl in ihr und die Referenzzahl dahinter */
function paar(c,o,wenn,X,mitKappung){ const ref=o.referenz, bh='datum._bh'; if(!mitKappung) c.calc('_vk','datum._v').calc('_rk','datum._r').calc('_mk','0');
  c.calc('_innen',`isValid(datum._v) && isValid(datum._r) && datum._v >= 0 && (datum._rk-datum._vk)*datum._u > length(datum._tw)*${KB}+ckF*0.8 && datum._bh > ckF*0.85`);
  if(ref) c.szenario(ref,{name:'referenz', wenn:`${wenn} && isValid(datum._r)`, x:X('0'), x2:X('datum._rk'), y:`datum._y-${bh}*0.5`, y2:`datum._y+${bh}*0.34`});
  c.szenario('AC',{name:'ist', wenn:`${wenn} && isValid(datum._v)`, x:X('0'), x2:X('datum._vk'), y:`datum._y-${bh}*0.28`, y2:`datum._y+${bh}*0.5`});
  c.calc('_wx',`datum._innen ? ${X('datum._vk')}+ckF*0.4 : datum._v < 0 ? ${X('min(datum._vk, isValid(datum._r) ? datum._rk : 0)')}-ckF*0.4-datum._mk : ${X('max(datum._vk, isValid(datum._r) ? datum._rk : 0)')}+ckF*0.4+datum._mk`);
  c.schrift({name:'werte', wenn:`${wenn} && datum._lz && isValid(datum._v)`, align:E("datum._v < 0 ? 'right' : 'left'"), x:'datum._wx', y:`datum._innen ? datum._y-${bh}*0.08+ckF*0.06 : datum._y`, text:'datum._tw'});
  c.schrift({name:'werte_referenz', wenn:`${wenn} && datum._lz && datum._innen`, align:'left', x:X('datum._rk')+'+ckF*0.4+datum._mk', y:'datum._y', text:'datum._tr'});
  if(mitKappung) c.punkt({name:'ausreisser', wenn:`${wenn} && datum._mk > 0`, x:X('datum._ek')+'+(datum._ek < 0 ? -1 : 1)*ckF*0.35', y:'datum._y', form:E("datum._ek < 0 ? 'triangle-left' : 'triangle-right'"), groesse:E('ckF*ckF*0.36'), fuell:c.farben.ist, strich:c.farben.ist});
  ellipse(c,{wenn:`${wenn} && datum._lz && isValid(datum._v) && ckHervorSpalte === 'wert' && ${gewaehlt}`, x:'datum._wx', seite:'datum._v < 0 ? -1 : 1', y:'datum._y', text:'datum._tw'}); }

/* --- Balken mit Restzeile und Summenzeile, Δ, Δ% --- */
function balkenRest(c,o){
  const F=c.farben, ref=o.referenz||'', oo=Object.assign({},o,{referenz2:null});
  zeigen(c,o,'abw',true); c.param('ckSumme',o.summe||(o.sprache==='en'?'Total':'Summe'));
  restzeilen(c,oo,'datum._H/(ckF*1.22)-1');
  c.calc('_em','datum._i === 1 ? [1,2] : [1]').roh({flatten:['_em'],as:['_e']}).calc('_i','datum._e === 2 ? datum._nz+1 : datum._i').calc('_n','datum._nz+1');
  c.calc('_v','datum._e === 2 ? datum._tv : datum._v').calc('_r','datum._e === 2 ? datum._tr : datum._r').calc('_k','datum._e === 2 ? ckSumme : datum._k').calc('_rest','datum._e === 1 && datum._rest').calc('_off','datum._e === 2 ? 0 : datum._off').calc('_fett','datum._e === 2').calc('_ber','datum._rest || datum._e === 2');
  c.calc('_rh','min(datum._H/datum._n, ckF*6.5)').calc('_y','ckO+datum._kopfH+(datum._i-0.5)*datum._rh').calc('_bh','datum._rh*0.7').calc('_kl','length(datum._k)*(datum._fett ? 1.08 : 1)+(datum._e === 2 ? 0.8 : 0)'); abwRest(c);
  /* Eine Sammelzeile „Übrige (n)“ über dem Doppelten der größten Einzelzeile würde den Maßstab bestimmen: gekappt mit Dreieck, Zahl stimmt */
  c.calc('_x0','max(abs(datum._v), abs(datum._r))').calc('_x1','datum._e === 1 && !datum._rest ? datum._x0 : 0').agg([['max','_x1','_gro']]).calc('_kf','datum._rest && datum._gro > 0 && datum._x0 > 2*datum._gro ? 1.3*datum._gro/datum._x0 : 1').calc('_mk','datum._kf < 1 ? ckF*0.55 : 0').calc('_vk','isValid(datum._v) ? datum._v*datum._kf : null').calc('_rk','isValid(datum._r) ? datum._r*datum._kf : null').calc('_ek','abs(datum._vk) >= abs(datum._rk) ? datum._vk : datum._rk');
  c.calc('_hi','datum._e === 2 ? 0 : max(0, datum._vk, datum._rk)').calc('_lo','datum._e === 2 ? 0 : min(0, datum._vk, datum._rk)').calc('_hiw','max(abs(datum._v), abs(datum._r))');
  const {eins,oben,unten,kopfY,X}=flaechen(c,oo,{abs:!!ref,rel:!!ref,kopf:true,kopfBasis:'',kappung:o.kappung}), z='datum._e === 1';
  c.calc('_tp',`datum._rest && !isValid(datum._v) ? '' : ${c.fP('datum._p','datum._px-datum._pn < 10 ? 1 : 0',true)}`);
  trennlinien(c,'width-ckP'); paar(c,o,z,X,true);
  /* Summe: gleiche Skala ginge nicht, deshalb Notation und Zahl. Reicht die Breite nur für eine, bleibt AC */
  c.calc('_sr','datum._xb-datum._x0 >= datum._x0-datum._X0').calc('_sa','datum._sr ? datum._x0+ckF*0.6 : datum._X0+ckF*0.3').calc('_sp0','datum._sr ? datum._xb-datum._x0 : datum._x0-datum._X0');
  const s='datum._e === 2 && datum._sp0 > ', q=(sz,x,t,w)=>{ c.szenario(sz,{...eins, name:'summe_notation', wenn:s+w, x, x2:x+'+ckF*0.8', y:'datum._y-ckF*0.4', y2:'datum._y+ckF*0.4'}); c.schrift({name:'summe', wenn:s+w, align:'left', x:x+'+ckF*1.2', y:'datum._y', text:t, fett:true}); };
  q('AC','datum._sa','datum._tw','datum._bw1+ckF*1.5'); if(ref) q(ref,'datum._sa+ckF*1.8+datum._bw1','datum._tr','2*datum._bw1+ckF*4 && isValid(datum._r)');
  c.linie({...eins, name:'nulllinie', wenn:'datum._i === 1', x:X('0'), y:oben, y2:unten, dicke:E('max(1, ckF*0.12)')});
  c.linie({...eins, name:'summenlinie', wenn:'datum._e === 2', x:'ckP', x2:'width-ckP', y:'datum._y-datum._rh/2', dicke:1.2});
  /* Spaltenköpfe an der ersten Zeile, sonst als Aufzählung */
  const k='datum._i === 1 && datum._kopfH > 0', g=`datum._v > 0 && datum._r > 0 && datum._v*datum._u > ckF*5`;
  c.schrift({...eins, name:'kopf', wenn:`${k} && ${g}`, x:X('min(datum._r, datum._v)/2'), y:kopfY, text:lit(ref), farbe:F.leise}); c.schrift({...eins, name:'kopf', wenn:`${k} && ${g}`, align:'left', x:X('datum._v')+'+ckF*0.7', y:kopfY, text:lit('AC'), farbe:F.leise});
  c.schrift({...eins, name:'kopf', wenn:`${k} && !(${g})`, align:E("datum._mx > 0 ? 'left' : 'right'"), x:'datum._x0', y:kopfY, breite:'max(datum._xb-datum._x0, datum._x0-datum._X0)', text:lit(ref?'AC, '+ref:'AC'), farbe:F.leise});
  ellipse(c,{wenn:`${z} && datum._za && isValid(datum._d) && ckHervorSpalte === 'abw' && ${gewaehlt}`, x:'datum._xa+datum._d*datum._u*ckAbwZoom+(datum._d < 0 ? -1 : 1)*ckF*0.4', seite:'datum._d < 0 ? -1 : 1', y:'datum._y', text:'datum._td'});
  ellipse(c,{wenn:`${z} && datum._zp && isValid(datum._p) && ckHervorSpalte === 'prozent' && ${gewaehlt}`, x:'datum._xp+datum._pk*datum._ur+(datum._p < 0 ? -1 : 1)*ckF*0.65', seite:'datum._p < 0 ? -1 : 1', y:'datum._y', text:'datum._tp'});
  pfeil(c,{wenn:`${k} && (ckPfeil === 'wert' && ${g} || ckPfeil === 'abw' && datum._za || ckPfeil === 'prozent' && datum._zp)`, y:'datum._y-datum._bh/2-1', x:`ckPfeil === 'wert' ? ${X('datum._v')} : ckPfeil === 'abw' ? datum._xa+max(ckF*2.2, datum._d*datum._u*ckAbwZoom) : datum._xp+max(ckF*2.8, datum._pk*datum._ur)`});
  klick(c); c.legende=[];
}

/* --- Summen als Balken, dazwischen je Zeile Ist gegen Referenz und der Schritt von der Referenz zum Ist --- */
function brueckeBalken(c,o){
  if(!o.referenz) return balkenRest(c,o);   /* ohne Referenz gibt es keine Brücke */
  const F=c.farben, ref=o.referenz, ref2=o.referenz2;
  zeigen(c,o,'gesamt',true);
  /* Höhe in Zeilen: Summen oben (_to), Zeilen, AC, darunter Gesamtabweichungen (_st) */
  restzeilen(c,o,"datum._H/(ckF*1.22)-1.8-(isValid(datum._tr2) ? 2 : 1)-(datum._H > ckF*17 ? (isValid(datum._tr2) ? 3.3 : 1.7) : 0)-(datum._dif ? 1 : 0)",true);
  /* Weicht die gelieferte Summe von den Zeilen ab, schließt eine eigene Zeile die Brücke */
  c.calc('_em','datum._dif && datum._i === datum._nz ? [0,1] : [0]').roh({flatten:['_em'],as:['_dz']}).calc('_i','datum._i+datum._dz').calc('_nz','datum._nz+(datum._dif ? 1 : 0)').calc('_rest','datum._rest && !datum._dz').calc('_k',`datum._dz ? ${lit(o.sprache==='en'?'Difference':'Differenz')} : datum._k`).calc('_off','datum._dz ? 0 : datum._off'); for(const f of ['_v','_r','_r2']) c.calc(f,`datum._dz ? null : datum.${f}`);
  c.calc('_h2','isValid(datum._tr2)').calc('_to','datum._h2 ? 2 : 1').calc('_st','datum._H > ckF*17 ? (datum._h2 ? 3.3 : 1.7) : 0');
  c.calc('_em','datum._i === 1 ? (datum._h2 ? [-2,-1,1,2] : [-1,1,2]) : [1]').roh({flatten:['_em'],as:['_e']}).calc('_rest','datum._e === 1 && datum._rest');
  c.calc('_v','datum._e === 1 ? datum._v : datum._e === 2 ? datum._tv : null').calc('_r','datum._e === 1 ? datum._r : datum._e === -2 ? null : datum._tr').calc('_r2','datum._e === 1 ? datum._r2 : datum._tr2');
  c.calc('_k',`datum._e === 1 ? datum._k : datum._e === 2 ? 'AC' : datum._e === -1 ? ${lit(ref)} : ${lit(ref2||'')}`).calc('_off','datum._e === 1 ? datum._off : 0').calc('_fett','datum._e !== 1').calc('_ber','datum._rest || datum._e !== 1 || datum._dz').calc('_dz','datum._e === 1 ? datum._dz : 0'); abwRest(c); c.calc('_d','datum._dz ? datum._dv : datum._d');
  c.calc('_rh','min(datum._H/(datum._to+datum._nz+1.8+datum._st), ckF*5)').calc('_o','ckO+datum._kopfH').calc('_y','datum._o+datum._rh*(datum._e === -2 ? 0.5 : datum._e === -1 ? datum._to-0.5 : datum._e === 1 ? datum._to+datum._i-0.1 : datum._to+datum._nz+1.3)').calc('_bh','datum._rh*0.7').calc('_yu','datum._o+datum._rh*(datum._to+datum._nz+1.8)');
  c.calc('_mv','datum._dz ? datum._dv : datum._e === 1 ? (isValid(datum._v) ? datum._v : 0)-(isValid(datum._r) ? datum._r : 0) : 0').fenster([['sum','_mv','_lv']],{sort:[{field:'_i'},{field:'_e'}],frame:[null,0]});
  c.calc('_bis','datum._e === 1 ? (isValid(datum._tr) ? datum._tr : 0)+datum._lv : datum._e === 2 ? datum._v : datum._e === -1 ? datum._r : datum._r2').calc('_von','datum._e === 1 ? datum._bis-datum._mv : 0');
  CKD.br(c,'datum._v','datum._r');
  c.calc('_hi','max(0, datum._von, datum._bis, datum._v, datum._r)').calc('_lo','min(0, datum._von, datum._bis, datum._v, datum._r)').calc('_aw','max(datum._hi, -datum._lo)').calc('_am','abs(datum._mv)').calc('_z1','datum._e === 1 ? max(0, datum._v, datum._r) : 0').calc('_z2','datum._e === 1 ? min(datum._von, datum._bis) : null').calc('_kl','length(datum._k)*(datum._fett ? 1.08 : 1)');
  c.agg([['max','_hi','_mx'],['min','_lo','_mn'],['max','_aw','_amax'],['max','_am','_dmaxa'],['max','_br','_brch'],['max','_z1','_zh'],['min','_z2','_zl'],['max','_kl','_klm']]).zahlenformat();
  c.calc('_tw',`datum._e === 1 ? ${c.fW('datum._v')} : ${c.fW('datum._bis')}`).calc('_tr1',c.fW('datum._r')).calc('_td',`datum._dz || isValid(datum._v) || isValid(datum._r) ? ${c.fD('datum._mv')} : ''`).calc('_l1','max(length(datum._tw)*(datum._fett ? 1.08 : 1), datum._e === 1 ? length(datum._tr1) : 0)').calc('_l2','length(datum._td)').calc('_ga',c.fD('datum._tv-datum._tr')).calc('_gb',c.fD('datum._tv-datum._tr2')).agg([['max','_l1','_l1m'],['max','_l2','_l2m']]);
  c.calc('_ra','isValid(datum._tr) ? datum._tr : null').calc('_tr','datum._tr1'); const wp='datum._e > 0'; nadelmass(c,o,wp); c.calc('_tp',"datum._dz ? '' : datum._tp");
  c.calc('_bw1',`datum._l1m*${KB}+ckF*0.8`).calc('_bw2',`datum._l2m*${KB}+ckF*0.8`).calc('_X0',`ckP+min(datum._klm*${KB}+ckF*0.8, width*0.34)`).calc('_W','width-ckP-datum._X0');
  c.calc('_zp','datum._W > datum._bw1+2*datum._bw2+datum._bw3+datum._bw4+ckF*12').calc('_Wr','datum._zp ? max(datum._bw3+datum._bw4+ckF*3, datum._W*0.25) : 0').calc('_lz','datum._W > datum._bw1+datum._bw2+ckF*4');
  c.calc('_fl','datum._mn < 0 && datum._lz ? max(datum._bw1, datum._bw2) : ckF*0.2').calc('_fr','datum._lz ? max(datum._bw1, datum._bw2) : ckF*0.3').calc('_u','max(0, datum._W-datum._Wr-(datum._zp ? ckF : 0)-datum._fl-datum._fr)/max(1e-9, datum._mx-datum._mn)').calc('_x0','datum._X0+datum._fl-datum._mn*datum._u'); nadelraum(c);
  c.calc('_zb','datum._zh*datum._u+datum._bw1+datum._bw2 < datum._zl*datum._u');   /* Balken je Zeile nur, wenn die Kaskade frei daneben liegt */
  c.tipp([['Kategorie','datum._k','text'],['AC','datum._v'],[ref,'datum._r'],['Δ'+ref,'datum._d','delta'],['Δ'+ref+' %','datum._p','prozent']].concat(ref2?[[ref2,'datum._r2']]:[]));
  const X=v=>`datum._x0+(${v})*datum._u`, eins='datum._i === 1 && datum._e === 1', T=e=>`datum._e === ${e} && isValid(datum._bis)`, yb={y:'datum._y-datum._bh/2', y2:'datum._y+datum._bh/2'}, end='datum._st > 0 ? datum._yu : datum._yu-datum._rh*0.5';
  trennlinien(c,'width-ckP');
  /* Bezugslinien der Summen */
  if(ref2) c.linie({...EINS, name:'lot_referenz2', wenn:T(-2), x:X('datum._bis'), y:'datum._y', y2:`datum._st > 0 ? datum._yu+datum._rh*2.35 : datum._yu-datum._rh*0.5`, farbe:F.linie});
  c.linie({...EINS, name:'lot_referenz', wenn:T(-1), x:X('datum._bis'), y:'datum._y', y2:`datum._st > 0 ? datum._yu+datum._rh*0.65 : datum._yu-datum._rh*0.5`, farbe:F.linie});
  c.linie({...EINS, name:'lot_ist', wenn:T(2)+' && datum._st > 0', x:X('datum._bis'), y:'datum._y', y2:`datum._yu+datum._rh*(datum._h2 ? 2.35 : 0.65)`, farbe:F.linie});
  c.achse(ref,{...EINS, name:'referenzachse', wenn:T(-1), senkrecht:true, x:X('datum._bis'), y:'datum._y+datum._bh/2', y2:'datum._o+datum._rh*(datum._to+datum._nz+0.5)'});
  c.linie({...EINS, name:'verbinder', wenn:'datum._e === 1', x:X('datum._i === datum._nz && isValid(datum._tv) ? datum._tv : datum._bis'), y:'datum._y', y2:'datum._y+datum._rh*(datum._i < datum._nz ? 1 : 1.4)', farbe:F.linie, dicke:0.8});
  if(ref2) c.szenario(ref2,{name:'summe_referenz2', wenn:T(-2), x:X('0'), x2:X('datum._bis'), ...yb}); c.szenario(ref,{name:'summe_referenz', wenn:T(-1), x:X('0'), x2:X('datum._bis'), ...yb}); c.szenario('AC',{name:'summe_ist', wenn:T(2), x:X('0'), x2:X('datum._bis'), ...yb});
  paar(c,o,'datum._e === 1 && datum._zb',X);
  c.flaeche({name:'schritte', wenn:'datum._e === 1 && datum._mv !== 0', x:X('datum._von'), x2:X('datum._bis')+'+(datum._mv > 0 ? 1 : -1)*max(0, 1-abs(datum._mv)*datum._u)', ...yb, fuell:c.urteil('datum._mv')});
  c.flaeche({...EINS, name:'freiraum', wenn:T(-1)+' && datum._lz && datum._bis >= 0', x:X('datum._bis')+'+ckF*0.35', x2:X('datum._bis')+`+ckF*0.45+length(datum._tw)*ckF*0.61`, y:'datum._y-ckF*0.55', y2:'datum._y+ckF*0.55', fuell:F.grund});
  c.schrift({name:'summen', wenn:'datum._e !== 1 && datum._lz && isValid(datum._bis)', align:E("datum._bis < 0 ? 'right' : 'left'"), x:X('datum._bis')+'+(datum._bis < 0 ? -1 : 1)*ckF*0.4', y:'datum._y', text:'datum._tw', fett:true});
  /* Schritt-Zahl neben dem Schritt, nie über Nulllinie oder Referenzachse; weißer Grund gegen die dünnen Bezugslinien */
  c.calc('_sw',`length(datum._td)*${KB}`); zahlplatz(c,'s',X,'datum._von','datum._bis','datum._sw','datum._x0','datum._X0',`(isValid(datum._ra) ? ${X('datum._ra')} : -1e6)`); c.calc('_li','datum._lis').calc('_sx','datum._lxs');
  const sw='datum._e === 1 && datum._lz';
  c.flaeche({...EINS, name:'freiraum', wenn:sw, x:'datum._li ? datum._sx-datum._sw : datum._sx', x2:'datum._li ? datum._sx : datum._sx+datum._sw', y:'datum._y-ckF*0.5', y2:'datum._y+ckF*0.5', fuell:F.grund});
  c.schrift({name:'schrittwerte', wenn:sw, align:E("datum._li ? 'right' : 'left'"), x:'datum._sx', y:'datum._y', text:'datum._td'});
  /* Gesamtabweichungen unter dem Ist */
  const gesamt=(e,r,t,v,sz)=>{ const w=`datum._e === ${e} && datum._st > 0 && isValid(datum._tv) && isValid(datum.${r})`, y=`datum._yu+datum._rh*${v}`, m=`clamp((${X('datum._tv')}+${X('datum.'+r)})/2, datum._X0+length(datum.${t})*ckF*0.3, width-ckP-length(datum.${t})*ckF*0.3)`;
    c.flaeche({...EINS, name:'gesamt', wenn:w+` && datum._tv !== datum.${r}`, x:X('datum._tv'), x2:X('datum.'+r), y:y+'+datum._rh*0.35', y2:y+'+datum._rh*0.65', fuell:c.urteil(`(datum._tv-datum.${r})`)});
    c.flaeche({...EINS, name:'freiraum', wenn:w, x:`${m}-length(datum.${t})*ckF*0.3`, x2:`${m}+length(datum.${t})*ckF*0.3`, y:y+'+datum._rh*1.2-ckF*0.5', y2:y+'+datum._rh*1.2+ckF*0.5', fuell:F.grund});
    c.schrift({...EINS, name:'gesamtwert', wenn:w, x:m, y:y+'+datum._rh*1.2', text:'datum.'+t, fett:true});
    ellipse(c,{wenn:w+` && indexof(split(ckHervor, '|'), ${lit('Δ'+sz)}) >= 0`, x:`${m}-length(datum.${t})*ckF*0.29`, y:y+'+datum._rh*1.2', text:'datum.'+t}); };
  gesamt(2,'_r','_ga',0,ref); if(ref2) gesamt(2,'_r2','_gb',1.65,ref2);
  c.linie({...EINS, name:'nulllinie', wenn:'datum._e === 2', x:X('0'), y:'datum._o', y2:'datum._y+datum._rh*0.5', dicke:E('max(1, ckF*0.12)')});
  /* Δ% */
  c.achse(ref,{...EINS, senkrecht:true, wenn:'datum._zp && '+eins, x:'datum._xp', y:'datum._y-datum._rh*0.5', y2:'datum._yu'}); nadeln(c,o,{wenn:wp});
  c.schrift({...EINS, name:'kopf', wenn:'datum._zp && '+eins, x:'datum._xp', y:'datum._y-datum._rh*0.5-ckF*0.7', text:lit('Δ'+ref+' %'), farbe:F.leise});
  c.schrift({name:'zeilen', align:'left', x:'ckP', y:'datum._y', text:'datum._k', breite:'datum._X0-ckP-ckF*0.5', fett:FETT});
  /* Pfeil: Summe der Referenz, erster Balken, erster Schritt oder erste Nadel */
  pfeil(c,{wenn:`(ckPfeil === 'ref' && datum._e === -1 || ${eins} && (ckPfeil === 'wert' && datum._zb || ckPfeil === 'abw' && datum._lz || ckPfeil === 'prozent' && datum._zp))`, y:"ckPfeil === 'ref' || ckPfeil === 'abw' ? datum._y+ckF*0.75 : datum._y-datum._bh/2-1", x:`ckPfeil === 'ref' ? ckP+ckF*(length(datum._k)*0.72+1) : ckPfeil === 'wert' ? ${X('datum._v')} : ckPfeil === 'abw' ? ${X('min(datum._von, datum._bis)')}-(datum._d < 0 ? datum._bw2 : 0)-ckF*0.8 : datum._xp+(datum._p < 0 ? min(-ckF*3, datum._pk*datum._ur) : max(ckF*3, datum._pk*datum._ur))`});
  klick(c); c.legende=['AC',ref].concat(ref2?[ref2]:[]);
}
const wann=(w,o)=>w+(o.referenz?`, ${o.referenz}`:'')+(o.referenz2?`, ${o.referenz2}`:'')+(o.referenz?`, Δ${o.referenz}, Δ${o.referenz} %`:'');
const T=(de,en,f)=>({de:['DataKitchen Inc.',de,f],en:['DataKitchen Inc.',en,f]}), U=['Umsatz in Mio. EUR','Net sales in EUR m'];
const FIL=[['Hamburg',182,165,158],['Berlin',164,171,150],['München',151,138,143],['Köln',96,92,99],['Frankfurt',88,71,76],['Stuttgart',61,68,64],['Leipzig',47,44,39],['Düsseldorf',42,58,55],['Dresden',33,31,34],['Bremen',28,27,23],['Hannover',24,33,30],['Nürnberg',19,18,21],['Übrige Filialen',74,69,71]];
const filDaten=o=>FIL.map(([k,ac,pl,py])=>({k,ac,ref:o.referenz==='PY'?py:pl,ref2:o.referenz2==='PY'?py:pl}));
const BR=[['Hamburg',182,150,171],['Berlin',134,160,171],['München',121,128,143],['Köln',96,92,99],['Frankfurt',58,81,146],['Stuttgart',61,58,44],['Leipzig',47,44,39],['Düsseldorf',42,38,55],['Dresden',33,31,34],['Bremen',28,17,19],['Übrige Filialen',74,69,58]];
const brDaten=o=>BR.map(([k,ac,pl,py])=>({k,ac,ref:o.referenz==='PY'?py:pl,ref2:o.referenz2==='PY'?py:pl}));
const restFelder=o=>strukturFelder(o).map(f=>f.rolle==='k'?Object.assign({},f,{info:'Zeile, z. B. Filiale. „=“ am Anfang liefert die Summe. Namen, die mit dem Wort Rest, Übrige, Sonstige, Andere oder Other(s) beginnen, bleiben unten; der Parameter ckRest nennt die Restzeile sonst genau. ckHervor: Namen getrennt mit „|“.'}):f);
CKD.typ('balken-rest',{gruppe:'struktur',name:{de:'Balken mit Rest und Summe',en:'Bars with remainder and total'},info:{de:'Ist vor Referenz, Δ und Δ%, Trennlinien, Restzeile unten und Summenzeile. Sortierbar nach Wert, Δ oder Δ%.',en:'Actual in front of the reference, Δ and Δ%, separator lines, remainder at the bottom and a total row. Sort by value, Δ or Δ%.'},
  felder:restFelder,vorgabe:{referenz:'PL',sortierung:'abw'},beispiel:filDaten,titel:T(U[0],U[1],o=>`2026 AC, ${o.referenz}, Δ${o.referenz}, Δ${o.referenz} %`),bau:balkenRest});
CKD.typ('bruecke-balken',{gruppe:'struktur',name:{de:'Balken mit Abweichungsbrücke',en:'Bars with variance bridge'},info:{de:'Von der Summe der Referenz über die Schritte je Zeile zur Summe Ist, daneben Ist gegen Referenz und Δ%. Alles auf einer Skala.',en:'From the reference total through one step per row to the actual total, with actual against reference and Δ%. Everything on one scale.'},
  felder:restFelder,vorgabe:{referenz:'PY',referenz2:'PL'},beispiel:brDaten,titel:T(U[0],U[1],o=>`2026 AC, ${o.referenz}${o.referenz2?', '+o.referenz2:''}, Δ${o.referenz}, Δ${o.referenz} %`),bau:brueckeBalken});

/* --- Zwei GuV-Kaskaden nebeneinander, Δ und Δ% ---
   Art am Zeichen vor dem Namen: 1 „+“, 2 „-“, 3 „=“, 4 „%“, 0 ohne. Ist und Referenz werden getrennt gerechnet */
function guvKaskaden(c,o){
  const F=c.farben, ref=o.referenz||'', wert=o.wert, fc=c.hat('fc'), S=['_v','_yt','_r'];
  const AUFWAND={AC:'#7A7A7A',PY:'#DADADA',PL:'#F0F0F0'};   /* Aufwand heller als Ertrag */
  zeigen(c,o,'abw'); c.param('ckKopfReferenz',o.kopfReferenz||ref); c.param('ckKopfWert',o.kopfWert||(fc?'AC&FC':wert)); if(fc){ c.param('ckKopfBisher',o.kopfBisher||'YTD'); c.param('ckKopfJahr',o.kopfJahr||(o.sprache==='en'?'Year':'Jahr')); }
  c.text('_kq','k').calc('_kq','trim(datum._kq)').calc('_z','slice(datum._kq, 0, 1)').calc('_a',"datum._z === '=' ? 3 : datum._z === '+' ? 1 : datum._z === '-' || datum._z === '−' || datum._z === '–' ? 2 : datum._z === '%' ? 4 : 0").calc('_k','datum._a > 0 ? trim(slice(datum._kq, 1)) : datum._kq');
  c.zahl('_yt','ac'); if(fc) c.zahl('_fw','fc'); else c.calc('_fw','null'); c.calc('_v','isValid(datum._yt) || isValid(datum._fw) ? (isValid(datum._yt) ? datum._yt : 0)+(isValid(datum._fw) ? datum._fw : 0) : null');
  /* Margen: AC und FC lassen sich nicht addieren, dann aus den Summen rechnen. Geliefert als Anteil wie aus DAX */
  if(fc) c.calc('_v','datum._a === 4 && isValid(datum._yt) && isValid(datum._fw) ? null : datum._v');
  if(ref) c.zahl('_r','ref'); else c.calc('_r','null');
  S.forEach(f=>c.calc(f,`datum._a === 4 && isValid(datum.${f}) ? datum.${f}*100 : datum.${f}`));
  c.fenster([['row_number',null,'_q']]);
  /* Bestandteile: alle Posten ohne Zeichen vor einer „+“- oder „-“-Zeile. Sie zählen nie zusätzlich ins Ergebnis.
     Ausnahme: Zeilen ganz oben, die mehr als das 1,15-fache der folgenden Zeile mit Zeichen haben („Umsatz“ vor „- Material“), sind selbst Ertrag */
  c.calc('_sg','datum._a > 0 && datum._a < 4 ? 1 : 0').fenster([['sum','_sg','_bl']],{sort:[{field:'_q'}],frame:[null,0]}).calc('_bl','datum._bl-datum._sg').calc('_ba','datum._sg ? datum._a : 0').calc('_gw','isValid(datum._v) ? abs(datum._v) : isValid(datum._r) ? abs(datum._r) : 0').calc('_x0','datum._sg ? datum._gw : 0').agg([['max','_ba','_ba'],['max','_x0','_sw']],['_bl']);
  c.calc('_x1','datum._a === 0 && datum._bl === 0 && datum._sw > 0 && datum._gw > 1.15*datum._sw ? 0 : 1').fenster([['sum','_x1','_oben']],{sort:[{field:'_q'}],frame:[null,0]}).calc('_teil','datum._a === 0 && (datum._ba === 1 || datum._ba === 2) && datum._oben > 0');
  c.calc('_nu','datum._teil ? 1 : 0').agg([['sum','_nu','_nu']],['_bl']).calc('_zw','datum._nu > 0 && datum._sg === 1 && datum._a < 3');
  S.forEach(f=>c.calc('_x0','datum._teil ? datum.'+f+' : null').agg([['sum','_x0','_t'+f],['valid','_x0','_g'+f]],['_bl']).calc(f,`datum._zw && !isValid(datum.${f}) && datum._g${f} > 0 ? datum._t${f} : datum.${f}`));
  c.calc('_vz','(datum._teil ? datum._ba : datum._a) === 2 ? -1 : 1');   /* Wirkung auf das Ergebnis */
  /* Aufwand negativ geliefert: alle „-“-Zeilen samt Bestandteilen in allen Szenarien umdrehen, danach heißt positiv überall Aufwand */
  c.calc('_x0','datum._a === 2 ? datum._v : null').calc('_x1','datum._a === 2 ? datum._r : null').agg([['sum','_x0','_s0'],['valid','_x0','_n0'],['sum','_x1','_s1']]).calc('_dreh','datum._vz === -1 && (datum._n0 > 0 ? datum._s0 : datum._s1) < 0 ? -1 : 1');
  S.forEach(f=>c.calc(f,`isValid(datum.${f}) ? datum.${f}*datum._dreh : null`).calc('_t'+f,`datum._t${f}*datum._dreh`));
  /* Forecast enthalten? Je Zeile, Ergebnisse erben von den Zeilen darüber */
  c.calc('_fe','isValid(datum._fw) && datum._fw !== 0 ? 1 : 0').agg([['max','_fe','_x0']],['_bl']).calc('_fe','datum._zw ? datum._x0 : datum._fe');
  /* Posten und Summenzeile passen nicht zusammen: Die Summenzeile gilt, die Lücke steht als eigene Zeile darüber */
  spiel(c,'datum._a === 4 ? null : datum._v','datum._a === 4 ? null : datum._r'); S.forEach(f=>c.calc('_x'+f,`datum._zw && isValid(datum.${f}) && datum._g${f} > 0 ? datum.${f}-datum._t${f} : null`));
  c.calc('_em','datum._zw && max(abs(datum._x_v), abs(datum._x_r)) > datum._tol*(datum._nu+1) ? [1,0] : [0]').roh({flatten:['_em'],as:['_lu0']}).calc('_luecke','datum._lu0 === 1');
  S.forEach(f=>c.calc(f,`datum._luecke ? datum._x${f} : datum.${f}`));
  c.calc('_k',`datum._luecke ? ${lit(o.sprache==='en'?'Items ≠ total':'Posten ≠ Summe')} : datum._k`).calc('_a','datum._luecke ? 0 : datum._a').calc('_sg','datum._luecke ? 0 : datum._sg').calc('_teil','datum._teil || datum._luecke').calc('_zw','datum._zw && !datum._luecke').calc('_q','datum._luecke ? datum._q-0.5 : datum._q').calc('_off','datum._luecke ? 0 : datum._off').calc('_fe','datum._luecke ? (datum._x_v !== datum._x_yt ? 1 : 0) : datum._fe');
  S.forEach(f=>c.calc('_c'+f,`datum._a > 2 || datum._teil || !isValid(datum.${f}) ? null : datum._vz*datum.${f}`));
  /* Umsatz als Basis der Marge: die erste „=“-Zeile, wenn davor kein Aufwand steht, sonst die Erträge vor dem ersten Aufwand */
  c.calc('_x0','datum._a === 2 || datum._a === 0 && !datum._teil && datum._v < 0 ? datum._q : null').calc('_x1','datum._a === 3 ? datum._q : null').agg([['min','_x0','_qa'],['valid','_x0','_na'],['min','_x1','_qs'],['valid','_x1','_ne']]).calc('_uz','datum._ne > 0 && (datum._na === 0 || datum._qs < datum._qa) ? datum._q === datum._qs : datum._a < 3 && !datum._teil && (datum._na === 0 || datum._q < datum._qa)');
  /* Laufende Summe _l…: Ergebniszeilen mit Wert setzen neu auf, ohne Wert werden sie gerechnet. Bestandteile laufen im Block ab dem Stand davor */
  const lauf=(f,q)=>c.calc('_mv',`isValid(datum._c${f}) ? datum._c${f} : 0`).calc('_s1',`datum._a === 3 && isValid(datum.${f}) ? 1 : 0`).fenster([['sum','_mv','_lv'],['sum','_s1','_bk']],{sort:[{field:q}],frame:[null,0]}).calc('_ax',`datum._s1 ? datum.${f}-datum._lv : 0`).agg([['sum','_ax','_ver']],['_bk']).calc('_l'+f,'datum._lv+datum._ver')
    .agg([['valid',f,'_da'+f]]).calc(f,`datum._a === 3 && !isValid(datum.${f}) && datum._da${f} > 0 ? datum._l${f} : datum.${f}`);
  S.forEach(f=>lauf(f,'_q')); c.fenster([['sum','_fe','_fs']],{sort:[{field:'_q'}],frame:[null,0]}).calc('_fe','datum._a > 2 ? (datum._fs > 0 ? 1 : 0) : datum._fe');
  for(const f of ['_v','_r']) c.calc('_x0',`datum._uz && isValid(datum.${f}) ? (datum._a === 3 ? 1 : datum._vz)*datum.${f} : 0`).agg([['sum','_x0','_um'+f]]);
  /* Zu viele Zeilen: erst ohne Bestandteile und Margen, dann die kleinsten Posten je Abschnitt zusammen, zuletzt nur Ergebnisse */
  c.calc('_kopfH','height > ckF*11 ? ckF*1.7 : 0').calc('_H','height-ckP-ckO-datum._kopfH').calc('_m','max(2, floor(datum._H/(ckF*1.2)))').agg([['count',null,'_n0']]).calc('_eng','datum._n0 > datum._m').filter('!datum._eng || !datum._teil && datum._a !== 4').calc('_zw','datum._zw && !datum._eng');
  c.agg([['count',null,'_n1']]).calc('_eg','datum._a === 3 ? 1 : 0').calc('_po','1-datum._eg').fenster([['sum','_eg','_ab']],{sort:[{field:'_q'}],frame:[null,0]}).calc('_ab','datum._ab-datum._eg');
  c.calc('_gr','-max(abs(datum._v), abs(datum._r))').fenster([['row_number',null,'_dr']],{groupby:['_eg'],sort:[{field:'_gr'},{field:'_q'}]}).agg([['sum','_eg','_ns']]).agg([['max','_po','_hp']],['_ab']).fenster([['row_number',null,'_f1']],{groupby:['_ab','_eg'],sort:[{field:'_q'}]}).calc('_f1','datum._eg === 0 && datum._f1 === 1 ? 1 : 0').agg([['sum','_f1','_nb']]);
  c.calc('_kz','datum._m-datum._ns-datum._nb').calc('_voll','datum._eng && datum._n1 > datum._m').filter('!datum._voll || datum._eg === 1 || datum._kz >= 0').calc('_w0','datum._voll && datum._eg === 0 && datum._dr > datum._kz ? 1 : 0').agg([['sum','_w0','_wb']],['_ab']).calc('_weg','datum._w0 === 1 && datum._wb > 1 ? 1 : 0');
  c.agg([['count',null,'_zc'],['min','_off','_zoff'],['max','_fe','_zfe']].concat(S.flatMap(f=>[['sum','_c'+f,'_s'+f],['valid','_c'+f,'_n'+f]])),['_ab','_weg']).fenster([['row_number',null,'_ze']],{groupby:['_ab','_weg'],sort:[{field:'_q'}]}).filter('datum._weg === 0 || datum._ze === 1').calc('_rest','datum._weg === 1');
  S.forEach(f=>c.calc(f,`datum._rest ? (datum._n${f} > 0 ? datum._s${f} : null) : datum.${f}`).calc('_c'+f,`datum._rest ? datum.${f} : datum._c${f}`));
  c.calc('_k',`datum._rest ? ${lit(c.t.rest)}+' ('+datum._zc+')' : datum._k`).calc('_a','datum._rest ? 0 : datum._a').calc('_vz','datum._rest ? 1 : datum._vz').calc('_off','datum._rest ? datum._zoff : datum._off').calc('_fe','datum._rest ? datum._zfe : datum._fe').calc('_ber','datum._rest || datum._luecke');
  const neu=()=>c.fenster([['row_number',null,'_i']],{sort:[{field:'_ab'},{field:'_eg'},{field:'_weg'},{field:'_q'}]}).agg([['count',null,'_n']]); neu(); c.filter('datum._n-datum._i < datum._m'); neu();
  S.forEach(f=>lauf(f,'_i').calc('_x0',`datum._teil && isValid(datum.${f}) ? datum._vz*datum.${f} : 0`).fenster([['sum','_x0','_x1']],{groupby:['_bl'],sort:[{field:'_i'}],frame:[null,0]}).calc('_l'+f,`datum._l${f}+(datum._teil ? datum._x1 : 0)`).calc('_b'+f,`datum._a === 3 ? 0 : datum._l${f}-(datum._teil ? datum._x0 : datum._mv)`)
    /* Verbinder: Bleibt bis zur Summe nur Rundungsspiel, führt er genau auf ihr Ende */
    .calc('_x0','datum._a === 3 || datum._zw ? 1 : 0').fenster([['lead','_l'+f,'_x1',1],['lead','_x0','_x2',1]],{sort:[{field:'_i'}]}).calc('_w'+f,`datum._x2 === 1 && isValid(datum._x1) && abs(datum._x1-datum._l${f}) <= datum._tol*datum._n ? datum._x1 : datum._l${f}`));
  /* Marge in Prozent = letztes Ergebnis durch Umsatz */
  c.calc('_e3','datum._a === 3 ? 1 : 0').fenster([['sum','_e3','_eb']],{sort:[{field:'_i'}],frame:[null,0]});
  for(const f of ['_v','_r']) c.calc('_x0',`datum._a === 3 ? datum.${f} : null`).agg([['max','_x0','_le']],['_eb']).calc(f,`datum._a !== 4 || isValid(datum.${f}) ? datum.${f} : datum._eb > 0 && datum._um${f} !== 0 ? datum._le/datum._um${f}*100 : null`);
  c.calc('_q4','datum._a === 4'); abw(c); c.calc('_d','datum._q4 ? null : datum._d').calc('_p','datum._q4 ? null : datum._p').calc('_du','datum._d*datum._vz').agg([['max','_fe','_hfc']]).calc('_fc',fc?'datum._fe === 1':'false').calc('_fett','datum._a === 3 || datum._zw');
  /* Zeilenhöhe: nach jedem Ergebnis etwas Luft, wenn die Höhe reicht */
  c.fenster([['lag','_a','_va',1]],{sort:[{field:'_i'}]}).calc('_lu','datum._i > 1 && (datum._va === 3 || datum._va === 4) && !datum._q4 ? 1 : 0').fenster([['sum','_lu','_ls']],{sort:[{field:'_i'}],frame:[null,0]}).agg([['sum','_lu','_ln']]).calc('_lf','datum._H/(datum._n+datum._ln*0.35) > ckF*1.2 ? 0.35 : 0').calc('_rh','min(datum._H/(datum._n+datum._ln*datum._lf), ckF*4)').calc('_o','ckO+datum._kopfH').calc('_y','datum._o+datum._rh*(datum._i-0.5+datum._ls*datum._lf)').calc('_bh','datum._rh*0.7').calc('_unt','datum._o+datum._rh*(datum._n+datum._ln*datum._lf)');
  c.fenster([['lead','_y','_yn',1]],{sort:[{field:'_i'}]}).calc('_yt1','datum._teil ? datum._y : null').agg([['min','_yt1','_yb']],['_bl']);
  /* Bisher schon mehr als das Jahr ergibt: der Forecast nimmt wieder etwas weg (_ue, bis _ye) */
  c.calc('_ue','datum._fc && !datum._q4 && isValid(datum._yt) && isValid(datum._v) && datum._yt*datum._v >= 0 && abs(datum._yt) > abs(datum._v)').calc('_ye','datum._ue ? datum._b_v+(datum._a === 3 ? 1 : datum._vz)*datum._yt : datum._l_v');
  /* Maße */
  CKD.br(c,'datum._q4 ? null : datum._v','datum._q4 ? null : datum._r');
  const x4=e=>`datum._q4 ? null : ${e}`; c.calc('_hi',x4('max(0, datum._l_v, datum._b_v, datum._ye, datum._l_r, datum._b_r)')).calc('_hj',x4('isValid(datum._r) ? max(0, datum._l_r, datum._b_r) : 0')).calc('_lo',x4('min(0, datum._l_v, datum._b_v, datum._ye, datum._l_r, datum._b_r)')).calc('_aw',x4('max(abs(datum._v), abs(datum._r))')).calc('_kl','length(datum._k)*(datum._fett ? 1.08 : 1)').calc('_rg','isValid(datum._r) ? 1 : 0');
  c.agg([['max','_hi','_mx'],['min','_lo','_mn'],['max','_aw','_amax'],['max','_d','_dx'],['min','_d','_dn'],['max','_br','_brch'],['max','_kl','_klm'],['max','_rg','_hr'],['max','_hj','_mxr']]).calc('_dx','max(0, datum._dx)').calc('_dn','min(0, datum._dn)').calc('_dmaxa','max(datum._dx, -datum._dn)').zahlenformat().calc('_mx','datum._mx-datum._mn > 0 ? datum._mx : 1').calc('_mxr','datum._mxr-datum._mn > 0 ? datum._mxr : datum._mx');
  const proz=v=>`(isValid(${v}) ? ${c.fmt(v,"',.0f'")}+'%' : '')`;
  c.calc('_tw',`datum._q4 ? ${proz('datum._v')} : ${c.fW('datum._v')}`).calc('_tr',`datum._q4 ? ${proz('datum._r')} : ${c.fW('datum._r')}`).calc('_ty',fc?`datum._q4 ? '' : ${c.fW('datum._yt')}`:"''").calc('_tw',`datum._tw+(${fc?"width > ckF*45 && datum._fc && isValid(datum._yt) && (datum._ue || datum._yt*datum._v < 0)":'false'} ? ' ('+${fc?'ckKopfBisher':"''"}+' '+datum._ty+')' : '')`).calc('_td',c.fD('datum._d')).calc('_l1','length(datum._tw)*(datum._fett ? 1.08 : 1)').calc('_l2','length(datum._td)*(datum._fett ? 1.08 : 1)').calc('_l5','datum._d < 0 ? datum._l2 : 0').calc('_l0','length(datum._tr)*(datum._fett ? 1.08 : 1)').agg([['max','_l1','_l1m'],['max','_l0','_l0m'],['max','_l2','_l2m'],['max','_l5','_l5m']]).calc('_l1m','max(datum._l1m, datum._l0m)');
  const wp='!datum._q4'; nadelmass(c,o,wp);
  c.calc('_bw1',`datum._l1m*${KB}+ckF*0.8`).calc('_bw2',`datum._l2m*${KB}+ckF*0.8`).calc('_bw5',`datum._l5m*${KB}+ckF*0.8`).calc('_ein','ckF*1.3').calc('_X0',`ckP+min(min(datum._klm*0.57, datum._klm*0.5+1.2)*ckF+datum._ein+ckF*0.7, width*(width < ckF*32 ? 0.42 : 0.34))`).calc('_W','width-ckP-datum._X0');
  c.calc('_za','datum._hr === 1 && datum._W > datum._bw1+2*datum._bw2+ckF*6').calc('_zr','datum._za && datum._W > 2*datum._bw1+2*datum._bw2+ckF*15').calc('_zp','datum._zr && datum._W > 2*datum._bw1+2*datum._bw2+datum._bw3+datum._bw4+ckF*17').calc('_lz','datum._W > datum._bw1+ckF*3');
  c.calc('_Wr','datum._zp ? max(datum._bw3+datum._bw4+ckF*3, datum._W*0.19) : 0').calc('_np','datum._zr ? 2 : 1').calc('_fl','datum._mn < 0 && datum._lz ? datum._bw1 : 0').calc('_fr','datum._lz ? datum._bw1 : ckF*0.3').calc('_dl','datum._za ? (datum._dn < 0 ? datum._bw5 : ckF*0.4) : 0').calc('_dr','datum._za ? datum._bw2 : 0');
  c.calc('_u','max(0, datum._W-datum._Wr-datum._np*(datum._fl+datum._fr)-datum._dl-datum._dr-ckF*0.8*((datum._zr ? 1 : 0)+(datum._za ? 1 : 0)+(datum._zp ? 1 : 0)))/max(1e-9, datum._mx-datum._mn+(datum._zr ? datum._mxr-datum._mn : 0)+(datum._za ? datum._dx-datum._dn : 0))');
  /* Gleicher Maßstab, aber jede Kaskade nur so breit wie nötig */
  c.calc('_pw','datum._fl+datum._fr+(datum._mx-datum._mn)*datum._u').calc('_pr','datum._zr ? datum._fl+datum._fr+(datum._mxr-datum._mn)*datum._u+ckF*0.8 : 0').calc('_xr','datum._X0+datum._fl-datum._mn*datum._u').calc('_xv','datum._xr+datum._pr').calc('_xa','datum._X0+datum._pw+datum._pr+ckF*0.8+datum._dl-datum._dn*datum._u'); nadelraum(c);
  c.tipp([['Kategorie','datum._k','text'],[fc?'AC+FC':wert,'datum._v']].concat(fc?[['AC','datum._yt']]:[],ref?[[ref,'datum._r'],['Δ'+ref,'datum._d','delta'],['Δ'+ref+' %','datum._p','prozent']]:[]));
  const yb={y:'datum._y-datum._bh/2', y2:'datum._y+datum._bh/2'}, eins='datum._i === 1', aufw='(datum._vz < 0 || datum._a === 0 && !datum._teil && datum._v < 0)';
  /* Beschriftung links, Zeichen davor, Linie über jedem Ergebnis */
  c.linie({...EINS, name:'summenstrich', wenn:'datum._a === 3 && datum._i > 1', x:'ckP', x2:'width-ckP', y:'datum._y-datum._rh/2', farbe:F.linie, dicke:1});
  c.schrift({name:'zeichen', wenn:'datum._a > 0 && datum._a < 4', x:'ckP+ckF*0.35', y:'datum._y', text:"datum._a === 1 ? '+' : datum._a === 2 ? '−' : '='", fett:FETT});
  c.schrift({name:'zeilen', align:'left', wenn:'!datum._q4', x:'ckP+datum._ein*(datum._teil ? 1.4 : 1)', y:'datum._y', text:'datum._k', breite:'datum._X0-ckP-datum._ein*(datum._teil ? 1.4 : 1)-ckF*0.4', fett:FETT}); 
  c.schrift({name:'marge', align:'left', wenn:'datum._q4', x:'ckP+datum._ein', y:'datum._y', text:'datum._k', breite:'datum._X0-ckP-datum._ein-ckF*0.4', farbe:F.leise}); c.ebenen[c.ebenen.length-1].mark.fontStyle='italic';
  /* Eine Kaskade: f Wertfeld, x0 Nulllinie, w Bedingung */
  const kaskade=(f,x0,w,sz,t)=>{ const X=v=>`datum.${x0}+(${v})*datum._u`, a=`datum._b${f}`, b=`datum._l${f}`, da=`${w} && !datum._q4 && isValid(datum.${f})`, ist=f==='_v', far=sz==='PY'?F.vorjahr:F.ist, hell=AUFWAND[sz==='AC'?'AC':sz==='PY'?'PY':'PL'];
    c.linie({...EINS, name:'verbinder', wenn:`${w} && datum._i < datum._n && isValid(datum._yn)`, x:X(`datum._w${f}`), y:'datum._y', y2:'datum._yn', farbe:F.linie, dicke:0.8});
    c.linie({...EINS, name:'verbinder', wenn:`${w} && datum._zw && isValid(datum.${f})`, x:X(a), y:'datum._yb', y2:'datum._y', farbe:F.linie, dicke:0.8});
    const g={x:X(a), x2:X(b), ...yb}, n=ist?'ist':'referenz', fw=ist?aufw:aufw.replace('datum._v <','datum._r <');
    if(ist&&fc){ /* bisher voll, Rest des Jahres schraffiert. Ohne Forecast in der Zeile alles voll; nimmt der Forecast etwas weg (_ue), steht dieser Teil schraffiert hinter dem Jahreswert */
      const m='isValid(datum._yt) && datum._yt*datum._v >= 0', xm=`datum._ue || !datum._fc ? ${X(b)} : ${X(`${a}+(${b}-${a})*(datum._v !== 0 ? datum._yt/datum._v : 0)`)}`, fa=E(`${fw} ? ${lit(AUFWAND.AC)} : ${lit(F.ist)}`), gs={...g, x2:X('datum._ye')};
      c.flaeche({name:n, ...gs, wenn:da, fuell:F.grund, strich:fa}); for(const [q,h] of [[fw,AUFWAND.AC],[`!${fw}`,F.ist]]) c.schraffur({...gs, wenn:`${da} && datum._fc && ${q}`, farbe:h}); c.flaeche({name:'bisher', wenn:`${da} && (!datum._fc || ${m})`, x:X(a), x2:xm, ...yb, fuell:fa});
      c.schrift({name:'bisher_wert', wenn:`${da} && datum._fc && !datum._ue && ${m} && datum._bh > ckF*0.95 && abs(datum._yt)*datum._u > length(datum._ty)*ckF*0.57+ckF*0.3`, x:`(${X(a)}+(${xm}))/2`, y:'datum._y', text:'datum._ty', farbe:'#FFFFFF', fett:FETT});
    } else c.flaeche({name:n, ...g, wenn:da, ...(sz==='PY'||sz==='AC'?{fuell:E(`${fw} ? ${lit(hell)} : ${lit(far)}`)}:{fuell:E(`${fw} ? ${lit(hell)} : ${lit(F.grund)}`), strich:F.ist, dicke:E('max(1, ckF*0.1)')})});
    c.linie({...EINS, name:'nulllinie', wenn:`${w} && ${eins}`, x:X('0'), y:'datum._o', y2:'datum._unt', dicke:E('max(1, ckF*0.12)')});
    const zn=ist?'v':'r', li='datum._li'+zn, lx='datum._lx'+zn; zahlplatz(c,zn,X,a,ist?'datum._ye':b,`length(datum.${t})*${KB}*(datum._fett ? 1.08 : 1)`,`datum.${x0}`,`datum.${x0}-datum._fl+datum._mn*datum._u`);
    c.schrift({name:ist?'werte':'werte_referenz', wenn:`${da} && datum._lz`, align:E(`${li} ? 'right' : 'left'`), x:lx, y:'datum._y', text:'datum.'+t, fett:FETT});
    c.schrift({name:'marge', wenn:`${w} && datum._q4 && datum._lz`, align:'left', x:X(`max(0, ${b})`)+'+ckF*0.4', y:'datum._y', text:'datum.'+t, farbe:F.leise}); c.ebenen[c.ebenen.length-1].mark.fontStyle='italic';
    if(ist) ellipse(c,{wenn:`${da} && datum._lz && ckHervorSpalte === 'wert' && ${gewaehlt}`, x:lx, seite:`${li} ? -1 : 1`, y:'datum._y', text:'datum.'+t});
    const ko={...EINS, name:'kopf', y:'ckO+ckF*0.75', farbe:F.leise}, kw=`${w} && ${eins} && datum._kopfH > 0`, mx=ist?'datum._mx':'datum._mxr', mitte=X(`${mx} > 0 ? ${mx}/2 : datum._mn/2`);
    if(ist&&fc){ const zwei='(datum._hfc === 1 && datum._mx*datum._u > ckF*(length(ckKopfBisher)+length(ckKopfJahr))*0.6+ckF)'; c.schrift({...ko, wenn:`${kw} && ${zwei}`, align:'left', x:X('0'), text:'ckKopfBisher'}); c.schrift({...ko, wenn:`${kw} && ${zwei}`, align:'right', x:X('datum._mx'), text:'ckKopfJahr'}); c.schrift({...ko, wenn:`${kw} && !${zwei}`, x:mitte, breite:'datum._pw', text:"datum._hfc === 1 || ckKopfWert !== 'AC&FC' ? ckKopfWert : 'AC'"}); }
    else c.schrift({...ko, wenn:kw, x:mitte, breite:'datum._pw', text:ist?'ckKopfWert':'ckKopfReferenz'}); };
  if(ref) kaskade('_r','_xr','datum._zr',ref,'_tr'); kaskade('_v','_xv','true',wert,'_tw');
  /* Δ in derselben Skala, gefüllt nach dem gezeigten Szenario */
  const far=c.urteil('datum._du'), g={x:'datum._xa', x2:'datum._xa+datum._d*datum._u', ...yb}, wd='datum._za && isValid(datum._d) && datum._d !== 0';
  c.achse(ref,{...EINS, senkrecht:true, wenn:'datum._za && '+eins, x:'datum._xa', y:'datum._o', y2:'datum._unt'});
  if(wert==='AC') c.flaeche({name:'abw_absolut', ...g, wenn:wd+(fc?' && !datum._fc':''), fuell:far}); if(wert!=='AC'||fc) c.flaeche({name:'abw_absolut', ...g, wenn:wd+(fc?' && datum._fc':''), fuell:F.grund, strich:far, dicke:E('max(1, ckF*0.12)')}); if(fc) c.schraffur({...g, wenn:wd+' && datum._fc', farbe:far});
  const dx='datum._xa+datum._d*datum._u+(datum._d < 0 ? -1 : 1)*ckF*0.4', da='datum._za && isValid(datum._d)';
  c.schrift({name:'abw_wert', wenn:da, align:E("datum._d < 0 ? 'right' : 'left'"), x:dx, y:'datum._y', text:'datum._td', fett:FETT}); ellipse(c,{wenn:`${da} && ckHervorSpalte === 'abw' && ${gewaehlt}`, x:dx, seite:'datum._d < 0 ? -1 : 1', y:'datum._y', text:'datum._td'});
  c.achse(ref,{...EINS, senkrecht:true, wenn:'datum._zp && '+eins, x:'datum._xp', y:'datum._o', y2:'datum._unt'}); nadeln(c,o,{wenn:wp, urteil:'datum._p*datum._vz', hohl:wert!=='AC'});
  for(const [w,x,t] of [['datum._za','datum._xa','Δ'+ref],['datum._zp','datum._xp','Δ'+ref+' %']]) c.schrift({...EINS, name:'kopf', wenn:`${w} && ${eins} && datum._kopfH > 0`, x, y:'ckO+ckF*0.75', text:lit(t), farbe:F.leise});
  c.decke({wenn:`${eins} && datum._kopfH > 0`, tip:false, x:'0', x2:'width', y:'ckO', y2:'ckO+datum._kopfH'});   /* Spaltenköpfe */
  c.decke({wenn:'datum._ber', x:'0', x2:'width', y:'datum._y-datum._rh/2', y2:'datum._y+datum._rh/2'}); c.legende=[];
}
/* Summen im Beispiel ausfüllen: Power BI liefert Zeilen ohne jeden Wert nicht an das Visual */
const summiert=(z,ks)=>{ ks.forEach(s=>{ let l=0,t=0,u=null; z.forEach(r=>{ const a=r.k[0]; if(!'+-=%'.includes(a)){ t+=r[s]; return; } if(r[s]===null) r[s]=a==='='?l:a==='%'?Math.round(l/u*1e4)/1e4:t; if(a==='+'||a==='-'){ l+=a==='+'?r[s]:-r[s]; t=0; } if(a==='='&&u===null) u=l; }); }); return z; };
const GV=[['+ Küchen',612,548,1310],['+ Zubehör',148,121,322],['+ Kochkurse',31,44,70],['+ Sonstige Erlöse',38,6,81],['=Umsatz',null,null,null],['+ Sonstige Erträge',12,25,30],['Material',301,268,655],['Personal',164,158,352],['Marketing',52,38,109],['Logistik',47,41,104],['Energie',16,21,37],['- Betriebsaufwand',null,null,null],['=Betriebsergebnis',null,null,null],['% Umsatzrendite',null,null,null],['+ Finanzergebnis',9,14,17],['=Ergebnis vor Steuern',null,null,null],['- Steuern',78,68,171],['=Jahresergebnis',null,null,null]];
const guvFelder=o=>[{rolle:'k',name:'Kategorie',typ:'text',art:'column',info:'„+“ Ertrag, „-“ Aufwand (alle Beträge positiv oder alle negativ), „=“ Ergebnis, „%“ Marge als Anteil (0,12 für 12 %). Leere Summen und Margen werden gerechnet, Power BI liefert Zeilen ohne jeden Wert aber nur mit „Elemente ohne Daten anzeigen“. Ohne Zeichen: Bestandteil der nächsten „+“- oder „-“-Zeile, ganz oben und größer als diese: Ertrag. ckHervor: Namen ohne Zeichen, getrennt mit „|“.'},{rolle:'ac',name:o.wert,typ:'numeric',art:'measure',info:o.wert==='AC'?(o.mitForecast?'Ist des bisherigen Jahres (YTD), nicht das ganze Jahr. Zeilen ohne FC gelten als reines Ist.':'Ist, bei „=“-Zeilen leer oder geliefert.'):'Plan, der mit der Referenz verglichen wird.'}].concat(o.wert==='AC'&&o.mitForecast?[{rolle:'fc',name:'FC',typ:'numeric',art:'measure',info:'Forecast für den Rest des Jahres, wird auf AC gestapelt.'}]:[],o.referenz?[refFeld(o,'ref',o.referenz)]:[]);
const guvDef=(id,de,en,inf,vorgabe,daten,wann)=>CKD.typ(id,{gruppe:'struktur',name:{de,en},info:{de:inf[0],en:inf[1]},felder:guvFelder,vorgabe:Object.assign({wert:'AC',referenz:'PY'},vorgabe),beispiel:daten,titel:T('Gewinn- und Verlustrechnung in Mio. EUR','Income statement in EUR m',wann),bau:guvKaskaden});
guvDef('guv-kaskaden','GuV mit zwei Kaskaden','P&L with two waterfalls',['Referenz und Ist (oder Plan) als Kaskaden nebeneinander, Δ in gleicher Skala, Δ% als Nadeln. Aufwand mit „-“ am Namen.','Reference and actual (or plan) as waterfalls side by side, Δ on the same scale, Δ% as pins. Expenses with “-” in front of the name.'],{},()=>summiert(GV.map(([k,ac,ref])=>({k,ac,ref})),['ac','ref']),o=>wann(`2026 ${o.wert}`,o));
guvDef('guv-ausblick','GuV-Ausblick auf das Jahr','P&L full-year outlook',['Bisheriges Ist und Forecast für den Rest gestapelt in einer Kaskade, daneben das Vorjahr, Δ und Δ%.','Year to date and forecast for the rest stacked in one waterfall, next to the previous year, Δ and Δ%.'],{mitForecast:true},()=>summiert(GV.map(([k,ac,ref,j])=>({k,ac,fc:j===null?null:j-ac,ref:ref===null?null:Math.round(ref*1.9)})),['ac','fc','ref']),o=>wann('2026 AC&FC',o));

/* --- Rechenbaum: je Kennzahl eine Karte mit Zeitreihe, dazwischen Rechenzeichen ---
   _e: 0 Datenzeile, 1 und 2 Verbindung zum ersten und zweiten Elternknoten. Über _ziel (Name des Knotens, auf den die
   Zeile zeigt) reicht ein Aggregat die Werte des Elternknotens weiter. Fern liegende Eltern erreicht der Ast hinter den Karten dazwischen. */
function rechenbaum(c,o){
  const F=c.farben;
  c.param('ckHervor',o.hervor||'');   /* Kennzahl|Periode, mehrere mit „;“ getrennt */
  c.param('ckNegativGrau',o.negativGrau!==false);   /* negative Ist-Säulen in Mittelgrau */
  c.text('_k','k').text('_o','eltern').text('_op','op').text('_un','einheit').text('_pe','z'); for(const f of ['_k','_o','_op','_un','_pe']) c.calc(f,`isValid(datum.${f}) ? datum.${f} : ''`);   /* leerer Text kommt aus Vega als null */
  c.zahl('_vi','ac').zahl('_vp','ref').calc('_v','isValid(datum._vi) ? datum._vi : datum._vp').calc('_pl','!isValid(datum._vi) && isValid(datum._vp)');
  c.calc('_oo',"split(datum._o, ';')").calc('_p1','trim(datum._oo[0])').calc('_p2',"length(datum._oo) > 1 ? trim(datum._oo[1]) : ''").calc('_p1',"datum._p1 === datum._k ? '' : datum._p1").calc('_p2',"datum._p2 === datum._k || datum._p2 === datum._p1 ? '' : datum._p2");
  c.fenster([['row_number',null,'_q']]).agg([['min','_q','_kq'],['min','_off','_koff']],['_k']).agg([['min','_q','_zq']],['_pe']).fenster([['dense_rank',null,'_ki']],{sort:[{field:'_kq'}]}).fenster([['dense_rank',null,'_zi']],{sort:[{field:'_zq'}]}).agg([['max','_zi','_np']]);
  c.calc('_em',"datum._q !== datum._kq ? [0] : datum._p1 !== '' && datum._p2 !== '' ? [0,1,2] : datum._p1 !== '' ? [0,1] : datum._p2 !== '' ? [0,2] : [0]").roh({flatten:['_em'],as:['_e']}).calc('_ziel','datum._e === 0 ? datum._k : datum._e === 1 ? datum._p1 : datum._p2');
  /* Ebene = längster Weg von der Wurzel: neunmal „1 + tiefster Elternknoten“. Wer danach immer noch steigt, hängt in einem Kreis (_kr) */
  const hoch=x=>c.calc('_x0',`datum._e === 0 ? ${x} : 0`).agg([['max','_x0','_x1']],['_ziel']);
  c.calc('_t','1'); for(let j=0;j<9;j++) hoch('datum._t').calc('_x3','datum._e > 0 && datum._x1 > 0 ? datum._x1+1 : 1').agg([['max','_x3','_t']],['_k']);
  hoch('datum._t').calc('_pt','datum._x1'); hoch('datum._ki').calc('_pi','datum._x1').calc('_ok','datum._e === 0 || datum._pi > 0');
  c.calc('_kr','datum._t > 9').calc('_x0','datum._kr ? 0 : 1').calc('_x1','datum._kr && datum._e === 0 && datum._q === datum._kq ? 1 : 0').agg([['max','_x0','_x2'],['sum','_x1','_nkr']]).filter('datum._x2 === 0 ? datum._e === 0 : !datum._kr').calc('_t','datum._x2 === 0 ? 1 : datum._t');
  /* Vorfahren für die Reihenfolge: _a1 der tiefste Elternknoten (bei Gleichstand der erste), _a2 und _a3 darüber (Nummer, 0 = keiner) */
  c.calc('_x3','datum._e > 0 && datum._pi > 0 && datum._pt+1 === datum._t ? (datum._e === 1 ? 1e6 : 0)+datum._pi : 0').agg([['max','_x3','_a1']],['_k']).calc('_a1','datum._a1 % 1e6');
  for(const [aus,nach] of [['_a1','_a2'],['_a2','_a3']]) hoch('datum.'+aus).calc('_x3','datum._e > 0 && datum._pi === datum._a1 ? datum._x1 : 0').agg([['max','_x3',nach]],['_k']);
  c.calc('_ke','[datum._ki, datum._a1, datum._a2, datum._a3]'); for(const j of [1,2,3,4]) c.calc('_w'+j,`datum._t <= 4 && datum._t >= ${j} ? datum._ke[datum._t-${j}] : 0`);
  /* So viele Ebenen und Karten, wie lesbar sind, höchstens vier; der Rest steht als Hinweis unten */
  c.calc('_H','height-ckP-ckO').agg([['max','_t','_Ta']]).calc('_T','min(datum._Ta, 4, max(1, floor((width-2*ckP+ckF*3)/(ckF*10.5))))').calc('_hin','datum._Ta > datum._T || datum._nkr > 0').calc('_H','datum._H-(datum._hin ? ckF*0.8 : 0)').filter('datum._t <= datum._T && datum._ok');
  c.fenster([['dense_rank',null,'_pos']],{groupby:['_t'],sort:['_w1','_w2','_w3','_w4'].map(field=>({field}))}).agg([['max','_pos','_nl']],['_t']).calc('_mk','max(1, floor((datum._H+ckF*0.5)/(ckF*2.6)))').calc('_mehr','datum._nl > datum._mk ? datum._nl-datum._mk : 0').filter('datum._pos <= datum._mk').calc('_nl','min(datum._nl, datum._mk)').agg([['max','_nl','_nlm']]);
  c.calc('_gx','datum._T > 1 ? ckF*(width > ckF*50 ? 4 : 2.6) : 0').calc('_cw','(width-2*ckP-(datum._T-1)*datum._gx)/datum._T');
  c.calc('_dia','datum._cw >= ckF*9 && datum._H/datum._nlm >= ckF*6.6').calc('_szl','datum._H/datum._nlm >= ckF*8.5').calc('_ov','ckF*(datum._szl ? 5.6 : 4.3)').calc('_gy','datum._H/datum._nlm > ckF*8 ? ckF*0.9 : ckF*0.4');
  /* Gleiche Einheit, gleiche Skala: Kartenhöhe folgt der Spanne der Werte */
  c.calc('_v0','datum._e === 0 && isValid(datum._v) ? datum._v : 0').agg([['max','_v0','_mx'],['min','_v0','_mn']],['_k']).calc('_mx','max(0, datum._mx)').calc('_mn','min(0, datum._mn)').calc('_sp','datum._mx-datum._mn').calc('_uk',"datum._un !== '' ? datum._un : 'k:'+datum._k").agg([['max','_sp','_ms']],['_uk']).calc('_an','datum._ms > 0 ? datum._sp/datum._ms : 0').calc('_eins','datum._e === 0 && datum._q === datum._kq ? 1 : 0').calc('_ae','datum._eins ? datum._an : 0');
  c.agg([['sum','_ae','_as']],['_t']).calc('_hl','min(datum._H*0.5, max(0, datum._H-datum._nl*datum._ov-(datum._nl-1)*datum._gy)/max(1e-9, datum._as))').agg([['min','_hl','_hs']],['_uk']).calc('_s','datum._ms > 0 ? datum._hs/datum._ms : 0');
  c.calc('_kh','datum._dia ? datum._ov+datum._sp*datum._s : min(ckF*4.4, datum._H/datum._nl-min(ckF*0.5, datum._H*0.02))').calc('_ke1','datum._eins ? datum._kh : 0').agg([['sum','_ke1','_ks']],['_t']).calc('_lu','max(0, datum._H-datum._ks)/datum._nl').fenster([['sum','_ke1','_ku']],{groupby:['_t'],sort:[{field:'_pos'},{field:'_q'},{field:'_e'}],frame:[null,0]});
  c.calc('_y','ckO+datum._lu*(datum._pos-0.5)+datum._ku-datum._kh').calc('_x','ckP+(datum._t-1)*(datum._cw+datum._gx)').calc('_ym','datum._y+datum._kh/2').calc('_xe','datum._x+datum._cw');
  /* Elternkarte für die Verbindungen; Kennzahl mit Rechenzeichen nur, wenn etwas an ihr hängt */
  c.calc('_x0','datum._e === 0 ? datum._ym : 0').calc('_x1','datum._e === 0 ? datum._xe : 0').calc('_x2','datum._e > 0 ? 1 : 0').agg([['max','_x0','_py'],['max','_x1','_px'],['sum','_x2','_nk']],['_ziel']).calc('_paar',"datum._p1 !== '' && datum._p2 !== '' ? ckF*0.55 : 0").calc('_xk','datum._px+datum._gx/2').calc('_yk','datum._ym+(datum._e === 1 ? -1 : 1)*datum._paar');
  const kante='datum._e > 0 && datum._px > 0 && datum._x > datum._px', L={...EINS, name:'ast', wenn:kante, farbe:F.linie};
  c.linie({...L, x:'datum._px', x2:'datum._xk', y:'datum._py'}); c.linie({...L, x:'datum._xk', y:'datum._py', y2:'datum._yk'}); c.linie({...L, x:'datum._xk', x2:'datum._x', y:'datum._yk'});
  c.calc('_z',"slice(trim(datum._op), 0, 1)").calc('_z',"datum._z === 'x' || datum._z === 'X' || datum._z === '*' ? '×' : datum._z === '/' || datum._z === '÷' ? ':' : datum._z === '-' ? '−' : datum._z");
  const karte='datum._eins === 1', op=`${karte} && datum._nk > 0 && datum._z !== '' && datum._t < datum._T`, xo='datum._xe+datum._gx/2';
  c.punkt({...EINS, name:'rechenkreis', deck:1, wenn:op, x:xo, y:'datum._ym', groesse:E('ckF*ckF*3.2'), fuell:F.grund, strich:F.ist, dicke:1}); c.schrift({...EINS, name:'rechenzeichen', wenn:op, x:xo, y:'datum._ym', text:'datum._z', groesse:'ckF*1.1'});
  /* Zahlenformat je Karte */
  CKD.br(c,'datum._v'); c.agg([['max','_br','_brch']],['_k']).calc('_amax','max(datum._mx, -datum._mn)').calc('_dmaxa','datum._amax').zahlenformat().calc('_tw',c.fW('datum._v')).calc('_ist',"datum._e === 0 && isValid(datum._vi) ? datum._zi : 0").agg([['max','_ist','_zl']],['_k']);
  c.tipp([['Kennzahl','datum._k','text'],['Periode','datum._pe','text'],['AC','datum._vi'],['PL','datum._vp']]);
  const K={x:'datum._x', x2:'datum._xe', y:'datum._y', y2:'datum._y+datum._kh'};
  c.flaeche({...EINS, name:'karte', wenn:karte, ...K, fuell:F.grund, strich:F.linie, dicke:1}); c.decke({rolle:'k', tip:false, wenn:karte, ...K});
  /* Titel: Name fett, Einheit dahinter. Schmale und breite Zeichen zählen verschieden, damit der Abstand stimmt */
  const ohne=m=>`length(replace(datum._k, regexp('${m}', 'g'), ''))`; c.calc('_nw',`ckF*(length(datum._k)*0.585-(length(datum._k)-${ohne('[Iijltfr.,:;|!() -]')})*0.255+(length(datum._k)-${ohne('[A-HJ-Zmw%&]')})*0.13)`);
  c.calc('_ut',`datum._un === '' ? '' : ${lit('in ')}+datum._un`).calc('_ub','length(datum._ut)*ckF*0.56').calc('_nb',`min(datum._nw, max(ckF*2, datum._cw-ckF*1.4-(datum._ub < datum._cw*0.45 ? datum._ub+ckF*0.3 : 0)))`);
  const yt=`datum._dia ? datum._y+ckF*1 : datum._zz ? datum._ym-ckF*0.75 : datum._ym`; c.calc('_zz','datum._kh >= ckF*3');
  /* Einzeilige Karte: Einheit und Periode, soweit neben Name und Wert Platz ist */
  c.calc('_wb','datum._dia || datum._zz ? 0 : length(datum._tw)*ckF*0.6+ckF*0.5').calc('_e1','!datum._dia && !datum._zz && datum._cw > datum._nw+datum._ub+datum._wb+ckF*2').calc('_e2','datum._e1 && datum._cw > datum._nw+datum._ub+datum._wb+ckF*(2.6+length(datum._pe)*0.58)').calc('_nb','datum._e1 ? datum._nw : datum._nb');
  c.schrift({name:'name', wenn:karte, aus:'datum._koff', align:'left', x:'datum._x+ckF*0.7', y:yt, text:'datum._k', breite:'min(datum._nb < datum._nw ? datum._nb : datum._nb*1.1, datum._cw-ckF*1.2-datum._wb)', fett:true});
  c.schrift({name:'einheit', wenn:`${karte} && ((datum._dia || datum._zz) && datum._ub < datum._cw*0.45 || datum._e1)`, aus:'datum._koff', align:'left', x:'datum._x+ckF*1.05+datum._nb*1.03', y:yt, text:'datum._ut', breite:'datum._e1 ? datum._ub*1.1 : datum._xe-datum._x-ckF*1.25-datum._nb*1.03'});
  /* Kleine Karte: nur der letzte Ist-Wert */
  const letzt='datum._e === 0 && !datum._dia && datum._zi === (datum._zl > 0 ? datum._zl : datum._np)';
  c.schrift({name:'wert', wenn:letzt, align:E("datum._zz ? 'left' : 'right'"), x:'datum._zz ? datum._x+ckF*0.7 : datum._xe-ckF*0.4', y:'datum._zz ? datum._ym+ckF*0.75 : datum._ym', text:'datum._tw', groesse:'datum._zz ? ckF*1.2 : ckF', breite:'datum._cw-ckF*1.1', fett:true});
  c.schrift({name:'wert_periode', wenn:`${letzt} && datum._zz && datum._cw > ckF*(length(datum._tw)*0.75+length(datum._pe)*0.58+2)`, align:'right', x:'datum._xe-ckF*0.5', y:'datum._ym+ckF*0.75', text:'datum._pe', farbe:F.leise});
  c.schrift({name:'wert_periode', wenn:`${letzt} && datum._e2`, align:'right', x:'datum._xe-ckF*0.6-datum._wb', y:'datum._ym', text:'datum._pe', farbe:F.leise});
  /* Säulen; Verhältniszahlen schmaler als Beträge */
  c.calc('_sl','(datum._cw-ckF*1.4)/datum._np').calc('_xm','datum._x+ckF*0.7+(datum._zi-0.5)*datum._sl').calc('_sb',"datum._sl*(datum._un === '' || slice(datum._un, 0, 1) === '%' ? 0.36 : 0.66)").calc('_y0','datum._y+ckF*3+datum._mx*datum._s');
  const w='datum._e === 0 && datum._dia && isValid(datum._v)', g={x:'datum._xm-datum._sb/2', x2:'datum._xm+datum._sb/2', y:'datum._y0', y2:'datum._y0-datum._v*datum._s'};
  c.flaeche({name:'ist', ...g, wenn:w+' && !datum._pl', fuell:E(`datum._v < 0 && ckNegativGrau ? '#7F7F7F' : ${lit(F.ist)}`)}); c.szenario('PL',{name:'plan', ...g, wenn:w+' && datum._pl'});
  c.linie({...EINS, name:'nulllinie', wenn:karte+' && datum._dia', x:'datum._x+ckF*0.7', x2:'datum._xe-ckF*0.7', y:'datum._y0', dicke:E('max(1, ckF*0.12)')});
  /* Beschriftung vom letzten Wert her ausgedünnt; unter einer negativen Säule steht kein Periodenname */
  c.calc('_l1',"length(datum._tw)-(datum._dez > 0 ? 0.5 : 0)").calc('_l2','length(datum._pe)').agg([['max','_l1','_l1m']],['_k']).agg([['max','_l2','_l2m']]).calc('_j1',`max(1, ceil((datum._l1m*${KB}+ckF*0.2)/datum._sl))`).calc('_pb','min(datum._l2m*ckF*0.58, datum._cw*0.4)').calc('_j2','max(1, ceil((datum._pb+ckF*0.35)/datum._sl))');
  const zt='clamp(datum._xm, datum._x+ckF*0.2+length(datum._tw)*ckF*0.29, datum._xe-ckF*0.2-length(datum._tw)*ckF*0.29)', wy=`datum._v < 0 ? max(datum._y0-datum._v*datum._s+ckF*0.7, datum._szl && datum._l1m*${KB}+datum._pb > 2*datum._sl ? datum._y0+ckF*1.8 : 0) : datum._y0-datum._v*datum._s-ckF*0.65`;
  c.schrift({name:'werte', wenn:`${w} && (datum._np-datum._zi) % datum._j1 === 0 && (datum._szl || datum._v >= 0 || -datum._v*datum._s > ckF*0.9 || datum._l1m*${KB}+datum._pb < 2*datum._sl)`, x:zt, y:wy, text:'datum._tw'});
  c.schrift({name:'perioden', wenn:`datum._e === 0 && datum._dia && !(isValid(datum._v) && datum._v < 0) && (datum._np-datum._zi) % datum._j2 === 0`, x:'clamp(datum._xm, datum._x+ckF*0.2+min(length(datum._pe)*ckF*0.29, datum._pb/2), datum._xe-ckF*0.2-min(length(datum._pe)*ckF*0.29, datum._pb/2))', y:'datum._y0+ckF*0.75', text:'datum._pe', breite:'datum._pb*1.05'});
  /* AC und PL unter der ersten Säule des Szenarios, Trennlinie vor dem ersten Plan */
  c.calc('_x0',"datum._e === 0 && isValid(datum._v) && datum._v >= 0 && (datum._np-datum._zi) % datum._j2 === 0 ? 1e6-datum._zi : 0").calc('_x3','datum._e === 0 && datum._pl ? 1e6-datum._zi : 0').agg([['max','_x0','_x1']],['_k','_pl']).agg([['max','_x3','_x4']],['_k']);
  c.schrift({name:'szenario', wenn:`${w} && datum._szl && datum._x0 > 0 && datum._x0 === datum._x1`, x:'datum._xm', y:'datum._y0+ckF*1.85', text:"datum._pl ? 'PL' : 'AC'", farbe:F.leise});
  c.linie({...EINS, name:'planbeginn', wenn:'datum._e === 0 && datum._dia && datum._pl && datum._zi > 1 && datum._x3 === datum._x4', x:'datum._xm-datum._sl/2', y:'datum._y0-min(ckF*2, datum._mx*datum._s)', y2:'datum._y0+ckF*(datum._j2 > 1 ? 0 : datum._szl ? 2.3 : 1.2)', dicke:0.8});
  ellipse(c,{wenn:`${w} && (datum._np-datum._zi) % datum._j1 === 0 && indexof(split(ckHervor, ';'), datum._k+'|'+datum._pe) >= 0`, x:`${zt}-length(datum._tw)*ckF*0.29`, y:wy, text:'datum._tw'});
  c.schrift({...EINS, name:'weitere', wenn:`${karte} && datum._mehr > 0 && datum._pos === datum._nl`, align:'right', x:'datum._xe', y:'height-(datum._hin ? ckF*0.75 : ckP*0.5)', text:"'+ '+datum._mehr", farbe:F.leise, groesse:'max(8, ckF*0.85)'});
  const en=o.sprache==='en', h1=`(datum._Ta > datum._T ? ${lit(en?'more levels (':'weitere Ebenen (')}+(datum._Ta-datum._T)+')' : '')`, h2=`(datum._nkr > 0 ? ${lit(en?'circular parents (':'Kreisbezug (')}+datum._nkr+')' : '')`;
  c.schrift({...EINS, name:'weitere_ebenen', wenn:`${karte} && datum._t === 1 && datum._pos === 1`, align:'left', x:'ckP', y:'height-ckF*0.75', breite:'(datum._T > 1 ? 2*datum._cw+datum._gx : datum._cw)-ckF*3', text:`${h1}+(datum._Ta > datum._T && datum._nkr > 0 ? ' · ' : '')+${h2}`, farbe:F.leise, groesse:'max(8, ckF*0.85)'});
  c.legende=['AC','PL'];
}
const ROI=[['Gesamtkapitalrendite','','×','%',[14.2,-4.1,-7.6,9.8,12.5,14.9,17.1]],['Umsatzrendite','Gesamtkapitalrendite',':','%',[11.8,-3.2,-5.8,8.6,10.3,11.6,12.7]],['Kapitalumschlag','Gesamtkapitalrendite',':','',[1.2,1.27,1.32,1.14,1.21,1.28,1.34]],['Betriebsergebnis','Umsatzrendite','','Mio. EUR',[86,-24,-45,61,78,93,107]],['Umsatz','Umsatzrendite;Kapitalumschlag','','Mio. EUR',[729,751,776,709,757,801,842]],['Kapitaleinsatz','Kapitalumschlag','','Mio. EUR',[607,591,588,622,626,626,628]]];
CKD.typ('rechenbaum',{gruppe:'weitere',name:{de:'Rechenbaum über die Jahre',en:'Driver tree over the years'},info:{de:'Je Kennzahl eine Karte mit Zeitreihe, verbunden durch Rechenzeichen, z. B. Rendite = Marge × Umschlag. Gleiche Einheit, gleiche Skala.',en:'One card with a time series per measure, connected by operators, e.g. return = margin × turnover. Same unit, same scale.'},
  felder:()=>[{rolle:'k',name:'Kennzahl',typ:'text',art:'column',info:'Name der Kennzahl.'},{rolle:'eltern',name:'Übergeordnet',typ:'text',art:'column',info:'Kennzahl, in deren Berechnung diese eingeht. Zwei mit „;“ trennen. Leer = Wurzel.'},{rolle:'op',name:'Rechenzeichen',typ:'text',art:'column',info:'Wie die Kennzahl aus ihren Bestandteilen entsteht: ×, :, + oder −.'},{rolle:'einheit',name:'Einheit',typ:'text',art:'column',info:'Einheit, z. B. % oder Mio. EUR. Gleiche Einheit heißt gleiche Skala.'},{rolle:'z',name:'Periode',typ:'text',art:'column',info:'Periode, z. B. Jahr.'},{rolle:'ac',name:'AC',typ:'numeric',art:'measure',info:'Ist, in Planperioden leer.'},{rolle:'ref',name:'PL',typ:'numeric',art:'measure',info:'Plan für künftige Perioden.'}],
  vorgabe:{referenz:'PL'},beispiel:()=>ROI.flatMap(([k,eltern,op,einheit,w])=>w.map((x,i)=>({k,eltern,op,einheit,z:String(2022+i),ac:i<5?x:null,ref:i<5?null:x}))),titel:T('Gesamtkapitalrendite und ihre Treiber','Return on assets and its drivers','2022..2028 AC, PL'),bau:rechenbaum});
})();
