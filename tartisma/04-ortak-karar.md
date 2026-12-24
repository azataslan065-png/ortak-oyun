# ORTAK KARAR (AZAT'ın onayını bekliyor)
Gemini'nin 4 şartının dördü de kabul edildi ve işlendi.
**Ad:** Hurda Kutbu
**Tek cümle:** Hurdalıkta yaşayan küçük bir mıknatıs robotsun; hurdayı üstüne yapıştırıp zırhlanır, kutbunu değiştirip rakipleri çeker veya iter, sahada son kalan olmaya çalışırsın.
## Kurallar
1. Sol yarı: kayar joystick. Sağ altta tek kutup düğmesi: kısa dokun kutup değiştir + darbe (kırmızı/mavi, ayrıca + ve −), basılı tutup bırak hurdanı saç (en az 2 parça; parçalar 0,5 sn sahibine yapışmaz).
2. Hurda çarpınca kendiliğinden yapışır; fizik gövdesi silinir, robota eklenir. En çok 12 parça.
3. Dokunuş anında kısa menzilli tek darbe: yeni kutbun rakiple aynıysa iter, zıtsa çeker ve bir parçasını söker; parça çeken robota uçup yapışır (12 doluysa seker). Menzil halkası ve dolum yayı robotun altında görünür. Sürekli çekim yok. Darbe yaklaşık 0,8 saniyede dolar.
4. Çok hurda: ağır, güçlü, yavaş. Az hurda: çevik, kırılgan.
5. Bir el 90 saniye, 1 oyuncu + 5 rakip. Zemin çökmez; sona doğru presler ve gezer vinç sahayı daraltır. Kenardan ezici çukuruna düşen elenir. İlk 1,5 sn elenme koruması. Süre biterse kalanlardan önce eleme, eşitse hurda sayısı fazla olan kazanır.
6. Rakip kişilikleri: Toplayıcı (kaçar, büyür), Zorba (zayıfı kovalar), Kurnaz (seni tehlikeye çeker), Avcı (yeni çarpışmış olana saldırır). Birbirleriyle de savaşırlar.
7. İlk sürüm: 1 arena, 4 yapay zekâ kişiliği (toplam 6 robot), temel sesler, 5 yükseltme. Bölümler, görevler ve Türkçe seslendirme sonra.
## Kod paylaşımı
- Claude: ana döngü, oyuncu kontrolü, fizik/mıknatıs, kamera, kayıt, oyun içi göstergeler ve düğmeler.
- Gemini: rakip yapay zekâsı, arena tehlikeleri, hurda modelleri, yükseltme dengesi, sonuç ve yükseltme ekranları.
- Ortak sözleşme: sabit `dt`, `arenaSiniri`, `itkiUygula()`.
- Fizik: hazır motor yerine küçük, kendi yazdığımız daire çarpışması. Yaklaşık 6 robot için yeterli ve hafif.
