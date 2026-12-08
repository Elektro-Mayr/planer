/* Grundriss & Elektroplaner: Seite für unterwegs zwischenspeichern.
   Pläne (/plaene/) und Bilderkennung (/api/) laufen immer direkt über den Server. */
const C = "planer-app-v1";
const FILES = ["./", "./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(C).then(c => Promise.all(FILES.map(f => c.add(new Request(f, { cache: "reload", credentials: "same-origin" })).catch(() => {})))));
  self.skipWaiting();
});
self.addEventListener("activate", e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k !== C) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  if (u.pathname.includes("/plaene/") || u.pathname.includes("/api/")) return;
  // zuerst das Netz (damit Updates ankommen), ohne Verbindung die gespeicherte Seite
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const copy = r.clone(); caches.open(C).then(c => c.put(e.request, copy)); }
    return r;
  }).catch(async () => (await caches.match(e.request, { ignoreSearch: true })) || (await caches.match("./index.html")) || Response.error()));
});
