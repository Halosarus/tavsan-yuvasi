// Oyun internetsiz de açılsın: dosyalar kurulumda topluca kaydedilir, internet varken hep güncelleri kullanılır.
const VERSION = "6823de38"; // dosyaların özeti; değişince doğrusunu "node test.js" söyler
const CACHE = "tavsan-yuvasi-" + VERSION;
const FILES = ["./", "game.js", "garden.js", "club.js", "club.css", "manifest.webmanifest", "icon.svg", "icon-180.png", "icon-192.png", "icon-512.png"];

self.addEventListener("install", ev => {
  self.skipWaiting();
  ev.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: "reload" })))));
});

self.addEventListener("activate", ev => ev.waitUntil(caches.keys().then(keys =>
  Promise.all(keys.filter(k => k.startsWith("tavsan-yuvasi") && k !== CACHE).map(k => caches.delete(k))))));

self.addEventListener("fetch", ev => {
  const url = new URL(ev.request.url), font = /^fonts\.(googleapis|gstatic)\.com$/.test(url.host);
  // Kaçış oyunu (40 MB) kaydedilmez; başka sitelere karışılmaz.
  if (ev.request.method !== "GET" || url.pathname.includes("/kacis/") || !font && url.origin !== location.origin) return;
  ev.respondWith(caches.open(CACHE).then(async cache => {
    const saved = await cache.match(ev.request, { ignoreSearch: !font });
    if (font && saved) return saved;
    // Önce internetteki güncel sürüm; kayıtlı kopya yalnızca internet yokken ya da 4 sn'de yanıt gelmezse.
    // Böylece bozuk ya da eski bir kopya telefonda takılıp kalmaz.
    const fresh = fetch(ev.request, font ? {} : { cache: "no-cache" }).then(async res => {
      if (res.ok || font && res.type === "opaque") await cache.put(ev.request, res.clone());
      return res;
    });
    ev.waitUntil(fresh.catch(() => {}));
    if (!saved) return fresh;
    return Promise.race([fresh, new Promise((_, no) => setTimeout(no, 4000))]).catch(() => saved);
  }));
});
