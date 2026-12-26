// Günlük giriş ödülü ve Çarkıfelek. Art arda gelinen gün ödülü büyütür; 7 günde bir baştan başlar.
const DAILY_GIFTS = [25, 35, 45, 60, 75, 100, 150];
const SPIN_CHANCE = .25, SURPRISE_MAX = 1000, SURPRISE_ELSE = 500; // sürpriz kıyafet: en çok bu fiyatta; hepsi alınmışsa havuç
// [ödül (havuç; 0: sürpriz kıyafet), yüzde]. Dilim sırası çarktaki sıradır.
const WHEEL = [[10, 28], [100, 8], [20, 24], [0, 3], [30, 18], [250, 5], [50, 13], [1000, 1]];

// Bugünün ödülü alınmadıysa yeni kaydı ve ödülü verir, alındıysa null. luck: {day, streak, spins}
function dailyLuck(luck, today, yesterday, random = Math.random) {
  if (luck?.day === today) return null;
  const streak = luck?.day === yesterday ? luck.streak + 1 : 1, step = (streak - 1) % DAILY_GIFTS.length;
  const spin = step === DAILY_GIFTS.length - 1 || random() < SPIN_CHANCE;
  return { gift: DAILY_GIFTS[step], luck: { day: today, streak, spins: (luck?.spins || 0) + (spin ? 1 : 0) } };
}
function spinWheel(random = Math.random) {
  let at = random() * 100;
  return WHEEL.findIndex(([, chance]) => (at -= chance) < 0);
}
// Alınmamış, orta fiyatlı bir kıyafet; kalmadıysa undefined.
function surpriseOutfit(outfits, own, random = Math.random) {
  const free = Object.keys(outfits).filter(id => outfits[id].price <= SURPRISE_MAX && !own.includes(id));
  return free[Math.floor(random() * free.length)];
}
if (typeof module !== "undefined") module.exports = { DAILY_GIFTS, WHEEL, SURPRISE_MAX, dailyLuck, spinWheel, surpriseOutfit };
