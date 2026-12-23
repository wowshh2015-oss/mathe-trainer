// ===== 23.12.2026: Kompetenzprofil je Kind und „Unterricht für morgen" (Lehrerseite) =====
// Rechnet nur mit den Ergebnissen, die lehrer.html schon geladen hat. Nichts wird gespeichert oder verschickt.
// Kompetenzprofil: alle Aufgaben der letzten 6 Wochen aus ALLEN Trainern und Spielen, sortiert nach den Themen des Lernstandstests (lernstand.js).
// Unterricht für morgen: das Thema, bei dem gerade die meisten Kinder Mühe haben – mit Ablauf, Aufgaben für die Tafel und Kindern zum Hingehen.
window.Profil=(function(){
  const T=()=>Lernstand.THEMEN, L=()=>Lernstand.LEITIDEEN;
  const APP={plus:"plusminus", minus:"plusminus", einmaleins:"malgeteilt", einsdurcheins:"malgeteilt", maldurch:"malgeteilt", zerlegen:"zerlegen", platz:"zerlegen", halbschriftlich:"rechenwege",
    schrift:"schriftlich", sach:"sach", sach2:"sach", geld:"geld", laengen:"laengen", gewichte:"gewichte", uhr:"uhr", kalender:"uhr", geo:"formen", daten:"daten",
    zahlen:"zahlraum", strahl:"zahlraum", strahl100:"zahlraum", stellen:"zahlraum", paeckchen:"muster"};
  // Aufgabenart (Kürzel aus groessen.js, auch in Zoo, Blitz, Turm, Expedition) → Thema
  const ART=[[/^zw_(reihe|umkehr)$/,"malgeteilt"],[/^zw_zerlegen$/,"zerlegen"],[/^zw_(plus|minus)/,"plusminus"],[/^zw_/,"rechenwege"],
    [/^(z_doppelt|z_haelfte|b_dh)/,"verdoppeln"],[/^z_rest$/,"malgeteilt"],[/^m_(plus|minus|mal|teil)$/,"rechenwege"],
    [/^(b_kern|b_1x1|b_mal10|b_zehner|rx_|rd_|md_|kl_|kx_aufteilen)/,"malgeteilt"],[/^(b_immer|b_erg|rz_|rf_)/,"zerlegen"],[/^(b_pm1000|b_1000|b_pmU|b_pmMio|b_stufen|rp_1000|rm_1000|rw_|ug_|gl_|pv_|gr_|er_|kx_plus3|kx_minus3)/,"rechenwege"],
    [/^(b_pm|rp_|rm_)/,"plusminus"],[/^(sp|sm|sx|sd|se|ue|ks)_/,"schriftlich"],[/^(q_|ky_preis)/,"sach"],[/^gs?_/,"geld"],[/^l_/,"laengen"],[/^(w_|ky_waage)/,"gewichte"],[/^(k_|zs_|u_)/,"uhr"],
    [/^f_/,"formen"],[/^(d_|ky_mischung)/,"daten"],[/^(pk_|zm_|zo_|kx_reihen)/,"muster"],[/^(z_|z3_|m_|s_|t_|sh_|st_|ht_|b_|kx_mitte)/,"zahlraum"],
    // Wissensfragen im Wolkenkratzer (ohne Strich im Schlüssel)
    [/^(tag|mon|jz|ft\d|uv|uh|vg1|mt|rel|st\d|ms|sm\d|sek|j36|uhr)/,"uhr"],[/^(schein|muenze|gm|cm\d|ec\d)/,"geld"],[/^(ecken|form|kf|kein )/,"formen"],[/^einh/,"laengen"],[/^ger/,"zahlraum"]];
  const artThema=t=>{ const x=ART.find(a=>a[0].test(t)); return x?x[1]:null; };
  const zuSchwer=t=>/^m_|Mio$|^(ks|ue)_|^s[xd]_(zwei|zehner)$/.test(t);      // Klasse 4 – nur ausprobiert
  function themaVon(app, key){ const k=String(key), t=k.includes("|")?k.split("|")[1]:null;
    if(app in APP && app!=="platz") return (t && artThema(t)) || APP[app];
    return (t && artThema(t)) || (t===null && app==="turm" ? artThema(k) : null) || APP[app] || null; }
  const CODE={einmaleins:"malgeteilt", einmaleinsReihe:"malgeteilt", umkehr:"malgeteilt", stellen:"malgeteilt", nullen:"malgeteilt", zerlegen:"rechenwege", addieren:"rechenwege",
    uebergang:"plusminus", einspluseins:"plusminus", zehner:"plusminus", minusfehler:"plusminus", sachRechenart:"sach", sachAngabe:"sach", sachRechnen:"sach"};
  const zeit=e=>{ const [d,m,y]=String(e.datum||"").split(".").map(Number); return y ? new Date(y,m-1,d).getTime() : 0; };
  const heute0=()=>{ const d=new Date(); d.setHours(0,0,0,0); return +d; };
  const seit=tage=>heute0()-(tage-1)*864e5;

  // → {thema:{n, f, neuN, neuF, altN, altF, arten:{typ:[n,f]}, dia:{code:n}, bsp:[]}}
  function zaehle(rows, tage, neuTage, klasse){
    const S={}, ab=seit(tage), neu=seit(neuTage||14), g=t=>S[t]=S[t]||{n:0,f:0,neuN:0,neuF:0,altN:0,altF:0,arten:{},dia:{},bsp:[]};
    const dazu=(t,n,f,istNeu,art)=>{ if(!t || !T()[t]) return; const s=g(t); s.n+=n; s.f+=f; if(istNeu){ s.neuN+=n; s.neuF+=f; } else { s.altN+=n; s.altF+=f; } if(art){ const a=s.arten[art]=s.arten[art]||[0,0]; a[0]+=n; a[1]+=f; } };
    rows.forEach(e=>{ const z=zeit(e); if(z<ab) return; const neuer=z>=neu;
      if(e.app==="standort"){ (e.aufgaben||[]).forEach(x=>{ if(x && x.t) dazu(x.t,1,x.ok?0:1,neuer,"standort|"+(x.k||"")); }); return; }
      const gest=Array.isArray(e.gestellt)?e.gestellt:[], feh=(e.fehler||[]).slice();
      if(!gest.length){ const t=APP[e.app]; if(t) dazu(t,(+e.richtig||0)+(+e.falsch||0),+e.falsch||0,neuer,null); }
      else gest.forEach(k=>{ const i=feh.indexOf(k), falsch=i>=0; if(falsch) feh.splice(i,1); const typ=String(k).split("|")[1];
        if((klasse||3)<4 && typ && zuSchwer(typ)) return; dazu(themaVon(e.app,k),1,falsch?1:0,neuer, typ ? e.app+"|"+typ : APP[e.app] ? e.app+"|"+k : null); });
      (e.diagnose||[]).forEach(d=>{ const m=String(d.a||"").match(/[·:+−]/), t = (d.c==="zerlegen"||d.c==="addieren") && m && /[+−]/.test(m[0]) ? "plusminus" : CODE[d.c]; 
        if(!t){ (S._=S._||{n:0,f:0,arten:{},dia:{},bsp:[]}).dia[d.c]=(S._.dia[d.c]||0)+1; return; }
        const s=g(t); s.dia[d.c]=(s.dia[d.c]||0)+1; s.bsp.push(Object.assign({name:e.name},d)); }); });
    return S; }
  const MIN=10;      // darunter: zu wenig Aufgaben für ein Urteil
  const quote=s=>s.n?Math.round((s.n-s.f)/s.n*100):0;
  const farbe=s=>s.n<MIN ? "grau" : quote(s)>=85 ? "gruen" : quote(s)>=65 ? "gelb" : "rot";
  const WORT={gruen:"sicher", gelb:"noch üben", rot:"braucht Hilfe", grau:"zu wenig Aufgaben"};
  function trend(s){ if(s.neuN<MIN || s.altN<MIN) return ""; const d=Math.round((1-s.neuF/s.neuN)*100)-Math.round((1-s.altF/s.altN)*100); return d>=8?"auf":d<=-8?"ab":"gleich"; }
  const hauptUrsache=s=>Object.entries(s.dia).sort((a,b)=>b[1]-a[1])[0]||null;

  function kind(rows, klasse){ const S=zaehle(rows,42,14,klasse), l=Object.keys(T()).filter(t=>S[t]&&S[t].n).map(t=>{ const s=S[t];
      return {t, n:s.n, q:quote(s), farbe:farbe(s), trend:trend(s), ursache:hauptUrsache(s), bsp:s.bsp.slice(-3), arten:Object.entries(s.arten).filter(x=>x[1][1]>=2).sort((a,b)=>b[1][1]-a[1][1]).slice(0,3).map(x=>({k:x[0], n:x[1][0], f:x[1][1]}))}; });
    const fl=S._&&S._.dia.fluechtig||0, alle=Object.entries(S).reduce((a,[k,s])=>a+Object.values(s.dia).reduce((x,y)=>x+y,0),0);
    const schwach=l.filter(x=>x.farbe==="rot"||x.farbe==="gelb").sort((a,b)=>a.q-b.q);
    return {themen:l, fehlt:Object.keys(T()).filter(t=>!S[t]||!S[t].n), schwach, sicher:l.filter(x=>x.farbe==="gruen"), fluechtig:fl, geprueft:alle, aufgaben:l.reduce((a,x)=>a+x.n,0)}; }

  // ---------- Unterricht für morgen ----------
  // Kurzer Ablauf je Ursache (aus der Diagnose), sonst je Thema: [Titel, Einstieg, Erarbeitung, Material, Aufgabenart für die Tafel]
  const PLAN={
    uebergang:["Zehnerübergang","Partnerzahlen zur 10 blitzen: Lehrkraft nennt 7 – alle zeigen 3.","27 + 8 legen: Wie viele fehlen bis 30? Die 8 in 3 und 5 zerlegen, laut mitsprechen: „erst 3 bis zur 30, dann noch 5“. Danach das Gleiche ohne Material.","Zehnerstangen und Einer, Zwanzigerfeld oder Rechenrahmen","zw_plus100"],
    minusfehler:["Minus: nicht die Ziffern tauschen","Zwei Ergebnisse zu 52 − 7 anschreiben: 55 und 45. Welches kann nicht stimmen? Mit dem Überschlag begründen.","52 legen, 7 wegnehmen: 2 Einer reichen nicht – eine Zehnerstange in 10 Einer wechseln. Dann rückwärts: 52 − 2 − 5.","Zehnerstangen und Einer","zw_minus100"],
    einspluseins:["Plus und Minus bis 20","Verdoppeln blitzen (6 + 6, 7 + 7), dann „eins mehr“ (6 + 7).","Ableiten statt zählen: 8 + 7 über 7 + 7, 8 + 5 über die 10. Die Kinder erklären sich ihren Weg.","Zwanzigerfeld, Plättchen in zwei Farben","zw_plus20"],
    zehner:["Zehner dazu und weg","In Zehnerschritten zählen: 34, 44, 54 … und zurück.","Am Hunderterfeld: Was ändert sich bei 46 + 30, was bleibt gleich? Regel mit eigenen Worten formulieren.","Hunderterfeld, Zehnerstangen","rp_zehner"],
    zerlegen:["Aufgaben in Schritte zerlegen","Eine Zahl, viele Zerlegungen: Wer findet die meisten zu 24?","47 + 28 auf zwei Wegen rechnen: Schritt für Schritt oder Zehner und Einer getrennt. Wege vergleichen: Welcher ist hier leichter?","Rechenstrich, Zehnerstangen und Einer","zw_plus100"],
    addieren:["Teilergebnisse sicher zusammenrechnen","Zehner und Einer zusammensetzen: 60 + 13, 40 + 17.","Teilschritte sauber untereinander schreiben und erst am Ende zusammenrechnen. Partnerkontrolle: Kind A rechnet, Kind B prüft die Summe.","Rechenstrich, Heft","zw_plus100"],
    einmaleins:["Einmaleins ableiten","Kernaufgaben blitzen: mal 2, mal 5, mal 10.","7 · 6 aus 7 · 5 herleiten: eine Siebener-Reihe dazulegen. Danach 7 · 9 aus 7 · 10: eine Reihe weg.","Punktefeld (Hunderterpunktfeld) und Abdeckwinkel","zw_reihe"],
    einmaleinsReihe:["Eine Reihe neu aufbauen","In Schritten springen: 8, 16, 24 … mit Klatschen auf den Kernaufgaben.","Die Reihe an der Tafel aufbauen: zuerst nur mal 1, 2, 5, 10. Die Nachbaraufgaben daraus herleiten lassen.","Punktefeld, Reihenstreifen","zw_reihe"],
    umkehr:["Geteilt mit der Malaufgabe","„Ich denke mir eine Zahl, nehme sie mal 6 und erhalte 42.“","42 Plättchen in Sechserreihen legen: Wie viele Reihen? Zu einem Bild vier Aufgaben schreiben: 6 · 7, 7 · 6, 42 : 6, 42 : 7.","Plättchen, Punktefeld","zw_umkehr"],
    stellen:["Mal mit Zehnerzahlen","Kleine Aufgabe, große Aufgabe: 3 · 4 und 3 · 40 nebeneinander.","3 · 4 Zehnerstangen legen: 12 Zehner sind 120. Mit dem Wort „Zehner“ sprechen, erst danach mit Null schreiben.","Zehnerstangen, Stellentafel","zw_nullen"],
    sachRechenart:["Sachaufgaben: Was passiert in der Geschichte?","Eine kurze Geschichte vorspielen lassen – die Klasse sagt nur: wird es mehr, weniger, gleich verteilt?","Drei Geschichten, noch ohne zu rechnen: Skizze zeichnen und die Rechnung aussuchen. Erst danach rechnen.","Gegenstände zum Nachspielen, Blatt für Skizzen","q_frage"],
    sachAngabe:["Sachaufgaben: Welche Zahl brauche ich?","Eine Geschichte mit einer Zahl zu viel vorlesen. Wer merkt es?","Zuerst die Frage unterstreichen, dann nur die Angaben markieren, die zur Frage gehören. Überflüssiges durchstreichen.","Zwei Farbstifte je Kind","q_ueberflRechnen"],
    // ohne Diagnose: je Thema
    zahlraum:["Zahlen und Stellenwerte","Zahlenrätsel: „Meine Zahl hat 4 Zehner mehr als Einer.“","Zahlen legen, sprechen und schreiben – besonders mit Null in der Mitte. Danach am leeren Zahlenstrahl einordnen und begründen.","Stellentafel, Zahlenstrahl","z_hze"],
    plusminus:["Plus und Minus","Aufgaben sortieren: Welche rechne ich im Kopf, welche in Schritten?","Eine schwierige Aufgabe gemeinsam am Rechenstrich lösen, dann eine ähnliche allein.","Rechenstrich","zw_plus100"],
    verdoppeln:["Verdoppeln und Halbieren","Verdoppeln im Kreis: 3, 6, 12, 24 …","36 halbieren: erst die Zehner, dann die Einer. Bei 50 einen Zehner wechseln.","Zehnerstangen und Einer, Spiegel","z_haelfte"],
    malgeteilt:["Mal und Geteilt","Kernaufgaben blitzen: mal 2, mal 5, mal 10.","Vier Aufgaben zu einem Punktebild finden und erklären, was sie gemeinsam haben.","Punktefeld","zw_umkehr"],
    rechenwege:["Rechnen bis 1000","Verwandte Aufgaben: 5 + 3, 50 + 30, 500 + 300.","Eine Aufgabe, zwei Wege – an der Tafel vergleichen: Welcher ist sicherer?","Rechenstrich, Stellentafel","kx_plus3"],
    schriftlich:["Schriftlich rechnen","Eine Rechnung mit Fehler anschreiben – wer findet ihn?","Eine Aufgabe mit Übertrag laut vorrechnen, Überschlag zuerst. Übertrag immer an dieselbe Stelle schreiben.","Kariertes Heft, Stellentafel","ue_stimmt"],
    sach:["Sachaufgaben","Zu einer Rechnung eine Geschichte erfinden: 24 : 6.","Frage – Skizze – Rechnung – Antwort an einer Aufgabe gemeinsam, dann zu zweit.","Blatt für Skizzen","q_frage"],
    geld:["Rechnen mit Geld","Wer legt 2,45 € mit möglichst wenigen Münzen?","Rückgeld durch Ergänzen: von 3,70 € bis 5 €. An der Kasse nachspielen.","Rechengeld","g_rueckgeld"],
    laengen:["Längen","Schätzen: Tür, Stift, Tisch – dann messen.","1 m 5 cm und 1 m 50 cm mit dem Meterstab zeigen. Warum steht bei 105 cm eine Null?","Meterstab, Lineal","l_mInCm"],
    gewichte:["Gewichte","Zwei Gegenstände in die Hand nehmen: Was ist schwerer? Dann wiegen.","1 kg mit verschiedenen Gewichten auslegen: 500 g + 500 g, 750 g + ? g.","Waage, Gewichte","w_kgInG"],
    uhr:["Uhr und Zeitspannen","„Es ist 8:35 Uhr. Was machst du gerade?“ – Uhrzeiten zeigen.","Zeitspannen am Zeitstrahl: erst bis zur vollen Stunde, dann weiter.","Lernuhren, Zeitstrahl","zs_dauer"],
    formen:["Formen und Körper","Körper ertasten und beschreiben, ohne den Namen zu sagen.","Ecken, Kanten und Flächen an echten Dingen zählen und in eine Tabelle eintragen.","Körper oder Verpackungen, Geobrett","f_form2"],
    muster:["Zahlenfolgen und Muster","Eine Folge klatschen und weitersprechen: 4, 8, 12 …","Regel finden, mit eigenen Worten sagen, die nächsten Zahlen berechnen. Dann eine eigene Folge für das Partnerkind.","Hunderterfeld","kx_reihen2"],
    daten:["Diagramme und Zufall","Blitzumfrage in der Klasse, Strichliste an der Tafel.","Aus der Strichliste ein Diagramm zeichnen, drei Fragen dazu stellen: am meisten, Unterschied, zusammen.","Kariertes Papier, Würfel","d_diaUnterschied"]
  };
  PLAN.nullen=PLAN.stellen; PLAN.sachRechnen=PLAN.sach;
  // alle = Einträge der Klasse, namen = Kinder der Klasse
  function morgen(alle, namen, klasse){
    let tage=14, S={}; const rechne=()=>{ S={}; namen.forEach(n=>{ S[n]=zaehle(alle.filter(e=>e.name===n),tage,7,klasse); }); };
    const summe=()=>namen.reduce((a,n)=>a+Object.keys(S[n]).reduce((x,t)=>x+S[n][t].n,0),0);
    rechne(); if(summe()<100){ tage=28; rechne(); }
    const aktiv=namen.filter(n=>Object.values(S[n]).some(s=>s.n)); if(summe()<30) return null;
    const punkte=Object.keys(T()).map(t=>{
      const kinder=[], codes={}; let bsp=[];
      namen.forEach(n=>{ const s=S[n][t]; if(!s) return; const d=Object.values(s.dia).reduce((a,b)=>a+b,0), schwach=s.n>=6 && quote(s)<75;
        if(!schwach && d<2) return; const u=hauptUrsache(s); kinder.push({name:n, q:s.n?quote(s):null, n:s.n, ursache:u&&u[0]});
        Object.entries(s.dia).forEach(([c])=>codes[c]=(codes[c]||0)+1); bsp=bsp.concat(s.bsp); });
      const c=Object.entries(codes).sort((a,b)=>b[1]-a[1])[0], code=c && c[1]>=Math.max(2,kinder.length*0.3) && PLAN[c[0]] ? c[0] : null;
      return {t, kinder:kinder.sort((a,b)=>(a.q==null?50:a.q)-(b.q==null?50:b.q)), code, plan:PLAN[code||t], bsp:bsp.filter(x=>!code||x.c===code)}; }).filter(x=>x.kinder.length>=2).sort((a,b)=>b.kinder.length-a.kinder.length).slice(0,4);
    const besser=namen.map(n=>{ let a=[0,0], b=[0,0]; Object.entries(S[n]).forEach(([t,s])=>{ if(t==="_") return; a[0]+=s.neuN; a[1]+=s.neuF; b[0]+=s.altN; b[1]+=s.altF; });
        const d=a[0]>=20&&b[0]>=20 ? Math.round((1-a[1]/a[0])*100)-Math.round((1-b[1]/b[0])*100) : 0; return {name:n, d}; }).filter(x=>x.d>=8).sort((a,b)=>b.d-a.d).slice(0,4);
    return {tage, aufgaben:summe(), aktiv:aktiv.length, punkte, besser}; }
  return {kind, morgen, themaVon, artThema, WORT, PLAN, farbe};
})();
