// Kalıcı ilerleme, bir oyun bittiğinde sıfırlanmaz.
const ranks = ["Kral", "Kraliçe", "Efsanevi"];
const MISSION_REWARD = 5;
const missions = [["Hamle yap", 12], ["Tavşan birleştir", 3], ["Sıra temizle", 2]];
const gates = [[350, "Havuç avı"], [1000, "İkiz tavşanlar"]];
function daily(p, date = new Date()) {
  const day = date.toDateString();
  if (p.day !== day) {
    p.day = day;
    p.counts = [0, 0, 0];
    p.paid = [];
  }
}
function progress(p, move) {
  daily(p);
  p.xp += move.gained;
  p.merges += move.merges.length;
  if (move.king) p.crowns++;
  let reward = move.lines * 2 + move.merges.length + (move.king ? 3 + 2 * Math.min(2,p.crowns-1) : 0);
  [1, move.merges.length, move.lines].forEach((n, i) => {
    p.counts[i] += n;
    if (!p.paid[i] && p.counts[i] >= missions[i][1]) {
      reward += MISSION_REWARD;
      p.paid[i] = true;
    }
  });
  return reward;
}
// Genel kazanç katı (Kaçış'ta dolap.gd HAVUC_KAT ile aynı); küsurat sonraki kazanca devreder.
const RATE = 1;
// Katlayıcı: seviye puanıyla alınır, süresince kazanılan havuç 2 kat olur. p.boost: bittiği an (ms); Kaçış oyunu da okur.
// Harcanan puan ayrı tutulur (p.spent), seviye düşmez. [süre adı, saat, puan]
const BOOSTS = [["1 saat", 1, 6000], ["2 saat", 2, 11000], ["1 gün", 24, 60000]];
const spendable = p => p.xp - (p.spent || 0);
const boostRate = (p, now = Date.now()) => p.boost > now ? 2 : 1;
function buyBoost(p, i, now = Date.now()) {
  const [, hours, price] = BOOSTS[i];
  if (spendable(p) < price) return false;
  p.spent = (p.spent || 0) + price;
  p.boost = Math.max(now, p.boost || 0) + hours * 36e5; // sürerken alınan üstüne eklenir
  return true;
}
function earn(p, amount) {
  const total = (p.part || 0) + amount * RATE * boostRate(p), whole = Math.floor(total + 1e-6);
  p.part = Math.max(0, total - whole);
  return whole;
}
function rotatePiece(piece) {
  const last = Math.max(...piece.cells.map(([y]) => y));
  piece.cells = piece.cells.map(([y,x]) => [x,last-y]);
}
// Kendi tavşanın: [ad, kürk, göz, göz parıltısı]
const furs = [["Pamuk", "#fff", "#3a2230", "#fff"], ["Gece", "#35303f", "#fff", "#35303f"], ["Duman", "#a9adb8", "#2b2733", "#fff"],
  ["Fındık", "#a66a41", "#2b1810", "#fff"], ["Krem", "#f3d9a8", "#3a2230", "#fff"]];
if (typeof module !== "undefined") module.exports = { daily, progress, rotatePiece, earn, BOOSTS, spendable, boostRate, buyBoost };
