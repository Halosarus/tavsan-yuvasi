// Patron Tavşan'ın bankası; ana oyun ve Kaçış aynı dosyayı yükler. Kayıt "yuva.banka" = {ana, faiz, t}; t: faizin son işlendiği an (ms).
// Vergi ve dakika ücreti Kaçış'taki koy.gd TOLL ve MINUTE ile aynı olmalı.
const BANK = { toll: 150, minute: 50, rate: .1, limit: 5000, loans: [500, 1000, 2500], day: 864e5 };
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
// Köyde Godot çağırır: havucu keser, yetmeyeni borca yazar, kalan havucu döndürür. Kayıt yapılamazsa null.
function yuvaCharge(amount, now = Date.now()) {
  try {
    const wallet = Math.max(0, Math.floor(Number(localStorage.getItem("yuva.bank"))) || 0), paid = Math.min(wallet, amount);
    localStorage.setItem("yuva.bank", String(wallet - paid));
    if (paid < amount) {
      let saved = null;
      try { saved = JSON.parse(localStorage.getItem("yuva.banka")); } catch {}
      localStorage.setItem("yuva.banka", JSON.stringify(addDebt(debtNow(saved, now), amount - paid)));
    }
    return wallet - paid;
  } catch { return null; }
}
if (typeof module !== "undefined") module.exports = { BANK, debtNow, addDebt, payDebt, dailyInterest };
