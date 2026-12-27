const profile = {xp:0, merges:0, crowns:0, home:0, effects:100, music:0, sky:-1, ...store.get("bahce")};
// Bahçe 26 Aralık 2026'da baştan kuruldu: eski bahçesi olanınki bir kez sıfırlanır, telafi verilir. Eskisi yedekte durur.
const SORRY_GIFT = 2000;
if (!profile.newGarden) {
  const old = profile.garden || profile.yard || [...Array(profile.home).keys()];
  if (old.length) { profile.oldGarden = old; profile.sorry = true; }
  profile.yard = [];
  profile.eco = null;
  profile.newGarden = true;
  delete profile.garden;
}
// Tavşanın ve dolabı Kaçış oyunuyla ortak: {color, own:[kimlik], on:{yer:kimlik}}
let mine = store.get("yuva.dolap") || profile.me || null;
const saveMine = () => store.set("yuva.dolap", mine);
if (profile.me && saveMine()) delete profile.me;
// Bahçe ekosistemi: oyun kapalıyken de yavaş yavaş yaşar.
profile.eco ??= newEco(Date.now());
const takeGift = () => { const gift = profile.eco.gift || 0; profile.eco.gift = 0; return gift; };
function tend() {
  const auto = Math.floor(Date.now()/ECO_STEP), steps = ecoCatchUp(profile.eco, planted(profile.yard), Date.now(), k => profile.sky < 0 ? (auto+k)%5 : profile.sky);
  if (steps) bank(takeGift());
  return steps;
}
const panel = $("panel");
const rank = () => Math.min(2, Math.max(0,profile.crowns-1));
const saveProfile = () => store.set("bahce", profile);
// Kaçış ilk açılışında kendi 10 havuçluk hediyesini veya eski bakiyeyi ekler.
const balance = () => store.get("yuva.bank") ?? (store.get("yuva.delta") || 0);
function bank(amount) {
  if (amount === 0) return saveProfile();
  const total = balance()+amount;
  if (total < 0) return false;
  const result = savePair("bahce", profile, walletKey(), total);
  if (result === "ok") return true;
  // Bir sonraki hamle veya bahçe adımı bekleyen kazancı tekrar dener.
  if (amount > 0) profile.eco.gift = (profile.eco.gift || 0) + amount;
  if (result === "conflict") alert("Kayıt geri alınamadı. Bakiyeni kontrol et.");
  return false;
}
function walletKey() {
  return store.get("yuva.bank") === null ? "yuva.delta" : "yuva.bank";
}
// Pozitif fiyat harcama, negatif fiyat kazanç. Bakiye yazılamazsa ilk kaydı geri al.
function trade(price, key, next) {
  const total = balance() - price;
  if (total < 0) return false;
  return persist(key, next, price ? walletKey() : null, total);
}
function persist(key, next, secondKey, second) {
  const result = savePair(key, next, secondKey, second);
  if (result === "ok") return true;
  alert(result === "conflict" ? "Kayıt geri alınamadı. Oyunu yeniden açıp bakiyeni kontrol et."
    : "Kaydedilemedi. Tarayıcının depolama iznini ve boş alanını kontrol et.");
  return false;
}
// Sırası game.js içindeki hava numaralarıyla aynı.
if (profile.sorry === true && trade(-SORRY_GIFT,"bahce",{...profile,sorry:"göster"})) profile.sorry = "göster";
function apology() {
  show(`<section class="hero">${avatar()}<h2>Özür dileriz!</h2>Bahçeyi baştan kurduk: artık yaşayan bir ekosistem ve her şeyi sürükleyip kendin yerleştiriyorsun. Bu yüzden eski bahçendekiler silindi.</section>
    <section><h2>Telafi hediyen: ${tl(SORRY_GIFT)} 🥕</h2><p>Cüzdanına eklendi. Kıyafetlerin, puanların ve havuçların olduğu gibi duruyor.</p><button id="toNew">🌿 Yeni bahçemi kur</button></section>`,"Bahçe yenilendi");
  delete profile.sorry; saveProfile();
  $("toNew").onclick=()=>garden();
}
const skies = [["☀️ Güneş","Birleşme +10 puan"],["🌧️ Yağmur","Her sıra +1 🥕"],["❄️ Kar","Kar tanesi +15 puan"],["🌇 Gün batımı","Kombo daha uzun sürer"],["🌙 Gece","Kral 5×5 temizler"]];
function weather() {
  const sky = state.daily ? state.sky : profile.sky < 0 ? Math.floor(Date.now()/120000)%5 : profile.sky, header = document.querySelector("header");
  const changed = header.dataset.sky !== String(sky);
  state.sky = sky;
  snow(state);
  header.dataset.sky = document.body.dataset.sky = sky;
  document.querySelector('meta[name="theme-color"]').content = ["#8fd3ee","#5d7f99","#8ea6ba","#ec9289","#141a42"][sky];
  document.body.classList.toggle("night",sky===4);
  $("skyNote").textContent = skies[sky][0].split(" ")[0]+" "+skies[sky][1];
  if (changed) drawBoard();
}
setInterval(() => {
  if (document.hidden || held || key) return;
  const ended = profile.boost && boostRate(profile) === 1;
  if (ended) { delete profile.boost; saveProfile(); }
  weather();
  if (tend() || ended) updateClub();
}, 30000);
weather();
function available(i) { return !state.daily && state.score>=gates[i][0] && !state["gate"+i]; }
let lastGrove, lastAvatar;
function updateClub() {
  $("club").textContent = (boostRate(profile)>1 ? "⚡" : "")+(giftDue()||profile.luck?.spins ? "🎁 " : "")+(gates.some((_,i)=>available(i)) ? "🌀 " : "")+"Yuvam 🥕"+balance();
  const e = profile.eco, shown = [], seen = new Set();
  for (const o of profile.yard) {
    if (o.d || seen.has(o.k) || kinds[o.k].group==="Süs") continue;
    seen.add(o.k);
    shown.push(o);
    if (shown.length===12) break;
  }
  const grove = JSON.stringify([shown.map(o=>[o.k,o.g]), e.basket>=10 ? e.basket : 0]);
  if (lastGrove !== grove) {
    $("grove").innerHTML = (shown.map(o=>`<span class="${o.k===BUTTERFLY||o.k===BEE?"fly2":""}">${drawKind(o.k,o.g??10)}</span>`).join("") || "<b>🌱 Bahçeni kur</b>")+(e.basket>=10?`<b>🧺${e.basket}</b>`:"");
    lastGrove = grove;
  }
  const look = JSON.stringify([mine?.color,mine?.on]);
  if (lastAvatar !== look) {
    $("me").innerHTML = avatar();
    lastAvatar = look;
  }
  const saved = todaysGame();
  $("today").textContent = state.daily ? "📅 "+left(state)+" parça kaldı" : saved?.done ? "📅 "+saved.score+" ✓" : "📅 Günün Yuvası";
  $("restart").textContent = state.daily ? "↩" : "↻";
  $("restart").setAttribute("aria-label",state.daily ? "Kendi oyununa dön" : "Yeniden başla");
}
addEventListener("storage", () => { mine = store.get("yuva.dolap") || mine; updateClub(); });
const saveBoard = () => { saveGame(); draw(); };
function offerRevive() {
  const btn = $("revive");
  btn.hidden = !!state.revived || !!state.daily;
  btn.disabled = balance()<10;
  btn.textContent = "Devam et · 10 🥕 ("+balance()+" var)";
}
// Satın alınan hamleyi kopyada hazırla. Ödeme ve oyun kaydı birlikte başarılı olunca ekrana yansıt.
function paidMove(cost, apply) {
  if (state.daily || balance() < cost) return false;
  const next = JSON.parse(JSON.stringify(state));
  apply(next);
  if (!trade(cost, "oyun", next)) return false;
  state = next;
  return true;
}
$("revive").onclick = () => {
  if (state.revived || state.daily || !isOver(state)) return;
  if (!paidMove(10, next => {
    next.revived = true;
    next.board.fill(null,16,48);
    next.tray = deal(next.board);
    snow(next);
  })) return;
  document.body.classList.remove("over");
  $("end").close();
  draw();
};
function music() {
  clearInterval(music.timer);
  if (!profile.music || muted || document.hidden || !unlock()) return;
  let i=0;
  const note = () => {
    if (audio.state!=="running") return;
    const osc=audio.createOscillator(), gain=audio.createGain(), t=audio.currentTime;
    osc.frequency.value=[262,330,392,494,440,392,330,294,220,330,392,440,392,330,294,196][i++%16];
    gain.gain.setValueAtTime(0,t);
    gain.gain.linearRampToValueAtTime(profile.music*.0007,t+.05);
    gain.gain.exponentialRampToValueAtTime(.0001,t+.75);
    osc.connect(gain).connect(audio.destination);
    osc.start(t); osc.stop(t+.8);
  };
  note(); music.timer=setInterval(note,420);
}
document.addEventListener("visibilitychange",music);
addEventListener("click",music,{once:true});
function show(content, title="Yuvam") {
  panel.innerHTML = '<div class="cap">'+title+' · 🥕 '+balance()+'<button aria-label="Kapat">×</button></div>'+content;
  panel.querySelector("button").onclick=()=>panel.close();
  if (!panel.open) panel.showModal();
  panel.scrollTop=0;
}
function boostLeft() {
  const minutes=Math.ceil((profile.boost-Date.now())/60000), hours=Math.floor(minutes/60);
  return (hours?hours+" sa ":"")+(minutes%60||!hours?minutes%60+" dk":"").trim();
}
// Yuvam'ın iki sekmesi
const debt=()=>debtNow(store.get("yuva.banka")), owed=(d=debt())=>d.ana+d.faiz;
const homeTabs=at=>`<div class="tabs two"><button id="tabHome" aria-pressed="${!at}">🏡 Yuvam</button><button id="tabBank" aria-pressed="${!!at}">🏦 Banka${owed()?" · borç "+tl(owed()):""}</button></div>`;
const bindTabs=()=>{ $("tabHome").onclick=()=>menu(); $("tabBank").onclick=()=>bankPanel(); };
const PATRON={color:2,on:{bas:"silindir",yuz:"monokl",boyun:"papyon"}};
function bankPanel(note="") {
  const d=debt(), total=owed(d), have=balance(), all=Math.min(have,total), hours=Math.max(1,Math.ceil((d.t+BANK.day-Date.now())/36e5));
  const grows=d.faiz<d.ana?`Faize ${hours} saat var<b>+${tl(Math.min(dailyInterest(d.ana),d.ana-d.faiz))} 🥕</b>`:"Faiz üst sınıra ulaştı, artık büyümüyor.";
  show(homeTabs(1)+`<section class="hero">${avatar("",PATRON)}<h2>Patron Tavşan</h2><span role="status">${note||(total?"Borcunu bekletme, her gün faiz biner.":"Borcun yok, aferin! Havuç lazım olursa buradayım.")}</span></section>
    ${total?`<section><h2>Borcun · ${tl(total)} 🥕</h2><p>Ana borç<b>${tl(d.ana)} 🥕</b></p><p>Biriken faiz<b>${tl(d.faiz)} 🥕</b></p><p>${grows}</p>
    <div class="actions">${[100,500].filter(n=>n<all).map(n=>`<button data-pay="${n}">${tl(n)} öde</button>`).join("")}<button data-pay="${all}" ${all?"":"disabled"}>${all?(all<total?"Elindekini öde":"Hepsini öde")+" · "+tl(all):"Ödeyecek havucun yok"}</button></div></section>`:""}
    <section><h2>Borç çek</h2><div class="actions" style="display:grid;grid-template-columns:repeat(3,1fr)">${BANK.loans.map(n=>`<button data-loan="${n}" ${total+n>BANK.limit?"disabled":""}>${tl(n)} 🥕</button>`).join("")}</div>
    <p>Borcun en çok ${tl(BANK.limit)} 🥕 olana kadar çekebilirsin. Ödenmeyen borca her gün ana borcun %${BANK.rate*100}’u kadar faiz biner. Faiz ana borcu geçmez.</p></section>`,"Banka");
  bindTabs();
  // Pencere açıkken Kaçış borcu değiştirmiş olabilir; işlem anındaki kayıttan hesapla.
  panel.querySelectorAll("[data-pay]").forEach(b=>b.onclick=()=>{
    const now=debt(), n=Math.min(+b.dataset.pay,owed(now),balance());
    if(!n || !trade(n,"yuva.banka",payDebt(now,n))) return bankPanel();
    updateClub(); sound([523,659,784]); bankPanel(owed()?tl(n)+" 🥕 ödedin. Kalan "+tl(owed())+" 🥕.":"Borcun kapandı. Seninle iş yapmak güzel!");
  });
  panel.querySelectorAll("[data-loan]").forEach(b=>b.onclick=()=>{
    const n=+b.dataset.loan, now=debt();
    if(owed(now)+n>BANK.limit) return bankPanel();
    if(!confirm(tl(n)+" havuç borç alınsın mı? Ödeyene kadar her gün "+tl(dailyInterest(n))+" havuç faiz biner.")) return;
    if(!trade(-n,"yuva.banka",addDebt(now,n))) return;
    updateClub(); sound([392,523]); bankPanel("Al bakalım, "+tl(n)+" 🥕. Unutma, defterime yazdım!");
  });
}
function menu() {
  daily(profile);
  const p=profile;
  const badges=[[p.merges>=1,"İlk dost"],[best>=500,"Usta"],[p.crowns>=3,"Efsane"],[p.yard.length>=3,"Bahçıvan"]];
  show(homeTabs(0)+`<section class="hero">${p.crowns?bunny(3,"rank"+rank()):avatar()}
    <h2>${p.crowns?ranks[rank()]+" Tavşan":"Yavru"} · Seviye ${1+Math.floor(p.xp/500)}</h2>
    ${p.xp%500} / 500 puan · ${p.crowns} taç
    <p>Her taçta gelişir. Kral → Kraliçe → Efsanevi. Taç bonusu 3, 5 ve 7 🥕.</p></section>
    <section><h2>Şans</h2><button id="luck">${giftDue()?"🎁 Bugünkü ödülünü al":p.luck.spins?"🎡 Çarkı çevir"+(p.luck.spins>1?" ×"+p.luck.spins:""):"🎁 Ödül takvimi"}</button></section>
    <section><h2>⚡ 2 kat havuç</h2><p>${boostRate(p)>1?`<b>Açık · ${boostLeft()} kaldı</b>`:"Süresi boyunca iki oyunda da kazandığın havuç 2 katına çıkar."}</p>
    <div class="actions">${BOOSTS.map(([name,,price],i)=>`<button data-boost="${i}" ${spendable(p)<price?"disabled":""}>${name}<br><small style="white-space:nowrap">${tl(price)} puan</small></button>`).join("")}</div>
    <p>Harcanabilir seviye puanın<b>${tl(spendable(p))}</b></p><p>Harcayınca seviyen düşmez. Günlük ödül ve çark katlanmaz.</p></section>
    <section><h2>Güçler</h2><div class="actions">
    <button id="turn">↻ Döndür<br>1 🥕</button><button id="mix">🔀 Dağıt<br>4 🥕</button><button id="bomb">💥 Patlat<br>6 🥕</button></div>${state.daily?"<p>Günün Yuvası’nda güçler kapalı; herkes eşit oynar.</p>":""}</section>
    <section><h2>Günlük görevler</h2>${missions.map(([name,n],i)=>`<p>${name} · ${Math.min(n,p.counts[i])}/${n}<b>${p.paid[i]?"✓ Alındı":"+"+tl(MISSION_REWARD*RATE*boostRate(p))+" 🥕"}</b></p>`).join("")}
    <p>Ödüller otomatik eklenir. Gece yarısı yenilenir.</p></section>
    <section><h2>Bahçem</h2><p>Birleşme +1, temizlenen sıra +2 🥕. Havuçlar Kaçış ile ortak.</p>
    <button id="toGarden">🌿 Bahçeme git${p.eco.basket?" · 🧺 "+p.eco.basket+" 🥕":""}</button>${farmButton()}</section>
    <section><h2>Gizli geçitler</h2>${gates.map(([n,name],i)=>`<button id="gate${i}" ${available(i)?"":"disabled"}>${state["gate"+i]?"✓":available(i)?"🌀":"🔒"} ${name} · ${n} puan</button>`).join("")}
    <p>2500 puanda Tavşan Kaçışı’na geçersin.</p></section>
    <section><h2>Rozetler</h2>${badges.map(([ok,name])=>`<p>${name}<b>${ok?"🏅":"🔒"}</b></p>`).join("")}</section>
    <section><h2>Çayır ve ses</h2><label>Hava<select id="sky" ${state.daily?"disabled":""}>${["Otomatik",...skies.map(s=>s[0])].map((s,i)=>`<option value="${i-1}" ${p.sky===i-1?"selected":""}>${s}</option>`).join("")}</select></label>
    ${skies.map(([name,rule])=>`<p>${name}<b>${rule}</b></p>`).join("")}
    <label>Müzik<input id="music" type="range" value="${p.music}"></label>
    <label>Efektler<input id="effects" type="range" value="${p.effects}"></label>${muted?"Ana ses kapalı 🔇":""}</section>`);
  bindTabs();
  $("sky").onchange=e=>{p.sky=+e.target.value; saveProfile(); weather(); saveGame();};
  for (const id of ["music","effects"]) $(id).onchange=e=>{
    p[id]=+e.target.value; saveProfile();
    if(id==="music") music(); else sound([440,660]);
  };
  gates.forEach((_,i)=>$("gate"+i).onclick=()=>mini(i));
  $("toGarden").onclick=()=>garden();
  $("farm").onclick=goFarm;
  $("luck").onclick=()=>!giftDue()&&p.luck.spins?wheelPanel():giftPanel();
  panel.querySelectorAll("[data-boost]").forEach(b=>b.onclick=()=>{
    const [name,,price]=BOOSTS[b.dataset.boost];
    const next={...p};
    if(!confirm(name+" boyunca 2 kat havuç için "+tl(price)+" seviye puanı harcansın mı?") || !buyBoost(next,+b.dataset.boost)) return;
    if(!trade(0,"bahce",next)) return;
    Object.assign(p,next); updateClub(); sound([523,659,784,1047]);
    const top=panel.scrollTop; menu(); panel.scrollTop=top;
  });
  $("mix").disabled=state.daily || balance()<4;
  $("mix").onclick=()=>power(4,next=>next.tray=deal(next.board));
  $("turn").disabled=state.daily || balance()<1;
  $("turn").onclick=()=>choose(false);
  $("bomb").disabled=state.daily || balance()<6 || !state.board.some(Boolean);
  $("bomb").onclick=()=>choose(true);
}
const tl=n=>n.toLocaleString("tr-TR");
// Kaçış'taki 3B köye doğrudan yol: bir kez açılır, sonra hep ücretsiz.
const FARM_PRICE=5000;
const farmButton=()=>`<button id="farm" ${profile.farm||balance()>=FARM_PRICE?"":"disabled"}>🚜 Tarlaya git${profile.farm?"":" · "+tl(FARM_PRICE)+" 🥕"}</button>`;
function goFarm() {
  if(!navigator.onLine) return alert("Tarlaya gitmek için internet gerekiyor.");
  if(!profile.farm) {
    if(!confirm("Tarla yolu "+tl(FARM_PRICE)+" havuca açılsın mı? Bir kez açarsın, sonra hep ücretsiz.") || !trade(FARM_PRICE,"bahce",{...profile,farm:true})) return;
    profile.farm=true;
  } else saveProfile();
  saveGame();
  location.href="kacis/#koy";
}
const calm = open => () => { if (!held && !$("warp") && !document.body.classList.contains("over")) open(); };
$("club").onclick=calm(menu);
$("me").onclick=calm(()=>wardrobe());
$("today").onclick=calm(dailyPanel);

$("grove").onclick=calm(garden);

// Canlı bahçe ve düzenleme modu
const MOVERS=[BUTTERFLY,BEE,HEDGEHOG,CHICKEN];
// Bahçe yana doğru alan alan büyür. Konum x: ilk alan 0-100, ikinci 100-200...
const LAND_PRICES=[2500,5000,10000,20000];
const plots=()=>profile.eco.plots||1;
const maxItems=()=>36+16*(plots()-1);
const isFlat=k=>kinds[k].view===WIDE||kinds[k].key==="path";
const owned=k=>profile.yard.filter(o=>o.k===k).length;
const limitOf=k=>(kinds[k].group==="Süs"?10:4)*plots();
// Aynı türün sonrakisi daha pahalı; süslerin fiyatı sabit.
const priceOf=(k,n=owned(k))=>kinds[k].price*(kinds[k].group==="Süs"?1:n+1);
// Kaldırınca ödenenin yarısı döner. p kaydı olmayanlar eski ucuz fiyattan alındı.
const refund=o=>Math.floor((o.p??kinds[o.k].price/4)/2);
let edit=null, plot="Tarla"; // edit: düzenlemede seçili parçanın sırası, -1 seçim yok, null düzenleme kapalı
function gardenTip(e,yard) {
  const has=k=>hasKind(yard,k), ripe=yard.some(o=>PLANTS[o.k]?.[2]&&o.g>=100);
  return !yard.length?"Boş toprak seni bekliyor. İlk lale "+kinds[TULIP].price+" 🥕."
    : e.basket>=basketSize(yard)?"Sepet doldu. Topla ki bitkiler yeniden ürün versin."
    : e.water<20?"Toprak kuruyor. Bulmacada sıra temizle ya da yağmuru çağır."
    : e.pests>5?"Tırtıllar çoğaldı. Üstlerine dokun"+(has(HEDGEHOG)?".":" ya da bir kirpi al.")
    : ripe&&!has(BEE)&&!has(BUTTERFLY)?"Bitkiler olgun ama tozlayan yok. Kelebek ya da arı al."
    : e.soil<25?"Toprak yoruldu."+(has(MUSHROOM)?" Tavşan birleştir, gübre olur.":" Mantar, dökülen yaprağı gübreye çevirir.")
    : e.water>95?"Toprak suya doydu. Biraz güneş iyi gelir."
    : "Her şey yolunda. Denge arttıkça yeni konuklar gelir.";
}
function describe(o) {
  const {name,role}=kinds[o.k], g=o.g??10;
  if(!PLANTS[o.k]) return name+(role==="Süs"?".":": "+role+".");
  return name+": "+(profile.eco.water<12?"susuz kaldı.":g>=100?(PLANTS[o.k][2]?"olgun, tozlanmayı bekliyor.":"olgun, birazdan toplanır."):"%"+Math.round(g)+" büyüdü.");
}
const placeItem=(el,o)=>{
  const {size}=kinds[o.k], depth=1.12-o.y*.007; // uzaktaki küçük görünür
  el.style.left=o.x/plots()+"%"; el.style.bottom=o.y+"%"; el.style.width=size*depth*(o.s||1)+"px";
  el.style.zIndex=Math.round(isFlat(o.k)?20-o.y/4:100-o.y);
};
function garden(say="") {
  tend(); updateClub();
  const seenX=panel.querySelector(".land")?.scrollLeft||0, wide=plots(), MAX_ITEMS=maxItems();
  const p=profile, e=p.eco, yard=p.yard, out=planted(yard), stored=yard.filter(o=>o.d), editing=edit!==null, chosen=yard[edit], worms=e.pests<1.2?0:Math.min(6,Math.ceil(e.pests/3));
  show(`<div class="land" tabindex="0" aria-label="Bahçe, yana kaydır"><div class="eco ${editing?"editing":""}" data-sky="${state.sky}" style="width:${wide*100}%">
    ${Array.from({length:wide},(_,i)=>`<div class="tile ${i%2?"turned":""}" style="left:${i*100/wide}%;width:${100/wide+.2}%"></div>`).join("")}
    ${yard.map((o,n)=>o.d?"":`<button class="it ${n===edit?"chosen":""}" data-n="${n}" aria-label="${kinds[o.k].name}"><span class="${PLANTS[o.k]?(e.water<12?"dry ":"")+(o.g>=100?"ripe":""):o.k===BEE||o.k===BUTTERFLY?"fly2":""}">${drawKind(o.k,o.g??10)}</span>${n===edit?`<i class="grip ${o.x%100>50?"left":""}" aria-hidden="true">⤢</i>`:""}</button>`).join("")}
    ${editing?"":Array.from({length:worms},(_,k)=>`<button class="it worm" aria-label="Tırtıl" style="left:${8+(k*37)%84}%;bottom:${k%2?34:3}%;width:26px;z-index:101"><span><svg viewBox="0 20 60 34">${art.worm()}</svg></span></button>`).join("")
      +(e.guest?`<button class="it guest" aria-label="${visitors[e.guest.i][0]}" style="left:${74/wide}%;bottom:22%;width:50px;z-index:99"><span><svg viewBox="0 0 60 60">${guests[e.guest.i]()}</svg></span></button>`:"")
      +`<div class="mine" style="left:${88/wide}%">${avatar()}</div>`}</div></div>
    <p class="say2" aria-live="polite">${say||(editing?chosen?"Sürükle: taşı. Köşedeki tutamacı çek: boyutlandır.":"Bir parçaya dokun; taşı ya da boyutlandır.":gardenTip(e,out))}</p>
    <div class="actions">${editing
      ?`<button id="flip" ${chosen?"":"disabled"}>↔ Çevir</button><button id="store" ${chosen?"":"disabled"}>📦 Depo</button><button id="sell" ${chosen?"":"disabled"}>Sat${chosen?" +"+refund(chosen):""}</button><button id="done">✓ Bitti</button>`
      :`<button id="harvest" ${e.basket?"":"disabled"}>🧺 Topla · ${e.basket}/${basketSize(out)}</button><button id="arrange">✏️ Düzenle</button>`}</div>
    ${editing?"":farmButton()}
    ${wide<=LAND_PRICES.length?`<button id="land" ${balance()<LAND_PRICES[wide-1]?"disabled":""}>➕ Yeni alan aç (${wide+1}/${LAND_PRICES.length+1}) · ${tl(LAND_PRICES[wide-1])} 🥕</button>`:""}
    ${editing&&stored.length?`<section><h2>Depo · ${stored.length}</h2><div class="shop">${yard.map((o,n)=>o.d?`<button data-stored="${n}"><span class="pic">${drawKind(o.k,o.g??10)}</span>${kinds[o.k].name}<b>Yerleştir</b></button>`:"").join("")}</div></section>`:""}
    <section><h2>Bahçeye ekle · ${yard.length}/${MAX_ITEMS}</h2><div class="tabs five">${["Tarla","Bitki","Hayvan","Yapı","Süs"].map(t=>`<button data-plot="${t}" aria-pressed="${t===plot}">${t}</button>`).join("")}</div>
    <div class="shop">${kinds.map((kd,k)=>[kd,k]).filter(([kd])=>kd.group===plot).sort((a,b)=>a[0].price-b[0].price).map(([kd,k])=>{const n=owned(k), full=n>=limitOf(k)||yard.length>=MAX_ITEMS;
      return `<button data-plant="${k}" ${full||balance()<priceOf(k)?"disabled":""}><span class="pic">${drawKind(k)}</span>${kd.name}${n?" ×"+n:""}<small>${kd.role}</small><b>${full?"Dolu":tl(priceOf(k))+" 🥕"}</b></button>`;}).join("")}</div></section>
    ${editing?"":`<section class="bars">${[["Su",e.water],["Toprak",e.soil],["Tırtıl",e.pests*5],["Denge",balanceOf(e,out)]].map(([n,v])=>`<label>${n}<progress max="100" value="${Math.round(v)}"></progress><b>${Math.round(v)}</b></label>`).join("")}</section>
    ${e.log.length?`<section><h2>Bahçe günlüğü</h2>${e.log.map(t=>`<p>${t}</p>`).join("")}</section>`:""}
    <section><h2>Konuk defteri · ${e.seen.length}/${visitors.length}</h2><div class="shop guests">${visitors.map(([name,hint],i)=>{const seen=e.seen.includes(i); return `<div class="${seen?"":"unknown"}"><svg viewBox="0 0 60 60" aria-hidden="true">${guests[i]()}</svg>${seen?name:`<small>${hint}</small>`}</div>`;}).join("")}</div></section>
    <section><h2>Nasıl işler?</h2><p>Bahçe her hamlede ve oyun kapalıyken 10 dakikada bir ilerler. Temizlenen sıra sular, birleşme gübreler, Kral her şeyi canlandırır. Hava da bahçeyi etkiler.</p></section>`}`,"Bahçem");
  const scene=panel.querySelector(".eco"), land=panel.querySelector(".land"), tell=text=>panel.querySelector(".say2").textContent=text;
  const again=text=>{const top=panel.scrollTop; garden(text); panel.scrollTop=top;};
  land.scrollLeft=seenX;
  if(!editing) $("farm").onclick=goFarm;
  $("land")?.addEventListener("click",()=>{
    const price=LAND_PRICES[wide-1];
    if(!confirm("Bahçen yana doğru bir alan büyüsün mü? "+tl(price)+" havuç.") || !trade(price,"bahce",{...p,eco:{...e,plots:wide+1}})) return;
    e.plots=wide+1; sound([392,523,659,784]);
    garden("Yeni alan açıldı! Yana kaydır, yerleştirmeye başla.");
    const now=panel.querySelector(".land"); now.scrollTo({left:now.scrollWidth,behavior:"smooth"});
  });
  scene.querySelectorAll("[data-n]").forEach(el=>{
    const n=+el.dataset.n, o=yard[n];
    placeItem(el,o);
    if(o.f) el.firstElementChild.style.scale="-1 1";
    if(editing) arrangeItem(el,o,n,scene,land,again); else el.onclick=()=>tell(describe(o));
  });
  panel.querySelectorAll("[data-plot]").forEach(b=>b.onclick=()=>{plot=b.dataset.plot; again();});
  // Görünen alandaki en boş yer; oyuncu oradan taşır.
  const emptySpot=()=>{
    const from=land.scrollLeft/land.clientWidth*100, room=o=>Math.min(99,...out.map(q=>Math.hypot(q.x-o.x,(q.y-o.y)*1.5)));
    return Array.from({length:24},()=>({x:Math.round(from+12+rand(76)),y:3+rand(42)})).sort((a,b)=>room(b)-room(a))[0];
  };
  panel.querySelectorAll("[data-stored]").forEach(b=>b.onclick=()=>{
    edit=+b.dataset.stored; const o=yard[edit]; delete o.d; Object.assign(o,emptySpot());
    saveProfile(); sound([523,784]); garden(kinds[o.k].name+" depodan çıktı. Sürükleyip yerine koy.");
  });
  panel.querySelectorAll("[data-plant]").forEach(b=>b.onclick=()=>{
    const k=+b.dataset.plant, p=priceOf(k);
    const item={k,p,...emptySpot()};
    if(!trade(p,"bahce",{...profile,yard:[...yard,item]})) return;
    yard.push(item);
    edit=yard.length-1; sound([523,784]); garden(kinds[k].name+" hazır. Sürükleyip yerine koy.");
  });
  if(editing) {
    $("done").onclick=()=>{edit=null; saveProfile(); garden();};
    $("flip").onclick=()=>{chosen.f=!chosen.f; saveProfile(); again();};
    $("sell").onclick=()=>{
      if(chosen.room?.length && !confirm("Ev ve içindeki "+chosen.room.length+" eşya silinecek. Yalnızca yapının satış bedelini alacaksın. Satılsın mı?")) return;
      const next=yard.filter((_,i)=>i!==edit);
      if(!trade(-refund(chosen),"bahce",{...p,yard:next})) return;
      p.yard=next; edit=-1; again(kinds[chosen.k].name+" satıldı.");
    };
    $("store").onclick=()=>{chosen.d=true; edit=-1; saveProfile(); again(kinds[chosen.k].name+" depoda. İstediğin zaman geri koyarsın.");};
    return clearInterval(roam.timer);
  }
  $("arrange").onclick=()=>{edit=-1; garden();};
  $("harvest").onclick=()=>{
    const next={...p,eco:{...e,basket:0}}, n=earn(next,e.basket);
    if(!trade(-n,"bahce",next)) return;
    p.part=next.part; e.basket=0;
    sound([523,659,784]); again("Sepetten "+n+" 🥕 topladın.");
  };
  panel.querySelectorAll(".worm").forEach(b=>b.onclick=()=>{e.pests=Math.max(0,e.pests-3); saveProfile(); sound([660]); b.remove(); tell("Tırtılı ormana taşıdın.");});
  scene.querySelector(".guest")?.addEventListener("click",()=>{sound([784,988]); tell(visitors[e.guest.i][0]+": "+visitors[e.guest.i][1].toLocaleLowerCase("tr")+".");});
  roam();
}
panel.addEventListener("close",()=>{edit=null;});
// Parmakla ya da fareyle taşıma ve boyutlandırma; klavyede oklar taşır, + ve - boyutlandırır.
const resize=(o,scale)=>{o.s=Math.min(2.2,Math.max(.5,Math.round(scale*100)/100));};
function arrangeItem(el,o,n,scene,land,again) {
  const settle=()=>{o.x=Math.min(plots()*100-4,Math.max(4,Math.round(o.x))); o.y=Math.min(50,Math.max(0,Math.round(o.y))); placeItem(el,o);};
  const grip=el.querySelector(".grip");
  if(grip) grip.onpointerdown=ev=>{
    if(ev.button) return;
    ev.preventDefault(); ev.stopPropagation(); grip.setPointerCapture(ev.pointerId);
    // Parça taban ortasından büyür; tutamağın oraya uzaklığı ölçeği verir.
    const r=el.getBoundingClientRect(), far=e=>Math.hypot(e.clientX-(r.left+r.width/2),e.clientY-r.bottom), from=Math.max(12,far(ev)), scale=o.s||1;
    grip.onpointermove=e=>{resize(o,scale*far(e)/from); placeItem(el,o);};
    grip.onpointerup=grip.onpointercancel=()=>{grip.onpointermove=null; saveProfile(); again(kinds[o.k].name+": %"+Math.round((o.s||1)*100)+" boyut.");};
  };
  el.onpointerdown=ev=>{
    if(ev.button) return;
    ev.preventDefault(); el.setPointerCapture(ev.pointerId); el.classList.add("drag");
    const start=scene.getBoundingClientRect(), one=start.width/plots(), from=[ev.clientX-start.left,ev.clientY,o.x,o.y];
    let last=ev;
    const follow=e=>{
      last=e; // sahne kaymış olabilir, yeri her seferinde ölç
      o.x=from[2]+(e.clientX-scene.getBoundingClientRect().left-from[0])/one*100; o.y=from[3]-(e.clientY-from[1])/start.height*100; settle();
    };
    // Parça ekranın kenarına gelince bahçe o yana kayar.
    const slide=setInterval(()=>{
      const r=land.getBoundingClientRect(), way=last.clientX>r.right-26?7:last.clientX<r.left+26?-7:0;
      if(way&&last!==ev) { land.scrollLeft+=way; follow(last); }
    },25);
    el.onpointermove=follow;
    el.onpointerup=el.onpointercancel=()=>{clearInterval(slide); el.onpointermove=null; edit=n; saveProfile(); again(describe(o));};
  };
  el.onkeydown=ev=>{
    const step={ArrowLeft:[-2,0],ArrowRight:[2,0],ArrowUp:[0,2],ArrowDown:[0,-2]}[ev.key];
    if(step) { ev.preventDefault(); o.x+=step[0]; o.y+=step[1]; settle(); saveProfile(); }
    else if(ev.key==="+"||ev.key==="-") { ev.preventDefault(); resize(o,(o.s||1)+(ev.key==="+"?.1:-.1)); placeItem(el,o); saveProfile(); }
    else if(ev.key==="Enter"||ev.key===" ") { ev.preventDefault(); edit=n; again(describe(o)); panel.querySelector(`[data-n="${n}"]`).focus(); }
  };
}
// Arı ve kelebek olgun bitkilere, kirpi ve tavuk tırtıla gider; ekran kapanınca durur.
function roam() {
  clearInterval(roam.timer);
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const go=(el,x,y)=>{ el.firstElementChild.style.scale=x>parseFloat(el.style.left)?"-1 1":"1 1"; el.style.left=x+"%"; el.style.bottom=y+"%"; };
  const walk=()=>{
    const scene=panel.open && panel.querySelector(".eco:not(.editing)");
    if(!scene) return clearInterval(roam.timer);
    const wide=plots(), pos=el=>parseFloat(el.style.left), near=(el,x,far=70)=>Math.abs(pos(el)-x)*wide<far;
    const stroll=(el,far)=>Math.min(96,Math.max(4,pos(el)+(rand(far*2)-far)/wide)); // geniş bahçede bir uçtan ötekine ışınlanmasın
    const ripe=planted(profile.yard).filter(o=>PLANTS[o.k]&&o.g>=55), worms=[...scene.querySelectorAll(".worm")];
    scene.querySelectorAll("[data-n]").forEach(el=>{
      const k=profile.yard[el.dataset.n]?.k;
      if(!MOVERS.includes(k)||!rand(4)) return;
      if(k===BEE||k===BUTTERFLY) {
        const close=ripe.filter(q=>near(el,q.x/wide)), at=close.length&&rand(4)?close[rand(close.length)]:null;
        el.style.zIndex=102;
        at?go(el,(at.x+rand(9)-4)/wide,at.y+10+rand(8)):go(el,stroll(el,40),40+rand(40));
      } else {
        const worm=worms.find(w=>near(el,pos(w)));
        worm&&rand(3)?go(el,pos(worm)+(rand(9)-4)/wide,2):go(el,stroll(el,30),rand(9));
      }
    });
    const guest=scene.querySelector(".guest");
    if(guest&&!rand(2)) go(guest,stroll(guest,30),16+rand(16));
    worms.forEach(w=>{ if(!rand(2)) go(w,stroll(w,7),parseFloat(w.style.bottom)); });
  };
  setTimeout(walk,60); roam.timer=setInterval(walk,1900);
}

// Kendi tavşanın ve dolabı
let shelf=0, trying=false; // ilk seçimde renkler denenebilir
const FUR_PRICE=500;
let fitting={}; // denenen, henüz alınmamış kıyafetler {yer: kimlik}; pencere kapanınca unutulur
panel.addEventListener("close",()=>fitting={});
function wardrobe(note="") {
  const first=!mine, me=mine || {color:0,own:[],on:{}}, set=wornSet(me), [slot,,crop]=shelves[shelf]||[];
  const look={...me,on:{...me.on,...fitting}}, tried=Object.values(fitting).filter(id=>!me.own.includes(id)), cost=tried.reduce((n,id)=>n+outfits[id].price,0), names=tried.map(id=>outfits[id].name).join(", ");
  if(first && !trying) { trying=true; panel.addEventListener("close",()=>trying=false,{once:true}); }
  show(`<section class="hero">${avatar("",look)}<h2>${first?"Tavşanını seç":furs[me.color][0]}</h2>${first?"İlk seçimin ücretsiz.":tried.length?"Deniyorsun: "+names:set?"✨ "+set.name+" takımı tamam: her sıra +1 🥕":trying?"Bu pencere açıkken rengi ücretsiz değiştirebilirsin.":"Rengi değiştirmek "+FUR_PRICE+" 🥕."}</section>
    <section><div class="furs">${furs.map(([name],i)=>`<button data-fur="${i}" aria-pressed="${!first&&i===me.color}">${avatar("",{color:i,on:{}})}${name}</button>`).join("")}</div></section>
    ${first?"":`<section><h2>Kıyafetler · ${me.own.length}/${Object.keys(outfits).length+Object.keys(halil).length}</h2>
    <div class="tabs">${[...shelves,[,"Takımlar"],[,"Halil"]].map(([,name],i)=>`<button data-shelf="${i}" aria-pressed="${i===shelf}">${name}</button>`).join("")}</div>
    ${shelf===6?`<div class="shop">${Object.entries(halil).map(([id,{name,price,crop,svg}])=>{const own=me.own.includes(id);
      return `<button data-halil="${id}" aria-pressed="${own}"><svg class="bn" viewBox="${crop}" aria-hidden="true">${svg}</svg>${name}<b>${own?"✓ Alındı":tl(price)+" 🥕"}</b></button>`;}).join("")}</div>`
      :!slot?sets.map(s=>{const n=s.ids.filter(id=>me.own.includes(id)).length; return `<div class="set"><p><b>${s.icon} ${s.name}</b>${n}/5</p><div>${s.ids.map(id=>`<button data-wear="${id}" aria-pressed="${look.on[outfits[id].slot]===id}" aria-label="${outfits[id].name}" class="${me.own.includes(id)?"":"unknown"}"><svg class="bn" viewBox="${shelves.find(x=>x[0]===outfits[id].slot)[2]}" aria-hidden="true">${outfits[id].svg}</svg></button>`).join("")}</div><p>${n<5?"Eksikler "+tl((5-n)*s.price)+" 🥕":set===s?"✨ Üstünde":"Hepsini giyince parlar"}</p></div>`;}).join(""):""}
    <div class="shop">${Object.keys(outfits).filter(id=>outfits[id].slot===slot).sort((a,b)=>outfits[a].price-outfits[b].price).map(id=>{
      const {name,price,svg}=outfits[id], own=me.own.includes(id), on=look.on[slot]===id;
      return `<button data-wear="${id}" aria-pressed="${on}"><svg class="bn" viewBox="${crop}" aria-hidden="true">${svg}</svg>${name}<b>${own?on?"Çıkar":"Giy":on?"✓ Deniyorsun":"Dene<br>"+tl(price)+" 🥕"}</b></button>`;
    }).join("")}</div><p aria-live="polite">${note||(slot?"Aldıkların Tavşan Kaçışı’nda da tavşanının üstünde.":shelf===6?"Çiftçi Halil’i Tavşan Kaçışı’ndaki dolapta giydirirsin.":"Bir takımın beş parçasını da giy: tavşanın parlar, temizlediğin her sıra +1 🥕 getirir.")}</p>${me.own.length&&!me.iade?`<button id="code">Kodum var</button>`:""}</section>
    ${tried.length?`<div class="tryon">${avatar("",look)}<button id="fitOff">Vazgeç</button><button id="fitBuy" ${balance()<cost?"disabled":""}>${balance()<cost?tl(cost-balance())+" 🥕 eksik":"Al · "+tl(cost)+" 🥕"}</button></div>`:""}`}`, first?"Hoş geldin":"Dolabım");
  const again=(pick,text)=>{
    const top=panel.scrollTop;
    updateClub(); wardrobe(text);
    panel.scrollTop=top;
    panel.querySelector(pick).focus({preventScroll:true});
  };
  panel.querySelectorAll("[data-fur]").forEach(b=>b.onclick=()=>{
    const color=+b.dataset.fur;
    if(!trying) {
      if(color===me.color) return;
      if(balance()<FUR_PRICE) { sound([220]); return again(`[data-fur="${color}"]`,"Renk değiştirmek için "+tl(FUR_PRICE-balance())+" 🥕 daha gerekiyor."); }
      if(!confirm("Tavşanının rengi "+furs[color][0]+" olsun mu? "+FUR_PRICE+" havuç.")) return;
    }
    const next={...me,color};
    if(!trade(trying?0:FUR_PRICE,"yuva.dolap",next)) return;
    mine=next; sound([440,660]); again(`[data-fur="${color}"]`);
  });
  panel.querySelectorAll("[data-shelf]").forEach(b=>b.onclick=()=>{ shelf=+b.dataset.shelf; again(`[data-shelf="${shelf}"]`); });
  panel.querySelectorAll("[data-halil]").forEach(b=>b.onclick=()=>{
    const id=b.dataset.halil, {name,price}=halil[id], pick=`[data-halil="${id}"]`;
    if(me.own.includes(id)) return again(pick,name+" Kaçış’taki dolapta seni bekliyor.");
    if(balance()<price) { sound([220]); return again(pick,name+" için "+tl(price-balance())+" 🥕 daha gerekiyor."); }
    const next={...me,own:[...me.own,id]};
    if(!trade(price,"yuva.dolap",next)) return;
    mine=next; sound([523,784]); again(pick,name+" alındı! Kaçış’ta Halil’e giydir.");
  });
  panel.querySelectorAll("[data-wear]").forEach(b=>b.onclick=()=>{
    const id=b.dataset.wear, {slot}=outfits[id], pick=`[data-wear="${id}"]`, before=fitting[slot];
    delete fitting[slot];
    if(!me.own.includes(id)) { if(before!==id) fitting[slot]=id; }
    else if(!before || me.on[slot]!==id) { // deneneni çıkarınca altındaki kıyafet zaten üstünde
      const next={...me,own:[...me.own],on:{...me.on}};
      wear(next,id);
      if(!trade(0,"yuva.dolap",next)) return;
      mine=next;
    }
    sound([523,784]); again(pick);
  });
  if(tried.length) {
    const done=`[data-shelf="${shelf}"]`;
    $("fitOff").onclick=()=>{ fitting={}; again(done); };
    $("fitBuy").onclick=()=>{
      const next={...me,own:[...me.own,...tried],on:look.on};
      if(!trade(cost,"yuva.dolap",next)) return;
      mine=next; fitting={}; sound([523,784]); again(done,names+" artık senin!");
    };
  }
  // Kayıtlar yalnız oyuncunun kendi cihazında; iade bu yüzden kodla, bir kez yapılır. Kaçış "iade" işaretini görünce eski kopyasını geri yazmaz.
  if(!first && me.own.length && !me.iade) $("code").onclick=()=>{
    const code=prompt("Kodunu yaz:");
    if(code===null) return;
    if(code.trim().toLocaleUpperCase("tr")!=="BEYZA") return again("#code","Bu kod geçerli değil.");
    const back=me.own.reduce((n,id)=>n+((outfits[id]||halil[id])?.price||0),0);
    if(!confirm("Bütün kıyafetlerin ("+me.own.length+") silinip "+tl(back)+" havuç geri verilsin mi? Sonra istediklerini baştan alırsın.")) return;
    const next={...me,own:[],on:{},iade:true};
    if(!trade(-back,"yuva.dolap",next)) return;
    mine=next; fitting={}; sound([523,659,784,1047]); again(`[data-shelf="${shelf}"]`,tl(back)+" 🥕 geri verildi. Dolabını baştan kurabilirsin.");
  };
}

// Günlük ödül ve Çarkıfelek
const giftDue=()=>profile.luck?.day!==dayNumber();
function giftPanel() {
  const now=new Date(), won=dailyLuck(profile.luck,dayNumber(now),dayNumber(new Date(now.getFullYear(),now.getMonth(),now.getDate()-1)));
  if(won) {
    if(!trade(-won.gift,"bahce",{...profile,luck:won.luck})) {
      show('<section><h2>Hediyen hâlâ burada</h2>Kaydı tamamlayamadık. Yuvam’dan tekrar deneyebilirsin.</section>',"Günlük ödül");
      return;
    }
    profile.luck=won.luck;
    updateClub(); sound([523,659,784]);
  }
  const {streak,spins}=profile.luck, step=(streak-1)%DAILY_GIFTS.length;
  show(`<section class="hero">${avatar()}<h2>${won?"Hoş geldin! +"+won.gift+" 🥕":"Bugünkü ödülünü aldın"}</h2>${streak>1?streak+" gündür üst üste geliyorsun.":"Yarın da gel, ödül büyüsün."}</section>
    <section><ol class="days">${DAILY_GIFTS.map((n,i)=>`<li class="${i<step?"past":i===step?"now":""}"${i===step?' aria-current="date"':""}><small>${i+1}. gün</small>${i<=step?"✓":i===DAILY_GIFTS.length-1?"🎡":"🥕"}<b>${n}</b></li>`).join("")}</ol>
    <p>7. gün çark kesin gelir; öteki günlerde şansına kalmış.</p>
    ${spins?`<button id="toWheel">🎡 Çark hakkın var, çevir!</button>`:`<button id="ok">Oyuna dön</button>`}</section>`,"Günlük ödül");
  if(spins) $("toWheel").onclick=wheelPanel; else $("ok").onclick=()=>panel.close();
}
const prizeName=n=>n?tl(n)+" 🥕":"Sürpriz kıyafet";
function wheelPanel() {
  const part=360/WHEEL.length, colors=["#ffd27a","#8fd06a","#ff9d6b","#c79bf0"];
  const edge=a=>`${(50*Math.sin(a*Math.PI/180)).toFixed(2)} ${(-50*Math.cos(a*Math.PI/180)).toFixed(2)}`;
  show(`<section class="hero"><div class="wheel"><svg viewBox="-52 -52 104 104" aria-hidden="true">${WHEEL.map(([n],i)=>`<path d="M0 0L${edge(i*part)}A50 50 0 0 1 ${edge((i+1)*part)}z" fill="${n>=1000?"#ffe600":colors[i%4]}"/><g transform="rotate(${(i+.5)*part})"><text y="-32" font-size="${n?11:15}">${n||"🎁"}</text>${n?'<text y="-20" font-size="9">🥕</text>':""}</g>`).join("")}<circle r="7"/></svg></div>
    <h2 id="prize" role="status">Şansını dene!</h2><button id="spin">Çevir</button></section>
    <section><h2>Şanslar</h2><div class="odds">${[...WHEEL].sort((a,b)=>b[1]-a[1]).map(([n,c])=>`<span>${prizeName(n)}<b>%${c}</b></span>`).join("")}</div></section>`,"Çarkıfelek");
  let turns=0; // her çeviriş öncekinin üstüne 6 tur ekler
  $("spin").onclick=()=>{
    if(!profile.luck.spins) return panel.close();
    const btn=$("spin"), text=$("prize"), at=spinWheel(), id=WHEEL[at][0]?null:mine&&surpriseOutfit(outfits,mine.own), carrots=WHEEL[at][0]||(id?0:SURPRISE_ELSE);
    // Ödül dönüş başlamadan yazılır: sayfa kapansa da kaybolmaz, yenileyince yeniden çevrilemez.
    const next={...profile,luck:{...profile.luck,spins:profile.luck.spins-1}};
    if(id) {
      const outfit={...mine,own:[...mine.own,id]};
      if(!persist("bahce",next,"yuva.dolap",outfit)) return;
      mine=outfit;
    } else if(!trade(-carrots,"bahce",next)) return;
    profile.luck=next.luck;
    btn.disabled=true; text.textContent="Dönüyor…"; sound([330,392,440,494,523],.18);
    const wheel=panel.querySelector(".wheel svg"), quick=matchMedia("(prefers-reduced-motion: reduce)").matches;
    wheel.style.transition=quick?"none":"";
    wheel.style.transform=`rotate(${360*(turns+=6)-(at+.5)*part+rand(31)-15}deg)`;
    setTimeout(()=>{
      updateClub(); if(!wheel.isConnected||!panel.open) return;
      const big=id||carrots>=250;
      sound(big?[523,659,784,1047,1319]:[523,659]);
      text.textContent=id?"🎁 "+outfits[id].name+" senin!":(WHEEL[at][0]?"":"Bütün sürprizler sende: ")+"+"+tl(carrots)+" 🥕"+(big?" Müthiş!":"");
      panel.querySelector(".cap").firstChild.data="Çarkıfelek · 🥕 "+balance();
      btn.disabled=false; btn.textContent=profile.luck.spins?"Yeniden çevir":"Oyuna dön";
    },quick?50:4100);
  };
}
document.addEventListener("visibilitychange",()=>{ // sekme geceden açık kaldıysa dönünce yeni günün ödülü gelir
  if(!document.hidden && $("start").hidden && !document.querySelector("dialog[open]") && giftDue()) calm(giftPanel)();
});

// Günün Yuvası: herkese aynı tahta, aynı parçalar, tek deneme
function todaysGame() { const s=store.get("gunluk"); return s?.daily===dayNumber() && valid(s) ? s : null; }
const left=s=>s.tray.filter(Boolean).length+s.queue.length;
const dayName=n=>new Date(Math.floor(n/10000),Math.floor(n/100)%100-1,n%100).toLocaleDateString("tr-TR",{day:"numeric",month:"long"});
const dailyStats=s=>`👑 ${s.kings||0} · 🐇 ${s.merges||0} birleşme · ${DAILY_PIECES-left(s)}/${DAILY_PIECES} parça`;
let ownGame=null; // depolama kapalıysa da kendi oyunu kaybolmasın
function enterDaily() {
  ownGame=state;
  state=todaysGame() || dailyGame(dayNumber());
  state.open=true;
  panel.close(); weather(); saveBoard(); checkEnd();
}
function leaveDaily() {
  state.open=false; saveGame();
  state=ownGame || savedGame();
  weather(); saveBoard(); checkEnd();
}
function dailyPanel() {
  const s=state.daily?state:todaysGame(), day=s?s.daily:dayNumber();
  show(`<section class="hero">${avatar()}<h2>${dayName(day)}</h2>${s?.done?`<output>${s.score}</output>${dailyStats(s)}`:"Bugün herkes aynı tahtada, aynı parçalarla oynuyor."}</section>
    <section>${s?.done?"<p>Yeni bulmaca gece yarısı gelir.</p>":`<p>${DAILY_PIECES} parça, tek deneme. Güçler kapalı.</p><p>Bugünün havası <b>${skies[(s||dailyGame(day)).sky].join(" · ")}</b></p><p>Kendi oyunun olduğu gibi bekler.</p>`}
    <button id="go">${s?.done?"Sonucu paylaş":state.daily?"Kendi oyununa dön":s?"Devam et":"Başla"}</button></section>`,"Günün Yuvası");
  $("go").onclick=()=>s?.done?share(s,$("go")):state.daily?(panel.close(),leaveDaily()):enterDaily();
}
async function share(s,btn) {
  const text=`🐇 Günün Yuvası · ${dayName(s.daily)}\n${s.score} puan · 👑 ${s.kings||0} · 🐇 ${s.merges||0}\nBeni geçebilir misin?\n${location.origin+location.pathname}#gunun-yuvasi`;
  try {
    if (navigator.share) return await navigator.share({text});
  } catch(e) { if (e.name==="AbortError") return; }
  try { await navigator.clipboard.writeText(text); btn.textContent="Kopyalandı ✓"; }
  catch { prompt("Sonucunu kopyala:",text.replace(/\n/g," ")); }
}
$("share").onclick=()=>share(state,$("share"));
function power(cost,apply) {
  if (!paidMove(cost, apply)) return;
  panel.close();
  draw();
  sound([330,494,660]);
  checkEnd();
}
function choose(bomb) {
  show(bomb ? '<h2>3×3 alanın merkezini seç</h2><div class="map"></div>' :
    '<h2>Döndürülecek parçayı seç</h2><div class="turns"></div>');
  const list=bomb?state.board:state.tray;
  list.forEach((item,i)=>{
    const b=document.createElement("button");
    b.disabled=!item;
    b.setAttribute("aria-label",(bomb?"Kare ":"Parça ")+(i+1));
    if(item) {
      b.innerHTML=bomb?block(item):pieceHTML(item);
      b.onclick=()=>power(bomb?6:1,next=>{
        if(bomb) [i,...near(i,true)].forEach(k=>next.board[k]=null);
        else rotatePiece(next.tray[i]);
      });
    }
    panel.lastElementChild.append(b);
  });
}
function mini(index) {
  if (!available(index)) return;
  const pairs=index===1;
  let remaining=pairs?8:5, hits=0, won=0, paid=0, first=null, locked=false;
  const deck=pairs?["🐇","🐇","🥕","🥕","🍓","🍓","🌻","🌻","🍎","🍎","🍄","🍄"]:Array(9).fill("🌱");
  for(let i=deck.length-1;i>0;i--){
    const j=rand(i+1);
    [deck[i],deck[j]]=[deck[j],deck[i]];
  }
  show(`<section><h2>${gates[index][1]}</h2>${pairs?"8 denemede çiftleri bul. Her çift 2 🥕.":"Havucun yerini hatırla. 5 hakkın var. Her isabet 2 🥕."}<p id="tries"></p><div class="cards"></div></section>`);
  const status=$("tries"), grid=panel.querySelector(".cards");
  function round() {
    if(!remaining || hits===6) {
      show(`<section><h2>+ ${won} 🥕 kazandın</h2><button id="back">Tahtaya dön</button></section>`);
      $("back").onclick=()=>panel.close();
      return;
    }
    status.textContent=remaining+" hak · "+hits+" isabet";
    if(!pairs) {
      locked=true;
      deck.fill("🌱"); deck[rand(9)]="🥕";
      [...grid.children].forEach((b,i)=>b.textContent=deck[i]);
      setTimeout(()=>{
        for(const b of grid.children) b.textContent="🌱";
        locked=false;
      },450+remaining*100);
    }
  }
  deck.forEach((_,i)=>{
    const b=document.createElement("button");
    grid.append(b);
    b.textContent="❔";
    b.onclick=()=>{
      if(locked || b.disabled) return;
      // Geçit ilk kartta harcanır; yalnızca bakıp kapatan hakkını yitirmez.
      if(!state["gate"+index]) { state["gate"+index]=true; saveBoard(); }
      b.textContent=deck[i];
      if(pairs && first===null){first=i;b.disabled=true;return;}
      locked=true;
      remaining--;
      const win=pairs?deck[first]===deck[i]:deck[i]==="🥕";
      if(win){
        hits++; won+=earn(profile,2); bank(won-paid); paid=won; updateClub(); sound([523,784]);
        if(pairs) b.disabled=true;
      } else sound([220]);
      if(!pairs) { grid.children[deck.indexOf("🥕")].textContent="🥕"; b.textContent=win?"✨":"❌"; }
      setTimeout(()=>{
        if(!grid.isConnected || !panel.open) return;
        if(pairs && !win) {
          grid.children[first].disabled=false;
          grid.children[first].textContent=b.textContent="❔";
        }
        first=null;locked=false;round();
      },600);
    };
  });
  round();
}
