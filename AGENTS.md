# Tavşan Yuvası

## Önce Graphify

- Depoyu topluca okuma. `graphify-out/graph.json` yoksa proje kökünde `graphify update .` çalıştır. Kod değişikliklerinden sonra dizini aynı komutla yenile. Üretilen dizin yereldir.
- Görevle ilgili sembolleri sorgula. Örneğin `graphify query "trade wardrobe" --budget 450` veya `graphify explain "ecoStep"`. Sonuçtaki dosya ve satırları hedefle. Bağlantıları kodda doğrula.
- HTML içindeki kod ve CSS dizinde eksik kalabilir. Bu durumda `rg -n 'arananSembol' index.html club.css` ile daralt. `kacis/` derlenmiş çıktıdır. Yalnızca Kaçış entegrasyonu gerektiğinde ilgili dosyaları aç.

## Değişiklik akışı

- `git status --short` ile eşzamanlı çalışmaları ayır. Görevleri PLAN.md, ortak veri kurallarını CLAUDE.md içinde tut.
- Superpowers yaklaşımını uygula. Önce hatayı testle göster, en küçük düzeltmeyi yap, sonucu yeniden ölç ve değişiklikleri gözden geçir.
- `node test.js && node test-club.js && node test-offline.js && node test-market.js && node test-bank.js` çalıştır. Testin bildirdiği önbellek sürümünü gerekirse sw.js içinde güncelle ve testleri tekrarla.
