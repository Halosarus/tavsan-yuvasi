// Oyun internetsiz de açılsın: önce kayıtlı kopya gösterilir, yenisi arkada indirilip sonraki açılışta kullanılır.
const CACHE = "tavsan-yuvasi";
const FILES = ["./", "game.js", "manifest.webmanifest", "icon.svg", "icon-192.png", "icon-512.png"];

self.addEventListener("install", ev => {
  self.skipWaiting();
  ev.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: "reload" })))));
});

self.addEventListener("fetch", ev => {
  if (ev.request.method !== "GET") return;
  ev.respondWith(caches.open(CACHE).then(async cache => {
    const saved = await cache.match(ev.request);
    const fresh = fetch(ev.request, { cache: "no-cache" }).then(async res => {
      // Yazı tipi başka siteden "opaque" gelir; hata sayfaları kaydedilmez.
      if (res.ok || res.type === "opaque") await cache.put(ev.request, res.clone());
      return res;
    });
    if (!saved) return fresh;
    ev.waitUntil(fresh.catch(() => {}));
    return saved;
  }));
});
