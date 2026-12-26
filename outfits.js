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
// Takımlar: her raftan bir parça, parçaların hepsi aynı fiyat. Beşi birden giyilince tavşan parlar ve sıra başına +1 havuç gelir.
const lens = shape => `<g>${shape(14)}${shape(26)}</g>`;
const sets = [
  ["Deniz", "🌊", 300, [
    ["kabuktaci", "Deniz kabuğu tacı", '<path d="M20 17L8 9Q8 3 13 3Q15-3 20-3T27 3Q32 3 32 9z" fill="#ffb59e" stroke="#e5806a" stroke-linejoin="round"/><path d="M20 16L13 4M20 16V-2M20 16L27 4" stroke="#e5806a" stroke-width="1.1"/>' + dot(20, 15, 2, "#fff")],
    ["snorkel", "Şnorkel", '<path d="M33 25h4V4" fill="none" stroke="#ff8b3d" stroke-width="2.6" stroke-linecap="round"/><rect x="6.5" y="20" width="27" height="10" rx="5" fill="#bff0ff90" stroke="#2768a3" stroke-width="2"/><path d="M10 23.5l3-1.5" stroke="#fff" stroke-width="1.3" stroke-linecap="round"/>'],
    ["balikkolye", "Balık kolye", cord("#2768a3") + '<path d="M24 41l5-3.5v7z" fill="#e2661b"/><ellipse cx="20" cy="41" rx="5.5" ry="3.5" fill="#ff8b3d"/><path d="M20 37.8v6.4" stroke="#fff" stroke-width="1.3"/>' + dot(16.8, 40.2, .8, "#3a2230")],
    ["yuzgec", "Köpekbalığı yüzgeci", '<path d="M8 26Q14-10 40-6Q31 6 34 26z" fill="#6d8fa8"/><path d="M8 28L-5 38 9 37zM32 28L45 38 31 37z" fill="#55758d"/>'],
    ["denizyildizi", "Denizyıldızı", star(28, 4, 6, "#ff7a59") + dot(28, 2, .7, "#ffd9c9") + dot(26, 5, .7, "#ffd9c9") + dot(30, 5, .7, "#ffd9c9")]]],
  ["Şeker", "🍭", 400, [
    ["dondurma", "Dondurma şapka", '<path d="M13 8L21-9 28 8z" fill="#e8b469"/><path d="M16 2l9 5M19-5l7 9" stroke="#c98a3e" stroke-width=".9"/><path d="M8 15Q8 5 20 5T32 15Q30 19 27 16Q24 20 21 16.5Q17 20 14 16Q10 19 8 15z" fill="#ff9ec4"/>' + dot(14, 11, .9, "#fff") + dot(21, 9, .9, "#ffe27a") + dot(26, 12, .9, "#8fe3f0")],
    ["donut", "Donut gözlük", '<path d="M17.5 25h5" stroke="#c98a3e" stroke-width="1.5"/>' + lens(x => `<circle cx="${x}" cy="25" r="4.6" fill="none" stroke="#e8b469" stroke-width="3.6"/><circle cx="${x}" cy="25" r="4.6" fill="none" stroke="#ff7fb2" stroke-width="2.4"/>${dot(x - 3, 22, .6, "#fff")}${dot(x + 3.5, 23, .6, "#ffe27a")}${dot(x + 1, 29.4, .6, "#8fe3f0")}`)],
    ["sekerpapyon", "Şeker papyon", '<path d="M15 38l-7-4.5v9zM25 38l7-4.5v9z" fill="#8fe3f0" stroke="#4fb9cc" stroke-width=".7"/><ellipse cx="20" cy="38" rx="6" ry="4.4" fill="#ff7fb2"/><path d="M17.5 34.2q3 3.8 0 7.6M21.5 33.8q3 4 0 8.3" fill="none" stroke="#fff" stroke-width="1.5"/>'],
    ["lolipop", "Dev lolipoplar", pair('<path d="M6 34L-4 14" stroke="#fff4dc" stroke-width="2.4"/><circle cx="-5" cy="11" r="8" fill="#ff5a8a"/><path d="M-5 11q3-3 4 1t-5 4-6-5 6-7 8 5" fill="none" stroke="#fff" stroke-width="1.8"/>')],
    ["sekertoka", "Naneli şeker", '<circle cx="28" cy="4" r="5" fill="#fff"/>' + [0, 1, 2, 3].map(i => `<path transform="rotate(${i * 90} 28 4)" d="M28 4Q30-.5 28-1A5 5 0 0131.5 .5Q31 3 28 4z" fill="#e5483f"/>`).join("")]]],
  ["Kış", "⛄", 500, [
    ["kardanadam", "Kardan adam", '<circle cx="20" cy="10" r="7.5" fill="#fff" stroke="#c9dbe8" stroke-width=".8"/><circle cx="20" cy="0" r="5.2" fill="#fff" stroke="#c9dbe8" stroke-width=".8"/><path d="M14-3.5h12M16.5-4v-6h7v6z" fill="#2a2533" stroke="#2a2533" stroke-width="1.6"/><path d="M20 .5l5 1-5 .9z" fill="#ff8b3d"/>' + dot(18, -1, .7, "#2a2533") + dot(22, -1, .7, "#2a2533") + dot(20, 8.5, .8, "#2a2533") + dot(20, 12, .8, "#2a2533")],
    ["kayak", "Kayak gözlüğü", '<path d="M5.5 24.5h29" stroke="#e5483f" stroke-width="4"/><rect x="7.5" y="19.5" width="25" height="10.5" rx="5" fill="#ffb03b" stroke="#fff" stroke-width="1.7"/><path d="M11 27.5L18 21.5M15 28.5L21.5 22.5" stroke="#fff8" stroke-width="1.7"/>'],
    ["yunatki", "Yün atkı", '<path d="M7.5 33Q20 41.5 32.5 33L32 39Q20 46 8 39z" fill="#2c8f5f"/><path d="M10 40l-1 7h7l.5-5z" fill="#237a50"/><path d="M10 35.5l2 3 2-1.5 2 3 2-2 2 2.5 2-2.5 2 2 2-3 2 1.5 2-3" fill="none" stroke="#fff" stroke-width="1.1"/>'],
    ["hediye", "Hediye paketi", '<rect x="0" y="20" width="40" height="23" rx="3" fill="#e5483f"/><path d="M4 20v23M36 20v23" stroke="#ffd23e" stroke-width="3.5"/><path d="M0 30h40" stroke="#ffd23e" stroke-width="3"/>'],
    ["cobanpuskulu", "Çobanpüskülü", '<path d="M27 4q-2-5-8-4 1 3-1 5 4 3 9-1zM29 4q2-5 8-4-1 3 1 5-4 3-9-1z" fill="#2c8f5f"/>' + dot(26.5, 5.5, 2, "#e5483f") + dot(30, 5.5, 2, "#e5483f") + dot(28.2, 2.7, 2, "#e5483f")]]],
  ["Müzik", "🎧", 600, [
    ["kulaklik", "Kulaklık", '<path d="M5.5 25Q3 5 20 4.5T34.5 25" fill="none" stroke="#2a2533" stroke-width="3"/><path d="M8 13Q12 6.5 20 6.5" fill="none" stroke="#7df3ff" stroke-width="1"/><rect x="1.5" y="20" width="7" height="11" rx="3.5" fill="#f2436f"/><rect x="31.5" y="20" width="7" height="11" rx="3.5" fill="#f2436f"/>'],
    ["piksel", "Piksel gözlük", '<path d="M5 21h30v3h-1.5v3H32v3h-7.5v-3H23v-3h-6v3h-1.5v3H8v-3H6.5v-3H5z" fill="#17141f"/><path d="M9 24h1.5v1.5H12V27h-1.5v-1.5H9zM24.5 24H26v1.5h1.5V27H26v-1.5h-1.5z" fill="#fff"/>'],
    ["kaset", "Kaset kolye", cord("#2a2533") + '<rect x="13" y="38" width="14" height="9" rx="1.5" fill="#a487f0"/><rect x="15" y="39.5" width="10" height="4.5" rx="1" fill="#fff4dc"/>' + dot(17.5, 41.7, 1.3, "#2a2533") + dot(22.5, 41.7, 1.3, "#2a2533")],
    ["gitar", "Elektro gitar", '<path d="M4 38L41 2" stroke="#6b3f22" stroke-width="3.6"/><path d="M38 0l6-3 2 3-4 5z" fill="#2a2533"/><path d="M8 26Q0 22-4 30Q-13 32-9 41Q-4 49 4 43Q12 44 12 34Q16 28 8 26z" fill="#e5483f"/><path d="M-3 40L41 2" stroke="#fff9" stroke-width=".8"/>' + dot(0, 36, 2.5, "#fff4dc")],
    ["nota", "Nota toka", '<path d="M25 7V-2.5L33-4v9.5" fill="none" stroke="#7a4fe0" stroke-width="1.8"/><ellipse cx="23" cy="7.5" rx="2.9" ry="2.3" fill="#7a4fe0"/><ellipse cx="31" cy="6" rx="2.9" ry="2.3" fill="#7a4fe0"/>']]],
  ["Şövalye", "🛡️", 750, [
    ["migfer", "Şövalye miğferi", '<path d="M21 3Q22-9 34-6Q29-3 31 1Q26 0 23 5z" fill="#e5483f"/><path d="M6.5 21Q5 3 20 3T33.5 21Q27 16 20 16T6.5 21z" fill="#b9c3d3" stroke="#7d889c"/><path d="M20 3v13" stroke="#7d889c" stroke-width="1.5"/>' + dot(10, 15, .9, "#7d889c") + dot(30, 15, .9, "#7d889c")],
    ["demirmaske", "Demir maske", '<path fill-rule="evenodd" d="M5.5 20Q20 16 34.5 20L33 30Q26 33 20 31.5Q14 33 7 30zM10 23.5h8v3.5h-8zM22 23.5h8v3.5h-8z" fill="#b9c3d3" stroke="#7d889c" stroke-width=".8"/>' + dot(8.3, 21.5, .7, "#7d889c") + dot(31.7, 21.5, .7, "#7d889c") + dot(20, 21, .7, "#7d889c")],
    ["zirhyaka", "Zırh yakalık", '<path d="M7 33Q20 41 33 33L35 40Q20 49 5 40z" fill="#b9c3d3" stroke="#7d889c"/><path d="M6.5 37Q20 45 33.5 37" fill="none" stroke="#ffd23e" stroke-width="1.5"/>' + dot(20, 43.5, 1.6, "#e5483f")],
    ["kalkan", "Kraliyet kalkanı", '<path d="M-4 16Q20 9 44 16Q45 36 20 48Q-5 36-4 16z" fill="#3a5fd0" stroke="#ffd23e" stroke-width="2.5"/><path d="M-3 27h46" stroke="#ffd23e" stroke-width="4"/>'],
    ["kilic", "Minik kılıç", '<path d="M25 9L33-5l2 1-7.5 14z" fill="#e8edf5" stroke="#8a93a8" stroke-width=".6"/><path d="M22.5 6.5l7 4" stroke="#ffd23e" stroke-width="1.9" stroke-linecap="round"/><path d="M25.5 9.5l-2 3.5" stroke="#734826" stroke-width="2" stroke-linecap="round"/>']]],
  ["Dedektif", "🔎", 900, [
    ["dedektif", "Dedektif kasketi", '<path d="M9 15Q9 3 20 3T31 15z" fill="#b08a5a"/><path d="M14 4.5v10M20 3v12M26 4.5v10M9.5 10h21" stroke="#7f5f38" stroke-width="1"/><path d="M11 13Q4 14 2 19Q10 20 17 15zM29 13Q36 14 38 19Q30 20 23 15z" fill="#8f6d42"/><path d="M20 3l-4-3v5zM20 3l4-3v5z" fill="#7f5f38"/>'],
    ["buyutec", "Büyüteç", '<path d="M30 29.5l5.5 7" stroke="#734826" stroke-width="3" stroke-linecap="round"/><circle cx="26" cy="25" r="6.3" fill="#cfeaf770" stroke="#c98a1e" stroke-width="1.9"/><path d="M22.5 23q1.5-2.5 4-2.5" fill="none" stroke="#fff" stroke-width="1.2" stroke-linecap="round"/>'],
    ["trenc", "Trençkot yakası", '<path d="M7 32L20 38 11 46 4 40zM33 32L20 38l9 8 7-6z" fill="#d6b685" stroke="#a88753" stroke-width=".9"/><path d="M16 39h8l-1.5 7h-5z" fill="#8f2f35"/>'],
    ["evrakcantasi", "Evrak çantası", '<path d="M13 19v-6h14v6" fill="none" stroke="#5b3826" stroke-width="2.6"/><rect x="-5" y="18" width="50" height="26" rx="4" fill="#8a5a36"/><path d="M-5 30h50" stroke="#5b3826" stroke-width="1.6"/><rect x="0" y="27.5" width="5" height="5.5" rx="1" fill="#ffd23e"/><rect x="35" y="27.5" width="5" height="5.5" rx="1" fill="#ffd23e"/>'],
    ["kalem", "Kulak arkası kalem", '<path d="M23 9L32-4l3 2-9 13z" fill="#f7c637"/><path d="M32-4l1-1.5 3 2-1 1.5z" fill="#ff7fb2"/><path d="M23 9l3 2-3.8 2z" fill="#f0d3a4"/><path d="M22.7 11.5l1 .7-1.5 .8z" fill="#2a2533"/>']]],
  ["Orman", "🍄", 1100, [
    ["mantarsapka", "Mantar şapka", '<path d="M13 13h14v4H13z" fill="#fff4dc"/><path d="M3 13Q5-4 20-4T37 13Q20 18 3 13z" fill="#e5483f"/>' + dot(12, 6, 2.5, "#fff") + dot(21, 1, 2.8, "#fff") + dot(29, 7, 2.3, "#fff") + dot(20, 10, 1.8, "#fff")],
    ["yaprakgozluk", "Yaprak gözlük", '<path d="M17.5 25h5" stroke="#734826" stroke-width="1.4"/>' + lens(x => `<path d="M${x - 5.5} 27Q${x - 4} 19 ${x + 5.5} 21Q${x + 5} 31 ${x - 5.5} 27z" fill="#5fb43a" stroke="#2f7a24" stroke-width=".9"/><path d="M${x - 4.5} 26.5L${x + 4} 22.5" stroke="#2f7a24" stroke-width=".8"/>`)],
    ["ugurbocegi", "Uğur böceği broş", '<path d="M8 33Q20 42 32 33" fill="none" stroke="#3f8f2b" stroke-width="2"/><path d="M12 36l-2 3M28 36l2 3" stroke="#5fb43a" stroke-width="2.5" stroke-linecap="round"/><circle cx="20" cy="38.3" r="2.3" fill="#2a2533"/><circle cx="20" cy="42" r="4.2" fill="#e5483f"/><path d="M20 38v8" stroke="#2a2533"/>' + dot(18, 41, .8, "#2a2533") + dot(22, 41, .8, "#2a2533") + dot(18.5, 44, .8, "#2a2533") + dot(21.5, 44, .8, "#2a2533")],
    ["kaplumbaga", "Kaplumbağa kabuğu", '<ellipse cx="20" cy="30" rx="25" ry="17" fill="#3f8f2b" stroke="#2b6a1c" stroke-width="2"/><path d="M-2 24l7 6-5 8M42 24l-7 6 5 8M5 17l3 6M35 17l-3 6" fill="none" stroke="#a6d86f" stroke-width="2.2"/>'],
    ["filiz", "Filiz", '<path d="M28 9V2" stroke="#3f8f2b" stroke-width="1.7" stroke-linecap="round"/><path d="M28 3Q21 3 20-3Q28-4 28 3zM28 2Q35 2 36-4Q28-5 28 2z" fill="#6cc24a" stroke="#3f8f2b" stroke-width=".6"/>']]],
  ["Cadılar", "🎃", 1300, [
    ["balkabagi", "Bal kabağı kafa", '<path d="M19-3q0-4 4-5l1 2q-2 1-2 4z" fill="#3f8f2b"/><ellipse cx="12" cy="7" rx="7" ry="9" fill="#e8741c"/><ellipse cx="28" cy="7" rx="7" ry="9" fill="#e8741c"/><ellipse cx="20" cy="7" rx="7.5" ry="10" fill="#ff8b3d"/><path d="M13 5l3-4 2 4zM22 5l2-4 3 4zM12 9q8 6 16 0l-2 4-2-1.5-2 2.5-2-2-2 2-2-2.5-2 1.5z" fill="#5b2606"/>'],
    ["orumcekgozluk", "Örümcek ağı gözlük", '<path d="M18.5 25h3M6 24l3.5 1M34 24l-3.5 1" stroke="#4b3f9e" stroke-width="1.4"/>' + lens(x => `<circle cx="${x}" cy="25" r="4.8" fill="#b49cf0a0" stroke="#4b3f9e" stroke-width="1.3"/><path d="M${x - 4.8} 25h9.6M${x} 20.2v9.6M${x - 3.4} 21.6l6.8 6.8M${x + 3.4} 21.6l-6.8 6.8" stroke="#fff" stroke-width=".6"/>`)],
    ["yarasapapyon", "Yarasa papyon", '<path d="M20 36l-2-2-1 3Q12 32 6 34Q8 37 7 41Q11 39 13 42Q17 40 20 43Q23 40 27 42Q29 39 33 41Q32 37 34 34Q28 32 23 37l-1-3z" fill="#2a2533"/>' + dot(18.8, 38, .7, "#ffd23e") + dot(21.2, 38, .7, "#ffd23e")],
    ["hayalet", "Hayalet arkadaşlar", pair('<path d="M9 41l-3-2-3 2.5-3-2.5-3 2.5-3-2.5-4 2Q-11 14-1 14T9 41z" fill="#fff" stroke="#cfd3ea" stroke-width=".9"/>' + dot(-4, 23, 1.4, "#2a2533") + dot(1, 23, 1.4, "#2a2533") + '<ellipse cx="-1.5" cy="28" rx="1.5" ry="2" fill="#2a2533"/>')],
    ["orumcek", "Minik örümcek", '<path d="M28 4L20-1M28 4L19 4M28 5L21 9M28 4l8-5M28 4h9M28 5l7 4" stroke="#2a2533" stroke-width="1.1" stroke-linecap="round"/><circle cx="28" cy="4" r="3.7" fill="#4b3f9e"/>' + dot(26.7, 3.5, 1, "#fff") + dot(29.3, 3.5, 1, "#fff") + dot(26.9, 3.7, .5, "#000") + dot(29.1, 3.7, .5, "#000")]]],
  ["Uzay", "🚀", 1500, [
    ["anten", "Uzaylı anteni", '<path d="M8.5 18Q20 10 31.5 18" fill="none" stroke="#b9c3d3" stroke-width="3"/><path d="M14 13l-2.5-4 3-2-3.5-4 2-5M26 13l2.5-4-3-2 3.5-4-2-5" fill="none" stroke="#8a93a8" stroke-width="1.3"/>' + dot(13, -4, 3, "#7dff8a") + dot(27, -4, 3, "#7dff8a") + dot(12, -5, .9, "#fff") + dot(26, -5, .9, "#fff")],
    ["uzayligoz", "Uzaylı gözleri", lens(x => `<ellipse cx="${x}" cy="25" rx="6" ry="4" transform="rotate(${x < 20 ? 25 : -25} ${x} 25)" fill="#14251a" stroke="#7dff8a" stroke-width="1.2"/><ellipse cx="${x - 1.5}" cy="23.5" rx="1.6" ry="1" fill="#fff"/>`)],
    ["gezegen", "Gezegen kolye", cord("#4b3f9e") + '<circle cx="20" cy="41.5" r="4" fill="#ff9a5a"/><path d="M17 40q3 1.5 6 0M17 43q3 1.5 6 0" fill="none" stroke="#d9702c" stroke-width=".9"/><ellipse cx="20" cy="41.5" rx="7.5" ry="2" transform="rotate(-18 20 41.5)" fill="none" stroke="#ffe27a" stroke-width="1.4"/>'],
    ["uydu", "Uydu panelleri", pair('<path d="M8 30H-2" stroke="#b9c3d3" stroke-width="2.6"/><rect x="-14" y="19" width="15" height="21" rx="1.5" fill="#2d57c9" stroke="#d6dbe8" stroke-width="1.5"/><path d="M-6.5 19v21M-14 26h15M-14 33h15" stroke="#9fc0ff" stroke-width=".9"/>')],
    ["rokettoka", "Roket toka", '<g transform="rotate(35 28 4)"><path d="M26 10l2 5 2-5z" fill="#ff8b3d"/><path d="M24.5 10.5V3Q24.5-3 28-6Q31.5-3 31.5 3v7.5z" fill="#f4f6fb" stroke="#8a93a8" stroke-width=".7"/><path d="M24.5 6l-3 5h3zM31.5 6l3 5h-3zM25-1Q26-4 28-6Q30-4 31-1z" fill="#e5483f"/><circle cx="28" cy="3" r="1.7" fill="#45b3e6"/></g>']]],
  ["Masal", "🦄", 1800, [
    ["boynuz", "Tek boynuz", '<path d="M16.5 14L20-10l3.5 24z" fill="#ffd9f0" stroke="#e58fc0" stroke-width=".8"/><path d="M17.3 9l5.4-2M18 4l4.2-1.7M18.6-1l3-1.2" stroke="#e58fc0" stroke-width="1.2"/>' + flower(12, 15, 2.6, "#a487f0", "#ffe27a") + flower(20, 15.5, 2.6, "#ff7fb2", "#ffe27a") + flower(28, 15, 2.6, "#7fd3f0", "#ffe27a")],
    ["perimaske", "Peri maskesi", '<path fill-rule="evenodd" d="M4 17Q9 20 20 22Q31 20 36 17Q36 29 28 30Q22 30 20 27Q18 30 12 30Q4 29 4 17zM14 22.7a2.6 2.6 0 100 5.2 2.6 2.6 0 000-5.2zM26 22.7a2.6 2.6 0 100 5.2 2.6 2.6 0 000-5.2z" fill="#ff9ed2" stroke="#d95fa5" stroke-width=".8"/>' + star(20, 22.5, 2.2, "#ffe27a") + dot(7, 21, .8, "#fff") + dot(33, 21, .8, "#fff")],
    ["kristal", "Kristal kolye", cord("#c9b6f5") + '<path d="M20 36.5l4 3.5-4 8-4-8z" fill="#b58cff" stroke="#7a4fe0" stroke-width=".8" stroke-linejoin="round"/><path d="M16 40h8M20 36.5V48" stroke="#e6d9ff" stroke-width=".8"/>'],
    ["peri", "Peri kanatları", pair('<path d="M8 28Q2 6-10 10T4 30z" fill="#ffc4e6d8" stroke="#e58fc0" stroke-width=".9"/><path d="M8 30Q-8 30-8 40T10 34z" fill="#c4e6ffd8" stroke="#7fb9d6" stroke-width=".9"/>' + star(-5, 15, 1.8, "#fff") + star(-3, 37, 1.5, "#fff"))],
    ["degnek", "Sihirli değnek", '<path d="M24 12L30 1" stroke="#a487f0" stroke-width="1.8" stroke-linecap="round"/>' + star(31, -1, 4.6, "#ffe27a") + dot(24, 2, .8, "#ff9ed2") + dot(36, 5, .8, "#7fd3f0")]]],
  ["Çiftlik", "🚜", 800, [
    ["civciv", "Yuvadaki civciv", '<ellipse cx="20" cy="4" rx="8" ry="8.5" fill="#ffd84a"/><path d="M18-4q1-4 2-1 2-3 2 1z" fill="#ffd84a"/>' + dot(17, 2, 1.1, "#3a2230") + dot(23, 2, 1.1, "#3a2230") + '<path d="M18 4h4l-2 2.5z" fill="#f2852e"/><path d="M8 9Q20 13 32 9Q32 18 20 18T8 9z" fill="#c99a4a"/><path d="M9 12l6 3M14 11l5 5M31 12l-6 3M26 11l-5 5" stroke="#8a6228" stroke-width="1.1"/>'],
    ["aycicekgozluk", "Ayçiçeği gözlük", '<path d="M17.5 25h5" stroke="#3f8f2b" stroke-width="1.6"/>' + lens(x => Array.from({ length: 10 }, (_, i) => dot((x + 4.7 * Math.cos(i * .628)).toFixed(1), (25 + 4.7 * Math.sin(i * .628)).toFixed(1), 1.6, "#ffc928")).join("") + `<circle cx="${x}" cy="25" r="3.5" fill="#7a4a1c"/>` + dot(x - 1, 24, .9, "#fff9"))],
    ["ekosefular", "Ekose fular", '<path d="M7 32Q20 40 33 32L31 37Q20 42 9 37z" fill="#c4342c"/><path d="M11 36Q20 40 29 36L20 48z" fill="#e5483f"/><path d="M14 38l9 6M26 38l-9 6M20 38.5v8" stroke="#fff" stroke-width=".9" opacity=".8"/>'],
    ["samanbalyasi", "Saman balyası", '<rect x="-5" y="18" width="50" height="26" rx="7" fill="#e8c054"/><path d="M-3 24h10M-2 31h8M-3 38h11M34 24h9M35 31h9M33 38h10" stroke="#b98d28" stroke-width="1.5" stroke-linecap="round"/><path d="M4 18v26M36 18v26" stroke="#a85f14" stroke-width="2.6"/>'],
    ["misirtoka", "Mısır toka", '<g transform="rotate(25 28 4)"><ellipse cx="28" cy="2" rx="3.7" ry="7.5" fill="#ffd23e"/><path d="M26-3v10M28-5v13M30-3v10M25 0h6M25 3h6" stroke="#d99a1a" stroke-width=".6"/><path d="M28 11Q22 9 23 1Q27 4 28 11zM28 11Q34 9 33 1Q29 4 28 11z" fill="#5fb43a"/></g>']]],
  ["Spor", "⚽", 1100, [
    ["sacbandi", "Koşu bandı", '<path d="M7 20Q20 11.5 33 20V15Q20 6.5 7 15z" fill="#e5483f"/><path d="M7 18.3Q20 9.8 33 18.3" fill="none" stroke="#fff" stroke-width="1.5"/>' + star(20, 12.4, 2.6, "#ffd23e")],
    ["kosugozlugu", "Yarışçı gözlüğü", '<path d="M5.5 23Q12 19 20 22Q28 19 34.5 23Q33 30.5 26.5 30Q22 29.5 20 26Q18 29.5 13.5 30Q7 30.5 5.5 23z" fill="#22c1d6" stroke="#17141f" stroke-width="1.3"/><path d="M9 24.5Q13 22 17 23.5M24 23.5Q28 22 31 24" fill="none" stroke="#fff" stroke-width="1.1" stroke-linecap="round" opacity=".8"/>'],
    ["duduk", "Hakem düdüğü", cord("#17141f") + '<circle cx="19" cy="42" r="4.2" fill="#ff8b3d"/><path d="M19 37.8h10v4h-7z" fill="#ff8b3d"/>' + dot(19, 42, 1.7, "#7a3a0c")],
    ["futboltopu", "Dev futbol topu", '<circle cx="20" cy="28" r="24" fill="#fff" stroke="#2a2533" stroke-width="1.5"/><path d="M-3 22l8-3 5 7-5 8-9-2zM43 22l-8-3-5 7 5 8 9-2zM8 47l3-8h18l3 8Q20 55 8 47z" fill="#2a2533"/><path d="M5 19L10 8M35 19L30 8M5 34l6 6M35 34l-6 6" stroke="#2a2533" stroke-width="1.3"/>'],
    ["tenistopu", "Tenis topu toka", '<circle cx="28" cy="4" r="5.3" fill="#d3ee3c"/><path d="M24.5 0Q28 4 24.5 8M31.5 0Q28 4 31.5 8" fill="none" stroke="#fff" stroke-width="1.2"/>']]],
  ["Lezzet", "🍕", 1400, [
    ["tencere", "Tencere kafa", '<path d="M8 4h24v10Q32 18 28 18H12Q8 18 8 14z" fill="#8f9bb0"/><path d="M8 7h24" stroke="#c9d3e2" stroke-width="2"/><rect x="2" y="7" width="7" height="3" rx="1.5" fill="#2a2533"/><rect x="31" y="7" width="7" height="3" rx="1.5" fill="#2a2533"/><path d="M8 4Q20-4 32 4z" fill="#b9c3d3"/>' + dot(20, -1.5, 2, "#2a2533")],
    ["limongozluk", "Limon gözlük", '<path d="M18 25h4" stroke="#4a9c33" stroke-width="1.6"/>' + lens(x => `<circle cx="${x}" cy="25" r="5" fill="#fff6b8" stroke="#ffd23e" stroke-width="1.7"/><path d="M${x} 21v8M${x - 3.5} 23l7 4M${x + 3.5} 23l-7 4" stroke="#ffd23e" stroke-width=".9"/>`)],
    ["sosiskolye", "Sosis kolye", cord("#fff4dc") + [[10, 35.5, 32], [16, 39, 16], [24, 39, -16], [30, 35.5, -32]].map(([x, y, a]) => `<ellipse cx="${x}" cy="${y}" rx="3.8" ry="1.9" fill="#c8472f" transform="rotate(${a} ${x} ${y})"/><ellipse cx="${x}" cy="${y - .6}" rx="2.3" ry=".5" fill="#f08a6a" transform="rotate(${a} ${x} ${y})"/>`).join("")],
    ["pizza", "Dev pizza dilimi", '<path d="M-10 18Q20 6 50 18L20 50z" fill="#ffcf4a"/><path d="M-11 20Q20 7 51 20L49 14Q20 1-9 14z" fill="#d18a3c"/>' + dot(0, 24, 3.4, "#d8433b") + dot(40, 24, 3.4, "#d8433b") + dot(10, 40, 2.6, "#d8433b") + dot(31, 39, 2.6, "#d8433b") + dot(-1, 23, .9, "#f4918a") + dot(39, 23, .9, "#f4918a") + '<path d="M3 31l4 2M37 32l-4 2" stroke="#4a9c33" stroke-width="2" stroke-linecap="round"/>'],
    ["brokoli", "Brokoli toka", '<path d="M26.5 11V5h3v6z" fill="#a6d86f"/>' + dot(24.5, 3, 3.2, "#3f8f2b") + dot(31.5, 3, 3.2, "#3f8f2b") + dot(28, 0, 3.8, "#4fa838") + dot(28, 4, 2.6, "#4fa838") + dot(27, -1, .9, "#8fdb68")]]],
  ["Hazine", "🦜", 1700, [
    ["korsanbandana", "Kaptan bandanası", '<path d="M32 13l7-4-2 6 4 4-9-1z" fill="#b0242c"/><path d="M7 18Q7 4 20 4T33 18Q20 11 7 18z" fill="#d8323a"/>' + dot(13, 10, 1.4, "#fff") + dot(20, 7.5, 1.4, "#fff") + dot(27, 10, 1.4, "#fff") + dot(16, 13.3, 1.1, "#fff") + dot(24, 13.3, 1.1, "#fff")],
    ["gozbandi", "Göz bandı", '<path d="M6 20.5L34 26" stroke="#17141f" stroke-width="1.5"/><path d="M20.5 21.5Q26 18.5 31.5 22.5Q31 30.5 26 30.5T20.5 21.5z" fill="#17141f"/><path d="M23.5 23.5q2.5-1.5 5 0" fill="none" stroke="#5a5570" stroke-width="1"/>'],
    ["pusula", "Pusula kolye", cord("#8a5a36") + '<circle cx="20" cy="42" r="5" fill="#fff4dc" stroke="#d99a1a" stroke-width="1.7"/><path d="M20 38.3l1.4 3.7h-2.8z" fill="#e5483f"/><path d="M20 45.7l1.4-3.7h-2.8z" fill="#3b5f8f"/>'],
    ["hazinesandigi", "Hazine sandığı", '<path d="M-5 26Q-5 12 8 12H32Q45 12 45 26z" fill="#a9713f"/><rect x="-5" y="26" width="50" height="18" rx="2" fill="#8a5a36"/><path d="M-5 26h50M2 13v31M38 13v31" stroke="#ffd23e" stroke-width="2.6"/>' + dot(-1, 24.5, 2, "#ffe27a") + dot(41, 24.5, 2, "#ffe27a")],
    ["papagan", "Minik papağan", '<path d="M29 8l1 6 2.5-5z" fill="#3b8fd6"/><ellipse cx="29" cy="5" rx="4" ry="5.5" fill="#e5483f"/><path d="M30 2Q35 4 32.5 10Q29 8 30 2z" fill="#3b8fd6"/><circle cx="27.5" cy="-1" r="3.7" fill="#e5483f"/>' + dot(26.5, -1.5, 1.5, "#fff") + dot(26.3, -1.5, .7, "#17141f") + '<path d="M24.5-1Q21-1 22 2Q24 2.5 25 1z" fill="#ffd23e"/>']]],
  ["Dinozor", "🦖", 2000, [
    ["dinobaslik", "Dinozor başlığı", '<path d="M7 19Q5 3 20 3T33 19Q27 14.5 20 14.5T7 19z" fill="#5fb85a"/><path d="M13 5l1-6 4 4.5 2-6.5 2 6.5 4-4.5 1 6z" fill="#ff9a3d"/>' + dot(12, 11, 1.9, "#fff") + dot(28, 11, 1.9, "#fff") + dot(12.3, 11.3, .9, "#17141f") + dot(27.7, 11.3, .9, "#17141f") + '<path d="M10 17l1.5 2.5 1.7-3.4M30 17l-1.5 2.5-1.7-3.4M16 15l1.3 2.3 1.7-2.7M24 15l-1.3 2.3-1.7-2.7" fill="#fff"/>'],
    ["tasgozluk", "Taş devri gözlüğü", '<path d="M6 24h28" stroke="#6d5a45" stroke-width="1.5"/>' + lens(x => `<path fill-rule="evenodd" d="M${x - 5.5} 22l3-2.5 5 .5 3 3-1 5-4 2-5-1.5zM${x} 22.5a2.6 2.6 0 100 5.2 2.6 2.6 0 000-5.2z" fill="#a39a8c" stroke="#746b5e" stroke-width=".8"/>`)],
    ["diskolye", "Diş kolye", cord("#6d4a2e") + [[10, 34.5, 3.5], [15, 37.5, 4.5], [20, 38.5, 6.5], [25, 37.5, 4.5], [30, 34.5, 3.5]].map(([x, y, h]) => `<path d="M${x - 1.7} ${y}h3.4l-1.7 ${h}z" fill="#fffbe8" stroke="#c9b28a" stroke-width=".5"/>`).join("")],
    ["dikensirt", "Dikenli dino sırtı", '<path d="M4 24Q-4 34 0 43Q20 48 40 43Q44 34 36 24z" fill="#5fb85a"/>' + [[-3, 23, -50], [-7, 33, -75], [43, 23, 50], [47, 33, 75]].map(([x, y, a]) => `<path transform="translate(${x} ${y}) rotate(${a})" d="M-5 6L0-7 5 6z" fill="#ff9a3d"/>`).join("") + '<path d="M44 40Q54 42 56 32Q50 36 42 34z" fill="#5fb85a"/>'],
    ["dinoyumurta", "Çatlak yumurta", '<path d="M23 5Q23 11 28 11T33 5l-2 1.5-1.5-2-1.5 2-1.5-2-1.5 2z" fill="#fff4dc" stroke="#cdbf9c" stroke-width=".6"/><path d="M24.5 3.5Q25-3 28-3T31.5 3.5l-1.5 1-2-1.5-2 1.5z" fill="#5fb85a"/>' + dot(26.7, 0, .8, "#17141f") + dot(29.3, 0, .8, "#17141f") + dot(26, 8.5, .8, "#7fcf7a") + dot(30, 8.5, .8, "#7fcf7a")]]],
  ["Firavun", "🏺", 2500, [
    ["firavun", "Firavun başlığı", '<path d="M8 14Q8 3 20 3T32 14L37 33 31 34 29 18Q20 13.5 11 18L9 34 3 33z" fill="#2d57c9"/><path d="M12 6l-6 26M16 4l-6 14M28 6l6 26M24 4l6 14" stroke="#ffd23e" stroke-width="1.9"/><path d="M9.5 17Q20 11.5 30.5 17" fill="none" stroke="#ffd23e" stroke-width="2.6"/><path d="M20 12Q16.5 7 20 2Q23.5 7 20 12z" fill="#ffd23e" stroke="#c98a1e" stroke-width=".6"/>'],
    ["surme", "Firavun sürmesi", lens(x => `<path d="M${x - 5} 25Q${x} 20 ${x + 5} 25Q${x} 29.5 ${x - 5} 25z" fill="none" stroke="#17324f" stroke-width="1.3"/>`) + '<path d="M9 25L4.5 23.5M9.5 27l-3 3.5M31 25l4.5-1.5M30.5 27l3 3.5" stroke="#17324f" stroke-width="1.4" stroke-linecap="round"/><path d="M9 20.5Q14 17.5 18.5 20.5M21.5 20.5Q26 17.5 31 20.5" fill="none" stroke="#22c1d6" stroke-width="1.5" stroke-linecap="round"/>'],
    ["gerdanlik", "Altın gerdanlık", '<path d="M6 32Q20 41 34 32L37 40Q20 52 3 40z" fill="#ffd23e"/><path d="M5 35Q20 44.5 35 35M4 38.5Q20 48.5 36 38.5" fill="none" stroke="#2d57c9" stroke-width="1.7"/><path d="M5 36.8Q20 46.5 35 36.8" fill="none" stroke="#e5483f" stroke-width="1" stroke-dasharray="1.5 2"/>'],
    ["kanatligunes", "Kanatlı güneş", pair('<path d="M9 24Q-4 13-13 17L-10 21-12 24-8 26-9 30-4 30-3 34Q4 34 9 31z" fill="#ffd23e" stroke="#c98a1e" stroke-width=".9"/><path d="M8 26Q-2 18-9 19M8 29Q0 24-6 26" fill="none" stroke="#2d57c9" stroke-width="1.7"/>') + '<circle cx="20" cy="26" r="17" fill="#e5672e" stroke="#ffd23e" stroke-width="2"/>'],
    ["skarabe", "Skarabe tılsımı", '<path d="M24 1l-4-3M23.5 4.5H19M24 8l-3.5 3M32 1l4-3M32.5 4.5H37M32 8l3.5 3" stroke="#0f6b78" stroke-width="1.1" stroke-linecap="round"/><ellipse cx="28" cy="5" rx="4.7" ry="5.8" fill="#22a7b8"/><path d="M28 1v9.5M23.5 3Q28 5 32.5 3" fill="none" stroke="#0f6b78" stroke-width=".9"/><circle cx="28" cy="-2" r="2.3" fill="#ffd23e"/>']]],
  ["Robot", "🤖", 3000, [
    ["robotkask", "Robot kaskı", '<path d="M20 4V-4" stroke="#8a93a8" stroke-width="1.7"/>' + dot(20, -5, 2.3, "#ff5a5a") + '<path d="M7 19V9Q7 4 12 4H28Q33 4 33 9V19Q20 13 7 19z" fill="#b9c3d3" stroke="#7d889c"/><rect x="3" y="11" width="4.5" height="8" rx="1.5" fill="#7d889c"/><rect x="32.5" y="11" width="4.5" height="8" rx="1.5" fill="#7d889c"/><path d="M12 8.5h16" stroke="#22c1d6" stroke-width="2" stroke-linecap="round"/>'],
    ["ledekran", "LED ekran", '<rect x="6" y="19.5" width="28" height="11" rx="3" fill="#17141f" stroke="#7d889c" stroke-width="1.3"/><path d="M11 26.5q3-5 6 0M23 26.5q3-5 6 0" fill="none" stroke="#5dffb0" stroke-width="1.9" stroke-linecap="round"/>'],
    ["vidakolye", "Somun kolye", cord("#7d889c") + '<path fill-rule="evenodd" d="M16 37.5h8l4 4.5-4 4.5h-8l-4-4.5zM20 39.5a2.5 2.5 0 100 5 2.5 2.5 0 000-5z" fill="#ffb03b" stroke="#b5700f" stroke-width=".8"/>'],
    ["dislimotor", "Dişli motor", pair('<g transform="translate(-1 27)">' + Array.from({ length: 8 }, (_, i) => `<rect x="-2.5" y="-13.5" width="5" height="6" rx="1" fill="#7d889c" transform="rotate(${i * 45})"/>`).join("") + '<circle r="10" fill="#9aa6ba"/><circle r="5" fill="#ffb03b"/><circle r="2" fill="#17141f"/></g>') + '<rect x="8" y="20" width="24" height="22" rx="4" fill="#5f6b80"/>'],
    ["ampul", "Fikir ampulü", '<circle cx="28" cy="1.5" r="7.5" fill="#ffe27a" opacity=".45"/><circle cx="28" cy="1" r="4.7" fill="#ffe27a" stroke="#e0b52a" stroke-width=".7"/><path d="M26.5 2.5l1.5-2 1.5 2" fill="none" stroke="#c98a1e" stroke-width=".9"/><rect x="26" y="5.5" width="4" height="4" rx="1" fill="#8a93a8"/>']]],
  ["Samuray", "🏯", 3600, [
    ["samuray", "Samuray miğferi", '<path d="M12 4Q2 2 3-6Q9-1 15 2zM28 4Q38 2 37-6Q31-1 25 2z" fill="#ffd23e" stroke="#c98a1e" stroke-width=".7"/><path d="M7 17Q8 2 20 2T33 17z" fill="#8f1f2c"/><path d="M4 21Q6 13.5 20 13.5T36 21L33 23Q28 17.5 20 17.5T7 23z" fill="#2a2533"/><path d="M13 5l-2 9M20 2.5v11M27 5l2 9" stroke="#5f121c" stroke-width="1.1"/>' + dot(20, 9, 2.6, "#ffd23e")],
    ["ninjamaskesi", "Ninja maskesi", '<path fill-rule="evenodd" d="M5.5 20Q20 13 34.5 20V33Q28 38.5 20 38.5T5.5 33zM9 22.5Q20 19.5 31 22.5V28Q20 30 9 28z" fill="#2b3350"/><path d="M34 21l6-3-1 5 2 3-7-1z" fill="#2b3350"/>'],
    ["kirazkolye", "Kiraz çiçeği kolye", '<path d="M8 33Q20 42 32 33" fill="none" stroke="#7a4d32" stroke-width="1.7"/>' + [[10, 34.5], [15.5, 37.7], [25, 37.5], [30.5, 34]].map(([x, y]) => flower(x, y, 1.5, "#ffc4dc", "#ff7fb2")).join("") + flower(20, 41, 2.9, "#ffaed0", "#fff")],
    ["yelpaze", "Dev yelpaze", '<path d="M20 46L-10 22A36 36 0 0150 22z" fill="#fff4dc" stroke="#8f1f2c" stroke-width="1.8"/><path d="M20 46L0 13M20 46L40 13M20 46L-6 18M20 46L46 18" stroke="#8f1f2c" stroke-width="1"/><circle cx="-1" cy="22" r="4" fill="#e5483f"/><circle cx="41" cy="22" r="4" fill="#e5483f"/>'],
    ["kagitfener", "Kâğıt fener", '<path d="M28-5v2.5M28 10.5V14" stroke="#ffd23e" stroke-width="1.2"/><ellipse cx="28" cy="4" rx="5.5" ry="5.8" fill="#e5483f"/><path d="M25 -.5Q23.5 4 25 8.5M31-.5Q32.5 4 31 8.5M28-1.8v11.6" fill="none" stroke="#ffb0a8" stroke-width=".8"/><rect x="25.5" y="-3" width="5" height="1.8" rx=".5" fill="#2a2533"/><rect x="25.5" y="9.2" width="5" height="1.8" rx=".5" fill="#2a2533"/>']]],
  ["Buz", "🧊", 4200, [
    ["buztaci", "Buz tacı", '<path d="M8 17L6 5l5 5 2-11 4.5 8L20-7l2.5 9L27-1l2 11 5-5-2 12Q20 12 8 17z" fill="#b8ecff" stroke="#4fb3dc" stroke-width="1" stroke-linejoin="round"/><path d="M13 1l1 11M20-4v14M27 1l-1 11" stroke="#fff" stroke-width="1"/>' + dot(20, 11.5, 1.7, "#2d8fd0")],
    ["buzgozluk", "Buz kristali gözlük", '<path d="M18.5 25h3" stroke="#4fb3dc" stroke-width="1.5"/>' + lens(x => `<path d="M${x} 19.5l4.8 2.8v5.5L${x} 30.5l-4.8-2.7v-5.5z" fill="#d5f4ffb0" stroke="#4fb3dc" stroke-width="1.3" stroke-linejoin="round"/><path d="M${x} 21.5v7M${x - 3} 23.2l6 3.5M${x + 3} 23.2l-6 3.5" stroke="#fff" stroke-width=".9"/>`)],
    ["kurkyaka", "Kürk yaka", [[6, 33, 4], [10, 36.5, 4.3], [15, 39, 4.5], [20, 40, 4.7], [25, 39, 4.5], [30, 36.5, 4.3], [34, 33, 4]].map(([x, y, r]) => dot(x, y, r, "#dcecf5")).join("") + [[9, 35, 2.3], [15, 37.5, 2.5], [25, 37.5, 2.5], [31, 35, 2.3]].map(([x, y, r]) => dot(x, y, r, "#fff")).join("") + '<path d="M20 38l2.5 3-2.5 4-2.5-4z" fill="#2d8fd0"/>'],
    ["buzkanat", "Buz kanatları", pair('<path d="M9 26L-3 10-2 17-12 13-7 21-14 23-6 27-11 33-3 31-4 38 3 33 9 33z" fill="#b8ecff" stroke="#4fb3dc" stroke-width="1" stroke-linejoin="round"/><path d="M7 27L-3 16M6 29L-8 24M6 31l-9 4" stroke="#fff" stroke-width="1.2"/>')],
    ["buzsarkiti", "Buz sarkıtı", '<path d="M22 0h12l-2 7-1.5-3L28 12l-2.5-8L24 7z" fill="#b8ecff" stroke="#4fb3dc" stroke-width=".8" stroke-linejoin="round"/><path d="M21.5 1Q24-3 28-2T34.5 1z" fill="#fff"/><path d="M27.5 3v5" stroke="#fff" stroke-width=".9"/>']]],
  ["Anka", "🔥", 5000, [
    ["alevsac", "Alev saç", '<path d="M7 18Q4 8 10 3Q10 8 13 8Q12-1 20-8Q19 0 24 3Q27 0 26-4Q36 5 33 18Q20 11 7 18z" fill="#f0502a"/><path d="M12 15.5Q11 10 15 8Q16 11 18 11Q17 5 21 1Q21 7 25 8.5Q28 11 27.5 15.5Q20 12 12 15.5z" fill="#ffb02e"/><path d="M17 13.7Q18 10 20.5 9Q22.5 11 23 13.7Q20 13 17 13.7z" fill="#fff09a"/>'],
    ["alevgozluk", "Alev gözlük", shades(lens(x => { const m = x < 20 ? 1 : -1; return `<path d="M${x + 4.5 * m} 24Q${x + 4 * m} 29.5 ${x} 29.5Q${x - 5 * m} 29.5 ${x - 5 * m} 25Q${x - 8 * m} 23 ${x - 7 * m} 18Q${x - 4 * m} 21 ${x - 2 * m} 20Q${x - 1.5 * m} 18.5 ${x - 1 * m} 17Q${x + 2 * m} 21 ${x + 4.5 * m} 24z" fill="#ff7a2e" stroke="#b8290f" stroke-width=".9"/><path d="M${x - 2.5 * m} 25q${2 * m}-2 ${4 * m} 0" fill="none" stroke="#fff09a" stroke-width="1.2" stroke-linecap="round"/>`; }), "#b8290f")],
    ["lavkolye", "Lav taşı kolye", cord("#2a2533") + '<path d="M15 39l5-2.5 5 2.5 1 5-6 4-6-4z" fill="#3a2c33"/><path d="M17 40l3 2.5-1.5 3.5M20 42.5l4-2" fill="none" stroke="#ff7a2e" stroke-width="1.5" stroke-linecap="round"/>'],
    ["ankakanat", "Anka kanatları", pair('<path d="M9 25Q2 8-11 6Q-8 11-11 13Q-14 14-15 19Q-11 19-11 22Q-13 25-12 29Q-8 27-6 29Q-7 33-4 37Q0 32 9 33z" fill="#f0502a"/><path d="M9 27Q2 15-6 13Q-5 17-7 19Q-7 22-5 23Q-6 26-3 28Q0 27 9 31z" fill="#ffb02e"/><path d="M8 28Q3 21-1 20Q-1 24 1 26z" fill="#fff09a"/>')],
    ["kivilcim", "Kıvılcım", '<path d="M28 11Q22 9 23 3Q25 5 25.5 3Q25-2 29-6Q29-1 32 0Q32.5-1.5 32-3Q36 3 33 8Q31 11 28 11z" fill="#f0502a"/><path d="M28 10Q25 8 26.5 4.5Q28 5.5 28.5 2Q32 5 30.5 8Q29.5 10 28 10z" fill="#ffd23e"/>']]]
].map(([name, icon, price, items]) => ({ name, icon, price, items, ids: items.map(([id]) => id) }));
const SLOTS = shelves.map(([slot]) => slot);
// kimlik -> { name, slot, price, svg }
const outfits = Object.fromEntries([
  ...shelves.flatMap(([slot, , , items]) => Object.entries(items).map(([id, [name, svg]], i) => [id, { name, slot, svg, price: FIRST_PRICE * 2 ** i }])),
  ...sets.flatMap(({ price, items }) => items.map(([id, name, svg], i) => [id, { name, slot: SLOTS[i], svg, price }]))]);
// Çiftçi Halil'in kıyafetleri: burada alınır, Kaçış'ta giydirilir. Kimlikler Kaçış'taki HALIL_OUTFITS ile aynı.
const halil = {
  h_esarp: { name: "Kareli eşarp", price: 200, crop: "4 29 32 20", svg: outfits.ekosefular.svg },
  h_kasket: { name: "Mavi kasket", price: 400, crop: "6 0 34 22", svg: outfits.kasket.svg },
  h_kovboy: { name: "Kovboy şapkası", price: 800, crop: "0 0 40 22", svg: outfits.kovboy.svg },
  h_yelek: { name: "Deri yelek", price: 1600, crop: "4 2 32 36", svg: '<path d="M11 4Q9 14 6 16V36H18V14L14 4zM29 4Q31 14 34 16V36H22V14L26 4z" fill="#7a5030"/><path d="M14 4L18 14V20L10 9zM26 4L22 14V20L30 9z" fill="#a9713f"/><path d="M8 27h7M25 27h7" stroke="#54331c" stroke-width="1.6"/>' + dot(16, 24, 1.1, "#ffd23e") + dot(16, 30, 1.1, "#ffd23e") },
  h_asci: { name: "Aşçı şapkası", price: 3200, crop: "4 -6 32 26", svg: outfits.asci.svg }
};
// Beş parçası da giyili takım; yoksa undefined.
const wornSet = me => me && sets.find(s => s.ids.every((id, i) => me.on[SLOTS[i]] === id));
const AURA = `<g class="aura">${star(1, 6, 2.6, "#ffe27a")}${star(39, 10, 2.2, "#fff")}${star(-1, 28, 2, "#fff")}${star(41, 27, 2.7, "#ffe27a")}</g>`;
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
if (typeof module !== "undefined") module.exports = { outfits, shelves, sets, halil, wornSet, wear };
