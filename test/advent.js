// ===== Adventskalender mit Weihnachtsbaum (04.12.2026, Wunsch der Lehrkraft) =====
// Vom 1. bis 24. Dezember: Jeden Tag öffnen 3 Übungsrunden (ab 5 richtigen Aufgaben, Tests zählen immer) ein Türchen.
// Hinter jedem Türchen hängt ein Schmuckstück für den eigenen Weihnachtsbaum, dazu ein kleines Rätsel (ohne Belohnung).
// Verpasste Türchen darf man nachholen: je 3 Runden ein Türchen – aber nie im Voraus (Runden von heute öffnen höchstens das Türchen von heute).
// Bis zum 6. Januar darf man noch nachholen, danach verschwindet der Kalender von selbst.
// Wie beim Tank und bei den Sternen wird alles aus den gespeicherten Runden berechnet. Nur „schon aufgemacht“ merkt sich das Gerät.
window.Advent=(function(){
  const LERN=["zerlegen","halbschriftlich","plus","minus","einmaleins","einsdurcheins","uhr","sach","geld","laengen","platz","gewichte","zahlen","geo","daten","schrift","kalender","mix","sach2","strahl","zoo","blitz","stellen","paeckchen","maldurch","expedition","einstufung"];
  const PRO_TUER=3;
  // Schmuck: k = Kugelfarbe (SVG), e = Emoji. 23 = Lichterkette, 24 = Stern auf der Spitze.
  const SCHMUCK=[null,
    {k:"#dc2626", n:"eine rote Kugel"}, {e:"🔔", n:"ein Glöckchen"}, {e:"⛄", n:"ein Schneemann"}, {e:"🍬", n:"ein Bonbon"},
    {k:"#f59e0b", n:"eine goldene Kugel"}, {e:"🧦", n:"ein Nikolaus-Strumpf"}, {e:"🎀", n:"eine Schleife"}, {e:"🍪", n:"ein Lebkuchenmann"},
    {k:"#2563eb", n:"eine blaue Kugel"}, {e:"🍭", n:"ein Lolli"}, {e:"🦌", n:"ein Rentier"}, {e:"🎁", n:"ein Geschenk"},
    {k:"#a855f7", n:"eine lila Kugel"}, {e:"❄️", n:"eine Schneeflocke"}, {e:"🍎", n:"ein roter Apfel"}, {e:"🕯️", n:"eine Kerze"},
    {k:"#e2e8f0", n:"eine Silberkugel"}, {e:"🧤", n:"warme Handschuhe"}, {e:"🎶", n:"Weihnachtsmusik"}, {k:"#ea580c", n:"eine orange Kugel"},
    {e:"🛷", n:"ein Schlitten"}, {e:"🍫", n:"ein Stück Schokolade"}, {e:"💡", n:"die Lichterkette"}, {e:"⭐", n:"der Stern für die Spitze"}];
  // Gemalter Schmuck der Lehrkraft (bilder/advent/s<n>.webp, 04.12.2026): Breite und Höhe der Bilder
  const BILD={1:[155,200],2:[155,200],3:[129,200],4:[200,129],5:[151,200],6:[143,200],7:[189,200],8:[155,200],9:[153,200],10:[126,200],11:[146,200],12:[164,200],13:[154,200],14:[165,200],15:[160,200],16:[95,200],17:[155,200],18:[200,200],19:[171,200],20:[156,200],21:[200,150],22:[147,200],24:[197,200]};
  const bildSrc=n=>"bilder/advent/s"+n+".webp";
  // Platz am Baum für Schmuck 1–22 (viewBox 200 × 240)
  const PLATZ=[null,[100,141],[86,76],[100,164],[70,118],[52,186],[130,118],[114,76],[140,141],[100,95],[148,186],[60,141],[90,118],[52,164],[80,95],[148,164],[80,141],[120,95],[76,164],[110,118],[100,186],[120,141],[124,164]];   // passend zum gemalten Baum (bilder/advent/baum.webp)
  // Reihenfolge der Türchen im Kalender (wie bei einem echten Kalender durcheinander)
  const ORDNUNG=[7,15,2,20,11,4,18,9,23,1,13,6,21,16,3,10,24,8,14,19,5,12,22,17];
  // Rätsel des Tages: [Frage, richtige Antwort, falsch, falsch]
  const RAETSEL=[null,
    ["Auf einem Teller liegen 4 Plätzchen. Du legst 3 dazu und isst 2 auf. Wie viele liegen jetzt auf dem Teller?","5","6","7"],
    ["Ein Schneemann hat 3 Knöpfe. Wie viele Knöpfe haben 5 Schneemänner zusammen?","15","8","12"],
    ["Heute ist der 3. Dezember. Wie viele Tage sind es noch bis zum 24. Dezember?","21","20","24"],
    ["Ein Rentier hat 4 Beine. Wie viele Beine haben 6 Rentiere?","24","10","20"],
    ["Ein Weihnachtsbaum hat 3 Reihen mit je 6 Kugeln. Wie viele Kugeln sind das?","18","9","12"],
    ["Ich denke mir eine Zahl und verdopple sie. Dann habe ich 30. Wie heißt meine Zahl?","15","60","13"],
    ["20 Plätzchen werden gerecht an 4 Kinder verteilt. Wie viele bekommt jedes Kind?","5","4","6"],
    ["Wie geht es weiter? 5, 10, 15, 20, …","25","30","21"],
    ["Eine Kerze brennt genau 1 Stunde. Wie viele Minuten sind das?","60","100","30"],
    ["Ein Geschenk kostet 7 €. Du bezahlst mit einem 10-€-Schein. Wie viel Geld bekommst du zurück?","3 €","4 €","17 €"],
    ["Ein Schlitten fährt um 16:00 Uhr los und kommt um 16:45 Uhr an. Wie lange dauert die Fahrt?","45 Minuten","1 Stunde","16 Minuten"],
    ["Lea hat 12 Sterne gebastelt, Ben doppelt so viele. Wie viele Sterne hat Ben?","24","14","6"],
    ["Wie viele Ecken haben 3 Dreiecke zusammen?","9","6","12"],
    ["Eine Lichterkette hat 50 Lämpchen. 8 sind kaputt. Wie viele leuchten?","42","48","58"],
    ["Welche Zahl fehlt? 7 + ___ = 15","8","7","22"],
    ["Ein Paar Handschuhe sind 2 Handschuhe. Wie viele Handschuhe sind 9 Paare?","18","11","9"],
    ["Wie geht es weiter? 2, 4, 8, 16, …","32","18","24"],
    ["In der ersten Kiste sind 6 Kugeln, in der zweiten 3 mehr. Wie viele Kugeln sind in beiden Kisten zusammen?","15","9","12"],
    ["Rechne: 100 − 35","65","75","55"],
    ["Eine Woche hat 7 Tage. Wie viele Tage haben 3 Wochen?","21","10","24"],
    ["Ein Paket wiegt 2 kg. Wie viel wiegen 4 solche Pakete?","8 kg","6 kg","2 kg"],
    ["Welche Zahl liegt genau in der Mitte zwischen 40 und 60?","50","45","55"],
    ["3 Kinder backen je 8 Plätzchen. Dann essen sie 4 auf. Wie viele Plätzchen bleiben übrig?","20","24","28"],
    ["Heute ist der 24. Dezember! Wie viele Türchen hat dein Adventskalender?","24","25","12"]];

  const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const p2=x=>String(x).padStart(2,"0");
  function jetzt(){ try{ if(window.ADVENT_HEUTE) return new Date(window.ADVENT_HEUTE); }catch(e){} return new Date(); }   // Test-Haken
  // Zeit des Kalenders: Dezember → dieses Jahr; 1.–6. Januar → Nachholzeit vom Vorjahr; sonst kein Kalender
  function saison(){
    const d=jetzt(), m=d.getMonth()+1, t=d.getDate();
    if(m===12) return {jahr:d.getFullYear(), tag:Math.min(24,t), nach:t>24};
    if(m===1 && t<=6) return {jahr:d.getFullYear()-1, tag:24, nach:true};
    return null;
  }
  function zaehlt(e){
    if(!e || !LERN.includes(e.app)) return false;
    if(e.modus==="Test" || e.app==="einstufung") return true;
    return (+e.richtig||0) >= (e.app==="halbschriftlich" ? 3 : 5);
  }
  // rows: alle Runden EINES Kindes
  function stand(rows){
    const s=saison(); if(!s) return null;
    const J=s.jahr, proTag={};
    (rows||[]).forEach(e=>{ if(!zaehlt(e)) return; const q=String(e.datum||"").split(".");
      if(q.length<3) return; const k=q[2]+q[1].padStart(2,"0")+q[0].padStart(2,"0"); proTag[k]=(proTag[k]||0)+1; });
    const h=jetzt(), hk=h.getFullYear()+p2(h.getMonth()+1)+p2(h.getDate());
    let offen=0, heute=0, kapHeute=0;
    const tage=[]; for(let d=1; d<=31; d++) tage.push([J+"12"+p2(d), Math.min(24,d)]);
    for(let d=1; d<=6; d++) tage.push([(J+1)+"01"+p2(d), 24]);
    tage.forEach(([k,kap])=>{ if(k>hk) return; const r=proTag[k]||0;
      offen=Math.min(kap, offen+Math.floor(r/PRO_TUER)); if(k===hk){ heute=r; kapHeute=kap; } });
    const fehlt = offen<s.tag ? PRO_TUER-(heute%PRO_TUER) : 0;
    return {jahr:J, tag:s.tag, nach:s.nach, offen, heute, fehlt, nachholen:Math.max(0, s.tag-offen-1)};
  }
  function key(name, J){ return "advent_"+String(name).trim().toLowerCase()+"_"+J; }
  function gesehen(name, J){ try{ return JSON.parse(localStorage.getItem(key(name,J))||"[]"); }catch(e){ return []; } }
  function merke(name, J, n){ const g=gesehen(name,J); if(!g.includes(n)) g.push(n); try{ localStorage.setItem(key(name,J), JSON.stringify(g)); }catch(e){} }

  // ===== Der Baum als SVG =====
  // haengt: Liste der Türchen-Nummern, deren Schmuck hängt; neu: Nummer, die gerade dazukommt (hüpft)
  function baumSVG(haengt, neu, gross){
    const h=new Set(haengt), licht=h.has(23), stern=h.has(24);
    let s=`<svg class="avBaum${stern?" leuchtet":""}" viewBox="0 0 200 240" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" role="img" aria-label="Weihnachtsbaum">
      <image href="bilder/advent/baum.webp" xlink:href="bilder/advent/baum.webp" x="0" y="0" width="200" height="240" preserveAspectRatio="xMidYMid meet"/>`;
    if(licht){ const kette=[[[80,84],[122,76]],[[62,128],[140,116]],[[45,176],[158,164]]];
      kette.forEach(([[x1,y1],[x2,y2]],j)=>{ s+=`<path d="M${x1} ${y1} Q100 ${Math.max(y1,y2)+14} ${x2} ${y2}" stroke="#78350f" stroke-width="1.2" fill="none"/>`;
        for(let i=0;i<=8;i++){ const t=i/8, x=(1-t)*(1-t)*x1+2*(1-t)*t*100+t*t*x2, y=(1-t)*(1-t)*y1+2*(1-t)*t*(Math.max(y1,y2)+14)+t*t*y2;
          s+=`<circle class="avLampe" style="animation-delay:${((i+j*3)%5)*.3}s" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.6" fill="${["#fde047","#fca5a5","#93c5fd","#86efac"][(i+j)%4]}"/>`; } }); }
    for(let n=1;n<=22;n++){ if(!h.has(n)) continue; const [x,y]=PLATZ[n], o=SCHMUCK[n], kl=n===neu?' class="avNeu"':"";
      if(BILD[n]){ const [bw,bh]=BILD[n], f=Math.min(23/bh, 26/bw), w=bw*f, hh=bh*f;
        s+=`<image${kl} href="${bildSrc(n)}" xlink:href="${bildSrc(n)}" x="${(x-w/2).toFixed(1)}" y="${(y-hh*0.42).toFixed(1)}" width="${w.toFixed(1)}" height="${hh.toFixed(1)}"/>`; continue; }
      if(o.k) s+=`<g${kl}><line x1="${x}" y1="${y-11}" x2="${x}" y2="${y-7}" stroke="#a16207" stroke-width="1.2"/><circle cx="${x}" cy="${y}" r="8" fill="${o.k}" stroke="rgba(0,0,0,.25)" stroke-width=".8"/><circle cx="${x-2.5}" cy="${y-2.6}" r="2.2" fill="#fff" opacity=".55"/></g>`;
      else s+=`<text${kl} x="${x}" y="${y+1}" font-size="15" text-anchor="middle" dominant-baseline="central">${o.e}</text>`; }
    s+= stern ? (()=>{ const [bw,bh]=BILD[24], w=38, hh=bh*38/bw; return `<image class="avSternBild${neu===24?' avNeu':''}" href="${bildSrc(24)}" xlink:href="${bildSrc(24)}" x="${100-w/2}" y="${(46-hh).toFixed(1)}" width="${w}" height="${hh.toFixed(1)}"/>`; })()
              : `<polygon points="100,16.0 104.7,26.8 116.4,27.7 107.5,35.2 110.3,46.6 100,40.5 89.7,46.6 92.5,35.2 83.6,27.7 95.3,26.8" fill="none" stroke="#fde68a" stroke-width="1.3" stroke-dasharray="3 2" opacity=".7"/>`;
    return s+`</svg>`;
  }
  function schmuckIcon(n){ const o=SCHMUCK[n]; return BILD[n] ? `<img class="avBild" src="${bildSrc(n)}" alt="">` : o.k ? `<span class="avKugel" style="background:${o.k}"></span>` : `<span>${o.e}</span>`; }

  // ===== Stil =====
  let stilDa=false;
  function stil(){
    if(stilDa) return; stilDa=true;
    const st=document.createElement("style");
    st.textContent=`
    .avBand{display:flex;align-items:center;gap:12px;margin:10px 0;padding:10px 14px;border-radius:16px;cursor:pointer;color:#fff;text-align:left;width:100%;font:inherit;
      background:linear-gradient(135deg,#7f1d1d,#14532d);border:2px solid #f59e0b;box-shadow:0 4px 14px rgba(0,0,0,.25)}
    .avBand .avMini{flex:none;width:58px;height:70px}
    .avBand .avMini svg{width:100%;height:100%}
    .avBand .avTx{flex:1;min-width:0;font-size:15px;line-height:1.35}
    .avBand .avTx b.t{display:block;font-size:17px;color:#fde68a}
    .avBand .avPf{font-size:26px;color:#fde68a}
    .avBand.warte{animation:avPuls 1.4s ease-in-out infinite}
    .avBadge{display:inline-block;background:#fde047;color:#7f1d1d;font-weight:800;border-radius:999px;padding:2px 9px;margin-left:6px;font-size:13px}
    .avPunkte{display:inline-flex;gap:4px;vertical-align:middle;margin-left:4px}.avPunkte i{width:11px;height:11px;border-radius:50%;background:rgba(255,255,255,.25);display:inline-block}.avPunkte i.an{background:#fde047}
    @keyframes avPuls{0%,100%{box-shadow:0 0 0 0 rgba(253,224,71,.7)}50%{box-shadow:0 0 0 8px rgba(253,224,71,0)}}
    .avOv{position:fixed;inset:0;z-index:4000;background:rgba(10,10,20,.82);overflow:auto;padding:16px 10px;display:flex;justify-content:center;align-items:flex-start}
    .avBox{background:linear-gradient(160deg,#3b0d0d,#0f2e1c);color:#fff7ed;border:3px solid #f59e0b;border-radius:22px;max-width:980px;width:100%;padding:16px 18px 18px;box-shadow:0 20px 60px rgba(0,0,0,.6)}
    .avBox h3{margin:0 0 4px;font-size:24px;color:#fde68a}
    .avBox .avUnter{margin:0 0 12px;font-size:15px;color:#fed7aa;line-height:1.4}
    .avHaupt{display:grid;grid-template-columns:minmax(200px,330px) 1fr;gap:16px;align-items:start}
    @media (max-width:700px){.avHaupt{grid-template-columns:1fr}.avBaumBox{max-width:260px;margin:0 auto}}
    .avBaumBox svg{width:100%;height:auto;display:block}
    .avBaumZahl{text-align:center;font-size:15px;color:#fde68a;margin-top:4px}
    .avTueren{display:grid;grid-template-columns:repeat(6,1fr);gap:8px}
    @media (max-width:520px){.avTueren{grid-template-columns:repeat(4,1fr)}}
    .avTuer{position:relative;aspect-ratio:1/1;border-radius:12px;border:2px solid rgba(253,230,138,.35);background:#7f1d1d;color:#fde68a;font:800 22px/1 system-ui,sans-serif;
      display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0;box-shadow:inset 0 0 0 3px rgba(0,0,0,.15)}
    .avTuer:nth-child(3n+2){background:#14532d}.avTuer:nth-child(4n+3){background:#1e3a8a}
    .avTuer.offen{background:#fff7ed!important;color:#7c2d12;border-color:#fde68a;font-size:28px}
    .avTuer.offen small{position:absolute;top:3px;left:6px;font-size:11px;color:#9a3412}
    .avTuer.bereit{background:#f59e0b!important;color:#7f1d1d;border-color:#fde047;animation:avPuls 1.2s ease-in-out infinite}
    .avTuer.bereit::after{content:"Tipp!";position:absolute;bottom:4px;font-size:11px}
    .avTuer.spaeter{opacity:.45}
    .avKugel{display:inline-block;width:.85em;height:.85em;border-radius:50%;box-shadow:inset -3px -3px 0 rgba(0,0,0,.2),inset 2px 2px 0 rgba(255,255,255,.35)}
    .avHinweis{min-height:22px;margin:10px 0 0;font-size:15px;color:#fde68a}
    .avZu{margin-top:14px;background:#f59e0b;color:#3b0d0d;border:0;border-radius:12px;padding:10px 22px;font:700 16px system-ui,sans-serif;cursor:pointer}
    .avAuf{position:fixed;inset:0;z-index:4100;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;padding:14px}
    .avAuf .avKarte{background:#fff7ed;color:#3b0d0d;border:4px solid #f59e0b;border-radius:22px;max-width:460px;width:100%;padding:18px;text-align:center;animation:avAuf .45s ease-out}
    .avAuf .avGross{font-size:68px;line-height:1.1;margin:4px 0}.avAuf .avGross .avKugel{width:64px;height:64px}
    .avAuf h4{margin:0;font-size:21px;color:#9a3412}
    .avAuf .avR{background:#fde68a;border-radius:14px;padding:12px;margin-top:12px;text-align:left}
    .avAuf .avR p{margin:0 0 8px;font-size:16px;line-height:1.4}
    .avAuf .avWahl{display:flex;gap:8px;flex-wrap:wrap}.avAuf .avWahl button{flex:1;min-width:80px;border:2px solid #b45309;background:#fff;color:#3b0d0d;border-radius:10px;padding:9px;font:700 17px system-ui,sans-serif;cursor:pointer}
    .avAuf .avWahl button.ja{background:#22c55e;border-color:#15803d;color:#fff}.avAuf .avWahl button.nein{background:#fecaca;border-color:#dc2626}
    .avAuf .avRx{min-height:20px;margin-top:6px;font-weight:700}
    .avAuf .avOk{margin-top:14px;background:#15803d;color:#fff;border:0;border-radius:12px;padding:11px 24px;font:700 17px system-ui,sans-serif;cursor:pointer}
    @keyframes avAuf{0%{transform:scale(.4) rotateY(80deg);opacity:0}100%{transform:none;opacity:1}}
    .avNeu{animation:avHuepf 1s ease-out 2;transform-box:fill-box;transform-origin:center}
    @keyframes avHuepf{0%{transform:scale(.2)}50%{transform:scale(1.6)}100%{transform:scale(1)}}
    .avLampe{animation:avBlink 1.5s ease-in-out infinite alternate}
    @keyframes avBlink{from{opacity:.35}to{opacity:1}}
    .avBaum.leuchtet .avStern{filter:drop-shadow(0 0 6px #fde047)}
    .avTuer .avBild{height:70%;width:auto;max-width:80%;object-fit:contain}
    @media (prefers-reduced-motion:reduce){.avBand.warte,.avTuer.bereit,.avLampe,.avNeu{animation:none}}`;
    // Das helle Design (hell.js) soll den Kalender nicht umfärben: alle Regeln tragen .bleibDunkel, die Wurzeln die Klasse
    st.textContent=st.textContent.replace(/(^|[{}])(\s*)([^{}@]+?)\{/g, (m,a,ws,sel)=>{
      if(/^\s*(\d|from|to)(?![\w-])/.test(sel)) return m;
      return a+ws+sel.split(",").map(x=>{ x=x.trim(); return /^\.(avBand|avOv|avAuf)(?![\w-])/.test(x) ? ".bleibDunkel"+x : ".bleibDunkel "+x; }).join(",")+"{"; });
    document.head.appendChild(st);
  }

  // ===== Band auf der Startseite =====
  let NAME="", ROWS=[];
  function bandHTML(rows, name){
    const s=stand(rows); if(!s) return "";
    stil(); NAME=name; ROWS=rows;
    const g=gesehen(name, s.jahr).filter(n=>n<=s.offen), warten=s.offen-g.length;
    let tx;
    if(warten>0) tx=`<b>${warten===1?"Ein Türchen wartet":warten+" Türchen warten"} auf dich!</b> Tippe hier und öffne ${warten===1?"es":"sie"}.`;
    else if(s.offen>=24) tx=`🎉 Alle 24 Türchen sind offen – dein Baum leuchtet! Frohe Weihnachten!`;
    else if(s.offen<s.tag) tx=`Heute: ${punkte(s.heute%PRO_TUER)} – noch <b>${s.fehlt} ${s.fehlt===1?"Runde":"Runden"}</b> bis zum nächsten Türchen.`+
      (s.nachholen>0?` <small>(Verpasste Türchen kannst du nachholen: je ${PRO_TUER} Runden eins.)</small>`:"");
    else tx=s.nach ? `Alle Türchen sind offen ✅` : `✅ Dein Türchen für heute ist offen. Morgen wartet Türchen ${s.tag+1}!`;
    return `<button type="button" class="avBand bleibDunkel${warten>0?" warte":""}" data-advent="1"><span class="avMini">${baumSVG(g.filter(n=>n<=s.offen))}</span>
      <span class="avTx"><b class="t">🎄 Mein Adventskalender${warten>0?`<span class="avBadge">${warten} NEU</span>`:""}</b>${tx}</span><span class="avPf">›</span></button>`;
  }
  function punkte(n){ let s='<span class="avPunkte">'; for(let i=0;i<PRO_TUER;i++) s+=`<i class="${i<n?"an":""}"></i>`; return s+"</span>"; }
  function verbinde(wurzel){ (wurzel||document).querySelectorAll("[data-advent]").forEach(b=>{ if(b._av) return; b._av=true; b.addEventListener("click", ()=>oeffne()); }); }

  // ===== Der Kalender =====
  function oeffne(rows, name){
    rows=rows||ROWS; name=name||NAME; const s=stand(rows); if(!s) return; stil();
    const alt=document.querySelector(".avOv"); if(alt) alt.remove();
    const ov=document.createElement("div"); ov.className="avOv bleibDunkel"; document.body.appendChild(ov);
    let neu=0;
    function zeichne(hinweis){
      const g=gesehen(name, s.jahr).filter(n=>n<=s.offen), offen=new Set(g);
      const tuer=n=>{
        if(offen.has(n)) return `<button class="avTuer offen" data-n="${n}" title="Türchen ${n}"><small>${n}</small>${schmuckIcon(n)}</button>`;
        if(n<=s.offen) return `<button class="avTuer bereit" data-n="${n}">${n}</button>`;
        return `<button class="avTuer${n>s.tag?" spaeter":""}" data-n="${n}">${n}</button>`; };
      const wartet=s.offen-g.length;
      ov.innerHTML=`<div class="avBox"><h3>🎄 Mein Adventskalender</h3>
        <p class="avUnter">Jeden Tag öffnen <b>${PRO_TUER} Übungsrunden</b> ein Türchen – dahinter hängt ein neuer Schmuck für deinen Baum. Verpasste Türchen kannst du nachholen. Am 24. leuchtet der Stern!</p>
        <div class="avHaupt"><div class="avBaumBox">${baumSVG(g, neu)}<div class="avBaumZahl">${g.length} von 24 Schmuckstücken</div></div>
          <div><div class="avTueren">${ORDNUNG.map(tuer).join("")}</div>
          <div class="avHinweis">${hinweis || (wartet>0 ? `✨ Tippe auf das leuchtende Türchen!` : s.offen>=24 ? `🎉 Alle Türchen sind offen. Frohe Weihnachten!` : s.offen<s.tag ? `Heute: ${punkte(s.heute%PRO_TUER)} noch ${s.fehlt} ${s.fehlt===1?"Runde":"Runden"} bis zum nächsten Türchen.` : s.nach ? "Alle Türchen sind offen ✅" : `✅ Für heute ist alles offen. Morgen wartet Türchen ${s.tag+1}!`)}</div></div></div>
        <button class="avZu">Schließen</button></div>`;
      neu=0;
      ov.querySelector(".avZu").addEventListener("click", ()=>{ ov.remove(); auffrischen(); });
      ov.querySelectorAll(".avTuer").forEach(b=>b.addEventListener("click", ()=>{
        const n=+b.dataset.n;
        if(offen.has(n)) return zeige(n, false);
        if(n<=s.offen){ merke(name, s.jahr, n); neu=n; zeichne(); zeige(n, true); return; }
        if(n>s.tag) return zeichne(`🔒 Türchen ${n} darfst du erst am ${n}. Dezember öffnen. Nicht schummeln! 😉`);
        zeichne(`Für Türchen ${n} fehlen dir noch <b>${s.fehlt} ${s.fehlt===1?"Runde":"Runden"}</b>. Jede Übungsrunde zählt (ab 5 richtigen Aufgaben).`);
      }));
    }
    ov.addEventListener("click", e=>{ if(e.target===ov){ ov.remove(); auffrischen(); } });
    zeichne();
  }
  // Ein Türchen aufmachen: Schmuck groß zeigen + Rätsel des Tages
  function zeige(n, frisch){
    const o=SCHMUCK[n], r=RAETSEL[n], wahl=[r[1],r[2],r[3]].sort(()=>Math.random()-.5);
    const a=document.createElement("div"); a.className="avAuf bleibDunkel";
    a.innerHTML=`<div class="avKarte"><h4>${frisch?"🎉 ":""}Türchen ${n}</h4>
      <div class="avGross">${BILD[n]?`<img src="${bildSrc(n)}" alt="" style="height:110px;width:auto">`:o.k?`<span class="avKugel" style="background:${o.k}"></span>`:o.e}</div>
      <div style="font-size:17px">${frisch?"Für deinen Baum: ":""}<b>${esc(o.n.charAt(0).toUpperCase()+o.n.slice(1))}</b>${n===24?" – jetzt leuchtet dein Baum! 🌟":n===23?" – sie blinkt in vielen Farben!":""}</div>
      <div class="avR"><p>🧩 <b>Rätsel des Tages:</b> ${esc(r[0])}</p><div class="avWahl">${wahl.map(w=>`<button>${esc(w)}</button>`).join("")}</div><div class="avRx"></div></div>
      <button class="avOk">${frisch?"Aufhängen! 🎄":"Schließen"}</button></div>`;
    document.body.appendChild(a);
    a.querySelectorAll(".avWahl button").forEach(b=>b.addEventListener("click", ()=>{
      const ok=b.textContent===r[1];
      b.classList.add(ok?"ja":"nein");
      a.querySelector(".avRx").textContent = ok ? "Richtig! Super gerechnet! ⭐" : "Nicht ganz – versuch es noch einmal!";
      if(ok) a.querySelectorAll(".avWahl button").forEach(x=>x.disabled=true);
    }));
    a.querySelector(".avOk").addEventListener("click", ()=>{ a.remove();
      if(frisch){ const b=document.querySelector(".avOv .avBaumBox"); if(b && b.getBoundingClientRect().top<0) b.scrollIntoView({behavior:"smooth", block:"start"}); } });   // auf dem Handy: den Baum zeigen, an dem der Schmuck gerade hängt
  }
  // Band auf der Startseite nach dem Schließen neu zeichnen (Zahl der wartenden Türchen)
  function auffrischen(){
    document.querySelectorAll("[data-advent]").forEach(b=>{ const t=document.createElement("div"); t.innerHTML=bandHTML(ROWS, NAME); const n=t.firstElementChild;
      if(n){ b.replaceWith(n); verbinde(n.parentNode); } });
  }

  // ===== Für die Lehrkraft: der Klassen-Weihnachtsbaum (ohne Namen, ohne Rangliste) =====
  // alle: Runden aller Kinder (mit name), namen: Kinder der Klasse (oder null = alle)
  function klasse(alle, namen){
    const pro={};
    (alle||[]).forEach(e=>{ if(!e.name || /^zz/i.test(e.name) || (namen && !namen.includes(e.name))) return; (pro[e.name]=pro[e.name]||[]).push(e); });
    const liste=namen ? namen.slice() : Object.keys(pro);
    let summe=0, heuteFertig=0, alleOffen=0; const s0=saison();
    liste.forEach(n=>{ const s=stand(pro[n]||[]); if(!s) return; summe+=s.offen; if(s.offen>=s.tag) heuteFertig++; if(s.offen>=24) alleOffen++; });
    return {kinder:liste.length, summe, heuteFertig, alleOffen, tag:s0?s0.tag:0, ziel:Math.round(liste.length*24*2/3), aktiv:!!s0};
  }
  function klassenBaumSVG(summe, ziel){
    const n=Math.min(summe, 600), voll=summe>=ziel;
    let s=`<svg viewBox="0 0 200 240" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" style="width:100%;height:100%">
      <image href="bilder/advent/baum.webp" xlink:href="bilder/advent/baum.webp" x="0" y="0" width="200" height="240" preserveAspectRatio="xMidYMid meet"/>`;
    let z=12345; const rnd=()=>{ z=(z*1103515245+12345)%2147483648; return z/2147483648; };
    const farben=["#fde047","#fca5a5","#93c5fd","#86efac","#f0abfc","#fdba74"];
    for(let i=0, v=0; i<n && v<20000; v++){
      const x=20+rnd()*160, y=38+rnd()*160;
      const innen=y>=40 && y<=196 && Math.abs(x-100)<(y-30)*0.45;
      if(!innen) continue;
      s+=`<circle class="avLampe" style="animation-delay:${(i%7)*.25}s" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${summe>300?2:2.6}" fill="${farben[i%6]}"/>`; i++; }
    s+=`<polygon class="avStern" points="100,12.0 105.9,25.5 120.5,26.6 109.4,36.0 112.9,50.3 100,42.6 87.1,50.3 90.6,36.0 79.5,26.6 94.1,25.5" fill="${voll?"#fde047":"none"}" stroke="#fde047" stroke-width="1.5" ${voll?'style="filter:drop-shadow(0 0 6px #fde047)"':'stroke-dasharray="3 2"'}/>`;
    return s+"</svg>";
  }
  function klasseHTML(alle, namen){
    stil(); const k=klasse(alle, namen);
    if(!k.aktiv) return `<div style="padding:5vh;font-size:3vh">Der Adventskalender läuft vom 1. Dezember bis zum 6. Januar.</div>`;
    const proz=Math.min(100, Math.round(k.summe/Math.max(1,k.ziel)*100));
    return `<div style="display:flex;gap:4vw;align-items:center;justify-content:center;flex:1;padding:2vh 3vw;min-height:0">
      <div style="height:min(72vh,48vw);aspect-ratio:200/240;flex:none">${klassenBaumSVG(k.summe, k.ziel)}</div>
      <div style="font-size:clamp(15px,min(3vh,2.2vw),34px);flex:1;min-width:0;max-width:46vw;line-height:1.5">
        <div>💡 Jedes geöffnete Türchen ist ein Licht an unserem Baum.</div>
        <div style="font-size:1.6em;color:#fde047;font-weight:800;margin:1.5vh 0">${k.summe} ${k.summe===1?"Licht":"Lichter"}</div>
        <div>🎯 Klassenziel: <b>${k.ziel}</b> Lichter – dann leuchtet der Stern ⭐</div>
        <div style="background:#1e293b;border-radius:999px;height:3vh;margin:1.5vh 0;overflow:hidden"><div style="height:100%;width:${proz}%;background:linear-gradient(90deg,#f59e0b,#fde047)"></div></div>
        <div>✅ Heute haben <b>${k.heuteFertig} von ${k.kinder}</b> Kindern ihr Türchen geöffnet.</div>
        ${k.alleOffen?`<div>🌟 ${k.alleOffen} ${k.alleOffen===1?"Kind hat":"Kinder haben"} schon alle 24 Türchen!</div>`:""}</div></div>`;
  }
  return {stand, bandHTML, verbinde, oeffne, baumSVG, klasse, klasseHTML, PRO_TUER, _saison:saison};
})();
