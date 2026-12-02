/* ================================================================
   Planeten-Sieb · gemeinsamer Code für zweite-erde-analyse.html und das Kapitel „Selbst sieben“ in
   zweite-erde-story.html. Punkte in Fächern, einfärben, eingrenzen, Liste.

   PlanetenSieb.mount(wurzel, {
     daten:  window.SIEB_DATEN (assets/zweite-erde/sieb-daten.js, von build_analyse.py erzeugt):
             n, merkmale, dims, codes (je Planet eine Ziffer je Merkmal, aneinandergereiht), hinweise, weg
     basis:  je Planet [Name, Lichtjahre, Radius, Schwerkraft, Licht] in derselben Reihenfolge wie codes
     liste:  {Index: [16 Werte]} für die Planeten im Rennen (Chance, Erwartungswert, Rang, Spannen, Hinweise)
     ausgabe: "datei" (CSV speichern, Voreinstellung) oder "kopieren" (Text in die Zwischenablage)
     ende:   {href, text, klick}  Verweis, der auf der letzten Stufe des Wegs erscheint
     ueberschrift: 2 oder 3 (Ebene der Listen-Überschrift)
   })
   Alle Einteilungen entstehen beim Bauen; hier wird nur gezeichnet. Das Rad und Wischen über der Bühne
   scrollen die Seite: die Bühne fängt keine Scroll-Ereignisse ab.
================================================================ */
(function(){
"use strict";
const fmt = n => Math.round(n).toLocaleString("de-DE");
const fmtN = (n,d=1) => n.toLocaleString("de-DE", {minimumFractionDigits:d, maximumFractionDigits:d});
const fmtG = n => n == null ? "–" : (n >= 100 ? fmt(n) : n >= 10 ? fmtN(n,0) : n >= 1 ? fmtN(n,1) : n >= 0.1 ? fmtN(n,2)
  : n.toLocaleString("de-DE", {maximumSignificantDigits:2}));
const esc = s => String(s).replace(/[&<>"]/g, c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const HINWEIS_TEXT = {umstritten:"Existenz umstritten", einstrahlung_widerspruch:"Einstrahlung widersprüchlich",
  exzentrizitaet_unbekannt:"Bahnform unbekannt", nur_mindestmasse:"nur Mindestmasse", standardfehler_genutzt:"Fehler angenommen",
  dichte_unplausibel:"Dichte unplausibel", grenzfall_kandidat:"Grenzfall bei 50 %", qualitaet_nicht_belastbar:"Qualität nicht belastbar"};
const NEUTRAL = "#c3c2b7", GRENZE = 60;
let zaehler = 0;

function mount(wurzel, opt){
  const D = opt.daten, B = opt.basis, LISTE = opt.liste || {};
  const DIMS = D.dims, MERK = D.merkmale, K = MERK.length;
  if (D.codes.length !== B.length * K) throw new Error("Planeten-Sieb: Codes und Basis passen nicht zusammen");
  const CODE = Object.fromEntries(MERK.map((k,j)=>[k, j+1]));          // Spalte des Merkmals in einer Planetenzeile
  const F = {lj:K+1, r:K+2, g:K+3, s:K+4};
  const P = B.map((b,i)=>{
    const z = [b[0]];
    for (let j=0; j<K; j++) z.push(D.codes.charCodeAt(i*K + j) - 48);
    z.push(b[1], b[2], b[3], b[4]);
    return {i, z, x:0, y:0, s:0, a:0, x0:0, y0:0, s0:0, a0:0, x1:0, y1:0, s1:0, a1:0, farbe:NEUTRAL};
  });
  const N_BEWERTBAR = Object.keys(LISTE).length;
  const REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const mob = () => matchMedia("(max-width: 760px)").matches;
  const id = opt.id || ("sb" + (++zaehler)), h = opt.ueberschrift === 2 ? "h2" : "h3";
  const ende = opt.ende || null, kopieren = opt.ausgabe === "kopieren";

  wurzel.classList.add("sieb");
  wurzel.innerHTML = `
  <section class="sb-weg" aria-label="Der Weg zur Liste">
    <div class="sb-lab">Der Weg zur Liste</div>
    <div class="sb-weg-zeile" data-r="weg"></div>
    <div class="sb-weg-text">
      <p data-r="weg-text" aria-live="polite"></p>
      <span class="sb-knoepfe"><button class="sb-knopf" data-r="zurueck" type="button">← zurück</button><button class="sb-knopf haupt" data-r="weiter" type="button">weiter →</button>${ende ? `<a class="sb-knopf haupt" data-r="ende" href="${esc(ende.href)}" hidden>${esc(ende.text)}</a>` : ""}</span>
    </div>
  </section>
  <div class="sb-regler" role="group" aria-label="Darstellung">
    <label for="${id}-f">In Fächer sortieren nach <select id="${id}-f" data-r="sel-f"></select></label>
    <label for="${id}-c">Einfärben nach <select id="${id}-c" data-r="sel-c"></select></label>
  </div>
  <div class="sb-stand">
    <div class="sb-zahl" role="status" aria-live="polite"><b data-r="zahl">0</b><span data-r="zahl-text"></span></div>
    <div class="sb-spur" data-r="spur" aria-label="Aktive Eingrenzung"></div>
  </div>
  <div class="sb-buehne">
    <canvas data-r="cv" role="img" aria-label=""></canvas>
    <div class="sb-faecher" data-r="faecher"></div>
    <div class="sb-legende" data-r="legende" aria-label="Farblegende"></div>
  </div>
  <p class="sb-tipp">Auf den Namen eines Fachs klicken: nur diese Planeten behalten. „ohne“: dieses Fach entfernen. Maus oder
  Tippen auf einen Punkt zeigt den Planeten. Die Fläche eines Stapels entspricht der Zahl der Planeten.</p>
  <p class="sb-hilfe" data-r="hilfe"></p>
  <section class="sb-liste" id="${id}-liste" aria-label="Liste der verbleibenden Planeten">
    <div class="sb-liste-kopf">
      <div><${h} data-r="liste-titel">Die Liste</${h}><p data-r="liste-text"></p></div>
      <span><button class="sb-knopf" data-r="csv" type="button">${kopieren ? "Liste kopieren" : "Liste als CSV speichern"}</button><span class="sb-gemeldet" data-r="gemeldet" role="status"></span></span>
    </div>
    ${kopieren ? `<textarea class="sb-kopie" data-r="kopie" hidden readonly aria-label="Liste als Text zum Kopieren"></textarea>` : ""}
    <div data-r="liste-inhalt"></div>
  </section>`;
  const $ = r => wurzel.querySelector(`[data-r="${r}"]`);
  const tip = document.createElement("div"); tip.className = "sb-tip"; tip.setAttribute("aria-hidden", "true");
  document.body.appendChild(tip);

  /* Zustand: Fächer-Merkmal, Farb-Merkmal, Stapel von Eingrenzungen [{dim, keep:Set}] und die Stufe des Wegs */
  const Z = {faecher:"alle", farbe:"neutral", filter:[], stufe:0};
  const cv = $("cv"), ctx = cv.getContext("2d");
  let Wc = 0, Hc = 0, dpr = 1, t0 = 0, laeuft = false, faecherAktuell = [], dotS = 6;

  const auswahl = () => P.filter(p => Z.filter.every(f => f.keep.has(p.z[CODE[f.dim]])));
  const farbeVon = p => Z.farbe === "neutral" ? NEUTRAL : DIMS[Z.farbe].farben[p.z[CODE[Z.farbe]]];

  /* ---------- Anordnung: Fächer nebeneinander, Punkte von unten gestapelt.
     Breite eines Fachs wächst mit der Wurzel der Anzahl (mit Mindestbreite für die Beschriftung), alle Punkte sind
     gleich groß: die Fläche eines Stapels entspricht der Zahl der Planeten. ---------- */
  const H_MIN = 150;
  function anordnen(sofort){
    const MOB = mob(), H_VOLL = MOB ? 400 : 500;
    const breite = cv.getBoundingClientRect().width;
    const sel = auswahl(), drin = new Set(sel.map(p=>p.i));
    let gruppen;
    if (Z.faecher === "alle") gruppen = [{code:-1, name: Z.filter.length ? "Auswahl" : "Alle Planeten", m: sel}];
    else {
      const d = DIMS[Z.faecher], col = CODE[Z.faecher], g = d.kat.map((name,code)=>({code, name, m:[]}));
      sel.forEach(p => g[p.z[col]].m.push(p));
      gruppen = g.filter(x => x.m.length);
    }
    const k = Math.max(1, gruppen.length), rand = 14, luecke = k > 1 ? Math.max(6, Math.min(20, breite*0.016)) : 0;
    const frei = breite - 2*rand - luecke*(k-1), minW = Math.min(frei/k, MOB ? 46 : 92);
    const wurzelN = gruppen.map(g=>Math.sqrt(g.m.length)), summe = wurzelN.reduce((a,b)=>a+b, 0) || 1;
    gruppen.forEach((g,i)=>{ g.w = minW + (frei - k*minW) * wurzelN[i]/summe; });
    const oben = 16, unten = 10, hoeheVoll = H_VOLL - oben - unten;
    // größte Punktgröße, bei der jedes Fach in die volle Höhe passt
    let s = Math.min(MOB ? 30 : 40, ...gruppen.map(g=>g.w/Math.min(g.m.length || 1, 2)));
    const passt = q => gruppen.every(g => Math.ceil(g.m.length / Math.max(1, Math.floor(g.w/q))) * q <= hoeheVoll);
    while (s > 1.2 && !passt(s)) s *= 0.97;
    dotS = s;
    // Bühne nur so hoch wie nötig: bei wenigen Planeten rückt die Liste nach oben
    const zeilenMax = Math.max(1, ...gruppen.map(g => Math.ceil(g.m.length / Math.max(1, Math.floor(g.w/s)))));
    const hNeu = Math.round(Math.max(H_MIN, Math.min(H_VOLL, zeilenMax*s + oben + unten + 8)));
    const hAlt = Hc || hNeu;
    if (hNeu !== hAlt) P.forEach(p=>{ p.y += hNeu - hAlt; });            // Stapel hängen am Boden: mit dem Boden verschieben
    cv.style.height = hNeu + "px";
    dpr = Math.min(2, window.devicePixelRatio || 1);
    if (cv.width !== Math.round(breite*dpr) || cv.height !== Math.round(hNeu*dpr)){ cv.width = Math.round(breite*dpr); cv.height = Math.round(hNeu*dpr); }
    Wc = breite; Hc = hNeu;
    const hoehe = Hc - oben - unten, colF = Z.farbe === "neutral" ? null : CODE[Z.farbe];
    let x0 = rand;
    gruppen.forEach(g=>{
      const proZeile = Math.max(1, Math.floor(g.w/s)), links = x0 + (g.w - Math.min(g.m.length, proZeile)*s)/2;
      // innerhalb des Fachs nach Farbe ordnen: so bilden die Farben Bänder
      g.m.sort((a,b)=> (colF ? a.z[colF]-b.z[colF] : 0) || a.i - b.i);
      g.m.forEach((p, j)=>{
        p.x1 = links + (j % proZeile)*s + s/2; p.y1 = oben + hoehe - Math.floor(j / proZeile)*s - s/2; p.s1 = s; p.a1 = 1;
      });
      g.x = x0; x0 += g.w + luecke;
    });
    P.forEach(p=>{
      if (!drin.has(p.i)){ p.x1 = p.x; p.y1 = p.y + 26; p.s1 = p.s; p.a1 = 0; }
      else if (p.a === 0 && !sofort){ p.x = p.x1; p.y = p.y1 + 18; p.s = p.s1; }   // neu dazu: von unten einblenden
      p.farbe = farbeVon(p);
      p.x0 = p.x; p.y0 = p.y; p.s0 = p.s; p.a0 = p.a;
    });
    faecherAktuell = gruppen;
    if (sofort || REDUCED){ P.forEach(p=>{ p.x = p.x1; p.y = p.y1; p.s = p.s1; p.a = p.a1; }); zeichnen(); }
    else { t0 = performance.now(); if (!laeuft){ laeuft = true; requestAnimationFrame(bild); } }
    return sel;
  }
  function bild(now){
    const u = Math.min(1, (now - t0)/750), e = u < .5 ? 4*u*u*u : 1 - Math.pow(-2*u+2, 3)/2;
    P.forEach(p=>{ p.x = p.x0 + (p.x1-p.x0)*e; p.y = p.y0 + (p.y1-p.y0)*e; p.s = p.s0 + (p.s1-p.s0)*e; p.a = p.a0 + (p.a1-p.a0)*e; });
    zeichnen();
    if (u < 1) requestAnimationFrame(bild); else laeuft = false;
  }
  function zeichnen(){
    ctx.setTransform(dpr,0,0,dpr,0,0);
    ctx.clearRect(0,0,Wc,Hc);
    let farbe = null;
    for (const p of P){
      if (p.a <= 0.01) continue;
      if (p.farbe !== farbe){ farbe = p.farbe; ctx.fillStyle = farbe; }
      ctx.globalAlpha = p.a;
      const r = Math.max(.55, p.s*0.4);
      if (p.s < 4.5) ctx.fillRect(p.x - r, p.y - r, 2*r, 2*r);
      else { ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 6.2832); ctx.fill(); }
    }
    ctx.globalAlpha = 1;
  }

  /* ---------- Oberfläche ---------- */
  const selF = $("sel-f"), selC = $("sel-c");
  selF.innerHTML = `<option value="alle">ein Haufen</option>` + MERK.map(k=>`<option value="${k}">${esc(DIMS[k].name)}</option>`).join("");
  selC.innerHTML = `<option value="neutral">ohne Farbe</option>` + MERK.map(k=>`<option value="${k}">${esc(DIMS[k].name)}</option>`).join("");
  selF.addEventListener("change", ()=>{ Z.faecher = selF.value; Z.stufe = -1; rendern(); });
  selC.addEventListener("change", ()=>{ Z.farbe = selC.value; Z.stufe = -1; rendern(); });
  function textFilter(f){
    const d = DIMS[f.dim], namen = d.kat.filter((_,c)=>f.keep.has(c) && d.anzahl[c] > 0);
    const alle = d.kat.filter((_,c)=>d.anzahl[c] > 0).length;
    if (namen.length > alle/2 && alle - namen.length <= 2 && alle - namen.length > 0)
      return `${d.name}: ohne ${d.kat.filter((_,c)=>!f.keep.has(c) && d.anzahl[c] > 0).join(", ")}`;
    return `${d.name}: ${namen.join(", ")}`;
  }
  function eingrenzen(dim, keep){
    // eine frühere Eingrenzung auf demselben Merkmal wird verfeinert, nicht doppelt geführt
    const alt = Z.filter.find(f=>f.dim===dim);
    if (alt) alt.keep = new Set([...alt.keep].filter(c=>keep.has(c)));
    else Z.filter.push({dim, keep});
    Z.stufe = -1; rendern();
  }
  function rendern(sofort){
    const sel = anordnen(sofort), n = sel.length, letzte = D.weg.length - 1;
    // Weg
    const weg = $("weg");
    weg.innerHTML = D.weg.map((s,i)=>`<button type="button" data-i="${i}" ${i===Z.stufe?'aria-current="step"':""}><b>${i+1} · ${fmt(s.n)}</b>${esc(s.titel)}</button>`).join("");
    const akt = weg.querySelector("[aria-current]");
    if (akt && weg.scrollWidth > weg.clientWidth) weg.scrollLeft = Math.max(0, akt.offsetLeft - 20);
    const st = D.weg[Z.stufe];
    $("weg-text").innerHTML = st ? `<b>${fmt(st.n)} Planeten.</b> ${esc(st.text)}` : `<b>Eigene Auswahl.</b> Sie haben den Weg verlassen. Ein Klick auf eine Stufe führt zurück.`;
    $("zurueck").disabled = Z.stufe <= 0;
    const amEnde = Z.stufe === letzte;
    $("weiter").disabled = amEnde && !ende;
    $("weiter").hidden = amEnde && !!ende;
    if (ende) $("ende").hidden = !amEnde;
    $("weiter").textContent = Z.stufe < 0 ? "zum Anfang" : "weiter →";
    // Stellschrauben
    selF.value = Z.faecher; selC.value = Z.farbe;
    const hf = Z.faecher === "alle" ? "" : `${DIMS[Z.faecher].name}: ${DIMS[Z.faecher].hilfe}.`;
    const hc = Z.farbe === "neutral" || Z.farbe === Z.faecher ? "" : `${DIMS[Z.farbe].name}: ${DIMS[Z.farbe].hilfe}.`;
    $("hilfe").textContent = [hf, hc].filter(Boolean).join(" ");
    // Stand und Spur
    $("zahl").textContent = fmt(n);
    $("zahl-text").textContent = ` von ${fmt(D.n)} Planeten`;
    $("spur").innerHTML = Z.filter.length
      ? Z.filter.map((f,i)=>`<span class="sb-teil">${esc(textFilter(f))}<button type="button" data-i="${i}" aria-label="Eingrenzung entfernen: ${esc(textFilter(f))}">×</button></span>`).join("")
        + `<button class="sb-knopf" type="button" data-alles="1">alles zurücksetzen</button>`
      : `<span class="sb-leer">keine Eingrenzung</span>`;
    // Fächer-Beschriftung
    const einzeln = faecherAktuell.length === 1;
    $("faecher").innerHTML = faecherAktuell.map(g=>{
      const titel = `${esc(g.name)}<small>${fmt(g.m.length)}</small>`;
      if (g.code < 0 || einzeln) return `<div class="sb-fach einzeln" style="left:${g.x}px;width:${g.w}px"><span class="sb-nur">${titel}</span></div>`;
      return `<div class="sb-fach" style="left:${g.x}px;width:${g.w}px"><button class="sb-nur" type="button" data-c="${g.code}" aria-label="Nur ${esc(g.name)} behalten, ${g.m.length} Planeten">${titel}</button>`
        + `<button class="sb-ohne" type="button" data-c="${g.code}" aria-label="${esc(g.name)} entfernen">ohne</button></div>`;
    }).join("");
    // Legende mit Anzahl in der aktuellen Auswahl
    if (Z.farbe === "neutral") $("legende").innerHTML = `<span><i style="background:${NEUTRAL}"></i>ein Punkt = ein Planet</span>`;
    else { const d = DIMS[Z.farbe], col = CODE[Z.farbe], cnt = d.kat.map(()=>0); sel.forEach(p=>cnt[p.z[col]]++);
      $("legende").innerHTML = d.kat.map((name,c)=>cnt[c] ? `<span><i style="background:${d.farben[c]}"></i>${esc(name)} <b>${fmt(cnt[c])}</b></span>` : "").join(""); }
    cv.setAttribute("aria-label", `${fmt(n)} von ${fmt(D.n)} Planeten als Punkte` + (Z.faecher === "alle" ? "" :
      `, sortiert nach ${DIMS[Z.faecher].name}: ` + faecherAktuell.map(g=>`${g.name} ${g.m.length}`).join(", ")));
    liste(sel);
    if (opt.beiStufe) opt.beiStufe(Z.stufe, n);
  }
  $("weg").addEventListener("click", ev=>{ const b = ev.target.closest("button"); if (b) stufe(+b.dataset.i); });
  $("weiter").addEventListener("click", ()=>stufe(Z.stufe < 0 ? 0 : Z.stufe + 1));
  $("zurueck").addEventListener("click", ()=>stufe(Z.stufe - 1));
  if (ende && ende.klick) $("ende").addEventListener("click", ende.klick);
  function stufe(i){
    const s = D.weg[i]; if (!s) return;
    Z.stufe = i; Z.faecher = s.faecher; Z.farbe = s.farbe; Z.filter = s.filter.map(([dim,keep])=>({dim, keep:new Set(keep)}));
    rendern();
  }
  $("spur").addEventListener("click", ev=>{
    if (ev.target.closest("[data-alles]")){ Z.filter = []; Z.stufe = -1; rendern(); return; }
    const b = ev.target.closest("button[data-i]"); if (b){ Z.filter.splice(+b.dataset.i, 1); Z.stufe = -1; rendern(); }
  });
  $("faecher").addEventListener("click", ev=>{
    const b = ev.target.closest("button[data-c]"); if (!b) return;
    const c = +b.dataset.c, d = DIMS[Z.faecher];
    eingrenzen(Z.faecher, b.classList.contains("sb-ohne") ? new Set(d.kat.map((_,i)=>i).filter(i=>i!==c)) : new Set([c]));
  });

  /* ---------- Tooltip: nächster sichtbarer Punkt ---------- */
  function zeige(ev){
    const r = cv.getBoundingClientRect(), mx = ev.clientX - r.left, my = ev.clientY - r.top;
    let best = null, bd = Math.max(9, dotS)*Math.max(9, dotS);
    for (const p of P){ if (p.a < .5) continue; const dx = p.x-mx, dy = p.y-my, q = dx*dx+dy*dy; if (q < bd){ bd = q; best = p; } }
    if (!best){ tip.style.opacity = 0; return; }
    const z = best.z, u = DIMS.urteil.kat[z[CODE.urteil]], g = DIMS.ausschluss.kat[z[CODE.ausschluss]];
    const L = LISTE[best.i];
    tip.innerHTML = `<b>${esc(z[0])}</b><br><span class="l">${esc(u)}${u === "sicher ausgeschlossen" ? " · "+esc(g) : ""}</span><br>`
      + `<span class="l">Entfernung</span> ${z[F.lj] == null ? "unbekannt" : fmtG(z[F.lj])+" Lichtjahre"}<br>`
      + `<span class="l">Radius</span> ${fmtG(z[F.r])} <span class="l">· Schwerkraft</span> ${z[F.g] == null ? "–" : fmtG(z[F.g])+" g"} <span class="l">· Licht</span> ${z[F.s] == null ? "–" : fmtG(z[F.s])+"×"}`
      + (L ? `<br><span class="l">Chance</span> ${L[0]} % <span class="l">· Erwartungswert</span> ${fmtN(L[3],0)}` : "");
    tip.style.opacity = 1;
    const w = tip.offsetWidth;
    tip.style.left = Math.max(8, Math.min(ev.clientX+14, innerWidth-w-10)) + "px";
    tip.style.top = Math.max(8, ev.clientY - tip.offsetHeight - 12) + "px";
  }
  /* Maus: folgt dem Zeiger. Touch: Tippen zeigt; das nachgereichte mouseleave des Browsers darf nicht gleich wieder ausblenden. */
  let touchZeit = 0;
  cv.addEventListener("touchstart", ()=>{ touchZeit = Date.now(); }, {passive:true});
  cv.addEventListener("mousemove", zeige); cv.addEventListener("click", zeige);
  cv.addEventListener("mouseleave", ()=>{ if (Date.now() - touchZeit > 900) tip.style.opacity = 0; });
  document.addEventListener("click", ev=>{ if (ev.target !== cv) tip.style.opacity = 0; });
  addEventListener("scroll", ()=>{ tip.style.opacity = 0; }, {passive:true});

  /* ---------- Liste: erscheint, sobald höchstens 60 Planeten übrig sind ---------- */
  let sortKey = "erw", sortDir = -1, listeAktuell = [];
  const SPALTEN = [["name","Planet"],["lj","Entfernung"],["erw","Erwartungswert"],["chance","Chance"],["rang","Rang"],["g","Schwerkraft"]];
  function wert(p, k){
    const L = LISTE[p.i];
    return k === "name" ? p.z[0] : k === "lj" ? p.z[F.lj] : k === "g" ? p.z[F.g] : !L ? null : k === "erw" ? L[3] : k === "chance" ? L[0] : L[6];
  }
  const hinweise = L => D.hinweise.filter((_,j)=>L[12] & (1<<j)).map(x=>HINWEIS_TEXT[x]);
  function liste(sel){
    const box = $("liste-inhalt"), n = sel.length;
    $("csv").style.display = n <= GRENZE ? "" : "none";
    $("gemeldet").textContent = "";
    if (kopieren) $("kopie").hidden = true;
    if (n > GRENZE){
      listeAktuell = [];
      $("liste-titel").textContent = "Die Liste";
      $("liste-text").textContent = "";
      const lj = sel.map(p=>p.z[F.lj]).filter(v=>v!=null).sort((a,b)=>a-b);
      box.innerHTML = `<div class="sb-wartet"><b>Noch ${fmt(n)} Planeten.</b> Die Liste erscheint, sobald höchstens ${GRENZE} übrig sind. `
        + (lj.length ? `Der nächste der Auswahl ist ${fmtG(lj[0])} Lichtjahre entfernt, die Hälfte liegt näher als ${fmtG(lj[Math.floor(lj.length/2)])} Lichtjahre.` : "") + `</div>`;
      return;
    }
    const rows = sel.slice().sort((a,b)=>{
      const va = wert(a, sortKey), vb = wert(b, sortKey);
      if (sortKey === "name") return sortDir * va.localeCompare(vb, "de", {numeric:true});
      if (va == null && vb == null) return 0; if (va == null) return 1; if (vb == null) return -1;
      return sortDir * (va - vb) || a.z[0].localeCompare(b.z[0], "de", {numeric:true});
    });
    listeAktuell = rows;
    $("liste-titel").textContent = `Die Liste: ${fmt(n)} ${n === 1 ? "Planet" : "Planeten"}`;
    $("liste-text").textContent = "Kleine Zahlen darunter zeigen die Spanne: bei Chance und Erwartungswert über die Gesteinsannahmen, bei der Schwerkraft über die Ziehungen.";
    const kopf = SPALTEN.map(([k,name])=>`<th scope="col" ${k===sortKey?`aria-sort="${sortDir<0?"descending":"ascending"}"`:""}><button type="button" data-k="${k}">${name}</button></th>`).join("")
      + `<th scope="col" class="links">Stern</th><th scope="col" class="links">Hinweise</th>`;
    const zeilen = rows.map(p=>{
      const z = p.z, L = LISTE[p.i], stufe = DIMS.stufe.kat[z[CODE.stufe]][0];
      const marke = "ABC".includes(stufe) ? `<span class="sb-marke ${stufe}">${stufe}</span>` : "";
      const stern = DIMS.stern.kat[z[CODE.stern]];
      if (!L) return `<tr><td class="nm">${esc(z[0])}<small>${esc(DIMS.urteil.kat[z[CODE.urteil]])} · ${esc(DIMS.ausschluss.kat[z[CODE.ausschluss]])}</small></td>`
        + `<td>${z[F.lj]==null?"–":`<span class="gross">${fmtG(z[F.lj])}</span> Lj`}</td><td>–</td><td>–</td><td>–</td><td>${z[F.g]==null?"–":fmtG(z[F.g])+" g"}</td><td class="links">${esc(stern)}</td><td class="hw"></td></tr>`;
      const hw = hinweise(L).join(" · ");
      return `<tr><td class="nm">${marke}${esc(z[0])}<small>${esc(DIMS.datenlage.kat[z[CODE.datenlage]])}</small></td>`
        + `<td><span class="gross">${fmtG(z[F.lj])}</span> Lj<small>${L[13]!=null ? "± "+((L[14]-L[13])/2).toLocaleString("de-DE",{maximumSignificantDigits:2})+" Lj" : "ohne Fehlerangabe"}</small></td>`
        + `<td><span class="gross">${fmtN(L[3],0)}</span><small>${fmtN(L[4],0)} bis ${fmtN(L[5],0)}</small></td>`
        + `<td>${L[0]} %<small>${L[1]} bis ${L[2]} %</small></td>`
        + `<td>${L[6]}.<small>${L[7]}. bis ${L[8]}.</small></td>`
        + `<td>${fmtG(z[F.g])} g<small>${fmtG(L[9])} bis ${fmtG(L[10])} · ${L[11] ? "gemessen" : "geschätzt"}</small></td>`
        + `<td class="links">${esc(stern)}</td><td class="hw">${esc(hw) || "keine"}</td></tr>`;
    }).join("");
    box.innerHTML = `<div class="sb-liste-wrap"><table><caption>Erwartungswert: 0 bis 100, Erde = 100. Rang unter den ${fmt(N_BEWERTBAR)} bewertbaren Planeten. A, B, C: Shortlist-Stufe.</caption><thead><tr>${kopf}</tr></thead><tbody>${zeilen}</tbody></table></div>`;
  }
  $("liste-inhalt").addEventListener("click", ev=>{
    const b = ev.target.closest("th button"); if (!b) return;
    const k = b.dataset.k; sortDir = (k === sortKey) ? -sortDir : (k === "name" || k === "lj" || k === "rang" ? 1 : -1); sortKey = k;
    liste(auswahl());
  });
  $("csv").addEventListener("click", ()=>{
    const trenn = kopieren ? "\t" : ";";
    const de = v => v == null ? "" : typeof v === "number" ? String(v).replace(".", ",") : kopieren ? String(v) : `"${String(v).replace(/"/g,'""')}"`;
    const kopf = ["Planet","Stufe","Entfernung Lichtjahre","Entfernung von","Entfernung bis","Erwartungswert","Erwartungswert min","Erwartungswert max","Erwartungswert ohne Atmosphaerennote",
      "Chance %","Chance streng %","Chance grosszuegig %","Rang","Rang bester","Rang schlechtester","Schwerkraft g","Schwerkraft von","Schwerkraft bis","Schwerkraft gemessen","Stern","Datenlage","Hinweise"];
    const zeilen = listeAktuell.map(p=>{ const z = p.z, L = LISTE[p.i] || [];
      return [z[0], DIMS.stufe.kat[z[CODE.stufe]], z[F.lj], L[13], L[14], L[3], L[4], L[5], L[15], L[0], L[1], L[2], L[6], L[7], L[8], z[F.g], L[9], L[10],
        L.length ? (L[11] ? "ja" : "nein") : "", DIMS.stern.kat[z[CODE.stern]], DIMS.datenlage.kat[z[CODE.datenlage]],
        L.length ? hinweise(L).join(", ") : ""].map(de).join(trenn); });
    if (kopieren){
      const text = kopf.join("\t") + "\n" + zeilen.join("\n"), feld = $("kopie"), meld = $("gemeldet");
      const ersatz = ()=>{ feld.hidden = false; feld.value = text; feld.focus(); feld.select(); meld.textContent = "Text markiert: mit Strg+C kopieren."; };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(()=>{ feld.hidden = true; meld.textContent = `${listeAktuell.length} Zeilen kopiert. In Excel einfügen.`; }, ersatz);
      else ersatz();
      return;
    }
    const blob = new Blob(["﻿" + kopf.join(";") + "\r\n" + zeilen.join("\r\n")], {type:"text/csv;charset=utf-8"});
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "planeten-sieb-liste.csv";
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(a.href), 1000);
  });

  let rt = 0, breiteAlt = 0;
  addEventListener("resize", ()=>{ clearTimeout(rt); rt = setTimeout(()=>{
    const b = cv.getBoundingClientRect().width; if (b !== breiteAlt){ breiteAlt = b; rendern(true); } }, 120); });
  stufe(opt.start || 0);
  breiteAlt = cv.getBoundingClientRect().width;
  return {stufe, anzahlWeg: D.weg.map(s=>s.n)};
}
window.PlanetenSieb = {mount};
})();
