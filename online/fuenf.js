// ===== 23.12.2026: „5 Minuten zu Beginn" – fünf Aufgaben für den Beamer (Lehrerseite, Reiter Unterricht) =====
// Themen: dort, wo die Klasse gerade die meisten Fehler macht (profil.js). Aufgaben: derselbe Aufgaben-Bauer wie in den Trainern (groessen.js, ZooKopf.blatt).
// Die Kinder schreiben auf Tafel oder ins Heft. Auf dem Beamer stehen keine Kindernamen. Nichts wird gespeichert oder verschickt.
window.Fuenf=(function(){
  const $=id=>document.getElementById(id);
  const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  // Thema → Aufgabenarten je Klasse, die ohne Tablet gehen (nichts zum Ziehen, Malen oder Legen). Klasse 4 nimmt die Liste von Klasse 3.
  const ARTEN={
    zahlraum:   {1:["z_ze","z_vorNach","z_vergleich"], 2:["z_ze","z_zehnerNachbar","kx_mitte","b_schritt100"], 3:["z_hze","z_vorNach1000","z3_mitte","b_schritt1000"]},
    plusminus:  {1:["zw_plus20","b_pm20","zw_minus20"], 2:["zw_plus100","zw_minus100","b_pm100"], 3:["zw_plus100","zw_minus100"]},
    zerlegen:   {1:["b_immer10","b_immer20"], 2:["b_ergZehner","b_erg100","rf_plus"], 3:["b_erg100","b_ergHunderter","rf_minus"]},
    verdoppeln: {1:["b_dh20"], 2:["b_dh100"], 3:["b_dh100","z_haelfte"]},
    malgeteilt: {2:["b_kern","zw_reihe","zw_umkehr"], 3:["zw_reihe","zw_umkehr","b_1x1"]},
    rechenwege: {2:["zw_plus100","zw_minus100"], 3:["b_pmUebergang","kx_plus3","b_pm1000","kx_minus3"]},
    schriftlich:{3:["ue_stimmt"]},
    sach:       {2:["q_frage"], 3:["q_frage","q_ueberflRechnen","q_malPlus"]},
    geld:       {2:["g_inCent"], 3:["g_rueckgeld","g_inCent","g_vollEuro"]},
    laengen:    {2:["l_mInCm"], 3:["l_mInCm","l_mCmInCm","l_rechneMinus"]},
    gewichte:   {3:["w_kgInG"]},
    uhr:        {2:["k_tag","k_monat"], 3:["zs_dauer","k_hMin","zs_in"]},
    formen:     {1:["f_form2"], 2:["f_form2","f_ecken"], 3:["f_ecken","f_eck","f_koerper"]},
    muster:     {2:["kx_reihen2","b_schritt100"], 3:["kx_reihen3","b_schritt1000"]},
    daten:      {2:["d_diaLesen","d_diaMax"], 3:["d_diaUnterschied","d_diaSumme","d_kombi"]}
  };
  const arten=(thema,kl)=>{ const a=ARTEN[thema]; if(!a) return []; for(let k=Math.min(3,Math.max(1,kl||3));k>=1;k--) if(a[k]) return a[k]; return []; };
  const themen=kl=>Object.keys(ARTEN).filter(t=>arten(t,kl).length);
  const text=h=>{ const d=document.createElement("div"); d.innerHTML=h; d.querySelectorAll("svg").forEach(x=>x.remove()); return d.textContent.replace(/\s+/g," ").trim(); };
  // helle Schriftfarben (für den dunklen Grund der Trainer) auf dem hellen Beamer-Grund dunkel machen
  function farben(root){ root.querySelectorAll("[style*=color]").forEach(x=>{ const m=String(x.style.color).match(/\d+/g); if(m && (.299*m[0]+.587*m[1]+.114*m[2])>120) x.style.color="#a8430a"; }); }
  const bereit=()=>!!(window.ZooKopf && ZooKopf.blatt);

  // eine Aufgabe → {typ, thema, html, loes, erkl}; html ist schon für die Tafel zurechtgemacht (Kästchen statt Linien, A/B/C statt ◯)
  function aufgabe(thema, typ, schon){
    const vorher=window.Thema; window.Thema={hell:true};              // Zeichnungen in Farben für hellen Grund bauen
    try{
      for(let v=0; v<8; v++){
        const b=ZooKopf.blatt("mix",typ,1); if(!b) return null; const a=b.aufgaben[0];
        const d=document.createElement("div"); d.innerHTML=a.html.replace("Kreuze das richtige Ergebnis an.","Welches Ergebnis stimmt?").replace(/5-€-Schein|10-€-Schein|20-€-Schein|50-€-Schein/g,x=>x.replace(/-/g,"\u2011"));
        if(d.querySelector(".fbFrei,.fbStellen,.fbSchrift") || text(a.html).length>300) return null;
        const wahl=d.querySelector(".fbWahl"), opt=[];
        if(wahl){ [...wahl.children].forEach((s,i)=>{ const o=s.innerHTML.replace(/^\s*◯\s*/,""); opt.push(o); s.className="fuOpt"; s.innerHTML=`<b>${"ABCDEF"[i]}</b><span>${o}</span>`; if(text(o)===text(a.loes)) s.dataset.ok="1"; }); wahl.className="fuWahl"; }
        const antw=d.querySelector(".fbAntw");
        if(antw){ if(!text(antw.innerHTML)) antw.remove(); else { antw.className="fuAntw"; } }
        d.querySelectorAll(".fbLinie").forEach(x=>{ x.className="fuKasten"; x.textContent=""; }); farben(d);
        const ok=d.querySelector('[data-ok]'), loes=ok ? ok.querySelector("b").textContent+" · "+text(a.loes) : text(a.loes);
        if(wahl && !ok) continue;                                       // Lösung nicht unter den Antworten erkennbar (z. B. nur Bilder)
        if(window.Foerder && Foerder.tinte) Foerder.tinte(d);
        const html=d.innerHTML, k=text(html)+"|"+html.length; if(schon && schon.has(k)) continue; if(schon) schon.add(k);
        const e=document.createElement("div"); e.innerHTML=a.erkl||""; farben(e); if(window.Foerder && Foerder.tinte) Foerder.tinte(e);
        return {thema, typ, html, loes, erkl:e.innerHTML, k};
      }
    }catch(e){ console.error(e); } finally{ window.Thema=vorher; }
    return null; }

  // punkte = [{t, code?, typ?}] (wichtigstes Thema zuerst) → fünf Aufgaben, das wichtigste Thema kommt am häufigsten dran
  const FOLGE={1:[0,0,0,0,0], 2:[0,1,0,1,0], 3:[0,1,0,2,1], 4:[0,1,2,0,3], 5:[0,1,2,3,4]};
  function plane(punkte, kl){
    const p=punkte.slice(0,5), nr={}, schon=new Set(); if(!p.length) return [];
    return FOLGE[p.length].map(i=>{ const x=p[i], l=liste(x,kl); for(let v=0; v<l.length; v++){ const n=nr[x.t]=(nr[x.t]===undefined?0:nr[x.t]+1); const a=aufgabe(x.t, l[n%l.length], schon); if(a) return a; } return null; }).filter(Boolean); }
  const liste=(x,kl)=>[...new Set((x.typ?[x.typ]:[]).concat(arten(x.t,kl)))];
  function neue(alt, x, kl){ const l=liste(x,kl), i=l.indexOf(alt.typ), schon=new Set([alt.k]); for(let v=1; v<=l.length; v++){ const a=aufgabe(x.t, l[(i+v)%l.length], schon); if(a) return a; } return alt; }

  // ---------- Beamer ----------
  function stil(){ if($("fuStil")) return; const s=document.createElement("style"); s.id="fuStil"; s.textContent=`
    #fuenf{position:fixed;inset:0;z-index:3000;background:#fbf4e6;color:#2b2118;display:flex;flex-direction:column;font-family:"Segoe UI",system-ui,-apple-system,Arial,sans-serif;overflow:hidden}
    #fuenf .fuOben{flex:none;display:flex;align-items:center;gap:14px;padding:12px 20px;flex-wrap:wrap}
    #fuenf .fuOben h2{margin:0;font-size:26px;flex:1;color:#2b2118;min-width:200px}
    #fuenf button{background:#fff;color:#4a3420;border:2px solid #d9c3a0;border-radius:12px;font-size:17px;font-weight:700;padding:10px 16px;min-height:46px;box-shadow:none}
    #fuenf button.stark{background:#c2560c;border-color:#c2560c;color:#fff}
    #fuenf button:disabled{opacity:.35;cursor:default}
    #fuenf button:focus-visible{outline:3px solid #1d4ed8;outline-offset:2px}
    #fuenf .fuPunkte{display:flex;gap:8px} #fuenf .fuPunkte i{width:16px;height:16px;border-radius:50%;background:#e4d3b5} #fuenf .fuPunkte i.da{background:#c2560c}
    #fuenf .fuZeit{flex:none;height:12px;background:#eee0c6;margin:0 20px;border-radius:99px;overflow:hidden} #fuenf .fuZeit i{display:block;height:100%;width:100%;background:#2f855a;border-radius:99px;transform-origin:left}
    #fuenf .fuZeit.um i{background:#c2560c}
    #fuenf .fuRuf{flex:none;text-align:center;font-size:24px;font-weight:800;color:#a8430a;min-height:36px;padding-top:4px}
    #fuenf .fuBuehne{flex:1;min-height:0;display:flex;align-items:center;justify-content:center;padding:4px 20px;overflow:hidden}
    #fuenf .fuAlle{flex:1;min-height:0;display:grid;grid-template-columns:repeat(6,1fr);gap:12px;padding:8px 20px}
    #fuenf .fuZelle{grid-column:span 2;background:#fffdf8;border:2px solid #e6d5b8;border-radius:16px;display:flex;flex-direction:column;min-width:0;min-height:0;padding:8px 12px;overflow:hidden}
    #fuenf .fuZelle:nth-child(n+4){grid-column:span 3} #fuenf .fuZelle>b{flex:none;font-size:22px;color:#a8430a} #fuenf .fuZelle>div{flex:1;min-height:0;display:flex;align-items:center;justify-content:center;overflow:hidden}
    #fuenf .fuA{text-align:center;font-size:22px;line-height:1.4;font-weight:600;width:max-content;max-width:560px}
    #fuenf .fuA .ziel{font-weight:800;color:#8a2f06}
    #fuenf .fuA svg{max-width:100%;height:auto;display:inline-block}
    #fuenf .fuA .fbReihe{margin-top:8px;font-size:24px;word-spacing:14px}
    #fuenf .fuWahl{display:grid;grid-template-columns:repeat(2,minmax(0,auto));gap:8px 12px;margin-top:12px;justify-content:center;text-align:left}
    #fuenf .fuOpt{display:flex;align-items:center;gap:8px;border:2px solid #d9c3a0;background:#fff;border-radius:10px;padding:5px 12px 5px 6px;font-size:18px} #fuenf .fuOpt>b{background:#f3e3c6;border-radius:7px;padding:1px 9px}
    #fuenf .loes .fuOpt[data-ok]{background:#d9f2e2;border-color:#2f855a} #fuenf .loes .fuOpt[data-ok]>b{background:#2f855a;color:#fff}
    #fuenf .fuAntw{margin-top:10px} #fuenf .fuKasten{display:inline-block;width:46px;height:34px;border:2px solid #b08d5b;border-radius:7px;background:#fff;vertical-align:middle}
    #fuenf .fuL{display:none;margin:12px auto 0;width:max-content;max-width:100%;background:#d9f2e2;border:2px solid #2f855a;color:#14532d;border-radius:12px;padding:4px 18px;font-size:28px;font-weight:800} #fuenf .loes .fuL{display:block}
    #fuenf .fuE{display:none;margin:10px auto 0;font-size:16px;font-weight:500;color:#4a3420;max-width:520px} #fuenf .loes.warum .fuE{display:block}
    #fuenf .fuUnten{flex:none;display:flex;gap:12px;justify-content:center;flex-wrap:wrap;padding:10px 20px 16px}
    #fuenf .fuUnten button{font-size:20px;padding:12px 22px}
    @media (max-width:700px){ #fuenf .fuOben{padding:8px 12px;gap:8px} #fuenf .fuOben h2{font-size:18px;min-width:0} #fuenf button{font-size:14px;padding:8px 10px} #fuenf .fuUnten{gap:8px;padding:8px 10px 12px} #fuenf .fuUnten button{font-size:15px;padding:10px 12px}
      #fuenf .fuAlle{grid-template-columns:1fr;overflow:auto;padding:8px 12px} #fuenf .fuZelle,#fuenf .fuZelle:nth-child(n+4){grid-column:auto;min-height:150px} }`;
    document.head.appendChild(s); }
  // Aufgabe so groß wie möglich in ihren Rahmen setzen
  function passe(el, max){ const r=el.parentElement.getBoundingClientRect(), cs=getComputedStyle(el.parentElement); el.style.zoom=1;
    const w=r.width-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight), h=r.height-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom);
    const z=Math.min(max||4, w/Math.max(1,el.offsetWidth), h/Math.max(1,el.offsetHeight)); el.style.zoom=Math.max(.35,z*.97); }
  const zelle=a=>`<div class="fuA">${a.html}<div class="fuL">${esc(a.loes)}</div>${a.erkl?`<div class="fuE">${a.erkl}</div>`:""}</div>`;
  const ZEITEN=[0,30,45,60,90];
  function zeige(aufgaben, start){
    if(!aufgaben.length || $("fuenf")) return; stil();
    let nr=0, loes=false, warum=false, alle=start==="alle", dauer=45, ab=0, uhr=0; try{ const d=localStorage.getItem("fuenf_zeit"); if(d!==null && ZEITEN.includes(+d)) dauer=+d; }catch(e){}
    const box=document.createElement("div"); box.id="fuenf"; box.setAttribute("role","dialog"); box.setAttribute("aria-label","5 Minuten zu Beginn"); document.body.appendChild(box);
    const vorScroll=document.body.style.overflow; document.body.style.overflow="hidden";
    const zu=()=>{ clearInterval(uhr); window.removeEventListener("keydown",taste,true); window.removeEventListener("resize",gross); box.remove(); document.body.style.overflow=vorScroll; try{ if(document.fullscreenElement) document.exitFullscreen(); }catch(e){} };
    const gross=()=>box.querySelectorAll(".fuA").forEach(e=>passe(e, alle?2.4:4));
    const starteUhr=()=>{ clearInterval(uhr); ab=Date.now(); const z=box.querySelector(".fuZeit"), ruf=box.querySelector(".fuRuf"); if(!z || alle || loes || !dauer) return;
      uhr=setInterval(()=>{ const rest=Math.max(0,1-(Date.now()-ab)/(dauer*1000)); z.firstChild.style.transform=`scaleX(${rest})`; if(!rest){ clearInterval(uhr); z.classList.add("um"); ruf.textContent="⏰ Tafeln hoch!"; } },200); };
    const weiter=()=>{ if(alle){ loes=!loes; male(); return; } if(!loes){ loes=true; male(); return; } if(nr<aufgaben.length-1){ nr++; loes=warum=false; male(true); } else { alle=true; loes=true; male(); } };
    const zurueck=()=>{ if(alle){ alle=false; loes=false; male(true); } else if(loes){ loes=warum=false; male(); } else if(nr){ nr--; loes=warum=false; male(true); } };
    function taste(e){ const k=e.key; if(k==="Escape"){ e.preventDefault(); zu(); } else if(["ArrowRight","PageDown"," ","Enter"].includes(k)){ if((k===" "||k==="Enter") && e.target.closest && e.target.closest("#fuenf button")) return; e.preventDefault(); weiter(); } else if(["ArrowLeft","PageUp"].includes(k)){ e.preventDefault(); zurueck(); } }
    function male(neu){
      clearInterval(uhr); const n=aufgaben.length, a=aufgaben[nr];
      box.innerHTML=`<div class="fuOben"><h2>${alle?(loes?"⏱️ 5 Minuten Mathe · Lösungen":"⏱️ 5 Minuten Mathe"):`Aufgabe ${nr+1} von ${n}`}</h2>
          ${alle?"":`<span class="fuPunkte" aria-hidden="true">${aufgaben.map((x,i)=>`<i class="${i<=nr?"da":""}"></i>`).join("")}</span>`}
          ${alle?"":`<button data-f="zeit">⏱️ ${dauer?dauer+" Sekunden":"ohne Zeit"}</button>`}<button data-f="alle">${alle?"1️⃣ Einzeln":"▦ Alle zusammen"}</button><button data-f="zu">✕ Schließen</button></div>
        ${alle?"":`<div class="fuZeit" style="${dauer&&!loes?"":"visibility:hidden"}"><i></i></div><div class="fuRuf" aria-live="polite"></div>`}
        ${alle?`<div class="fuAlle${loes?" loes":""}">${aufgaben.map((x,i)=>`<div class="fuZelle"><b>${i+1}.</b><div>${zelle(x)}</div></div>`).join("")}</div>`
              :`<div class="fuBuehne${loes?" loes":""}${warum?" warum":""}">${zelle(a)}</div>`}
        <div class="fuUnten">${alle?`<button class="stark" data-f="weiter">${loes?"🙈 Lösungen verdecken":"✅ Lösungen zeigen"}</button>`
          :`<button data-f="zurueck" ${nr||loes?"":"disabled"}>◀ Zurück</button>${loes&&a.erkl?`<button data-f="warum">${warum?"💡 Weniger":"💡 So geht es"}</button>`:""}<button class="stark" data-f="weiter">${!loes?"✅ Lösung zeigen":nr<n-1?"Nächste Aufgabe ▶":"Alle Lösungen ▶"}</button>`}</div>`;
      if(!alle){ const e=box.querySelector(".fuE"); if(e && window.Foerder) Foerder.tinte(e); }
      gross(); if(neu) starteUhr(); }
    box.addEventListener("click",e=>{ const b=e.target.closest("button[data-f]"); if(!b) return; const f=b.dataset.f;
      if(f==="zu") zu(); else if(f==="weiter") weiter(); else if(f==="zurueck") zurueck(); else if(f==="warum"){ warum=!warum; male(); }
      else if(f==="alle"){ alle=!alle; loes=warum=false; male(true); }
      else if(f==="zeit"){ dauer=ZEITEN[(ZEITEN.indexOf(dauer)+1)%ZEITEN.length]; try{ localStorage.setItem("fuenf_zeit",dauer); }catch(x){} male(!loes); } });
    window.addEventListener("keydown",taste,true); window.addEventListener("resize",gross);
    male(true); box.querySelector('[data-f="weiter"]').focus({preventScroll:true});
    try{ if(box.requestFullscreen) box.requestFullscreen().catch(()=>{}); }catch(e){} }
  return {plane, neue, zeige, themen, arten, aufgabe, bereit, text};
})();
