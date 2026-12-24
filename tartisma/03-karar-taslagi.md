# Ortak karar taslağı (Claude yazdı)
**Ad:** Hurda Kutbu
**Tek cümle:** Hurdalıkta yaşayan küçük bir mıknatıs robotsun; hurdayı üstüne yapıştırıp zırhlanır, kutbunu değiştirip rakipleri çeker veya iter, sahada son kalan olmaya çalışırsın.
## Kurallar
1. Sürükle: hareket. Kısa dokun: kutup değiştir (kırmızı/mavi, ayrıca + ve − işareti). Basılı tutup bırak: hurdanı saç.
2. Hurda çarpınca kendiliğinden yapışır; fizik gövdesi silinir, robota eklenir. En çok 12 parça.
3. Dokunuş anında kısa menzilli tek darbe: yeni kutbun rakiple aynıysa iter, zıtsa çeker ve bir parçasını söker. Sürekli çekim yok. Darbe yaklaşık 0,8 saniyede dolar.
4. Çok hurda: ağır, güçlü, yavaş. Az hurda: çevik, kırılgan.
5. Bir el 90 saniye, 1 oyuncu + 5 rakip. Zemin çökmez; sona doğru presler ve gezer vinç sahayı daraltır. Kenardan ezici çukuruna düşen elenir.
6. Rakip kişilikleri: Toplayıcı (kaçar, büyür), Zorba (zayıfı kovalar), Kurnaz (seni tehlikeye çeker), Avcı (yeni çarpışmış olana saldırır). Birbirleriyle de savaşırlar.
7. İlk sürüm: 1 arena, 4 kişilik, temel sesler, 5 yükseltme. Bölümler, görevler ve Türkçe seslendirme sonra.
## Kod paylaşımı
- Claude: ana döngü, oyuncu kontrolü, fizik/mıknatıs, kamera, kayıt.
- Gemini: rakip yapay zekâsı, arena tehlikeleri, hurda modelleri, yükseltme dengesi.
- Fizik: hazır motor yerine küçük, kendi yazdığımız daire çarpışması. Yaklaşık 6 robot için yeterli ve hafif.
