// ===== Diagnose: Warum war die Antwort falsch? (15.12.2026, Testversion) =====
// Wunsch der Lehrkraft: Nicht nur „falsch" zählen, sondern bei jeder Aufgabe herausfinden, WO es hakt –
// verschrieben/verrechnet, Einmaleins, Stellenwert (Nullen), Zehnerübergang, Zerlegen, Rechenart verwechselt …
// So geht es:
//   1. Aus der falschen Antwort selbst eine erste Vermutung (z. B. 40·4=16 → eine Null fehlt; 7·8=15 → plus gerechnet).
//   2. Höchstens 3–4 kurze Prüfaufgaben „von verschiedenen Seiten": dieselbe Aufgabe noch einmal (Flüchtigkeit?),
//      die kleine Kernaufgabe (Einmaleins?), dieselbe Art mit anderen Zahlen (Stellenwert?), die Teilschritte (Zerlegen?).
//      Ist die Aufgabe beim zweiten Hinsehen richtig, hört die Prüfung sofort auf.
//   3. Urteil: ein Kürzel (für die Lehrkraft und die Auswertung) und ein freundlicher Satz für das Kind.
// Die Prüfaufgaben zählen NICHT zur Runde (keine Punkte, kein Fehler) – gewertet ist nur die erste Antwort.
// Rein rechnerisch, ohne Netz, ohne KI. Benutzt von groessen.js (und später den anderen Trainern).
(function(){
  if(window.Diagnose) return;
  const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
  const OPS={"·":"mal","×":"mal","x":"mal","*":"mal",":":"durch","÷":"durch","+":"plus","−":"minus","-":"minus","–":"minus"};
  const ZEICHEN={mal:"·",durch:":",plus:"+",minus:"−"};
  const rechne=(a,op,b)=>op==="mal"?a*b:op==="durch"?a/b:op==="plus"?a+b:a-b;

  // „23 · 4", "840 : 4", „<b>36 + 7</b>" → {a,op,b,w}; sonst null (Kettenaufgaben, Klammern, Lücken … werden nicht untersucht)
  function ausdruck(text){
    const t=String(text||"").replace(/<[^>]*>/g," ").replace(/&nbsp;| | /g," ").replace(/=\s*\?*\s*$/,"").trim();
    const m=t.match(/^(\d{1,4})\s*([·×x*:÷+\-−–])\s*(\d{1,4})$/); if(!m) return null;
    const a=+m[1], op=OPS[m[2]], b=+m[3]; if(op==="durch" && (!b || a%b)) return null;
    const w=rechne(a,op,b); if(w<0) return null;
    return {a, op, b, w};
  }
  const txt=(a,op,b)=>`${a} ${ZEICHEN[op]} ${b}`;
  const schritt=(rolle,a,op,b)=>({rolle, a, op, b, soll:rechne(a,op,b), text:txt(a,op,b)});
  const nullen=n=>{ let k=0; while(n && n%10===0){ n/=10; k++; } return [n,k]; };     // 4000 → [4,3]
  const dreh=n=>+String(n).split("").reverse().join("");
  const minusFehler=(a,b)=>{ const A=String(a), B=String(b).padStart(A.length,"0"); if(B.length>A.length) return null;
    let s=""; for(let i=0;i<A.length;i++) s+=Math.abs(+A[i]-+B[i]); return +s; };      // 52−7 → 55: kleinere von größerer Ziffer

  // ---------- 1. Vermutung aus der falschen Antwort ----------
  function vermutung(x, A){
    const {a,op,b,w}=A; if(x==null || isNaN(x)) return "";
    if(op==="mal" && x===a+b) return "rechenart";
    if(op==="plus" && (x===a*b || x===a-b)) return "rechenart";
    if(op==="minus" && x===a+b) return "rechenart";
    if(op==="durch" && (x===a-b || x===a*b)) return "rechenart";
    if(w>=10 && x!==w && (x*10===w || x===w*10 || x*100===w || x===w*100)) return "nullen";
    if(op==="minus"){ const mf=minusFehler(a,b); if(mf!==null && mf===x && mf!==w) return "minusfehler"; }
    if(w>=12 && x===dreh(w) && x!==w) return "dreher";
    if(op==="mal" && (x===w+a || x===w-a || x===w+b || x===w-b)) return "nachbar";
    if((op==="plus"||op==="minus") && Math.abs(x-w)===10) return "uebertrag";
    if(Math.abs(x-w)===1) return "verzaehlt";
    return "";
  }

  // ---------- 2. Prüfaufgaben ----------
  function plan(A, x){
    const {a,op,b,w}=A, S=[schritt("nochmal",a,op,b)];
    if(op==="mal"){
      const [a0,ka]=nullen(a), [b0,kb]=nullen(b), k=ka+kb;
      if(k>0 && a0<=10 && b0<=10){                                  // 40·4, 30·60, 7·100
        if(a0>1 && b0>1) S.push(schritt("kern",a0,"mal",b0));
        // dieselbe Art, andere Zahlen: Zehnerzahl mal Einer (mit gleich vielen Nullen)
        let c,d; do{ c=rnd(2,9); d=rnd(2,9); }while(c===a0 && d===b0);
        const p=Math.pow(10,k); S.push(Math.random()<0.5 ? schritt("art",c*p,"mal",d) : schritt("art",c,"mal",d*p));
      }else if(a<=10 && b<=10){                                     // Einmaleins
        if(a!==b) S.push(schritt("tausch",b,"mal",a));
        const [r,s]=a>=b?[a,b]:[b,a];                               // Ankeraufgabe: mal 5, mal 2 oder mal 10 aus derselben Reihe
        const anker = s>5 ? 5 : s>2 ? 2 : 10;
        if(anker!==s) S.push(schritt("anker",r,"mal",anker));
      }else{                                                        // 23·4, 4·37 → Malkreuz-Teile
        const [g,e]=a>10?[a,b]:[b,a];
        if(e<=10 && g<100 && g%10){ const z=g-g%10;
          S.push(schritt("teilZ",z,"mal",e), schritt("teilE",g%10,"mal",e), schritt("summe",z*e,"plus",(g%10)*e)); }
      }
    }else if(op==="durch"){
      const q=w, [a0,ka]=nullen(a), [b0,kb]=nullen(b);
      if(q<=10 && b<=10 && a<=100){                                 // 56:8
        S.push(schritt("umkehr",q,"mal",b));
        const nb=b>2?b-1:b+1; S.push(schritt("art",nb*rnd(2,9),"durch",nb));
      }else if(ka>0){                                               // 240:6, 240:60, 340:10, 3500:100
        const c=Math.pow(10,Math.min(ka,kb)), kA=a/c, kB=b/c;      // gemeinsame Nullen weg: 240:60 → 24:6
        if(kB>1){ const [k0]=nullen(kA); if(k0%kB===0 && k0/kB<=10) S.push(schritt("kern",k0,"durch",kB)); }
        let c2,d2; do{ c2=rnd(2,9); d2=rnd(2,9); }while(c2===b0);
        S.push(b0===1 ? schritt("art",rnd(12,89)*b,"durch",b) : kb>0 ? schritt("art",c2*d2*10,"durch",c2*10) : schritt("art",c2*d2*10,"durch",c2));
      }else if(b<=10 && q>10 && q<100){                             // 84:4 halbschriftlich
        const z=q-q%10; S.push(schritt("teilZ",z*b,"durch",b));
        if(q%10) S.push(schritt("teilE",(q%10)*b,"durch",b), schritt("summe",z,"plus",q%10));
      }
    }else if(op==="plus" || op==="minus"){
      const plus=op==="plus";
      if(a<=20 && b<=20 && w<=20){                                  // im Zwanzigerraum
        const ueber = plus ? (a%10)+(b%10)>=10 : (a%10)<(b%10);
        if(plus && a!==b) S.push(schritt("tausch",b,"plus",a));
        if(!plus) S.push(schritt("umkehr",w,"plus",b));
        if(ueber){ if(plus){ const g=Math.max(a,b), kl=Math.min(a,b); S.push(schritt("zehn",g,"plus",10-g%10)); }
                   else { S.push(schritt("zehn",a,"minus",a%10)); } }
      }else{                                                        // zwei-/dreistellig: Zehner und Einer getrennt
        const eA=a%10, eB=b%10, zB=b-eB;
        if(plus){
          if(zB) S.push(schritt("teilZ",a,"plus",zB));
          if(eB) S.push(schritt("teilE",a+zB,"plus",eB));
          if(!zB && eB) S.push(schritt("einer",eA,"plus",eB));
          if(!zB && eB && eA+eB>=10) S.push(schritt("zehn",a,"plus",10-eA));
        }else{
          if(zB) S.push(schritt("teilZ",a,"minus",zB));
          if(eB) S.push(schritt("teilE",a-zB,"minus",eB));
          if(!zB && eB) S.push(schritt("einer",10+eA,"minus",eB));
          if(!zB && eB && eA<eB && eA) S.push(schritt("zehn",a,"minus",eA));
        }
      }
    }
    // höchstens 4 Aufgaben (nochmal + 3), doppelte weg
    const seen={}; const l=S.filter(s=>{ const k=s.text; if(seen[k]) return false; seen[k]=1; return s.soll>=0 && Number.isInteger(s.soll); }).slice(0,4);
    return {A, x, hyp:vermutung(x,A), schritte:l, erg:[], i:0};
  }
  // nächste Prüfaufgabe (oder null = fertig). Beim zweiten Hinsehen richtig → sofort fertig.
  function naechste(P){ if(P.erg.length && P.schritte[0].rolle==="nochmal" && P.erg[0]===true) return null; return P.schritte[P.erg.length]||null; }
  function antwort(P, ok, x){ P.erg.push(!!ok); (P.antw=P.antw||[]).push(x); }

  // ---------- 3. Urteil ----------
  // Kürzel → Text für die Lehrkraft (kurz, für Übersicht und Kompetenzprofil)
  const LEHRER={
    fluechtig:"Flüchtigkeitsfehler – beim zweiten Hinsehen richtig",
    rechenart:"Rechenart verwechselt",
    nullen:"Stellenwert: Nullen bei Zehner-/Hunderterzahlen",
    einmaleins:"Einmaleins-Aufgabe nicht sicher",
    einmaleinsReihe:"Einmaleins-Reihe nicht sicher (auch Ableiten klappt nicht)",
    stellen:"Stellenwert: Mal/Geteilt mit Zehnerzahlen unsicher",
    umkehr:"Geteilt: Umkehraufgabe (Malaufgabe) wird nicht genutzt",
    zerlegen:"Teilschritte richtig – Zusammensetzen/Zerlegen unsicher",
    addieren:"Teilergebnisse richtig addieren unsicher",
    uebergang:"Zehnerübergang unsicher",
    einspluseins:"Plus/Minus im Zwanzigerraum unsicher",
    zehner:"Zehner dazu/weg unsicher (Stellenwert)",
    minusfehler:"Minus: kleinere von größerer Ziffer abgezogen",
    dreher:"Zahlendreher beim Schreiben",
    verzaehlt:"Um 1 verzählt",
    unsicher:"Unsicher – alle Prüfaufgaben richtig, Ursache unklar",
    sachRechenart:"Sachaufgabe: Rechenart aus dem Text nicht erkannt",
    sachAngabe:"Sachaufgabe: überflüssige Zahl benutzt (Frage nicht genau gelesen)",
    sachRechnen:"Sachaufgabe verstanden – Fehler beim Ausrechnen"
  };
  function urteil(P){
    const {A, hyp}=P, R={}; P.schritte.forEach((s,i)=>{ if(i<P.erg.length) R[s.rolle]=P.erg[i]; });
    const w=(r)=>R[r]===false, ok=(r)=>R[r]===true;
    let c="unsicher";
    const gleich = P.antw && P.antw[0]===P.x;                      // zweimal genau dieselbe falsche Antwort = fester Denkfehler, kein Zufall
    if(ok("nochmal")) c = hyp==="rechenart" ? "rechenart" : hyp==="dreher" ? "dreher" : "fluechtig";
    else if(gleich && (hyp==="rechenart" || hyp==="minusfehler")) c=hyp;
    else if(A.op==="mal"){
      if(w("kern")) c="einmaleins";
      else if(w("tausch") && w("anker")) c="einmaleinsReihe";
      else if(w("tausch") || "tausch" in R || "anker" in R) c="einmaleins";
      else if(w("teilE")) c="einmaleins";
      else if(w("teilZ")) c="stellen";
      else if(w("summe")) c="addieren";
      else if("teilZ" in R) c="zerlegen";
      else if(w("art") || hyp==="nullen") c="stellen";
      else if(hyp) c=hyp==="nachbar"?"einmaleins":hyp;
    }else if(A.op==="durch"){
      if(w("umkehr")) c="einmaleins";
      else if("umkehr" in R) c="umkehr";
      else if(w("kern")) c="einmaleins";
      else if(w("teilE")||w("teilZ")) c = w("teilZ") ? "stellen" : "einmaleins";
      else if(w("summe")) c="addieren";
      else if("teilZ" in R) c="zerlegen";
      else if(w("art") || hyp==="nullen") c="stellen";
      else if(hyp) c=hyp;
    }else{
      if(hyp==="minusfehler") c="minusfehler";
      else if(w("einer")||w("tausch")||w("umkehr")) c="einspluseins";
      else if(w("zehn")||w("art")) c="uebergang";
      else if(w("teilZ")) c="zehner";
      else if(w("teilE")) c="uebergang";
      else if("teilZ" in R) c = hyp==="uebertrag" ? "uebergang" : "zerlegen";
      else if("einer" in R || "zehn" in R || "teilE" in R) c="uebergang";
      else if(hyp==="uebertrag") c="uebergang";
      else if(hyp) c=hyp;
      else if(A.w<=20) c="einspluseins";
    }
    if(!LEHRER[c]) c="unsicher";
    return {code:c, lehrer:LEHRER[c], kind:kindText(c,P), ergebnisse:P.erg.map(x=>x?"1":"0").join("")};
  }
  function kindText(c,P){
    const A=P.A, s=r=>P.schritte.find(x=>x.rolle===r);
    const k=s("kern")||s("anker")||s("teilE")||s("umkehr");
    switch(c){
      case "fluechtig": return "Beim zweiten Hinsehen hast du es richtig! 👀 Rechne in Ruhe und schau genau hin, bevor du tippst.";
      case "rechenart": return `Achtung, Rechenzeichen! Hier steht <b>${ZEICHEN[A.op]}</b> – schau immer zuerst auf das Zeichen. 👀`;
      case "dreher": return "Du hast richtig gerechnet, aber die Ziffern vertauscht. Schreib die Zahl langsam: erst Zehner, dann Einer.";
      case "einmaleins": return k ? `Die kleine Malaufgabe <b>${k.text}</b> sitzt noch nicht ganz. Übe diese Einmaleins-Reihe noch ein bisschen. 💪` : "Diese Einmaleins-Aufgabe sitzt noch nicht ganz. Üb sie noch ein bisschen. 💪";
      case "einmaleinsReihe": return `Die ${Math.max(A.a,A.b)>10?Math.min(A.a,A.b):Math.max(A.a,A.b)}er-Reihe ist noch wackelig. Tipp: Von <b>mal 5</b> oder <b>mal 10</b> aus kannst du schnell weiterrechnen.`;
      case "stellen": case "nullen": return "Die kleine Aufgabe kannst du! 👍 Schwierig sind noch die <b>Nullen</b>: Rechne erst ohne Nullen, dann schreib die Nullen hinten dran.";
      case "umkehr": return `Tipp für Geteilt-Aufgaben: Denk an die Malaufgabe! ${A.a} : ${A.b} – <b>wie oft passt ${A.b} in ${A.a}?</b> ? · ${A.b} = ${A.a}`;
      case "zerlegen": return "Die einzelnen Schritte kannst du alle! 👍 Zerlege die Aufgabe genauso in kleine Schritte und rechne sie dann zusammen.";
      case "addieren": return "Die Teilaufgaben stimmen – nur beim Zusammenrechnen ist etwas schiefgegangen. Rechne die Summe in Ruhe.";
      case "uebergang": return "Schwierig ist noch der <b>Zehnerübergang</b>. Tipp: Erst bis zum nächsten Zehner rechnen, dann den Rest.";
      case "einspluseins": return "Diese kleine Plus/Minus-Aufgabe sitzt noch nicht. Hilft es, mit den Fingern oder am Zwanzigerfeld zu rechnen?";
      case "zehner": return "Schwierig sind noch die <b>Zehner</b>. Rechne erst die Zehner dazu oder weg, dann die Einer.";
      case "minusfehler": return "Achtung: Bei Minus darfst du die Ziffern nicht einfach tauschen! Wenn oben zu wenig Einer sind, hol dir einen Zehner.";
      case "verzaehlt": return "Ganz knapp – nur um 1 daneben! Zähl beim nächsten Mal noch einmal nach.";
      default: return "Die Prüfaufgaben hast du richtig! 👍 Rechne die Aufgabe noch einmal in Ruhe.";
    }
  }
  // Rechenwege (halbschriftlich): Der Weg ist schon in Schritte zerlegt – der erste falsche Schritt zeigt die Ursache, ohne Zusatzfragen.
  function ausSchritt(name, A, uebergang){
    const n=String(name||""), mal=A.op==="mal"||A.op==="durch";
    let c="unsicher";
    if(/^Zerlegen/.test(n)) c="zerlegen";
    else if(/Bis zur 10|Zurück zur 10|Über den Zehner/.test(n)) c="uebergang";
    else if(/Rest dazu|Rest weg/.test(n)) c="einspluseins";
    else if(/Mal die Einer|Kleine Aufgabe|Mal den Rest/.test(n)) c="einmaleins";
    else if(/Zehner|Hunderter|Null|Mal mit/.test(n)) c = mal ? "stellen" : "zehner";
    else if(/Einer/.test(n)) c = uebergang ? "uebergang" : "einspluseins";
    else if(/Teilsummen|Zusammen/.test(n)) c="addieren";
    return {code:c, lehrer:LEHRER[c], kind:kindText(c,{A, schritte:[]})};
  }
  // ---------- 4. Diagnose mitten im Spiel (23.12.2026: Wolkenkratzer, Expedition) ----------
  // o = {feld: Element der Frage, text: Aufgabe, w: richtige Lösung, x: falsche Antwort des Kindes, erkl, max: Hilfsfragen, fertig(eintrag)}
  // Liefert false, wenn die Aufgabe keine einfache Rechnung ist – dann geht das Spiel weiter wie bisher.
  // Die Lösung bleibt verdeckt, bis die Hilfsfragen fertig sind; gewertet ist nur die erste Antwort.
  function imSpiel(o){
    const A=ausdruck(o.text); if(!A || A.w!==+o.w || o.x==null || isNaN(o.x)) return false;
    const P=plan(A, +o.x); P.schritte=P.schritte.slice(0, o.max||3); if(!P.schritte.length) return false;
    const F=o.feld, kopf=t=>`<div style="font-size:16px;font-weight:800;color:#b45309;margin-bottom:6px;line-height:1.35">${t}</div>`;
    const weiter=()=>{ const s=naechste(P); if(!s){ ende(); return; }
      F.innerHTML=kopf(s.rolle==="nochmal" ? "🔍 Noch nicht richtig. Schau noch einmal ganz genau hin:" : `🔍 Kleine Hilfsfrage ${P.erg.length} – kostet kein Herz:`)+
        `<div style="font-size:34px;font-weight:900;margin:4px 0 10px">${s.text}</div><div class="antwortzeile"><input type="text" class="diaEin" inputmode="numeric" autocomplete="off" maxlength="5" placeholder="?" aria-label="Antwort" style="width:130px;font-size:28px;text-align:center"><button type="button" class="diaOk">OK</button></div><div class="diaR" role="status" style="min-height:26px;font-size:17px;font-weight:800;margin-top:8px"></div>`;
      const ein=F.querySelector(".diaEin"), ok=F.querySelector(".diaOk"), R=F.querySelector(".diaR");
      const pruef=()=>{ const t=ein.value.replace(/\D/g,""); if(!t || ein.disabled) return; ein.disabled=ok.disabled=true;
        const gut=+t===s.soll; antwort(P, gut, +t); const nochmal=s.rolle==="nochmal";
        R.style.color=gut?"#15803d":"#c2410c"; R.textContent = gut ? "✓ Richtig!" : nochmal ? "Das klären wir mit kleinen Fragen." : `Hier ist ${s.soll} richtig.`;
        setTimeout(weiter, gut?750:1600); };
      ok.addEventListener("click", pruef); ein.addEventListener("keydown", e=>{ if(e.key==="Enter") pruef(); });
      try{ ein.focus({preventScroll:true}); }catch(e){} };
    const ende=()=>{ const u=urteil(P), ist=`${txt(A.a,A.op,A.b)} = <b style="color:#15803d">${A.w}</b>`;
      F.innerHTML=`<div style="font-size:28px;font-weight:900;margin-bottom:8px">${ist}</div><div style="font-size:17px;font-weight:700;line-height:1.45;padding:10px 12px;border-radius:12px;background:rgba(245,158,11,.14);text-align:left">🔍 ${u.kind}</div>`+
        (u.code!=="fluechtig" && o.erkl ? `<div style="font-size:15px;font-weight:600;line-height:1.45;margin-top:8px;text-align:left">${o.erkl}</div>` : "")+`<button type="button" id="hilfeWeiter" style="margin-top:12px">Weiter ▶</button>`;
      const b=F.querySelector("#hilfeWeiter"); b.addEventListener("click", ()=>{ b.disabled=true; o.fertig({a:txt(A.a,A.op,A.b), x:P.x, c:u.code, e:u.ergebnisse}); }, {once:true});
      setTimeout(()=>{ try{ b.focus({preventScroll:true}); }catch(e){} }, 350); };
    weiter(); return true;
  }
  window.Diagnose={ imSpiel, ausdruck, plan, naechste, antwort, urteil, vermutung, ausSchritt, LEHRER };
})();
