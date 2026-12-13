# Kare Kapmaca

Türkçe, tek oyunculu, çevrimdışı oynanabilen 100 bölümlük kare kapma oyunu. Bu dal bağımsız test sürümüdür. Ana dalın GitHub Pages yayını değişmez.

<img src="docs/map.png" width="30%" alt="Bölüm haritası"> <img src="docs/setup.png" width="30%" alt="Gizli yerleşim"> <img src="docs/final.png" width="30%" alt="Büyük Kale">

## Çalıştırma

Kök dizinde `python -m http.server 8066` çalıştırıp [yerel oyunu](http://localhost:8066/) açın. Derleme gerekmez. ES modülleri için HTTP, çevrimdışı kullanım için localhost veya HTTPS gerekir. İlk yüklemede dosyaların önbelleğe alınmasını bekleyin. iPhone’da Safari üzerinden ana ekrana eklenebilir.

Aynı tarayıcı ve origin üzerinde eski yıldızlar korunur. Yerel test farklı bir kayıt alanı kullanır. Tarayıcı verilerini silmek yerel ilerlemeyi siler.

## Kontrol

- Node.js 24 ile `npm test` kuralları ve haritaları doğrular.
- `npm run simulate` toplam 10.000 maç oynar ve balance.csv dosyasını yeniden yazar.
- Yerel sunucu açıkken Python Playwright ve Chromium ile `python mobile.py` çalıştırılır. Alternatif Chromium için CHROME_PATH ortam değişkeni kullanılabilir.

[Geliştirme günlüğü](GELISTIRME.md) · [Denge ölçümleri](balance.csv) · [Nunito lisansı](Nunito-LICENSE.txt)
