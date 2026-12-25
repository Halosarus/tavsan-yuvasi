const profile = {xp:0, merges:0, crowns:0, home:0, effects:100, music:0, sky:-1, ...store.get("bahce")};
// Bahçe eskiden yalnızca sırayla dolan bir sayıydı.
profile.garden ??= decor.slice(0,profile.home).map((_,i)=>i);
// Tavşanın ve dolabı Kaçış oyunuyla ortak: {color, own:[kimlik], on:{yer:kimlik}}
let mine = store.get("yuva.dolap") || profile.me || null;
const saveMine = () => store.set("yuva.dolap", mine);
if (profile.me) { saveMine(); delete profile.me; }
const panel = $("panel");
const rank = () => Math.min(2, Math.max(0,profile.crowns-1));
const saveProfile = () => store.set("bahce", profile);
// Kaçış ilk açılışında kendi 10 havuçluk hediyesini veya eski bakiyeyi ekler.
const balance = () => store.get("yuva.bank") ?? (store.get("yuva.delta") || 0);
function bank(amount) {
  const total = balance()+amount;
  if (total < 0) return false;
  if (store.get("yuva.bank") === null) store.set("yuva.delta",total);
  else store.set("yuva.bank",total);
  saveProfile();
  return true;
}
// Sırası game.js içindeki hava numaralarıyla aynı.
const skies = [["☀️ Güneş","Birleşme +10 puan"],["🌧️ Yağmur","Her sıra +1 🥕"],["❄️ Kar","Kar tanesi +15 puan"],["🌇 Gün batımı","Kombo daha uzun sürer"],["🌙 Gece","Kral 5×5 temizler"]];
function weather() {
  const sky = state.daily ? state.sky : profile.sky < 0 ? Math.floor(Date.now()/120000)%5 : profile.sky, header = document.querySelector("header");
  const changed = header.dataset.sky !== String(sky);
  state.sky = sky;
  snow(state);
  header.dataset.sky = document.body.dataset.sky = sky;
  document.querySelector('meta[name="theme-color"]').content = ["#8fd3ee","#87acc3","#8ea6ba","#ec9289","#141a42"][sky];
  document.body.classList.toggle("night",sky===4);
  $("skyNote").textContent = skies[sky][0].split(" ")[0]+" "+skies[sky][1];
  if (changed) drawBoard();
}
setInterval(() => { if (!document.hidden && !held && !key) weather(); }, 30000);
weather();
function available(i) { return !state.daily && state.score>=gates[i][0] && !state["gate"+i]; }
function updateClub() {
  $("club").textContent = (gates.some((_,i)=>available(i)) ? "🌀 " : "")+"Yuvam 🥕"+balance();
  $("grove").innerHTML = profile.garden.map(i=>`<span>${decor[i][0]}</span>`).join("");
  $("me").innerHTML = avatar();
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
$("revive").onclick = () => {
  if (state.revived || state.daily || !isOver(state) || !bank(-10)) return;
  state.revived = true;
  state.board.fill(null,16,48);
  state.tray = deal(state.board);
  snow(state);
  document.body.classList.remove("over");
  $("end").close();
  saveBoard();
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
function menu() {
  daily(profile);
  const p=profile;
  const badges=[[p.merges>=1,"İlk dost"],[best>=500,"Usta"],[p.crowns>=3,"Efsane"],[p.garden.length>=3,"Bahçıvan"]];
  show(`<section class="hero">${p.crowns?bunny(3,"rank"+rank()):avatar()}
    <h2>${p.crowns?ranks[rank()]+" Tavşan":"Yavru"} · Seviye ${1+Math.floor(p.xp/500)}</h2>
    ${p.xp%500} / 500 puan · ${p.crowns} taç
    <p>Her taçta gelişir. Kral → Kraliçe → Efsanevi. Taç bonusu 3, 5 ve 7 🥕.</p></section>
    <section><h2>Güçler</h2><div class="actions">
    <button id="turn">↻ Döndür<br>1 🥕</button><button id="mix">🔀 Dağıt<br>4 🥕</button><button id="bomb">💥 Patlat<br>6 🥕</button></div>${state.daily?"<p>Günün Yuvası’nda güçler kapalı; herkes eşit oynar.</p>":""}</section>
    <section><h2>Günlük görevler</h2>${missions.map(([name,n],i)=>`<p>${name} · ${Math.min(n,p.counts[i])}/${n}<b>${p.paid[i]?"✓ Alındı":"+5 🥕"}</b></p>`).join("")}
    <p>Ödüller otomatik eklenir. Gece yarısı yenilenir.</p></section>
    <section><h2>Bahçem · ${p.garden.length}/${decor.length}</h2><p>Birleşme +1, temizlenen sıra +2 🥕. Kaçış ile aynı tarayıcıda ortak. İlk geçişte Kaçış bakiyen eklenir.</p>
    <div class="shop">${decor.map(([icon,name,price],i)=>`<button data-plant="${i}" ${p.garden.includes(i)?'aria-pressed="true" disabled':balance()<price?"disabled":""}><i>${icon}</i>${name}<b>${p.garden.includes(i)?"✓ Bahçende":tl(price)+" 🥕"}</b></button>`).join("")}</div></section>
    <section><h2>Gizli geçitler</h2>${gates.map(([n,name],i)=>`<button id="gate${i}" ${available(i)?"":"disabled"}>${state["gate"+i]?"✓":available(i)?"🌀":"🔒"} ${name} · ${n} puan</button>`).join("")}
    <p>2500 puanda Tavşan Kaçışı’na geçersin.</p></section>
    <section><h2>Rozetler</h2>${badges.map(([ok,name])=>`<p>${name}<b>${ok?"🏅":"🔒"}</b></p>`).join("")}</section>
    <section><h2>Çayır ve ses</h2><label>Hava<select id="sky" ${state.daily?"disabled":""}>${["Otomatik",...skies.map(s=>s[0])].map((s,i)=>`<option value="${i-1}" ${p.sky===i-1?"selected":""}>${s}</option>`).join("")}</select></label>
    ${skies.map(([name,rule])=>`<p>${name}<b>${rule}</b></p>`).join("")}
    <label>Müzik<input id="music" type="range" value="${p.music}"></label>
    <label>Efektler<input id="effects" type="range" value="${p.effects}"></label>${muted?"Ana ses kapalı 🔇":""}</section>`);
  $("sky").onchange=e=>{p.sky=+e.target.value; saveProfile(); weather(); saveGame();};
  for (const id of ["music","effects"]) $(id).onchange=e=>{
    p[id]=+e.target.value; saveProfile();
    if(id==="music") music(); else sound([440,660]);
  };
  gates.forEach((_,i)=>$("gate"+i).onclick=()=>mini(i));
  panel.querySelectorAll("[data-plant]").forEach(b=>b.onclick=()=>{
    const i=+b.dataset.plant, top=panel.scrollTop;
    if(!bank(-decor[i][2])) return;
    p.garden.push(i); saveProfile(); updateClub(); sound([523,784]); menu(); panel.scrollTop=top;
  });
  $("mix").disabled=state.daily || balance()<4;
  $("mix").onclick=()=>power(4,()=>state.tray=deal(state.board));
  $("turn").disabled=state.daily || balance()<1;
  $("turn").onclick=()=>choose(false);
  $("bomb").disabled=state.daily || balance()<6 || !state.board.some(Boolean);
  $("bomb").onclick=()=>choose(true);
}
const tl=n=>n.toLocaleString("tr-TR");
const calm = open => () => { if (!held && !$("warp") && !document.body.classList.contains("over")) open(); };
$("club").onclick=calm(menu);
$("me").onclick=calm(()=>wardrobe());
$("today").onclick=calm(dailyPanel);

// Kendi tavşanın ve dolabı
let shelf=0;
function wardrobe(note="") {
  const first=!mine, me=mine || {color:0,own:[],on:{}}, [slot,,crop,items]=shelves[shelf];
  show(`<section class="hero">${avatar("",me)}<h2>${first?"Tavşanını seç":furs[me.color][0]}</h2>${first?"Rengini sonra da değiştirebilirsin.":"Rengi değiştirmek ücretsiz."}</section>
    <section><div class="furs">${furs.map(([name],i)=>`<button data-fur="${i}" aria-pressed="${!first&&i===me.color}">${avatar("",{color:i,on:{}})}${name}</button>`).join("")}</div></section>
    ${first?"":`<section><h2>Kıyafetler · ${me.own.length}/${Object.keys(outfits).length}</h2>
    <div class="tabs">${shelves.map(([,name],i)=>`<button data-shelf="${i}" aria-pressed="${i===shelf}">${name}</button>`).join("")}</div>
    <div class="shop">${Object.keys(items).map(id=>{
      const {name,price,svg}=outfits[id], own=me.own.includes(id), on=me.on[slot]===id;
      return `<button data-wear="${id}" aria-pressed="${on}"><svg class="bn" viewBox="${crop}" aria-hidden="true">${svg}</svg>${name}<b>${on?"Çıkar":own?"Giy":tl(price)+" 🥕"}</b></button>`;
    }).join("")}</div><p aria-live="polite">${note||"Sıra temizle, tavşan birleştir ve görevleri yap: havuç kazanırsın."}</p></section>`}`, first?"Hoş geldin":"Dolabım");
  const again=(pick,text)=>{
    const top=panel.scrollTop;
    updateClub(); wardrobe(text);
    panel.scrollTop=top;
    panel.querySelector(pick).focus({preventScroll:true});
  };
  panel.querySelectorAll("[data-fur]").forEach(b=>b.onclick=()=>{
    me.color=+b.dataset.fur; mine=me; saveMine(); sound([440,660]); again(`[data-fur="${me.color}"]`);
  });
  panel.querySelectorAll("[data-shelf]").forEach(b=>b.onclick=()=>{ shelf=+b.dataset.shelf; again(`[data-shelf="${shelf}"]`); });
  panel.querySelectorAll("[data-wear]").forEach(b=>b.onclick=()=>{
    const id=b.dataset.wear, {name,price}=outfits[id], owned=me.own.includes(id), ok=wear(me,id,n=>bank(-n));
    saveMine(); sound(ok?[523,784]:[220]);
    again(`[data-wear="${id}"]`, !ok?name+" için "+tl(price-balance())+" 🥕 daha gerekiyor.":owned?"":name+" artık senin!");
  });
}

// Günün Yuvası: herkese aynı tahta, aynı parçalar, tek deneme
const dayNumber=(d=new Date())=>d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate();
function todaysGame() { const s=store.get("gunluk"); return s?.daily===dayNumber() ? s : null; }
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
  if (!bank(-cost)) return menu();
  apply();
  panel.close();
  saveBoard();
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
      b.onclick=()=>power(bomb?6:1,()=>{
        if(bomb) [i,...near(i,true)].forEach(k=>state.board[k]=null);
        else rotatePiece(item);
      });
    }
    panel.lastElementChild.append(b);
  });
}
function mini(index) {
  if (!available(index)) return;
  const pairs=index===1;
  let remaining=pairs?8:5, hits=0, first=null, locked=false;
  const deck=pairs?["🐇","🐇","🥕","🥕","🍓","🍓","🌻","🌻","🍎","🍎","🍄","🍄"]:Array(9).fill("🌱");
  for(let i=deck.length-1;i>0;i--){
    const j=rand(i+1);
    [deck[i],deck[j]]=[deck[j],deck[i]];
  }
  show(`<section><h2>${gates[index][1]}</h2>${pairs?"8 denemede çiftleri bul. Her çift 2 🥕.":"Havucun yerini hatırla. 5 hakkın var. Her isabet 2 🥕."}<p id="tries"></p><div class="cards"></div></section>`);
  const status=$("tries"), grid=panel.querySelector(".cards");
  function round() {
    if(!remaining || hits===6) {
      show(`<section><h2>+ ${hits*2} 🥕 kazandın</h2><button id="back">Tahtaya dön</button></section>`);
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
        hits++; bank(2); updateClub(); sound([523,784]);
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
