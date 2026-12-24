// ===== 24.12.2026: Kapitäne der Mathe-Expedition (Idee und Bilder von der Lehrkraft) =====
// Figur aus 8 Kindern, 12 Sachen für Münzen, 9 Sachen nur durch den Rang. Ränge gibt es NUR fürs Lernen (Stationen, Inseln, Große Fahrt), nie für Münzen.
// Maße: Leinwand 1024 × 1536; p = [x, y, Breite, Höhe] je Figur k1…k8 (ein Eintrag = für alle gleich). Bilder: bilder/expedition/kap_….webp (gebaut mit Expedition-Bilder/kapitaene_bauen.py)
window.Kap=(function(){
  const B="bilder/expedition/kap_", FIGUREN=["k1","k2","k3","k4","k5","k6","k7","k8"], MAEDCHEN=["k1","k3","k5","k7"];
  const DINGE={
    "bandana":{"n":"Bandana","platz":"Kopf","z":50,"rang":0,"preis":30,"bunt":1,"p":[[370,148,361,264],[376,152,347,264],[364,149,370,264],[367,148,369,264],[380,148,336,264],[373,148,354,264],[383,148,329,264],[374,148,350,264]]},
    "strohhut":{"n":"Strohhut","platz":"Kopf","z":50,"rang":0,"preis":40,"bunt":1,"p":[[293,78,438,225],[302,82,420,225],[286,79,449,225],[289,78,446,225],[309,78,407,225],[298,78,429,225],[313,78,398,225],[300,78,424,225]]},
    "schal":{"n":"Schal","platz":"Hals","z":30,"rang":0,"preis":40,"bunt":1,"p":[[418,457,189,248],[418,457,189,248],[418,457,189,248],[418,457,189,248],[418,457,189,248],[418,457,189,248],[405,470,215,248],[418,457,189,248]]},
    "bommel":{"n":"Bommelmütze","platz":"Kopf","z":50,"rang":0,"preis":50,"bunt":1,"p":[[365,13,294,290],[371,17,282,290],[359,14,301,290],[362,13,300,290],[375,13,273,290],[368,13,288,290],[378,13,267,290],[369,13,285,290]]},
    "sonnenbrille":{"n":"Sonnenbrille","platz":"Augen","z":40,"rang":0,"preis":60,"bunt":1,"p":[[414,310,196,82],[414,314,196,82],[412,311,196,82],[414,310,196,82],[414,310,196,82],[414,310,196,82],[414,310,196,82],[414,310,196,82]]},
    "augenklappe":{"n":"Augenklappe","platz":"Augen","z":40,"rang":0,"preis":60,"bunt":0,"p":[[405,280,215,105],[405,284,215,105],[403,281,215,105],[405,280,215,105],[405,280,215,105],[405,280,215,105],[405,280,215,105],[405,280,215,105]]},
    "suedwester":{"n":"Südwester","platz":"Kopf","z":50,"rang":0,"preis":70,"bunt":1,"p":[[324,86,375,212],[332,90,360,212],[318,87,385,212],[321,86,383,212],[338,86,349,212],[328,86,368,212],[341,86,341,212],[330,86,364,212]]},
    "laterne":{"n":"Laterne","platz":"Deck","z":60,"rang":0,"preis":80,"bunt":0,"p":[[771,1106,162,334]]},
    "schiffer":{"n":"Schiffermütze","platz":"Kopf","z":50,"rang":0,"preis":90,"bunt":1,"p":[[354,95,317,210],[360,99,304,210],[348,96,325,210],[350,95,323,210],[365,95,294,210],[357,95,310,210],[368,95,288,210],[358,95,307,210]]},
    "seesack":{"n":"Seesack","platz":"Deck","z":60,"rang":0,"preis":90,"bunt":1,"p":[[749,1106,207,334]]},
    "globus":{"n":"Globus","platz":"Deck","z":60,"rang":0,"preis":110,"bunt":0,"p":[[737,1106,230,334]]},
    "rucksack":{"n":"Rucksack","platz":"Rücken","z":10,"rang":0,"preis":120,"bunt":1,"p":[[389,482,246,237]]},
    "halstuch":{"n":"Matrosen-Halstuch","platz":"Hals","z":30,"rang":2,"preis":0,"bunt":1,"p":[[421,483,182,174]]},
    "matrosenmuetze":{"n":"Matrosenmütze","platz":"Kopf","z":50,"rang":3,"preis":0,"bunt":0,"p":[[366,147,312,205],[372,151,299,205],[360,148,320,205],[363,147,318,205],[377,147,290,205],[369,147,306,205],[380,147,284,205],[371,147,302,205]]},
    "pfeife":{"n":"Bootsmannspfeife","platz":"Hals","z":30,"rang":4,"preis":0,"bunt":0,"p":[[440,487,145,194]]},
    "fernrohr":{"n":"Fernrohr","platz":"Deck","z":60,"rang":5,"preis":0,"bunt":0,"p":[[716,1159,272,281]]},
    "sextant":{"n":"Sextant","platz":"Deck","z":60,"rang":6,"preis":0,"bunt":0,"p":[[716,1115,272,325]]},
    "epauletten":{"n":"Epauletten","platz":"Schultern","z":20,"rang":7,"preis":0,"bunt":0,"p":[[377,481,270,76]]},
    "kapitaensmuetze":{"n":"Kapitänsmütze","platz":"Kopf","z":50,"rang":8,"preis":0,"bunt":0,"p":[[353,101,319,203],[359,105,306,203],[347,102,327,203],[349,101,325,203],[364,101,296,203],[356,101,312,203],[367,101,290,203],[357,101,309,203]]},
    "zweispitz":{"n":"Admiralshut","platz":"Kopf","z":50,"rang":9,"preis":0,"bunt":0,"p":[[303,93,419,218],[311,97,402,218],[295,94,429,218],[298,93,427,218],[317,93,389,218],[307,93,410,218],[322,93,381,218],[309,93,406,218]]},
    "umhang":{"n":"Admiralsmantel","platz":"Schultern","z":-1,"rang":9,"preis":0,"bunt":1,"p":[[172,482,680,615]]}
  };
  // [Name Junge, Name Mädchen, Bedingung]
  const RAENGE=[null,["Schiffsjunge","Schiffsmädchen","zum Start"],["Leichtmatrose","Leichtmatrosin","5 Stationen schaffen"],["Matrose","Matrosin","15 Stationen schaffen"],["Bootsmann","Bootsfrau","eine Insel ganz erkunden"],
    ["Steuermann","Steuerfrau","3 Inseln ganz erkunden"],["Navigator","Navigatorin","alle 5 Inseln erkunden"],["Erster Offizier","Erste Offizierin","alle 5 Inseln und ein Gold-Siegel der Großen Fahrt"],
    ["Kapitän","Kapitänin","alle 5 Inseln zum zweiten Mal erkunden"],["Admiral","Admiralin","alle 5 Inseln zum dritten Mal und 3 Gold-Siegel"]];
  // l = {stationen, inseln, runden (so oft sind ALLE Inseln ganz erkundet), gold (Zahl der Gold-Siegel)} → höchster erreichter Rang
  function rang(l){ const ok=[0,1,l.stationen>=5,l.stationen>=15,l.inseln>=1,l.inseln>=3,l.inseln>=5,l.inseln>=5&&l.gold>=1,l.runden>=2,l.runden>=3&&l.gold>=3]; let r=1; for(let i=2;i<=9;i++) if(ok[i]) r=i; return r; }
  // Weg zum nächsten Rang: [geschafft, nötig, Text]
  function weg(r,l){ return [null,[l.stationen,5,"Stationen"],[l.stationen,15,"Stationen"],[l.inselBest,10,"Stationen auf einer Insel"],[l.inseln,3,"Inseln"],[l.inseln,5,"Inseln"],[l.gold,1,"Gold-Siegel"],[l.zweite,5,"Inseln in der 2. Reise"],[l.dritte+Math.min(3,l.gold),8,"Inseln in der 3. Reise und Gold-Siegel"],null][r]; }
  // g = geschaffte Stationen je Insel, gold = Zahl der Gold-Siegel → Lernzahlen für rang() und weg() (Expedition und Klassenübersicht rechnen damit gleich)
  function lern(g,gold,je=10){ const mind=n=>g.filter(x=>x>=n*je).length;
    return {stationen:g.reduce((a,b)=>a+b,0), inseln:mind(1), inselBest:Math.min(je,Math.max(...g)), runden:Math.floor(Math.min(...g)/je), gold, zweite:mind(2), dritte:mind(3)}; }
  const name=(r,f)=>RAENGE[r][MAEDCHEN.includes(f)?1:0];
  // weiche Trennstellen für schmale Felder
  const trenn=s=>s.replace(/(Schiffs|Leicht|Boots|Steuer|Navi|Sonnen|Augen|Bommel|Schiffer|Kapitäns|Admirals|Epau|Matrosen|manns)(?=[a-zäöü])/g,"$1\u00ad");
  const pro=(v,g)=>(v/g*100).toFixed(2)+"%";
  // k = {f:"k1", an:["strohhut",…], farbe:{strohhut:90}} → Figur mit Sachen (füllt die Breite des umgebenden Elements)
  function bild(k){ const i=FIGUREN.indexOf(k.f), an=(k.an||[]).filter(x=>DINGE[x]);
    const lagen=an.map(id=>{ const d=DINGE[id], q=d.p[i]||d.p[0], h=(k.farbe||{})[id]; return [d.z,`<img src="${B}${id}.webp" alt="" style="left:${pro(q[0],1024)};top:${pro(q[1],1536)};width:${pro(q[2],1024)};height:${pro(q[3],1536)}${h?`;filter:hue-rotate(${+h}deg)`:""}">`]; });
    lagen.push([0,`<img src="${B}${k.f}.webp" alt="" style="left:0;top:0;width:100%;height:100%">`]);
    return `<div class="kapF">${lagen.sort((a,b)=>a[0]-b[0]).map(x=>x[1]).join("")}</div>`; }
  const kopf=k=>`<span class="kapK">${bild(Object.assign({},k,{an:(k.an||[]).filter(x=>DINGE[x]&&DINGE[x].platz!=="Deck"&&x!=="umhang")}))}</span>`;
  // Sache an- oder ausziehen (je Platz nur eine)
  function wechsle(k,id){ const an=k.an||[]; return Object.assign({},k,{an:an.includes(id)?an.filter(x=>x!==id):an.filter(x=>DINGE[x]&&DINGE[x].platz!==DINGE[id].platz).concat(id)}); }
  const st=document.createElement("style"); st.textContent=`
  .kapF{position:relative;width:100%;aspect-ratio:2/3} .kapF img{position:absolute;display:block;max-width:none}
  .kapK{position:relative;display:inline-block;width:64px;aspect-ratio:1;border-radius:50%;overflow:hidden;background:#cfeaf3;border:3px solid #d4a64a;vertical-align:middle} .kapK .kapF{position:absolute;width:210%;left:-55%;top:-14%}
  .kapDeck{position:relative;border-radius:16px;overflow:hidden;border:4px solid #e9d29a;background:linear-gradient(#a9dcee,#fdf0cf 58%,#4aa3bd 58%,#5cb6c6 76%,#8c5a30 76%,#c98a4b 77.5%,#b5763a)}
  .kapDeck>.sch{position:absolute;width:52%;left:-4%;top:29%;opacity:.92} .kapDeck .kapF{width:86%;margin:-2% auto 3%} .kapDeck:after{content:"";position:absolute;left:24%;right:24%;bottom:4.5%;height:4%;background:radial-gradient(closest-side,rgba(60,25,5,.5),transparent)} .kapDeck .kapF{z-index:1}
  .kapDeck>.rg{position:absolute;right:3%;top:2%;width:23%;z-index:2;filter:drop-shadow(0 2px 3px rgba(0,0,0,.35))}
  .kajuete{display:grid;grid-template-columns:minmax(0,270px) minmax(0,1fr);gap:14px;align-items:start} .kajuete .links{position:sticky;top:8px}
  .kajuete h3{margin:14px 0 8px;font-size:17px;color:var(--blau)} .kajuete h3:first-child{margin-top:0}
  .kapReihe{display:grid;grid-template-columns:repeat(4,1fr);gap:8px} .kapReihe button,.kapDing,.kapFarben button{background:#fffaf0;border:3px solid #e3c98f;border-radius:14px;box-shadow:none;text-shadow:none;color:var(--text);padding:4px;font-size:13px;line-height:1.2}
  .kapReihe button{overflow:hidden} .kapReihe .kapF{transform:scale(1.18)} .kapReihe .kapK{width:100%;max-width:92px;border:0} .kapReihe button.an,.kapDing.an,.kapFarben button.an{border-color:#0e7490;box-shadow:0 0 0 3px rgba(14,116,144,.3)}
  .kapDinge{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:8px} .kapDing{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:flex-start} .kapDing img.d{width:100%;height:66px;object-fit:contain;display:block}
  .kapDing{hyphens:manual;min-width:0} .kapDing small{display:block;font-weight:700;color:#8a5a12;margin-top:2px;font-size:12px} .kapDing.rz img.d{filter:grayscale(1) opacity(.5)} .kapDing.probe{border-color:#d97706;border-style:dashed} .kapDing .rgk{position:absolute;right:-5px;top:-7px;width:32px}
  .kapFarben{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin-top:8px} .kapFarben button{width:52px;height:52px;padding:3px} .kapFarben img{width:100%;height:100%;object-fit:contain;display:block}
  .kapRaenge{display:grid;grid-template-columns:repeat(9,1fr);gap:4px} .kapRaenge div{text-align:center;font-size:11px;font-weight:700;line-height:1.1;hyphens:manual} .kapRaenge img{width:100%;max-width:64px;display:block;margin:0 auto 2px} .kapRaenge .zu{color:#a08868} .kapRaenge .zu img{filter:grayscale(1) opacity(.35)}
  .kapBand{display:flex;align-items:center;gap:12px;margin-top:10px;background:#fdf2dc;border:2px solid #f0dcae;border-radius:16px;padding:8px 12px;width:100%;text-align:left;color:var(--text);box-shadow:none;text-shadow:none;font-size:15px;font-weight:600} .kapBand .kapK{width:84px;flex:none} .kapBand>img{width:52px;flex:none} .kapBand .t{flex:1;min-width:0} .kapBand b{font-size:18px;color:var(--blau)} .kapBand .balken{margin:5px 0 0}
  .meinSchiff .kapK{position:absolute;left:-14%;top:34%;width:46%;border-width:2px}
  #kapFest{position:fixed;inset:0;z-index:3000;background:rgba(25,45,65,.72);display:flex;align-items:center;justify-content:center;padding:14px;overflow:auto} #kapFest>div{background:var(--card);border:4px solid var(--rahmen);border-radius:22px;padding:16px;max-width:400px;width:100%;text-align:center;margin:auto} #kapFest .kapDeck{max-width:210px;margin:0 auto 10px}
  @media (max-width:620px){ .kajuete{grid-template-columns:1fr} .kajuete .links{position:static} .kajuete .kapDeck{max-width:230px;margin:0 auto} .kapRaenge{grid-template-columns:repeat(5,1fr)} .kapBand>img{width:40px} .kapBand .kapK{width:66px} }`;
  document.head.appendChild(st);
  return {B, FIGUREN, DINGE, RAENGE, lern, rang, weg, name, bild, kopf, wechsle, trenn};
})();
