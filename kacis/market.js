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
    let old, written;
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

      // İkinci yazım başarısızsa yeni profili kaldır veya önceki kaydı aynen geri yükle.
      if (store.getItem("bahce") !== old || store.getItem("yuva.bank") !== String(expectedWallet)) return stale;
      const value = JSON.stringify(p);
      store.setItem("bahce", value);
      written = value;
      store.setItem("yuva.bank", String(expectedWallet - price));
      return "ok";
    } catch {
      if (written) {
        const warning = "Kayıt geri alınamadı. Bakiyeni kontrol et.";
        try {
          const store = window.localStorage;
          if (store.getItem("bahce") !== written) return warning;
          if (old === null) store.removeItem("bahce");
          else store.setItem("bahce", old);
        } catch { return warning; }
      }
      return "Alışveriş kaydedilemedi.";
    }
  };
})();
