// ===== Zwischenspeicher auf dem Gerät (14.12.2026, Testversion) =====
// Schwache Schul-iPads und wackliges WLAN: Bilder und Programmteile einmal laden und danach vom iPad nehmen.
//  • Bilder (bilder/…) und Programmteile mit Versionsnummer (?v=…) sowie Firebase-Bibliotheken: zuerst vom Gerät.
//    Neue Versionen kommen trotzdem sofort an – sie haben eine neue Versionsnummer, also eine neue Adresse.
//  • Seiten (.html) und Programmteile ohne Versionsnummer: zuerst aus dem Netz (höchstens 4 s warten), sonst vom Gerät.
//  • Datenbank (Firestore, Anmeldung): wird NIE zwischengespeichert.
// Notbremse: Seite mit ?sw=0 öffnen – dann wird der Zwischenspeicher abgemeldet und gelöscht (anmeldung.js).
const STAND = "mt-2026-12-14a";
const C_FEST = STAND + "-fest", C_SEITEN = STAND + "-seiten";

self.addEventListener("install", e => { self.skipWaiting(); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => !k.startsWith(STAND)).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

function fest(url) {
  if (url.origin === self.location.origin) return /\/bilder\//.test(url.pathname) || /[?&]v=/.test(url.search);
  return url.hostname === "www.gstatic.com" && /\/firebasejs\/\d+\.\d+\.\d+\//.test(url.pathname);
}
function seite(url) { return url.origin === self.location.origin; }

async function zuerstGeraet(req) {
  const c = await caches.open(C_FEST), da = await c.match(req);
  if (da) return da;
  const r = await fetch(req);
  if (r && (r.ok || r.type === "opaque")) c.put(req, r.clone()).catch(() => {});
  return r;
}
async function zuerstNetz(req) {
  const c = await caches.open(C_SEITEN);
  const netz = fetch(req).then(r => { if (r && r.ok) c.put(req, r.clone()).catch(() => {}); return r; });
  const frist = new Promise(res => setTimeout(() => res(null), 4000));
  try {
    const r = await Promise.race([netz, frist]);
    if (r) return r;
    const alt = await c.match(req, { ignoreSearch: false });
    return alt || await netz;          // nichts gespeichert: weiter aufs Netz warten
  } catch (e) {
    const alt = await c.match(req);
    if (alt) return alt;
    throw e;
  }
}

// Beim allerersten Besuch steuert der Zwischenspeicher die Seite noch nicht – die Seite schickt dann die Liste
// ihrer schon geladenen Bilder/Programmteile, und sie werden hier abgelegt (meist direkt aus dem Browser-Cache, ohne Netz).
self.addEventListener("message", e => {
  const l = e.data && e.data.vorladen; if (!Array.isArray(l)) return;
  e.waitUntil(caches.open(C_FEST).then(c => Promise.all(l.slice(0, 300).map(u => { let url; try { url = new URL(u); } catch (x) { return null; }
    if (!fest(url)) return null;
    return c.match(u).then(da => da || fetch(u, url.origin === self.location.origin ? {} : { mode: "no-cors" }).then(r => { if (r && (r.ok || r.type === "opaque")) return c.put(u, r); }).catch(() => {})); }))));
});

self.addEventListener("fetch", e => {
  const req = e.request; if (req.method !== "GET") return;
  let url; try { url = new URL(req.url); } catch (x) { return; }
  if (/[?&]sw=0/.test(url.search)) return;
  if (fest(url)) { e.respondWith(zuerstGeraet(req)); return; }
  if (seite(url)) { e.respondWith(zuerstNetz(req)); return; }
  // alles andere (Firestore, Anmeldung, Google): unverändert durchs Netz
});
