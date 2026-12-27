// Oyun internetsiz de açılsın: dosyalar kurulumda topluca kaydedilir, internet varken hep güncelleri kullanılır.
const VERSION = "d2843cd0"; // dosyaların özeti; değişince doğrusunu "node test.js" söyler
const CACHE = "tavsan-yuvasi-" + VERSION;
const FILES = ["./", "game.js", "garden.js", "outfits.js", "eco.js", "yard.js", "luck.js", "party.js", "banka.js", "club.js", "club.css", "manifest.webmanifest", "icon.svg", "icon-180.png", "icon-192.png", "icon-512.png"];

self.addEventListener("install", ev => {
  self.skipWaiting();
  ev.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: "reload" })))));
});

self.addEventListener("activate", ev => ev.waitUntil(caches.keys().then(keys =>
  Promise.all(keys.filter(k => k.startsWith("tavsan-yuvasi") && k !== CACHE).map(k => caches.delete(k))))));

// Kayıtlı kopyayla açılan sayfalar: dosyaları da kayıttan alır ki iki sürüm karışmasın.
const offline = new Set();
self.addEventListener("fetch", ev => {
  const url = new URL(ev.request.url), font = /^fonts\.(googleapis|gstatic)\.com$/.test(url.host);
  // Kaçış oyunu (40 MB) kaydedilmez; başka sitelere karışılmaz.
  if (ev.request.method !== "GET" || url.pathname.includes("/kacis/") || !font && url.origin !== location.origin) return;
  ev.respondWith(caches.open(CACHE).then(async cache => {
    // Yalnızca oyunun kendi index.html adresi kurulumdaki ./ kaydını paylaşır.
    const home = url.pathname.endsWith("/index.html") && new URL("./", url).href === self.registration.scope;
    const key = home ? self.registration.scope : ev.request;
    const saved = await cache.match(key, { ignoreSearch: !font });
    if (saved && (font || offline.has(ev.clientId))) return saved;
    // Önce internetteki güncel sürüm; kayıtlı kopya yalnızca internet yokken, sunucu hata verince ya da sayfa 4 sn'de gelmezse.
    // Böylece bozuk ya da eski bir kopya telefonda takılıp kalmaz.
    const fresh = fetch(ev.request, font ? {} : { cache: "no-cache" });
    if (!saved) {
      const res = await fresh;
      if (res.ok || font && res.type === "opaque") await cache.put(key, res.clone());
      return res;
    }
    // Kurulumda kaydedilenlerin üstüne yazılmaz; hepsi aynı sürümden kalır.
    const page = ev.request.mode === "navigate";
    try {
      const res = await (page ? Promise.race([fresh, new Promise((_, no) => setTimeout(no, 4000))]) : fresh);
      if (res.ok) return res;
    } catch {}
    if (page) offline.add(ev.resultingClientId);
    return saved;
  }));
});
