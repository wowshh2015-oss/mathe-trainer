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
    const ALT=[["plus",[20,100,1000],"+"],["minus",[20,100,1000],"−"],["einmaleins",[100],"×"],["einsdurcheins",[100],"÷"]];
    // 08.12.2026: echte Aufgabenarten je Stufe (aus groessen.js), damit Fehlerarten und Förderblatt in der Demo etwas zeigen
    const TYPEN={"zahlen":{"1":["z_stelle2","z_ze"],"2":["z_strahl","z_vorNach","z_zehnerNachbar"],"3":["s_pfeil","s_schritt","s_schritte","s_wo"],"4":["z_groesste","z_vergleich"],"5":["z_doppelt","z_gerade","z_haelfte"],"6":["z_hze","z_stelle3","z_strahl1000","z_vorNach1000"],"7":["t_pfeil","t_schritt","t_wo"],"8":["z_rundeH","z_rundeZ"],"9":["z_rest"],"10":["m_stelle","m_stellenwert","m_zerlegt"],"11":["m_nachbarT","m_strahl","m_vorNach"],"12":["m_runde","m_vergleich"],"13":["m_mal","m_minus","m_plus","m_teil"],"14":["ug_gemischt","ug_malGeteilt","ug_plusMinus"],"15":["gl_mal","gl_plus","gl_tausch"],"16":["pv_klammer","pv_rechnen","pv_zuerst"],"17":["ht_ausschnitt","ht_finden"],"18":["ht_ausschnitt","ht_wandern"],"19":["gr_hilf"],"20":["gr_hilf","gr_veraendern"],"21":["er_ergaenzen"],"22":["z_roem"]},"geo":{"1":["f_form","f_form2"],"2":["f_ecken","f_form2"],"3":["f_alltag","f_koerper"],"4":["f_eck","f_rund"],"5":["f_sym"],"6":["f_flaeche","f_umfang"],"7":["f_sortEcken","f_sortFlaeche","f_sortRollen"],"8":["f_bauplan","f_bauplanWahl","f_gebaeude"],"9":["f_netz"],"10":["f_lage","f_lageWo"],"11":["f_spiegeln"],"12":["f_spiegelWahl"],"13":["f_ansicht"],"14":["f_planFeld","f_planWas"],"15":["f_koerpernetz","f_netzWahl"],"16":["f_linie"],"17":["f_rechterWinkel","f_senkPar"],"18":["f_kreis"]},"geld":{"1":["g_cent"],"2":["g_euro"],"3":["g_ausCent","g_inCent","g_kommaLesen","g_kommaWahl"],"4":["g_legen"],"5":["g_einkauf","g_legen","g_rueckgeld"],"6":["g_ctKomma","g_ecKomma","g_kommaCt","g_vergleich","g_vollEuro"],"7":["g_kMinus","g_kPlus","g_reicht"],"8":["g_dreisatz","g_mal","g_teil","g_wieviele"],"9":["gs_minus","gs_plus","gs_plus3"],"10":["g_gross","g_grossLegen"],"11":["g_detektiv"],"12":["g_wegeAnzahl","g_wegeOhne","g_wegeWenig"],"13":["g_sparFehlt","g_sparVergleich"],"14":["g_preisvgl"]},"kalender":{"1":["k_monat","k_monatNr","k_tag"],"2":["k_tageMonat","k_wissen","k_wochen"],"3":["k_bruch","k_hMin","k_minAus"],"4":["k_sek","k_tageStd","k_wissen"],"5":["k_datum"],"6":["k_bruchH","k_hMinIn","k_minAus2","k_minSekIn","k_sekAus","k_vollMin"],"7":["zs_in","zs_inH","zs_voll","zs_vor"],"8":["zs_dauer","zs_dauerH","zs_voll"],"9":["zs_beginn","zs_fahrplan","zs_los","zs_takt","zs_training","zs_woche"],"10":["u_beide","u_digitalWort","u_nachm","u_uhrPaar","u_wortUhr"],"11":["k_plausibel","k_plausibelUhr"],"12":["k_abfahrten","k_ankommen","k_naechsterBus","zs_fahrplan"],"13":["k_zeitleiste"]},"schrift":{"1":["sp_ohne"],"2":["sp_gross","sp_mit"],"3":["sp_drei"],"4":["sm_ohne"],"5":["sm_mit"],"6":["sm_mit","sm_null"],"7":["sx_drei","sx_zwei"],"8":["sd_ohne"],"9":["sd_gross","sd_mit"],"10":["sd_rest"],"11":["sm_detektiv","sp_detektiv","sx_detektiv"],"12":["ue_runden","ue_stimmt"],"13":["ks_wahl"],"14":["se_ohne"],"15":["se_mit","se_null"],"16":["sx_lang2"],"17":["sx_lang3"],"18":["sd_zehner","sd_zwei"]},"maldurch":{"1":["md_mal10"],"2":["md_mal10","md_malZ"],"3":["md_durch10"],"4":["md_durch10","md_durchZ"],"5":["md_kette"],"6":["md_vielfach"],"7":["md_teiler"],"8":["md_teilbar"],"9":["md_halbD"],"10":["md_halbRest"],"11":["md_malkreuz"],"12":["md_schaetzen"],"13":["kl_rechnen","kl_setzen"],"14":["md_prim","md_primWahl"],"15":["md_quersumme"]},"strahl":{"1":["z_strahl"],"9":["sh_dreiA","sh_lesenA"],"10":["sh_dreiB","sh_lesenB"],"11":["sh_setze","sh_wo"],"12":["sh_nachbar"],"13":["sh_ungefaehr"],"14":["sh_zehnVor","sh_zehnZurueck"],"15":["sh_erg100","sh_erg100Z"],"2":["s_schritte"],"3":["s_schritt","s_schritte"],"4":["s_pfeil","s_wo"],"16":["s_pfeil","s_schritt","sh_dreiA","sh_dreiB","sh_erg100","sh_erg100Z","sh_lesenA","sh_lesenB","sh_nachbar","sh_setze","sh_ungefaehr","sh_wo","sh_zehnVor","sh_zehnZurueck"],"5":["z_strahl1000"],"6":["t_pfeil","t_schritt","t_wo"],"8":["s_setze","t_setze"],"7":["m_strahl"]},"stellen":{"1":["st_legen2","st_wortLegen2"],"2":["st_lesen2","st_zerlegt2"],"3":["st_dreherBild","st_dreherWort"],"4":["st_buendelLegen2","st_buendelLesen2"],"5":["st_plus2"],"6":["st_legen3","st_null3"],"7":["st_buendelLegen3","st_buendelLesen3","st_lesen3"],"8":["st_plus3"]},"sach2":{"1":["q_anfangMal","q_anfangMinus","q_anfangPlus"],"2":["q_bus","q_plusMinus"],"3":["q_malPlus","q_malRueck"],"4":["q_summeTeil","q_teilMinus"],"5":["q_anfangMal","q_anfangMinus","q_anfangPlus","q_bus","q_malPlus","q_malRueck","q_plusMinus","q_summeTeil","q_teilMinus"],"6":["q_fehlt"],"7":["q_ueberfl","q_ueberflRechnen"],"8":["q_frage"]},"paeckchen":{"1":["pk_naechste20","pk_weiter20"],"2":["pk_naechste100","pk_warumPlus","pk_weiter100"],"3":["pk_stoerPlus","pk_warumPlus"],"4":["pk_stoerMinus","pk_warumMinus","pk_weiterMinus"],"5":["pk_fehlerMal","pk_fehlerMinus","pk_fehlerPlus"],"6":["pk_stoerMal","pk_warumMal","pk_weiterMal"],"7":["zm_deck","zm_mitte","zm_unten"],"8":["zm_unten","zm_warum","zm_ziel"],"9":["pk_raetsel","pk_ziffern"],"10":["pk_moeglich","pk_tiere"],"11":["zo_tab","zo_tabRueck"],"12":["zo_tabSprung","zo_tabSumme"],"13":["zo_folge","zo_regel","zo_regelZahl"]},"mix":{},"blitz":{"20":["b_feld20"],"21":["b_immer10"],"22":["b_immer20"],"23":["b_nachbar20"],"24":["b_dh20"],"25":["b_pm20"],"26":["b_schritt20"],"34":[],"27":["b_bloecke100"],"1":["b_schritt100"],"2":["b_erg100","b_ergZehner"],"3":["b_dh100"],"4":["b_pm100"],"5":["b_kern"],"35":[],"6":["b_1x1"],"7":["b_1x1um"],"28":["b_bloecke1000"],"29":["b_tafel1000"],"8":["b_schritt1000"],"9":["b_erg1000","b_ergHunderter"],"30":["b_1000teilen"],"10":["b_dh1000"],"11":["b_pm1000"],"12":["b_zehner"],"13":["b_mal10"],"38":["b_nachbarZH"],"39":["b_buendeln"],"40":["b_pmUebergang"],"41":["b_schrittProfi"],"36":[],"31":["b_zahlwort"],"32":["b_tafelMio"],"14":["b_schrittMio"],"33":["b_stufenMinus"],"15":["b_dhMio"],"16":["b_stufenTeil"],"17":["b_stellen"],"18":["b_ergMio"],"19":["b_pmMio"],"37":[]}};
    const NEU=[["zahlen",22],["geo",18],["geld",14],["kalender",13],["schrift",18],["maldurch",15],["strahl",16],["stellen",8],["sach2",8],["paeckchen",13],["mix",8],["blitz",12]];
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
            const ant=[]; for(let i=0;i<anz;i++){ let a,b,w; if(op==="+"){ a=rnd(2,zr/2); b=rnd(2,zr/2); w=a+b; } else if(op==="−"){ a=rnd(zr/4,zr); b=rnd(1,a-1); w=a-b; } else if(op==="×"){ a=rnd(2,10); b=rnd(2,10); if(a>b) [a,b]=[b,a]; w=a*b; } else { b=rnd(2,10); w=rnd(2,10); a=w*b; }
              const k=`${op==="+"?Math.min(a,b):a}${op}${op==="+"?Math.max(a,b):b}`; ges.push(k); if(zz()>stark){ feh.push(k); ant.push(`${k}|${w}|${w+aus([-10,-1,1,10])}`); } }
            const ri=anz-feh.length; e={app, zr, modus:zz()<0.2?"Test":"Training", stufe:"Mittel", richtig:ri, falsch:feh.length, prozent:ri*10, bestanden:ri>=9?"Ja":"Nein", gestellt:ges, fehler:feh, antworten:ant};
            // 15.12.2026: Diagnosen (erst seit Kurzem) – jedes Kind hat eine typische Ursache
            if(e.modus==="Training" && t<10 && feh.length){
              const mal=op==="×"||op==="÷", typisch=(mal?["einmaleins","stellen","umkehr","fluechtig"]:["uebergang","einspluseins","minusfehler","fluechtig"])[ki%4];
              e.diagnose=ant.map(s=>{ const [k,w]=s.split("|"); let c=zz()<0.65?typisch:aus(mal?["fluechtig","einmaleins","unsicher"]:["fluechtig","uebergang","unsicher"]);
                if(c==="umkehr" && op!=="÷") c="einmaleins"; if(c==="minusfehler" && op!=="−") c="uebergang";
                return {a:k.replace("×"," · ").replace("÷"," : ").replace("+"," + ").replace("−"," − "), x:+w+aus([1,-1,10]), c, e:"01"}; }); } }
          else { const [app,max]=aus(NEU), zr=rnd(1,max), TT=(TYPEN[app]||{})[zr]||[], typ=TT.length?TT[(ki+t)%TT.length]:"a", ri=Math.round(10*Math.min(1,stark+zz()*0.25-0.12)), test=zz()<0.2;
            e={app, zr, modus:test?"Test":"Training", reihe:"s"+zr, stufe:test?"Mittel":"Stufe "+zr, stufeName:"Stufe "+zr, richtig:ri, falsch:10-ri, prozent:ri*10, bestanden:test?(ri>=9?"Ja":"Nein"):"–", dauer:rnd(90,400), gestellt:Array.from({length:10},()=>zr+"|"+typ), fehler:Array.from({length:10-ri},()=>zr+"|"+typ), antworten:[]}; }
          db["ergebnisse/"+id()]=Object.assign({key:KEY, name, datum:datum(d), zeit}, e); } }
    });
    // 24.12.2026: Mathe-Expedition – geschaffte Stationen je Insel [z,m,g,f,d], Gold-Siegel, Kapitän (eigene Rechnung, damit die übrige Demo gleich bleibt)
    [[2,1,0,0,0],[4,2,1,0,0],[10,3,2,0,1],,[6,4,3,2,1],[10,10,10,2,4],[3,0,0,0,0],[10,10,10,10,10,1],[5,3,0,1,0],,[10,4,0,3,0],[2,2,2,2,1],[10,10,10,10,10],[7,0,0,0,0],,[1,0,0,0,0],[10,6,10,4,1],[5,5,3,3,0]].forEach((st,ki)=>{
      const name=NAMEN[ki], reihe=[]; ["z","m","g","f","d"].forEach((k,i)=>{ for(let a=0;a<st[i];a++) reihe.push({insel:k, modus:"Insel"}); }); if(st[5]) reihe.push({modus:"Fahrt", siegel:"gold"});
      reihe.forEach((x,i)=>{ const d=new Date(heute-(26-Math.floor(i*24/reihe.length))*864e5), ri=5+(i+ki)%2;
        db["ergebnisse/"+id()]=Object.assign({key:KEY, app:"expedition", name, datum:datum(d), zeit:`16:${p(i%60)}`, richtig:ri, falsch:6-ri, prozent:Math.round(ri/6*100), bestanden:"Ja", muenzen:4, gestellt:[], fehler:[], _t:+d+i}, x); });
      if(ki!==6) db["ergebnisse/hafen_"+name+"_demo"]={key:KEY, app:"hafen", name, datum:datum(heute), zeit:"16:00", gekauft:["boot"], aktiv:"boot", kapKauf:[], kapitaen:{f:"k"+[1,2,3,4,5,6,7,8,1,2,3,4,5,6,7,8,1,2][ki], an:[["strohhut"],["bandana"],[],["schiffer"],["schal"]][ki%5], farbe:{}, _t:+heute}, _t:+heute}; });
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
  b.style.cssText="position:absolute;left:0;right:0;top:0;z-index:30;box-shadow:0 2px 8px rgba(0,0,0,.3);background:#7c3aed;color:#fff;font:700 15px/1.4 'Segoe UI',system-ui,Arial,sans-serif;padding:10px 14px;text-align:center";
  b.classList.add("noprint");
  b.innerHTML="👀 Demo der Klassenübersicht von MatheEule – eine <u>ausgedachte</u> Klasse mit 18 Kindern. Sie können alles ausprobieren; nichts wird gespeichert.";
  document.body.appendChild(b); document.body.style.paddingTop=(b.offsetHeight+6)+"px"; }catch(e){} });
