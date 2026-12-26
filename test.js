// Çalıştır: node test.js
const assert = require("node:assert");
const { N, newGame, place, previewMove, spots, isOver, fullLines, kingSpot, dailyGame, DAILY_PIECES } = require("./game.js");

const game = (cells, piece) => {
  const s = newGame();
  for (const [k, bunny] of cells) s.board[k] = { color: 0, bunny };
  s.tray = [piece, piece, piece];
  return s;
};
const domino = { cells: [[0, 0], [0, 1]], color: 1, bunny: 0 };

{ // Son parçanın Kral önizlemesi tahtayı değiştirmez ve yeni parça çekmez.
  const s = game([[19, 1], [26, 2]], domino);
  s.tray = [null, null, domino];
  const before = structuredClone(s);
  const random = Math.random;
  let preview;
  try {
    Math.random = () => assert.fail("Önizlemede parça çekildi");
    assert.equal(previewMove(s, 2, 3, 2), null);
    preview = previewMove(s, 2, 3, 3);
  } finally { Math.random = random; }
  assert.deepStrictEqual(s, before);
  assert.ok(preview.king);
  const { gained, allClear, ...move } = place(s, 2, 3, 3);
  assert.deepStrictEqual(preview, move);
  assert.ok(s.tray.every(Boolean));
}
{ // sıra silme + geçersiz hamle + kombo bitişi
  const s = game([0, 1, 2, 3, 4, 5].map(k => [k, 0]), domino);
  assert.equal(place(s, 0, 0, 5), null);
  assert.equal(place(s, 0, 0, 7), null);
  const e = place(s, 0, 0, 6);
  assert.equal(e.lines, 1);
  assert.equal(e.gained, 2 + 10 + 10 + 300);
  assert.ok(s.board.every(x => !x));
  assert.equal(place(s, 0, 0, 0), null); // kullanılmış parça
  s.tray = [domino, domino, domino, domino];
  place(s, 0, 0, 0); place(s, 1, 2, 0);
  assert.equal(s.combo, 1);
  place(s, 2, 4, 0);
  assert.equal(s.combo, 0);
}
{ // yavru + yavru = büyük; blok yerinde kalır
  const s = game([[0, 1]], domino);
  const e = place(s, 0, 1, 0);
  assert.equal(e.king, false);
  assert.deepEqual([s.board[0].bunny, s.board[8].bunny], [0, 2]);
}
{ // zincir: yavru + yavru, büyük + büyük = Kral, 3x3 temizlenir
  const s = game([[19, 1], [26, 2], [9, 0], [45, 0]], domino); // hedef 27
  assert.ok(kingSpot(s.board, 27) && !kingSpot(s.board, 28) && !kingSpot(s.board, 26));
  const e = place(s, 0, 3, 3);
  assert.ok(e.king);
  assert.equal(s.board[26], null);
  assert.ok(s.board[9] && s.board[45]);
}
{ // köşegen komşular birleşmez, satır sonu komşu sayılmaz
  const s = game([[7, 1], [17, 1]], domino);
  assert.equal(place(s, 0, 1, 0).merges.length, 0);
}
{ // hava: güneş birleşmeye puan, kar tanesi puan, gün batımı uzun kombo, gece 5x5 Kral
  let s = game([[0, 1]], domino); s.sky = 0;
  assert.equal(place(s, 0, 1, 0).gained, 2 + 20 + 10);
  s = game([], domino); s.sky = 2; s.flakes = [0, 1, 40];
  assert.equal(place(s, 0, 0, 0).gained, 2 + 30);
  assert.ok(s.flakes.length === 3 && s.flakes.includes(40) && s.flakes.every(k => !s.board[k]));
  s = game([], domino); s.sky = 3; s.combo = 1; s.tray = [domino, domino, domino, domino, domino];
  for (const i of [0, 1, 2]) place(s, i, i * 2, 0);
  assert.equal(s.combo, 1); place(s, 3, 6, 0); assert.equal(s.combo, 0);
  s = game([[19, 1], [26, 2], [9, 0], [45, 0], [63, 0]], domino); s.sky = 4;
  assert.deepEqual(previewMove(s, 0, 3, 3).cleared.map(x => x.k).sort(), place(s, 0, 3, 3).cleared.map(x => x.k).sort());
  assert.ok(!s.board[9] && !s.board[45] && s.board[63]);
}
{ // Günün Yuvası herkeste aynı, 30 parçada biter, Math.random kullanmaz
  const random = Math.random;
  Math.random = () => assert.fail("Günün Yuvası rastgele olmamalı");
  try {
    assert.deepEqual(dailyGame(20261226), dailyGame(20261226));
    assert.notDeepEqual(dailyGame(20261226).tray, dailyGame(20261227).tray);
    let full = 0;
    for (let d = 0; d < 200; d++) {
      const s = dailyGame(20270101 + d); let moves = 0;
      assert.ok(!isOver(s) && !fullLines(s.board).length);
      while (!isOver(s)) { const i = s.tray.findIndex(p => p && spots(s.board, p).length); assert.ok(place(s, i, ...spots(s.board, s.tray[i])[0])); moves++; }
      assert.ok(moves <= DAILY_PIECES); full += moves === DAILY_PIECES;
    }
    assert.ok(full > 0);
    const s = dailyGame(20270101); s.queue = []; s.board.fill(null); for (const i of [0, 1, 2]) { s.board.fill(null); place(s, i, 0, 0); }
    assert.ok(isOver(s));
  } finally { Math.random = random; }
}
{ // oyun sonu
  const s = game([], domino);
  for (let k = 0; k < 64; k++) if ((k + (k >> 3)) % 2) s.board[k] = { color: 0, bunny: 0 };
  assert.ok(isOver(s));
}
// Açgözlü bot: kurallar tutarlı mı, oyun makul sürede bitiyor mu?
function playBot() {
  const s = newGame(); let moves = 0, kings = 0, merges = 0;
  while (!isOver(s) && moves < 2000) {
    const all = s.tray.flatMap((p, i) => p ? spots(s.board, p).map(a => [i, ...a]) : []);
    const full = m => { const b = s.board.slice(); s.tray[m[0]].cells.forEach(([y, x]) => b[(m[1] + y) * N + m[2] + x] = 1); return fullLines(b).length; };
    const m = all.map(m => [full(m) + Math.random() * .5, m]).sort((a, b) => b[0] - a[0])[0][1];
    const at = (m[1] + s.tray[m[0]].cells[s.tray[m[0]].bunny][0]) * N + m[2] + s.tray[m[0]].cells[s.tray[m[0]].bunny][1], hinted = kingSpot(s.board, at);
    const e = place(s, ...m);
    if (hinted) assert.ok(e.king);
    assert.ok(e); assert.equal(fullLines(s.board).length, 0); assert.ok(s.board.every(x => !x || x.bunny < 3));
    moves++; kings += e.king; merges += e.merges.length;
  }
  return [moves, merges, kings, s.score];
}
const stats = [];
{ // Bot ve parça dağıtımı aynı diziyi kullansın, diğer testler etkilenmesin.
  const random = Math.random;
  let seed = 20261227;
  try {
    Math.random = () => {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
      return seed / 2 ** 32;
    };
    for (let g = 0; g < 60; g++) stats.push(playBot());
  } finally { Math.random = random; }
}
const avg = i => Math.round(stats.reduce((a, x) => a + x[i], 0) / stats.length);
console.log(`tamam. bot ort.: ${avg(0)} hamle, ${avg(1)} birleşme, ${avg(2)} kral, ${avg(3)} puan`);
{ // sw.js sürümü dosyalarla uyuşmazsa telefonlar güncellemeyi almaz
  const fs = require("node:fs"), sw = fs.readFileSync(__dirname + "/sw.js", "utf8"), hash = require("node:crypto").createHash("sha1");
  for (const f of JSON.parse(sw.match(/FILES = (\[.*\])/)[1])) hash.update(fs.readFileSync(__dirname + "/" + (f === "./" ? "index.html" : f)));
  const want = hash.digest("hex").slice(0, 8);
  assert.equal(sw.match(/VERSION = "(.*?)"/)[1], want, `sw.js içindeki VERSION "${want}" olmalı`);
}
{ // Sayfadaki kod yazım hatası içerirse oyun hiç açılmaz
  const fs = require("node:fs");
  for (const f of ["index.html", "kacis/index.html"])
    for (const [, code] of fs.readFileSync(__dirname + "/" + f, "utf8").matchAll(/<script>([\s\S]*?)<\/script>/g)) new Function(code);
}
{
  const {progress,daily,rotatePiece,earn} = require("./garden.js"), {outfits,sets,halil,wornSet,wear} = require("./outfits.js");
  const purse={}; let got=0; for(let i=0;i<100;i++) got+=earn(purse,1);
  assert.equal(got,150); assert.equal(earn(purse,0),0); assert.equal(earn({},4),6);
  { // Katlayıcı: puan yetmezse alınmaz, seviye puanı düşmez, süre üstüne eklenir, bitince kazanç eski haline döner
    const {BOOSTS,spendable,boostRate,buyBoost} = require("./garden.js"), now=1e12, p={xp:BOOSTS[0][2]+BOOSTS[1][2]-1};
    assert.equal(boostRate(p,now),1); assert.ok(buyBoost(p,0,now)); assert.equal(p.boost,now+36e5);
    assert.ok(!buyBoost(p,1,now)); assert.equal(p.boost,now+36e5); assert.equal(spendable(p),BOOSTS[1][2]-1);
    p.xp++; assert.ok(buyBoost(p,1,now+1000)); assert.equal(p.boost,now+3*36e5); assert.equal(spendable(p),0); assert.equal(p.xp,BOOSTS[0][2]+BOOSTS[1][2]);
    assert.equal(boostRate(p,p.boost-1),2); assert.equal(boostRate(p,p.boost),1);
    assert.equal(earn({boost:Date.now()+1e5},10),30); assert.equal(earn({boost:Date.now()-1},10),15);
    BOOSTS.reduce((a,b)=>(assert.ok(b[2]>a[2]&&b[2]/b[1]<a[2]/a[1],"uzun süre daha pahalı ama saati daha uygun"),b));
  }
  const me={own:[],on:{}}; let money=600;
  const byShelf=Object.groupBy(Object.values(outfits),o=>o.slot);
  assert.equal(Object.keys(outfits).length,150);
  assert.ok(sets.every(s=>s.ids.length===5&&s.ids.every(id=>outfits[id].price===s.price)));
  assert.equal(Object.keys(halil).length,5);
  for(const [id,o] of Object.entries(halil)) assert.ok(id.startsWith("h_")&&!outfits[id]&&o.price>0&&o.crop&&!/NaN|undefined/.test(o.svg));
  const full={on:Object.fromEntries(sets[2].ids.map(id=>[outfits[id].slot,id]))};
  assert.equal(wornSet(full),sets[2]); full.on.bas="bere"; assert.equal(wornSet(full),undefined); assert.ok(!wornSet(null));
  for(const o of Object.values(outfits)) assert.ok(!/NaN|undefined/.test(o.svg));
  for(const shelf of Object.values(byShelf)) shelf.slice(0,10).forEach((o,i)=>{assert.equal(o.price,200*2**i);assert.ok(o.svg&&!/NaN|undefined/.test(o.svg));});
  const pay=n=>money>=n&&(money-=n,true);
  assert.ok(wear(me,"fular",pay)&&wear(me,"papyon",pay));
  assert.deepEqual([money,me.on.boyun],[0,"papyon"]);
  assert.equal(wear(me,"tac",pay),false);
  assert.ok(wear(me,"fular",pay)&&me.on.boyun==="fular"&&wear(me,"fular",pay)&&!me.on.boyun&&me.own.length===2);
  const p={xp:0,merges:0,crowns:0};
  const turn={gained:120,lines:1,merges:[{},{}],king:true};
  assert.equal(progress(p,turn),7);
  assert.equal(progress(p,turn),19);
  assert.equal(progress(p,turn),11);
  assert.equal(p.crowns,3);
  const plain={gained:2,lines:0,merges:[],king:false};
  for(let i=0;i<8;i++) assert.equal(progress(p,plain),0);
  assert.equal(progress(p,plain),5);
  assert.equal(progress(p,plain),0);
  daily(p,new Date(2020,1,1));
  assert.deepEqual(p.counts,[0,0,0]);
  assert.deepEqual(p.paid,[]);
  assert.equal(p.xp,380);
  const piece={cells:[[0,0],[1,0],[1,1]],bunny:2};
  const original=structuredClone(piece);
  for(let i=0;i<4;i++) rotatePiece(piece);
  assert.deepEqual(piece,original);
}
{ // Kombo gösterileri: ×3'ten önce yok, her kombo sıradaki sahne, sonrası rastgele; sıra silmeyen hamle tetiklemez
  const { SHOWS, SHOW_CHANCE, showFor } = require("./party.js"), line = { lines: 1 }, lucky = () => 0;
  const fs = require("node:fs"), css = ["index.html", "club.css"].map(f => fs.readFileSync(__dirname + "/" + f, "utf8")).join("\n");
  const names = [...css.matchAll(/@keyframes ([\w-]+)/g)].map(m => m[1]);
  assert.deepEqual(names.filter((n, i) => names.indexOf(n) !== i), [], "aynı adlı iki animasyon birbirini bozar");
  for (const s of SHOWS) assert.doesNotMatch(fs.readFileSync(__dirname + "/index.html", "utf8"), new RegExp(`^\\.${s}\\b`, "m"), s + " sınıfı oyunda zaten var");
  assert.deepEqual([0, 1, 2].map(c => showFor(line, c, lucky)), [null, null, null]);
  assert.deepEqual(SHOWS.map((_, i) => showFor(line, i + 3, lucky)), SHOWS);
  for (const r of [0, .5, .999]) { const roll = [0, r]; assert.ok(SHOWS.includes(showFor(line, 20, () => roll.shift()))); }
  assert.equal(showFor(line, 5, () => SHOW_CHANCE), null, "her komboda çıkmaz");
  assert.equal(showFor({ lines: 0 }, 6, lucky), null);
  assert.equal(showFor({ lines: 4 }, 1, () => .99), "giant"); assert.equal(showFor({ lines: 1, allClear: true }, 1, () => .99), "giant");
}
{ // Günlük ödül: günde bir kez, art arda büyür, ara verince baştan; çark ihtimalleri yazılan oranlarda
  const L = require("./luck.js"), { outfits } = require("./outfits.js"), never = () => .99, always = () => 0;
  let luck, gifts = [];
  for (let d = 1; d <= 8; d++) {
    const won = L.dailyLuck(luck, d, d - 1, never);
    luck = won.luck; gifts.push(won.gift);
    assert.equal(L.dailyLuck(luck, d, d - 1, always), null, "aynı gün ikinci ödül yok");
    assert.equal(luck.spins, d >= 7 ? 1 : 0, "7. gün çark kesin, hakkı ertesi güne kalır");
  }
  assert.deepEqual(gifts, [...L.DAILY_GIFTS, L.DAILY_GIFTS[0]]);
  assert.equal(L.dailyLuck(luck, 20, 19, never).luck.streak, 1);
  assert.equal(L.dailyLuck(undefined, 5, 4, always).luck.spins, 1);
  assert.equal(L.WHEEL.reduce((s, [, c]) => s + c, 0), 100);
  const seen = L.WHEEL.map(() => 0);
  for (let i = 0; i < 10000; i++) seen[L.spinWheel(() => (i + .5) / 10000)]++;
  L.WHEEL.forEach(([, c], i) => assert.equal(seen[i], c * 100));
  assert.ok(L.WHEEL.filter(([n]) => !n || n >= 250).reduce((s, [, c]) => s + c, 0) < 10, "büyük ödül onda birden seyrek");
  for (const r of [0, .5, .999]) assert.ok(outfits[L.surpriseOutfit(outfits, [], () => r)].price <= L.SURPRISE_MAX);
  assert.equal(L.surpriseOutfit(outfits, Object.keys(outfits), always), undefined);
}
{ // Bahçe: her halka işe yarar, değerler sınırda kalır, konuk bir kez hediye bırakır, uzun ara 8 saatle sınırlı
  const E = require("./eco.js"), all = [...Array(17).keys()], yardOf = kinds => kinds.map(k => ({ k, x: 0, y: 0 }));
  const run = list => {
    const e = E.newEco(0), garden = yardOf(list); let food = 0;
    for (let k = 0; k < 6000; k++) {
      E.ecoMove(e, garden, { lines: k % 5 ? 0 : 1, merges: k % 6 ? [] : [1], king: k % 200 === 0 }, Math.floor(k / 3) % 5);
      food += e.basket; e.basket = 0;
      for (const v of [e.water, e.soil, e.litter, ...garden.map(o => o.g ?? 0)]) assert.ok(v >= 0 && v <= 100);
      assert.ok(e.pests >= 0 && e.pests <= 20 && e.log.length <= 5);
    }
    return { food, e };
  };
  const full = run(all);
  { // Solan bitki toparlanır: tek sıra canlandırır, sulanan bitki tırtıl, yorgun toprak ve karda bile geri gitmez
    for (const sky of [0, 1, 2, 3, 4]) for (const kinds of [[0], [0, 2, 3, 4, 6, 8, 12, 13], [0, 0, 0, 2, 3, 3, 4, 4, 6, 8, 12, 12]]) {
      const e = Object.assign(E.newEco(0), { water: 0, soil: 0, pests: 20 }), garden = yardOf(kinds);
      garden.forEach(o => o.g = 5);
      E.ecoMove(e, garden, { lines: 1, merges: [], king: false }, sky, () => .99);
      assert.ok(e.water >= 12, `hava ${sky}: bir sıra solgunluğu gidermeli`);
      for (let k = 0; k < 40; k++) { const before = garden.map(o => o.g); E.ecoMove(e, garden, { lines: k % 4 ? 0 : 1, merges: [], king: false }, sky, () => .99); assert.ok(e.water >= 12); garden.forEach((o, i) => assert.ok(o.g > before[i], `hava ${sky}: sulanan ${o.k} büyümeli`)); }
    }
  }
  { // geniş bahçe daha çok bitkiyi besler; dar alana sıkışınca toprak yorulur
    const crowd = plots => { const e = E.newEco(0); e.plots = plots; const y = yardOf([...all, ...all, ...all]); let food = 0; for (let k = 0; k < 3000; k++) { E.ecoStep(e, y, Math.floor(k / 3) % 5); food += e.basket; e.basket = 0; } return food; };
    assert.ok(crowd(3) > crowd(1) * 1.5);
  }
  for (const missing of [[1], [5, 7], [9]]) assert.ok(run(all.filter(i => !missing.includes(i))).food < full.food * .85, "eksik halka: " + missing);
  assert.equal(new Set(full.e.seen).size, full.e.seen.length);
  assert.equal(full.e.gift, full.e.seen.reduce((s, i) => s + (i === 11 ? 250 : 25), 0));
  { // Depodaki parça (Kaçış'taki köyden de kaldırılabilir) büyümez, bahçede sayılmaz; kalanlar büyür
    const e = E.newEco(0), yard = [{ k: 0, x: 0, y: 0, g: 10 }, { k: 2, x: 0, y: 0, g: 10, d: true }];
    for (let k = 0; k < 5; k++) E.ecoMove(e, E.planted(yard), { lines: 1, merges: [], king: true }, 0);
    assert.ok(yard[0].g > 10); assert.equal(yard[1].g, 10); assert.equal(yard.length, 2);
    // Her çağrı depoyu ayıklamalı
    const src = require("node:fs").readFileSync(__dirname + "/club.js", "utf8") + require("node:fs").readFileSync(__dirname + "/index.html", "utf8");
    assert.doesNotMatch(src, /eco(CatchUp|Move)\(profile\.eco, profile\.yard/);
  }
  const e = E.newEco(0); let n = 0;
  E.ecoCatchUp(e, yardOf(all), 30 * 864e5, () => (n++, 0)); assert.equal(n, 48); assert.equal(e.t, 30 * 864e5);
  E.ecoCatchUp(e, yardOf(all), 0, () => assert.fail("saat geri alınınca ilerlemez")); assert.equal(e.t, 0);
}
{ // Bahçedeki her parça ve konuk her büyüme aşamasında düzgün çizilir, bilgisi tam
  const fs = require("node:fs"), read = f => fs.readFileSync(__dirname + "/" + f, "utf8");
  const { kinds, drawKind, guests, visitors, PLANTS } = require("node:vm").runInNewContext(["outfits.js", "eco.js", "yard.js"].map(read).join("\n") + ";({ kinds, drawKind, guests, visitors, PLANTS })", {});
  assert.equal(kinds.length, 26);
  assert.equal(guests.length, visitors.length);
  const tidy = (svg, name) => {
    assert.ok(svg.length > 60 && !/NaN|undefined|null|Infinity/.test(svg), name);
    for (const tag of ["g", "svg"]) assert.equal((svg.match(new RegExp(`<${tag}[ >]`, "g")) || []).length, (svg.match(new RegExp(`</${tag}>`, "g")) || []).length, name + " " + tag);
  };
  kinds.forEach((kd, k) => {
    for (const g of [0, 30, 60, 100]) tidy(drawKind(k, g), kd.name);
    assert.ok(kd.price > 0 && kd.size >= 20 && kd.role && ["Tarla", "Bitki", "Hayvan", "Yapı", "Süs"].includes(kd.group), kd.name);
    if (PLANTS[k]) assert.notEqual(drawKind(k, 10), drawKind(k, 100), kd.name + " büyüdükçe değişmeli");
  });
  guests.forEach((g, i) => tidy(g(), visitors[i][0]));
}
{ // sw.js: kayıtlı sürüm bütün kalır, sunucu hatasında ve yavaş sayfada tümüyle kayıttan açılır
  const on = {}, saved = new Map([["/", "eski"], ["/club.js", "eski"]]), put = [];
  let net;
  const cache = { match: async r => saved.get(new URL(r.url).pathname), put: async r => { put.push(r.url); } };
  require("node:vm").runInNewContext(require("node:fs").readFileSync(__dirname + "/sw.js", "utf8"), {
    self: { addEventListener: (n, f) => on[n] = f }, caches: { open: async () => cache }, location: { origin: "https://x" }, URL,
    fetch: r => net(r), setTimeout: f => setTimeout(f, 5)
  });
  const ask = (path, ids, mode) => { let out; on.fetch({ request: { url: "https://x" + path, method: "GET", mode }, ...ids, respondWith: p => out = p, waitUntil() {} }); return out; };
  const ok = { ok: true, clone: () => ok };
  (async () => {
    net = async () => ok;
    assert.equal(await ask("/", { resultingClientId: "a" }, "navigate"), ok);
    assert.equal(await ask("/club.js", { clientId: "a" }), ok);
    assert.deepEqual(put, []);
    net = async () => ({ ok: false });
    assert.equal(await ask("/club.js", { clientId: "a" }), "eski");
    net = () => new Promise(() => {});
    assert.equal(await ask("/", { resultingClientId: "b" }, "navigate"), "eski");
    net = async () => ok;
    assert.equal(await ask("/club.js", { clientId: "b" }), "eski");
    assert.equal(await ask("/baska.png", { clientId: "b" }), ok);
    assert.deepEqual(put, ["https://x/baska.png"]);
  })().catch(e => { console.error(e); process.exitCode = 1; });
}
{ // Ay Patikası: her bölüm sabit üç parçayla, önizlemenin gösterdiği hamlelerle çözülebilir.
  const { MOON, moonGame, lightsLeft, moonTotal } = require("./moon.js");
  const paths = [
    [[1,3,3]],
    [[2,1,2],[1,6,2]],
    [[0,2,3]],
    [[2,3,3]],
    [[2,3,1],[0,3,3]],
    [[2,1,1],[0,6,5]],
    [[2,3,0],[0,3,3]],
    [[1,4,1],[0,3,3],[2,4,4]],
    [[1,3,3],[0,5,1],[2,5,4]]
  ];
  assert.equal(paths.length, MOON.length);
  paths.forEach((moves, index) => {
    const s = moonGame(index + 1), initial = structuredClone(s);
    assert.equal(s.board.length, N * N);
    assert.equal(fullLines(s.board).length, 0);
    assert.equal(s.tray.length, 3);
    assert.ok(s.tray.every(p => p.cells[p.bunny]));
    assert.equal(lightsLeft(s), moonTotal(index + 1) - moonTotal(index));
    for (const move of moves) {
      const before = structuredClone(s), preview = previewMove(s, ...move);
      assert.deepEqual(s, before);
      assert.ok(preview && lightsLeft(s), "Bölüm " + s.moon);
      const e = place(s, ...move);
      assert.deepEqual(preview.cleared, e.cleared);
      assert.equal(lightsLeft(before) - lightsLeft(s), e.cleared.filter(x => x.light).length);
    }
    assert.equal(s.tray.filter(Boolean).length, 3 - moves.length);
    assert.equal(lightsLeft(s), 0, "Bölüm " + s.moon);
    assert.deepEqual(moonGame(index + 1), initial);
  });
  const stuck = moonGame(1);
  for (const move of [[0,0,0],[1,0,2],[2,0,7]]) place(stuck, ...move);
  assert.ok(isOver(stuck) && lightsLeft(stuck) > 0);
}
