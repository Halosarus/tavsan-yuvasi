// Godot'un web dükkânından gelen çağrıyı tarayıcı deposuyla sınar.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const { newEco } = require("./eco.js");
const file = __dirname + "/kacis/market.js";
const json = JSON.stringify;
const carrot = {k:12, x:50, y:22, p:200};
const eco = {...newEco(1798329600123), water:34.123456789012344, basket:7, extra:{first:1, second:2}};
const tulip = {k:0, x:44, y:20, g:32.753433154871235, custom:"çiçek"};
const profile = {newGarden:true, yard:[tulip], eco, farm:true, xp:125, boost:1798333200123};
const buy = [500, 200, "[]", json([carrot]), "{}", "{}"];

function shop(bahce, fail) {
  const data = new Map([["yuva.bank", "500"], ["yuva.delta", "13"], ["yuva.koy", '{"items":[]}']]);
  if (bahce !== undefined) data.set("bahce", json(bahce));
  const localStorage = {
    getItem: key => data.get(key) ?? null,
    removeItem: key => data.delete(key),
    setItem(key, value) {
      if (key === fail) throw new DOMException("Dolu", "QuotaExceededError");
      data.set(key, String(value));
    }
  };
  const window = {localStorage};
  vm.runInNewContext(fs.readFileSync(file, "utf8"), {window, localStorage});
  assert.equal(typeof window.yuvaTrade, "function", "Godot dükkânı için yuvaTrade gerekli");
  return {room:window.yuvaRoom, trade:window.yuvaTrade, data, saved:()=>JSON.parse(data.get("bahce"))};
}

test("İlk tarla ana oyunda sıfırlanmaz, aynı çağrı iki kez ödeme almaz", () => {
  const {data, trade, saved} = shop();
  assert.equal(trade(...buy), "ok");
  assert.deepEqual(saved(), {newGarden:true, yard:[carrot]});
  assert.equal(data.get("yuva.bank"), "300");
  assert.equal(data.get("yuva.delta"), "13");
  assert.equal(data.get("yuva.koy"), '{"items":[]}');
  rejectUnchanged(data, trade, ...buy);
});

function rejectUnchanged(data, trade, ...args) {
  const before = new Map(data);
  const result = trade(...args);
  assert.ok(typeof result === "string" && result && result !== "ok", result);
  assert.deepEqual(data, before);
}

test("Godot anahtar sırasını ve ondalıkları değiştirse de özgün değerler korunur", () => {
  const {data, trade, saved} = shop(profile);
  const yard = [{custom:"çiçek", g:32.7534331548712, k:0, x:44, y:20}];
  const round = json({...eco, water:34.1234567890123, extra:{second:2, first:1}});
  assert.equal(trade(500, 200, json(yard), json([...yard,carrot]), round, round), "ok");
  assert.deepEqual(saved(), {...profile, yard:[tulip,carrot]});
  assert.equal(data.get("yuva.bank"), "300");
});

test("Su, gübre ve büyüme desteği ilgili değerleri günceller", () => {
  const {data, trade, saved} = shop(profile);
  const yard = json([tulip]), watered = {...eco,water:80}, fertile = {...watered,soil:95};
  const grown = [{...tulip,g:56.7534331548712}];
  assert.equal(trade(500, 40, yard, yard, json(eco), json(watered)), "ok");
  assert.equal(trade(460, 50, yard, yard, json(watered), json(fertile)), "ok");
  assert.equal(trade(410, 60, yard, json(grown), json(fertile), json(fertile)), "ok");
  assert.deepEqual(saved(), {...profile, yard:grown, eco:fertile});
  assert.equal(data.get("yuva.bank"), "350");
});

test("Eski bahçeyi dönüştürmez, boş profilde puanları korur", () => {
  for (const legacy of [{garden:[0]}, {garden:{old:1}}, {yard:[tulip]}, {home:3}]) {
    const {data, trade} = shop(legacy);
    rejectUnchanged(data, trade, 500, 200, json(legacy.yard || []), json([...(legacy.yard || []),carrot]), "{}", "{}");
  }
  const {trade, saved} = shop({home:0, xp:37});
  const fresh = newEco(1798329600123);
  assert.equal(trade(...buy.slice(0,5), json(fresh)), "ok");
  assert.deepEqual(saved(), {home:0,xp:37,newGarden:true,yard:[carrot],eco:fresh});
});

test("Yeni bahçede geçersiz ekoloji kaydedilmez", () => {
  const {data, trade} = shop();
  const fresh = newEco(1798329600123);
  for (const env of [{...fresh, water:101}, {...fresh,soil:null}, {log:[],seen:[],t:fresh.t}])
    rejectUnchanged(data, trade, ...buy.slice(0,5), json(env));
});

test("Fiyat, bakiye veya anlık kayıt geçersizse ödeme alınmaz", () => {
  const {data, trade} = shop();
  for (const price of [-1, 0, 0.5, NaN, 501]) rejectUnchanged(data, trade, 500, price, ...buy.slice(2));
  rejectUnchanged(data, trade, 499, ...buy.slice(1));
  for (const raw of ["{", "null", "[]", '{"yard":false}', '{"eco":"bozuk"}']) {
    data.set("bahce", raw);
    rejectUnchanged(data, trade, ...buy);
  }
  data.delete("bahce");
  data.delete("yuva.bank");
  rejectUnchanged(data, trade, ...buy);
});

test("Eski görünüm, etkisiz işlem, ürün kaybı veya ilgisiz değişiklik reddedilir", () => {
  const {data, trade} = shop(profile);
  const before = json([tulip]), after = json([tulip,carrot]), e = json(eco);
  rejectUnchanged(data, trade, 500, 200, "[]", after, e, e);
  rejectUnchanged(data, trade, 500, 200, before, after, json({...eco, t:eco.t-1}), e);
  rejectUnchanged(data, trade, 500, 200, before, after, e, json({...eco,basket:0}));
  for (const result of [before, "[]", "{", "null", json([carrot]), json([{...tulip,custom:null},carrot])])
    rejectUnchanged(data, trade, 500, 200, before, result, e, e);
});

for (const key of ["bahce", "yuva.bank"]) test(key+" yazılamazsa iki kayıt da korunur", () => {
  for (const old of [undefined, {xp:54}]) {
    const {data, trade} = shop(old, key);
    rejectUnchanged(data, trade, ...buy);
  }
});

test("Köyüm sayfası kayıt köprüsünü motordan önce yükler ve paket boyutlarını doğru bildirir", () => {
  const html = fs.readFileSync(__dirname + "/kacis/index.html", "utf8");
  const bridge = html.indexOf('src="market.js"');
  assert.ok(bridge >= 0 && bridge < html.indexOf("engine.startGame("));
  const sizes = JSON.parse(html.match(/const GODOT_CONFIG = (.+);/)[1]).fileSizes;
  for (const f of ["index.pck","index.wasm"]) assert.equal(sizes[f], fs.statSync(__dirname+"/kacis/"+f).size);
});

const home = {k:14,x:30,y:14};
const chair = {k:0,c:3,r:0};
test("Aynı tür iki evin eşyaları ayrıdır, taşıma ve depodan çıkarma ücretsizdir",()=>{
  const {room,data,saved}=shop({...profile,yard:[home,home]});
  const before=json(saved().yard);
  assert.equal(room(500,before,1,json([chair])),"ok");
  assert.deepEqual(saved(),{...profile,yard:[home,{...home,room:[chair]}]});
  assert.equal(data.get("yuva.bank"),"460");
  rejectUnchanged(data,room,460,before,1,json([chair]));
  for (const c of [11,-1,4]) {
    assert.equal(room(460,json(saved().yard),1,json([{...chair,c,r:1}])),"ok");
    assert.equal(data.get("yuva.bank"),"460");
    assert.equal(saved().yard[1].room[0].c,c);
  }
});
test("Eşya alımında geçersiz konum, çakışma, tür değiştirme ve yetersiz bakiye reddedilir",()=>{
  const {room,data,saved}=shop({...profile,yard:[{...home,room:[chair]},tulip,{...home,d:true}]});
  const before=json(saved().yard);
  for(const row of [[chair,chair],[chair,{...chair,c:31}],[chair,{...chair,c:35}],[{...chair,k:1}],[],[chair,{k:110,c:1,r:0}]])
    rejectUnchanged(data,room,500,before,0,json(row));
  for(const i of [1,2,-1]) rejectUnchanged(data,room,500,before,i,json([chair]));
  data.set("yuva.bank","3");
  rejectUnchanged(data,room,3,before,0,json([chair,{...chair,c:5}]));
});
for(const fail of ["bahce","yuva.bank"]) test("Ev eşyası kayıt hatasında bakiye ve oda korunur / "+fail,()=>{
  const {room,data,saved}=shop({...profile,yard:[home]},fail);
  rejectUnchanged(data,room,500,json(saved().yard),0,json([chair]));
});

test("110 dekorasyonun tamamı satın alınır, yeniden konumlandırılır ve aynı fiyatla doğrulanır",()=>{
  const prices = JSON.parse(fs.readFileSync(file,"utf8").match(/const costs = (\[[^;]+\]);/)[1]);
  assert.equal(prices.length,110);
  assert.deepEqual(prices.slice(0,10),[40,70,110,140,30,45,60,120,90,35]);
  for(const [k,price] of prices.entries()) {
    assert.ok(Number.isInteger(price) && price>0 && price<=500);
    const {room,data,saved}=shop({...profile,yard:[home]});
    assert.equal(room(500,json([home]),0,json([{k,c:1,r:0}])),"ok");
    assert.equal(room(500-price,json(saved().yard),0,json([{k,c:9,r:3}])),"ok");
    assert.equal(+data.get("yuva.bank"),500-price);
    assert.equal(saved().yard[0].room[0].k,k);
  }
});
