// ===== Brief von der Lehrkraft (29.11.2026) =====
// Die Lehrkraft schreibt einem oder mehreren Kindern einen Brief, auf Wunsch mit einer Aufgabe (Trainer + Stufe).
// Gespeichert in einstellungen/freigabe.post = [{id, an:[Namen], text, a, s, titel, am, ts}].
// Beim Kind fliegt beim Start ein Briefumschlag mit Flügeln über den Bildschirm – ohne „Später“: erst antippen, dann lesen.
// „Gelesen“ wird als ergebnisse-Eintrag app:"post" gespeichert (kein Durchgang; zählt nirgends als Übung).
window.Post=(function(){
  const NAMEN={einmaleins:["✖️","Einmaleins"],einsdurcheins:["➗","Einsdurcheins"],plus:["➕","Plus"],minus:["➖","Minus"],zerlegen:["🧩","Zerlegen"],
    halbschriftlich:["🪜","Rechenwege"],marathon:["🏢","Rechen-Marathon"],turm:["🏙️","Mein Wolkenkratzer"],rallye:["🏎️","Rechen-Rallye"],uhr:["🕒","Uhr-Trainer"],
    geld:["💶","Geld"],laengen:["📏","Längen"],gewichte:["⚖️","Gewichte"],zahlen:["🔢","Zahlen bis 1000"],schrift:["✍️","Schriftlich rechnen"],
    kalender:["📅","Kalender und Zeit"],mix:["🎲","Bunte Mischung"],zoo:["🦁","Mein Zoo"],blitz:["⚡","Blitzrechnen"],sach2:["📚","Sachaufgaben in zwei Schritten"],
    strahl:["📍","Zahlenstrahl"],strahl100:["🐸","Zahlenstrahl bis 100"],maldurch:["✖️","Mal und Geteilt bis 1000"],stellen:["🧱","Stellenwerte"],paeckchen:["🕵️","Entdecker-Päckchen"],expedition:["🗺️","Mathe-Expedition"],
    geo:["📐","Formen und Körper"],daten:["📊","Daten und Zufall"],sach:["📖","Sachaufgaben"],platz:["🔍","Fehlende Zahl"],standort:["🧪","Wo stehe ich?"]};
  const esc=s=>String(s||"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const gleich=(a,b)=>String(a||"").trim().replace(/\s+/g," ").toLowerCase()===String(b||"").trim().replace(/\s+/g," ").toLowerCase();
  const appName=a=>(NAMEN[a]||["📘",a])[1], appIc=a=>(NAMEN[a]||["📘"])[0];
  function ziel(x){ if(x && x.link) return x.link; if(!x || !x.a) return ""; return x.a+"-trainer.html"+(x.s?"#stufe="+x.s:""); }
  function aufgabeText(x){ return x && x.a ? `${appIc(x.a)} ${appName(x.a)}${x.titel && x.titel!==appName(x.a)?" · "+x.titel:""}` : ""; }
  // Umschlag mit Flügeln – gemalt von der Lehrkraft (bilder/post/umschlag.webp); der Name des Kindes steht in Schönschrift darauf
  function umschlag(name){ return `<span class="psBild"><img src="bilder/post/umschlag.webp" alt="" draggable="false"><span class="psFuer">für</span><span class="psName">${esc(name)}</span></span>`; }
  // Flugbahn passend zur Bildschirmgröße (Web Animations)
  function fliege(h){ try{ const el=h.querySelector(".psFlieg"); if(!el || !el.animate) return; const W=innerWidth, H=innerHeight, w=el.offsetWidth, hh=el.offsetHeight;
    const xr=Math.max(4, W-w-10), xl=Math.min(10, xr), yu=Math.max(8, H*0.06), yo=Math.max(yu, H-hh-H*0.08), ym=Math.max(yu,(yu+yo)/2);
    const P=[[xl,yu+10,-6],[xr*0.5,yu,4],[xr,ym*0.7,-4],[xr*0.8,yo,5],[xl+10,yo*0.85,-5],[xl,yu+10,-6]];
    el.animate(P.map(([x,y,r])=>({transform:`translate(${Math.round(x)}px,${Math.round(y)}px) rotate(${r}deg)`})), {duration:11000, iterations:Infinity, easing:"ease-in-out"}); }catch(e){} }
  // Namen so klein machen, dass er auf den Umschlag passt
  function passeName(h){ try{ const b=h.querySelector(".psBild"), n=h.querySelector(".psName"); if(!b||!n) return; const w=b.clientWidth; let f=w*0.13;
    n.style.fontSize=f+"px"; for(let i=0;i<14 && n.scrollWidth>w*0.44;i++){ f*=0.9; n.style.fontSize=f+"px"; } h.querySelector(".psFuer").style.fontSize=Math.max(11,w*0.03)+"px"; }catch(e){} }
  function stil(){ if(document.getElementById("postStil")) return; const s=document.createElement("style"); s.id="postStil";
    s.textContent=`.psHg.bleibDunkel{position:fixed;inset:0;z-index:6000;background:rgba(8,12,28,.78);overflow:hidden;-webkit-user-select:none;user-select:none}
    .bleibDunkel .psFlieg{--w:min(44vw,400px);position:absolute;left:0;top:0;width:var(--w);border:0;background:none;padding:0;cursor:pointer;-webkit-tap-highlight-color:transparent}
    .bleibDunkel .psFlieg .psT{display:block;margin-top:-4px;font:800 18px system-ui,sans-serif;color:#fff;text-shadow:0 2px 6px #000;text-align:center;white-space:normal}
    .bleibDunkel .psBild{position:relative;display:block;width:100%;animation:psWipp 1.1s ease-in-out infinite alternate}
    .bleibDunkel .psBild img{display:block;width:100%;height:auto;pointer-events:none}
    .bleibDunkel .psFuer{position:absolute;left:0;right:0;top:40%;text-align:center;font:italic 600 14px Georgia,"Times New Roman",serif;color:#8a5a14;letter-spacing:.08em}
    .bleibDunkel .psName{position:absolute;left:50%;top:54%;transform:translate(-50%,-50%);text-align:center;white-space:nowrap;line-height:1.1;
      font-family:"Snell Roundhand","Segoe Script","Bradley Hand","Dancing Script","Brush Script MT",cursive;font-weight:700;color:#6b3d0a;text-shadow:0 1px 0 #fff6d8,0 0 8px rgba(255,214,120,.8)}
    @keyframes psWipp{from{transform:translateY(-5px) scale(1.01)}to{transform:translateY(5px) scale(.99)}}
    @media (max-width:600px){.bleibDunkel .psFlieg{--w:min(84vw,360px)}}
    .bleibDunkel .psBrief{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:16px}
    .bleibDunkel .psPap{background:#fffdf5;color:#1f2937;border:4px solid #f59e0b;border-radius:22px;max-width:480px;width:100%;padding:20px 20px 18px;box-shadow:0 20px 60px rgba(0,0,0,.4);max-height:92vh;overflow:auto;animation:psAuf .55s cubic-bezier(.2,1.5,.4,1) both;
      background-image:repeating-linear-gradient(transparent 0 33px,#e0e7ff 33px 34px);font:18px/34px system-ui,-apple-system,"Segoe UI",sans-serif}
    @keyframes psAuf{from{transform:scale(.3) rotate(-8deg);opacity:0}to{transform:none;opacity:1}}
    .bleibDunkel .psPap h2{margin:0 0 4px;font-size:22px;line-height:1.3;color:#92400e}.bleibDunkel .psPap .von{font-size:14px;color:#6b7280;line-height:1.4;margin-bottom:6px}
    .bleibDunkel .psPap .txt{font-size:20px;white-space:pre-wrap;color:#111827}
    .bleibDunkel .psAuf{margin:12px 0 4px;background:#ecfdf5;border:2px solid #10b981;border-radius:14px;padding:8px 12px;line-height:1.4;font-size:17px}
    .bleibDunkel .psBtns{display:flex;gap:10px;flex-wrap:wrap;justify-content:center;margin-top:14px}
    .bleibDunkel .psBtns button{border:0;border-radius:14px;font:inherit;font-size:19px;font-weight:800;padding:11px 22px;cursor:pointer;line-height:1.2}
    .bleibDunkel .psMed{text-align:center;font-size:76px;line-height:1.1;margin:-6px 0 2px;filter:drop-shadow(0 4px 8px rgba(146,64,14,.35));animation:psMedW 1.4s ease-in-out infinite alternate}
    @keyframes psMedW{from{transform:rotate(-6deg) scale(1)}to{transform:rotate(6deg) scale(1.08)}}
    .bleibDunkel .psLos{background:#10b981;color:#fff}.bleibDunkel .psOk{background:#f59e0b;color:#fff}.bleibDunkel .psVor{background:#e0e7ff;color:#3730a3}`;
    document.head.appendChild(s); }
  function datum(iso){ const m=String(iso||"").match(/^(\d{4})-(\d{2})-(\d{2})/); return m?`${+m[3]}.${+m[2]}.${m[1]}`:""; }
  function gelesenLokal(name){ try{ return JSON.parse(localStorage.getItem("post_gelesen_"+String(name).toLowerCase())||"[]"); }catch(e){ return []; } }
  function merkeLokal(name, id){ const l=gelesenLokal(name); if(!l.includes(id)) l.push(id); try{ localStorage.setItem("post_gelesen_"+String(name).toLowerCase(), JSON.stringify(l.slice(-200))); }catch(e){} }
  // ===== Medaillen-Briefe (30.11.2026) =====
  // Bei 10, 20, 30, 40, 50 Lernflammen schreibt die Lehrkraft automatisch einen Brief: 10 = Bronze + 2 Sterne, 20 = Silber + 4 … (Sterne = Flammen ÷ 5).
  // Jede Stufe gibt es nur EINMAL: Wer 10 hatte, auf 8 fällt und wieder 10 erreicht, bekommt keinen zweiten Brief (sterne.js serie().stufen = erstes Erreichen).
  // Nichts davon wird gespeichert außer „gelesen“ (wie bei jedem Brief); die Lehrerseite rechnet die Medaillen aus denselben Übungstagen nach.
  const MED={10:["🥉","Bronze-Medaille"],20:["🥈","Silber-Medaille"],30:["🥇","Gold-Medaille"],40:["💎","Diamant-Medaille"],50:["👑","Königskrone"]};
  const medInfo=k=>MED[k]||["👑","Königskrone"], medSterne=k=>Math.round(k/5);
  function medaillenBriefe(serie){
    const st=(serie && serie.stufen)||{};
    return Object.keys(st).map(Number).filter(k=>k>=10 && k%10===0).sort((a,b)=>a-b).map(k=>{
      const t=String(st[k]), am=t.slice(0,4)+"-"+t.slice(4,6)+"-"+t.slice(6,8), [ic,nm]=medInfo(k), z=medSterne(k);
      return {id:"med"+k, medaille:k, an:[], am, ts:new Date(+t.slice(0,4), +t.slice(4,6)-1, +t.slice(6,8), 12).getTime(),
        text:`Herzlichen Glückwunsch! Du hast ${k} Lernflammen gesammelt – du hast Tag für Tag geübt und bist drangeblieben. Dafür bekommst du die ${nm} ${ic} und ${z} Sterne ${"⭐".repeat(Math.min(z,10))} für unsere Klasse. Du kannst sie bei mir in der Klasse eintauschen. Ich bin stolz auf dich – weiter so!`};
    });
  }
  const EXTRA={}, EXTRA_HA={}, EXTRA_SA={};
  function setzeMedaillen(name, serie){ if(name) EXTRA[String(name).trim().toLowerCase()]=medaillenBriefe(serie); }
  // ===== Hausaufgaben-Briefe (01.12.2026) =====
  // Offen: Brief „immer“ – kommt bei jedem Start wieder (einmal pro Anmeldung und Tag), bis die Hausaufgabe erledigt ist.
  // Erledigt: einmal ein Dankesbrief (1 Stern + 5 Minuten; gutgeschrieben wird in hausaufgabe.js belohne()).
  function hausaufgabenBriefe(name, aufgaben, rows){
    if(!window.HA) return [];
    return HA.fuerKind(aufgaben, name).filter(a=>a.brief).map(a=>{
      const s=HA.stand(a, rows), b=HA.bereich(a.app), ts=new Date(String(a.von||HA.heute())+"T07:00:00").getTime();
      const aufg=`${b.ic} ${HA.titel(a)}${a.text?" · „"+a.text+"“":""}`, link=HA.link(a, name);
      if(s.fertig) return {id:"hadank"+a.id, dank:true, an:[], am:HA.heute(), ts:Date.now(), haAufg:aufg,
        text:`Danke! Du hast deine Hausaufgabe erledigt – super gemacht! 🎉\nWie versprochen bekommst du dafür 1 Stern ⭐ für unsere Klasse und 5 Minuten Tablet-Zeit in der Schule ⏱️. Die 5 Minuten sind schon auf deinem Konto. Den Stern kannst du bei mir in der Klasse eintauschen.`};
      return {id:"ha"+a.id, immer:true, an:[], am:a.von||HA.heute(), ts, haAufg:aufg, link, haStand:s,
        text:`Ich bitte dich ganz herzlich: Mach bitte deine Hausaufgabe${s.ueberfaellig?" – sie war schon bis "+HA.schoen(a.bis)+" auf, hol sie bitte schnell nach":" bis "+HA.schoen(a.bis)}!\nFür die erledigte Hausaufgabe bekommst du 1 Stern ⭐ für unsere Klasse und 5 Minuten Tablet-Zeit in der Schule ⏱️.`};
    });
  }
  // 04.12.2026: Schulaufgabe des Tages im Schulmodus (zeit.js: Zeit.auftrag()). Ein Brief pro Übung, bei jeder Anmeldung,
  // „Los geht's" öffnet die Übung direkt. Bei dieser Übung läuft die Tablet-Zeit nicht ab.
  function setzeSchulauftrag(name, liste, von){
    if(!name || !window.HA) return; const nk=String(name).trim().toLowerCase(), heute=HA.heute(), wer=String(von||"").trim()||"Deine Lehrkraft";
    EXTRA_SA[nk]=(liste||[]).map(a=>{ const b=HA.bereich(a.app), tn=HA.teilName(a);
      return {id:"sa"+heute+"_"+a.app+"_"+(a.teil||""), immer:true, schule:true, an:[], am:heute, ts:"0", link:HA.link({app:a.app, teil:a.teil, art:"ueben"}, name),
        haAufg:`${b.ic} ${tn ? b.name+": "+tn : b.name}`,
        text:`Heute ist Schulmodus! ${wer} bittet dich: Mach bitte zuerst diese Aufgabe.\n🎁 Das Beste: Bei dieser Aufgabe läuft deine Tablet-Zeit NICHT ab. Du kannst sie so lange üben, wie du willst – auch wenn deine Minuten schon aufgebraucht sind.`}; });
  }
  function setzeHausaufgaben(name, aufgaben, rows){ if(name) EXTRA_HA[String(name).trim().toLowerCase()]=hausaufgabenBriefe(name, aufgaben, rows); }
  // „immer“-Briefe: einmal pro Anmeldung (Sitzung) und pro Tag zeigen
  const immerKey=(name,id)=>"post_immer_"+String(name).toLowerCase()+"_"+id;
  function immerFaellig(name, x){ try{ const k=immerKey(name,x.id); return sessionStorage.getItem(k)!=="1" || localStorage.getItem(k)!==new Date().toDateString(); }catch(e){ return true; } }
  function immerGezeigt(name, x){ try{ const k=immerKey(name,x.id); sessionStorage.setItem(k,"1"); localStorage.setItem(k,new Date().toDateString()); }catch(e){} }
  function meine(liste, name){ const nk=String(name||"").trim().toLowerCase();
    return (Array.isArray(liste)?liste:[]).filter(x=>x && Array.isArray(x.an) && x.an.some(n=>gleich(n,name))).concat(EXTRA_SA[nk]||[], EXTRA[nk]||[], EXTRA_HA[nk]||[]).sort((a,b)=>String(a.ts||a.am).localeCompare(String(b.ts||b.am))); }
  function vorlesen(t){ try{ speechSynthesis.cancel(); const u=new SpeechSynthesisUtterance(t); u.lang="de-DE"; u.rate=.95; speechSynthesis.speak(u); }catch(e){} }
  let offen=false, nr=0, gesamt=0; const schonGezeigt=new Set();   // nr/gesamt: „Brief 1 von 3“
  function speichereGelesen(db, KEY, name, x){
    merkeLokal(name, x.id); if(!db) return;
    const d=new Date(), p=v=>String(v).padStart(2,"0");
    const e={key:KEY, app:"post", name, datum:`${p(d.getDate())}.${p(d.getMonth()+1)}.${d.getFullYear()}`, zeit:`${p(d.getHours())}:${p(d.getMinutes())}`, postId:String(x.id), gelesen:true};
    const id=("post_"+x.id+"_"+name).replace(/[\/\s.]/g,"_");
    try{ db.collection("ergebnisse").doc(id).set(e).catch(()=>{}); }catch(err){}
  }
  // Zeigt den ältesten ungelesenen Brief (danach den nächsten).
  function zeige(db, KEY, name, liste){
    if(offen || !name) return;
    const lokal=gelesenLokal(name), neu=meine(liste,name).filter(x=>x.immer ? immerFaellig(name,x) : (!lokal.includes(x.id) && !schonGezeigt.has(x.id)));
    if(!neu.length) return;
    const x=neu[0]; schonGezeigt.add(x.id); if(x.immer) immerGezeigt(name, x); offen=true; stil();
    if(nr===0 || nr>=gesamt){ gesamt=neu.length; nr=0; } nr++; const rest=gesamt-nr+1;
    const h=document.createElement("div"); h.className="psHg bleibDunkel"; h.setAttribute("role","dialog"); h.setAttribute("aria-modal","true");
    h.innerHTML=`<button type="button" class="psFlieg" aria-label="Brief öffnen">${umschlag(name)}<span class="psT">✉️ ${rest>1?rest+" Briefe":"Post"} für dich! Tipp mich an!</span></button>`;
    document.body.appendChild(h); passeName(h); fliege(h); const im=h.querySelector(".psBild img"); if(im && !im.complete) im.addEventListener("load", ()=>{ passeName(h); h.querySelector(".psFlieg").getAnimations().forEach(a=>a.cancel()); fliege(h); });
    h.querySelector(".psFlieg").addEventListener("click", ()=>{
      speichereGelesen(db, KEY, name, x);
      const vorname=String(name).trim().split(/\s+/)[0], auf=x.haAufg||aufgabeText(x), z=ziel(x);
      const gross=x.medaille?medInfo(x.medaille)[0]:x.dank?"⭐":x.schule?"🏫":x.immer?"📌":"";
      const kopf=x.medaille?"🎉 Herzlichen Glückwunsch":x.dank?"🎉 Danke":x.schule?"🏫 Heute in der Schule":x.immer?"📌 Deine Hausaufgabe":"✉️ Ein Brief für dich";
      const st=x.haStand, stTxt=st && st.noetig>1 ? `<br>Geschafft: <b>${st.gemacht} von ${st.noetig}</b>` : "";
      h.innerHTML=`<div class="psBrief"><div class="psPap">
        ${gross?`<div class="psMed">${gross}</div>`:""}<h2>${kopf}, ${esc(vorname)}!</h2><div class="von">von deiner Lehrkraft · ${datum(x.am)}${gesamt>1?` · Brief ${nr} von ${gesamt}`:""}</div>
        <div class="txt">${esc(x.text)}</div>
        ${auf?`<div class="psAuf">${x.dank?"✅ <b>Erledigt:</b>":"📝 <b>Deine Aufgabe:</b>"}<br>${esc(auf)}${stTxt}</div>`:""}
        <div class="psBtns"><button type="button" class="psVor">🔈 Vorlesen</button>${z?`<button type="button" class="psLos">Los geht's! →</button>`:""}<button type="button" class="psOk">${x.schule?"Später":x.immer?"Mach ich! 👍":z?"Gelesen ✓":"Danke! 😊"}</button></div></div></div>`;
      h.querySelector(".psVor").addEventListener("click", ()=>vorlesen(`${x.schule?"Heute in der Schule":x.immer?"Deine Hausaufgabe":x.dank?"Danke":"Ein Brief für dich"}, ${vorname}! ${x.text}${x.haAufg?(x.dank?". Erledigt: ":". Deine Aufgabe: ")+x.haAufg.replace(/^\S+\s/,""):auf?". Deine Aufgabe: "+appName(x.a)+(x.titel?", "+x.titel:""):""}`));
      const zu=()=>{ try{ speechSynthesis.cancel(); }catch(e){} h.remove(); offen=false; setTimeout(()=>zeige(db,KEY,name,liste), 400); };
      h.querySelector(".psOk").addEventListener("click", zu);
      const los=h.querySelector(".psLos"); if(los) los.addEventListener("click", ()=>{ try{ speechSynthesis.cancel(); }catch(e){} location.href=z; });
    });
  }
  // Prüft die Briefe: Liste (falls nicht übergeben) aus freigabe holen, Gelesen-Stand vom Server dazunehmen.
  function pruefe(db, KEY, name, liste){
    try{
      if(!db || !name || /^gast-\d+$/i.test(name)) return;
      let ok=""; try{ ok=sessionStorage.getItem("mathe_ok")||""; }catch(e){}
      if(!gleich(ok,name)) return;                                   // nur für das angemeldete Kind
      const hol = liste ? Promise.resolve(liste) : db.collection("einstellungen").doc("freigabe").get().then(d=>(d.exists && Array.isArray((d.data()||{}).post)) ? d.data().post : []);
      hol.then(l=>{ if(!meine(l,name).some(x=>x.immer ? immerFaellig(name,x) : !gelesenLokal(name).includes(x.id))) return;
        return db.collection("ergebnisse").where("key","==",KEY).where("app","==","post").where("name","==",name).get()
          .then(s=>{ s.forEach(d=>{ const id=(d.data()||{}).postId; if(id) merkeLokal(name, id); }); }).catch(()=>{})
          .then(()=>zeige(db, KEY, name, l)); }).catch(()=>{});
    }catch(e){}
  }
  return {pruefe, zeige, meine, appName, appIc, aufgabeText, ziel, NAMEN, setzeMedaillen, medaillenBriefe, medInfo, medSterne, setzeHausaufgaben, hausaufgabenBriefe, setzeSchulauftrag};
})();
