// Dolabın gerçek tıklama işleyicilerini tarayıcı deposu ve DOM taklitleriyle çalıştır.
const assert = require("node:assert/strict");
const { test } = require("node:test");
const vm = require("node:vm");
const read = file => require("node:fs").readFileSync(__dirname + "/" + file, "utf8");

function session(wallet = "yuva.bank", fail = "") {
  const data = new Map([[wallet, "10000"], ["yuva.dolap", '{"color":0,"own":[],"on":{}}']]);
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
  for(let i=0;i<9;i++) loan.onclick(); // sınırda durur
  assert.equal(run("owed()"),5000); assert.equal(+data.get(wallet),15000);
  pay.onclick();
  assert.equal(run("owed()"),4600); assert.equal(+data.get(wallet),14600);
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
    assert.equal(+data.get("yuva.bank"),fail?10000:action==="sell"?10050:10004);
    assert.equal(run("profile.yard.length"),!fail&&action==="sell"?0:1);
    assert.equal(run("profile.eco.basket"),!fail&&action==="harvest"?0:3);
    assert.equal(run("profile.part||0"),!fail&&action==="harvest"?0.5:0);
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
