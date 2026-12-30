# Tavşan Yuvası geliştirme rehberi

@AGENTS.md

Önce Graphify ile ilgili sembolleri bul. Aktif işler ve ölçümler [PLAN.md](PLAN.md) içinde.

## Çalışma ve doğrulama

- Ana oyun derleme gerektirmeyen HTML, CSS ve JavaScript kullanır.
- Proje kökünde `python3 -m http.server 8123 --bind 127.0.0.1` çalıştır. Test için ayrı tarayıcı profiliyle `http://127.0.0.1:8123/` kullan.
- Arayüz değiştiğinde dokunma, fare ve klavyeyi dene. Ortak kayıt değiştiğinde ana oyun → Kaçış → Köyüm → ana oyun geçişini ve sayfa yenilemeyi kontrol et.

## Dosyalar ve ortak kayıtlar

- `index.html` giriş ve çizimi, `game.js` tahta kurallarını, `club.js` menüleri ve kayıt akışını yönetir.
- Ana oyunda satın alınan kıyafetler Kaçış’ta da giyilir. `yuva.dolap` kimliklerini `outfits.js` ve `modeller.gd` arasında eşleştir. Fiyatlar ana oyunda kalır.
- `yuva.bank` ortak bakiyedir. Eski `yuva.delta` geçişini koru. `garden.js` RATE ve `dolap.gd` HAVUC_KAT eşleşmeli (ikisi de 1). `bahce.boost` bitiş zamanını milisaniye olarak tutar.
- Bahçe ve Köyüm aynı `bahce.yard` ve `bahce.eco` verilerini kullanır. `yard.js` tür sırasını ve `eco.js` ürün miktarlarını `koy.gd` ile uyumlu tut. Koşu hediyeleri ayrı `yuva.koy` kaydında kalır.

Evler için `bahce.yard[i].room` isteğe bağlı bir dizidir. Eşyanın `k` alanı oda kataloğundaki sıra, `c` alanı 7×5 yerleşimdeki göz, `r` alanı 0–3 arası çeyrek dönüş sayısıdır. Depodakilerde `c=-1` kullanılır. 31 numaralı giriş boş kalır. Yapıyı taşırken ya da depolarken alanı koru. Katalog 0–109 numaralı 110 eşya içerir. Her evde depo dâhil en fazla 128 kayıt tutulur. Fiyatlar için `blender/katalog.py` ile `esya.gd` ve `kacis/market.js` dosyalarını birlikte üret. Satın alma işlemi `yuvaRoom` üzerinden yürür.

Yılbaşı görünümü 4 Ocak 2027’de kendiliğinden kalkar. Tarih `game.js` (`yilbasi`), `kacis/index.html` ve kardeş depodaki `main.gd` (`new_year`) içinde aynı olmalı. Tema yalnız görünümdür; havanın oyuna etkisini değiştirmez.

`yuva.dostlar` oyuncunun ortak dost kaydıdır. `active` değeri -1 (dinleniyor) veya 0–4 arasındadır. `love` dizisi her dost için 0–5 arası sevgi puanını saklar. 100–104 numaralı eşyalardan ilgili olanı odaya yerleştirilirse sevgi iki artar. Dost seçimi para ve arazi kullanmaz.

## Godot yayını

`kacis/` web çıktısıdır. Kaynak değişiklikleri için kardeş depo `../tavsan-kacisi/` içindeki README’yi izle. PCK güncellenince `kacis/index.html` içindeki dosya boyutunu doğrula. Özel yükleme sayfasını koru ve gizli kaynak depoyu yayımlama.

Köyüm’de çiftlik ürünleri de satılır. `kacis/market.js` ortak bakiyeyi ve bahçeyi kaydeder. Köye giriş ve köyde geçen süre ücretsizdir.
