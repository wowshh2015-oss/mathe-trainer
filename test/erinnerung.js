// ===== Erinnerung an die Hausaufgabe (01.12.2026, Wunsch der Lehrkraft) =====
// Wer eine Hausaufgabe mit Brief (a.brief) noch nicht erledigt hat, bekommt in den Trainern und Spielen alle 15 Minuten
// eine Erinnerung: „Denk an deine Hausaufgabe – 1 Stern + 5 Minuten Tablet-Zeit!“.
// Nie mitten in einer Aufgabe oder einem Test: erst wenn eine Runde fertig ist (ein Ergebnis wird gespeichert)
// oder wenn das Kind auf dem Startbildschirm des Trainers steht.
// Wird von komfort.js auf jeder Kinderseite geladen; liest nur (freigabe + eigene Durchgänge), schreibt nichts.
(function(){
  const W=window, D=document; if(W.Erinnerung) return;
  const KEY="HL-GH7G-3T7W-N5S5-BV3C", ABSTAND=15*60*1000;
  const seite=(location.pathname.split("/").pop()||"index.html").toLowerCase();
  if(!/-trainer\.html$/.test(seite)) return;                 // Startseite: dort kommt der Brief beim Anmelden
  const cap=s=>String(s||"").trim().replace(/\s+/g," ").toLowerCase().replace(/(^|[\s\-])(\S)/g,(m,p,c)=>p+c.toUpperCase());
  function name(){ let n=""; try{ n=sessionStorage.getItem("mathe_ok")||""; }catch(e){}
    if(!n){ const m=String(W.name||"").match(/^mathe_okg?:(.*)$/); if(m) n=m[1]; } return cap(n); }
  const N=name(); if(!N || /^gast-\d+$/i.test(N)) return;
  const esc=s=>String(s||"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const ZK="ha_erinn_"+N.toLowerCase();
  // Die Uhr läuft ab der Anmeldung bzw. dem ersten Trainer – über Seitenwechsel hinweg (sessionStorage)
  const letzte=()=>{ try{ return +sessionStorage.getItem(ZK)||0; }catch(e){ return 0; } };
  const merk=t=>{ try{ sessionStorage.setItem(ZK, String(t)); }catch(e){} };
  if(!letzte()) merk(Date.now());
  let db=null, offen=false, pruefen=false, test=false;
  const faellig=()=>test || Date.now()-letzte()>=ABSTAND;
  const sichtbar=el=>!!(el && el.getClientRects().length && getComputedStyle(el).visibility!=="hidden");
  const amStart=()=>sichtbar(D.getElementById("start")) || sichtbar(D.getElementById("home"));
  const gesperrt=()=>!!D.getElementById("zeitSperre") || !!D.querySelector(".psHg");

  function haLaden(){ return W.HA ? Promise.resolve() : new Promise(r=>{ const s=D.createElement("script"); s.src="hausaufgabe.js?v=20261210a"; s.onload=r; s.onerror=r; D.head.appendChild(s); }); }
  // Offene Brief-Hausaufgaben des Kindes holen
  function offene(){
    return haLaden().then(()=>{ if(!W.HA || !db) return [];
      return db.collection("einstellungen").doc("freigabe").get().then(d=>{
        const l=(d.exists && Array.isArray((d.data()||{}).aufgaben)) ? d.data().aufgaben : [];
        const meine=HA.fuerKind(l, N).filter(a=>a.brief); if(!meine.length) return [];
        // nur die Durchgänge der Programme, um die es geht (nicht die ganze Geschichte) – spart Lesevorgänge
        const apps=[...new Set(meine.map(a=>a.app))];
        return Promise.all(apps.map(app=>db.collection("ergebnisse").where("key","==",KEY).where("app","==",app).where("name","==",N).get())).then(ss=>{
          const rows=[]; ss.forEach(s=>s.forEach(x=>rows.push(x.data())));
          return meine.filter(a=>!HA.stand(a, rows).fertig).map(a=>({a, s:HA.stand(a, rows)})); }); }); }).catch(()=>[]);
  }
  function stil(){ if(D.getElementById("erinnStil")) return; const s=D.createElement("style"); s.id="erinnStil";
    s.textContent=`#erinnHg{position:fixed;inset:0;z-index:2300;background:rgba(8,12,28,.72);display:flex;align-items:center;justify-content:center;padding:16px;font-family:system-ui,-apple-system,"Segoe UI",sans-serif}
    #erinnHg .eb{background:#fffdf5;color:#1f2937;border:4px solid #f59e0b;border-radius:22px;max-width:460px;width:100%;padding:18px 20px;box-shadow:0 20px 60px rgba(0,0,0,.4);text-align:center;max-height:92vh;overflow:auto;animation:erAuf .5s cubic-bezier(.2,1.5,.4,1) both}
    @keyframes erAuf{from{transform:scale(.4) rotate(-6deg);opacity:0}to{transform:none;opacity:1}}
    #erinnHg .ei{font-size:66px;line-height:1.1;animation:erW 1.2s ease-in-out infinite alternate} @keyframes erW{from{transform:rotate(-8deg)}to{transform:rotate(8deg) scale(1.08)}}
    #erinnHg h3{margin:6px 0 8px;font-size:23px;color:#92400e;line-height:1.3} #erinnHg p{font-size:18px;line-height:1.5;margin:0 0 10px}
    #erinnHg .ea{background:#ecfdf5;border:2px solid #10b981;border-radius:14px;padding:8px 12px;font-size:16.5px;line-height:1.45;margin:0 0 12px;text-align:left}
    #erinnHg .ek{display:flex;gap:10px;flex-wrap:wrap;justify-content:center}
    #erinnHg .ek a,#erinnHg .ek button{border:0;border-radius:14px;font:inherit;font-size:18px;font-weight:800;padding:11px 20px;cursor:pointer;text-decoration:none;line-height:1.2}
    #erinnHg .ej{background:#10b981;color:#fff} #erinnHg .es{background:#e5e7eb;color:#374151}`;
    D.head.appendChild(s); }
  function zeige(liste){
    if(offen || !liste.length || !D.body) return; offen=true; stil(); test=false; merk(Date.now());
    const vor=N.split(/\s+/)[0], x=liste[0], b=HA.bereich(x.a.app), schon=x.s.gemacht ? ` Du hast schon <b>${x.s.gemacht} von ${x.s.noetig}</b> – fast geschafft!` : "";
    const h=D.createElement("div"); h.id="erinnHg"; h.setAttribute("role","dialog"); h.setAttribute("aria-modal","true");
    h.innerHTML=`<div class="eb"><div class="ei">📌</div><h3>Denk an deine Hausaufgabe, ${esc(vor)}!</h3>
      <p>Du hast sie noch nicht fertig.${schon} Mach sie doch jetzt – dann bekommst du <b>1 Stern ⭐</b> und <b>5 Minuten Tablet-Zeit</b> in der Schule ⏱️!</p>
      <div class="ea">${b.ic} <b>${esc(HA.titel(x.a))}</b>${x.a.text?" · „"+esc(x.a.text)+"“":""}<br>${x.s.ueberfaellig?"war bis "+HA.schoen(x.a.bis)+" auf – hol sie schnell nach!":"bis "+HA.schoen(x.a.bis)}${liste.length>1?`<br>und noch ${liste.length-1} ${liste.length===2?"Hausaufgabe":"Hausaufgaben"}`:""}</div>
      <div class="ek"><a class="ej" href="${HA.link ? HA.link(x.a, N) : b.datei+"#name="+encodeURIComponent(N)}">Jetzt machen →</a><button type="button" class="es">Später</button></div></div>`;
    D.body.appendChild(h); try{ D.activeElement && D.activeElement.blur(); }catch(e){}
    const zu=()=>{ h.remove(); offen=false; }; h.querySelector(".es").addEventListener("click", zu); h.querySelector(".ej").addEventListener("click", e=>{ zu();
      // 04.12.2026: direkt in die Übung. Ist es dieselbe Seite, ändert sich nur das #… – dann neu laden, damit anmeldung.js startet
      try{ const u=new URL(e.currentTarget.getAttribute("href"), location.href); if(u.pathname===location.pathname && u.search===location.search){ e.preventDefault(); location.replace(u.href); location.reload(); } }catch(err){} });
  }
  // Prüfen, ob jetzt eine gute Gelegenheit ist (Runde fertig oder Startbildschirm), und dann zeigen
  // Im Wolkenkratzer erst nach der Zimmerwahl (sonst läge die Erinnerung über den Zimmerkarten)
  const waehltNoch=()=>!!D.querySelector(".wahl3 .zk") || !!(W.Zeit && Zeit._S && Zeit._S().halt);
  let nochmal=0;
  function versuche(){
    if(offen || pruefen || !db || !faellig() || gesperrt()) return;
    if(waehltNoch()){ if(nochmal++<60) setTimeout(versuche, 3000); return; } nochmal=0;
    pruefen=true;
    offene().then(l=>{ pruefen=false; if(!l.length){ merk(Date.now()); return; } if(!gesperrt()) zeige(l); }).catch(()=>{ pruefen=false; });
  }
  // Runde fertig = ein Durchgang wird gespeichert → kurz das Ergebnis zeigen lassen, dann erinnern
  function horche(){ try{
    const DR=firebase.firestore.DocumentReference, CR=firebase.firestore.CollectionReference;
    const fertig=(ref,d)=>{ try{ if(!d || ["zeit","zoobau","hafen","heft","drache","post"].includes(d.app) || !faellig()) return;
        const pfad=String((ref&&ref.path)||(ref&&ref.parent&&ref.parent.path)||""); if(pfad.split("/")[0]!=="ergebnisse") return;
        setTimeout(versuche, 2500); }catch(e){} };
    const set=DR.prototype.set; DR.prototype.set=function(d,o){ fertig(this,d); return set.apply(this, arguments); };
    const add=CR.prototype.add; CR.prototype.add=function(d){ fertig(this,d); return add.apply(this, arguments); };
  }catch(e){} }
  function start(){ try{ if(!W.firebase || !firebase.apps || !firebase.apps.length) return false; db=firebase.firestore(); }catch(e){ return false; }
    horche(); setInterval(()=>{ if(amStart()) versuche(); }, 20000); return true; }
  let n=0; (function warte(){ if(start()) return; if(n++<80) setTimeout(warte, 300); })();
  W.Erinnerung={ _faelligMachen(){ test=true; }, _faellig:()=>faellig(), _S:()=>({letzte:letzte(), offen, test}) };
})();
