// Kalıcı ilerleme, bir oyun bittiğinde sıfırlanmaz.
const ranks = ["Kral", "Kraliçe", "Efsanevi"];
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
      reward += 5;
      p.paid[i] = true;
    }
  });
  return reward;
}
// Kazanılan her havuç 1,5 kat; küsurat sonraki kazanca devreder.
const RATE = 1.5;
function earn(p, amount) {
  const total = (p.part || 0) + amount * RATE, whole = Math.floor(total + 1e-6);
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
if (typeof module !== "undefined") module.exports = { daily, progress, rotatePiece, earn };
