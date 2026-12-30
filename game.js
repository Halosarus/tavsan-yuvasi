// Oyun kuralları. Arayüz index.html içinde.
const N = 8, COLORS = 6, KING = 3;
const SHAPES = ["11", "111", "1111", "11111", "11/11", "111/111", "111/111/111", "11/10",
  "111/100", "111/010", "110/011", "10/01", "100/010/001", "111/100/100"];

const rand = (n, random = Math.random) => Math.floor(random() * n);
// Aynı sayıdan hep aynı sırayı üreten rastgelelik (mulberry32): Günün Yuvası herkeste aynı olsun.
const seeded = s => () => {
  s = s + 0x6D2B79F5 | 0;
  let t = Math.imul(s ^ s >>> 15, 1 | s);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
  return ((t ^ t >>> 14) >>> 0) / 2 ** 32;
};

function randomPiece(random) {
  let rows = SHAPES[rand(SHAPES.length, random)].split("/").map(r => [...r]);
  if (rand(2, random)) rows = rows.map(r => r.reverse());
  for (let t = rand(4, random); t > 0; t--) rows = rows[0].map((_, c) => rows.map(r => r[c]).reverse());
  const cells = rows.flatMap((row, r) => row.flatMap((v, c) => v === "1" ? [[r, c]] : []));
  return { cells, color: rand(COLORS, random), bunny: rand(cells.length, random) };
}

const targets = (piece, r, c) => piece.cells.map(([y, x]) => (r + y) * N + c + x);

const fits = (board, piece, r, c) =>
  piece.cells.every(([y, x]) => r + y >= 0 && r + y < N && c + x >= 0 && c + x < N && !board[(r + y) * N + c + x]);

function spots(board, piece) {
  const out = [];
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (fits(board, piece, r, c)) out.push([r, c]);
  return out;
}

const LINES = Array.from({ length: N }, (_, a) => a).flatMap(a => [
  Array.from({ length: N }, (_, b) => a * N + b),
  Array.from({ length: N }, (_, b) => b * N + a)]);
const fullLines = board => LINES.filter(l => l.every(k => board[k]));

// Üçlü, en az bir sırayla tahtaya sığacak şekilde seçilir; oyuncu şanssızlıktan kaybetmez.
function deal(board) {
  let sim = board.slice();
  return [0, 1, 2].map(() => {
    let piece, free, tries = 0;
    do { piece = randomPiece(); free = spots(sim, piece); } while (!free.length && ++tries < 60);
    let best = null;
    for (const [r, c] of free) {
      const next = sim.slice();
      targets(piece, r, c).forEach(k => next[k] = piece);
      const lines = fullLines(next);
      if (!best || lines.length > best.n) {
        lines.flat().forEach(k => next[k] = null);
        best = { n: lines.length, next };
      }
    }
    if (best) sim = best.next;
    return piece;
  });
}

function newGame() {
  const board = Array(N * N).fill(null);
  return { board, tray: deal(board), score: 0, combo: 0, idle: 0 };
}

// Günün Yuvası: gün 20261226 gibi bir sayı. Parçalar tahtaya bakılmadan seçildiği için iriler seyrek gelir, yoksa oyun hemen tıkanır.
const DAILY_PIECES = 30;
function dailyGame(day) {
  const random = seeded(day), queue = [], board = Array(N * N).fill(null);
  while (queue.length < DAILY_PIECES) {
    const p = randomPiece(random);
    if (p.cells.length <= 4 || p.cells.length <= 6 && random() < .25) queue.push(p);
  }
  for (let i = 0; i < 8; i++) board[rand(N * N, random)] = { color: rand(COLORS, random), bunny: i < 3 ? 1 : 0 };
  return snow({ board, tray: queue.splice(0, 3), queue, score: 0, combo: 0, idle: 0, sky: rand(5, random), daily: day });
}

// Hava oyunu değiştirir: 0 güneş, 1 yağmur (havuç, index.html), 2 kar, 3 gün batımı, 4 gece.
const SNOW = 2, FLAKE = 15;
// Karda tahtada hep 3 kar tanesi durur; üstüne blok koyan puan alır.
function snow(state) {
  const { board } = state, free = board.flatMap((b, k) => b ? [] : [k]);
  const flakes = state.sky === SNOW ? (state.flakes || []).filter(k => !board[k]) : [];
  const random = state.daily ? seeded(state.daily + state.score) : Math.random;
  while (state.sky === SNOW && flakes.length < Math.min(3, free.length)) {
    const k = free[rand(free.length, random)];
    if (!flakes.includes(k)) flakes.push(k);
  }
  state.flakes = flakes;
  return state;
}

function near(k, diagonal) {
  const r = Math.floor(k / N), c = k % N, out = [];
  for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++)
    if ((y || x) && (diagonal || !y || !x) && r + y >= 0 && r + y < N && c + x >= 0 && c + x < N)
      out.push((r + y) * N + c + x);
  return out;
}

// Boş kareye konan yavru, komşu yavruyla siyah olup komşu siyahla birleşirse Kral çıkar.
const kingSpot = (board, k) => !board[k] && [1, 2].every(level => near(k).some(n => board[n]?.bunny === level));

// Önizleme ve gerçek hamle aynı tahta kurallarını kullanır.
// Kareleri yerinde değiştirmeden yenile ki önizleme için dizinin kopyası yeterli olsun.
function resolveMove(board, piece, r, c, sky) {
  if (!piece || !fits(board, piece, r, c)) return null;
  const placed = targets(piece, r, c), at = placed[piece.bunny];
  placed.forEach(k => board[k] = { color: piece.color, bunny: k === at ? 1 : 0 });

  // Birleşen komşunun bloğu yerinde kalır, yalnızca tavşanı taşınır.
  const merges = [];
  while (board[at].bunny < KING) {
    const from = near(at).find(k => board[k]?.bunny === board[at].bunny);
    if (from === undefined) break;
    board[from] = { ...board[from], bunny: 0 };
    merges.push({ from, to: at, level: ++board[at].bunny });
  }
  const king = board[at].bunny === KING;

  // Dolu sıralar patlamadan önce sayılır ki Kral, oyuncunun sırasını bozmasın.
  const lines = fullLines(board), hit = new Set(lines.flat());
  const ring = near(at, true);
  if (king) [at, ...ring, ...sky === 4 ? ring.flatMap(k => near(k, true)) : []].forEach(k => hit.add(k)); // gece 5x5
  const cleared = [...hit].filter(k => board[k]).map(k => ({ k, ...board[k] }));
  cleared.forEach(({ k }) => board[k] = null);

  return { at, placed, merges, king, lines: lines.length, cleared };
}

function previewMove(state, i, r, c) {
  return resolveMove(state.board.slice(), state.tray[i], r, c, state.sky);
}

function place(state, i, r, c) {
  const { board, tray, sky } = state, piece = tray[i];
  const move = resolveMove(board, piece, r, c, sky);
  if (!move) return null;
  const { lines, merges, cleared } = move;

  // Kombo, üst üste 3 hamle (gün batımında 4) sıra silinmezse biter.
  if (lines) { state.combo++; state.idle = 0; }
  else if (++state.idle >= (sky === 3 ? 4 : 3)) state.combo = 0;

  const allClear = cleared.length > 0 && board.every(x => !x);
  const gained = piece.cells.length + 10 * lines ** 2 * state.combo
    + merges.reduce((s, m) => s + (m.level === KING ? 100 : 20), 0)
    + cleared.reduce((s, x) => s + 10 * x.bunny, 0) + (allClear ? 300 : 0)
    + (sky === 0 ? 10 * merges.length : 0) + FLAKE * move.placed.filter(k => state.flakes?.includes(k)).length;
  state.score += gained;
  state.kings = (state.kings || 0) + move.king;
  state.merges = (state.merges || 0) + merges.length;
  state.flakes = state.flakes?.filter(k => !move.placed.includes(k));
  snow(state);

  tray[i] = null;
  if (tray.every(p => !p)) state.tray = state.daily ? state.queue.splice(0, 3) : deal(board);
  return { ...move, allClear, gained };
}

function isOver({ board, tray }) {
  for (const piece of tray) {
    if (!piece) continue;
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (fits(board, piece, r, c)) return false;
  }
  return true;
}

// Yılbaşı görünümü: 3 Ocak 2027 gecesi (telefonun saatiyle) kendiliğinden kalkar. Tarih kacis/index.html ve main.gd new_year ile aynı.
const yilbasi = (now = new Date()) => now < new Date(2027, 0, 4);

if (typeof module !== "undefined")
  module.exports = { N, newGame, place, previewMove, spots, isOver, fullLines, kingSpot, dailyGame, DAILY_PIECES, yilbasi };
