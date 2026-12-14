# Geliştirme günlüğü • 13 Aralık 2026

## Başlangıç

Temel kaynak 79fee58, çalışma dalı feature/arena-100. Önceki sürüm tüm kuralları, 20 haritayı ve görünümü index.html içinde tutuyordu. Bot kurulumda otomatik öğe yerleştiriyordu. Eski son oyun araması kendi bilinen tuzaklarını ve bombalarını dikkate almıyordu. Yeni arama tarafı da durum anahtarına katıyor. İki tarafın bildiği veriler farklı olduğu için oyuncu yerleşimi aramaya gönderilmiyor.

## Kesin kurallar

Oyuncu başlar. Komşu noktaların boş yatay veya dikey kenarlarından biri çizilir. Son kenar sahibine normal kare 1, altın kare toplam 3 puan verir ve tur devam eder. Kare alınmazsa sıra değişir. Rakibin bombası 3 puan düşürür, negatif skor geçerlidir. Rakibin tuzağı puan düşürmez. İkisi de turu bitirir. Ortak kenar iki kareyi de kapatabilir. Ödüller ve cezalar ayrı toplanır. Herhangi bir tetiklenme turu bitirir. İki taraf aynı hücreye bağımsız yerleşebilir. Her taraf hücre başına tek öğe koyar. Kendi öğesi etkisizdir. Kurulum bitince yerleşimler kilitlenir.

| Bölüm | Taraf başına bomba | Taraf başına tuzak | Ortak altın |
|---|---:|---:|---:|
|1–3|1|1|1|
|4–6|2|1|2|
|7–10|2|2|3|
|11–25|3|2|4|
|26–50|3|3|5|
|51–100|4|3|6|

Yalnız galibiyet bölüm açar. Kazanılan kare oranı %65 ve %80 eşiklerinde ikinci ve üçüncü yıldızı getirir. Yüksek sonuç korunur.

## Dosyalar ve değişiklikler

- engine.js geometriyi geçerli karelerden türetir. Puan, sıra, haklar ve görünür bot verisi burada hesaplanır.
- ai.js güvenli kenar, fırsat, zincir kaybı ve son 12 kenarda bilinen öğelerle minimax kullanır. Önceki 13 kenar eşiği, taraf bilgisinin arama uzayını büyütmesi nedeniyle 12 oldu. Her bölümde aynı algoritma var. worker.js aramayı ayrı iş parçacığında yürütür. Worker açılamazsa aynı algoritma ana iş parçacığında çalışır.
- levels.js içinde 1 geçerli kare, 0 boşluktur. İlk 20 ad ve geometri kaynak ile aynı. Yeni 80 tasarımın onuncuları kale finalleridir. Büyük Kale 9×9 sınır içinde 71 kare, 100 nokta, 172 kenar içerir.
- map.js on bölgeyi, kıvrımlı yolu ve kilitleri çizer. valley.webp ve realms.webp bu oyun için üretildi. art.js özgün SVG simgelerini, effects.js parçacıkları ve sentezlenen sesleri içerir.
- index.html, style.css, app.js ekranları, dokunmayı, öğreticiyi, maç geçişlerini ve sonuçları yönetir. Maç değişince zamanlayıcılar temizlenir ve worker sonlandırılır.
- save.js eski kk-strategy-v1 dizisini değiştirmeden kk-arena-v2 verisiyle en yüksek yıldız üzerinden birleştirir. Açık bölüm yıldızlardan türetilir. Kayıt yalnız cihazdadır.
- manifest.webmanifest ve sw.js yerel dosyaları önbelleğe alır. Her sürümde önbellek kimliğini yenileyin, yeni çalışma dosyalarını listeye ekleyin.

## Doğrulama

- test.js geçti. 100 harita ortak kenarlardan bağlı. Dönüş ve yansıma dahil tekrar yok. Geçerli kenarlar hücrelerle eşleşiyor. 100 tam maç, 10.000 kurulum, iki taraflı puanlama, çift kapanış, özel öğe çakışmaları, geçersiz hamleler, bot veri sınırı, kayıt ve yıldız eşikleri sınandı. Ayrıca ilk 20 bölüm orijinal kaynakla programatik karşılaştırıldı.
- mobile.py Chromium 131 mobil emülasyonunda geçti. 320×480, 320×568, 375×667, 390×740, 430×932, 844×390, 568×320 ölçülerinde 1 ve 100. bölüm hazırlık ve maç ekranlarında 28 kontrol yapıldı. Boyut farkı toleransı 0,01 piksel. İlk ölçümde 230 ve 229,99998 piksel aynı kareyi ifade ediyordu. İlk bölüm düğmesinin alttaki oynat düğmesiyle çakışması düzeltildi.
- İlk çevrimiçi yüklemeden sonra ağ kesilerek yeniden açılış, bir maçın sonuca ulaşması, çizgiye dokunma, noktadan sürükleme ve bot önizlemesinde yeniden başlatma doğrulandı. Son bölüm ekranına kayıt fikstürüyle erişildi. Ayrı tarayıcı kontrolünde öğreticinin 11 adımı, tekrar zorunlu gösterilmemesi ve ses ile müzik ayarlarının korunması geçti.

## Denge deneyi

sim.js her bölümde 40 fırsatçı, 40 güvenli kenar arayan, 20 aynı aramayı kullanan ilk oyuncu ile oynadı. Her iki taraf otomatik yerleştirdi. Skor farkı ilk oyuncu eksi bottur. Rastgele yerleşim ve eşit tercihler nedeniyle sonuçlar çalıştırmalar arasında değişir.

| İlk oyuncu | Galibiyet | Beraberlik | Yenilgi | Ortalama fark |
|---|---:|---:|---:|---:|
|Fırsatçı|153|41|3806|−21,26|
|Güvenli|645|98|3257|−10,80|
|Aynı arama|965|56|979|−0,29|

Ortalama 107,08 hamle, 4,43 bomba ve 2,93 tuzak tetiklenmesi ölçüldü. En uzun bölüm 175 hamleyle 99. bölüm. Ortalama bölüm ve strateji sürelerinin maç sayısına göre ağırlıklı değeri yaklaşık 0,060 ms, tek en yüksek örnek 105,16 ms. Bunlar Node ortamında karar süreleri, tarayıcı çizimini ve iş parçacığı aktarımını içermez. balance.csv içinde strateji başına kazanma sayıları, maç başına hamleler, iki tarafın toplam tetiklemeleri, altın kare farkı ve süreler bulunur.

## Açık işler

İlk bölümde fırsatçı strateji 6/40, güvenli strateji 12/40, eşit arama 8/20 kazandı. Son bölümde aynı sayılar 0/40, 2/40 ve 11/20. Yeni oyuncu için zorluk riski var. Eşit aramada bölüm başına 20 maç kesin denge yargısı için az. Gerçek oyuncularla ilk üç bölüm ve 99–100 maç süresi ölçülmeli. Hak tablosu ve bot seviyesi korunmalı.

Fiziksel iPhone Safari, çentik ve araç çubuğu geçişleri, düşük donanımda FPS, ses kesintileri, yüklü PWA yükseltmesi ve gerçek final galibiyet kutlaması henüz doğrulanmadı. Yayından önce bu kontroller ve resimlerin farklı ekran yoğunluklarında görsel değerlendirmesi yapılmalı. Ana dal ve canlı yayın değiştirilmedi.

## 13 Aralık 2026 • Seri ve hamle efektleri

feature/combo-fx dalında oyuncunun aynı turdaki 2, 3, 4, 5 ve 6+ kareleri için artan ses ve kutlama ekledik. Botun serisi ayrı gösterilir. Çift kapanış iki kare sayılır. Sıra değişimi ve yeniden başlatma seriyi sıfırlar. Puanlar ve oyun motoru değişmedi. Altın yıldız ilgili skora uçar, bombada ateş halkası, tuzakta kapan efekti çıkar. Önbellek v2.3 oldu.

Node kural ve seri testleri, Chromium mobil emülasyonunda çevrimdışı maç ve 28 ekran kontrolü geçti. Geçici çift kapanış senaryosunda yıldız, bomba, tuzak, seri bildirimi ve yeniden başlatma temizliği kontrol edildi. Fiziksel iPhone ses ve akıcılık testi açık. Önceki 100 bölüm sürümü ana dala yayınlandı.

## 13 Aralık 2026 • Bölüm öncesi karşılaşma

feature/arena-preview dalı. Harita ve sonraki bölüm düğmesi preview.js kartını açar. Kart gerçek arena şeklini, altın konumlarını, en iyi yıldızları ve hakları gösterir. Oyna aynı maç nesnesini yerleşime taşır. Tekrar oynama doğrudan yeni kurulumla başlar. rival.webp karşılaşmada ve skorda kullanılan özgün robot görselidir. Önbellek v2.4.

Node testleri ve Chromium çevrimdışı maç testi geçti. mobile.py sonuç penceresini artık kimliğiyle seçiyor. 28 oyun ekranı ölçümü geçti. Ek tarayıcı denemesinde tüm bölümler açık ve ikişer yıldızlı kayıtla 100 kartın hücre sayısı, yıldız görünümü ve altın konumları karşılaştırıldı. İlk ve son kart mobil ölçülerde incelendi. Fiziksel iPhone denemesi bekliyor.

## 13 Aralık 2026 • Hareketli bölgeler ve rakipler

feature/regions dalında regions.js bölge adlarını, rakip portrelerini ve dekor seçimini yönetiyor. regions.css görünür bölümlere özgü kelebek, yaprak, kum, kristal parıltısı, kar, ateş böceği, köz, bulut, taç yaprak ve altın parıltı efektlerini içeriyor. Hareketi azalt seçeneğinde ortam efektleri kapanır. İlk robot Kıvılcım adını aldı. Diğer portreler rivals dizininde. Her on bölüm aynı rakibi paylaşır. Karakterler bot kararlarını etkilemez. Önbellek v2.5.

İlk yerel yüklemede map.js içindeki hatalı ifade düzeltildi. Node kural testleri ve Chromium mobil emülasyonunda çevrimdışı maç, yeniden başlatma ve 28 ekran kontrolü geçti. Ek çevrimdışı tarayıcı denemesinde test kaydıyla 100 bölüm gezildi. Harita, kart ve skor portreleri eşleşti, 10 farklı karakter yüklendi. İlk ve son bölge incelendi, hareket azaltma denendi. Fiziksel cihazda pil tüketimi ve kare hızı ölçülmedi.

## 13 Aralık 2026 • Bölge görselleri

feature/hd-regions dalı. İlk vadinin 800×1600 görseli korundu. 11–100 arasındaki bölgelerde eski atlasın yaklaşık 296×591 piksellik parçaları yerine lands dizinindeki dokuz ayrı 887×1774 WebP kullanılıyor. Açık bölgenin yükleme önceliği yüksek. Büyük Kale maç zemini de yenilendi. Önbellek v2.6. Chromium mobil emülasyonunda ağ kesildikten sonra on bölge gezilerek görsel boyutları ve yüklenmeleri doğrulandı. Çevrimdışı maç ve 28 ekran kontrolü geçti. [Ekran karşılaştırması](docs/regions.jpg). Fiziksel iPhone kontrolü yapılmadı.

## 13 Aralık 2026 • Maç sonu kutlamaları

feature/celebration dalında sonuç kartları results.js ve results.css içine ayrıldı. cup.webp ortak kupa görselidir. Bölge finallerinde bölge adı ve numarası, yeni bölge açıldığında sonraki rakip gösterilir. Galibiyet, beraberlik ve mağlubiyetin tepkileri farklıdır. Haritaya dönüşte yeni düğme vurgulanır. Puanlama ve bot değişmedi. Önbellek v2.7.

Node kural testleri, Chromium çevrimdışı maç ve 28 ekran kontrolü geçti. Örnek maç sonu verileriyle altı senaryo üç ölçüde incelendi. Konfeti taşması giderildi ve yeniden test edildi. Sonraki bölüm, harita ve tekrar akışları kontrol edildi. Gerçek iPhone testi henüz yapılmadı.

## 13 Aralık 2026 • Açılış ve logo

feature/intro dalında açılış ve ana harita ortak logo.webp kullanıyor. Kıvılcım ile Kurnaz eşliğinde karenin kapanması ve yıldız görseli yaklaşık 1,72 saniye sürer. Dokunma, Enter veya boşluk açılışı geçer. Hareketi azalt tercihi etkinse animasyon atlanır. Haritaya her dönüşte tekrarlanmaz. Önbellek v2.8.

Chromium emülasyonunda otomatik geçiş, çevrimdışı açılış, üç ekran boyutunda dokunarak geçiş, hareketi azalt ve 20 tamamlanmış bölüm kaydından 21. bölüme odaklanma kontrol edildi. Node kural testleri, tam maç ve 28 ekran kontrolü geçti. Fiziksel iPhone testi yapılmadı. [Açılış görüntüsü](docs/intro.webp)

## 13 Aralık 2026 • Başlangıç Vadisi masası

feature/valley-board dalı yalnız 1–10. bölümlerde wood.webp çerçevesi, valley.css görünümü ve valley.js SVG süslemelerini kullanır. Önbellek v2.9. Puanlama, dokunma hesapları ve kayıt biçimi değişmedi.

Node testleri, Chromium mobil emülasyonunda çevrimdışı tam maç ve 28 ekran kontrolü geçti. 355×725 ölçüsünde 1, 9, 10 ve 11. bölümlerde tahta ölçüsü ve koordinat dönüşümü karşılaştırıldı. Bomba simgesine taşan inci vurgusu düzeltildi ve yerleşim tekrar incelendi. Fiziksel iPhone kontrolü yapılmadı. [9. bölüm](docs/valley-board.png)

## 13 Aralık 2026 • Fındık

feature/findik dalında açılış ve ilk 10 bölümün robotu yerine yeşil fularlı sincap Fındık eklendi. rivals/findik.webp önbellek v2.10 içinde. Node kural testleri geçti. Chromium mobil emülasyonunda çevrimdışı açılış ve 1–11. bölümlerin harita, önizleme, skor ve sonuç karakterleri kontrol edildi. Kurnaz 11. bölümde devralıyor.

## 13 Aralık 2026 • Bölgelere özel oyun masaları

feature/realm-tables dalı. 11–100 için dokuz ayrı WebP çerçevesi frames dizininde. valley.js ve valley.css bölgeye göre zemin, karo, metal kenar, düğme ve çizgi kılavuz renklerini seçer. Çerçeve dokuz dilime ayrılarak ölçeklenir. Büyük tahtalarda kenar kalınlığı azalır. İlk vadi korunur. Önbellek v2.11.

Node kural testleri ve Chromium mobil emülasyonunda çevrimdışı tam maç, sürükleme, dokunma, yeniden başlatma ve 28 ekran ölçümü geçti. Ek kontrol 320×568 boyutunda açılıştan sonra 100 bölümde tüm kenar orta noktalarının doğru kenarı seçtiğini ve çerçevenin dokunmayı engellemediğini doğruladı. Dokuz final ekranı çevrimdışı incelendi. [Masa karşılaştırması](docs/boards.webp). Fiziksel cihaz testi yapılmadı.

## 13 Aralık 2026 • Oyuncu profili ve kariyer

feature/career dalı, önbellek v2.12. Haritada sol üstteki portre profile açılır. profile.js ve profile.css ad, 10 avatar, 4 çerçeve, 12 istatistik, 7 rozet ve 10 bölge kupasını gösterir. save.js mevcut yerel kaydı korur. Kupalar final yıldızlarından hesaplanır. Altın kare, rakibin tetiklediği bomba ve tuzak, galibiyet serileri ve tek tur rekoru eski kayıtlarda bulunmadığı için bu sürümle sayılmaya başlar. app.js son hamleyi de rekora dahil eder.

Node test.js, Chromium mobil emülasyonunda mobile.py ve profile_test.py geçti. Çevrimdışı tam maç, dokunma, sürükleme, yeniden başlatma, 28 ekran ölçümü, eski kayıttan profil oluşturma, sekmeler, düzenleme, vazgeçme, yeniden yükleme ve haritaya dönüş kontrol edildi. Tarayıcı testleri localhost üzerinde 8066 portunu kullanır. Sırada fiziksel iPhone Safari'de klavye açıkken ad düzenleme ve kaydırma kontrolü var.

## 13 Aralık 2026 • Maskot tepkileri

feature/mascot-reactions dalı, önbellek v2.13. mascot.js ve mascot.css 10 portrenin gözlerine ayrı hizalanan SVG ifadeler ve kısa hareketler ekler. app.js yalnızca tamamlanan kareleri değerlendirir. Çift yakalamada öncelik bomba, tuzak, altın ve normal kare sırasındadır. results.js galibiyet, beraberlik ve yenilgiyi rakibin bakış açısından gösterir. Yeniden başlatma eski tepkiyi temizler. Hareketi azalt ayarı açıkken yeni ifadeler sabit görünür. Puan ve bot mantığı değişmedi.

Node test.js karma yakalamalar ve 100 bölümde ifade üretimi dahil geçti. Chromium mobil emülasyonunda çevrimdışı tam maç, 28 ekran ölçümü, dokunma, sürükleme ve final erişimi geçti. Ayrıca hızlı tepki değişimi, yeniden başlatma, azaltılmış hareket ve 10 portrede hizalama kontrol edildi. Fiziksel iPhone testi bekliyor.

## 13 Aralık 2026 • Günlük sandık

feature/daily-chests dalı, önbellek v2.14. Haritadaki chest.svg takvimi açar. daily.js ve daily.css sandık açılışını ve çerçeve seçimini yönetir. rewards.js cihazın yerel tarihine göre yedi ayrı gün için birer kalıcı çerçeve verir. Gün atlamak koleksiyonu sıfırlamaz. Yedinci ödülle koleksiyon biter. Ödüller kk-chests-v1 anahtarında tutulur. Mevcut profil seçimi save.js üzerinden korunur. Saat ileri alınırsa sunucusuz sistem bunu gerçek gün değişiminden ayıramaz. Cihaz verileri silinirse ödüller de silinir.

Node test.js ile yinelenen ödül, tarih geri alma, yıl geçişi, atlanan gün, depolama hatası ve koleksiyon sonu kontrol edildi. Chromium mobil emülasyonunda mobile.py, profile_test.py ve daily_test.py geçti. Günler test kaydındaki son tarih değiştirilerek simüle edildi. Çevrimdışı yedi ödül, 320×480 genişlik kontrolü, profil seçimi ve yeniden yükleme doğrulandı. Fiziksel iPhone ve gerçek gece yarısı geçişi henüz denenmedi.

## 13 Aralık 2026 • Günlük görevler

feature/daily-missions dalı, önbellek v2.15. Haritada sol altta görev listesi, maç sonucunda görev durumu var. missions.js ve missions.css günlük hedefleri, sayacı ve madalya panelini yönetir. save.js biten maçın galibiyetini, oyuncunun kazandığı altın kareleri ve rakibin tetiklediği bombaları mevcut kariyer kayıtlarından hesaplar. Görevler sırasıyla 3, 5 ve 2 hedeflerine ulaştığında bir kalıcı madalya otomatik yazılır. Yarım maçlar sayılmaz. Yerel gün değişince sayaçlar yenilenir, toplam madalya korunur. İlerleme oyunun yerel kaydındadır. Oyun kuralları, çerçeveler ve sandık ödülleri değişmedi.

Node test.js, Chromium mobil emülasyonunda mobile.py ve missions_test.py geçti. Karma bomba ve tuzak sahipliği, beraberlik, mağlubiyet, sayaç sınırları, aynı gün tek madalya, kayıt, simüle edilen gün değişimi, çevrimdışı panel, 320 piksel genişlik, tam maç ve 28 ekran kontrol edildi. Fiziksel iPhone ve gerçek gece yarısı geçişi bekliyor.

## 13 Aralık 2026 • Çevrimdışı kayıt bütünlüğü

feature/local-integrity dalı, önbellek v2.16. vault.js ilk açılışta eski ilerleme, profil, görev ve sandıkları bir kez okuyarak IndexedDB içinde AES-GCM ile doğrulanan ve şifrelenen kayda geçirir. Anahtar cihazda, dışa aktarılamaz CryptoKey olarak tutulur. Eski localStorage kopyaları silinmez, yeni kayıt var oldukça tekrar kullanılmaz. Aynı işlemde ana kopya, eş kopya ve varsa önceki sürüm saklanır. Sürüm çakışırsa eski sekme yazamaz. Kurtarma başarısızsa mevcut veriler değiştirilmez ve oturum kaydedilmez. Bu bir cihaz içi yedektir. Tarayıcı verileri silinirse kurtarma garantisi yoktur.

save.js boşluktan sonraki yıldızları ve kural sınırlarını aşan istatistikleri ayıklar. rewards.js son kayıt gününden geriye gidişte veya oturum saatinin geçen süreden 5 dakikadan fazla sapmasında günlük kazanımları duraklatır. Uyku ve saat dilimi değişiklikleri yanlış uyarı oluşturabilir. Maçlar oynanabilir. Yeniden açılışlar arasında tarihi ileri alma, ilk aktarımdan önceki sahte veriler ve değiştirilmiş istemci kesin olarak doğrulanamaz. Yeni sunucu, ücretli servis veya çevrimiçi zorunluluk eklenmedi.

Node test.js, Chromium mobil emülasyonunda mobile.py, profile_test.py, daily_test.py, missions_test.py ve vault_test.py geçti. Eski testte maç başına 12 altın kare üretiliyordu, üst sınıra uygun olarak 6 yapıldı. Kayıt bozma, eş ve önceki kopyadan kurtarma, tümü bozuksa yazmama, sekme çakışması, saat değişikliği, çevrimdışı tam maç, 28 ekran kontrolü ve 7 sandık sınandı. Bazı testler ayrı yerel portta tekrar çalıştırıldı. Fiziksel iPhone Safari ve uzun uyku sonrası saat kontrolü bekliyor.

## 13 Aralık 2026 • Maç sonu doğrulaması

feature/verified-matches, önbellek v2.17. engine.js maç başındaki yerleşimleri ve geçerli hamleleri yalnızca maç süresince bellekte tutar. Maç sonunda aynı geometri ve yerleşimlerle hamleler tekrar uygulanır. Sıra, haklar, sahiplik, açığa çıkan öğeler, altın kareler, çizgiler ve skor kontrol edilir. app.js doğrulanmış sonuçtan yıldızları, kariyeri ve görevleri günceller. Hata durumunda önceki ilerleme korunur. Doğrulama geçmişi bota veya bir sunucuya gönderilmez. Bu kontrol değiştirilmiş istemciye karşı kesin güvence vermez.

Node test.js içinde 100 maçın tekrar hesaplanması, 10.000 bot yerleşimi, değiştirilmiş sonuç, erken bitiş ve yinelenen kayıt kontrolleri geçti. Ayrıca 100 bölümde toplam 1.000 rastgele hamle sırasıyla skor ve en iyi tur eşleşti. Test ortamında doğrulama medyanı 0,095 ms, yüzde 95 değeri 3,25 ms ölçüldü. Bunlar telefon ölçümü değildir. Chromium mobil emülasyonunda çevrimdışı tam maç, 28 ekran ölçümü ve yeniden başlatma geçti. Fiziksel iPhone testi bekliyor.

## 14 Aralık 2026 • İlk beş bölümde hamle yardımı

feature/easy-opening, önbellek v2.18. coach.js oyuncunun bildiği tahta ve kendi yerleşimlerinden bir hamle önerir. Botun gizli öğeleri kullanılmaz. Oyuncu sarı kesikli çizgiyi izleyebilir veya yardımı kapatabilir. Seçim oturum boyunca geçerlidir. 6–100 arasında ipucu yoktur. Bot, puanlar, haritalar ve haklar korunmuştur.

node opening_test.js 300 her bölüm ve strateji için aynı 300 başlangıç tohumunu kullanır. Sütunlar bölüm, örnek sayısı, fırsatçı, öneriyi izleyen, temkinli, öneriyi izleyen galibiyet sayılarıdır. İki öneri sütunu aynı deneyi tekrarlar. İlk beşte fırsatçı 248/1500, temkinli 546/1500, öneri 729/1500 kazandı. 6. bölümde öneri devre dışı olduğundan sonuçlar sırasıyla 54/300 ve 93/300 olarak aynı kaldı. Gerçek oyuncu kazanma oranı ölçülmedi.

Node test.js, çevrimdışı tam maç ve 28 ekran ölçümü geçti. 320×480 emülasyonda 5. bölümde yardımı açma, kapama, dokunma, rakip sırasında gizleme ve 6. bölümde kaldırma kontrol edildi. İlk denemede geçici bot önizlemesi zaman aşımına uğradı, dokunma sonrası durumu da izleyen tekrarda geçti. Fiziksel iPhone ve yeni oyuncu denemeleri bekliyor.

## 14 Aralık 2026 • İlk beş bölümde kolay rakip

feature/gentle-bot, önbellek v2.19. Kullanıcı isteğiyle sabit zekâ kuralına yalnızca 1–5 için istisna eklendi. engine.js görünür bölüm indeksini rakibe iletir. ai.js bu bölümlerde uzun zincir hesabı yerine tek kareyi değerlendirir ve tam aramayı son 4 kenarda başlatır. Kare kapatma ve altın önceliği sürer. 6–100 için eski algoritma ve son 12 kenar araması korunur. İpucu sistemi tam stratejiyi kullanmaya devam eder.

node opening_test.js 300 ilk altı bölümde eşlenmiş başlangıçlarla üç stratejiyi eski ve yeni bota karşı karşılaştırır. 1–5 için her grupta 1.500 maçta fırsatçı 248 → 414, temkinli 546 → 848, ipucu takipçisi 729 → 932 galibiyet aldı. Ayrı karşılaştırmada 6–100 arası 10.563 kararda eşit rastgelelik ile önceki sürümle aynı seçim gözlendi. Bunlar insan oyuncu ölçümü değildir. Node testleri geçti. Fiziksel iPhone denemesi bekliyor.
Chromium mobil emülasyonunda çevrimdışı tam maç, dokunma, sürükleme, yeniden başlatma ve 28 ekran kontrolü geçti.

## 14 Aralık 2026 • Hamle önerileri kaldırıldı

feature/no-hints, önbellek v2.20. Maçlarda sarı çizgi önerisi, yönlendirme metni, ipucu düğmesi ve coach.js kaldırıldı. İlk beş bölümün kolay rakibi, öğretici, boş kenarlar ve rakibin hamle önizlemesi korundu. Node test.js, opening_test.js 20 ve Chromium mobil emülasyonunda mobile.py geçti. İpucunun görünmediği, çevrimdışı tam maç, yeniden başlatma, dokunma, sürükleme ve 28 ekran ölçümü kontrol edildi. Fiziksel iPhone denenmedi.
