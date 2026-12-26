// Bahçe ekosistemi. Bir adım = bulmacada bir hamle ya da gerçek hayatta 10 dakika (en çok 8 saat birikir).
// Su ve toprak bitkiyi büyütür; tozlayıcılar olgun bitkiyi ürüne çevirir; tırtıllar yer, kirpi tırtılı yer;
// dökülen yaprağı mantar toprağa katar. Eksik halka, zinciri yavaşlatır. Sıra numaraları yard.js'deki kinds ile aynı.
// yard: bahçedekiler, [{k: tür, x, y: yer (%), g: büyüme}]
const TULIP = 0, MUSHROOM = 1, TREE = 2, SUNFLOWER = 3, BERRY = 4, BUTTERFLY = 5, ROSE = 6, BEE = 7, PUMPKIN = 8, HEDGEHOG = 9, POND = 10, BURROW = 11,
  CARROTS = 12, WHEAT = 13, BARN = 15, WINDMILL = 16, SCARECROW = 21, WELL = 22, CHICKEN = 24;
// [büyüme hızı, ürün (havuç), tozlayıcı ister mi, adı]
const PLANTS = { [TULIP]: [5, 1, true, "laleyi"], [TREE]: [2.6, 3, false, "Elmalar"], [SUNFLOWER]: [4, 2, true, "ayçiçeğini"], [BERRY]: [4, 2, true, "çileği"],
  [ROSE]: [3.2, 3, true, "gülü"], [PUMPKIN]: [2.4, 5, true, "bal kabağını"], [CARROTS]: [2.6, 3, false, "Havuçlar"], [WHEAT]: [5, 1, false, "Buğdaylar"] };
const ECO_STEP = 600000, ECO_MAX = 48;
const clamp = (x, hi = 100) => Math.min(hi, Math.max(0, x));
const newEco = now => ({ water: 60, soil: 60, litter: 0, pests: 0, basket: 0, seen: [], guest: null, log: [], t: now });
// Depodaki parçalar (d) bahçede sayılmaz, büyümez. Kaçış oyunundaki köy de aynı işareti kullanır.
const planted = yard => yard.filter(o => !o.d);
const hasKind = (yard, k) => yard.some(o => o.k === k);
const basketSize = yard => 40 + (hasKind(yard, BURROW) ? 80 : 0) + (hasKind(yard, BARN) ? 40 : 0);

function balanceOf(e, yard) {
  if (!yard.length) return 0;
  const water = e.water < 30 ? e.water / .3 : e.water > 85 ? 100 - (e.water - 85) * 4 : 100;
  return Math.round(.25 * water + .25 * e.soil + .2 * (100 - e.pests * 5) + .3 * Math.min(1, new Set(yard.map(o => o.k)).size / 14) * 100);
}

// [ad, ipucu, koşul(bahçede var mı, hava, denge)]
const visitors = [
  ["Uğur böceği", "Dengeli bir bahçeyi sever", (has, sky, b) => b >= 50],
  ["Serçe", "Ağaç arar", has => has(TREE)],
  ["Ördek", "Güneşte gölete iner", (has, sky) => has(POND) && sky === 0],
  ["Kurbağa", "Yağmurda gölete gelir", (has, sky) => has(POND) && sky === 1],
  ["Penguen", "Karda gölette kayar", (has, sky) => has(POND) && sky === 2],
  ["Kaplumbağa", "Gün batımında su içer", (has, sky) => has(POND) && sky === 3],
  ["Sincap", "Gün batımında ağaca tırmanır", (has, sky) => has(TREE) && sky === 3],
  ["Baykuş", "Gece ağaca konar", (has, sky) => has(TREE) && sky === 4],
  ["Tilki yavrusu", "Gece çiçekleri koklar", (has, sky, b) => has(ROSE) && sky === 4 && b >= 55],
  ["Geyik", "Karda sakin bir bahçe arar", (has, sky, b) => sky === 2 && b >= 60],
  ["Tavus kuşu", "Üç çiçeği bir arada görmek ister", (has, sky, b) => has(TULIP) && has(SUNFLOWER) && has(ROSE) && b >= 70],
  ["Tek boynuz", "Yalnızca kusursuz bahçeye gelir", (has, sky, b) => b >= 90]
];

// Olayları günlüğe yazar; aynı olay üst üste gelirse tekrar yazmaz.
function note(e, text) {
  if (e.log[0] === text) return;
  e.log = [text, ...e.log.filter(x => x !== text)].slice(0, 5);
}

function ecoStep(e, yard, sky, random = Math.random) {
  const has = k => hasKind(yard, k), plants = yard.filter(o => PLANTS[o.k]), n = plants.length / (e.plots || 1); // alan başına bitki: geniş bahçe daha çok bitki taşır
  // Su: yağmur doldurur, güneş kurutur; gölet kaybı yarıya indirir.
  const dry = ([1.1, 0, .2, .8, .5][sky] + n * .1) * (has(POND) ? .5 : 1);
  e.water = clamp(e.water + (sky === 1 ? 6 : sky === 2 ? 1 : 0) - dry);
  if (has(WELL)) e.water = Math.max(e.water, 15);
  // Toprak: bitki kullanır, çürüyen yaprak geri verir.
  e.litter = clamp(e.litter + n * .12);
  const rot = Math.min(e.litter, has(MUSHROOM) ? 1.6 : .2);
  e.litter -= rot;
  e.soil = clamp(e.soil + rot - n * .1);
  if (has(MUSHROOM) && rot > 1) note(e, "Mantarlar yaprakları gübreye çevirdi");
  // Tırtıllar bitki buldukça çoğalır; kirpi ve ağaçtaki kuşlar azaltır, kar yavaşlatır.
  if (n) e.pests += .06 + (has(SCARECROW) ? .04 : .07) * e.pests * (1 - e.pests / 20);
  const eaten = Math.min(e.pests, (has(HEDGEHOG) ? .5 * Math.max(0, e.pests - 1) : 0) + (has(TREE) ? .02 : 0) + (has(CHICKEN) ? .1 * Math.max(0, e.pests - 1) : 0) + (sky === 2 ? .05 * e.pests : 0));
  e.pests = clamp(e.pests - eaten, 20);
  if (has(HEDGEHOG) && eaten > .12) note(e, "Kirpi tırtılları yakaladı");
  // Büyüme
  const light = [1.4, 1, .25, 1, .7][sky], flying = sky === 1 || sky === 2 || sky === 4 ? .25 : 1;
  const pollen = (.04 + (has(BEE) ? .4 : 0) + (has(BUTTERFLY) ? .25 : 0)) * flying;
  const windmill = has(WINDMILL), capacity = basketSize(yard);
  for (const o of plants) {
    const [speed, base, needsPollen, name] = PLANTS[o.k], food = base + (windmill && (o.k === CARROTS || o.k === WHEAT) ? 1 : 0);
    let g = o.g ?? 10;
    // Tırtıl büyümeyi yavaşlatır ama geri götürmez; yoksa solan bitki sulansa da toparlanamaz.
    g = clamp(g + (e.water < 12 ? -1.5 : speed * light * (.35 + .65 * e.soil / 100) * (e.water > 92 ? .5 : 1) * (1 - e.pests / 24)));
    if (g >= 100 && e.basket < capacity && random() < (needsPollen ? pollen : .4)) {
      e.basket = Math.min(capacity, e.basket + food);
      e.litter = clamp(e.litter + 3);
      g = 35;
      note(e, !needsPollen ? `${name} olgunlaştı, sepete ${food} 🥕`
        : `${has(BEE) && flying === 1 ? "Arılar" : has(BUTTERFLY) && flying === 1 ? "Kelebekler" : "Rüzgâr"} ${name} tozladı, sepete ${food} 🥕`);
    }
    o.g = g;
  }
  if (n && e.water < 12) note(e, "Toprak kurudu, bitkiler soluyor");
  // Ziyaretçi 6 adım kalır; ilk gelişinde hediye bırakır.
  if (e.guest && --e.guest.left <= 0) e.guest = null;
  if (!e.guest && yard.length && random() < .07) {
    const b = balanceOf(e, yard), able = visitors.flatMap((v, i) => v[2](has, sky, b) ? [i] : []);
    // Yeni konuk önceliklidir ki defter dolabilsin.
    const fresh = able.filter(i => !e.seen.includes(i)), from = fresh.length ? fresh : able;
    if (from.length) {
      const i = from[Math.floor(random() * from.length)], first = !e.seen.includes(i), gift = i === 11 ? 250 : 25;
      e.guest = { i, left: 6 };
      if (first) { e.seen.push(i); e.gift = (e.gift || 0) + gift; }
      note(e, `${visitors[i][0]} geldi${first ? `, ${gift} 🥕 hediye bıraktı!` : ""}`);
    }
  }
}

// Oyun kapalıyken geçen süre. skyAt(k): o adımdaki hava.
function ecoCatchUp(e, yard, now, skyAt, random) {
  const steps = Math.floor((now - e.t) / ECO_STEP);
  if (steps < 0 || steps > ECO_MAX) e.t = now; else e.t += steps * ECO_STEP;
  for (let k = 0; k < Math.min(ECO_MAX, steps); k++) ecoStep(e, yard, skyAt(k), random);
  return Math.max(0, steps);
}
// Bulmacadaki hamle bahçeyi besler: sıra sular, birleşme gübreler, Kral hepsini canlandırır.
function ecoMove(e, yard, move, sky, random) {
  // Bir sıra, kurumuş toprağı da solma sınırının epey üstüne çıkarır.
  if (move.lines) {
    if (e.water < 12 && yard.some(o => PLANTS[o.k])) note(e, "Su geldi, solan bitkiler canlanıyor");
    e.water = clamp(Math.max(e.water, 30) + 7 * move.lines);
  }
  e.soil = clamp(e.soil + 2 * move.merges.length);
  if (move.king) {
    e.pests = 0;
    for (const o of yard) if (PLANTS[o.k]) o.g = clamp((o.g ?? 10) + 25);
    if (yard.length) note(e, "Kral bahçeyi gezdi, her şey canlandı");
  }
  ecoStep(e, yard, sky, random);
}
if (typeof module !== "undefined") module.exports = { planted, newEco, ecoStep, ecoCatchUp, ecoMove, balanceOf, basketSize, visitors, ECO_STEP };
