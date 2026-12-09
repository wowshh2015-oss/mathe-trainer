// ===== 📄 Förderblatt (08.12.2026, Idee der Lehrkraft) =====
// Aus den Übungen und Tests eines Kindes: Wo „schwimmt" es? (Fehler wiederholen sich, Fehler im Test, mal richtig – mal falsch)
// Daraus ein Arbeitsblatt zum Ausdrucken (oder „Als PDF speichern"): 2–4 Themen, je ein „So geht es" und neue, ähnliche Aufgaben
// – gebaut von denselben Aufgaben-Bauern wie in den Trainern (groessen.js im Nur-Motor-Modus). Dazu eine Lösungsseite für die Lehrkraft.
// Alles wird im Browser der Lehrkraft berechnet – es werden keine Daten verschickt.
window.Foerder=(function(){
  const GR=["geld","laengen","gewichte","zahlen","geo","daten","schrift","kalender","sach2","strahl","stellen","paeckchen","maldurch","mix","zoo","blitz","turm"];
  const BASIS={einmaleins:"Einmaleins", einsdurcheins:"Geteilt-Aufgaben", plus:"Plus", minus:"Minus", zerlegen:"Zahlen zerlegen"};
  const APPNAME={geld:"Geld", laengen:"Längen", gewichte:"Gewichte", zahlen:"Zahlen", geo:"Formen und Körper", daten:"Daten und Zufall", schrift:"Schriftlich rechnen",
    kalender:"Kalender und Zeit", sach2:"Sachaufgaben", strahl:"Zahlenstrahl", stellen:"Stellenwerte", paeckchen:"Entdecker-Päckchen", maldurch:"Mal und Geteilt",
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
      if(!window.ZooKopf) await datei("groessen.js?v=20261209c");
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
  // ===== 09.12.2026: 🖨️ Arbeitsblatt für die ganze Klasse aus einer Übung (nur Themen-Trainer nach den Arbeitsheften, keine Spiele) =====
  const DRUCK_APPS=["zahlen","strahl","stellen","schrift","maldurch","paeckchen","geld","laengen","gewichte","kalender","geo","daten","sach2"];
  async function klassenBlatt(app, id, opt){
    opt=opt||{}; await lade(); stil();
    const n=Math.max(4, Math.min(30, +opt.anzahl||12)), V=Math.max(1, Math.min(4, +opt.varianten||1)), mitTipp=opt.tipp!==false;
    const vorher=window.Thema; window.Thema={hell:true}; const blaetter=[];
    try{ for(let v=0; v<V; v++){ const b=window.ZooKopf && ZooKopf.stufeBlatt ? ZooKopf.stufeBlatt(app, id, n) : null; if(b) blaetter.push(b); } }
    finally{ window.Thema=vorher; }
    if(!blaetter.length) return null;
    const titel=`${APPNAME[app]||app}: ${blaetter[0].name}`, VN="ABCD";
    let kind="", loes="";
    blaetter.forEach((b,v)=>{ let nr=0; const var_=V>1?` · Blatt ${VN[v]}`:"";
      kind+=`<div class="seite fbSeite">
        <div class="fbKopf"><h3>✏️ ${esc(titel)}${var_}</h3><div class="nm">Name: <span class="fbLinie breit"></span> &nbsp; Datum: <span class="fbLinie"></span></div></div>
        ${b.teile.map(x=>`${mitTipp&&x.tipp?`<div class="tipp"><b>💡 So geht es:</b> ${x.tipp}</div>`:""}
          <ol class="fbAufg" start="${nr+1}">${x.aufgaben.map(a=>{ nr++; return `<li>${a.html}</li>`; }).join("")}</ol>`).join("")}
        <div class="fbSelbst">So sicher bin ich: <span>😀</span><span>🙂</span><span>😐</span></div>
        <div class="fbFuss">MatheEule · Arbeitsblatt${var_}</div></div>`;
      nr=0;
      loes+=`<h4>${esc(titel)}${var_}</h4><ol start="1">${b.teile.map(x=>x.aufgaben.map(a=>{ nr++; return `<li>${esc(a.loes)}</li>`; }).join("")).join("")}</ol>`; });
    return kind+`<div class="seite fbSeite fbLoes"><div class="fbKopf"><h3>🔑 Lösungen</h3><div class="nm">für die Lehrkraft · ${datum()}</div></div>${loes}
      <div class="fbFuss">Aufgaben neu erzeugt – „Neue Zahlen“ ergibt ein anderes Blatt.</div></div>`;
  }
  return {bedarf, blattHTML, lade, tinte, klassenBlatt, DRUCK_APPS};
})();
