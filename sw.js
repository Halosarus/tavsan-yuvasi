// Oyun internetsiz de açılsın. Dosyalar hep aynı sürümden, topluca yenilenir; yeni sürüm sonraki açılışta görünür.
const VERSION = "5db4d7f9"; // dosyaların özeti; değişince doğrusunu "node test.js" söyler
const CACHE = "tavsan-yuvasi-" + VERSION;
const FILES = ["./", "game.js", "manifest.webmanifest", "icon.svg", "icon-180.png", "icon-192.png", "icon-512.png"];

self.addEventListener("install", ev => {
  self.skipWaiting();
  ev.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: "reload" })))));
});

self.addEventListener("activate", ev => ev.waitUntil(caches.keys().then(keys =>
  Promise.all(keys.filter(k => k.startsWith("tavsan-yuvasi") && k !== CACHE).map(k => caches.delete(k))))));

self.addEventListener("fetch", ev => {
  const font = /^https:\/\/fonts\.(googleapis|gstatic)\.com\//.test(ev.request.url);
  if (ev.request.method !== "GET" || !font && new URL(ev.request.url).origin !== location.origin) return;
  ev.respondWith(caches.open(CACHE).then(async cache => {
    const saved = await cache.match(ev.request);
    if (saved) return saved;
    const res = await fetch(ev.request);
    if (font && (res.ok || res.type === "opaque")) await cache.put(ev.request, res.clone());
    return res;
  }));
});
