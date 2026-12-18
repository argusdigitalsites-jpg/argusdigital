/* Crew Clock service worker: lets the page install to the home screen and
   open standalone. Network-first for the page itself so crew members always
   get the current code; the cached copy is only an offline fallback. All
   server calls (clock, status, pings) bypass the cache and stay live. */
const CACHE = "crew-clock-v1";

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.add("crew.html")));
  self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  /* never cache Apps Script calls - clock data must always be live */
  if (url.hostname.indexOf("script.google.com") > -1) return;
  if (e.request.mode === "navigate") {
    e.respondWith(
      fetch(e.request).catch(() => caches.match("crew.html"))
    );
  }
});