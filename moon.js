// Ay Patikası. # blok, * ateş böceği, y yavru, s siyah tavşan.
// Parçada y'nin yeri de sabit. Gece Kral'ın 5×5 alanını kullanırız.
const MOON = [
  ["İlk Işık", "Üçlü parçayı ateş böceğinin bulunduğu sıradaki boşluğa sürükle.", [
    "........", "........", ".##.....", "#*#...##", "......#.", "....###.", "........", "........"
  ], ["y#/##", "#y#", "y/#"]],
  ["Dere Kıyısı", "Soldaki sütunu uzun parçayla, altta açılan üç kareyi yatay parçayla tamamla.", [
    "..#.....", ".....##.", ".....#..", "........", "..*..#..", "..#.....", "###..#*#", "..#....."
  ], ["#y", "#y#", "#/y/#"]],
  ["Kavşak", "İki böceği aynı anda kurtar. Köşeli parçanın dirseği iki sıranın kesiştiği yere oturuyor.", [
    "...#....", ".##*....", "......#.", "#*#..###", "...#..#.", "...#....", "..##....", "...#...."
  ], ["#./y#", "y##", "y/#/#"]],
  ["Ay Tacı", "Parçadaki yavruyu tacın üstüne getir. Siyah tavşanla yavru arasında Kral doğar ve 5×5 alanı açar.", [
    "........", ".*...##.", "...s..#.", "..y.....", ".##.....", ".....*..", "...##...", "........"
  ], ["##y", "#/y", "y#/#."]],
  ["İkiz Tepeler", "Üstteki yavrunun hemen altında bir siyah tavşan oluştur. Sonra sağındaki taçtan Kral çıkar.", [
    "........", ".##..*..", "..y.....", "....y.#.", "......#.", ".*......", "...##...", "........"
  ], ["y/#/#", "##/#y", "#y"]],
  ["İki Taç", "Karşılıklı iki taç var. Birinde sağa, diğerinde sola uzanan parçayı kullan.", [
    ".s.*....", "y.......", "......##", "*..##...", "...##..*", "##......", ".......y", "....*.s."
  ], ["#y", ".#/y#", "y##"]],
  ["Gizli Geçit", "Önce ortadaki sırayı temizle. Açılan taçta, yavrusu ortada olan parçayı kullan.", [
    "........", "..##..*.", "....s...", "...####*", "....y...", "..*..##.", ".....#..", "........"
  ], ["#y#", "#/y/#", "y##"]],
  ["Yıldız Tozu", "Beyaz tavşanın solundaki üç kareye soldan sağa üç yavru diz. İlk ikisi siyah olacak.", [
    "........", ".##.....", "......*.", ".#....#.", ".....y..", ".......#", "..*..##.", "........"
  ], ["#/y", ".y/##", "y/#"]],
  ["Şafak", "Önce Kral’ı çıkar. Patlamadan sonra alttaki iki böceğin arasında tam beş kare açılacak.", [
    "........", ".*...*..", "...y....", "..s.....", "......##", "*#.#.##*", ".....#..", "........"
  ], ["#y#", "y#/#.", "y#"]]
];

function moonGame(level) {
  const [, , rows, shapes] = MOON[level - 1];
  const board = [...rows.join("")].map((v, k) => v === "." ? null :
    { color: (Math.floor(k / 8) + Math.floor(k % 8 / 3)) % 6, bunny: v === "y" ? 1 : v === "s" ? 2 : 0, light: v === "*" });
  const tray = shapes.map((shape, i) => {
    const cells = [];
    let bunny;
    shape.split("/").forEach((row, r) => [...row].forEach((v, c) => {
      if (v === "y") bunny = cells.length;
      if (v !== ".") cells.push([r, c]);
    }));
    return { cells, bunny, color: [2, 4, 1][i] };
  });
  return { board, tray, moon: level, sky: 4, score: 0, combo: 0, idle: 0 };
}
const lightsLeft = s => s.board.filter(b => b?.light).length;
const moonTotal = n => MOON.slice(0, n).reduce((sum, [, , rows]) => sum + rows.join("").split("*").length - 1, 0);
if (typeof module !== "undefined") module.exports = { MOON, moonGame, lightsLeft, moonTotal };

// Tamamlanan bölümler kalıcı. Üç hamlelik deneme kendi tahtasında, ana oyun ve günlük görevlerden ayrı.
const firefly = '<svg class="firefly" viewBox="0 0 40 40" aria-hidden="true"><use href="#firefly"/></svg>';
function savedMoon() {
  const n = store.get("yuva.patika");
  return Number.isInteger(n) && n >= 0 && n <= MOON.length ? n : 0;
}
let moonDone = 0, homeBoard = null, moonUndo = [], moonSaved = true;
if (typeof document !== "undefined") {
  moonDone = savedMoon();
  addEventListener("storage", ev => {
    if (ev.key === "yuva.patika") moonDone = Math.max(moonDone, savedMoon());
  });
  $("trail").onclick = calm(showMoonMap);
  $("moonMap").onclick = calm(showMoonMap);
  $("moonUndo").onclick = calm(() => {
    if (!moonUndo.length) return;
    state = moonUndo.pop();
    resetMoonBoard();
  });
  $("moonHint").onclick = calm(() => {
    const [name, hint] = MOON[state.moon - 1];
    show(`<section class="hero">${bunny(KING)}<h2>${name}</h2>${hint}</section>
      <button id="hintBack">Tahtaya dön</button>`, "İpucu");
    $("hintBack").onclick = () => panel.close();
  });
}

function gardenLights() {
  return Array.from({length: moonTotal(moonDone)}, (_, i) =>
    `<i class="spark" style="left:${6 + i * 37 % 88}%;top:${12 + i * 23 % 65}%;animation-delay:-${i * .63}s">${firefly}</i>`).join("");
}

function showMoonMap() {
  if (state.daily || held) return;
  const current = Math.min(moonDone + 1, MOON.length);
  const points = [[64,228],[163,240],[266,226],[298,146],[183,154],[65,144],[91,62],[183,76],[262,58]];
  const nodes = points.map(([x,y], i) => {
    const done = i < moonDone, locked = i > moonDone;
    return `<button data-level="${i+1}" style="left:${x/3.6}%;top:${y/2.88}%" ${locked ? "disabled" : ""}
      aria-label="${i+1}. ${MOON[i][0]}${done ? ", tamamlandı" : locked ? ", kilitli" : ""}" class="${done ? "lit" : ""}">
      ${i+1}${done ? firefly : ""}</button>`;
  }).join("");
  const pines = [[2,155,1.3],[31,180,.8],[355,160,1.2],[326,200,.85],[18,265,1.5],[346,272,1.9],[309,294,1.15]]
    .map(([x,y,s]) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -68L-14 -36H-9L-20 -16H-14L-24 0H24L14 -16H20L9 -36H14Z"/>`).join("");
  show(`<div class="moonArt" data-sky="4">
    <svg viewBox="0 0 360 288" aria-hidden="true">
      <path fill="#fff1ae" d="M329 14a23 23 0 1 0 15 36 25 25 0 0 1-15-36"/>
      <path fill="#535899" d="M0 86Q80 28 170 84T360 70V288H0Z"/>
      <path fill="#373e78" d="M0 135Q76 155 191 106T360 112V288H0Z"/>
      <path fill="#235469" d="M0 168Q63 98 190 151T360 147V288H0Z"/>
      <path fill="#193e55" d="M0 215Q137 240 240 187T360 210V288H0Z"/>
      <g fill="#102d45">${pines}</g>
      <path d="M64 228Q114 236 163 240Q220 244 266 226C340 202 338 157 298 146S220 155 183 154S100 154 65 144C19 132 28 48 91 62Q140 75 183 76T262 58" stroke="#ffe797" stroke-width="4" stroke-dasharray="2 10" stroke-linecap="round" fill="none"/>
      <g transform="translate(128 100) scale(.55)">${art.mushroom()}</g>
      <g transform="translate(205 175) scale(.58)">${art.tree()}</g>
      <g transform="translate(6 231) scale(.85)">${art.tulip()}</g>
    </svg>${nodes}</div>
    <div class="moonStory"><h2>${moonDone === MOON.length ? "Bahçen ışıl ışıl!" : "Ateş böceklerini kurtar"}</h2>
    En fazla üç parça kullan. Işıklı blokları sıra veya sütun tamamlayarak ya da Kral Tavşan’la temizle.
    <strong>${firefly} ${moonTotal(moonDone)} / ${moonTotal(MOON.length)} · Bahçende geceleri görünür</strong></div>
    <button id="moonGo">${moonDone === MOON.length ? "Tekrar oyna" : current + ". " + MOON[current-1][0]} →</button>
    ${state.moon ? '<button id="moonExit">Kendi oyununa dön</button>' : ""}`, "Ay Patikası");
  panel.querySelectorAll("[data-level]").forEach(btn => btn.onclick = () => enterMoon(+btn.dataset.level));
  $("moonGo").onclick = () => enterMoon(current);
  if (state.moon) $("moonExit").onclick = () => leaveMoon();
}

function enterMoon(level) {
  if (held || state.daily || level > moonDone + 1 || !MOON[level - 1]) return;
  if (!state.moon) {
    homeBoard = state;
    saveGame();
  }
  panel.close();
  state = moonGame(level);
  moonUndo = [];
  document.body.classList.add("moon");
  $("moonDock").hidden = $("moonCount").hidden = false;
  $("restart").textContent = "↩";
  $("restart").setAttribute("aria-label", "Kendi oyununa dön");
  weather();
  resetMoonBoard();
  trayEl.querySelector("button").focus();
}

function leaveMoon(visit = false) {
  if (!state.moon || held) return;
  panel.close();
  state = homeBoard;
  homeBoard = null;
  moonUndo = [];
  document.body.classList.remove("moon");
  $("moonDock").hidden = $("moonCount").hidden = true;
  weather();
  resetMoonBoard();
  if (visit) garden("Ateş böcekleri bahçene yerleşti!", true);
  else $("trail").focus();
}

function resetMoonBoard() {
  key = null;
  boardEl.querySelectorAll(".fx").forEach(el => el.remove());
  draw();
}

function finishMoonMove(before) {
  moonUndo.push(before);
  if (!lightsLeft(state) && state.moon > moonDone) {
    moonDone = Math.max(state.moon, savedMoon());
    moonSaved = store.set("yuva.patika", moonDone);
  }
}

function drawMoon() {
  const n = state.moon, remaining = lightsLeft(state), total = moonTotal(n) - moonTotal(n - 1);
  const won = !remaining, ended = won || isOver(state);
  $("moonCount").innerHTML = firefly + (total - remaining) + "/" + total;
  $("score").textContent = n + ". " + MOON[n-1][0];
  $("skyNote").textContent = won ? "Bütün ateş böcekleri kurtuldu!" : "Işıklı blokları temizle · " + state.tray.filter(Boolean).length + " parça";
  $("moonUndo").disabled = !moonUndo.length || won;
  $("moonHint").disabled = won;
  $("live").textContent = $("score").textContent + ". " + $("skyNote").textContent;
  if (!ended) return;
  const last = n === MOON.length;
  trayEl.innerHTML = `<div class="moonResult" role="status"><b>${won ? !moonSaved ? "İlerleme yalnızca bu oturumda." : last ? "Şafak söktü! Patika tamamlandı." : "Işıklar yuvaya döndü!" : "Bir yol daha var!"}</b>
    <div>${won && !last ? '<button id="moonNext">Sonraki bölüm →</button>' : ""}
    <button id="moonAgain">${won ? "Bahçede gör" : "Tekrar dene"}</button></div></div>`;
  if (won && !last) $("moonNext").onclick = () => enterMoon(n + 1);
  $("moonAgain").onclick = () => won ? leaveMoon(true) : enterMoon(n);
}
