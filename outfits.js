// Dolap: her raf kendi yerine takılır (aynı raftan tek kıyafet). Kimlikler Kaçış oyunundaki "t_" kıyafetleriyle aynı.
// Çizimler tavşanla aynı 40x40 karede: göz (14,25) ve (26,25), başın tepesi y=14.5, kulak uçları y=-1.
const FIRST_PRICE = 200; // rafın ilki; sonraki her kıyafet iki katı
const star = (x, y, r, fill) => `<path d="M${Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5 - Math.PI / 2, d = i % 2 ? r * .45 : r; return (x + d * Math.cos(a)).toFixed(1) + " " + (y + d * Math.sin(a)).toFixed(1); }).join("L")}Z" fill="${fill}"/>`;
const heart = (x, y, fill) => `<path transform="translate(${x} ${y})" d="M0 4.5C-6 .5-4.5-4 -2.2-4Q-.5-4 0-2.2Q.5-4 2.2-4C4.5-4 6 .5 0 4.5Z" fill="${fill}"/>`;
const dot = (x, y, r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const flower = (x, y, r, petal, heart) => [0, 1, 2, 3, 4].map(i => dot((x + r * Math.cos(i * 1.257)).toFixed(1), (y + r * Math.sin(i * 1.257)).toFixed(1), r * .72, petal)).join("") + dot(x, y, r * .6, heart);
const cape = (a, b) => `<path d="M8 25Q-1 36 1 42Q20 46 39 42Q41 36 32 25z" fill="${a}"/><path d="M1 42Q20 46 39 42L38.5 40Q20 44 1.5 40z" fill="${b}"/>`;
const pair = wing => wing + `<g transform="matrix(-1 0 0 1 40 0)">${wing}</g>`;
const shades = (lens, frame = "#1f1b2b") => `<path d="M6.5 24.5h27" stroke="${frame}" stroke-width="1.4"/>${lens}`;
const beads = (fill, r) => [[8, 33], [11, 35.7], [14.5, 37.6], [18.2, 38.5], [21.8, 38.5], [25.5, 37.6], [29, 35.7], [32, 33]].map(([x, y]) => dot(x, y, r, fill)).join("");
const cord = color => `<path d="M8 33Q20 42 32 33" fill="none" stroke="${color}" stroke-width="1.3"/>`;

const shelves = [
  ["bas", "Şapka", "3 -6 34 26", {
    sapka: ["Hasır şapka", '<path d="M12 15Q12 5 20 5T28 15z" fill="#f0c766"/><ellipse cx="20" cy="15.5" rx="15" ry="3.4" fill="#e3b24a"/><path d="M12 13.5Q20 16 28 13.5V11Q20 13.5 12 11z" fill="#d8433b"/>' + dot(26, 12.5, 2.3, "#fff") + dot(26, 12.5, .9, "#f7c637")],
    bere: ["Kırmızı bere", '<path d="M9 16Q9 4 20 4T31 16z" fill="#d8433b"/><rect x="8" y="13" width="24" height="4.5" rx="2.2" fill="#fff4dc"/>' + dot(20, 3.5, 3, "#fff4dc")],
    kasket: ["Mavi kasket", '<path d="M10 16Q10 5 20 5T30 16z" fill="#3b8fd6"/><path d="M19 14.5Q32 12 37 17Q30 19 19 17z" fill="#2768a3"/>' + dot(20, 5, 1.3, "#2768a3")],
    parti: ["Parti şapkası", '<path d="M12.5 15L20-4l7.5 19Q20 18 12.5 15z" fill="#a487f0"/><path d="M15.5 7.5l8 3.3M13.5 12.5l12 3" stroke="#f7c637" stroke-width="1.8"/>' + dot(20, -4, 2.4, "#f2628f")],
    asci: ["Aşçı şapkası", '<g fill="#fff" stroke="#d9d2c4" stroke-width=".6"><circle cx="13" cy="6" r="5.5"/><circle cx="27" cy="6" r="5.5"/><circle cx="20" cy="3" r="6.5"/><rect x="11" y="8" width="18" height="8.5" rx="1.5"/></g>'],
    kovboy: ["Kovboy şapkası", '<path d="M11 14Q11 3 16 4.5Q20 7 24 4.5Q29 3 29 14z" fill="#8a5a36"/><path d="M2 11Q8 16 20 15.5T38 11Q36 19 20 19T2 11z" fill="#734826"/><path d="M11.2 11.5Q20 15 28.8 11.5v2.3Q20 17 11.2 13.8z" fill="#f7c637"/>'],
    buyucu: ["Büyücü şapkası", '<path d="M11 15L23-6l1 5 5 16z" fill="#4b3f9e"/><ellipse cx="20" cy="15.5" rx="15.5" ry="3.3" fill="#3a3080"/>' + star(20, 9, 3.2, "#f7c637") + star(24, 2, 1.7, "#f7c637")],
    korsan: ["Korsan şapkası", '<path d="M3 15Q6 3 20 3T37 15Q29 12 20 13T3 15z" fill="#26222e"/><path d="M3 15Q20 9 37 15" fill="none" stroke="#f7c637" stroke-width="1.3"/>' + dot(20, 7.3, 2.6, "#fff") + '<path d="M18.7 9h2.6v1.8h-2.6z" fill="#fff"/>' + dot(19, 7.2, .7, "#26222e") + dot(21, 7.2, .7, "#26222e")],
    silindir: ["Silindir şapka", '<path d="M11.5 15L10.5-3h19l-1 18z" fill="#2a2533"/><ellipse cx="20" cy="15.5" rx="13.5" ry="2.8" fill="#1c1823"/><path d="M11.4 9.5h17.2l-.2 3.5H11.6z" fill="#d8433b"/>'],
    tac: ["Altın taç", '<path d="M10 17L8 5l7 5 5-8 5 8 7-5-2 12q-10-3-20 0z" fill="#ffd23e" stroke="#d98a12" stroke-width="1.2" stroke-linejoin="round"/>' + dot(20, 11.5, 1.8, "#f2628f")]
  }],
  ["yuz", "Gözlük", "4 15 32 20", {
    gozluk: ["Güneş gözlüğü", shades('<g fill="#1f1b2b" stroke="#fffb" stroke-width=".6"><rect x="9" y="22" width="9.5" height="6.5" rx="3"/><rect x="21.5" y="22" width="9.5" height="6.5" rx="3"/></g><path d="M11 24l2-1M23.5 24l2-1" stroke="#fff9" stroke-linecap="round"/>')],
    yuvarlak: ["Yuvarlak gözlük", '<g fill="#cfeaf766" stroke="#c98a1e" stroke-width="1.3"><circle cx="14" cy="25" r="4.3"/><circle cx="26" cy="25" r="4.3"/><path d="M18.3 25q1.7-1.5 3.4 0M6 24l3.7 1M34 24l-3.7 1" fill="none"/></g>'],
    kalp: ["Kalp gözlük", shades(heart(14, 25, "#f2436f") + heart(26, 25, "#f2436f"), "#b3204a")],
    yildiz: ["Yıldız gözlük", shades(star(14, 25, 5.2, "#f7c637") + star(26, 25, 5.2, "#f7c637"), "#c98a1e")],
    maske: ["Kahraman maskesi", '<path fill-rule="evenodd" d="M5.5 22Q12 18 20 21Q28 18 34.5 22Q34 30 27 30Q22 30 20 27Q18 30 13 30Q6 30 5.5 22zM14 22.7a2.6 2.6 0 100 5.2 2.6 2.6 0 000-5.2zM26 22.7a2.6 2.6 0 100 5.2 2.6 2.6 0 000-5.2z" fill="#3a5fd0"/>'],
    biyik: ["Bıyıklı gözlük", '<g fill="none" stroke="#1f1b2b" stroke-width="1.2"><circle cx="14" cy="25" r="4"/><circle cx="26" cy="25" r="4"/><path d="M18 25h4"/></g><path d="M20 30.5Q15 28.5 11 32.5Q16 35 20 32.3Q24 35 29 32.5Q25 28.5 20 30.5z" fill="#5a3a22"/>'],
    monokl: ["Tek gözlük", '<circle cx="26" cy="25" r="4.6" fill="#cfeaf755" stroke="#d9a520" stroke-width="1.4"/><path d="M30 27.5Q33 32 30.5 36" fill="none" stroke="#d9a520" stroke-width=".9"/>'],
    dalgic: ["Deniz gözlüğü", '<path d="M5.5 24h29" stroke="#1d8f7c" stroke-width="2.6"/><rect x="8" y="20.5" width="24" height="9" rx="4.5" fill="#8fe3f0b0" stroke="#23b39b" stroke-width="1.8"/><path d="M11 23.5l3-1.5" stroke="#fff" stroke-width="1.2" stroke-linecap="round"/>'],
    uzay: ["Uzay vizörü", '<path d="M5.5 22Q20 17.5 34.5 22L33.5 28.5Q20 32 6.5 28.5z" fill="#7a4fe0d0" stroke="#d6dbe8" stroke-width="1.3"/><path d="M9 24Q18 21 27 22" fill="none" stroke="#7df3ff" stroke-width="1.3" stroke-linecap="round"/>'],
    elmas: ["Elmas gözlük", shades('<g fill="#a9ecff" stroke="#3fa9d6" stroke-width=".9" stroke-linejoin="round"><path d="M9 23l2.5-2.5h5L19 23l-5 6.5zM21 23l2.5-2.5h5L31 23l-5 6.5z"/><path d="M9 23h10M21 23h10" fill="none"/></g>', "#3fa9d6")]
  }],
  ["boyun", "Boyun", "5 28 30 18", {
    fular: ["Mavi fular", '<path d="M26 38l5 7-7-1z" fill="#2f78b8"/><path d="M8 34Q20 41 32 34L31 38Q20 44 9 38z" fill="#3b8fd6"/>'],
    papyon: ["Papyon", '<path d="M20 38l-8-4v8zM20 38l8-4v8z" fill="#8a4fd0"/>' + dot(20, 38, 2, "#6a35ab")],
    atki: ["Çizgili atkı", '<path d="M8 33.5Q20 41 32 33.5L31.5 38.5Q20 45 8.5 38.5z" fill="#d8433b"/><path d="M12 36l-.5 4.5M17 37.8v4.5M23 37.8v4.5M28 36l.5 4.5" stroke="#fff4dc" stroke-width="2"/><path d="M25 39l3.5 7h-6z" fill="#b8322b"/>'],
    kravat: ["Kravat", '<path d="M18 35.5h4l-1 2.5 2.5 6L20 47l-3.5-3L19 38z" fill="#2c8f5f"/><path d="M17.8 41l4.2 2" stroke="#fff4dc" stroke-width="1.1"/>'],
    can: ["Çıngırak", '<path d="M8 33Q20 42 32 33" fill="none" stroke="#d8433b" stroke-width="2.6"/><circle cx="20" cy="40.5" r="3.6" fill="#ffd23e" stroke="#c98a1e" stroke-width=".8"/><path d="M17 41h6M20 41v2.8" stroke="#7a4d0c" stroke-width=".9"/>'],
    cicekkolye: ["Çiçek kolye", [[9, 34, "#f2628f"], [14, 37, "#f7c637"], [20, 38.5, "#ff8b3d"], [26, 37, "#a487f0"], [31, 34, "#f2628f"]].map(([x, y, c]) => flower(x, y, 1.9, c, "#fff")).join("")],
    inci: ["İnci kolye", beads("#cfc8bd", 2) + beads("#fffdf6", 1.6)],
    madalya: ["Madalya", '<path d="M13 35.5l7 6 7-6" fill="none" stroke="#3a5fd0" stroke-width="2.6"/><circle cx="20" cy="42" r="3.9" fill="#ffd23e" stroke="#c98a1e"/>' + star(20, 42, 2.4, "#fff")],
    havuckolye: ["Havuç kolye", cord("#7a4d0c") + '<path d="M17.3 38.5Q20 36.8 22.7 38.5Q22.5 43 20 47Q17.5 43 17.3 38.5z" fill="#ff8b3d"/><path d="M20 38l-2-3M20 38v-3.5M20 38l2-3" stroke="#5fb43a" stroke-width="1.3" stroke-linecap="round"/>'],
    altin: ["Altın zincir", beads("#c98a1e", 2.3) + beads("#ffd23e", 1.5) + '<path d="M16.5 40h7l-3.5 5z" fill="#ff5a6e" stroke="#c98a1e" stroke-width=".9"/>']
  }],
  ["sirt", "Sırt", "-12 12 64 36", {
    pelerin: ["Kırmızı pelerin", cape("#d8433b", "#ffd23e")],
    yesilpelerin: ["Orman pelerini", cape("#3f8f2b", "#a6d86f")],
    canta: ["Okul çantası", '<rect x="1" y="20" width="38" height="22" rx="8" fill="#e08a2e"/><rect x="1" y="33" width="38" height="4" fill="#a85f14"/>'],
    ari: ["Arı kanatları", pair('<g fill="#d9f3ffd0" stroke="#7fb9d6" stroke-width=".8"><ellipse cx="0" cy="22" rx="9" ry="5" transform="rotate(25 0 22)"/><ellipse cx="2" cy="32" rx="7" ry="4" transform="rotate(-20 2 32)"/></g>')],
    kelebek: ["Kelebek kanatları", pair('<path d="M8 28Q-8 10-10 20T6 31z" fill="#ff8b3d"/><path d="M8 30Q-9 31-6 40T9 34z" fill="#f7c637"/>' + dot(-5, 20, 1.8, "#fff") + dot(-3, 36, 1.4, "#fff"))],
    yarasa: ["Yarasa kanatları", pair('<path d="M8 25L-10 15Q-7 21-11 26Q-6 25-6 31Q-1 28 0 34Q4 30 9 33z" fill="#4a3a6b"/>')],
    melek: ["Melek kanatları", pair('<path d="M9 25Q-4 12-11 16Q-10 21-6 23Q-10 24-9 28Q-5 30-2 29Q-5 32-2 34Q4 35 9 32z" fill="#fff" stroke="#c9d6e6" stroke-width=".9"/>')],
    ejder: ["Ejder kanatları", pair('<path d="M8 27L-6 13l-5 3 1 8-2 5 6-1 0 6 5-3 1 5 9-4z" fill="#2c9f6b"/><path d="M8 27L-6 13M7 29L-9 23M7 31L-6 33" stroke="#14603d" stroke-width="1"/>')],
    roket: ["Jet çantası", pair('<path d="M1 40q3 9 6 0z" fill="#ff8b3d"/><rect x="-1" y="21" width="10" height="20" rx="5" fill="#d6dbe8" stroke="#8a93a8"/><path d="M-1 27Q-1 19 4 16Q9 19 9 27z" fill="#d8433b"/>')],
    gokkusagi: ["Gökkuşağı pelerini", ["#e5483f", "#ff8b3d", "#f7c637", "#5fb43a", "#3b8fd6", "#8a4fd0"].map((c, i) => `<path d="M${8 + i * 1.2} ${25 + i}Q${-3 + i * 2.6} 36 ${-1 + i * 3} 44Q20 ${48 - i} ${41 - i * 3} 44Q${43 - i * 2.6} 36 ${32 - i * 1.2} ${25 + i}z" fill="${c}"/>`).join("")]
  }],
  ["kulak", "Kulak", "18 -5 20 16", {
    kurdele: ["Pembe kurdele", '<path d="M28 4l-6-3.5v7zM28 4l6-3.5v7z" fill="#f2628f"/>' + dot(28, 4, 1.7, "#c73c69")],
    papatya: ["Papatya", flower(28, 4, 2.7, "#fff", "#f7c637")],
    gul: ["Gül", '<path d="M31 7q4 0 4 3q-4 0-4-3z" fill="#3f8f2b"/>' + dot(28, 4, 4, "#d8433b") + '<path d="M28 4q0-2 2-1.5t1 3-4 1-2-4 4-2.5" fill="none" stroke="#8f1f24" stroke-width=".9"/>'],
    yildiztoka: ["Yıldız toka", star(28, 4, 5, "#f7c637")],
    kiraz: ["Kiraz toka", '<path d="M25 7Q27 0 31-2Q31 3 31 7" fill="none" stroke="#3f8f2b" stroke-width="1.1"/><path d="M31-2q4-1 5 2q-4 1-5-2z" fill="#5fb43a"/>' + dot(25, 7.5, 2.7, "#d8274a") + dot(31, 7.8, 2.7, "#d8274a")],
    tuy: ["Mavi tüy", '<path d="M26 8Q24 0 33-5Q36 2 28 8z" fill="#45b3e6"/><path d="M25.5 10L32-2" stroke="#1f6f98" stroke-width=".9"/>'],
    kartoka: ["Kar tanesi toka", '<g stroke="#6fc7ee" stroke-width="1.5" stroke-linecap="round"><path d="M28-1v10M23.7 1.5l8.6 5M23.7 6.5l8.6-5"/></g>' + dot(28, 4, 1.5, "#fff")],
    kelebektoka: ["Kelebek toka", '<g fill="#a487f0"><ellipse cx="24.8" cy="2" rx="3.6" ry="3"/><ellipse cx="31.2" cy="2" rx="3.6" ry="3"/><ellipse cx="25.5" cy="6.5" rx="2.5" ry="2.2"/><ellipse cx="30.5" cy="6.5" rx="2.5" ry="2.2"/></g><path d="M28 0v8.5" stroke="#3a2230" stroke-width="1.2" stroke-linecap="round"/>'],
    aytoka: ["Ay toka", '<path d="M30-1.5A6 6 0 1032.5 7.5A5 5 0 0130-1.5z" fill="#ffe27a" stroke="#d9a520" stroke-width=".7"/>' + star(32.5, 2.3, 1.8, "#fff")],
    elmastoka: ["Elmas toka", '<path d="M22 2l3-3.5h6L34 2l-6 8z" fill="#a9ecff" stroke="#3fa9d6" stroke-linejoin="round"/><path d="M22 2h12M26 2l2 8 2-8" fill="none" stroke="#3fa9d6" stroke-width=".7"/>']
  }]
];
// kimlik -> { name, slot, price, svg }
const outfits = Object.fromEntries(shelves.flatMap(([slot, , , items]) =>
  Object.entries(items).map(([id, [name, svg]], i) => [id, { name, slot, svg, price: FIRST_PRICE * 2 ** i }])));
// Yoksa alıp giyer, varsa giyer ya da çıkarır. Para yetmezse false.
function wear(me, id, pay) {
  const { price, slot } = outfits[id];
  if (!me.own.includes(id)) {
    if (!pay(price)) return false;
    me.own.push(id);
  } else if (me.on[slot] === id) {
    delete me.on[slot];
    return true;
  }
  me.on[slot] = id;
  return true;
}
if (typeof module !== "undefined") module.exports = { outfits, shelves, wear };
