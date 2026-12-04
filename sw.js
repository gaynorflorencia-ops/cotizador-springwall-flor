const CACHE = "cotflor-v3";
self.addEventListener("install", (e) => { self.skipWaiting(); });
self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => clients.claim())
  );
});
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  // No guardar manifesto ni iconos: si quedan viejos, el celu no deja instalar
  const skipCache = /manifest\.json$/i.test(url.pathname) || /icon-\d+\.png$/i.test(url.pathname) || url.pathname.endsWith("/sw.js");
  e.respondWith(
    fetch(e.request, { cache: "no-cache" }).then((res) => {
      if (!skipCache && e.request.method === "GET" && res.ok) {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copy)).catch(() => {});
      }
      return res;
    }).catch(() => caches.match(e.request).then((r) => r || caches.match("./")))
  );
});
