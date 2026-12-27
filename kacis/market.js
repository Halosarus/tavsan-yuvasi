// Köyüm dükkânı. Godot onaylanan işlemi tek bir eşzamanlı çağrıyla kaydeder.
(() => {
  const record = x => x !== null && typeof x === "object" && !Array.isArray(x);
  const stale = "Kayıt değişti. Köye yeniden gir.";
  const invalid = "Alışveriş geçersiz.";

  // Godot anahtarları sıralar ve ondalıkları yuvarlayabilir. Zaman damgaları tam eşleşmeli.
  function same(a, b) {
    if (a === b) return true;
    if (typeof a === "number" && typeof b === "number")
      return Math.abs(a - b) < 1e-10;
    if (!a || !b || typeof a !== "object" || typeof b !== "object" || Array.isArray(a) !== Array.isArray(b))
      return false;
    const keys = Object.keys(a);
    return keys.length === Object.keys(b).length && keys.every(k => Object.hasOwn(b, k) && same(a[k], b[k]));
  }

  // Yalnızca malzemenin yükselttiği değeri al, diğer alanları depodaki hassasiyetiyle koru.
  function raise(current, next, key, initial) {
    if (same(current[key], next[key])) return false;
    const n = next[key];
    if (!Number.isFinite(n) || n <= (current[key] ?? initial) || n > 100) return false;
    current[key] = n;
    return true;
  }

  window.yuvaTrade = (expectedWallet, price, oldYardJson, newYardJson, oldEcoJson, newEcoJson) => {
    let old;
    try {
      const store = window.localStorage;
      if (!Number.isSafeInteger(expectedWallet) || !Number.isSafeInteger(price) || price <= 0) return invalid;
      if (store.getItem("yuva.bank") !== String(expectedWallet)) return stale;
      if (expectedWallet < price) return "Havuç yetmiyor.";

      old = store.getItem("bahce");
      const p = old === null ? {} : JSON.parse(old);
      if (!record(p)) return invalid;
      const legacy = p.garden != null && (!Array.isArray(p.garden) || p.garden.length);
      if (!p.newGarden && (p.home || legacy || p.yard?.length))
        return "Önce Bahçem’i aç.";
      const yard = p.yard ?? [], eco = p.eco ?? {};
      const next = JSON.parse(newYardJson), env = JSON.parse(newEcoJson);
      if (!Array.isArray(yard) || !Array.isArray(next) || !record(eco) || !record(env)) return invalid;
      if (!same(yard, JSON.parse(oldYardJson)) || !same(eco, JSON.parse(oldEcoJson))) return stale;

      let changed = false;
      for (let i = 0; i < yard.length; i++) {
        if (!record(yard[i]) || !record(next[i])) return invalid;
        if (!yard[i].d && raise(yard[i], next[i], "g", 10)) changed = true;
      }
      if (next.length === yard.length + 1) {
        const item = next[yard.length];
        if (!record(item) || !Number.isInteger(item.k) || item.k < 0 || item.k >= 26 ||
            !Number.isFinite(item.x) || !Number.isFinite(item.y) || item.p !== price) return invalid;
        yard.push(item);
        changed = true;
      }
      if (Object.keys(eco).length === 0 && Object.keys(env).length) {
        if (!Array.isArray(env.log) || !Array.isArray(env.seen) || !Number.isFinite(env.t) ||
            ![env.water, env.soil, env.litter, env.pests, env.basket].every(n =>
              Number.isFinite(n) && n >= 0 && n <= 100)) return invalid;
        changed ||= env.water > 60 || env.soil > 60;
        p.eco = env;
      } else {
        if (raise(eco, env, "water", 60)) changed = true;
        if (raise(eco, env, "soil", 60)) changed = true;
        if (!same(eco, env)) return invalid;
      }
      if (!changed || !same(yard, next)) return invalid;
      p.newGarden = true;
      p.yard = yard;

      return commit(store, old, p, expectedWallet, price);
    } catch {
      return "Alışveriş kaydedilemedi.";
    }
  };

  // oda.gd CATALOG ile aynı sıra. -1 depoda, 31 kapı önünde.
  const costs = [40, 70, 110, 140, 30, 45, 60, 120, 90, 35, 120, 95, 80, 105, 90, 110, 85, 115, 150, 160, 145, 95, 135, 85, 165, 55, 70, 155, 125, 115, 120, 175, 145, 115, 65, 105, 85, 80, 90, 45, 150, 165, 105, 180, 55, 40, 125, 85, 60, 75, 45, 70, 55, 90, 95, 175, 130, 80, 165, 110, 165, 130, 40, 145, 75, 115, 95, 135, 125, 85, 85, 115, 145, 45, 90, 60, 105, 75, 55, 155, 85, 55, 145, 95, 160, 70, 45, 100, 65, 125, 85, 95, 65, 145, 70, 110, 125, 175, 80, 90, 85, 110, 75, 120, 135, 55, 65, 40, 95, 155];
  window.yuvaRoom = (expectedWallet, oldYardJson, index, layoutJson) => {
    try {
      const store = window.localStorage;
      const old = store.getItem("bahce");
      const p = JSON.parse(old);
      if (!Number.isSafeInteger(expectedWallet) || expectedWallet < 0 || !Number.isInteger(index)) return invalid;
      if (!Array.isArray(p?.yard) || !same(p.yard, JSON.parse(oldYardJson))) return stale;
      const home = p.yard[index];
      if (!home || home.d || ![1,11,14,15,16].includes(home.k)) return invalid;
      const room = home.room ?? [], next = JSON.parse(layoutJson);
      if (!Array.isArray(room) || !Array.isArray(next) || next.length > 128) return invalid;
      const purchase = next.length === room.length + 1;
      if (!purchase && next.length !== room.length) return invalid;
      const occupied = new Set([31]);
      let changes = 0;
      for (const [i,item] of next.entries()) {
        if (!record(item) || Object.keys(item).length !== 3) return invalid;
        const {k,c,r} = item;
        if (![k,c,r].every(Number.isInteger) || k < 0 || k >= costs.length ||
            c < -1 || c >= 35 || occupied.has(c) || r < 0 || r > 3) return invalid;
        if (c !== -1) occupied.add(c);
        if (i < room.length && room[i]?.k !== k) return invalid;
        if (!same(item, room[i])) changes++;
      }
      if (changes !== 1 || (purchase && next.at(-1).c < 0)) return invalid;
      const price = purchase ? costs[next.at(-1).k] : 0;
      if (expectedWallet < price) return "Havuç yetmiyor.";
      home.room = next;
      return commit(store,old,p,expectedWallet,price);
    } catch {
      return "Oda kaydedilemedi.";
    }
  };

  function commit(store, old, p, expectedWallet, price) {
    let written;
    try {
      // İkinci yazım başarısızsa yeni profili kaldır veya önceki kaydı aynen geri yükle.
      if (store.getItem("bahce") !== old || store.getItem("yuva.bank") !== String(expectedWallet)) return stale;
      const value = JSON.stringify(p);
      store.setItem("bahce", value);
      written = value;
      if (price) store.setItem("yuva.bank", String(expectedWallet - price));
      return "ok";
    } catch {
      if (written) {
        const warning = "Kayıt geri alınamadı. Bakiyeni kontrol et.";
        try {
          if (store.getItem("bahce") !== written) return warning;
          if (old === null) store.removeItem("bahce");
          else store.setItem("bahce", old);
        } catch { return warning; }
      }
      return "Alışveriş kaydedilemedi.";
    }
  }
})();
