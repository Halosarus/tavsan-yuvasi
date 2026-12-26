// Büyük kombolarda ara sıra gelen tavşan gösterileri. Kombo ×3'ten başlar, büyüdükçe sıradaki sahneye geçer.
// Tertemiz tahta ve tek hamlede 4 sıra zaten seyrek: onlarda hep çıkar.
const SHOW_CHANCE = 1 / 3;
const SHOWS = ["lurk", "parade", "drop", "tower", "giant"];
function showFor(move, combo, random = Math.random) {
  if (move.allClear || move.lines >= 4) return "giant";
  if (!move.lines || combo < 3 || random() >= SHOW_CHANCE) return null;
  return SHOWS[combo - 3] || SHOWS[Math.floor(random() * SHOWS.length)];
}
function party(show) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  $("party")?.remove();
  const el = document.createElement("div"), me = avatar(), from = rand(furs.length), many = (n, one) => Array.from({ length: n }, (_, i) => one(i)).join("");
  const friend = i => avatar("", { color: (from + i) % furs.length, on: {} }), pal = (style, html) => `<div class="pal" style="${style}">${html}</div>`;
  el.id = "party"; el.className = show; el.ariaHidden = "true";
  el.innerHTML = {
    // Ekranın dört yanından kafa uzatanlar
    lurk: () => ["left:8%;bottom:0;--r:0deg", "right:6%;bottom:0;--r:0deg", "left:0;top:34%;--r:90deg", "right:0;top:48%;--r:-90deg", "left:38%;top:0;--r:180deg"].map((at, i) => pal(`${at};--d:${i * .13}s`, i ? friend(i) : me)).join(""),
    // Önde senin tavşanın, arkada geç kalan yavru
    parade: () => many(7, i => pal(`--d:${i * .17}s`, i ? friend(i) : me)) + `<div class="pal late">${friend(7)}</div>`,
    // Havuç desenli paraşütler
    drop: () => many(9, i => pal(`left:${4 + i * 10.5}%;--d:${(i * 5 % 9) * .11}s;--w:${i % 2 ? 26 : -26}px`,
      `<svg class="chute" viewBox="0 0 60 44" aria-hidden="true"><path d="M3 24L30 43 57 24M20 22L30 43 40 22" fill="none" stroke="#fff" stroke-width="1.2"/><path d="M2 25Q4 2 30 2T58 25Q49 19 40 25 30 19 20 25 11 19 2 25z" fill="${i % 2 ? "#ff8b3d" : "#62bb3f"}"/><path d="M20 25Q21 8 30 2 39 8 40 25 30 19 20 25z" fill="#fff4dc"/></svg>${i === 4 ? me : friend(i)}`)),
    // Üst üste konan kule; tepede sen varsın, sonunda devrilir
    tower: () => many(5, i => pal(`--i:${i};--d:${i * .2}s;--f:${(i % 2 ? 1 : -1) * (14 + i * 9)}vw`, i === 4 ? me : friend(i))),
    // Gökkuşağının önünde dev tavşan ve havuç yağmuru
    giant: () => `<div class="rainbow"></div>` + many(16, i => `<svg class="toss" style="--a:${-75 + i * 10}deg;--d:${.35 + (i * 7 % 16) * .05}s"><use href="#carrot"/></svg>`) + pal("", me)
  }[show]();
  document.body.append(el);
  setTimeout(() => el.remove(), 3600);
}
if (typeof module !== "undefined") module.exports = { SHOWS, SHOW_CHANCE, showFor };
