# Tavşan Yuvası optimizasyon planı

27 Aralık 2026 · 10 optimizasyonun 7’si doğrulandı. Sürükleme ve yağmur değişiklikleri hazır. Üç iş için cihaz veya yayın ölçümü bekleniyor.

## Açık işler

- [ ] **Sürükleme** — 600 hareketlik simülasyonda ölçü okuma sayısı 1.803’ten 3’e düştü. Fare, dokunma, ekran dönüşü, kaydırma ve iptal testleri geçti. Telefonda iki yönde 10 saniye boyunca yerleşim süresini ölç.
- [ ] **Yağmur** — Başlığın iki yağmur katmanı artık `transform` ile kayıyor. Döngü mesafeleri kontrol edildi. Telefonda 15 saniye boyunca boyama süresini, döngü geçişini ve atlanan kareleri kontrol et.
- [ ] **Kaçış** — WASM ve PCK diskte toplam 50.795.722 bayt. Yayın sunucusunda sıkıştırmayı ve aktarımı ölç. Kaçış ve Köyüm için ayrı ayrı aynı 4G profilinde üç soğuk açılışın ilk oynanabilir kareye kadar geçen sürelerinin medyanını al.

## Evlerin içi

- [x] 100 yeni modeli mevcut 10 eşyanın sonuna ekle. 11 grubu, aramayı, depoyu ve 110 fiyatı doğrula.
- [x] Dostlar menüsünden beş arkadaştan birini seç. Köyde ve odada takip, sevgi, sevdiği eşyanın etkisi, yıldız ve dinlenme davranışlarını sına.
- [x] Godot web paketini dikey ve yatay ölçülerde başlatıp oda, katalog, takip ve hareket testlerini çalıştır.

- [x] Mantar ev, tavşan yuvası, çiftlik evi, ahır ve yel değirmenine girip çık. Sepet ve değirmen işlemlerini dışarıda ayrı düğmede tut.
- [x] Boş odada menüden eşya seç, önizle, döndür, al, taşı ve kaldır. Aynı türden iki yapının düzenini ayrı sakla.
- [x] Kayıt hataları, bakiyenin yetmemesi, eski kayıt, eşyalı ev satışı ve dikey/yatay arayüz için otomatik testleri çalıştır.
- [ ] Telefonda WebGL üzerinden oda düzenini kaydet, tarayıcıyı yenile ve aynı eve yeniden gir.

## Son hata incelemesi

- Köyüm’e yürüyerek açılan pazar tezgâhı eklendi. Dikey ekran geniş açıyla başlıyor. Dükkân düğmesi yerinde kalıyor.
- Havuç ve buğday tarlaları, yerleştirilmiş en az bir yel değirmeni varsa bir ek ürün veriyor. Depodaki değirmenler sayılmıyor. Web paketinde tezgâh, hasat ve market testleri geçti.

- Devam hakkı, güçler, günlük ödül ve çark kayıtları için ikinci yazım hatasını sınadık. Başarısız hamle kazancı oturum içinde yeniden deneniyor. Eşzamanlı sekmeler için tam işlem garantisi yok.
- Günlük görev etiketi katlayıcıyı izliyor. Bozuk günlük tahta yeniden açılmıyor. Ana oyundan köy alışverişine ve borç ödemeye dönüş tarayıcı depolama taklidiyle sınandı.
- Yerel doğrulama için `node test.js && node test-club.js && node test-offline.js && node test-market.js && node test-bank.js` çalıştır.

## Doğrulanan sonuçlar

- [x] **Kayıt** — Dolap, tarla, hasat ve satışta kota hataları sınandı. İkinci yazım başarısızsa önceki kayıt geri yükleniyor. Bu koruma sekmeler arası eşzamanlı yazımları kapsamıyor.
- [x] **Çevrimdışı açılış** — Kök ve alt dizinde `./` ile `index.html` aynı kaydı kullanıyor. Kaçış hariç. Servis çalışanı sahte ağ ve önbellekle sınandı.
- [x] **Bot** — 20261227 tohumuyla 10 koşuda aynı ortalamalar elde edildi. 29 hamle, 5 birleşme, 0 kral, 744 puan.
- [x] **Bahçe** — 48 adımda 50 bitki 0,57 → 0,46 ms, 500 bitki 12,70 → 0,79 ms. 200 karma bahçede de sonuçlar eşleşti.
- [x] **Oyun sonu** — 10.000 tahtada aynı kararlar, toplam süre 15,90 → 8,38 ms.
- [x] **Üst çubuk** — İlk çizimden sonra 30 değişmeyen hamlede avatar ve bahçe için sıfır ek DOM yazımı. Renk, sepet ve büyüme değişimleri sınandı.
- [x] **Mağaza** — 26 simgenin SVG üretimi 0,185 → 0,004 ms. 24/25, 54/55 ve 79/80 büyüme sınırlarında çizimler korundu.

Süreler yerel Node.js 22.23.4 üzerinde 5 ısınma ve 20 ölçümün medyanıdır. Telefon veya tam ekran açılış süresini göstermez. Bahçe ölçümünde her tur yeni `newEco(0)`, ayrı `{k:12,g:90}` nesneleri ve `ecoCatchUp(e, yard, 48*ECO_STEP, k=>k%5, ()=>0.5)` kullanıldı.

Tarayıcıda son kontrol için ana oyundan Köyüm’e geçip dön, çevrimdışı açılışı ve kayıtları ayrı test profilinde doğrula.

Çiftlik ve Kaçış çalışması [Köyüm planında](docs/superpowers/plans/2026-12-27-koy.md) izlenir.
