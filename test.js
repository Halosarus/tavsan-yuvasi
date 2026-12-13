// Çalıştır: node test.js
const assert = require("node:assert");
const { N, newGame, place, spots, isOver, fullLines, kingSpot } = require("./game.js");

const game = (cells, piece) => {
  const s = newGame();
  for (const [k, bunny] of cells) s.board[k] = { color: 0, bunny };
  s.tray = [piece, piece, piece];
  return s;
};
const domino = { cells: [[0, 0], [0, 1]], color: 1, bunny: 0 };

{ // sıra silme + geçersiz hamle + kombo bitişi
  const s = game([0, 1, 2, 3, 4, 5].map(k => [k, 0]), domino);
  assert.equal(place(s, 0, 0, 5), null);
  assert.equal(place(s, 0, 0, 7), null);
  const e = place(s, 0, 0, 6);
  assert.equal(e.lines, 1);
  assert.equal(e.gained, 2 + 10 + 10 + 300);
  assert.ok(s.board.every(x => !x));
  assert.equal(place(s, 0, 0, 0), null); // kullanılmış parça
  s.tray = [domino, domino, domino, domino];
  place(s, 0, 0, 0); place(s, 1, 2, 0);
  assert.equal(s.combo, 1);
  place(s, 2, 4, 0);
  assert.equal(s.combo, 0);
}
{ // yavru + yavru = büyük; blok yerinde kalır
  const s = game([[0, 1]], domino);
  const e = place(s, 0, 1, 0);
  assert.equal(e.king, false);
  assert.deepEqual([s.board[0].bunny, s.board[8].bunny], [0, 2]);
}
{ // zincir: yavru + yavru, büyük + büyük = Kral, 3x3 temizlenir
  const s = game([[19, 1], [26, 2], [9, 0], [45, 0]], domino); // hedef 27
  assert.ok(kingSpot(s.board, 27) && !kingSpot(s.board, 28) && !kingSpot(s.board, 26));
  const e = place(s, 0, 3, 3);
  assert.ok(e.king);
  assert.equal(s.board[26], null);
  assert.ok(s.board[9] && s.board[45]);
}
{ // köşegen komşular birleşmez, satır sonu komşu sayılmaz
  const s = game([[7, 1], [17, 1]], domino);
  assert.equal(place(s, 0, 1, 0).merges.length, 0);
}
{ // oyun sonu
  const s = game([], domino);
  for (let k = 0; k < 64; k++) if ((k + (k >> 3)) % 2) s.board[k] = { color: 0, bunny: 0 };
  assert.ok(isOver(s));
}
// Açgözlü bot: kurallar tutarlı mı, oyun makul sürede bitiyor mu?
const stats = [];
for (let g = 0; g < 60; g++) {
  const s = newGame(); let moves = 0, kings = 0, merges = 0;
  while (!isOver(s) && moves < 2000) {
    const all = s.tray.flatMap((p, i) => p ? spots(s.board, p).map(a => [i, ...a]) : []);
    const full = m => { const b = s.board.slice(); s.tray[m[0]].cells.forEach(([y, x]) => b[(m[1] + y) * N + m[2] + x] = 1); return fullLines(b).length; };
    const m = all.map(m => [full(m) + Math.random() * .5, m]).sort((a, b) => b[0] - a[0])[0][1];
    const at = (m[1] + s.tray[m[0]].cells[s.tray[m[0]].bunny][0]) * N + m[2] + s.tray[m[0]].cells[s.tray[m[0]].bunny][1], hinted = kingSpot(s.board, at);
    const e = place(s, ...m);
    if (hinted) assert.ok(e.king);
    assert.ok(e); assert.equal(fullLines(s.board).length, 0); assert.ok(s.board.every(x => !x || x.bunny < 3));
    moves++; kings += e.king; merges += e.merges.length;
  }
  stats.push([moves, merges, kings, s.score]);
}
const avg = i => Math.round(stats.reduce((a, x) => a + x[i], 0) / stats.length);
console.log(`tamam. bot ort.: ${avg(0)} hamle, ${avg(1)} birleşme, ${avg(2)} kral, ${avg(3)} puan`);
{ // sw.js sürümü dosyalarla uyuşmazsa telefonlar güncellemeyi almaz
  const fs = require("node:fs"), sw = fs.readFileSync(__dirname + "/sw.js", "utf8"), hash = require("node:crypto").createHash("sha1");
  for (const f of JSON.parse(sw.match(/FILES = (\[.*\])/)[1])) hash.update(fs.readFileSync(__dirname + "/" + (f === "./" ? "index.html" : f)));
  const want = hash.digest("hex").slice(0, 8);
  assert.equal(sw.match(/VERSION = "(.*?)"/)[1], want, `sw.js içindeki VERSION "${want}" olmalı`);
}
{ // Sayfadaki kod yazım hatası içerirse oyun hiç açılmaz
  const fs = require("node:fs");
  for (const f of ["index.html", "kacis/index.html"])
    for (const [, code] of fs.readFileSync(__dirname + "/" + f, "utf8").matchAll(/<script>([\s\S]*?)<\/script>/g)) new Function(code);
}
