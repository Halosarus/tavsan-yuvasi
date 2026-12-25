const profile = {xp:0, merges:0, crowns:0, home:0, effects:100, music:0, sky:-1, ...store.get("bahce")};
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
const skies = ["Güneş","Yağmur","Kar","Gün batımı","Gece"];
const autoSky = () => Math.floor(Date.now()/120000)%5;
function weather() {
  const sky = profile.sky < 0 ? autoSky() : profile.sky;
  document.querySelector("header").dataset.sky = sky;
  weather.shown = sky;
  document.body.classList.toggle("night",sky===4);
}
// Hava değişmediyse dokunma: 4. tavşanın açtığı gece kalsın.
setInterval(() => { if (!document.hidden && profile.sky<0 && weather.shown!==autoSky()) weather(); }, 30000);
weather();
function available(i) { return state.score>=gates[i][0] && !state["gate"+i]; }
function updateClub() {
  $("club").textContent = (gates.some((_,i)=>available(i)) ? "🌀 " : "")+"Yuvam 🥕"+balance();
  $("grove").textContent = decor.slice(0,profile.home).map(d=>d[0]).join("");
}
addEventListener("storage", updateClub);
const saveBoard = () => { store.set("oyun",state); draw(); };
function offerRevive() {
  const btn = $("revive");
  btn.hidden = !!state.revived;
  btn.disabled = balance()<10;
  btn.textContent = "Devam et · 10 🥕 ("+balance()+" var)";
}
$("revive").onclick = () => {
  if (state.revived || !isOver(state) || !bank(-10)) return;
  state.revived = true;
  state.board.fill(null,16,48);
  state.tray = deal(state.board);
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
function show(content) {
  panel.innerHTML = '<div class="cap">Yuvam · 🥕 '+balance()+'<button aria-label="Kapat">×</button></div>'+content;
  panel.querySelector("button").onclick=()=>panel.close();
  if (!panel.open) panel.showModal();
  panel.scrollTop=0;
}
function menu() {
  daily(profile);
  const p=profile, next=decor[p.home];
  const badges=[[p.merges>=1,"İlk dost"],[best>=500,"Usta"],[p.crowns>=3,"Efsane"],[p.home===3,"Bahçıvan"]];
  show(`<section class="hero">${bunny(p.crowns?3:1,"rank"+rank())}
    <h2>${p.crowns?ranks[rank()]+" Tavşan":"Yavru"} · Seviye ${1+Math.floor(p.xp/500)}</h2>
    ${p.xp%500} / 500 puan · ${p.crowns} taç
    <p>Her taçta gelişir. Kral → Kraliçe → Efsanevi. Taç bonusu 3, 5 ve 7 🥕.</p></section>
    <section><h2>Güçler</h2><div class="actions">
    <button id="turn">↻ Döndür<br>1 🥕</button><button id="mix">🔀 Dağıt<br>4 🥕</button><button id="bomb">💥 Patlat<br>6 🥕</button></div></section>
    <section><h2>Günlük görevler</h2>${missions.map(([name,n],i)=>`<p>${name} · ${Math.min(n,p.counts[i])}/${n}<b>${p.paid[i]?"✓ Alındı":"+5 🥕"}</b></p>`).join("")}
    <p>Ödüller otomatik eklenir. Gece yarısı yenilenir.</p></section>
    <section><h2>Bahçem · ${p.home}/3</h2><p>Birleşme +1, temizlenen sıra +2 🥕. Kaçış ile aynı tarayıcıda ortak. İlk geçişte Kaçış bakiyen eklenir.</p>
    ${next?`<button id="plant">${next[0]} ${next[1]} · ${next[2]} 🥕</button>`:"🌷 🍄 🌳 Bahçen tamamlandı!"}</section>
    <section><h2>Gizli geçitler</h2>${gates.map(([n,name],i)=>`<button id="gate${i}" ${available(i)?"":"disabled"}>${state["gate"+i]?"✓":available(i)?"🌀":"🔒"} ${name} · ${n} puan</button>`).join("")}
    <p>2500 puanda Tavşan Kaçışı’na geçersin.</p></section>
    <section><h2>Rozetler</h2>${badges.map(([ok,name])=>`<p>${name}<b>${ok?"🏅":"🔒"}</b></p>`).join("")}</section>
    <section><h2>Çayır ve ses</h2><label>Hava<select id="sky">${["Otomatik",...skies].map((s,i)=>`<option value="${i-1}" ${p.sky===i-1?"selected":""}>${s}</option>`).join("")}</select></label>
    <label>Müzik<input id="music" type="range" value="${p.music}"></label>
    <label>Efektler<input id="effects" type="range" value="${p.effects}"></label>${muted?"Ana ses kapalı 🔇":""}</section>`);
  $("sky").onchange=e=>{p.sky=+e.target.value; saveProfile(); weather();};
  for (const id of ["music","effects"]) $(id).onchange=e=>{
    p[id]=+e.target.value; saveProfile();
    if(id==="music") music(); else sound([440,660]);
  };
  gates.forEach((_,i)=>$("gate"+i).onclick=()=>mini(i));
  if(next) {
    $("plant").disabled=balance()<next[2];
    $("plant").onclick=()=>{if(bank(-next[2])){p.home++; saveProfile(); updateClub(); menu();}};
  }
  $("mix").disabled=balance()<4;
  $("mix").onclick=()=>power(4,()=>state.tray=deal(state.board));
  $("turn").disabled=balance()<1;
  $("turn").onclick=()=>choose(false);
  $("bomb").disabled=balance()<6 || !state.board.some(Boolean);
  $("bomb").onclick=()=>choose(true);
}
$("club").onclick=()=>{if (!held && !$("warp") && !document.body.classList.contains("over")) menu();};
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
