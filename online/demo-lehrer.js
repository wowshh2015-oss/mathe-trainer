// ===== Demo der Klassenübersicht (29.11.2026) =====
// lehrer.html?demo – für Schulleitung, Kolleginnen und LI: eine AUSGEDACHTE Klasse, keine echten Kinder.
// Ersetzt Firebase vollständig durch eine Datenbank im Arbeitsspeicher: nichts wird gelesen oder gespeichert.
// Wird VOR sicher.js geladen, damit die Anmeldung als Lehrkraft automatisch klappt.
// Test-Firebase im Browser: Datenbank in localStorage (alle Seiten eines Kontexts teilen sie), Auth pro Tab (sessionStorage).
// Simuliert die wichtigsten Regeln aus firestore.rules (geheim/beweis/einstellungen), damit die Abläufe ohne echten Server testbar sind.
(function(){
  const W=window, KEY="HL-GH7G-3T7W-N5S5-BV3C", LEHRER="demo@matheeule.de";
  let DB=null; const lade=()=>{ if(!DB) DB=demoKlasse(); return DB; };
  const speichere=d=>{ DB=d; W.dispatchEvent(new Event("__dbneu")); };
  const DEL={__del:1}, inc=n=>({__inc:n});
  const clone=x=>JSON.parse(JSON.stringify(x));
  // ---- ausgedachte Klasse: 18 Kinder, 4 Wochen Übungen ----
  function demoKlasse(){
    const NAMEN=["Anna","Ben","Clara","David","Elif","Finn","Greta","Hamid","Ida","Jonas","Kaya","Leon","Mila","Noah","Olga","Paul","Rania","Tim"];
    let s=7; const zz=()=>{ s=(s*9301+49297)%233280; return s/233280; }, rnd=(a,b)=>a+Math.floor(zz()*(b-a+1)), aus=l=>l[Math.floor(zz()*l.length)];
    const p=n=>String(n).padStart(2,"0"), heute=new Date(); const db={};
    const datum=d=>`${p(d.getDate())}.${p(d.getMonth()+1)}.${d.getFullYear()}`, iso=d=>`${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}`;
    const ALT=[["plus",[20,100,1000],"+"],["minus",[20,100,1000],"-"],["einmaleins",[100],"x"],["einsdurcheins",[100],":"]];
    const NEU=[["zahlen",22],["geo",18],["geld",14],["kalender",13],["schrift",18],["maldurch",15],["strahl",8],["strahl100",8],["stellen",8],["sach2",8],["paeckchen",13],["mix",8],["blitz",12]];
    const tiere=(window.Zoo&&Zoo.TIERE||[["huhn"],["kuh"],["fuchs"],["zebra"],["affe"],["fisch"]]).filter(t=>(t[4]||1)<3).map(t=>t[0]);
    let n=0; const id=()=>"demo"+(++n);
    NAMEN.forEach((name,ki)=>{ const fleiss=0.25+((ki*37)%60)/100, stark=0.62+((ki*53)%35)/100; let etage=0;
      db["einstellungen/tier_"+name.toLowerCase()]={key:KEY, name, hatTier:true, fehl:0, seit:iso(new Date(heute-30*864e5))};
      for(let t=27;t>=0;t--){ const d=new Date(heute-t*864e5), we=d.getDay()===0||d.getDay()===6; if(zz()>fleiss*(we?0.55:1)) continue;
        const runden=rnd(1,4);
        for(let r=0;r<runden;r++){ const zeit=`${p(rnd(we?10:14,19))}:${p(rnd(0,59))}`, wahl=zz(); let e;
          if(wahl<0.3){ const k=rnd(2,6); for(let i=0;i<k;i++){ etage++; db["ergebnisse/"+id()]={key:KEY, app:"turm", name, datum:datum(d), zeit, etage, bestanden:"Ja", richtig:8, falsch:0, prozent:100, modus:"Training", gestellt:[], fehler:[], zimmer:aus(["wohn","kueche","bad","katzen","disco","pizza"])}; } continue; }
          if(wahl<0.45){ const ri=Math.round(10*Math.min(1,stark+zz()*0.2-0.1)); e={app:"zoo", zr:8, modus:"Training", stufe:"Zoo", stufeName:"Zoo-Runde Klasse 3", richtig:ri, falsch:10-ri, prozent:ri*10, bestanden:"–", gestellt:[], fehler:[], tiere:ri>=5?[aus(tiere)]:[]}; }
          else if(wahl<0.75){ const [app,zrs,op]=aus(ALT), zr=aus(zrs), anz=10, ges=[], feh=[];
            for(let i=0;i<anz;i++){ let a,b,w; if(op==="+"){ a=rnd(2,zr/2); b=rnd(2,zr/2); w=a+b; } else if(op==="-"){ a=rnd(zr/4,zr); b=rnd(1,a-1); w=a-b; } else if(op==="x"){ a=rnd(2,10); b=rnd(2,10); w=a*b; } else { b=rnd(2,10); w=rnd(2,10); a=w*b; }
              const k=`${a}${op}${b}`; ges.push(k); if(zz()>stark) feh.push(`${k}|${w}|${w+aus([-10,-1,1,10])}`); }
            const ri=anz-feh.length; e={app, zr, modus:zz()<0.2?"Test":"Training", stufe:"Mittel", richtig:ri, falsch:feh.length, prozent:ri*10, bestanden:ri>=9?"Ja":"Nein", gestellt:ges, fehler:feh}; }
          else { const [app,max]=aus(NEU), zr=rnd(1,max), ri=Math.round(10*Math.min(1,stark+zz()*0.25-0.12)), test=zz()<0.2;
            e={app, zr, modus:test?"Test":"Training", reihe:"s"+zr, stufe:test?"Mittel":"Stufe "+zr, stufeName:"Stufe "+zr, richtig:ri, falsch:10-ri, prozent:ri*10, bestanden:test?(ri>=9?"Ja":"Nein"):"–", dauer:rnd(90,400), gestellt:Array.from({length:10},()=>zr+"|a"), fehler:Array.from({length:10-ri},()=>zr+"|a|1|2"), antworten:[]}; }
          db["ergebnisse/"+id()]=Object.assign({key:KEY, name, datum:datum(d), zeit}, e); } }
    });
    db["einstellungen/pin"]={key:KEY, pin:"1234"};
    db["einstellungen/freigabe"]={key:KEY, uhr:true, zu:{}, klasse:NAMEN.slice(), aufgaben:[],
      meldung:{text:"Am Freitag schreiben wir den Einmaleins-Test – übt die 7er-Reihe!", bis:iso(new Date(+heute+5*864e5)), von:iso(heute)},
      lob:[{id:"l1", name:"Greta", text:"Du übst sogar am Wochenende – super!", am:iso(new Date(heute-2*864e5)), eingeloest:false},{id:"l2", name:"Hamid", text:"Du hast dich richtig verbessert!", am:iso(new Date(heute-9*864e5)), eingeloest:true}]};
    return db; }
  // ---- Auth ----
  let user={uid:"demo_lehrkraft", isAnonymous:false, email:LEHRER};
  const hoerer=[];
  const setUser=u=>{ user=u; hoerer.forEach(f=>f(u)); };
  const authObj={ get currentUser(){ return user; },
    onAuthStateChanged(f){ hoerer.push(f); setTimeout(()=>f(user),20); return ()=>{}; },
    signInAnonymously(){ const u={uid:"geraet_"+Math.random().toString(36).slice(2,9), isAnonymous:true}; setUser(u); W.__anonym=(W.__anonym||0)+1; return Promise.resolve({user:u}); },
    signInWithEmailAndPassword(m,p){ if(m===LEHRER && p==="geheim123"){ const u={uid:"lehrer_uid", isAnonymous:false, email:m}; setUser(u); return Promise.resolve({user:u}); }
      return Promise.reject({code:"auth/invalid-credential"}); },
    sendPasswordResetEmail(){ return Promise.resolve(); } };
  const lehrer=()=>!!(user && !user.isAnonymous && user.email===LEHRER);
  const nein=()=>Promise.reject({code:"permission-denied"});
  // ---- Regeln (vereinfacht wie firestore.rules) ----
  function darf(op, col, id, alt, neu){
    if(lehrer()) return true;
    if(col==="ergebnisse"){ if(op==="get") return true; if(op==="delete") return false;
      if(!alt) return !("note" in neu) && !["tankgeschenk","sterngeschenk"].includes(neu.app) && (!("uid" in neu) || (user && neu.uid===user.uid));
      return !!user && alt.uid===user.uid && neu.uid===user.uid && neu.name===alt.name && neu.note===alt.note; }
    if(col==="einstellungen"){ if(op==="get") return true; if(op==="delete" || !/^tier_/.test(id) || !user) return false;
      const g=!!lade()["geheim/"+id];
      if(!alt) return Object.keys(neu).every(k=>["key","name","hatTier","fehl","seit"].includes(k)) && neu.hatTier===true && g;
      const ge=Object.keys(Object.assign({},alt,neu)).filter(k=>JSON.stringify(alt[k])!==JSON.stringify(neu[k]));
      return neu.name===alt.name && ge.every(k=>["hatTier","fehl","fehlAm","seit","hilfe","hilfeAm","hilfeUid"].includes(k)) && (!ge.includes("hatTier") || (neu.hatTier===true && g)); }
    if(col==="geheim"){ if(op!=="set" || alt || !user) return false; const e=lade()["einstellungen/"+id]; return !e || (!e.hatTier && !e.tier); }
    if(col==="beweis"){ if(op!=="set" || !user) return false; const g=lade()["geheim/"+neu.t]; return !!g && neu.uid===user.uid && id===neu.t+"__"+user.uid && neu.tier===g.tier; }
    return false;
  }
  function anwenden(alt, d, merge){ const r=merge&&alt?clone(alt):{}; Object.keys(d).forEach(k=>{ const v=d[k];
      if(v && v.__del) delete r[k]; else if(v && v.__inc!==undefined) r[k]=((alt&&alt[k])||0)+v.__inc; else r[k]=clone(v); }); return r; }
  function schreibe(col,id,d,art){   // art: set | merge | update | delete
    const db=lade(), p=col+"/"+id, alt=db[p]||null;
    if(art==="update" && !alt) return Promise.reject({code:"not-found"});
    const neu = art==="delete" ? null : anwenden(alt, d, art!=="set");
    if(!darf(art==="delete"?"delete":"set", col, id, alt, neu)) return nein();
    if(neu===null) delete db[p]; else db[p]=neu; speichere(db); W.__WRITES=(W.__WRITES||[]).concat([p]); return Promise.resolve();
  }
  class DocumentReference{ constructor(col,id){ this.col=col; this.id=id; this.path=col+"/"+id; }
    set(d,o){ return schreibe(this.col,this.id,d,(o&&o.merge)?"merge":"set"); }
    update(d){ return schreibe(this.col,this.id,d,"update"); }
    delete(){ return schreibe(this.col,this.id,null,"delete"); }
    get(){ const x=lade()[this.path]; if(this.col==="geheim"&&!lehrer() || this.col==="beweis"&&!lehrer()) return nein();
      if(!x && this.col==="einstellungen") return nein();
      return Promise.resolve({id:this.id, exists:!!x, ref:this, data:()=>x?clone(x):undefined}); }
    onSnapshot(cb,err){ const f=()=>this.get().then(cb, e=>err&&err(e)); f(); W.addEventListener("__dbneu", f); return ()=>W.removeEventListener("__dbneu", f); } }
  const pruef=(x,[k,op,v])=>op===">"?(typeof x[k]==="number" && x[k]>v):x[k]===v;
  function query(col, conds, lim){
    const bereich=conds.some(c=>c[1]===">");
    const holen=()=>{ if((col==="geheim"||col==="beweis") && !lehrer()) return null;
      const db=lade(); let l=Object.keys(db).filter(p=>p.split("/")[0]===col).map(p=>({id:p.split("/").slice(1).join("/"), d:db[p]}))
        .filter(x=>conds.every(c=>pruef(x.d,c))); if(lim) l=l.slice(0,lim);
      const docs=l.map(x=>({id:x.id, exists:true, ref:new DocumentReference(col,x.id), data:()=>clone(x.d)}));
      return {docs, size:docs.length, empty:!docs.length, forEach:f=>docs.forEach(f)}; };
    const indexFehlt=()=>bereich && W.__ohneIndex;
    const zaehle=n=>{ W.__READS=(W.__READS||0)+Math.max(1,n); };
    return { where:(k,op,v)=>query(col, conds.concat([[k,op,v]]), lim), limit:n=>query(col,conds,n), orderBy:()=>query(col,conds,lim),
      get:()=>{ if(indexFehlt()) return Promise.reject({code:"failed-precondition"}); const r=holen(); if(r) zaehle(r.size); return r?Promise.resolve(r):nein(); },
      onSnapshot:(cb,err)=>{ if(indexFehlt()){ setTimeout(()=>err&&err({code:"failed-precondition"}),10); return ()=>{}; }
        let vorher={}; const f=()=>{ const r=holen(); if(!r){ if(err) err({code:"permission-denied"}); return; }
          const jetzt={}; r.docs.forEach(d=>jetzt[d.id]=JSON.stringify(d.data())); const ch=[];
          r.docs.forEach(d=>{ if(!(d.id in vorher)) ch.push({type:"added",doc:d}); else if(vorher[d.id]!==jetzt[d.id]) ch.push({type:"modified",doc:d}); });
          Object.keys(vorher).forEach(id=>{ if(!(id in jetzt)) ch.push({type:"removed",doc:{id,data:()=>({})}}); });
          zaehle(ch.length); vorher=jetzt; r.docChanges=()=>ch; cb(r); };
        setTimeout(f,30); W.addEventListener("__dbneu", f); return ()=>W.removeEventListener("__dbneu", f); },
      doc:id=>new DocumentReference(col, id===undefined?Math.random().toString(36).slice(2):id), add:d=>{ const r=new DocumentReference(col,Math.random().toString(36).slice(2)); return r.set(d).then(()=>r); } };
  }
  class CollectionReference{}
  class WriteBatch{ constructor(){ this.ops=[]; } set(r,d,o){ this.ops.push(()=>r.set(d,o)); return this; } update(r,d){ this.ops.push(()=>r.update(d)); return this; }
    delete(r){ this.ops.push(()=>r.delete()); return this; } async commit(){ for(const o of this.ops) await o(); } }
  const fs={ collection:c=>query(c,[],0), batch:()=>new WriteBatch(), enablePersistence:()=>Promise.resolve() };
  const firestore=()=>fs; firestore.Timestamp={fromMillis:ms=>ms}; firestore.FieldValue={ delete:()=>DEL, increment:inc, serverTimestamp:()=>Date.now()+(W.__uhr||0), arrayUnion:(...a)=>a };
  firestore.DocumentReference=DocumentReference; firestore.CollectionReference=CollectionReference; firestore.WriteBatch=WriteBatch;
  const auth=()=>authObj;
  W.firebase={ initializeApp:()=>({}), firestore, auth, apps:[] };
  W.__stubLehrer=LEHRER; W.__DEMO=true;
})();
// Hinweis oben auf der Seite: ausgedachte Klasse, nichts wird gespeichert
document.addEventListener("DOMContentLoaded",()=>{ try{ const b=document.createElement("div"); b.className="bleibDunkel";
  b.style.cssText="position:fixed;left:0;right:0;top:0;z-index:4000;box-shadow:0 2px 8px rgba(0,0,0,.3);background:#7c3aed;color:#fff;font:700 15px/1.4 'Segoe UI',system-ui,Arial,sans-serif;padding:10px 14px;text-align:center";
  b.innerHTML="👀 Demo der Klassenübersicht von MatheEule – eine <u>ausgedachte</u> Klasse mit 18 Kindern. Sie können alles ausprobieren; nichts wird gespeichert.";
  document.body.appendChild(b); document.body.style.paddingTop=(b.offsetHeight+6)+"px"; }catch(e){} });
