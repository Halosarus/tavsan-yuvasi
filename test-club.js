// Dolabın gerçek tıklama işleyicilerini tarayıcı deposu ve DOM taklitleriyle çalıştır.
const assert = require("node:assert/strict");
const { test } = require("node:test");
const vm = require("node:vm");
const read = file => require("node:fs").readFileSync(__dirname + "/" + file, "utf8");

function session(wallet = "yuva.bank", fail = "", saved) {
  const data = saved ?? new Map([[wallet, "10000"], ["yuva.dolap", '{"color":0,"own":[],"on":{}}']]);
  const warnings = [], writes = {}, elements = {};
  const wear = {dataset:{wear:Object.keys(require("./outfits.js").outfits)[0]}};
  const loan = {dataset:{loan:"1000"}}, pay = {dataset:{pay:"400"}};
  const el = id => elements[id] ??= {
    dataset:{}, classList:{toggle(){}}, addEventListener(){}, setAttribute(){}, focus(){}, showModal(){},
    querySelector: s=>el(s), querySelectorAll: s=>s==="[data-wear]"?[wear]:s==="[data-loan]"?[loan]:s==="[data-pay]"?[pay]:[],
    set innerHTML(html) { this.html = html; writes[id] = (writes[id] || 0) + 1; }
  };
  const ctx = vm.createContext({
    localStorage:{
      getItem: k=>data.get(k) ?? null, removeItem: k=>data.delete(k),
      setItem(k,v) { if(k===fail) throw new DOMException("Dolu","QuotaExceededError"); data.set(k,v); }
    },
    document:{getElementById:el, body:el("body"), querySelector:el, addEventListener(){}},
    alert: msg=>warnings.push(msg), addEventListener(){}, setInterval(){}, sound(){}, snow(){}, drawBoard(){}, state:{}
  });
  const run = code => vm.runInContext(code, ctx);
  for(const f of ["garden.js","outfits.js","eco.js","yard.js","banka.js"]) run(read(f));
  const html=read("index.html");
  run(html.slice(html.indexOf("const $ ="), html.indexOf("const valid =")));
  run(read("club.js"));
  return {run, data, warnings, writes, el, wear, loan, pay};
}

for (const wallet of ["yuva.bank","yuva.delta"]) {
  for (const fail of [wallet,"yuva.dolap",""]) test(wallet+" alışveriş / "+(fail||"başarı"),()=>{
    const {run,data,warnings,el,wear} = session(wallet,fail);
    const before = new Map(data), id = wear.dataset.wear;
    run("wardrobe()");
    wear.onclick(); // önce denenir: ne bakiye ne dolap değişir
    assert.deepEqual(data,before);
    assert.match(el("panel").html,/Deniyorsun/);
    el("fitBuy").onclick();
    if (fail) {
      assert.deepEqual(data,before);
      assert.equal(run("mine.own.length"),0);
      assert.equal(warnings.length,1);
      assert.doesNotMatch(el("panel").html,/artık senin/);
    } else {
      assert.equal(+data.get(wallet),10000-require("./outfits.js").outfits[id].price);
      assert.deepEqual(JSON.parse(data.get("yuva.dolap")).own,[id]);
      assert.equal(warnings.length,0);
    }
  });
}

test("Deneme: yeniden dokununca ve vazgeçince çıkar, giyili kıyafet korunur",()=>{
  const {run,data,el,wear}=session(), {outfits}=require("./outfits.js"), id=wear.dataset.wear;
  const mate=Object.keys(outfits).find(x=>x!==id&&outfits[x].slot===outfits[id].slot);
  run(`mine.own=["${mate}"]; mine.on={${outfits[id].slot}:"${mate}"}; wardrobe()`);
  const before=new Map(data), tried=()=>run("Object.keys(fitting).length");
  wear.onclick(); assert.equal(tried(),1);
  wear.onclick(); assert.equal(tried(),0);
  wear.onclick(); el("fitOff").onclick(); assert.equal(tried(),0);
  wear.onclick(); wear.dataset.wear=mate; wear.onclick(); // eldekine dokununca deneme biter, eldeki üstünde kalır
  assert.equal(tried(),0);
  assert.equal(run(`mine.on.${outfits[id].slot}`),mate);
  assert.deepEqual(data,before);
});

for (const fail of ["yuva.bank","yuva.dolap",""]) test("Kıyafet iadesi / "+(fail||"başarı"),()=>{
  const {run,data,warnings,el}=session("yuva.bank",fail), {outfits,halil}=require("./outfits.js");
  const id=Object.keys(outfits)[0], back=outfits[id].price+halil.h_kasket.price;
  run(`mine={color:2,own:["${id}","h_kasket"],on:{${outfits[id].slot}:"${id}"}}; var code="yanlış", prompt=()=>code, confirm=()=>true; wardrobe()`);
  el("code").onclick();
  assert.equal(+data.get("yuva.bank"),10000);
  run('code=" beyza "'); el("code").onclick();
  assert.equal(+data.get("yuva.bank"),fail?10000:10000+back);
  assert.equal(run("mine.own.length"),fail?2:0);
  assert.equal(warnings.length,fail?1:0);
  if(!fail) {
    assert.deepEqual(JSON.parse(data.get("yuva.dolap")),{color:2,own:[],on:{},iade:true});
    run(`mine.own.push("${id}"); wardrobe()`);
    assert.doesNotMatch(el("panel").html,/id="code"/); // ikinci kez kullanılamaz
  }
});

for (const wallet of ["yuva.bank","yuva.delta"]) for (const fail of [wallet,"yuva.banka",""]) test("Banka "+wallet+" / "+(fail||"başarı"),()=>{
  const {run,data,warnings,loan,pay,el}=session(wallet,fail);
  run("var confirm=()=>true; bankPanel()");
  loan.onclick();
  if(fail) { assert.equal(+data.get(wallet),10000); assert.equal(data.get("yuva.banka"),undefined); return assert.equal(warnings.length,1); }
  assert.equal(+data.get(wallet),11000);
  assert.match(el("panel").html,/Borcun · 1\.000/);
  for(let i=0;i<60;i++) loan.onclick(); // sınırda durur
  assert.equal(run("owed()"),50000); assert.equal(+data.get(wallet),60000);
  pay.onclick();
  assert.equal(run("owed()"),49600); assert.equal(+data.get(wallet),59600);
  pay.dataset.pay="99999"; pay.onclick(); // fazlası alınmaz
  assert.equal(run("owed()"),0); assert.equal(+data.get(wallet),10000);
});

test("Üst çubuk değişmeyen simgeleri korur",()=>{
  const {run,writes}=session();
  run("updateClub(); for(let i=0;i<30;i++){state.score++;updateClub()}");
  assert.equal(writes.me,1);
  assert.equal(writes.grove,1);
  run("mine.color=1; profile.eco.basket=12; updateClub()");
  assert.equal(writes.me,2);
  assert.equal(writes.grove,2);
  run("profile.yard.push({k:0,g:10}); updateClub(); profile.yard[0].g=55; updateClub()");
  assert.equal(writes.grove,4);
});

for (const fail of ["bahce", "yuva.bank", ""]) test("Tarla / "+(fail||"başarı"),()=>{
  const {run,data,warnings}=session("yuva.bank",fail);
  run("var navigator={onLine:true}, location={}, confirm=()=>true, saveGame=()=>{}; goFarm()");
  assert.equal(+data.get("yuva.bank"),fail?10000:5000);
  assert.equal(!!JSON.parse(data.get("bahce")||"{}").farm,!fail);
  assert.equal(run("!!profile.farm"),!fail);
  assert.equal(run("location.href"),fail?undefined:"kacis/#koy");
  assert.equal(warnings.length,fail?1:0);
});

for(const action of ["sell","harvest"]) for(const fail of ["yuva.bank","bahce",""]) {
  test(action+" / "+(fail||"başarı"),()=>{
    const {run,data,warnings,el}=session("yuva.bank",fail);
    run(`var clearInterval=()=>{};
      roam=()=>{}; profile.yard=[{k:0,p:100,x:20,y:30}]; profile.eco.basket=3;`);
    run(action==="sell"?"edit=0; garden()":"garden()");
    el(action).onclick();
    assert.equal(+data.get("yuva.bank"),fail?10000:action==="sell"?10050:10003);
    assert.equal(run("profile.yard.length"),!fail&&action==="sell"?0:1);
    assert.equal(run("profile.eco.basket"),!fail&&action==="harvest"?0:3);
    assert.equal(run("profile.part||0"),0); // 1 katta küsurat kalmaz
    assert.equal(warnings.length,fail?1:0);
  });
}

test("Sıfır kazançta bakiye yazmadan ilerleme kaydedilir",()=>{
  const {run,data}=session("yuva.bank","yuva.bank");
  run("profile.xp=7; bank(0)");
  assert.equal(JSON.parse(data.get("bahce")).xp,7);
});

test("Mağazada her türün tam büyümüş simgesi bir defa çizilir",()=>{
  const {run}=session();
  run(`let draws=0;
    const oldArt=art[kinds[0].key];
    art[kinds[0].key]=g=>{draws++; return oldArt(g)};
    for(let i=0;i<20;i++) drawKind(0);`);
  assert.equal(run("draws"),1);
  for(const g of [25,55]) assert.notEqual(run("drawKind(0,"+(g-1)+")"),run("drawKind(0,"+g+")"));
});

for(const fail of ["bahce","yuva.bank",""]) test("Giriş hediyesi / "+(fail||"tek ödeme"),()=>{
  const {run,data,el,warnings}=session("yuva.bank",fail);
  run(read("luck.js"));
  run("giftPanel();");
  if(fail){
    assert.equal(+data.get("yuva.bank"),10000);
    assert.ok(run("giftDue()"));
    assert.equal(warnings.length,1);
    assert.doesNotMatch(el("panel").html || "",/Hoş geldin/);
  } else {
    run("giftPanel()");
    assert.equal(+data.get("yuva.bank"),10025);
    assert.equal(run("giftDue()"),false);
  }
});
for(const outfit of [true,false]) for(const fail of ["bahce",outfit?"yuva.dolap":"yuva.bank",""]) {
  test("Çark "+(outfit?"kıyafet":"havuç")+" / "+(fail||"başarı"),()=>{
    const {run,data,el,warnings}=session("yuva.bank",fail);
    run(read("luck.js"));
    run("var rand=()=>0, matchMedia=()=>({matches:true}), setTimeout=()=>{}; profile.luck={spins:1};");
    run("spinWheel=()=>"+(outfit?3:0)+"; wheelPanel()");
    const before=new Map(data);
    el(".wheel svg").style={};
    el("spin").onclick();
    if(fail){
      assert.deepEqual(data,before);
      assert.equal(run("profile.luck.spins"),1);
      assert.equal(run("mine.own.length"),0);
      assert.equal(warnings.length,1);
    } else {
      assert.equal(JSON.parse(data.get("bahce")).luck.spins,0);
      assert.equal(+data.get("yuva.bank"),outfit?10000:10010);
      assert.equal(JSON.parse(data.get("yuva.dolap")).own.length,outfit?1:0);
    }
  });
}

for(const fail of ["oyun","yuva.bank",""]) for(const revive of [true,false]){
  test((revive?"Devam et":"Güç")+" / "+(fail||"başarı"),()=>{
    const {run,el,data,warnings}=session("yuva.bank",fail);
    run(`var best=0, muted=false, draw=()=>{}, checkEnd=()=>{}, saveGame=()=>store.set("oyun",state);
      var isOver=()=>true, deal=()=>[1,2,3];
      document.body.classList.remove=()=>{};
      panel.close=$("end").close=()=>{};
      state={board:Array(64).fill(1),tray:[3,2,1]};`);
    data.set("oyun",run("JSON.stringify(state)"));
    const before=new Map(data);
    if(revive) el("revive").onclick();
    else run("power(4, next=>next.tray=deal(next.board))");
    assert.equal(run("JSON.stringify(state)"),data.get("oyun"));
    if(fail){
      assert.deepEqual(data,before);
      assert.equal(warnings.length,1);
    } else {
      assert.equal(+data.get("yuva.bank"),revive?9990:9996);
      assert.equal(run("state.tray[0]"),1);
      assert.equal(run("!!state.revived"),revive);
    }
  });
}
test("Görev ödülünün etiketi kazanç katsayısını ve katlayıcıyı izler",()=>{
  const {run,el}=session();
  run("var best=0, muted=false; state.board=[]; menu()");
  assert.match(el("panel").html,/\+5 🥕/);
  run("profile.boost=Date.now()+60000; menu()");
  assert.match(el("panel").html,/\+10 🥕/);
});

function dragSession(pointerType, landscape=false) {
  const events={}, media={matches:landscape}, rect={top:20,left:10,width:38};
  const shown=[], moves=[];
  let reads=0;
  const button={dataset:{i:"1"},classList:{add(){},remove(){}}};
  const listen=(name,fn)=>events[name]=fn;
  const ctx={
    trayEl:{addEventListener:listen}, addEventListener:listen, matchMedia:()=>media,
    state:{tray:[null,{}]}, held:null, key:null, pieceHTML:()=>"",
    document:{body:{classList:{contains:()=>false},append(){}},
      createElement:()=>({style:{},remove(){},get offsetWidth(){reads++;return 80},get offsetHeight(){reads++;return 40}})},
    cellEls:[{getBoundingClientRect(){reads++;return {...rect}}}],
    preview:(...m)=>shown.push(m), play:(...m)=>moves.push(m),drawBoard(){}
  };
  const html=read("index.html");
  vm.runInNewContext(html.slice(html.indexOf("const sideways ="),html.indexOf("// Klavye:")),ctx);
  const send=(type,x,y,id=1)=>events[type]?.({type,clientX:x,clientY:y,pointerType,pointerId:id,target:{closest:()=>button}});
  send("pointerdown",230,500);
  return {shown,moves,media,rect,send,reads:()=>reads};
}
for (const [type,side,x,y] of [["mouse",false,170,120],["touch",false,170,210],["touch",true,250,120]]) {
  test("10 saniye sürükleme, 600 hareket / "+type+" "+(side?"yatay":"dikey"),()=>{
    const d=dragSession(type,side);
    for(let i=0;i<600;i++) d.send("pointermove",x+(i%4),y);
    d.send("pointerup",x,y);
    assert.deepEqual(d.shown,[[1,2,3]]);
    assert.deepEqual(d.moves,d.shown);
    assert.equal(d.reads(),3);
  });
}
test("Ekran döndüğünde ve sayfa kaydığında son bırakma konumu ölçülür",()=>{
  const d=dragSession("touch");
  d.send("pointermove",170,210);
  d.media.matches=true; d.send("resize");
  d.send("pointermove",250,160);
  assert.deepEqual(d.shown.at(-1),[1,3,3]);
  d.rect.top=60; d.send("scroll");
  d.send("pointerup",290,160);
  assert.deepEqual(d.shown.at(-1),[1,2,4]);
  assert.deepEqual(d.moves,[[1,2,4]]);
});
test("İptal, dokunma ve başka parmak hamle yapmaz",()=>{
  const d=dragSession("touch");
  d.send("pointermove",170,210,2);
  d.send("pointerup",230,500);
  const cancel=dragSession("mouse");
  cancel.send("pointermove",170,120);
  cancel.send("pointercancel",170,120);
  assert.deepEqual(d.moves.concat(cancel.moves),[]);
});
test("Başlık yağmurunun iki katmanı da döşeme boyu kadar kayar",()=>{
  const css=read("club.css");
  assert.doesNotMatch(css,/animation:fall /);
  assert.match(css,/\.rainfall::before[^}]*110px 440px[^}]*animation:pour /);
  assert.match(css,/\.rainfall::after[^}]*70px 280px[^}]*animation:pourfar /);
  assert.match(css,/@keyframes pour .*translate3d\(-110px,440px,0\)/);
  assert.match(css,/@keyframes pourfar .*translate3d\(-70px,280px,0\)/);
});

for(const fail of ["bahce","yuva.bank"]) test("Hamle ödülü kayıt hatasında tekrar denenebilir / "+fail,()=>{
  const {run,data}=session("yuva.bank",fail);
  data.set("bahce",'{"xp":0}');
  const old=new Map(data);
  assert.equal(run("profile.xp=100; bank(7)"),false);
  assert.deepEqual(data,old);
  assert.equal(run("profile.eco.gift"),7);
});

test("Hatalı ve eski günlük kayıtlar günün tahtası olarak açılmaz",()=>{
  const {run,data}=session();
  run(read("game.js"));
  const html=read("index.html");
  run(html.slice(html.indexOf("const valid ="),html.indexOf("const savedGame =")));
  const today=run("dayNumber()"), s=JSON.parse(run("JSON.stringify(dailyGame(dayNumber()))"));
  for(const bad of [{daily:today},{...s,queue:null},{...s,sky:100},{...s,tray:[{},null,null]},{...s,daily:today-1}]) {
    data.set("gunluk",JSON.stringify(bad));
    assert.equal(run("todaysGame()"),null);
  }
  data.set("gunluk",JSON.stringify(s));
  assert.equal(run("todaysGame().daily"),today);
  data.set("gunluk",JSON.stringify({...s,done:true,tray:[],queue:[]}));
  assert.ok(run("todaysGame().done"));
});

test("Ana oyun → ücretsiz köy girişi ve tarla alışverişi → geri dönüş → borç ödeme",()=>{
  const {run,data}=session();
  run("profile.xp=125; saveProfile(); var window={localStorage};");
  run(read("kacis/market.js"));
  const item={k:12,p:200,x:50,y:22,g:94};
  assert.equal(run(`window.yuvaTrade(10000,200,"[]",'${JSON.stringify([item])}',JSON.stringify(profile.eco),JSON.stringify(profile.eco))`),"ok");
  assert.equal(+data.get("yuva.bank"),9800); // yalnız alışverişin parası gider
  data.set("yuva.banka",JSON.stringify({ana:50,faiz:0,t:Date.now()})); // eski vergiden kalan borç ödenebilir
  const back=session("yuva.bank","",data);
  assert.equal(back.run("profile.xp"),125);
  assert.deepEqual(JSON.parse(back.run("JSON.stringify(profile.yard)")),[item]);
  assert.equal(back.run("owed()"),50);
  back.run("bankPanel()");
  back.pay.onclick();
  assert.equal(back.run("owed()"),0);
  assert.equal(back.run("balance()"),9750);
});

test("Klavye ile taşı, iptal et ve önizlenen kareye bırak",()=>{
  const html=read("index.html"), events={}, placed=[], shown=[];
  const ctx={held:null,document:{body:{classList:{contains:()=>false}}},
    trayEl:{addEventListener:(k,f)=>events[k]=f,querySelector:()=>null},
    state:{tray:[{cells:[[0,0],[0,1]]}],board:Array(64).fill(null)},
    play:(...m)=>placed.push(m),preview:(...m)=>shown.push(m),drawBoard(){},$:()=>({})};
  vm.runInNewContext(read("game.js")+html.slice(html.indexOf("// Klavye:"),html.indexOf("// Çayırdaki her")),ctx);
  const press=key=>events.keydown({key,target:{closest:()=>({dataset:{i:0}})},preventDefault(){}});
  for(const k of ["Enter","ArrowRight","Escape"," ","ArrowDown","ArrowRight","Enter"]) press(k);
  assert.deepEqual(placed,[[0,1,1]]);
  assert.deepEqual(placed[0],shown.at(-1));
});

test("Döşeli yapı satılmadan önce içerideki eşyalar için onay istenir",()=>{
  const {run,el,data}=session();
  run('var clearInterval=()=>{}, confirm=()=>false; roam=()=>{}; profile.yard=[{k:14,x:10,y:20,p:100,room:[{k:1,c:-1,r:0}]}]; edit=0; garden()');
  el("sell").onclick();
  assert.equal(run("profile.yard.length"),1);
  assert.equal(+data.get("yuva.bank"),10000);
});
