// ===== Sicherheit (24.11.2026) =====
// Jedes Gerät meldet sich still und ohne Eingabe anonym bei Firebase an (eine zufällige Geräte-Nummer, keine Daten über das Kind).
// Die Lehrkraft meldet sich in lehrer.html mit E-Mail und Passwort an – nur sie darf löschen, ändern, freischalten, zurücksetzen.
// Jeder neue Eintrag in „ergebnisse" bekommt die Geräte-Nummer (uid). So darf ein Kind später nur SEINE Einträge ergänzen.
// Muss NACH firebase-app-compat, firebase-auth-compat und firebase-firestore-compat geladen werden, VOR firebase.initializeApp.
(function(){
  const W=window; if(!W.firebase || W.Sicher) return;
  let fertig, auth=null; const bereit=new Promise(r=>fertig=r);
  const S=W.Sicher={ bereit, uid:()=>auth&&auth.currentUser?auth.currentUser.uid:"", lehrer:()=>!!(auth&&auth.currentUser&&!auth.currentUser.isAnonymous),
    email:()=>auth&&auth.currentUser&&auth.currentUser.email||"", auth:()=>auth };
  function start(){
    try{ if(typeof firebase.auth!=="function"){ fertig(null); return; } auth=firebase.auth(); }catch(e){ fertig(null); return; }
    let erst=true;
    auth.onAuthStateChanged(u=>{
      if(u){ fertig(u); erst=false; return; }
      if(!erst) return; erst=false;
      auth.signInAnonymously().then(c=>fertig(c.user)).catch(()=>fertig(null));   // ohne Anmeldung läuft alles wie bisher weiter
    });
    setTimeout(()=>fertig(auth.currentUser||null), 8000);   // nie ewig warten
  }
  // initializeApp abfangen: danach sofort die Geräte-Anmeldung starten (die Seiten rufen initializeApp selbst auf)
  const orig=firebase.initializeApp;
  firebase.initializeApp=function(){ const app=orig.apply(this, arguments); try{ start(); }catch(e){} return app; };
  // Neue Einträge in „ergebnisse" mit der Geräte-Nummer versehen (nur bei vollständigem set/add, nicht bei Änderungen der Lehrkraft)
  function mitUid(ref, d){ try{
      if(!d || typeof d!=="object" || Array.isArray(d)) return d;
      const pfad=ref && (ref.path || (ref.parent && ref.parent.path) || ""); if(String(pfad).split("/")[0]!=="ergebnisse") return d;
      const u=S.uid(); if(!u || S.lehrer() || d.uid) return d;
      return Object.assign({}, d, {uid:u}); }catch(e){ return d; } }
  // (25.11.2026) Jeder Eintrag in „ergebnisse" bekommt bei jedem Schreiben einen Zeitstempel des Servers („geaendert").
  // Damit müssen die Seiten nicht mehr jedes Mal ALLE Einträge lesen, sondern nur die neuen (siehe Vorrat unten).
  const istErg=ref=>{ try{ return String(ref && (ref.path || (ref.parent && ref.parent.path) || "")).split("/")[0]==="ergebnisse"; }catch(e){ return false; } };
  function stempel(ref, d){ try{
      if(!istErg(ref) || !d || typeof d!=="object" || Array.isArray(d)) return d;
      return Object.assign({}, d, {geaendert:firebase.firestore.FieldValue.serverTimestamp()}); }catch(e){ return d; } }
  // ===== Nachsenden (23.12.2026): Bei schlechtem WLAN geht kein Ergebnis mehr verloren =====
  // Vorher hing das Speichern ohne Netz still – wechselte das Kind die Seite, war das Ergebnis weg.
  // Jetzt liegt jeder neue Eintrag zuerst auf dem Gerät (localStorage, ein Schlüssel je Eintrag) und wird erst gelöscht,
  // wenn der Server ihn bestätigt hat. Beim nächsten Öffnen einer Seite oder sobald das Netz wieder da ist, wird nachgesendet –
  // unter derselben Dokument-Nummer, also nie doppelt. Kein enablePersistence (blockiert Safari)!
  const NS_PRE="nachsenden|", NS_MAX=300, NS_TAGE=30, SEITE=Math.random().toString(36).slice(2,9);
  const istPlan=v=>{ if(v===null || ["string","number","boolean"].includes(typeof v)) return true; if(Array.isArray(v)) return v.every(istPlan);
    if(typeof v!=="object") return false; const p=Object.getPrototypeOf(v); return (p===Object.prototype || p===null) && Object.values(v).every(istPlan); };
  const nsLies=k=>{ try{ return JSON.parse(localStorage.getItem(k)||"null"); }catch(e){ return null; } };
  function nsKeys(){ const l=[]; try{ for(let i=0;i<localStorage.length;i++){ const k=localStorage.key(i); if(k && k.indexOf(NS_PRE)===0) l.push(k); } }catch(e){} return l; }
  function nsLege(k,v){ const t=JSON.stringify(v); try{ localStorage.setItem(k,t); return true; }catch(e){}
    try{ lsAufraeumen(LS_MAX); localStorage.setItem(k,t); return true; }catch(e){ return false; } }      // Speicher voll: lieber den Lese-Vorrat opfern als ein Ergebnis
  const nsErlaubt=(ref,d)=>!W.__DEMO && istErg(ref) && ref.id && !S.lehrer() && d && d.app!=="zeit" && !/^gast-\d+$/i.test(d.name||"");   // zeit.js führt selbst Buch
  let nsNr=0;
  // merkt den Eintrag; liefert den Schlüssel oder null. art "s" = ganzer Eintrag, "u" = Ergänzung (z. B. gewähltes Zimmer)
  function nsMerke(ref, d, art){ try{
      const k=NS_PRE+ref.id; let alt=nsLies(k);
      if(art==="s"){ if(!nsErlaubt(ref,d) || !istPlan(d)) return null; if(nsKeys().length>=NS_MAX && !alt) return null; }
      else { if(W.__DEMO || !istErg(ref) || S.lehrer() || !istPlan(d)) return null; if(!alt) alt={art:"u", d:{}}; d=Object.assign({}, alt.d, d); art=alt.art; }
      const nr=SEITE+(++nsNr); return nsLege(k,{art, d, nr, seite:SEITE, t:(alt&&alt.t)||Date.now()}) ? {k,nr} : null; }catch(e){ return null; } }
  const nsEndgueltig=e=>!!e && ["permission-denied","invalid-argument","not-found","already-exists"].includes(String(e.code||"").replace("firestore/",""));
  function nsFolge(m, p){ if(!m || !p || !p.then) return p;
    const weg=()=>{ const x=nsLies(m.k); if(x && x.nr===m.nr) try{ localStorage.removeItem(m.k); }catch(e){} nsMelde(); };
    p.then(weg, e=>{ if(nsEndgueltig(e)) weg(); else nsMelde(); }); setTimeout(nsMelde, 5000); return p; }
  // Anzeige: klein oben links, verdeckt keine Knöpfe; danach steht es ehrlich in der Statuszeile
  let nsBox=null, nsWar=0, nsUhr=null, nsText="";
  function nsMelde(){ try{
      const offen=nsKeys().filter(k=>{ const x=nsLies(k); return x && Date.now()-x.t>4500; }).length, st=document.getElementById("status");
      if(!offen && !nsWar) return;
      const text = offen ? `📴 Kein Netz – ${offen===1?"1 Ergebnis ist":offen+" Ergebnisse sind"} auf diesem Gerät gespeichert und ${offen===1?"wird":"werden"} später gesendet.` : "✅ Alles nachgesendet.";
      if(st && (offen || st.textContent.indexOf("📴")===0)) st.textContent = offen ? text : "☁️ Verbunden · alles nachgesendet";
      if(offen!==nsWar || text!==nsText){ nsWar=offen; nsText=text;
        if(!nsBox){ nsBox=document.createElement("div"); nsBox.id="nsBox"; nsBox.setAttribute("role","status");
          nsBox.style.cssText="position:fixed;left:10px;top:10px;z-index:4000;max-width:min(300px,56vw);padding:7px 12px;border-radius:12px;background:#fff7ed;color:#7c2d12;border:1px solid #fdba74;font:700 13px/1.35 system-ui,sans-serif;pointer-events:none;box-shadow:0 3px 10px rgba(0,0,0,.18);transition:opacity .4s"; document.body.appendChild(nsBox); }
        nsBox.textContent=text; nsBox.style.opacity="1"; clearTimeout(nsUhr); nsUhr=setTimeout(()=>{ nsBox.style.opacity="0"; }, 6000); } }catch(e){} }
  // Einträge von früheren Seiten noch einmal senden (die der offenen Seite sendet Firestore selbst, sobald das Netz da ist)
  let nsLaeuft=false;
  async function nsSende(){ if(nsLaeuft || W.__DEMO || !auth || S.lehrer()) return; nsLaeuft=true;
    try{ if(!auth.currentUser){ try{ await auth.signInAnonymously(); }catch(e){ return; } }
      const db=firebase.firestore();
      for(const k of nsKeys()){ const x=nsLies(k); if(!x || !x.d || Date.now()-x.t>NS_TAGE*864e5){ try{ localStorage.removeItem(k); }catch(e){} continue; }
        if(x.seite===SEITE) continue;
        x.seite=SEITE; nsLege(k,x);
        const ref=db.collection("ergebnisse").doc(k.slice(NS_PRE.length)), m={k, nr:x.nr};
        try{ nsFolge(m, x.art==="u" ? nsRoh.update.call(ref, stempel(ref,x.d)) : nsRoh.set.call(ref, stempel(ref,mitUid(ref,x.d)))); }catch(e){} }
    }finally{ nsLaeuft=false; } }
  const nsRoh={};
  S.nachsenden=nsSende; S.offen=()=>nsKeys().length;
  bereit.then(()=>setTimeout(nsSende, 1200)); addEventListener("online", ()=>setTimeout(nsSende, 1500));
  // noch nicht gesendete Einträge eines Kindes – damit z. B. die gebaute Etage nicht vom Turm verschwindet
  function nsDazu(l, key, name){ try{ const m={}; l.forEach((x,i)=>m[x._id]=i);
      nsKeys().forEach(k=>{ const x=nsLies(k), id=k.slice(NS_PRE.length); if(!x) return;
        if(x.art==="u"){ if(id in m) l[m[id]]=Object.assign({}, l[m[id]], x.d); return; }
        if(x.d.key!==key || (name!=null && x.d.name!==name)) return;
        if(id in m) l[m[id]]=Object.assign({}, l[m[id]], x.d); else l.push(Object.assign({_id:id}, x.d)); }); }catch(e){} return l; }

  // Löscht oder benennt die Lehrkraft Einträge um, merken sich alle Geräte das über „datenStand" und laden einmal neu.
  let standZeit=null;
  function standHoch(){ if(standZeit) return; standZeit=setTimeout(()=>{ standZeit=null; try{
      firebase.firestore().collection("einstellungen").doc("freigabe").set({datenStand:Date.now()}, {merge:true}).catch(()=>{}); }catch(e){} }, 1500); }
  try{
    const DR=firebase.firestore && firebase.firestore.DocumentReference;
    if(DR && DR.prototype && DR.prototype.set){ const set=DR.prototype.set; nsRoh.set=set;
      DR.prototype.set=function(d,o){ if(o && (o.merge||o.mergeFields)) return set.call(this,stempel(this,d),o);
        const m=nsMerke(this,d,"s"); try{ return nsFolge(m, set.call(this, stempel(this,mitUid(this,d)), o)); }catch(e){ if(m) try{ localStorage.removeItem(m.k); }catch(x){} throw e; } }; }
    if(DR && DR.prototype && DR.prototype.update){ const upd=DR.prototype.update; nsRoh.update=upd;
      DR.prototype.update=function(d){ if(arguments.length!==1 || !istErg(this)) return upd.apply(this, arguments);
        const m=nsMerke(this,d,"u"), p=nsFolge(m, upd.call(this, stempel(this,d))); if(d && "name" in d) p.then(standHoch, ()=>{}); return p; }; }
    if(DR && DR.prototype && DR.prototype.delete){ const del=DR.prototype.delete;
      DR.prototype.delete=function(){ const p=del.apply(this, arguments); if(istErg(this)) p.then(standHoch, ()=>{}); return p; }; }
    const CR=firebase.firestore && firebase.firestore.CollectionReference;
    if(CR && CR.prototype && CR.prototype.add){ const add=CR.prototype.add; CR.prototype.add=function(d){ return add.call(this, stempel(this,mitUid(this,d))); }; }
    const WB=firebase.firestore && firebase.firestore.WriteBatch;
    if(WB && WB.prototype && WB.prototype.set){ const bset=WB.prototype.set;
      WB.prototype.set=function(ref,d,o){ return (o && (o.merge||o.mergeFields)) ? bset.call(this,ref,stempel(ref,d),o) : bset.call(this, ref, stempel(ref,mitUid(ref,d)), o); }; }
    if(WB && WB.prototype && WB.prototype.update){ const bupd=WB.prototype.update;
      WB.prototype.update=function(ref,d){ if(arguments.length!==2 || !istErg(ref)) return bupd.apply(this, arguments);
        if(d && "name" in d) this.__stand=true; return bupd.call(this, ref, stempel(ref,d)); }; }
    if(WB && WB.prototype && WB.prototype.delete){ const bdel=WB.prototype.delete;
      WB.prototype.delete=function(ref){ if(istErg(ref)) this.__stand=true; return bdel.apply(this, arguments); }; }
    if(WB && WB.prototype && WB.prototype.commit){ const com=WB.prototype.commit;
      WB.prototype.commit=function(){ const p=com.apply(this, arguments); if(this.__stand) p.then(standHoch, ()=>{}); return p; }; }
  }catch(e){}

  // ===== Vorrat (25.11.2026): Ergebnisse auf dem Gerät merken, danach nur Neues vom Server holen =====
  // Vorher las jede Seite bei jedem Öffnen alle Einträge (Lehrerseite ~1600, Kind bis ~250) – das sprengte das Tageslimit.
  // Jetzt: einmal alles laden und im Gerät (IndexedDB) ablegen, danach nur Einträge mit neuerem „geaendert".
  // Komplett neu geladen wird, wenn die Lehrkraft etwas gelöscht/umbenannt hat (datenStand), nach 7 Tagen, oder wenn etwas schiefgeht.
  const IDB_NAME="mathe-vorrat", IDB_STORE="v", WOCHE=7*864e5, UEBERLAPP=5*60e3;
  let idbP=null;
  function idb(){ if(idbP) return idbP;
    idbP=new Promise(res=>{ try{ const r=indexedDB.open(IDB_NAME,1);
        r.onupgradeneeded=()=>{ try{ r.result.createObjectStore(IDB_STORE); }catch(e){} };
        r.onsuccess=()=>res(r.result); r.onerror=()=>res(null); r.onblocked=()=>res(null); setTimeout(()=>res(null), 3000); }catch(e){ res(null); } });
    return idbP; }
  // Hängt der Gerätespeicher (iPad/Safari), nach kurzer Zeit ohne ihn weiter (25.11.2026)
  const mitFrist=(p,ms,ersatz)=>Promise.race([p, new Promise(r=>setTimeout(()=>r(ersatz),ms))]);
  // (02.12.2026) Auf iPad/iPhone NICHT IndexedDB (25.11.: Schul-iPads hingen), sondern sessionStorage: gilt nur für diesen Tab,
  // also für eine Anmeldung – reicht, weil ein Kind in einer Sitzung viele Seiten öffnet und jede sonst die ganze Geschichte holte.
  // sessionStorage ist synchron und hängt nicht; ist er voll oder gesperrt, wird einfach wie früher geladen.
  let SITZUNG=false;
  // 14.12.2026: auf iPads statt sessionStorage (weg, sobald Safari geschlossen wird) jetzt localStorage – bleibt auf dem Gerät,
  // danach kommen auch an späteren Tagen nur neue Einträge. Höchstens ~2 MB für alle Kinder dieses iPads; die am längsten
  // nicht benutzten fallen zuerst heraus. localStorage ist synchron und hängt nicht (anders als IndexedDB auf den Schul-iPads).
  const LS_MAX=2e6, LS_PRE="vorrat|";
  function lsAufraeumen(platz){ try{ const l=[]; let summe=0;
      for(let i=0;i<localStorage.length;i++){ const k=localStorage.key(i); if(k && k.indexOf(LS_PRE)===0){ const v=localStorage.getItem(k)||""; let t=0; try{ t=JSON.parse(v).benutzt||0; }catch(e){} l.push({k, n:v.length, t}); summe+=v.length; } }
      l.sort((a,b)=>a.t-b.t); while(l.length && summe+platz>LS_MAX){ const x=l.shift(); localStorage.removeItem(x.k); summe-=x.n; } }catch(e){} }
  async function vLies(k){ if(SITZUNG){ try{ let v=localStorage.getItem(LS_PRE+k);
        if(!v){ v=sessionStorage.getItem(LS_PRE+k); }        // alter Sitzungs-Vorrat (bis 13.12.) einmal übernehmen
        return v?JSON.parse(v):null; }catch(e){ return null; } }
    const d=await idb(); if(!d) return null;
    return mitFrist(new Promise(res=>{ try{ const q=d.transaction(IDB_STORE,"readonly").objectStore(IDB_STORE).get(k); q.onsuccess=()=>res(q.result||null); q.onerror=()=>res(null); }catch(e){ res(null); } }), 1500, null); }
  async function vSchreib(k,v){
    if(SITZUNG){ try{ v.benutzt=Date.now(); const s=JSON.stringify(v); if(s.length>LS_MAX/2) return;
        try{ localStorage.removeItem(LS_PRE+k); }catch(e){} lsAufraeumen(s.length);
        try{ localStorage.setItem(LS_PRE+k, s); }catch(e){ lsAufraeumen(LS_MAX); try{ localStorage.setItem(LS_PRE+k, s); }catch(x){ try{ localStorage.removeItem(LS_PRE+k); }catch(y){} } }
        try{ sessionStorage.removeItem(LS_PRE+k); }catch(e){} }catch(e){} return; }
    const d=await idb(); if(!d) return;
    return new Promise(res=>{ try{ const t=d.transaction(IDB_STORE,"readwrite"); t.objectStore(IDB_STORE).put(v,k); t.oncomplete=()=>res(); t.onerror=()=>res(); t.onabort=()=>res(); }catch(e){ res(); } }); }
  // Zeitstempel (Firestore-Timestamp) in Millisekunden umwandeln, damit alles speicherbar ist
  function flach(x){ const o={}; for(const k in x){ const v=x[k]; o[k]=(v && typeof v.toMillis==="function") ? v.toMillis() : v; } return o; }
  const zeitVon=d=>typeof d.geaendert==="number" ? d.geaendert : 0;
  function datenAus(doc){ try{ return flach(doc.data({serverTimestamps:"estimate"})); }catch(e){ return flach(doc.data()); } }
  async function stand(db){ try{ const s=await db.collection("einstellungen").doc("freigabe").get(); return (s.exists && (s.data()||{}).datenStand) || 0; }catch(e){ return -1; } }      // -1 = nicht erreichbar
  function basis(db, key, name){ let q=db.collection("ergebnisse").where("key","==",key); if(name!=null) q=q.where("name","==",name); return q; }
  function ab(q, max){ return q.where("geaendert",">",firebase.firestore.Timestamp.fromMillis(Math.max(0,max-UEBERLAPP))).orderBy("geaendert"); }
  function liste(docs){ return Object.keys(docs).map(id=>Object.assign({_id:id}, docs[id])); }
  const V=W.Vorrat={ zaehler:{voll:0,neu:0},
    // Einmal laden (Kinder-Seiten). name = Vorname oder null für die ganze Klasse. Liefert [{_id, ...daten}].
    lade(db, key, name){
      // Sicherheitsnetz: dauert der Weg über den Vorrat zu lange oder geht schief, wie früher direkt alles holen
      const direkt=()=>basis(db,key,name).get().then(s=>{ V.zaehler.voll+=s.size; return s.docs.map(d=>Object.assign({_id:d.id}, datenAus(d))); });
      // 14.12.2026: Läuft der Download schon (langsames WLAN), NICHT nach 5 s ein zweites Mal alles holen – das verdoppelte
      // genau dann die Datenmenge, wenn die Leitung am schwächsten ist. Die 5 s gelten nur für das Hängen des Gerätespeichers.
      let fertig=false; const z={netz:false};
      const weg=V._lade(db,key,name,z).then(l=>{ fertig=true; return l; });
      return Promise.race([weg, new Promise(r=>setTimeout(r,5000))]).then(l=>fertig ? l : z.netz ? weg.catch(()=>direkt()) : direkt()).catch(()=>direkt()).then(l=>nsDazu(l,key,name)); },
    async _lade(db, key, name, z){ z=z||{};
      const k="erg|"+key+"|"+(name==null?"*":name), jetzt=Date.now(), st=await mitFrist(stand(db), 3000, -1);
      let c=await vLies(k);
      if(c && st!==-1 && (c.stand!==st || jetzt-c.voll>WOCHE)) c=null;      // ohne Netz den Vorrat behalten (23.12.2026) – sonst sah das Kind einen leeren Turm
      z.netz=true;
      if(c){ try{ const s=await ab(basis(db,key,name), c.max).get(); V.zaehler.neu+=s.size;
          s.forEach(d=>{ const x=datenAus(d); c.docs[d.id]=x; c.max=Math.max(c.max, zeitVon(x)); });
          vSchreib(k,c); return liste(c.docs); }catch(e){ /* z. B. Index fehlt -> unten alles laden */ } }
      const s=await basis(db,key,name).get(); V.zaehler.voll+=s.size;
      const docs={}; let max=0; s.forEach(d=>{ const x=datenAus(d); docs[d.id]=x; max=Math.max(max, zeitVon(x)); });
      if(!(s.metadata && s.metadata.fromCache)) vSchreib(k,{docs, max, voll:jetzt, stand:st});      // ohne Netz kommt eine leere Liste – nicht merken
      return liste(docs); },
    // Laufend beobachten (Lehrerseite). cb(liste) bei jeder Änderung, fehler(err) wie bei onSnapshot. Liefert eine Stopp-Funktion.
    beobachte(db, key, cb, fehler){
      const k="erg|"+key+"|*"; let aus=false, stopp=()=>{}, stopStand=()=>{}, c=null, letzterStand=null, speicherZeit=null;
      const speichern=()=>{ clearTimeout(speicherZeit); speicherZeit=setTimeout(()=>vSchreib(k,c), 800); };
      async function voll(st){ const s=await basis(db,key,null).get(); V.zaehler.voll+=s.size;
        const docs={}; let max=0; s.forEach(d=>{ const x=datenAus(d); docs[d.id]=x; max=Math.max(max, zeitVon(x)); });
        c={docs, max, voll:Date.now(), stand:st}; vSchreib(k,c); }
      function hoere(){ stopp(); let erst=true;
        const fallback=()=>{ stopp(); stopp=basis(db,key,null).onSnapshot(s=>{ if(aus) return; const docs={}; s.forEach(d=>docs[d.id]=datenAus(d)); c.docs=docs; cb(liste(docs)); }, fehler); };
        try{ stopp=ab(basis(db,key,null), c.max).onSnapshot(s=>{ if(aus) return;
            s.docChanges().forEach(ch=>{ if(ch.type==="removed") delete c.docs[ch.doc.id]; else { const x=datenAus(ch.doc); c.docs[ch.doc.id]=x; c.max=Math.max(c.max, zeitVon(x)); } });
            if(erst){ V.zaehler.neu+=s.size; erst=false; } speichern(); cb(liste(c.docs)); },
          e=>{ if(aus) return; if(e && e.code==="failed-precondition") fallback(); else if(fehler) fehler(e); }); }catch(e){ fallback(); } }
      (async()=>{ try{
          const st=await stand(db); c=await vLies(k);
          if(!c || c.stand!==st || Date.now()-c.voll>WOCHE) await voll(st); else cb(liste(c.docs));
          if(aus) return; letzterStand=st; hoere();
          // Hat die Lehrkraft (auch auf einem anderen Gerät) gelöscht oder umbenannt? Dann einmal alles neu.
          stopStand=db.collection("einstellungen").doc("freigabe").onSnapshot(d=>{ const n=(d.exists && (d.data()||{}).datenStand)||0;
            if(aus || n===letzterStand) return; letzterStand=n; voll(n).then(()=>{ if(!aus){ cb(liste(c.docs)); hoere(); } }, fehler); }, ()=>{});
        }catch(e){ if(fehler) fehler(e); } })();
      return ()=>{ aus=true; stopp(); stopStand(); }; },
    // Wie früher query.get() – liefert ein Objekt mit forEach/docs/size, damit die Seiten kaum geändert werden müssen.
    // app = nur Einträge dieses Programms (gefiltert im Gerät; der Vorrat des Kindes wird von allen Programmen geteilt).
    snap(db, key, name, app){
      return V.lade(db, key, name).then(l=>{
        const docs=l.filter(x=>app==null || x.app===app).map(x=>{ const d=Object.assign({}, x); delete d._id; delete d.geaendert;
          return {id:x._id, exists:true, data:()=>Object.assign({}, d)}; });
        return {docs, size:docs.length, empty:!docs.length, forEach:f=>docs.forEach(f)}; }); },
    leeren(){ return idb().then(d=>{ if(d) try{ d.transaction(IDB_STORE,"readwrite").objectStore(IDB_STORE).clear(); }catch(e){} }); }
  };
  // 25.11.2026: Auf den Schul-iPads gab es nach Einführung des Vorrats keine Verbindung zum Archiv.
  // Darum auf iPad/iPhone vorerst ohne Vorrat – die Seiten laden dann wieder genau wie vorher.
  // (iPads mit iPadOS melden sich als „Macintosh" mit Touch.) Zum Testen: ?vorrat=1 erzwingt ihn.
  try{ const ua=navigator.userAgent||"", ios=/iPad|iPhone|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints>1);
    // 02.12.2026: statt ganz ohne Vorrat jetzt mit dem Sitzungs-Vorrat (sessionStorage, s. o.) – spart die meisten Lesevorgänge.
    // Notbremse: ?vorrat=0 oder localStorage „vorrat_aus“=1 schaltet ihn auf diesem Gerät ganz ab (wie bis 01.12.).
    let aus=/[?&]vorrat=0/.test(location.search); try{ if(localStorage.getItem("vorrat_aus")==="1") aus=true; }catch(e){}
    if(ios && !/[?&]vorrat=1/.test(location.search)){ if(aus){ W._Vorrat=V; delete W.Vorrat; } else SITZUNG=true; } }catch(e){}
})();
