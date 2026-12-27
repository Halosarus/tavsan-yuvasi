// Patron Tavşan'ın bankası. Kayıt "yuva.banka" = {ana, faiz, t}; t: faizin son işlendiği an (ms).
const BANK = { rate: .1, limit: 50000, loans: [500, 1000, 2500, 5000, 10000, 25000], day: 864e5 };
// Bugünkü borç: geçen her tam gün ana borcun %10'u eklenir. Faiz ana borcu geçmez; uzun ara veren oyuncu altından kalkabilsin.
function debtNow(saved, now = Date.now()) {
  const whole = x => Number.isFinite(x) && x > 0 ? Math.floor(x) : 0;
  const ana = whole(saved?.ana);
  if (!ana) return { ana: 0, faiz: 0, t: now };
  const t = Math.min(whole(saved.t) || now, now), days = Math.floor((now - t) / BANK.day);
  return { ana, faiz: Math.min(ana, whole(saved.faiz) + dailyInterest(ana) * days), t: t + days * BANK.day };
}
const dailyInterest = ana => Math.ceil(ana * BANK.rate);
const addDebt = (d, n) => ({ ...d, ana: d.ana + n });
// Önce faiz, sonra ana borç kapanır.
function payDebt(d, n) {
  const faiz = Math.min(d.faiz, n);
  return { ...d, faiz: d.faiz - faiz, ana: d.ana - Math.min(d.ana, n - faiz) };
}
// İki kayıt birlikte değişir. İkinci yazım yapılamazsa ilkini geri yükle.
function savePair(key, next, secondKey, second) {
  let old, written;
  try {
    old = localStorage.getItem(key);
    const value = JSON.stringify(next);
    localStorage.setItem(key, value);
    written = value;
    if (secondKey) localStorage.setItem(secondKey, JSON.stringify(second));
    return "ok";
  } catch {
    if (written !== undefined) {
      try {
        if (localStorage.getItem(key) !== written) return "conflict";
        if (old === null) localStorage.removeItem(key);
        else localStorage.setItem(key, old);
      } catch { return "conflict"; }
    }
    return "failed";
  }
}
if (typeof module !== "undefined") module.exports = { BANK, debtNow, addDebt, payDebt, dailyInterest };
