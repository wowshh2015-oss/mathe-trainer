// ===== 📄 Förderblatt (08.12.2026, Idee der Lehrkraft) =====
// Aus den Übungen und Tests eines Kindes: Wo „schwimmt" es? (Fehler wiederholen sich, Fehler im Test, mal richtig – mal falsch)
// Daraus ein Arbeitsblatt zum Ausdrucken (oder „Als PDF speichern"): 2–4 Themen, je ein „So geht es" und neue, ähnliche Aufgaben
// – gebaut von denselben Aufgaben-Bauern wie in den Trainern (groessen.js im Nur-Motor-Modus). Dazu eine Lösungsseite für die Lehrkraft.
// Alles wird im Browser der Lehrkraft berechnet – es werden keine Daten verschickt.
window.Foerder=(function(){
  const GR=["geld","laengen","gewichte","zahlen","geo","daten","schrift","kalender","sach2","strahl","stellen","paeckchen","maldurch","mix","zoo","blitz","turm","expedition"];
  const BASIS={einmaleins:"Einmaleins", einsdurcheins:"Geteilt-Aufgaben", plus:"Plus", minus:"Minus", zerlegen:"Zahlen zerlegen"};
  const APPNAME={geld:"Geld", laengen:"Längen", gewichte:"Gewichte", zahlen:"Zahlen", geo:"Formen und Körper", daten:"Daten und Zufall", schrift:"Schriftlich rechnen",
    kalender:"Kalender und Zeit", sach2:"Sachaufgaben", strahl:"Zahlenstrahl", stellen:"Stellenwerte", paeckchen:"Entdecker-Päckchen", maldurch:"Mal und Geteilt", expedition:"Mathe-Expedition",
    mix:"Bunte Mischung", zoo:"Mein Zoo", blitz:"Blitzrechnen", turm:"Wolkenkratzer"};
  const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const zeitKey=e=>{ const [d,m,y]=String(e.datum||"").split("."); return `${y||""}-${m||""}-${d||""} ${e.zeit||""}`; };
  const istTest=e=>/test/i.test(String(e.modus||"")) || e.app==="einstufung";

  // ---------- 1. Wo schwimmt das Kind? ----------
  function themen(rows){
    const m={};
    rows.slice().sort((a,b)=>zeitKey(a).localeCompare(zeitKey(b))).forEach(e=>{
      const app=e.app, basis=!!BASIS[app], gr=GR.includes(app);
      // 08.12.2026: Lernstandstest „Wo stehe ich?“ – der gründlichste Blick, was ein Kind kann. Jede Aufgabenart (x.k) ist ein eigenes Thema, Fehler zählen wie Testfehler doppelt.
      if(app==="standort" && Array.isArray(e.aufgaben)){
        const z={}, f={}; e.aufgaben.forEach(x=>{ if(!x || !x.k) return; const i="standort|"+x.k; z[i]=(z[i]||0)+1; if(!x.ok) f[i]=(f[i]||0)+1; });
        Object.keys(z).forEach(i=>{ const x=m[i]||(m[i]={id:i, app, k:i.slice(9), gestellt:0, falsch:0, test:0, gew:0, folge:[], letzt:"", lern:true});
          const fa=f[i]||0; x.gestellt+=z[i]; x.falsch+=fa;
          if(fa){ x.gew+=fa*2; x.test+=fa; x.letzt=e.datum||""; x.lernTest=e.stufe||"";
            const a=e.aufgaben.find(y=>y && "standort|"+y.k===i && !y.ok); if(a) x.bsp=`${a.f}: „${a.a}“ statt ${a.s}`; }
          x.folge.push(fa?0:1); });
        return; }
      if(!basis && !gr) return;
      const id=k=>{ k=String(k);
        if(basis){ k=k.split("|")[0].replace(/x/g,"×").replace(/:/g,"÷").replace(/(\d)-(\d)/g,"$1−$2"); return /^\d+\s*[×÷+−=]\s*\d+/.test(k) ? app+"|"+k : null; }
        const t=k.split("|")[1]; return t ? app+"|"+t : null; };
      const zaehl=l=>{ const z={}; (l||[]).forEach(k=>{ const i=id(k); if(i) z[i]=(z[i]||0)+1; }); return z; };
      const gest=zaehl(e.gestellt), fal=zaehl(e.fehler), test=istTest(e);
      new Set(Object.keys(gest).concat(Object.keys(fal))).forEach(i=>{
        const x=m[i]||(m[i]={id:i, app, k:i.slice(app.length+1), gestellt:0, falsch:0, test:0, gew:0, folge:[], letzt:""});
        const f=fal[i]||0, g=Math.max(gest[i]||0, f);
        x.gestellt+=g; x.falsch+=f; if(f){ x.gew+=f*(test?2:1); if(test) x.test+=f; x.letzt=e.datum||""; }
        x.folge.push(f ? 0 : 1);          // je Durchgang: war diese Aufgabe(nart) dabei falsch?
      });
      // typische Fehlerart aus den mitgeschriebenen Antworten
      (e.antworten||[]).forEach(a=>{ const t=String(a).split("|"); let i=null;
        if(basis) i=app+"|"+t[0]; else { const typ=Object.keys(fal).map(x=>x.split("|")[1]).find(ty=>ty.slice(2)===t[0]); if(typ) i=app+"|"+typ; }
        if(!i || !m[i]) return; const art=window.Wdh ? Wdh.fehlerart(a) : "sonst"; if(art==="sonst"||art==="leer") return;
        (m[i].arten=m[i].arten||{})[art]=(m[i].arten[art]||0)+1;
        if(!m[i].bsp && t[2] && t[2]!=="zeit") m[i].bsp=`${t[0]}: „${t[2]}" statt ${t[1]}`; });
    });
    return Object.values(m).filter(x=>{
      if(!x.falsch) return false;
      // nach dem letzten Fehler in drei Durchgängen richtig: sitzt wieder
      const letzterF=x.folge.lastIndexOf(0); if(x.folge.length-1-letzterF>=3) return false;
      return x.falsch>=2 || x.test>=1 || x.gestellt>=x.falsch+2;      // ein einzelner Flüchtigkeitsfehler im Üben zählt nicht
    }).map(x=>Object.assign(x, {wert:x.gew + x.falsch/Math.max(1,x.gestellt)})).sort((a,b)=>b.wert-a.wert);
  }
  // Basis-Trainer: einzelne Aufgaben (7×8, 6×7 …) zu einem Thema bündeln; Größen-Trainer: jede Aufgabenart ist ein Thema
  function gruppen(liste){
    const g=[], basisMap={};
    liste.forEach(x=>{ if(BASIS[x.app]){ let b=basisMap[x.app]; if(!b){ b=basisMap[x.app]={app:x.app, basis:true, items:[], wert:0, falsch:0, test:0, arten:{}}; g.push(b); }
        b.items.push(x); b.wert+=x.wert; b.falsch+=x.falsch; b.test+=x.test; Object.entries(x.arten||{}).forEach(([k,v])=>b.arten[k]=(b.arten[k]||0)+v); if(!b.bsp) b.bsp=x.bsp; if(x.letzt>(b.letzt||"")) b.letzt=x.letzt; }
      else g.push(Object.assign({basis:false}, x)); });
    return g.sort((a,b)=>b.wert-a.wert);
  }
  function bedarf(rows){ return gruppen(themen(rows)); }

  // ---------- 2. Aufgaben ----------
  const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
  function basisAufgaben(app, k){
    let m;
    if(app==="einmaleins" && (m=k.match(/^(\d+)×(\d+)$/))){ const a=+m[1], b=+m[2], n=b<10?b+1:b-1;
      return [[`${a} · ${b}`,a*b],[`${b} · ${a}`,a*b],[`${a*b} : ${a}`,b],[`${a} · ${n}`,a*n],[`${b} · ${a<10?a+1:a-1}`,b*(a<10?a+1:a-1)]]; }
    if(app==="einsdurcheins" && (m=k.match(/^(\d+)÷(\d+)$/))){ const a=+m[1], b=+m[2], q=a/b;
      return [[`${a} : ${b}`,q],[`${q} · ${b}`,a],[`${a} : ${q}`,b],[`${a+b} : ${b}`,q+1],[`${a-b>0?a-b:a+2*b} : ${b}`,a-b>0?q-1:q+2]]; }
    if(app==="plus" && (m=k.match(/^(\d+)\+(\d+)$/))){ const a=+m[1], b=+m[2], l=[[`${a} + ${b}`,a+b],[`${b} + ${a}`,a+b],[`${a} + ${b+1}`,a+b+1]];
      if(a+b+10<=100) l.push([`${a+10} + ${b}`,a+b+10]); if(a>1) l.push([`${a-1} + ${b}`,a+b-1]); return l; }
    if(app==="minus" && (m=k.match(/^(\d+)−(\d+)$/))){ const a=+m[1], b=+m[2], l=[[`${a} − ${b}`,a-b],[`${a} − ${a-b}`,b],[`${a+1} − ${b}`,a+1-b]];
      if(a+10<=100) l.push([`${a+10} − ${b}`,a+10-b]); l.push([`${a-b} + ${b}`,a]); return l; }
    if(app==="zerlegen"){
      if((m=k.match(/^(\d+)=(\d+)$/))){ const a=+m[1], b=+m[2]; return [[`${a} = ${b} + ____`,a-b,1],[`${a} = ____ + ${a-b}`,b,1],[`${a} − ${b}`,a-b]]; }
      if((m=k.match(/^(\d+)\+(\d+)=(\d+)$/))){ const x=+m[1], y=+m[2]; return [[`${x} + ${y}`,x+y],[`${y} + ${x}`,x+y]]; }
      if((m=k.match(/^(\d+)−(\d+)=(\d+)$/))){ const x=+m[1], y=+m[2]; return [[`${x} − ${y}`,x-y],[`${x} − ${x-y}`,y]]; }
    }
    return [];
  }
  function basisThema(t){
    const items=t.items.slice(0,3), l=[], seen=new Set();
    const drin=[];      // je Aufgabe höchstens 4 Päckchen-Aufgaben, zusammen höchstens 10 – im Titel nur, was wirklich auf dem Blatt steht
    items.forEach(x=>{ if(l.length>=10) return; let n=0; basisAufgaben(t.app, x.k).forEach(a=>{ const k=a[0].trim(); if(n<4 && l.length<10 && !seen.has(k)){ seen.add(k); l.push(a); n++; } }); if(n) drin.push(x); });
    const auf=l;
    let tipp=""; try{ const m=items[0].k.match(/^(\d+)\s*([+−×÷=])\s*(\d+)$/);
      const art={"+":"plus","−":"minus","×":"mal","÷":"geteilt","=":"zerlegen"}[m&&m[2]];
      const h=art && window.Hilfe && Hilfe.baue ? Hilfe.baue(art, +m[1], +m[3]) : null; if(h) tipp=`<div class="fbHilfe">${h.bild}</div>${h.text}`; }catch(e){}
    return {titel:`${BASIS[t.app]}: ${drin.map(x=>x.k.replace(/×/g," · ").replace(/÷/g," : ").replace(/^(\d+)=(\d+)$/,"$1 = $2 + ?")).join(", ")}`,
      tipp, paeckchen:true,
      aufgaben:auf.map(a=>({html:a[2] ? `<b>${a[0]}</b>` : `<b>${a[0]} =</b> <span class="fbLinie"></span>`, loes:a[0].replace(/\s+/g," ").trim()+" → "+a[1]}))};
  }
  function grThema(t, n){
    const app=t.app==="zoo"||t.app==="turm" ? "mix" : t.app;
    const b=window.ZooKopf && ZooKopf.blatt ? ZooKopf.blatt(app, t.k, n) : null; if(!b) return null;
    return {titel:`${APPNAME[t.app]||t.app}: ${b.name}`, tipp:b.tipp, aufgaben:b.aufgaben};
  }

  // Lernstand-Aufgaben: dieselben Aufgaben-Bauer wie im Test „Wo stehe ich?“ (standort-trainer.html), neue Zahlen
  let LERN=null;
  function lernThema(t, n){
    if(!LERN || !LERN.GEN[t.k]) return null;
    const F=(window.Lernstand && Lernstand.FERTIGKEITEN)||{}, name=(F[t.k]&&F[t.k][1]) || t.k;
    const l=[], seen=new Set(); let v=0;
    while(l.length<n && v++<80){ let a; try{ a=LERN.GEN[t.k](); }catch(e){ break; } if(!a) continue; const key=a.druck+"|"+a.f+"|"+(a.opt?a.opt.map(o=>o.w+o.h).sort().join():""); if( seen.has(key)) continue; seen.add(key); l.push(a); }
    const B="ABCDEFGH";
    return {titel:`${name} (aus „Wo stehe ich?“)`, tipp:"", lern:true,
      aufgaben:l.map(a=>{ const ein=a.einheit?` ${esc(a.einheit)}`:"";
        if(a.typ==="wahl"){ const i=a.opt.findIndex(o=>String(o.w)===String(a.soll)), kurz=s=>String(s).replace(/<[^>]+>/g,"").trim();
          return {html:`${a.f}<div class="fbWahl">${a.opt.map((o,j)=>`<span><b>${B[j]}</b> ${o.h}</span>`).join("")}</div>`,
                  loes:`${a.druck||LERN.nurText(a.f)} → ${B[i]||"?"}${kurz(a.opt[i]&&a.opt[i].h)?" ("+kurz(a.opt[i].h)+")":""}`}; }
        return {html:/class="blank"/.test(a.f) ? a.f : `${a.f} <div class="fbAntw">Antwort: <span class="fbLinie"></span>${ein}</div>`, loes:`${a.druck} → ${a.soll}${a.einheit?" "+a.einheit:""}`}; })};
  }
  async function ladeLern(){
    if(LERN) return;
    try{ const txt=await (await fetch("standort-trainer.html?v=20261208a")).text();
      const s=txt.indexOf("function rnd("), g=txt.indexOf("const GEN={"), e=txt.indexOf("\n};", g);
      if(s<0 || g<0 || e<0) return;
      LERN=new Function(txt.slice(s, e+3)+"\nreturn {GEN, nurText};")(); }catch(err){ console.warn("Lernstand-Aufgaben nicht geladen", err); }
  }

  // ---------- 3. Motor laden (nur beim ersten Förderblatt) ----------
  let laden=null;
  function lade(){
    if(laden) return laden;
    window.GROESSE_NUR=true;
    const datei=src=>new Promise(res=>{ const s=document.createElement("script"); s.src=src; s.onload=res; s.onerror=res; document.head.appendChild(s); });
    laden=(async()=>{
      if(!window.Stellen) await datei("stellen.js?v=20261125b");
      if(!window.Hilfe) await datei("hilfe.js?v=20261208b");
      if(!window.ZooKopf) await datei("groessen.js?v=20261218a");
      try{ Hilfe.kasten("2+2"); }catch(e){}          // legt die Bild-Stile der Hilfe an
      await ladeLern();
    })();
    return laden;
  }

  // ---------- 4. Blatt ----------
  function stil(){
    if(document.getElementById("fbStil")) return;
    const s=document.createElement("style"); s.id="fbStil"; s.textContent=`
    .fbSeite{font-family:"Segoe UI",system-ui,-apple-system,Arial,sans-serif;margin-bottom:18px!important}
    .fbKopf{display:flex;justify-content:space-between;align-items:flex-end;flex-wrap:wrap;gap:6px 20px;border-bottom:2px solid #111;padding-bottom:6px;margin-bottom:10px}
    .fbKopf h3{margin:0!important} .fbKopf .nm{font-size:16px}
    .fbIntro{font-size:15px;margin:4px 0 2px}
    .fbSeite h4{margin:18px 0 6px!important;font-size:16px!important}
    .fbSeite .tipp{font-size:13.5px;margin:4px 0 8px!important;overflow:hidden}
    .fbSeite .tipp svg{max-width:300px;height:auto;display:block}
    .fbSeite .gross{font-size:20px;font-weight:700;white-space:nowrap} .fbSeite .mittel{font-weight:700}
    .fbSeite .blank{display:inline-block;min-width:54px;border-bottom:2px solid #334155;color:transparent}
    .fbSeite .muenze,.fbSeite .schein{display:inline-flex;align-items:center;justify-content:center;border:2px solid #334155;font-weight:800;margin:2px;color:#111;background:#fff}
    .fbSeite .muenze{width:46px;height:46px;border-radius:50%;font-size:11px;white-space:nowrap} .fbSeite .schein{width:70px;height:38px;border-radius:5px;font-size:15px}
    .fbSeite .schr{display:inline-block;font-family:Consolas,"Courier New",monospace;font-size:20px;white-space:pre;text-align:right;background:#fff;color:#111;padding:4px 10px;border:1px solid #cbd5e1;border-radius:6px}
    .fbSeite .schr u{text-decoration:none;border-bottom:2px solid #334155;display:inline-block}
    .fbSeite ol.fbAufg li svg{max-width:170px;height:auto;display:block;margin:4px 0}
    .fbSeite ol.fbAufg li svg[viewBox^="0 0 32"]{max-width:440px!important;width:100%!important}  /* Zahlenstrahl: breit genug zum Einzeichnen */
    .fbWahl{display:flex;flex-wrap:wrap;gap:8px 18px;margin:4px 0} .fbWahl span{display:inline-flex;align-items:center;gap:6px} .fbWahl svg{max-width:90px!important;display:inline-block!important}
    .fbAntw{margin-top:4px}
    .fbAufg{margin:0;padding-left:26px} .fbAufg>li{margin:0 0 12px;font-size:15px;line-height:1.5;page-break-inside:avoid;break-inside:avoid}
    .fbAufg.pk{display:grid;grid-template-columns:repeat(2,1fr);column-gap:24px} .fbAufg.pk>li{margin-bottom:10px;font-size:17px}
    .fbAufg.pk3{grid-template-columns:repeat(3,1fr);column-gap:18px} .fbAufg.pk3>li{margin-bottom:14px}
    .fbKast{display:inline-block;width:40px;height:26px;border:1.5px solid #333;border-radius:4px;vertical-align:middle;background:#fff}
    .fbAufg.pk3 li svg{margin:2px 0!important}
    .fbLinie{display:inline-block;min-width:64px;border-bottom:1.5px solid #333;height:1.1em;vertical-align:baseline}
    .fbLinie.breit{min-width:150px}
    .fbAntw{margin-top:6px} .fbReihe{margin-top:6px;font-size:16px;line-height:2}
    .fbWahl{display:flex;flex-wrap:wrap;gap:4px 22px;margin-top:4px} .fbWahl img,.fbWahl svg{max-height:60px;vertical-align:middle}
    .fbBild{margin:6px 0;max-width:430px} .fbBild svg,.fbSvg{max-width:100%;height:auto;display:block}
    .fbFrei{border:1.5px dashed #aaa;border-radius:8px;height:70px;margin-top:6px} .fbFrei.gross{height:110px}
    .fbSeite .stBrett{background:#fff!important;border:1.5px solid #999!important} .fbSeite .stSp{background:#f8f8f8!important}
    .fbSeite .stWrap{max-width:360px} .fbWahl .stWrap{max-width:200px}
    .fbSchrift{width:auto!important;border-collapse:collapse;margin-top:6px;font-size:18px;font-family:inherit} .fbSchrift td{width:30px;height:30px;border:1px solid #bbb!important;text-align:center;padding:0!important}
    .fbSchrift td.fbOp{border:none!important;font-weight:bold} .fbSchrift .fbUeb td{height:16px;font-size:11px} .fbSchrift .fbErg td{border-top:2px solid #111!important}
    .fbStellen{width:auto!important;border-collapse:collapse;margin-top:6px} .fbStellen th,.fbStellen td{border:1px solid #888!important;width:70px;text-align:center} .fbStellen td{height:56px}
    .fbHilfe{margin:2px 0;max-width:290px} .fbHilfe svg{width:100%;height:auto;max-height:150px}
    .fbAufg .ziel{font-size:inherit!important;font-weight:700;color:inherit!important}
    .fbAufg>li>span:not(.fbLinie),.fbAufg>li>b{font-size:inherit!important}
    .fbSeite .tipp{page-break-inside:avoid;break-inside:avoid}
    .fbLoes ol{columns:3;column-gap:22px} .fbLoes li{break-inside:avoid}
    .fbSelbst{margin-top:16px;font-size:15px} .fbSelbst span{font-size:24px;margin-left:12px}
    .fbLoes ol{margin:2px 0 8px;padding-left:24px} .fbLoes li{margin:0 0 2px;font-size:13.5px}
    .fbWarum{font-size:12.5px;color:#444;margin:0 0 4px}
    .fbFuss{margin-top:14px;font-size:11px;color:#666}
    /* 15.12.2026: Lernkontrolle – je Seite gleichmäßig verteilt, Punkte-Kästchen rechts */
    .fbKontr .fbAufg{list-style:lower-alpha;padding-left:30px} .fbKontr .fbAufg.pk>li{font-size:18px}
    .fbKAbs{margin:12px 0 4px;break-inside:avoid;page-break-inside:avoid}
    .fbKTitel{display:flex;justify-content:space-between;align-items:baseline;border-bottom:1.5px solid #999;margin-bottom:6px;font-size:15.5px}
    .fbKPkt{font-weight:700;white-space:nowrap;font-size:14px}
    .fbKLoes{columns:2;column-gap:22px;font-size:12.5px;margin-top:10px} .fbKLoes>div{break-inside:avoid;page-break-inside:avoid;margin-bottom:8px}
    .fbKLoes ol{margin:2px 0 0;padding-left:22px} .fbKLoes li{margin:0;font-size:12.5px!important}
    .fbKAus{border-collapse:collapse;width:100%;margin:6px 0 4px;font-size:13.5px} .fbKAus th,.fbKAus td{border:1px solid #bbb!important;padding:3px 6px;text-align:left}
    .fbKAus td:nth-child(n+2),.fbKAus th:nth-child(n+2){text-align:center;width:64px}
    @media print{ .fbSeite.fbKontr{display:flex;flex-direction:column;min-height:262mm;box-sizing:border-box}
      .fbKontr .fbKInhalt{flex:1 1 auto;display:flex;flex-direction:column;justify-content:space-around} }
    /* 15.12.2026: Klassen-Arbeitsblatt füllt die ganze Seite – Aufgaben verteilen sich, darunter Platz zum Rechnen; größere Zahlen */
    .fbVoll .fbAufg{padding-left:36px} .fbVoll .fbAufg.pk>li{font-size:20px} .fbVoll .fbAufg.pk3>li{font-size:19px} .fbVoll .fbAufg:not(.pk)>li{font-size:16.5px}
    @media print{ .fbSeite.fbVoll{display:flex;flex-direction:column;min-height:262mm;box-sizing:border-box}
      .fbVoll .fbAufg{flex:1 1 auto} .fbVoll .fbAufg.pk{grid-auto-rows:1fr;align-items:start}
      .fbVoll .fbAufg:not(.pk){display:flex;flex-direction:column;justify-content:space-between} .fbVoll .fbAufg>li{margin-bottom:6px}
      .fbVoll .fbSelbst{margin-top:10px} }
    @media print{ .fbSeite{page-break-after:always;break-after:page} .fbSeite:last-child{page-break-after:auto}
      .fbSeite .tipp{-webkit-print-color-adjust:exact;print-color-adjust:exact} }`;
    document.head.appendChild(s);
  }
  // blasse Linien (für den dunklen Bildschirm gemalt) auf Papier dunkel machen
  function tinte(root){
    const hell=c=>{ const m=String(c||"").trim().match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i); if(!m) return /^(white|#fff(fff)?)$/i.test(String(c||"").trim());
      let h=m[1]; if(h.length===3) h=h.split("").map(x=>x+x).join(""); const r=parseInt(h.slice(0,2),16), g=parseInt(h.slice(2,4),16), b=parseInt(h.slice(4,6),16);
      return (Math.max(r,g,b)+Math.min(r,g,b))/2/255>.72; };
    root.querySelectorAll("svg").forEach(svg=>{ svg.querySelectorAll("*").forEach(e=>{
      if(hell(e.getAttribute("stroke"))) e.setAttribute("stroke","#334155");
      if(/^(text|tspan)$/i.test(e.nodeName) && hell(e.getAttribute("fill"))) e.setAttribute("fill","#1f2937");
      if(/^path$/i.test(e.nodeName) && hell(e.getAttribute("fill")) && !e.getAttribute("stroke")) e.setAttribute("fill","#334155"); }); });
    // 09.12.2026: mehrere Bilder nebeneinander (z. B. Zehnerstangen) – nicht untereinander, sonst wird eine Aufgabe 1,5 Seiten lang
    root.querySelectorAll("svg").forEach(svg=>{ const p=svg.parentElement; if(!p) return; const sv=[...p.children].filter(c=>c.nodeName.toLowerCase()==="svg").length;
      if(sv<2 && !(p.children.length>1 && +svg.getAttribute("width")>0 && +svg.getAttribute("width")<=40)) return;
      svg.style.setProperty("display","inline-block","important"); svg.style.setProperty("margin","0 4px 0 0","important");
      svg.style.setProperty("max-width","none","important"); svg.style.verticalAlign="bottom"; });
  }
  function datum(){ const d=new Date(), p=n=>String(n).padStart(2,"0"); return `${p(d.getDate())}.${p(d.getMonth()+1)}.${d.getFullYear()}`; }
  // ein Kind -> HTML (zwei Seiten) oder null, wenn es nichts zu üben gibt
  async function blattHTML(name, rows, opt){
    opt=opt||{}; await lade(); stil();
    if(!rows || !rows.length) return null;
    const g=bedarf(rows).slice(0,4); if(!g.length) return null;
    const vorherThema=window.Thema; window.Thema={hell:true};          // Zeichnungen in Papierfarben bauen
    const teile=[];
    try{ g.forEach((t,i)=>{ const n=i<2?5:4; const th=t.basis ? basisThema(t) : t.lern ? lernThema(t, n) : grThema(t, n); if(th && th.aufgaben.length) teile.push(Object.assign(th,{t})); }); }
    finally{ window.Thema=vorherThema; }
    if(!teile.length) return null;
    const ART=window.Wdh ? Wdh.ART : {};
    let nr=0;
    const kind=`<div class="seite fbSeite">
      <div class="fbKopf"><h3>📄 Mein Übungsblatt</h3><div class="nm">Name: <b>${esc(name)}</b> &nbsp; · &nbsp; Datum: ${datum()}</div></div>
      <div class="fbIntro">Das übst du heute: ${teile.map(x=>`<b>${esc(x.titel.split(": ")[0].replace(/ \(aus .*\)$/,""))}</b>`).join(" · ")}</div>
      ${teile.map((x,i)=>`<h4>${i+1}. ${x.titel}</h4>${x.tipp?`<div class="tipp"><b>💡 So geht es:</b> ${x.tipp}</div>`:""}
        <ol class="fbAufg${x.paeckchen?" pk":""}" start="${nr+1}">${x.aufgaben.map(a=>{ nr++; return `<li>${a.html}</li>`; }).join("")}</ol>`).join("")}
      <h4>✍️ Erklär mal</h4>
      <div>Such dir eine Aufgabe von oben aus. Schreib oder male, wie du gerechnet hast:</div>
      <div class="klein">Ich rechne zuerst … · Dann … · Ich weiß, dass … · Das Ergebnis ist …, weil …</div>
      <div class="fbFrei gross"></div>
      <div class="fbSelbst">So sicher bin ich jetzt: <span>😀</span><span>🙂</span><span>😐</span></div>
      <div class="fbFuss">MatheEule · Förderblatt aus deinen Übungen</div></div>`;
    nr=0;
    const loes=`<div class="seite fbSeite fbLoes">
      <div class="fbKopf"><h3>🔑 Lösungen und Hinweise</h3><div class="nm">für die Lehrkraft · <b>${esc(name)}</b> · ${datum()}</div></div>
      <div class="klein">Ausgewählt nach: Fehler wiederholen sich · Fehler im Test (doppelt gewichtet) · mal richtig, mal falsch. Ein einzelner Flüchtigkeitsfehler im Üben zählt nicht;
        was nach dem letzten Fehler dreimal richtig war, gilt als gefestigt. ${opt.zeitraum?`Zeitraum: ${esc(opt.zeitraum)}.`:""}</div>
      ${teile.map((x,i)=>{ const t=x.t, art=Object.entries(t.arten||{}).sort((a,b)=>b[1]-a[1])[0];
        return `<h4>${i+1}. ${x.titel}</h4>
        <div class="fbWarum">${t.lern?`Aus dem Lernstandstest „Wo stehe ich?“${t.lernTest?" ("+esc(t.lernTest)+")":""}: `:""}${t.falsch}× falsch${t.test&&!t.lern?`, davon ${t.test}× im Test`:""}${t.basis?"":` (von ${t.gestellt} Aufgaben)`}${t.letzt?` · zuletzt am ${esc(t.letzt)}`:""}
          ${art&&ART[art[0]]?`<br>Typischer Fehler: <b>${ART[art[0]]}</b> (${art[1]}×)`:""}${t.bsp?` · Beispiel: ${esc(t.bsp)}`:""}</div>
        <ol start="${nr+1}">${x.aufgaben.map(a=>{ nr++; return `<li>${esc(a.loes)}</li>`; }).join("")}</ol>`; }).join("")}
      <div class="fbFuss">Aufgaben neu erzeugt – jedes Blatt ist anders. Noch einmal erstellen ergibt neue Zahlen.</div></div>`;
    return kind+loes;
  }
  // ===== 09.12.2026 (Wunsch der Lehrkraft): auch die Grund-Trainer aufs Klassenblatt =====
  // Plus, Minus (mit/ohne Übergang), Einmaleins, Einsdurcheins, Zerlegen, Fehlende Zahl, Rechenwege, Uhr, Sachaufgaben –
  // Aufgaben nach denselben Regeln wie in den Trainern (Zahlenraum, Übergang, Reihe, Stufe).
  const ALT_NAME={plus:"Plus", minus:"Minus", einmaleins:"Einmaleins", einsdurcheins:"Einsdurcheins", zerlegen:"Zerlegen", platz:"Fehlende Zahl",
    halbschriftlich:"Rechenwege", uhr:"Uhr", sach:"Sachaufgaben"};
  Object.assign(APPNAME, ALT_NAME);
  const PM=[["20o","bis 20 · ohne Zehnerübergang"],["20m","bis 20 · mit Zehnerübergang"],["20","bis 20 · gemischt"],
    ["100o","bis 100 · ohne Übergang"],["100m","bis 100 · mit Übergang"],["100","bis 100 · gemischt"],
    ["1000o","bis 1000 · ohne Übergang"],["1000m","bis 1000 · mit Übergang"],["1000","bis 1000 · gemischt"]];
  const R10=[1,2,3,4,5,6,7,8,9,10];
  const DRUCK_TEILE={plus:PM, minus:PM,
    einmaleins:R10.map(r=>[String(r),`${r}er-Reihe`]).concat([["kern","Kernaufgaben: 1er, 2er, 5er, 10er und Quadrataufgaben"],["mix","Gemischt: alle Reihen"]]),
    einsdurcheins:R10.map(r=>[String(r),`Geteilt durch ${r}`]).concat([["kern","Kernaufgaben: durch 1, 2, 5, 10 und Quadratzahlen"],["mix","Gemischt: alle Reihen"]]),
    zerlegen:[["10-zerlegen","bis 10 · Zerlegen (7 = 3 + ☐)"],["10-partner","bis 10 · Partner zur 10 (6 + ☐ = 10)"],["10","bis 10 · gemischt"],
      ["20-zerlegen","bis 20 · Zerlegen (15 = 8 + ☐)"],["20-zehner","bis 20 · Zehner und Einer (14 = 10 + ☐)"],["20","bis 20 · gemischt"],
      ["100-zehner","bis 100 · Zehner und Einer (67 = 60 + ☐)"],["100-voll","bis 100 · Voller Zehner (67 + ☐ = 70)"],["100-uebergang","bis 100 · Über den Zehner (47 + 8 = 50 + ☐)"],
      ["100-frei","bis 100 · Frei zerlegen (54 = 26 + ☐)"],["100-bis100","bis 100 · Ergänzen bis 100 (37 + ☐ = 100)"],["100","bis 100 · gemischt"]],
    platz:[["1","Fachwörter: Plus und Minus"],["2","Fachwörter: Mal und Geteilt"],["3","Fehlende Zahl bei Plus"],["4","Fehlende Zahl bei Minus"],["5","Fehlende Zahl bei Mal und Geteilt"],["6","Alles gemischt – mit Fachwörtern"]],
    halbschriftlich:[["schrittAdd20","Plus über den Zehner bis 20"],["schrittSub20","Minus über den Zehner bis 20"],["schrittAdd","Schrittweise plus"],
      ["stellenAdd","Stellenweise plus"],["schrittSub","Schrittweise minus"],["malZehner","Mal mit Zehnerzahlen (6 · 20)"],["malZerlegen","Mal mit Zerlegen (6 · 15)"],
      ["malGross","Mal mit Zerlegen bis 100 (64 · 3)"],["malHundert","Mal mit Hundertern (5 · 104)"]],
    uhr:[["1","Nur der kleine Zeiger"],["2","Volle und halbe Stunden"],["3","Viertel nach und Viertel vor"],["4","Fünf-Minuten-Schritte"],["5","Auf die Minute genau"],
      ["6","Vormittag und Nachmittag"],["7","Fünf vor halb, zehn nach …"],["8","Die Zeit vergeht"]],
    sach:[["1","Plus und Minus bis 20"],["2","Plus und Minus bis 100"],["3","Mal und Geteilt"],["4","Alle vier Rechenarten"],["5","Mit unnötigen Angaben"]]};
  const aus=l=>l[rnd(0,l.length-1)];
  const mische=a=>{ a=a.slice(); for(let i=a.length-1;i>0;i--){ const j=rnd(0,i); [a[i],a[j]]=[a[j],a[i]]; } return a; };
  const LI=`<span class="fbLinie"></span>`, KA=`<span class="fbKast"></span>`;
  const hilfeTipp=(art,a,b)=>{ try{ const h=window.Hilfe && Hilfe.baue ? Hilfe.baue(art,a,b) : null; if(h) return `<div class="fbHilfe">${h.bild}</div>${h.text}`; }catch(e){} return ""; };
  // --- Plus / Minus: wie mkTask im plus-/minus-trainer ---
  const traegt=(a,b)=>{ while(a>0||b>0){ if(a%10+b%10>=10) return true; a=Math.floor(a/10); b=Math.floor(b/10); } return false; };
  const borgt=(a,b)=>{ while(b>0){ if(a%10<b%10) return true; a=Math.floor(a/10); b=Math.floor(b/10); } return false; };
  function pmTask(plus, zr, ueb){
    for(let i=0;i<2000;i++){ let a,b,c;
      if(plus){ a=rnd(1,zr-1); b=rnd(1,zr-1); if(a+b>zr) continue; c=traegt(a,b); } else { a=rnd(2,zr); b=rnd(1,a-1); c=borgt(a,b); }
      if(ueb==="ohne" && c) continue; if(ueb==="mit" && !c) continue;
      if(plus && ueb==="mit" && (a+b)%10===0) continue;      // 16 + 4 = 20: nur „bis zum Zehner“, kein echter Übergang
      return [a,b]; }
    return plus?[1,1]:[2,1]; }
  // --- Zerlegen: wie mkTask im zerlegen-trainer ---  [Ziel, Teil, Form, x, y]
  function zerTask(zr, typ){
    if(typ==="mix"){ const r=Math.random(); typ = zr===10 ? (r<.5?"zerlegen":"partner") : zr===20 ? (r<.5?"zerlegen":"zehner") : (r<.35?"uebergang":r<.7?"frei":r<.85?"bis100":r<.925?"zehner":"voll"); }
    const f=()=>Math.random()<.5?0:1;
    if(zr===10){ if(typ==="partner") return [10,rnd(1,9),f()]; const z=rnd(4,10); return [z,rnd(1,z-1),f()]; }
    if(zr===20){ if(typ==="zehner") return [rnd(11,19),10,f()]; const z=rnd(11,20); return [z,rnd(Math.max(1,z-10),Math.min(10,z-1)),f()]; }
    if(typ==="uebergang"){ for(let i=0;i<200;i++){
        if(Math.random()<.5){ const x=rnd(12,88), y=rnd(3,9); if(x%10===0 || x%10+y<=10 || x+y>100) continue; return [x+y,Math.ceil(x/10)*10,2,x,y]; }
        const x=rnd(21,98), y=rnd(3,9); if(x%10===0 || x%10>=y) continue; return [Math.floor(x/10)*10,x-y,3,x,y]; } return [55,50,2,47,8]; }
    if(typ==="frei"){ for(let i=0;i<200;i++){ const z=rnd(31,99), t=rnd(11,z-11); if(z%10===0 || t%10===0 || (z-t)%10===0) continue; return [z,t,f()]; } return [54,26,0]; }
    if(typ==="bis100"){ for(let i=0;i<60;i++){ const t=rnd(11,89); if(t%10===0) continue; return [100,t,f()]; } return [100,37,1]; }
    if(typ==="voll"){ for(let i=0;i<60;i++){ const a=rnd(11,99); if(a%10===0) continue; return [Math.random()<.25?100:Math.ceil(a/10)*10,a,1]; } return [70,67,1]; }
    for(let i=0;i<60;i++){ const z=rnd(21,99); if(z%10===0) continue; return [z,Math.floor(z/10)*10,f()]; } return [67,60,0]; }
  function zerPapier(t){
    if(t[2]===2) return {html:`<b>${t[3]} + ${t[4]} = ${t[1]} +</b> ${KA}`, loes:`${t[3]} + ${t[4]} = ${t[1]} + ${t[0]-t[1]}`, k:"z"+t.join()};
    if(t[2]===3) return {html:`<b>${t[3]} − ${t[4]} = ${t[0]} −</b> ${KA}`, loes:`${t[3]} − ${t[4]} = ${t[0]} − ${t[0]-t[1]}`, k:"z"+t.join()};
    const r=t[0]-t[1];
    return t[2] ? {html:`<b>${t[1]} +</b> ${KA} <b>= ${t[0]}</b>`, loes:`${t[1]} + ${r} = ${t[0]}`, k:t[0]+"="+t[1]}
                : {html:`<b>${t[0]} = ${t[1]} +</b> ${KA}`, loes:`${t[0]} = ${t[1]} + ${r}`, k:t[0]+"="+t[1]}; }
  // --- Fehlende Zahl: wie im platz-trainer ---
  const ZE={"+":"+","-":"−","*":"·","/":":"}, WORT={"+":["Summand","Summand","Summe"],"-":["Minuend","Subtrahend","Differenz"],"*":["Faktor","Faktor","Produkt"],"/":["Dividend","Divisor","Quotient"]};
  const ART={Summand:"der",Summe:"die",Minuend:"der",Subtrahend:"der",Differenz:"die",Faktor:"der",Produkt:"das",Dividend:"der",Divisor:"der",Quotient:"der"};
  const rechne=(op,a,b)=>op==="+"?a+b:op==="-"?a-b:op==="*"?a*b:a/b;
  function platzZahlen(op, gross){
    for(let i=0;i<300;i++){ let a,b;
      if(op==="+"){ if(gross){ a=rnd(12,60); b=rnd(11,Math.min(38,99-a)); } else { a=rnd(2,12); b=rnd(2,Math.min(9,20-a)); } }
      else if(op==="-"){ if(gross){ a=rnd(30,99); b=rnd(11,a-8); } else { a=rnd(8,20); b=rnd(2,a-2); } }
      else if(op==="*"){ a=rnd(2,9); b=rnd(2,9); } else { b=rnd(2,9); a=b*rnd(2,9); }
      const c=rechne(op,a,b); if(a!==b && a!==c && b!==c) return [a,b,c]; }
    return [8,5,13]; }
  const REGEL={"+":"Bei <b>Plus</b> fehlt ein Summand: <b>Summe minus die Zahl, die du kennst</b>.",
    "-0":"Bei <b>Minus</b> fehlt die erste Zahl: <b>Ergebnis plus die zweite Zahl</b>.", "-1":"Bei <b>Minus</b> fehlt die zweite Zahl: <b>erste Zahl minus Ergebnis</b>.",
    "*":"Bei <b>Mal</b> fehlt ein Faktor: <b>Produkt geteilt durch die Zahl, die du kennst</b>.",
    "/0":"Bei <b>Geteilt</b> fehlt die erste Zahl: <b>Ergebnis mal die zweite Zahl</b>.", "/1":"Bei <b>Geteilt</b> fehlt die zweite Zahl: <b>erste Zahl geteilt durch das Ergebnis</b>."};
  // --- Sachaufgaben: Geschichten-Bausteine direkt aus sach-trainer.html (einmal geladen) ---
  let SACH=null;
  async function ladeSach(){
    if(SACH) return;
    try{ const txt=await (await fetch("sach-trainer.html?v=20261209")).text();
      const s=txt.indexOf("const KINDER="), e=txt.indexOf("function baueRunde(");
      if(s<0 || e<0) return;
      SACH=new Function("rnd","aus","mische", txt.slice(s,e)+"\nreturn {STUFEN, baueAufgabe};")(rnd,aus,mische); }catch(err){ console.warn("Sachaufgaben nicht geladen", err); }
  }
  // je Übung: Aufgaben-Bauer g() -> {html, loes, k} · tipp · spalten (3 = kurze Päckchen-Aufgaben, 2, 1)
  function altArt(app, id){
    id=String(id);
    if(app==="plus" || app==="minus"){ const plus=app==="plus", zr=parseInt(id), u=/o$/.test(id)?"ohne":/m$/.test(id)?"mit":"mix", S=plus?"+":"−";
      const g=()=>{ const [a,b]=pmTask(plus, zr, u==="mix"?(Math.random()<.5?"ohne":"mit"):u), r=plus?a+b:a-b;
        return {html:`<b>${a} ${S} ${b} =</b> ${LI}`, loes:`${a} ${S} ${b} = ${r}`, k:plus?Math.min(a,b)+"+"+Math.max(a,b):a+"-"+b, a, b}; };
      const bsp=g(); let tipp=hilfeTipp(app, bsp.a, bsp.b);
      if(!tipp) tipp = u==="ohne" ? `Rechne <b>Einer mit Einern</b>, <b>Zehner mit Zehnern</b>${zr>100?" und <b>Hunderter mit Hundertern</b>":""}.`
        : plus ? `Rechne in Schritten: erst <b>bis zum nächsten Zehner</b>${zr>100?" oder Hunderter":""}, dann den Rest. Zum Beispiel: 48 + 7 = 48 + 2 + 5 = 55.`
               : `Rechne in Schritten: erst <b>zurück bis zum Zehner</b>${zr>100?" oder Hunderter":""}, dann den Rest. Zum Beispiel: 53 − 7 = 53 − 3 − 4 = 46.`;
      return {g, bsp, tipp, spalten:3}; }
    if(app==="einmaleins" || app==="einsdurcheins"){ const mal=app==="einmaleins";
      const paar=()=>{ if(id==="mix") return [rnd(1,10),rnd(1,10)];
        if(id==="kern"){ if(Math.random()<.2){ const q=rnd(1,10); return [q,q]; } return [aus([1,2,5,10]), rnd(1,10)]; }
        return [+id, rnd(1,10)]; };
      let n=0;
      const g=()=>{ const [R,b]=paar(), p=R*b; n++;
        if(mal){ const art=n<=10 ? (Math.random()<.6?0:1) : rnd(0,2);
          if(art===2) return {html:`<b>${R} ·</b> ${KA} <b>= ${p}</b>`, loes:`${R} · ${b} = ${p}`, k:"p"+R+"·"+b, a:R, b};
          const [x,y]=art?[b,R]:[R,b]; return {html:`<b>${x} · ${y} =</b> ${LI}`, loes:`${x} · ${y} = ${p}`, k:x+"·"+y, a:R, b}; }
        if(n>10 && Math.random()<.35) return {html:`<b>${p} :</b> ${KA} <b>= ${b}</b>`, loes:`${p} : ${R} = ${b}`, k:"p"+p+":"+R, a:p, b:R};
        return {html:`<b>${p} : ${R} =</b> ${LI}`, loes:`${p} : ${R} = ${b}`, k:p+":"+R, a:p, b:R}; };
      let bsp=g(); for(let v=0; v<20 && (bsp.a<2 || bsp.b<2 || (!mal && bsp.a===bsp.b*bsp.b)); v++) bsp=g(); n=0;     // Beispiel nicht mit 1
      return {g, bsp, tipp:hilfeTipp(mal?"mal":"geteilt", bsp.a, bsp.b) || (mal?"Mal heißt: <b>immer gleich viele</b>, mehrmals. Tauschaufgabe: 3 · 4 = 4 · 3.":"Denk an die Malaufgabe: 24 : 4 = ☐, weil ☐ · 4 = 24."), spalten:3}; }
    if(app==="zerlegen"){ const [zrS,typ]=id.split("-"), zr=+zrS;
      const g=()=>zerPapier(zerTask(zr, typ||"mix")), bsp=zerTask(zr, typ||"mix");
      const tipp = bsp[2]>=2 ? "Über den Zehner: Rechne beide Seiten aus. Links und rechts muss <b>dasselbe Ergebnis</b> stehen."
        : hilfeTipp("zerlegen", bsp[0], bsp[1]) || `Die Zahl ${bsp[0]} wird in zwei Teile zerlegt: ${bsp[0]} = ${bsp[1]} + ☐. Rechne: ${bsp[0]} − ${bsp[1]}.`;
      return {g, bsp:{k:"bsp"}, tipp, spalten:3}; }
    if(app==="platz"){ const st=+id;
      if(st<=2){ const ops=st===1?["+","-"]:["*","/"];
        const g=()=>{ const op=aus(ops), z=platzZahlen(op,false), w=WORT[op];
          return {html:`<b>${z[0]} ${ZE[op]} ${z[1]} = ${z[2]}</b><div class="fbReihe">${z[0]} ist ${ART[w[0]]} ${LI}${LI} · ${z[1]} ist ${ART[w[1]]} ${LI}${LI} · ${z[2]} ist ${ART[w[2]]} ${LI}${LI}</div>`,
            loes:`${z[0]} ${w[0]}, ${z[1]} ${w[1]}, ${z[2]} ${w[2]}`, k:op+z.join()}; };
        return {g, bsp:{k:"bsp"}, tipp:ops.map(op=>`${WORT[op][0]} ${ZE[op]} ${WORT[op][1]} = ${WORT[op][2]}`).join(" &nbsp;·&nbsp; "), spalten:1}; }
      const ops=st===3?["+"]:st===4?["-"]:st===5?["*","/"]:["+","-","*","/"]; let n=0;
      const g=()=>{ const op=aus(ops), p=rnd(0,1), gross=(op==="+"||op==="-") && (n++%3===2) && st<6, z=platzZahlen(op,gross), w=WORT[op];
        if(st===6){ let satz;
          if(op==="+"||op==="*") satz=`${ART[w[2]][0].toUpperCase()+ART[w[2]].slice(1)} ${w[2]} ist <b>${z[2]}</b>. Ein ${w[0]} ist <b>${z[1-p]}</b>. Wie heißt der andere ${w[0]}?`;
          else if(p===0) satz=`Der ${w[1]} ist <b>${z[1]}</b>, ${ART[w[2]]} ${w[2]} ist <b>${z[2]}</b>. Wie heißt der ${w[0]}?`;
          else satz=`Der ${w[0]} ist <b>${z[0]}</b>, ${ART[w[2]]} ${w[2]} ist <b>${z[2]}</b>. Wie heißt der ${w[1]}?`;
          return {html:`${satz}<div class="fbAntw">Aufgabe: <span class="fbLinie breit"></span> &nbsp; Antwort: ${LI}</div>`, loes:`${z[0]} ${ZE[op]} ${z[1]} = ${z[2]} → ${z[p]}`, k:op+p+z.join()}; }
        const t=[0,1,2].map(i=>i===p?KA:z[i]);
        return {html:`<b>${t[0]} ${ZE[op]} ${t[1]} = ${t[2]}</b>`, loes:`${z[0]} ${ZE[op]} ${z[1]} = ${z[2]} → ${z[p]}`, k:op+p+z.join()}; };
      const tipp=ops.map(op=>op==="+"||op==="*"?REGEL[op]:REGEL[op+"0"]+"<br>"+REGEL[op+"1"]).join("<br>");
      return {g, bsp:{k:"bsp"}, tipp, spalten:st===6?1:3}; }
    if(app==="halbschriftlich"){
      const nr=(lo,hi)=>{ for(;;){ const x=rnd(lo,hi); if(x%10) return x; } };
      const B={
        schrittAdd20:()=>{ const a=rnd(6,9), b=rnd(11-a,9); return {html:`<b>${a} + ${b}</b> = ${a} + ${KA} + ${KA} = ${KA}`, loes:`${a} + ${10-a} + ${b-10+a} = ${a+b}`, k:a+"+"+b}; },
        schrittSub20:()=>{ const a=rnd(11,17), b=rnd(a-9,9); return {html:`<b>${a} − ${b}</b> = ${a} − ${KA} − ${KA} = ${KA}`, loes:`${a} − ${a-10} − ${b-a+10} = ${a-b}`, k:a+"-"+b}; },
        schrittAdd:()=>{ const a=nr(21,78), b=nr(12,Math.min(68,99-a)), zb=b-b%10;
          return {html:`<b>${a} + ${b} =</b> ${LI}<div class="fbReihe">${a} + ${zb} = ${LI}<br>${LI} + ${b%10} = ${LI}</div>`, loes:`${a} + ${zb} = ${a+zb}; ${a+zb} + ${b%10} = ${a+b}`, k:a+"+"+b}; },
        stellenAdd:()=>{ const a=nr(21,78), b=nr(12,Math.min(68,99-a)), za=a-a%10, zb=b-b%10;
          return {html:`<b>${a} + ${b} =</b> ${LI}<div class="fbReihe">${za} + ${zb} = ${LI}<br>${a%10} + ${b%10} = ${LI}<br>${LI} + ${LI} = ${LI}</div>`, loes:`${za} + ${zb} = ${za+zb}; ${a%10} + ${b%10} = ${a%10+b%10}; ${za+zb} + ${a%10+b%10} = ${a+b}`, k:a+"+"+b}; },
        schrittSub:()=>{ const a=nr(41,99), b=nr(12,a-11), zb=b-b%10;
          return {html:`<b>${a} − ${b} =</b> ${LI}<div class="fbReihe">${a} − ${zb} = ${LI}<br>${LI} − ${b%10} = ${LI}</div>`, loes:`${a} − ${zb} = ${a-zb}; ${a-zb} − ${b%10} = ${a-b}`, k:a+"-"+b}; },
        malZehner:()=>{ const a=rnd(2,9), z=rnd(2,9); return {html:`<b>${a} · ${z*10} =</b> ${LI}<div class="fbReihe">${a} · ${z} = ${LI}<br>${a} · ${z*10} = ${LI}</div>`, loes:`${a} · ${z} = ${a*z}; ${a} · ${z*10} = ${a*z*10}`, k:a+"·"+z}; },
        malZerlegen:()=>{ const a=rnd(3,9), x=nr(11,19); return {html:`<b>${a} · ${x} =</b> ${LI}<div class="fbReihe">${a} · 10 = ${LI}<br>${a} · ${x-10} = ${LI}<br>${LI} + ${LI} = ${LI}</div>`, loes:`${a} · 10 = ${a*10}; ${a} · ${x-10} = ${a*(x-10)}; ${a*10} + ${a*(x-10)} = ${a*x}`, k:a+"·"+x}; },
        malGross:()=>{ const g=nr(21,98), k=rnd(3,9), z=g-g%10, e=g%10, vorn=Math.random()<0.6, m=x=>vorn?`${x} · ${k}`:`${k} · ${x}`;
          return {html:`<b>${m(g)} =</b> ${LI}<div class="fbReihe">${m(z)} = ${LI}<br>${m(e)} = ${LI}<br>${LI} + ${LI} = ${LI}</div>`, loes:`${m(z)} = ${z*k}; ${m(e)} = ${e*k}; ${z*k} + ${e*k} = ${g*k}`, k:m(g)}; },
        malHundert:()=>{ let a,b; do{ a=rnd(2,9); b=rnd(1,4)*100+(Math.random()<0.55?rnd(1,9):rnd(1,9)*10); }while(a*b>1000); const h=b-b%100, r=b%100;
          return {html:`<b>${a} · ${b} =</b> ${LI}<div class="fbReihe">${a} · ${h} = ${LI}<br>${a} · ${r} = ${LI}<br>${LI} + ${LI} = ${LI}</div>`, loes:`${a} · ${h} = ${a*h}; ${a} · ${r} = ${a*r}; ${a*h} + ${a*r} = ${a*b}`, k:a+"·"+b}; }};
      const TIPP={schrittAdd20:"Erst <b>bis zur 10</b>, dann den Rest: 8 + 5 = 8 + 2 + 3 = 13.", schrittSub20:"Erst <b>zurück bis zur 10</b>, dann den Rest: 13 − 5 = 13 − 3 − 2 = 8.",
        schrittAdd:"Erst die <b>Zehner</b> dazu, dann die <b>Einer</b>: 47 + 25 → 47 + 20 = 67 → 67 + 5 = 72.", stellenAdd:"<b>Zehner plus Zehner</b>, <b>Einer plus Einer</b>, dann beides zusammen: 47 + 25 → 40 + 20 = 60, 7 + 5 = 12, 60 + 12 = 72.",
        schrittSub:"Erst die <b>Zehner</b> weg, dann die <b>Einer</b>: 72 − 25 → 72 − 20 = 52 → 52 − 5 = 47.", malZehner:"Rechne erst ohne die Null, dann mal 10: 6 · 2 = 12 → 6 · 20 = 120.",
        malZerlegen:"Zerlege die große Zahl in Zehner und Einer: 6 · 15 → 6 · 10 = 60, 6 · 5 = 30, 60 + 30 = 90.",
        malGross:"Zerlege die große Zahl in Zehner und Einer: 64 · 3 → 60 · 3 = 180, 4 · 3 = 12, 180 + 12 = 192. Tauschaufgabe 3 · 64 ergibt dasselbe.",
        malHundert:"Zerlege in Hunderter und Rest: 5 · 104 → 5 · 100 = 500, 5 · 4 = 20, 500 + 20 = 520."};
      if(!B[id]) return null;
      return {g:B[id], bsp:{k:"bsp"}, tipp:TIPP[id], spalten:2}; }
    if(app==="uhr"){ const st=+id, K=window.ZooKopf; if(!K || !K.uhrBild) return null;
      const MIN={1:[0],2:[0,30],3:[0,15,30,45],4:[0,5,10,15,20,25,30,35,40,45,50,55],5:null,6:[0,15,30,45],7:[5,10,20,25,35,40,50,55],8:[0,5,10,15,20,25,30,35,40,45,50,55]}[st];
      const zeit=()=>[rnd(1,12), MIN ? aus(MIN) : rnd(0,59)];
      const leer=(h,m,ohneMin)=>{ let s=K.uhrBild(h,m,118); s=ohneMin ? s.replace(/<line x1="50" y1="50"[^>]*#dc2626[^>]*\/>/,"") : s.replace(/<line x1="50" y1="50"[^>]*\/>/g,""); return s; };
      const zt=(h,m)=>`${h}.${String(m).padStart(2,"0")} Uhr`;
      let n=0;
      const g=()=>{ const [h,m]=zeit(), wort=K.uhrWort(h,m); n++;
        if(st===1) return {html:`${leer(h,0,true)}<div class="fbAntw">${LI} Uhr</div>`, loes:`${h} Uhr`, k:h+":"};
        if(st===6){ const hh=h%11+1, vm=Math.random()<.5;
          return {html:`${K.uhrBild(hh,m,118)}<div class="fbAntw">${vm?"am Vormittag":"am Nachmittag"}:<br>${LI} Uhr</div>`, loes:zt(vm?hh:hh+12,m), k:hh+":"+m+vm}; }
        if(st===8){ const d=aus([10,15,20,30,45,25]), z=h*60+m+d, H=Math.floor(z/60), M=z%60;
          return {html:`${K.uhrBild(h,m,118)}<div class="fbAntw">in <b>${d} Minuten</b>:<br>${LI} Uhr</div>`, loes:`${zt(h,m)} + ${d} min = ${zt(H>12?H-12:H,M)}`, k:h+":"+m+"+"+d}; }
        if(n%2===0) return {html:`${leer(h,m)}<div class="fbAntw">Zeichne die Zeiger:<br><b>${st===7||st===2||st===3?wort:zt(h,m)}</b></div>`, loes:`${zt(h,m)} (${wort}) – Zeiger zeichnen`, k:"z"+h+":"+m};
        return {html:`${K.uhrBild(h,m,118)}<div class="fbAntw">${st===7?`${LI}${LI}`:`${LI} Uhr`}</div>`, loes:st===7?wort:`${zt(h,m)} (${wort})`, k:h+":"+m}; };
      const TIPP={1:"Der <b>kleine Zeiger</b> zeigt die Stunde.",2:"Zeigt der lange Zeiger auf die 12, ist es eine <b>volle Stunde</b>. Auf der 6: <b>halb</b> – halb 4 ist 3.30 Uhr.",
        3:"Langer Zeiger auf der 3: <b>Viertel nach</b>. Auf der 9: <b>Viertel vor</b> – Viertel vor 5 ist 4.45 Uhr.",4:"Der lange Zeiger: von Zahl zu Zahl sind es <b>5 Minuten</b>. Auf der 4 → 20 Minuten.",
        5:"Zähle vom letzten Fünfer weiter: jeder kleine Strich ist <b>1 Minute</b>.",6:"Nach 12 Uhr mittags zählt man weiter: 3 Uhr nachmittags = <b>15 Uhr</b>.",
        7:"„5 vor halb 4“ = 3.25 Uhr · „10 nach 4“ = 4.10 Uhr. <b>Halb</b> heißt immer: zur nächsten Stunde hin.",8:"Zähle die Minuten auf der Uhr weiter. Über die volle Stunde: <b>die Stunde wird eins mehr</b>."};
      return {g, bsp:{k:"bsp"}, tipp:TIPP[st], spalten:3}; }
    if(app==="sach"){ if(!SACH) return null; const st=SACH.STUFEN.find(s=>String(s.id)===id); if(!st) return null;
      const g=()=>{ const a=SACH.baueAufgabe(st), z=t=>String(t).replace(/<z>/g,"<b>").replace(/<\/z>/g,"</b>");
        return {html:`${z(a.text)} <b>${a.frage}</b><div class="fbReihe">Rechnung: <span class="fbLinie breit"></span></div><div class="fbReihe">Antwort: <span class="fbLinie" style="min-width:360px"></span></div>`,
          loes:`${a.a} ${ZE[a.op]} ${a.b} = ${a.r} · ${a.antwort}`, k:a.fact+a.sorte}; };
      return {g, bsp:{k:"bsp"}, tipp:"Lies genau: Was weißt du? Was ist gefragt? Kommt etwas <b>dazu</b> (+), geht etwas <b>weg</b> (−), <b>gleich viele mehrmals</b> (·) oder <b>gerecht verteilen</b> (:)?", spalten:1}; }
    return null;
  }
  function altBlatt(app, id, n){
    const name=((DRUCK_TEILE[app]||[]).find(x=>x[0]===String(id))||[])[1]; if(!name) return null;
    const A=altArt(app, id); if(!A) return null;
    const seen=new Set([A.bsp.k]), auf=[];
    for(let v=0; auf.length<n && v<n*30; v++){ let x=null; try{ x=A.g(); }catch(e){ continue; } if(!x || seen.has(x.k)) continue; seen.add(x.k); auf.push(x); }
    // kleiner Vorrat (z. B. 1er-Reihe): lieber wiederholen als zu wenige Aufgaben
    for(let v=0; auf.length<n && v<n*10; v++){ let x=null; try{ x=A.g(); }catch(e){} if(x) auf.push(x); }
    return auf.length ? {name, teile:[{tipp:A.tipp, spalten:A.spalten, aufgaben:auf}]} : null;
  }

  // ===== 09.12.2026: 🖨️ Arbeitsblatt für die ganze Klasse aus einer Übung (nur Themen-Trainer nach den Arbeitsheften, keine Spiele) =====
  const DRUCK_APPS=["plus","minus","zerlegen","einmaleins","einsdurcheins","platz","halbschriftlich","uhr","sach","zahlen","strahl","stellen","schrift","maldurch","paeckchen","geld","laengen","gewichte","kalender","geo","daten","sach2"];
  async function klassenBlatt(app, id, opt){
    opt=opt||{}; await lade(); stil();
    const n=Math.max(4, Math.min(30, +opt.anzahl||12)), V=Math.max(1, Math.min(4, +opt.varianten||1)), mitTipp=opt.tipp!==false;
    const vorher=window.Thema; window.Thema={hell:true}; const blaetter=[];
    if(app==="sach") await ladeSach();
    try{ for(let v=0; v<V; v++){ const b=DRUCK_TEILE[app] ? altBlatt(app, id, n) : window.ZooKopf && ZooKopf.stufeBlatt ? ZooKopf.stufeBlatt(app, id, n) : null; if(b) blaetter.push(b); } }
    finally{ window.Thema=vorher; }
    if(!blaetter.length) return null;
    const titel=`${APPNAME[app]||app}: ${blaetter[0].name}`, VN="ABCD";
    let kind="", loes="";
    blaetter.forEach((b,v)=>{ let nr=0; const var_=V>1?` · Blatt ${VN[v]}`:"";
      kind+=`<div class="seite fbSeite fbVoll">
        <div class="fbKopf"><h3>✏️ ${esc(titel)}${var_}</h3><div class="nm">Name: <span class="fbLinie breit"></span> &nbsp; Datum: <span class="fbLinie"></span></div></div>
        ${b.teile.map(x=>`${mitTipp&&x.tipp?`<div class="tipp"><b>💡 So geht es:</b> ${x.tipp}</div>`:""}
          <ol class="fbAufg${x.spalten===3?" pk pk3":x.spalten===2?" pk":""}" start="${nr+1}">${x.aufgaben.map(a=>{ nr++; return `<li>${a.html}</li>`; }).join("")}</ol>`).join("")}
        <div class="fbSelbst">So sicher bin ich: <span>😀</span><span>🙂</span><span>😐</span></div>
        <div class="fbFuss">MatheEule · Arbeitsblatt${var_}</div></div>`;
      nr=0;
      loes+=`<h4>${esc(titel)}${var_}</h4><ol start="1">${b.teile.map(x=>x.aufgaben.map(a=>{ nr++; return `<li>${esc(a.loes)}</li>`; }).join("")).join("")}</ol>`; });
    return kind+`<div class="seite fbSeite fbLoes"><div class="fbKopf"><h3>🔑 Lösungen</h3><div class="nm">für die Lehrkraft · ${datum()}</div></div>${loes}
      <div class="fbFuss">Aufgaben neu erzeugt – „Neue Zahlen“ ergibt ein anderes Blatt.</div></div>`;
  }

  // ===== 15.12.2026 (Wunsch der Lehrkraft): 📝 Lernkontrolle – Was sollte zur Mitte / zum Ende des Schuljahres sitzen? =====
  // Genau 2 Seiten (1 Blatt beidseitig), 20–30 Minuten. Für die ganze Klasse (A/B) oder je Kind mit seinen Schwachstellen (⭐).
  // Plan: [app, Übung, Anzahl, wichtig] – wichtig=0: fällt zuerst weg, wenn der Platz nicht reicht oder ⭐-Themen dazukommen.
  const KONTROLLE={
    "1-1":["Klasse 1 · Mitte des Schuljahres",[["zerlegen","10-zerlegen",6,1],["zerlegen","10-partner",6,1],["plus","20o",9,1],["minus","20o",9,1],["platz","3",4,0],["geld","1",3,0],["geo","1",3,0],["sach","1",2,1]]],
    "1-2":["Klasse 1 · Ende des Schuljahres",[["plus","20m",9,1],["minus","20m",9,1],["zerlegen","20",6,1],["platz","4",4,0],["stellen","1",3,0],["geld","2",3,0],["uhr","2",3,0],["sach","1",2,1]]],
    "2-1":["Klasse 2 · Mitte des Schuljahres",[["plus","20m",6,1],["minus","20m",6,1],["plus","100m",6,1],["minus","100m",6,1],["zerlegen","100-uebergang",3,0],["stellen","1",3,1],["einmaleins","kern",9,1],["geld","2",3,0],["laengen","3",3,0],["uhr","2",3,0],["sach","2",2,1]]],
    "2-2":["Klasse 2 · Ende des Schuljahres",[["plus","100m",6,1],["minus","100m",6,1],["einmaleins","mix",9,1],["einsdurcheins","kern",6,1],["zahlen","2",3,0],["halbschriftlich","schrittAdd",2,0],["geld","5",3,0],["laengen","3",3,0],["uhr","4",3,1],["sach","3",2,1]]],
    "3-1":["Klasse 3 · Mitte des Schuljahres",[["zahlen","19",4,1],["zahlen","21",4,1],["einmaleins","mix",9,1],["einsdurcheins","mix",6,1],["stellen","6",2,1],["zahlen","23",3,0],["halbschriftlich","schrittAdd",2,1],["halbschriftlich","schrittSub",2,1],["maldurch","2",3,0],["laengen","3",3,0],["kalender","3",3,0],["sach","4",2,1]]],
    "3-2":["Klasse 3 · Ende des Schuljahres",[["zahlen","21",4,1],["zahlen","20",3,0],["einmaleins","mix",6,1],["einsdurcheins","mix",6,1],["zahlen","23",3,0],["halbschriftlich","schrittSub",2,1],["schrift","2",2,1],["schrift","5",2,1],["maldurch","2",3,1],["gewichte","3",3,0],["kalender","8",3,0],["sach2","2",2,1]]],
    "4-1":["Klasse 4 · Mitte des Schuljahres",[["einmaleins","mix",6,1],["einsdurcheins","mix",6,1],["zahlen","10",3,1],["zahlen","12",3,0],["schrift","2",2,1],["schrift","5",2,1],["schrift","7",2,1],["maldurch","4",3,1],["geld","7",3,0],["laengen","8",3,0],["sach2","5",2,1]]],
    "4-2":["Klasse 4 · Ende des Schuljahres",[["zahlen","12",3,1],["zahlen","13",3,0],["schrift","5",2,1],["schrift","16",2,1],["schrift","9",2,1],["maldurch","9",2,0],["gewichte","5",3,0],["laengen","8",3,0],["geo","6",2,0],["kalender","8",3,0],["sach2","5",2,1]]]};
  function kontrollTeil(app, id, n){
    const b=DRUCK_TEILE[app] ? altBlatt(app, id, n) : window.ZooKopf && ZooKopf.stufeBlatt ? ZooKopf.stufeBlatt(app, id, n) : null; if(!b) return null;
    const auf=[].concat(...b.teile.map(x=>x.aufgaben)).slice(0,n); if(!auf.length) return null;
    const sp=b.teile[0].spalten, kurz=auf.every(a=>a.html.length<160 && !/<svg|<table|class="schr|fbReihe/.test(a.html));
    return {titel:`${APPNAME[app]||app}: ${b.name}`, spalten:sp||(kurz?3:1), aufgaben:auf}; }
  // Schwachstellen eines Kindes: dieselbe Auswahl wie beim Förderblatt, je Thema 3–4 neue Aufgaben
  // Zahlenraum eines Basis-Themas: 1 = bis 20, 2 = bis 100 / Einmaleins, 3 = darüber
  function themaKlasse(t){ if(!t.basis) return 9; let m=0; t.items.forEach(x=>(String(x.k).match(/\d+/g)||[]).forEach(z=>m=Math.max(m,+z)));
    if(t.app==="einmaleins"||t.app==="einsdurcheins") return 2; return m<=20 ? 1 : m<=100 ? 2 : 3; }
  function kontrollExtra(rows, max, stufe){
    const raus=[]; if(!rows || !rows.length) return raus;
    for(const t of bedarf(rows)){ if(raus.length>=max) break; let th=null;
      // Stoff von 2 Klassen darunter (z. B. 9 + 2 in Klasse 3) nur, wenn es wirklich hakt: mehrere verschiedene Aufgaben, oft falsch oder im Test
      if(stufe && themaKlasse(t)<=stufe-2 && !(t.items.length>=2 && (t.falsch>=4 || t.test>=2))) continue;
      try{ th=t.basis ? basisThema(t) : t.lern ? lernThema(t, 3) : grThema(t, 3); }catch(e){}
      if(!th || !th.aufgaben.length) continue;
      const auf=th.aufgaben.slice(0, th.paeckchen?6:3), kurz=auf.every(a=>a.html.length<160 && !/<svg|<table/.test(a.html));
      raus.push({titel:"⭐ "+th.titel.split(": ")[0].replace(/ \(aus .*\)$/,""), voll:th.titel, spalten:th.paeckchen||kurz?3:1, aufgaben:auf, extra:true}); }
    return raus; }
  // HTML eines Abschnitts (Aufgaben a, b, c … und Punkte-Kästchen)
  function kontrollAbschnitt(x, i){
    return `<div class="fbKAbs"><div class="fbKTitel"><b>${i+1}. ${esc(x.titel.replace(/^⭐ /,""))}${x.extra?" ⭐":""}</b><span class="fbKPkt">___ / ${x.aufgaben.length}</span></div>
      <ol type="a" class="fbAufg${x.spalten===3?" pk pk3":x.spalten===2?" pk":""}">${x.aufgaben.map(a=>`<li>${a.html}</li>`).join("")}</ol></div>`; }
  // Abschnitte auf genau 2 Seiten verteilen: im Browser messen (Druckbreite), unwichtige zuerst weglassen
  function kontrollSeiten(teile, kopfHTML){
    const mess=document.createElement("div"); mess.className="seite fbSeite fbKontr";
    mess.style.cssText="position:absolute;left:-9999px;top:0;width:718px;max-width:718px;padding:0;visibility:hidden;font-size:14.5px;line-height:1.5";
    // im Blatt-Fenster messen, damit dieselben Schriften und Abstände gelten wie beim Drucken
    const host=document.getElementById("blatt")||document.body, warZu=host.classList.contains("hide"), druck=document.body.classList.contains("blattOffen");
    host.classList.remove("hide"); document.body.classList.add("blattOffen"); host.appendChild(mess);
    const hoehe=html=>{ mess.innerHTML=html; tinte(mess); let s=0; [...mess.children].forEach(c=>{ const r=c.getBoundingClientRect(), cs=getComputedStyle(c); s+=r.height+parseFloat(cs.marginTop)+parseFloat(cs.marginBottom); }); return s*1.04; };
    const kopf=hoehe(kopfHTML), SEITE=1040, FUSS1=40, FUSS2=95;
    let liste=teile.slice();
    let h=[];
    const verteile=()=>{ h=liste.map((x,i)=>hoehe(kontrollAbschnitt(x,i))); let s1=[], s2=[], a=kopf, b=0;
      liste.forEach((x,i)=>{ if(!s2.length && a+h[i]<=SEITE-FUSS1) { s1.push(x); a+=h[i]; } else { s2.push(x); b+=h[i]; } });
      return {s1, s2, ok:b<=SEITE-FUSS2}; };
    let v=verteile();
    while(!v.ok){ const k=liste.map((x,i)=>i).reverse().find(i=>!liste[i].wichtig && !liste[i].extra && liste[i].app!=="sach" && liste[i].app!=="sach2");
      if(k!==undefined){ liste.splice(k,1); v=verteile(); continue; }
      const ex2=liste.map((x,i)=>i).filter(i=>liste[i].extra); if(ex2.length>1){ liste.splice(ex2[ex2.length-1],1); v=verteile(); continue; }
      // nichts Unwichtiges mehr: im größten Abschnitt eine Aufgabe weniger (mindestens 2 bleiben)
      let g=-1; liste.forEach((x,i)=>{ if(x.aufgaben.length>2 && (g<0 || h[i]/x.aufgaben.length*(x.aufgaben.length>3?1:1.5)>h[g]/liste[g].aufgaben.length*(liste[g].aufgaben.length>3?1:1.5))) g=i; });
      if(g<0){ // immer noch zu lang (große Bilder): ein ⭐-Thema weniger (eins bleibt), sonst den letzten Pflicht-Abschnitt vor den Sachaufgaben
        const ex=liste.map((x,i)=>i).filter(i=>liste[i].extra), pf=liste.map((x,i)=>i).filter(i=>!liste[i].extra && liste[i].app!=="sach" && liste[i].app!=="sach2");
        const weg=ex.length>1 ? ex[ex.length-1] : pf.length>3 ? pf[pf.length-1] : undefined; if(weg===undefined) break;
        liste.splice(weg,1); v=verteile(); continue; }
      liste[g]=Object.assign({}, liste[g], {aufgaben:liste[g].aufgaben.slice(0,-1)}); v=verteile(); }
    mess.remove(); if(warZu) host.classList.add("hide"); if(!druck) document.body.classList.remove("blattOffen");
    return {s1:v.s1, s2:v.s2, alle:liste}; }
  async function kontrolle(stufe, hj, opt){
    opt=opt||{}; await lade(); stil();
    const P=KONTROLLE[stufe+"-"+hj]; if(!P) return null;
    if(P[1].some(p=>p[0]==="sach")) await ladeSach();
    const kinder=opt.kinder && opt.kinder.length ? opt.kinder : null, V=kinder ? 1 : Math.max(1, Math.min(3, +opt.varianten||1)), VN="ABC";
    const vorher=window.Thema; window.Thema={hell:true}; let out="", loes="";
    try{
      const blaetter=kinder ? kinder.map(k=>({name:k.name, rows:k.rows})) : Array.from({length:V},(_,v)=>({var:V>1?VN[v]:""}));
      blaetter.forEach(bl=>{
        let teile=[]; P[1].forEach(([app,id,n,w])=>{ let t=null; try{ t=kontrollTeil(app,id,n); }catch(e){} if(t) teile.push(Object.assign(t,{app, wichtig:!!w})); });
        // ⭐ bis zu 2 eigene Schwachstellen – dafür fallen unwichtige Abschnitte weg; Sachaufgaben bleiben am Schluss
        let extra=[]; if(bl.rows){ extra=kontrollExtra(bl.rows, 2, stufe);
          for(let i=0;i<extra.length;i++){ const k=teile.map((x,j)=>j).reverse().find(j=>!teile[j].wichtig); if(k!==undefined) teile.splice(k,1); }
          const s=teile.findIndex(x=>x.app==="sach"||x.app==="sach2"); teile.splice(s<0?teile.length:s, 0, ...extra); }
        const titel=`📝 Lernkontrolle · ${P[0]}${bl.var?` · Blatt ${bl.var}`:""}`;
        const kopf=`<div class="fbKopf"><h3>${esc(titel)}</h3><div class="nm">Name: ${bl.name?`<b>${esc(bl.name)}</b>`:`<span class="fbLinie breit"></span>`} &nbsp; Datum: <span class="fbLinie"></span></div></div>
          <div class="fbIntro">Rechne in Ruhe. Was du nicht weißt, lässt du aus und machst weiter. Du hast etwa 25 Minuten.</div>`;
        const {s1, s2, alle}=kontrollSeiten(teile, kopf);
        let i=0; const abs=l=>l.map(x=>kontrollAbschnitt(x, i++)).join("");
        const gesamt=alle.reduce((s,x)=>s+x.aufgaben.length,0);
        out+=`<div class="seite fbSeite fbKontr">${kopf}<div class="fbKInhalt">${abs(s1)}</div><div class="fbFuss">Bitte umdrehen ➜</div></div>
          <div class="seite fbSeite fbKontr"><div class="fbKInhalt">${abs(s2)}</div>
          <div class="fbSelbst">So sicher war ich: <span>😀</span><span>🙂</span><span>😐</span> &nbsp; <span class="fbKPkt" style="font-size:16px;margin-left:20px">Punkte: ___ / ${gesamt}</span></div>
          <div class="fbFuss">MatheEule · Lernkontrolle${bl.var?" · Blatt "+bl.var:""}</div></div>`;
        if(opt.loesungen!==false){ let j=0;
          loes+=`<div class="seite fbSeite fbLoes"><div class="fbKopf"><h3>🔑 Lösungen und Auswertung</h3><div class="nm">${esc(P[0])}${bl.name?` · <b>${esc(bl.name)}</b>`:""}${bl.var?` · Blatt ${bl.var}`:""} · ${datum()}</div></div>
            <table class="fbKAus"><tr><th>Thema</th><th>Punkte</th><th>sicher</th><th>teils</th><th>noch nicht</th></tr>
            ${alle.map((x,k)=>`<tr><td>${k+1}. ${esc(x.extra?x.voll:x.titel)}${x.extra?" ⭐":""}</td><td>___ / ${x.aufgaben.length}</td><td>☐</td><td>☐</td><td>☐</td></tr>`).join("")}</table>
            <div class="klein">sicher: fast alles richtig · teils: etwa die Hälfte · noch nicht: kaum etwas richtig.${bl.name?" ⭐ = Thema aus den eigenen Fehlern der letzten Wochen.":""}</div>
            <div class="fbKLoes">${alle.map(x=>{ j++; return `<div><b>${j}. ${esc(x.titel.replace(/^⭐ /,""))}</b><ol type="a">${x.aufgaben.map(a=>`<li>${esc(a.loes)}</li>`).join("")}</ol></div>`; }).join("")}</div></div>`; }
      });
    } finally { window.Thema=vorher; }
    return out+loes;
  }
  return {bedarf, blattHTML, lade, tinte, klassenBlatt, DRUCK_APPS, DRUCK_TEILE, kontrolle, KONTROLLE};
})();
