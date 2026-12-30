/* Tabellen: zwei Spaltenblöcke mit den Zeilennamen in der Mitte (Monat | Name | kumuliert) und GuV-Tabellen.
   Beide teilen sich ein Raster: Zahlenspalten, Δ als Zahl oder als Balken bzw. Wasserfall, Δ% als Zahl oder als Nadel.
   Felder je Block b (1 oder 2): _a Ist/Forecast, _r Referenz, _m zweite Referenz, _d/_p Δ und Δ% zu _r, _t/_u Δ und Δ% zu _m */
(function(){ const CKD=globalThis.CKD, {E,lit}=CKD, {refFeld,F_AC}=CKD.zeit, {F_GRP,laufend}=CKD.struktur;

Object.assign(CKD.WORTE,{
  'AC kum':'AC YTD','FC kum':'FC YTD','PL kum':'PL YTD','BU kum':'BU YTD','PY kum':'PY YTD','ΔPL kum':'ΔPL YTD','ΔBU kum':'ΔBU YTD','ΔPY kum':'ΔPY YTD','ΔPL kum %':'ΔPL YTD %','ΔBU kum %':'ΔBU YTD %','ΔPY kum %':'ΔPY YTD %',
  'Zeile, z. B. Land oder Produktgruppe.':'Row, e.g. country or product group.','Forecast.':'Forecast.','Ist.':'Actual.','Derselbe Wert kumuliert seit Jahresbeginn.':'The same value, cumulative since the start of the year.',
  'Zeile der GuV. Zeichen am Anfang: „+“ Ertrag, „-“ Aufwand, „=“ Summe, „>“ Einzelposten der nächsten Zeile, „%“ Marge als Anteil (0,40 für 40 %). Leere Summen und Margen werden gerechnet, Power BI liefert Zeilen ohne jeden Wert aber nur mit „Elemente ohne Daten anzeigen“. Ohne Zeichen zählt jede Zeile als Ertrag und Δ steht als Balken.':'P&L row. First character: “+” income, “-” expense, “=” total, “>” detail of the next row, “%” margin as a share (0.40 for 40%). Empty totals and margins are calculated, but Power BI only delivers rows without any value with “Show items with no data”. Without signs every row counts as income and Δ is shown as bars.',
  'Kochen':'Cooking','Backen':'Baking','Erleben':'Experience','Übrige':'Others','Teigwaren':'Pasta tools','Rührgeräte':'Mixers','Kochabende':'Cooking nights',
  '+ Onlineshop':'+ Online shop','+ Kochkurse':'+ Cooking courses','+ Kochbücher':'+ Cookbooks','+ Sonstige Erträge':'+ Other income','> Wareneinkauf':'> Purchases','> Personalaufwand':'> Personnel expenses','> Miete und Energie':'> Rent and energy','> Werbung':'> Advertising','- Betriebsaufwand':'- Operating expenses','Betriebsergebnis':'Operating result','% Umsatzrendite':'% Return on sales','+ Finanzergebnis':'+ Financial result','Ergebnis vor Steuern':'Result before tax','- Ertragsteuern':'- Income tax','Jahresergebnis':'Net result',
});
const breit=0.57, lang=x=>`(length(${x})+length(replace(${x}, regexp('[.,]', 'g'), '')))/2`,   /* Punkt und Komma sind halb so breit wie Ziffern; fette Ziffern sind gleich breit */
  FCQ='M-1,-1H1V1H-1ZM-1,0L0,-1M-1,1L1,-1M0,1L1,0', BL=['','kum'];
const SP=[['a','ac'],['r','ref'],['m','ref2']];
/* Abweichungen je Block. Verglichen werden nur Zeilen mit beiden Werten: _d/_t Δ, _bd/_bt Referenz dieser Zeilen,
   _fd/_ft Zahl der Zeilen, denen ein Wert fehlt. Summen addieren diese Felder, Lücken zeigen sich als Stern am Δ */
const PAAR=[['d','p','r','bd','fd'],['t','u','m','bt','ft']], je2=(n,f)=>Array.from({length:n},(_,i)=>PAAR.map(q=>f(i+1,...q))).flat(2);
const paare=(c,n)=>je2(n,(b,d,p,r,bd,fd)=>{ const a=`isValid(datum._a${b})`, v=`isValid(datum._${r}${b})`; c.calc(`_${d}${b}`,`${a} && ${v} ? datum._a${b}-datum._${r}${b} : null`).calc(`_${bd}${b}`,`${a} && ${v} ? datum._${r}${b} : null`).calc(`_${fd}${b}`,`${a} === ${v} ? 0 : 1`); });
const felderPaar=n=>je2(n,(b,d,p,r,bd,fd)=>[`_${d}${b}`,`_${bd}${b}`,`_${fd}${b}`]);
/* Δ% nur ohne Vorzeichenwechsel */
const prozente=(c,n)=>je2(n,(b,d,p,r,bd)=>c.calc(`_${p}${b}`,`isValid(datum._${d}${b}) && datum._${bd}${b} !== 0 && (datum._${bd}${b}+datum._${d}${b})*datum._${bd}${b} >= 0 ? datum._${d}${b}/abs(datum._${bd}${b})*100 : null`));
const stern=(d,b)=>`datum._${d==='d'?'fd':'ft'}${b} > 0 && isValid(datum._${d}${b})`;
const lueckig=(c,n)=>c.calc('_sn',`${je2(n,(b,d)=>stern(d,b)).map(x=>`(${x})`).join(' || ')} ? 1 : 0`).agg([['max','_sn','_sn']]);
const werteLesen=(c,n)=>{ for(let b=1;b<=n;b++) for(const [f,rolle] of SP){ const q=rolle+(b===2?'b':''); if(c.hat(q)) c.zahl(`_${f}${b}`,q); else c.calc(`_${f}${b}`,'null'); } };
const felderWerte=n=>Array.from({length:n},(_,i)=>SP.map(([f])=>`_${f}${i+1}`)).flat();
/* Summe je Gruppe, null, wenn kein einziger Wert vorliegt */
const summen=(c,fs,vor,by)=>{ c.agg(fs.map(f=>['sum',f,vor+f]).concat(fs.map(f=>['valid',f,vor+'n'+f])),by); fs.forEach(f=>c.calc(vor+f,`datum.${vor}n${f} > 0 ? datum.${vor}${f} : null`)); };

/* Höhe von Kopf und Zeilen */
function hoehe(c,b){
  c.calc('_kb',b.bloecke===2?'height > ckF*12.5 ? ckF*1.6 : 0':'0').calc('_ks','height > ckF*8 ? ckF*2 : 0').calc('_kopfH','datum._kb+datum._ks').calc('_H','max(1, height-ckP-ckO-datum._kopfH)').calc('_m','max(2, floor(datum._H/(ckF*1.25)))');
}
/* Zeilenlage aus _i, _vor (Abstand davor) und _fu (Fußzeile in Zeilenhöhen). Abstände fallen zuerst weg. */
function lage(c,b){
  c.agg([['sum','_vor','_vs'],['count',null,'_n']]).calc('_luft','datum._n+datum._vs*0.5+datum._fu <= datum._H/(ckF*1.18)').calc('_fus','datum._luft && datum._fu > 0').calc('_ein','1+(datum._luft ? datum._vor*0.5 : 0)');
  c.fenster([['sum','_ein','_ku']],{sort:[{field:'_i'}],frame:[null,0]}).agg([['sum','_ein','_tu']]).calc('_rh',`min(datum._H/max(1, datum._tu+(datum._fus ? datum._fu : 0)), ckF*${b.grafik?2.7:2.4})`);
  c.calc('_y','ckO+datum._kopfH+(datum._ku-0.5)*datum._rh').calc('_bh','datum._rh*0.62').calc('_oben','ckO+datum._kopfH').calc('_unten','datum._oben+datum._tu*datum._rh');
}

/* --- Zeilen: Gruppen mit Zwischensumme darunter, Restzeile je Gruppe unten, Gesamtsumme --- */
function gruppenzeilen(c,o,b){
  const N=b.bloecke, fw=felderWerte(N), fs=fw.concat(felderPaar(N)), g=c.hat('g'), ref=o.referenz, ref2=o.referenz2;
  c.param('ckSortSpalte', o.sortSpalte||'');                 /* leer = Reihenfolge der Daten, sonst Spaltenkopf, z. B. ΔPL, ΔPL% oder AC */
  c.param('ckSortBlock', o.sortBlock||1);                    /* Block, nach dem sortiert wird: 1 oder 2 */
  c.param('ckRestname', o.restname||c.t.rest);               /* Zeile mit diesem Namen bleibt beim Sortieren unten */
  c.param('ckSumme', o.summe!==false); c.param('ckSummenname', o.summenname||c.t.summe);
  c.text('_k','k'); if(g) c.text('_g','g'); else c.calc('_g',"''");
  werteLesen(c,N); paare(c,N);
  /* Größe der Einzelzeilen je Block bestimmt die Einheit, nicht die Gesamtzeile */
  for(let k=1;k<=N;k++){ c.calc('_eb'+k,`max(abs(datum._a${k}), abs(datum._r${k}))`).calc('_eb'+k,`datum._eb${k} > 0 ? datum._eb${k} : null`); c.roh({joinaggregate:[{op:'median',field:'_eb'+k,as:'_em'+k},{op:'q1',field:'_eb'+k,as:'_eq'+k}]}); }
  c.fenster([['row_number',null,'_q']]).agg([['count',null,'_cnt'],['distinct','_g','_ng']]).agg([['min','_q','_gq'],['max','_q','_gl'],['min','_off','_goff']],['_g']);
  summen(c,fs,'_g',['_g']); summen(c,fs,'_w');
  c.calc('_em',`${g?'datum._ng > 1 && datum._q === datum._gl':'false'} ? (ckSumme && datum._q === datum._cnt ? [1,2,3] : [1,2]) : ckSumme && datum._q === datum._cnt ? [1,3] : [1]`).roh({flatten:['_em'],as:['_e']});
  fs.forEach(f=>c.calc(f,`datum._e === 1 ? datum.${f} : datum._e === 2 ? datum._g${f} : datum._w${f}`));
  c.calc('_k','datum._e === 1 ? datum._k : datum._e === 2 ? datum._g : ckSummenname').calc('_off','datum._e === 1 ? datum._off : datum._e === 2 ? datum._goff : 0');
  prozente(c,N);
  const sp=[[o.szenario,'a'],[ref,'r'],['Δ'+ref,'d'],['Δ'+ref+'%','p']].concat(ref2?[[ref2,'m'],['Δ'+ref2,'t'],['Δ'+ref2+'%','u']]:[]);
  c.calc('_sw',sp.reduceRight((r,[n,f])=>`ckSortSpalte === ${lit(n)} ? (ckSortBlock === 2 ? datum._${f}2 : datum._${f}1) : ${r}`,'-datum._q')).calc('_s0','isValid(datum._sw) ? -datum._sw : 1e300');
  c.calc('_or',"ckSortSpalte !== '' && lower(datum._k) === lower(ckRestname) ? 1 : 0").calc('_o1','datum._e === 3 ? 1e12 : datum._gq').calc('_o2','datum._e === 1 ? datum._or : 0');
  const ordne=()=>c.fenster([['row_number',null,'_i']],{sort:[{field:'_o1'},{field:'_e'},{field:'_o2'},{field:'_s0'},{field:'_q'}]}).agg([['count',null,'_n']]);
  hoehe(c,b); ordne();
  /* Zu viele Zeilen: die größten bleiben, der Rest je Gruppe wird „Übrige (n)“; danach nur Gruppen, danach auch diese zusammengefasst */
  c.calc('_z1','datum._e === 1 ? 1 : 0').calc('_z2','datum._e === 2 ? 1 : 0').calc('_z3','datum._e === 3 ? 1 : 0').agg([['sum','_z2','_n2'],['sum','_z3','_n3']]).calc('_nb','max(1, datum._n2)');
  c.calc('_gr',`datum._e === 1 && lower(datum._k) === lower(ckRestname) ? 1e300 : -max(${fw.map(f=>`abs(datum.${f})`).join(', ')})`).fenster([['row_number',null,'_dr']],{groupby:['_e'],sort:[{field:'_gr'},{field:'_i'}]});
  c.calc('_kz','datum._m-datum._n2-datum._n3-datum._nb').filter('datum._n <= datum._m || datum._e !== 1 || datum._kz >= 0 || datum._n2 === 0');
  c.calc('_w0','datum._n > datum._m && (datum._e === 1 && datum._dr > datum._kz || datum._e === 2 && datum._n2+datum._n3 > datum._m && datum._dr > datum._m-datum._n3-1) ? 1 : 0');
  c.calc('_zg',"datum._e === 2 ? 'g' : 'c'+datum._gq").agg([['sum','_w0','_wb'],['count',null,'_wc']],['_zg','_e']).calc('_weg','datum._w0 === 1 && datum._wb > 1');
  c.filter('!(datum._weg && datum._e === 1 && datum._n2 > 0 && datum._wb === datum._wc)');   /* „Übrige“ über die ganze Gruppe wiederholte nur die Zwischensumme */
  c.calc('_zk',"datum._weg ? datum._zg : 'r'+datum._i");
  summen(c,fs,'_y',['_zk']); c.agg([['count',null,'_zc'],['min','_off','_zoff']],['_zk']).fenster([['row_number',null,'_ze']],{groupby:['_zk'],sort:[{field:'_i'}]}).filter('datum._ze === 1');
  fs.forEach(f=>c.calc(f,`datum._weg ? datum._y${f} : datum.${f}`));
  c.calc('_k',`datum._weg ? ${lit(c.t.rest)}+' ('+datum._zc+')' : datum._k`).calc('_off','datum._weg ? datum._zoff : datum._off').calc('_o1','datum._weg && datum._e === 2 ? 1e11 : datum._o1').calc('_o2','datum._weg ? 2 : datum._o2');
  prozente(c,N); ordne(); lueckig(c,N);
  c.calc('_ber','datum._weg || datum._e !== 1').calc('_fett','datum._e !== 1').calc('_art','1').calc('_vz','1').calc('_px','0');
  c.fenster([['lag','_e','_ev']],{sort:[{field:'_i'}]}).calc('_vor',g?'datum._i > 1 && (datum._e === 1 && datum._ev !== 1 || datum._e === 3) ? 1 : 0':'0');
  c.calc('_fb',b.grafik?'0':'(ckSchwelle1 >= 0 || ckSchwelleProzent >= 0) ? 1 : 0').calc('_fu','datum._fb+datum._sn*1.2'); lage(c,b);
  c.calc('_lin','datum._i === 1 ? 0 : datum._fett ? 2 : datum._vor > 0 && datum._luft ? 0 : 1');
  for(let k=1;k<=N;k++) c.calc('_f'+k,'0').calc('_g'+k,`isValid(datum._d${k}) ? datum._d${k} : 0`);
}

/* --- Zeilen der GuV: Zeilenart aus dem ersten Zeichen des Namens ---
   _art 1 Posten, 2 Summe „=“, 3 Marge „%“, 4 Einzelposten „>“, 5 Posten, dessen Einzelposten darüberstehen */
function guvzeilen(c,o,b){
  const fs=felderWerte(1), eins=[['_a1','_ha','_va'],['_r1','_hr','_vr'],['_m1','_hm','_vm']];
  c.param('ckAbwForm', o.abwForm||'wasserfall');             /* wasserfall | balken */
  c.text('_k','k').calc('_k','trim(datum._k)').calc('_c1','slice(datum._k, 0, 1)').calc('_pf',"datum._c1 === '+' ? 1 : indexof('-−–', datum._c1) >= 0 && datum._c1 !== '' ? -1 : datum._c1 === '=' ? 2 : datum._c1 === '%' ? 3 : datum._c1 === '>' ? 4 : 0").calc('_k','datum._pf !== 0 ? trim(slice(datum._k, 1)) : datum._k');
  werteLesen(c,1);
  c.fenster([['row_number',null,'_q']]);
  /* Block: Einzelposten samt der Zeile, zu der sie gehören */
  c.calc('_pz','datum._pf === 4 || datum._pf === 3 ? 0 : 1').calc('_ed','datum._pf === 4 ? 1 : 0').fenster([['sum','_pz','_bl']],{sort:[{field:'_q'}],frame:[null,0]}).calc('_bl','datum._bl-datum._pz');
  c.calc('_vo','abs(datum._pf) === 1 ? datum._pf : datum._pf === 0 ? 1 : 0').agg([['sum','_vo','_bs'],['sum','_ed','_be']],['_bl']);
  c.calc('_art','datum._pf === 2 ? 2 : datum._pf === 3 ? 3 : datum._pf === 4 ? (datum._bs !== 0 ? 4 : 1) : datum._be > 0 ? 5 : 1').calc('_vz','datum._pf === 4 ? (datum._bs !== 0 ? datum._bs : 1) : datum._pf === -1 ? -1 : 1').calc('_su','datum._art === 2');
  /* Ohne Rechenzeichen gibt es nichts zu verrechnen: alle Δ als Balken von der Achse */
  c.calc('_ek','datum._pf === 1 || datum._pf === -1 || datum._pf === 2 ? 1 : 0').agg([['max','_ek','_mz']]).calc('_wf',"ckAbwForm === 'wasserfall' && datum._mz === 1");
  /* Zwischensummen aus den Einzelposten */
  for(const [f,h,v] of eins) c.agg([['valid',f,h]]).calc(v,`isValid(datum.${f})`).calc('_ek',`datum._art === 4 ? datum.${f} : null`).agg([['sum','_ek','_es'],['valid','_ek','_en']],['_bl']).calc(f,`datum._art === 5 && !datum.${v} && datum._en > 0 ? datum._es : datum.${f}`);
  /* Aufwand negativ geliefert: Zeilen „-“ und ihre Einzelposten umdrehen, danach gilt überall positiv = Aufwand */
  for(const [f] of eins) c.calc('_ek',`datum._pf === -1 ? datum.${f} : null`).agg([['sum','_ek','_es'+f],['valid','_ek','_en'+f]]);
  c.calc('_dreh','(datum._en_a1 > 0 ? datum._es_a1 : datum._en_r1 > 0 ? datum._es_r1 : datum._es_m1) < 0 && datum._vz === -1 ? -1 : 1');
  for(const [f] of eins) c.calc(f,`isValid(datum.${f}) ? datum.${f}*datum._dreh : null`);
  /* Δ der Einzelposten, dann der Zeile darunter */
  paare(c,1); const plus=['_d1','_bd1','_fd1','_t1','_bt1','_ft1'];
  for(const [d,bd,fd,v] of [['_d1','_bd1','_fd1','_vr'],['_t1','_bt1','_ft1','_vm']]){ c.agg([['valid',d,'_np'+d]]).calc('_gp',`datum._art === 5 && !datum._va && !datum.${v} && datum._be > 0`);
    for(const f of [d,bd,fd]) c.calc('_ek',`datum._art === 4 ? datum.${f} : null`).agg([['sum','_ek','_es'],['valid','_ek','_en']],['_bl']).calc(f,`datum._gp ? (datum._en > 0 ? datum._es : null) : datum.${f}`); }
  /* Summen: gelieferte gelten, fehlende werden gerechnet, das Δ nur aus Zeilen mit beiden Werten */
  c.calc('_eq','datum._su ? 1 : 0').fenster([['sum','_eq','_eq']],{sort:[{field:'_q'}],frame:[null,0]});
  const posten='datum._art === 3 || datum._art === 4';
  for(const [f,h,v] of eins){ c.calc('_sx',`datum._su ? datum.${f} : ${posten} || !isValid(datum.${f}) ? null : datum._vz*datum.${f}`); laufend(c,'_sx'); c.calc(f,`datum._su && !datum.${v} && datum.${h} > 0 ? datum._sx : datum.${f}`); }
  for(const [d,bd,fd,v,f] of [['_d1','_bd1','_fd1','_vr','_r1'],['_t1','_bt1','_ft1','_vm','_m1']]){
    const da=`datum._su && isValid(datum._a1) && isValid(datum.${f})`, teils=`(datum._va || datum.${v})`;
    c.calc('_xd',`datum._su ? (${da} && ${teils} ? datum._a1-datum.${f} : null) : ${posten} || !isValid(datum.${d}) ? null : datum._vz*datum.${d}`).calc('_xb',`datum._su ? (${da} && ${teils} ? datum.${f} : null) : ${posten} || !isValid(datum.${bd}) ? null : datum._vz*datum.${bd}`).calc('_xf',`datum._su ? (datum._va && datum.${v} ? 0 : null) : ${posten} ? null : datum.${fd}`);
    laufend(c,'_xd'); laufend(c,'_xb'); laufend(c,'_xf');
    c.calc(d,`datum._su ? (${da} && datum._np${d} > 0 ? datum._xd : null) : datum.${d}`).calc(bd,`datum._su ? datum._xb : datum.${bd}`).calc(fd,`datum._su ? datum._xf : datum.${fd}`); }
  /* Marge = letzte Summe durch Umsatz. Umsatz ist die erste „=“-Zeile, wenn davor kein Aufwand steht, sonst die Summe
     der Erträge vor dem ersten Aufwand. Fehlen Werte in der Summe, bleibt das Δ der Marge leer */
  c.calc('_ek','datum._vz === -1 ? datum._q : null').agg([['min','_ek','_qa'],['valid','_ek','_nm']]).calc('_ek','datum._su ? datum._q : null').agg([['min','_ek','_qs'],['valid','_ek','_ns']]).calc('_us','datum._ns > 0 && (datum._nm === 0 || datum._qs < datum._qa)').calc('_uz','datum._us ? datum._q === datum._qs : !datum._su && datum._art !== 3 && datum._art !== 4 && (datum._nm === 0 || datum._q < datum._qa)');
  c.calc('_e1','datum._su ? datum._fd1 : 0').calc('_e2','datum._su ? datum._ft1 : 0').agg([['max','_e1','_gd'],['max','_e2','_gt']],['_eq']);
  for(const [f,h,v] of eins) c.calc('_e1',`datum._su && isValid(datum.${f}) ? datum.${f} : null`).calc('_e2',`datum._uz && isValid(datum.${f}) ? datum.${f} : 0`).agg([['sum','_e1','_el'],['valid','_e1','_en']],['_eq']).agg([['sum','_e2','_ef']]).calc(f,`datum._art === 3 && !datum.${v} && datum._en > 0 && datum._ef !== 0 ? datum._el/datum._ef : datum.${f}`);
  for(const [d,bd,fd,v,f,g] of [['_d1','_bd1','_fd1','_vr','_r1','_gd'],['_t1','_bt1','_ft1','_vm','_m1','_gt']]) c.calc(d,`datum._art !== 3 ? datum.${d} : isValid(datum._a1) && isValid(datum.${f}) && (datum.${g} === 0 || datum._va && datum.${v}) ? datum._a1-datum.${f} : null`).calc(bd,`datum._art === 3 ? datum.${f} : datum.${bd}`).calc(fd,`datum._art === 3 ? 0 : datum.${fd}`).calc(g,`datum._art === 3 && !(datum._va && datum.${v}) ? datum.${g} : 0`);
  hoehe(c,b);
  /* Zu viele Zeilen: erst Margen, dann Einzelposten, dann kleine Posten je Abschnitt weglassen bzw. zusammenfassen */
  const ordne=()=>c.fenster([['row_number',null,'_i']],{sort:[{field:'_ab'},{field:'_sz'},{field:'_wz'},{field:'_q'}]}).agg([['count',null,'_n']]);
  c.calc('_z3','datum._art === 3 ? 1 : 0').calc('_z4','datum._art === 4 ? 1 : 0').agg([['count',null,'_n'],['sum','_z3','_n3'],['sum','_z4','_n4']]).calc('_rf','datum._n <= datum._m ? 0 : datum._n-datum._n3 <= datum._m ? 1 : 2');
  c.filter('datum._rf === 0 || (datum._art !== 3 && (datum._rf === 1 || datum._art !== 4))').calc('_art','datum._rf === 2 && datum._art === 5 ? 1 : datum._art');
  c.calc('_sz','datum._su || datum._art === 3 ? 1 : 0').calc('_s1','datum._su ? 1 : 0').calc('_ab','datum._eq-datum._s1-(datum._art === 3 ? 1 : 0)').calc('_wz','0'); ordne();
  c.calc('_gr','-max(abs(datum._a1), abs(datum._r1))').agg([['sum','_sz','_ns']]).fenster([['row_number',null,'_dr']],{groupby:['_sz'],sort:[{field:'_gr'},{field:'_i'}]}).fenster([['row_number',null,'_dj']],{groupby:['_ab','_sz'],sort:[{field:'_i'}]}).calc('_e1','datum._sz === 0 && datum._dj === 1 ? 1 : 0').agg([['sum','_e1','_nb']]);
  c.calc('_kz','datum._m-datum._ns-datum._nb').filter('datum._n <= datum._m || datum._sz === 1 || datum._kz >= 0 || datum._ns === 0');
  c.calc('_w0','datum._n > datum._m && datum._sz === 0 && datum._dr > datum._kz ? 1 : 0').agg([['sum','_w0','_wb']],['_ab']).calc('_weg','datum._w0 === 1 && datum._wb > 1').calc('_wz','datum._weg ? 1 : 0');
  const alle=fs.concat(plus); alle.forEach(f=>c.calc('_m'+f,`isValid(datum.${f}) ? ${/^_f/.test(f)?'':'datum._vz*'}datum.${f} : null`)); summen(c,alle.map(f=>'_m'+f),'_y',['_ab','_sz','_wz']);
  c.agg([['count',null,'_zc'],['min','_off','_zoff']],['_ab','_sz','_wz']).fenster([['row_number',null,'_ze']],{groupby:['_ab','_sz','_wz'],sort:[{field:'_i'}]}).filter('!datum._weg || datum._ze === 1');
  alle.forEach(f=>c.calc(f,`datum._weg ? datum._y_m${f} : datum.${f}`));
  c.calc('_k',`datum._weg ? ${lit(c.t.rest)}+' ('+datum._zc+')' : datum._k`).calc('_off','datum._weg ? datum._zoff : datum._off').calc('_vz','datum._weg ? 1 : datum._vz');
  ordne(); c.filter('datum._n-datum._i < datum._m'); ordne();
  prozente(c,1); lueckig(c,1);
  c.calc('_ber','datum._weg').calc('_fett','datum._art === 2 || datum._art === 5').calc('_px','datum._art === 3 ? 1 : 0').calc('_pt',"datum._weg ? '±' : datum._pf === 1 ? '+' : datum._pf === -1 ? '−' : datum._pf === 2 ? '=' : ''");
  c.fenster([['lag','_art','_av']],{sort:[{field:'_i'}]}).calc('_vor','datum._i > 1 && (datum._av === 2 || datum._av === 3) && datum._art !== 2 && datum._art !== 3 ? 1 : 0').calc('_fb',b.grafik?'0':'ckSchwelle1 >= 0 || ckSchwelleProzent >= 0 ? 1.4 : 0.4').calc('_fu','datum._fb+datum._sn*1.2'); lage(c,b);
  c.calc('_lin','datum._i === 1 || datum._art === 3 ? 0 : datum._art === 2 ? 2 : datum._vor > 0 && datum._luft ? 0 : 1');
  /* Laufender Stand der Abweichung. Mehrkosten laufen nach links, „=“ setzt auf der Achse neu auf */
  c.calc('_dv','isValid(datum._d1) && datum._art !== 3 ? datum._vz*datum._d1 : 0').calc('_dk','datum._art === 4 ? datum._dv : 0').agg([['sum','_dk','_dks'],['min','_y','_y1']],['_bl']).calc('_mw','datum._art === 2 || datum._art === 3 ? 0 : datum._art === 5 ? datum._dv-datum._dks : datum._dv').calc('_s1','datum._art === 2 && isValid(datum._d1) ? 1 : 0');
  c.fenster([['sum','_mw','_lv'],['sum','_s1','_blk']],{sort:[{field:'_i'}],frame:[null,0]}).calc('_vk','datum._s1 ? datum._d1-datum._lv : 0').agg([['sum','_vk','_ver']],['_blk']).calc('_bis','datum._lv+datum._ver');
  c.calc('_f1',"!datum._wf || datum._art === 2 ? 0 : datum._bis-datum._dv").calc('_g1',"datum._wf ? datum._bis : datum._art === 3 || !isValid(datum._d1) ? 0 : datum._d1");
  c.fenster([['lead','_y','_yn'],['lead','_art','_an']],{sort:[{field:'_i'}]});
}

/* --- Raster: Spalten, Kopf, Linien, Zahlen, Δ-Balken und Nadeln --- */
function raster(c,o,b){
  const N=b.bloecke, zwei=N===2, sz=o.szenario, fc=sz==='FC', ref=o.referenz, ref2=o.referenz2, F=c.farben, bl=zwei?[1,2]:[1], je=f=>bl.map(f), mx=l=>`max(${l.join(', ')})`;
  if(zwei){ c.param('ckBlock1', o.block1||c.t.monat); c.param('ckBlock2', o.block2||(o.sprache==='en'?'YTD':c.t.kum)); }
  c.param('ckNachkommaProzent', o.nachkommaProzent===undefined?1:o.nachkommaProzent);
  if(b.grafik) c.param('ckKappung', o.kappung||100);          /* Δ% darüber werden gekappt und mit Dreieck markiert */
  else { bl.forEach(k=>c.param('ckSchwelle'+k, o['schwelle'+k]===undefined?b.schwelle:o['schwelle'+k]));   /* Δ schlechter als dieser Betrag wird rot; 0 = automatisch, -1 = aus */
    c.param('ckSchwelleProzent', o.schwelleProzent===undefined?(b.schwelle<0?-1:10):o.schwelleProzent); }
  b.zeilen(c,o,b);
  /* Zahlen */
  const alle=je(k=>['a','r','m'].map(f=>`datum._${f}${k}`)).flat();
  c.calc('_br',`datum._px === 0 && (${alle.map(v=>`(isValid(${v}) && ${v} !== round(${v}))`).join(' || ')}) ? 1 : 0`).agg([['max','_br','_brch']]);
  bl.forEach(k=>c.calc('_aw'+k,`datum._px ? 0 : ${mx(['a','r','m'].map(f=>`abs(datum._${f}${k})`))}`).calc('_dw'+k,`datum._px ? 0 : ${mx(['d','t'].map(f=>`abs(datum._${f}${k})`))}`));
  c.agg(je(k=>[['max','_aw'+k,'_aw'+k],['max','_dw'+k,'_dw'+k]]).flat());
  /* Zweiter Block und zweite Referenz nur, wenn es dafür Werte gibt */
  c.agg([['valid','_m1','_nm1']].concat(zwei?[['valid','_m2','_nm2'],['valid','_a2','_na2'],['valid','_r2','_nr2']]:[])).calc('_bz',zwei?'datum._na2+datum._nr2+datum._nm2 > 0 ? 2 : 1':'1').calc('_hr2',zwei?'datum._nm1+datum._nm2 > 0':'datum._nm1 > 0');
  /* Einheit und Nachkommastellen nach dem kleineren Block, sonst schrumpft der Monat neben dem kumulierten Wert auf 0,2 T */
  const eng=f=>zwei?`datum._${f}1 > 0 && datum._${f}2 > 0 ? min(datum._${f}1, datum._${f}2) : max(datum._${f}1, datum._${f}2)`:`datum._${f}1`;
  if(zwei) bl.forEach(k=>c.calc('_eb'+k,`isValid(datum._em${k}) ? max(min(datum._em${k}, 10*datum._eq${k}), datum._aw${k}/1e4) : 0`));
  c.calc('_amax',eng(zwei?'eb':'aw')).calc('_dmaxa',eng('dw')).zahlenformat();
  const pd='clamp(datum._dez, 1, 2)', pz=(v,plus)=>`(isValid(${v}) ? ${c.fmt(plus?`abs(${v})*100 < 0.5*pow(10,-${pd}) ? 0 : (${v})*100`:`(${v})*100`,plus?`(abs(${v})*100 < 0.5*pow(10,-${pd}) ? '' : '+')+',.'+${pd}+'f'`:`',.'+${pd}+'f'`)}+'${plus?' pp':'%'}' : '')`, nul=(v,a)=>`(isValid(${v}) && abs((${v})/datum._div) < 0.5*pow(10,-datum._ddez) ? ${c.fmt('0',"'.'+datum._ddez+'f'")}+datum._suf : ${a})`, zeichen=b.grafik?`(datum._ks > 0 ? '' : '%')`:"'%'";
  const proz=(v,d)=>`(isValid(${d}) ? ${c.fP(v,'ckNachkommaProzent',false)}+(isValid(${v}) ? ${zeichen} : '') : '')`;
  bl.forEach(k=>{ for(const f of ['a','r','m']) c.calc(`_x${f}${k}`,`datum._px ? ${pz(`datum._${f}${k}`)}${b.guv?`+(datum._${f==='m'?'gt':'gd'} > 0 && isValid(datum._${f}${k}) ? '*' : '')`:''} : ${c.fW(`datum._${f}${k}`)}`);
    for(const [d,p] of [['d','p'],['t','u']]){ const v=`datum._${d}${k}`, zahl=nul(v,c.fD(v)), mark=`+(${stern(d,k)} ? '*' : '')`;
      c.calc(`_x${d}${k}`,`(${b.grafik?`datum._px ? '' : ${zahl}`:`datum._px ? ${pz(v,true)} : ${zahl}`})${mark}`).calc(`_x${p}${k}`,`(${b.grafik?"datum._px ? '' : ":''}${proz(`datum._${p}${k}`,v)})${mark}`); } });
  /* Spaltenköpfe, Pfeil an der sortierenden Spalte */
  const kopf=(n,k)=>b.sortierbar?`${lit(n)}+(ckSortSpalte === ${lit(n)} && ckSortBlock === ${k} ? '(↓)' : '')`:lit(n);
  const SPALTEN=[ref2&&['m',ref2,'N'],['r',ref,'N'],['a',sz,'N'],!b.grafik&&ref2&&['t','Δ'+ref2,'D'],!b.grafik&&ref2&&['u','Δ'+ref2+'%','P'],['d','Δ'+ref,'D'],!b.grafik&&['p','Δ'+ref+'%','P']].filter(Boolean);
  const HK=`(datum._ks > 0 ? 1 : 0)`, laenge=(art,fs,hs)=>c.calc('_l'+art,`max(${je(k=>fs.map(f=>lang(`datum._x${f}${k}`))).flat().join(', ')})`).calc('_h'+art,`${HK}*${Math.max(...hs.map(h=>h.length))}`);
  laenge('N',ref2?['a','r','m']:['a','r'],[sz,ref].concat(ref2||[])); laenge('D',ref2&&!b.grafik?['d','t']:['d'],['Δ'+ref].concat(ref2&&!b.grafik?'Δ'+ref2:[])); laenge('P',ref2&&!b.grafik?['p','u']:['p'],['Δ'+ref+'%'].concat(ref2&&!b.grafik?'Δ'+ref2+'%':[]));
  /* Großbuchstaben, m und w brauchen mehr Platz */
  c.calc('_kl',`(length(datum._k)+0.35*length(replace(datum._k, regexp('[^A-ZÄÖÜmw%&@]', 'g'), '')))*(datum._fett ? 1.08 : 1)`+(b.guv?'+(datum._art === 4 ? 3.2 : 2.1)':'')).agg([['max','_lN','_mN'],['max','_lD','_mD'],['max','_lP','_mP'],['max','_kl','_klm']]);
  for(const [a,p] of [['N',0.65],['D',0.65],['P',0.95]]) c.calc('_w'+a,`max(datum._m${a}, datum._h${a}, 2)*ckF*${breit}+ckF*${p}`);
  /* Der Pfeil verbreitert nur die sortierende Spalte */
  const ws=f=>'datum._w_'+f; let zu=[];
  SPALTEN.forEach(([f,n,art])=>{ c.calc('_w_'+f,b.sortierbar?`datum._w${art}+(ckSortSpalte === ${lit(n)} && datum._ks > 0 ? max(0, ckF*${((n.length+2.9)*breit+0.4).toFixed(2)}-datum._w${art}) : 0)`:`datum._w${art}`); zu.push(`${ws(f)}-datum._w${art}`); });
  c.calc('_zu',zu.join('+'));
  c.calc('_W','max(1, width-2*ckP)').calc('_kw','datum._klm*ckF*0.55+ckF*0.6').calc('_lb',`min(datum._kw, max(ckF*6, datum._W*${b.guv?0.3:0.2}))`).calc('_gl','ckF*0.7').calc('_A',`datum._W-datum._lb-datum._gl*datum._bz`);
  /* Balken- und Nadelflächen: Spanne und Platz für Beschriftungen je Block */
  if(b.grafik){
    bl.forEach(k=>{ c.calc('_lo'+k,`min(datum._f${k}, datum._g${k})`).calc('_hi'+k,`max(datum._f${k}, datum._g${k})`).calc('_li'+k,`datum._f${k} > datum._g${k}`).calc('_bw'+k,`${lang(`datum._xd${k}`)}*ckF*${breit}+ckF*0.8`);
      c.calc('_nl'+k,`datum._li${k} ? datum._bw${k} : 0`).calc('_nr'+k,`datum._li${k} ? 0 : datum._bw${k}`);
      c.calc('_pk'+k,`isValid(datum._p${k}) && datum._px === 0 ? clamp(datum._p${k}, -ckKappung, ckKappung) : 0`).calc('_pw'+k,`${lang(`datum._xp${k}`)}*ckF*${breit}+ckF*1.1`).calc('_pl'+k,`datum._pk${k} < 0 ? datum._pw${k} : 0`).calc('_pr'+k,`datum._pk${k} < 0 ? 0 : datum._pw${k}`); });
    c.agg(je(k=>[['min','_lo'+k,'_mn'+k],['max','_hi'+k,'_mx'+k],['max','_nl'+k,'_la'+k],['max','_nr'+k,'_ra'+k],['min','_pk'+k,'_pn'+k],['max','_pk'+k,'_pm'+k],['max','_pl'+k,'_lp'+k],['max','_pr'+k,'_rp'+k]]).flat());
    bl.forEach(k=>{ c.calc('_mn'+k,`min(0, datum._mn${k})`).calc('_mx'+k,`max(0, datum._mx${k})`).calc('_pn'+k,`min(0, datum._pn${k})`).calc('_pm'+k,`max(0, datum._pm${k})`).calc('_la'+k,`max(ckF*0.5, datum._la${k})`).calc('_ra'+k,`max(ckF*4.6-datum._la${k}, datum._ra${k})`).calc('_lp'+k,`max(ckF*0.7, datum._lp${k})`).calc('_rp'+k,`max(ckF*4.6-datum._lp${k}, datum._rp${k})`); });
    const da=k=>k===2?'(datum._bz-1)*':''; c.calc('_gA',je(k=>`${da(k)}(datum._la${k}+datum._ra${k}+datum._gl)`).join('+')).calc('_gP',je(k=>`${da(k)}(datum._lp${k}+datum._rp${k}+datum._gl)`).join('+')).calc('_mA','datum._gA+ckF*2.5*datum._bz').calc('_mP','datum._gP+ckF*2.5*datum._bz');
  }
  /* Stufen: was passt nebeneinander? Vorne steht, was zuletzt wegfällt: Ist, Δ, Referenz, Δ%, zweite Referenz */
  const st=[]; const w=(n,d,p,g)=>`datum._bz*(datum._wN*${n}+datum._wD*${d}+datum._wP*${p}+datum._gl*${g}+datum._zu)`;
  if(b.grafik){ if(ref2) st.push([6,w(3,0,0,0)+'+datum._mA+datum._mP']); st.push([5,w(2,0,0,0)+'+datum._mA+datum._mP'],[4,w(2,0,0,0)+'+datum._mA'],[3,w(1,0,0,0)+'+datum._mA']); }
  else { if(ref2) st.push([6,w(3,2,2,2)]); st.push([5,w(2,1,1,1)],[4,w(2,1,0,1)]); }
  st.push([2,w(1,1,0,1)]); if(zwei) st.push([1,w(1,0,0,0)]);
  c.calc('_st',st.reduceRight((r,[n,x])=>`${n===6?'datum._hr2 && ':''}datum._A >= ${x} ? ${n} : ${r}`,zwei?'0':'1'));
  const vis=b.grafik?{m:'datum._st === 6',r:'datum._st >= 4',a:'true',d:'datum._st === 2'}:{m:'datum._st === 6',r:'datum._st >= 4',a:'true',t:'datum._st === 6',u:'datum._st === 6',d:'datum._st >= 2',p:'datum._st >= 5'};
  const vA='datum._st >= 3', vP='datum._st >= 5', B2='(datum._st > 0 && datum._bz === 2)', VA=k=>k===2?`(${vA} && ${B2})`:vA, VP=k=>k===2?`(${vP} && ${B2})`:vP;
  /* Spaltenlage je Block: _o… ist der rechte Rand ab Blockanfang, gestreckt, wenn Platz ist */
  let vor='0'; SPALTEN.forEach(([f,,art])=>{ c.calc('_o'+f,`${vor}+(${vis[f]} ? ${ws(f)}${art==='D'?'+datum._gl':''} : 0)`); vor='datum._o'+f; });
  c.calc('_nb','datum._st > 0 ? datum._bz : 1').calc('_lz',`max(0, datum._A-${vor}*datum._nb${b.grafik?`-(${vA} ? datum._mA : 0)-(${vP} ? datum._mP : 0)`:''})`).calc('_lz',`clamp(datum._kw-datum._lb, 0, datum._lz${b.grafik?`*(${vA} ? 0.4 : 1)`:''})`).calc('_A','datum._A-datum._lz').calc('_sk',b.grafik?`${vA} ? 1 : clamp(datum._A/max(1, ${vor}*datum._nb), 1, ${zwei?'datum._bz === 1 ? 4 : 1.9':'1.9'})`:`clamp(datum._A/max(1, ${vor}*datum._nb), 1, ${zwei?'datum._bz === 1 ? 4 : 1.9':'1.9'})`).calc('_nw',`${vor}*datum._sk`);
  if(b.grafik){
    /* gleiche Einheit, gleiche Skala: ein Faktor für alle Δ, einer für alle Δ% */
    c.calc('_fr',`max(0, datum._A-datum._bz*datum._nw-datum._gA-(${vP} ? datum._gP : 0))`).calc('_fA',`${vP} ? datum._fr*0.5 : datum._fr`).calc('_sA',je(k=>`datum._mx${k}-datum._mn${k}`).join('+')).calc('_sP',je(k=>`datum._pm${k}-datum._pn${k}`).join('+'));
    c.calc('_u',`${vA} ? datum._fA/max(1e-9, datum._sA) : 0`).calc('_up',`${vP} ? (datum._fr-datum._fA)/max(1e-9, datum._sP) : 0`);
    /* Beschriftungen innerhalb der Fläche brauchen keinen Rand: Platz zurückgeben */
    bl.forEach(k=>c.calc('_nl'+k,`datum._li${k} ? datum._bw${k}-(datum._lo${k}-datum._mn${k})*datum._u : 0`).calc('_nr'+k,`datum._li${k} ? 0 : datum._bw${k}-(datum._mx${k}-datum._hi${k})*datum._u`));
    c.agg(je(k=>[['max','_nl'+k,'_lc'+k],['max','_nr'+k,'_rc'+k]]).flat()); bl.forEach(k=>c.calc('_lc'+k,`max(ckF*0.5, datum._lc${k})`).calc('_rc'+k,`max(ckF*4.6-datum._lc${k}, datum._rc${k})`));
    c.calc('_u',`${vA} && datum._sA > 0 ? datum._u+max(0, ${je(k=>`datum._la${k}+datum._ra${k}-datum._lc${k}-datum._rc${k}`).join('+')})/datum._sA : 0`);
    bl.forEach(k=>c.calc('_nl'+k,`datum._pk${k} < 0 ? datum._pw${k}-(datum._pk${k}-datum._pn${k})*datum._up : 0`).calc('_nr'+k,`datum._pk${k} < 0 ? 0 : datum._pw${k}-(datum._pm${k}-datum._pk${k})*datum._up`));
    c.agg(je(k=>[['max','_nl'+k,'_ld'+k],['max','_nr'+k,'_rd'+k]]).flat()); bl.forEach(k=>c.calc('_ld'+k,`max(ckF*0.7, datum._ld${k})`).calc('_rd'+k,`max(ckF*4.6-datum._ld${k}, datum._rd${k})`));
    c.calc('_up',`${vP} && datum._sP > 0 ? datum._up+max(0, ${je(k=>`datum._lp${k}+datum._rp${k}-datum._ld${k}-datum._rd${k}`).join('+')})/datum._sP : 0`);
    bl.forEach(k=>c.calc('_wa'+k,`${vA} ? datum._lc${k}+datum._rc${k}+(datum._mx${k}-datum._mn${k})*datum._u : 0`).calc('_wp'+k,`${vP} ? datum._ld${k}+datum._rd${k}+(datum._pm${k}-datum._pn${k})*datum._up : 0`).calc('_bb'+k,`datum._nw+(${vA} ? datum._gl+datum._wa${k} : 0)+(${vP} ? datum._gl+datum._wp${k} : 0)`));
  } else bl.forEach(k=>c.calc('_bb'+k,'datum._nw'));
  if(zwei) c.calc('_lb',`max(1, min(datum._kw*1.15, datum._W-datum._bb1-(${B2} ? datum._bb2+datum._gl*2 : datum._gl)))`).calc('_X1','datum._bz === 2 ? ckP : ckP+datum._lb+datum._gl').calc('_Xn','datum._bz === 2 ? ckP+datum._bb1+datum._gl : ckP').calc('_X2','datum._Xn+datum._lb+datum._gl');
  else c.calc('_lb','max(1, min(datum._kw*1.15, datum._W-datum._bb1-datum._gl))').calc('_Xn','ckP').calc('_X1','ckP+datum._lb+datum._gl');
  if(b.grafik) bl.forEach(k=>c.calc('_aa'+k,`datum._X${k}+datum._nw+datum._gl`).calc('_ca'+k,`datum._aa${k}+datum._lc${k}-datum._mn${k}*datum._u`).calc('_ap'+k,`datum._aa${k}+datum._wa${k}+datum._gl`).calc('_cp'+k,`datum._ap${k}+datum._ld${k}-datum._pn${k}*datum._up`));
  /* Quickinfo */
  c.tipp([['Kategorie','datum._k','text']].concat(je(k=>{ const n=x=>k===2?x+' '+BL[1]:x, np=x=>k===2?`${x} ${BL[1]} %`:x+' %'; return [[n(sz),`datum._a${k}`],[n(ref),`datum._r${k}`],[n('Δ'+ref),`datum._d${k}`,'delta'],[np('Δ'+ref),`datum._p${k}`,'prozent']].concat(ref2?[[n(ref2),`datum._m${k}`]].concat(b.grafik?[]:[[n('Δ'+ref2),`datum._t${k}`,'delta'],[np('Δ'+ref2),`datum._u${k}`,'prozent']]):[]); }).flat()));

  const eins={auswahl:false,tip:false}, fett=E("datum._fett ? 'bold' : 'normal'"), klein='max(8, ckF*0.88)', groesse=b.guv?`datum._px ? ${klein} : ckF`:'ckF';
  const kursiv=l=>{ if(b.guv) l.mark.fontStyle={expr:"datum._px ? 'italic' : 'normal'"}; return l; };
  /* Zellen einer Zeile als Liste [rechter Rand, Breite, Art …]: eine Ebene statt vieler */
  const zellen=(f,filter)=>`[${je(k=>SPALTEN.filter(filter||(()=>true)).map(s=>f(s,k))).flat().join(', ')}]`, X=(f,k)=>`datum._X${k}+datum._o${f}*datum._sk`, sicht=(f,k)=>`(${vis[f]})${k===2?' && '+B2:''}`;
  const liste=(ausdruck,x)=>[{calculate:ausdruck,as:'_zl'},{flatten:['_zl'],as:['_z']}].concat(x||[],{filter:'isValid(datum._z)'});
  /* Linien je Spalte */
  const seg=`[${['[datum._Xn, datum._Xn+datum._lb]'].concat(je(k=>SPALTEN.map(([f])=>`${sicht(f,k)} ? [${X(f,k)}-(${ws(f)}-ckF*0.35)*datum._sk, ${X(f,k)}] : null`)).flat(), b.grafik?je(k=>[`${VA(k)} ? [datum._aa${k}, datum._aa${k}+datum._wa${k}] : null`,`${VP(k)} ? [datum._ap${k}, datum._ap${k}+datum._wp${k}] : null`]).flat():[]).join(', ')}]`;
  const strich=(name,wenn,y,farbe,dicke)=>c.linie({...eins,name,vor:[{filter:wenn}].concat(liste(seg)),x:'datum._z[0]',x2:'datum._z[1]',y,farbe,dicke});
  strich('zeilenlinie','datum._lin === 1','datum._y-datum._rh/2','#D0D0D0',0.8);
  strich('summenlinie','datum._lin === 2','datum._y-datum._rh/2',F.ist,E('max(1.2, ckF*0.1)'));
  /* Kopf: Szenario als Balken unter den Spaltennamen, übrige Spalten mit Strich */
  const erste='datum._i === 1 && datum._ks > 0', ky='ckO+datum._kb', ob=ky+'+ckF*1.4', un=ky+'+ckF*1.68';
  const kseg=`[${['[datum._Xn, datum._Xn+datum._lb]'].concat(je(k=>SPALTEN.filter(s=>s[2]!=='N').map(([f])=>`${sicht(f,k)} ? [${X(f,k)}-(${ws(f)}-ckF*0.35)*datum._sk, ${X(f,k)}] : null`)).flat(), b.grafik?je(k=>[`${VA(k)} ? [datum._aa${k}, datum._aa${k}+datum._wa${k}] : null`,`${VP(k)} ? [datum._ap${k}, datum._ap${k}+datum._wp${k}] : null`]).flat():[]).join(', ')}]`;
  c.linie({...eins,name:'kopflinie',vor:[{filter:erste}].concat(liste(kseg)),x:'datum._z[0]',x2:'datum._z[1]',y:ky+'+ckF*1.54',dicke:E('max(1.2, ckF*0.1)')});
  /* Plan im Kopf als Doppellinie statt als geschlossener Kasten */
  const szen=(n,q)=>{ if(n!=='PL'&&n!=='BU') return c.szenario(n,q); for(const y of [`(${q.y})+0.6`,`(${q.y2})-0.6`]) c.linie({...q,y,y2:undefined,dicke:E('max(1.2, ckF*0.09)')}); };
  const notation=(name,wenn,y,y2)=>SPALTEN.filter(s=>s[2]==='N').forEach(([f,n])=>szen(n,{...eins,name,vor:[{filter:wenn}].concat(liste(`[${je(k=>`${sicht(f,k)} ? [${X(f,k)}-(${ws(f)}-ckF*0.35)*datum._sk, ${X(f,k)}] : null`).join(', ')}]`)),x:'datum._z[0]',x2:'datum._z[1]',y,y2}));
  notation('kopfnotation',erste,ob,un);
  if(b.guv&&!b.grafik) notation('fussnotation','datum._i === datum._n && datum._fus','datum._unten+ckF*0.12','datum._unten+ckF*0.4');
  /* Ohne Platz für den Blocktitel steht er anstelle von AC, wenn das die einzige Spalte ist */
  const kn=(n,f,k)=>zwei&&f==='a'?`(datum._kb === 0 && datum._st < 2 ? ckBlock${k} : ${kopf(n,k)})`:kopf(n,k);
  c.schrift({...eins,name:'kopf',vor:[{filter:erste}].concat(liste(zellen(([f,n],k)=>`${sicht(f,k)} ? [${X(f,k)}-ckF*0.15, ${kn(n,f,k)}, ${ws(f)}*datum._sk] : null`))),align:'right',x:'datum._z[0]',y:ky+'+ckF*0.72',text:'datum._z[1]',breite:'datum._z[2]-ckF*0.1'});
  if(b.grafik) c.schrift({...eins,name:'kopf',vor:[{filter:erste}].concat(liste(`[${je(k=>[`${VA(k)} ? [datum._aa${k}+datum._wa${k}/2, ${kopf('Δ'+ref,k)}, datum._wa${k}] : null`,`${VP(k)} ? [datum._ap${k}+datum._wp${k}/2, ${kopf('Δ'+ref+'%',k)}, datum._wp${k}] : null`]).flat().join(', ')}]`)),x:'datum._z[0]',y:ky+'+ckF*0.72',text:'datum._z[1]',breite:'datum._z[2]'});
  if(zwei) bl.forEach(k=>{ const w=`datum._i === 1 && datum._kb > 0${k===2?' && '+B2:''}`;
    c.schrift({...eins,name:'block',wenn:w,x:`datum._X${k}+datum._bb${k}/2`,y:'ckO+ckF*0.65',text:'ckBlock'+k,breite:`datum._bb${k}`});
    c.linie({...eins,name:'blocklinie',wenn:w,x:`datum._X${k}`,x2:`datum._X${k}+datum._bb${k}`,y:'ckO+ckF*1.4',dicke:E('max(1.2, ckF*0.1)')}); });
  const zeile={x:'0',x2:'width',y:'datum._y-datum._rh/2',y2:'datum._y+datum._rh/2'};
  /* Zeilennamen; in der GuV steht das Rechenzeichen in einer eigenen schmalen Spalte */
  if(b.guv){ c.schrift({...eins,auswahl:true,name:'zeichen',wenn:"datum._pt !== '' && datum._lb > ckF*3",x:'datum._Xn+ckF*0.45',y:'datum._y',text:'datum._pt',fett}); }
  const ein=b.guv?'(datum._lb > ckF*3 ? ckF*(datum._art === 4 ? 1.7 : 1.1) : 0)':'0';
  kursiv(c.schrift({name:'zeilen',align:'left',x:'datum._Xn+'+ein,y:'datum._y',text:'datum._k',breite:'datum._lb-'+ein,fett,groesse}));
  /* Zahlen. Rot, wenn die gedruckte Zahl schlechter ist als die gedruckte Schwelle */
  const rund=(v,d)=>`round((${v})*pow(10, ${d}))`, besser='(ckHoeherIstBesser ? 1 : -1)*datum._vz';
  if(!b.grafik) bl.forEach(k=>{ c.calc('_au',`datum._fett && datum._i === datum._n || datum._e === 3 ? ${mx(['a','r'].map(f=>`abs(datum._${f}${k})`))} : 0`).agg([['max','_au','_ax']]).calc('_ax',`max(datum._ax > 0 ? datum._ax : datum._aw${k}, 1e-12)*0.007`).calc('_sq',`pow(10, floor(log(datum._ax)/log(10)))`).calc('_sq'+k,`ckSchwelle${k} > 0 ? ckSchwelle${k} : ckSchwelle${k} === 0 && datum._amax > 0 ? max(1, round(datum._ax/datum._sq))*datum._sq : null`); });
  const rot=(f,art,k)=>b.grafik?`(isValid(datum._d${k}) && datum._d${k} !== 0 ? ((datum._d${k} > 0) === ckHoeherIstBesser) === (datum._vz > 0) ? ckGut : ckSchlecht : ${lit(F.text)})`
    :art==='D'?`(datum._px === 0 && isValid(datum._sq${k}) && isValid(datum._${f}${k}) && ${rund(`datum._${f}${k}/datum._div*${besser}`,'datum._ddez')} < -${rund(`datum._sq${k}/datum._div`,'datum._ddez')} ? ckSchlecht : ${lit(F.text)})`
    :`(ckSchwelleProzent >= 0 && isValid(datum._${f}${k}) && ${rund(`datum._${f}${k}*${besser}`,'ckNachkommaProzent')} < -${rund('ckSchwelleProzent','ckNachkommaProzent')} ? ckSchlecht : ${lit(F.text)})`;
  SPALTEN.forEach(([f,n,art])=>kursiv(c.schrift({name:'zahl_'+({a:'ac',r:'ref',m:'ref2',d:'delta',p:'prozent',t:'delta2',u:'prozent2'})[f],vor:liste(`[${je(k=>`${sicht(f,k)} ? [${X(f,k)}-ckF*0.15, datum._x${f}${k}, ${art==='N'?lit(F.text):rot(f,art,k)}] : null`).join(', ')}]`),align:'right',x:'datum._z[0]',y:'datum._y',text:'datum._z[1]',farbe:art==='N'?F.text:E('datum._z[2]'),fett,groesse})));
  /* Fußzeile mit den Schwellen */
  if(!b.grafik){ const vor=b.guv?"'>'":"(ckHoeherIstBesser ? '<−' : '>+')", wenn=`datum._i === datum._n && datum._fus && datum._st >= 5 && (ckSchwelleProzent >= 0 || isValid(datum._sq1))`, y=`datum._unten+ckF*${b.guv?1.15:0.8}`;
    const l=c.schrift({...eins,name:'schwellen',vor:[{filter:wenn}].concat(liste(`[${[`${X('a',1)} > ckP+ckF*${b.guv?12:5.8} ? [${X('a',1)}-ckF*0.15, ${lit(b.guv?(o.sprache==='en'?'Δ in red if worse by:':'Δ rot, wenn schlechter um:'):o.sprache==='en'?'Δ in red if:':'Δ rot, wenn:')}] : null`].concat(je(k=>SPALTEN.filter(s=>s[2]!=='N').map(([f,,art])=>art==='D'?`${sicht(f,k)} && isValid(datum._sq${k}) ? [${X(f,k)}-ckF*0.15, ${vor}+${c.fmt(`datum._sq${k}/datum._div`,"',.'+datum._ddez+'f'")}+datum._suf] : null`:`${sicht(f,k)} && ckSchwelleProzent >= 0 ? [${X(f,k)}-ckF*0.15, ${vor}+ckSchwelleProzent+'%'] : null`)).flat()).join(', ')}]`)),align:'right',x:'datum._z[0]',y,text:'datum._z[1]',farbe:F.leise,groesse:klein}); l.mark.fontStyle='italic'; }

  /* Stern am Δ: in der Summe fehlt mindestens einer Zeile ein Wert */
  c.schrift({...eins,name:'hinweis',wenn:'datum._i === datum._n && datum._fus && datum._sn > 0',align:'left',x:'ckP',y:`datum._unten+ckF*(${b.grafik?'0.8':b.guv?'datum._fb > 1 ? 2.35 : 1.2':'datum._fb > 0 ? 2 : 0.8'})`,text:lit(o.sprache==='en'?'* Values missing, Δ only from rows with both values':'* Werte fehlen, Δ nur aus Zeilen mit beiden Werten'),breite:'width-2*ckP',farbe:F.leise,groesse:klein});

  if(b.grafik) bl.forEach(k=>{
    const farbe=E(`!isValid(datum._d${k}) || datum._d${k} === 0 ? ${lit(F.neutral)} : ((datum._d${k} > 0) === ckHoeherIstBesser) === (datum._vz > 0) ? ckGut : ckSchlecht`), oben='datum._oben', unten='datum._unten';
    /* Δ als Balken von der Achse oder als Schritt im Wasserfall; winzige Balken mindestens 1,5 px, sonst deckt sie der Verbinder zu */
    const x=v=>`datum._ca${k}+(${v})*datum._u`, w=`${VA(k)} && datum._px === 0 && isValid(datum._d${k})`, g={x:x('datum._f'+k),x2:`datum._ca${k}+(datum._g${k})*datum._u+(abs(datum._g${k}-datum._f${k})*datum._u < 1.5 ? (datum._g${k} < datum._f${k} ? -1.5 : 1.5) : 0)`,y:'datum._y-datum._bh/2',y2:'datum._y+datum._bh/2'};
    c.achse(ref,{...eins,name:'achse',senkrecht:true,wenn:`${VA(k)} && datum._i === 1`,x:'datum._ca'+k,y:oben,y2:unten});
    if(b.guv){ const wf='datum._wf && '+VA(k);
      c.linie({...eins,name:'verbinder',wenn:`${wf} && datum._i < datum._n && !(datum._an === 3 && datum._i === datum._n-1) && isValid(datum._yn) && !(datum._art === 2 && datum._an === 2)`,x:x('datum._g'+k),y:'datum._y',y2:'datum._yn',farbe:F.linie,dicke:1});
      c.linie({...eins,name:'klammer',wenn:`${wf} && datum._art === 5`,x:x('datum._f'+k),y:'datum._y1',y2:'datum._y',farbe:F.linie,dicke:1}); }
    if(fc){ c.flaeche({name:'abw_absolut',...g,wenn:`${w} && datum._d${k} !== 0`,fuell:F.grund,strich:farbe}); c.schraffur({name:'abw_absolut',...g,wenn:`${w} && datum._d${k} !== 0`,farbe}); }
    else c.flaeche({name:'abw_absolut',...g,wenn:`${w} && datum._d${k} !== 0`,fuell:farbe});
    const xt=`datum._li${k} ? ${x('datum._lo'+k)}-ckF*0.35 : ${x('datum._hi'+k)}+ckF*0.35`;
    if(b.guv&&o.hintergrund!==false) c.flaeche({...eins,name:'textgrund',wenn:`${w} && datum._wf`,x:`(${xt})+(datum._li${k} ? -1 : 1)*(datum._bw${k}-ckF*0.8)`,x2:xt,y:'datum._y-ckF*0.45',y2:'datum._y+ckF*0.45',fuell:F.grund,deck:0.75});
    c.schrift({name:'abw_text',wenn:w,align:E(`datum._li${k} ? 'right' : 'left'`),x:xt,y:'datum._y',text:'datum._xd'+k,fett});
    /* Δ% als Nadel, Kopf in Szenario-Notation, gekappt als Dreieck */
    const xp=`datum._cp${k}+datum._pk${k}*datum._up`, wp=`${VP(k)} && datum._px === 0 && isValid(datum._p${k})`, im=`abs(datum._p${k}) <= ckKappung`, links=`datum._pk${k} < 0`;
    c.achse(ref,{...eins,name:'achse',senkrecht:true,wenn:`${VP(k)} && datum._i === 1`,x:'datum._cp'+k,y:oben,y2:unten});
    c.punkt({name:'nadelkopf',wenn:`${wp} && ${im}`,x:xp,y:'datum._y',form:fc?FCQ:'square',groesse:E('pow(clamp(datum._rh*0.4, 4, ckF*0.62), 2)'),fuell:fc?F.grund:F.ist,strich:F.ist,dicke:fc?0.9:1.2});
    c.punkt({name:'gekappt',wenn:`${wp} && !(${im})`,x:xp,y:'datum._y',form:E(`${links} ? 'triangle-left' : 'triangle-right'`),groesse:E('pow(clamp(datum._rh*0.45, 5, ckF*0.8), 2)'),fuell:farbe,strich:farbe});
    c.linie({name:'abw_prozent',wenn:wp,x:'datum._cp'+k,x2:xp,y:'datum._y',farbe,dicke:E('clamp(datum._rh*0.17, 1.5, 4.5)')});
    c.schrift({name:'prozent_text',wenn:`${VP(k)} && datum._px === 0`,align:E(`${links} ? 'right' : 'left'`),x:`${xp}+(${links} ? -1 : 1)*ckF*0.65`,y:'datum._y',text:'datum._xp'+k,fett,farbe:E(`isValid(datum._p${k}) ? ${lit(F.text)} : ${lit(F.leise)}`)});
  });
  /* Ganze Zeile als Klickfläche mit Quickinfo, zuoberst */
  c.flaeche({name:'zeile',wenn:'!datum._ber',auswahl:false,...zeile,fuell:'transparent'});
  /* Klick auf gerechnete Zeilen: Zwischensummen wählen ihre Gruppe, Summe und Übrige heben die Auswahl auf */
  if(c.hat('g')) c.decke({...zeile,wenn:'datum._e === 2 && !datum._weg',rolle:'g'});
  c.decke({wenn:erste,tip:false,x:'0',x2:'width',y:'ckO',y2:un});   /* Spaltenköpfe */
  c.decke({...zeile,wenn:c.hat('g')?'datum._ber && (datum._e !== 2 || datum._weg)':'datum._ber'});
}

/* Felder und Beispieldaten */
const F_NAME={rolle:'k', name:'Kategorie', typ:'text', art:'column', info:'Zeile, z. B. Land oder Produktgruppe.'};
const F_GUV={rolle:'k', name:'Kategorie', typ:'text', art:'column', info:'Zeile der GuV. Zeichen am Anfang: „+“ Ertrag, „-“ Aufwand, „=“ Summe, „>“ Einzelposten der nächsten Zeile, „%“ Marge als Anteil (0,40 für 40 %). Leere Summen und Margen werden gerechnet, Power BI liefert Zeilen ohne jeden Wert aber nur mit „Elemente ohne Daten anzeigen“. Ohne Zeichen zählt jede Zeile als Ertrag und Δ steht als Balken.'};
const werteFelder=o=>[Object.assign({},F_AC,{name:o.szenario,info:o.szenario==='FC'?'Forecast.':'Ist.'}), refFeld(o,'ref',o.referenz)].concat(o.referenz2?[refFeld(o,'ref2',o.referenz2)]:[]);
const blockFelder=o=>(o.gruppen===false?[]:[F_GRP]).concat([F_NAME],werteFelder(o),werteFelder(o).map(f=>Object.assign({},f,{rolle:f.rolle+'b',name:f.name+' kum',info:'Derselbe Wert kumuliert seit Jahresbeginn.'})));
const guvFelder=o=>[F_GUV].concat(werteFelder(o));
/* Gruppe, Zeile, dann PY, PL, AC im Monat und kumuliert */
const KUECHE=[['Kochen','Töpfe',142,151,139,1490,1560,1588],['Kochen','Pfannen',118,128,121,1262,1310,1275],['Kochen','Messer & Bretter',162,170,186,1705,1780,1864],['Kochen','Übrige',44,46,41,470,488,452],
  ['Backen','Backformen',71,69,74,742,735,768],['Backen','Rührgeräte',92,104,97,1010,1088,1061],['Backen','Teigwaren',33,30,36,351,340,372],['Backen','Übrige',25,27,27,268,281,279],
  ['Erleben','Kochabende',49,55,52,512,560,541],['Erleben','Kurse',14,19,24,166,190,231],['Erleben','Bücher',30,28,31,322,305,318]];
const sz=(o,py,pl)=>({ref:o.referenz==='PY'?py:pl, ref2:o.referenz2==='PY'?py:pl});
const kuecheDaten=o=>KUECHE.map(([g,k,py,pl,ac,pyb,plb,acb])=>{ const a=sz(o,py,pl), b=sz(o,pyb,plb); return {g,k:o.gruppen===false&&k==='Übrige'?g:k,ac,ref:a.ref,ref2:a.ref2,acb,refb:b.ref,ref2b:b.ref2}; });
const GUV=[['+ Onlineshop',412.4,430.0,441.6],['+ Kochkurse',88.2,95.0,102.3],['+ Kochbücher',36.5,35.0,33.1],['=Umsatz',537.1,560.0,577.0],['+ Sonstige Erträge',12.0,10.5,14.2],['> Wareneinkauf',214.8,221.0,229.4],['> Personalaufwand',131.6,136.0,133.2],['> Miete und Energie',48.3,50.0,55.7],['> Werbung',27.4,30.0,24.6],['- Betriebsaufwand',422.1,437.0,442.9],['=Betriebsergebnis',127.0,133.5,148.3],['% Umsatzrendite',0.2365,0.2384,0.2570],['+ Finanzergebnis',4.1,3.0,2.2],['=Ergebnis vor Steuern',131.1,136.5,150.5],['- Ertragsteuern',39.3,41.0,45.2],['=Jahresergebnis',91.8,95.5,105.3]];
const guvDaten=o=>GUV.map(([k,py,pl,ac])=>Object.assign({k,ac},sz(o,py,pl)));

/* Szenarien und Δ nennt der Tabellenkopf; welche Spalten passen, entscheidet erst die Kachel */
const T=(de,en)=>({de:['DataKitchen Inc.',de,'2026'],en:['DataKitchen Inc.',en,'2026']});
const def=(id,de,en,inf,felder,beispiel,titel,b,vorgabe)=>CKD.typ(id,{gruppe:'struktur', name:{de,en}, info:{de:inf[0],en:inf[1]}, felder, beispiel, titel, vorgabe:Object.assign({szenario:'AC',referenz:'PL'},vorgabe), bau:(c,o)=>raster(c,o,b)});
const U=T('Umsatz in Tsd. EUR','Net sales in EUR k'), G=T('Gewinn- und Verlustrechnung in Mio. EUR','Income statement in EUR m');
def('zweiblock-zahlen','Zweiblock-Tabelle','Two-block table',['Monat links, kumuliert rechts, Zeilennamen in der Mitte. Zahlen je Szenario mit Δ und Δ%, Zwischensummen, Rot ab einstellbarer Schwelle.','Month on the left, year to date on the right, row names in the middle. Numbers per scenario with Δ and Δ%, subtotals, red beyond an adjustable threshold.'],blockFelder,kuecheDaten,U,{bloecke:2,zeilen:gruppenzeilen,sortierbar:true,schwelle:0},{referenz2:'PY'});
def('zweiblock-varianz','Zweiblock-Tabelle mit Δ-Balken','Two-block table with Δ bars',['Monat links, kumuliert rechts, Zeilennamen in der Mitte. Δ als Balken und Δ% als Nadeln, in beiden Blöcken auf derselben Skala.','Month on the left, year to date on the right, row names in the middle. Δ as bars and Δ% as pins, on the same scale in both blocks.'],blockFelder,kuecheDaten,U,{bloecke:2,zeilen:gruppenzeilen,sortierbar:true,grafik:true},{referenz2:null});
def('guv-tabelle','GuV-Tabelle','P&L table',['GuV als Zahlentabelle mit Rechenzeichen, mehreren Szenarien, Δ und Δ%. Leere Summen und Margen werden gerechnet.','P&L as a table of numbers with calculation signs, several scenarios, Δ and Δ%. Empty totals and margins are calculated.'],guvFelder,guvDaten,G,{bloecke:1,guv:true,zeilen:guvzeilen,schwelle:-1},{referenz2:'PY'});
def('guv-tabelle-wasserfall','GuV-Tabelle mit Δ-Wasserfall','P&L table with Δ waterfall',['Zahlen je Szenario, daneben Δ als Wasserfall oder als Balken und Δ% als Nadeln. Mehrkosten laufen nach links und sind rot.','Numbers per scenario, with Δ as a waterfall or as bars and Δ% as pins. Higher costs run to the left and are red.'],guvFelder,guvDaten,G,{bloecke:1,guv:true,grafik:true,zeilen:guvzeilen},{referenz2:null});
})();
