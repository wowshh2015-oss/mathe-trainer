// ===== Goldstern der Lehrkraft (29.11.2026) =====
// Die Lehrkraft verleiht in der Klassenübersicht einem Kind einen Goldstern (einstellungen/freigabe.lob = [{id,name,text,am,eingeloest}]).
// Das Kind sieht ihn beim nächsten Start als großes Fenster – einmal pro Gerät – und kann alle seine Goldsterne jederzeit wieder ansehen.
window.Lob=(function(){
  const esc=s=>String(s||"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const gleich=(a,b)=>String(a||"").trim().replace(/\s+/g," ").toLowerCase()===String(b||"").trim().replace(/\s+/g," ").toLowerCase();
  // goldene Medaille mit Stern (Zacken einstellbar)
  function stern(px, zacken){ const n=zacken||5, R=44, r=R*0.45, c=60; let p=[];
    for(let i=0;i<2*n;i++){ const w=-Math.PI/2+i*Math.PI/n, rr=i%2?r:R; p.push((c+rr*Math.cos(w)).toFixed(1)+","+(c+rr*Math.sin(w)).toFixed(1)); }
    return `<svg width="${px}" height="${px}" viewBox="0 0 120 120" aria-hidden="true"><defs><radialGradient id="lobG" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#fff7c2"/><stop offset=".5" stop-color="#fbbf24"/><stop offset="1" stop-color="#b45309"/></radialGradient></defs>
      <circle cx="60" cy="60" r="56" fill="#fde68a" stroke="#d97706" stroke-width="4"/><circle cx="60" cy="60" r="49" fill="none" stroke="#f59e0b" stroke-width="2" stroke-dasharray="3 4"/>
      <polygon points="${p.join(" ")}" fill="url(#lobG)" stroke="#92400e" stroke-width="3" stroke-linejoin="round"/></svg>`; }
  function datum(iso){ const m=String(iso||"").match(/^(\d{4})-(\d{2})-(\d{2})/); return m?`${+m[3]}.${+m[2]}.${m[1]}`:""; }
  function stil(){ if(document.getElementById("lobStil")) return; const s=document.createElement("style"); s.id="lobStil";
    s.textContent=`.lobHg{position:fixed;inset:0;z-index:5000;background:rgba(15,23,42,.55);display:flex;align-items:center;justify-content:center;padding:16px}
    .lobFe{background:#fffbeb;color:#422006;border:4px solid #f59e0b;border-radius:26px;max-width:440px;width:100%;padding:22px 20px 18px;text-align:center;box-shadow:0 20px 60px rgba(0,0,0,.35);max-height:92vh;overflow:auto}
    .lobFe h2{margin:8px 0 6px;font-size:24px;color:#92400e} .lobFe p{margin:6px 0;font-size:17px;line-height:1.45} .lobFe .grund{font-size:20px;font-weight:800;color:#7c2d12;margin:10px 0}
    .lobFe .klein{font-size:14px;color:#78350f} .lobFe button{margin-top:12px;border:0;border-radius:14px;background:#f59e0b;color:#fff;font:inherit;font-size:19px;font-weight:800;padding:12px 26px;cursor:pointer}
    .lobSt{animation:lobRein .9s cubic-bezier(.2,1.6,.4,1) both} @keyframes lobRein{from{transform:scale(.2) rotate(-40deg);opacity:0}to{transform:none;opacity:1}}
    .lobListe{display:grid;gap:8px;text-align:left;margin-top:10px} .lobListe div{display:flex;gap:10px;align-items:center;background:#fef3c7;border-radius:12px;padding:8px 10px}
    .lobChip{display:flex;align-items:center;gap:10px;width:100%;box-sizing:border-box;border:2px solid #f59e0b;background:#fef3c7;color:#78350f;border-radius:16px;padding:8px 14px;font:inherit;font-weight:800;font-size:16px;cursor:pointer;margin:10px 0 2px}`;
    document.head.appendChild(s); }
  function meine(liste, name){ return (Array.isArray(liste)?liste:[]).filter(x=>x && gleich(x.name, name)).sort((a,b)=>String(a.am).localeCompare(String(b.am))); }
  function gesehen(name){ try{ return JSON.parse(localStorage.getItem("lob_gesehen_"+String(name).toLowerCase())||"[]"); }catch(e){ return []; } }
  function merke(name, ids){ try{ localStorage.setItem("lob_gesehen_"+String(name).toLowerCase(), JSON.stringify(ids)); }catch(e){} }
  function fenster(html){ stil(); const h=document.createElement("div"); h.className="lobHg"; h.innerHTML=`<div class="lobFe" role="dialog" aria-modal="true">${html}</div>`;
    document.body.appendChild(h); const zu=()=>h.remove(); h.addEventListener("click",e=>{ if(e.target===h || e.target.closest("[data-zu]")) zu(); }); return h; }
  // neue Goldsterne groß zeigen (einmal pro Gerät)
  function neue(liste, name){ const m=meine(liste,name), alt=gesehen(name), neu=m.filter(x=>!alt.includes(x.id)); if(!neu.length) return false;
    const x=neu[neu.length-1], vorname=String(name).trim().split(/\s+/)[0];
    fenster(`<div class="lobSt">${stern(150)}</div><h2>Ein Goldstern für dich, ${esc(vorname)}!</h2>
      <p>Deine Lehrkraft hat gesehen, wie fleißig du bist – und zeichnet dich aus:</p>
      ${x.text?`<div class="grund">„${esc(x.text)}“</div>`:""}<p class="klein">${datum(x.am)}${neu.length>1?` · insgesamt ${neu.length} neue Goldsterne`:""}</p>
      <p>⭐ Diesen Goldstern kannst du in der Klasse <b>bei deiner Lehrkraft eintauschen</b> – dafür bekommst du Punkte!</p>
      <button data-zu>Danke! 😊</button>`);
    merke(name, m.map(y=>y.id)); return true; }
  // alle eigenen Goldsterne (zum Wiederansehen)
  function alle(liste, name){ const m=meine(liste,name); if(!m.length) return;
    fenster(`${stern(90)}<h2>Meine Goldsterne: ${m.length}</h2><div class="lobListe">${m.slice().reverse().map(x=>`<div>${stern(36)}<span><b>${esc(x.text||"Goldstern")}</b><br><span class="klein">${datum(x.am)}${x.eingeloest?" · schon eingetauscht ✓":" · noch nicht eingetauscht"}</span></span></div>`).join("")}</div><button data-zu>Schließen</button>`); }
  function chip(liste, name){ const m=meine(liste,name); if(!m.length) return ""; const offen=m.filter(x=>!x.eingeloest).length;
    return `<button type="button" class="lobChip" id="lobChip">${stern(34)}<span>${m.length} ${m.length===1?"Goldstern":"Goldsterne"} von deiner Lehrkraft${offen?` · ${offen} noch nicht eingetauscht`:""}</span></button>`; }
  return {stern, neue, alle, chip, meine, stil};
})();
