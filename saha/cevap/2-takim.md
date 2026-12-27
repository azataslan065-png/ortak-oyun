<!-- yazan: gemini-3.6-flash -->
[ÖNEM 1] Rakip Analiz Modalı (Opponent Analysis) | KÖK 16378-16413 | yok | Rakip takımın ilk 11 dizilişini, güç ortalamasını, en güçlü 3 oyuncusunu, cezalı/sakat listesini, yedeklerini ve son maç istatistiklerini inceleme imkanını kaybediyor.
[ÖNEM 1] Forma Numarası Atama (Shirt Number Assignment) | KÖK 17054-17087 | eksik | Oyuncu detay ekranında 1-99 arası forma numarası yazıp takımdaki çakışma kontrolleriyle oyuncuya numara atama özelliğini kaybediyor (numara Godot'da sadece okunabilir duruyor).
[ÖNEM 1] Oyuncu Karşılaştırma Modalı (Player Comparison Tool) | KÖK 18139, 18300-18324 | yok | Transfer pazarında satıştaki oyuncuyu kendi kadrosundaki aynı mevkiinin en güçlü oyuncusuyla güç, ortalama puan ve değer bakımından yan yana karşılaştırma butonunu ve penceresini kaybediyor.
[ÖNEM 1] Açık Maçlar Kartı (Open Unowned Matches) | KÖK 16830-16846 | yok | Yöneticinin canlıya aldığı sahipsiz takımların maçlarını Lig sekmesinde görüp ev sahibi veya deplasman olarak maça girme imkanını kaybediyor.
[ÖNEM 2] Sezon Ödüllerim Dökümü (Season Rewards History) | KÖK 16695-16702 | yok | Lig > Görevler sekmesinde geçmiş lig sezonlarından kazandığı derece ödüllerinin ve kazanılan SL miktarlarının dökümünü göremiyor.
[ÖNEM 2] Maç Kartında Formalar Butonu (Kits Button on Match Card) | KÖK 16340 | yok | Lig fikstüründeki büyük maç kartında maça girmeden önce forma seçim penceresini doğrudan açan "Formalar" butonunu kaybediyor.
[ÖNEM 2] Son Karşılaşma Skoru Gösterimi (Last Match Result) | KÖK 16332, 16337 | yok | Fikstürdeki büyük maç kartında iki takım arasında oynanan son karşılaşmanın skor bilgisini göremiyor.
[ÖNEM 2] Renk Arama Motoru ve Premium Ton Seçimi (Color Search & Premium Tones) | KÖK 17400-17446 | eksik | Forma tasarımında Türkçe renk adı arama ("gece mavisi", "bordo"), renk kategorileri, RGB kodları ve parıltılı "Premium ton" seçeneğini kaybediyor.
[ÖNEM 2] Açık Artırmada Diğer Teklifler Özeti (Other Bidders Summary) | KÖK 18185 | eksik | Transfer listesindeki açık artırmalı oyuncu kartında en yüksek teklif dışındaki diğer teklif veren takımların özet satırını göremiyor.
[ÖNEM 2] Antrenman Rekor Takibi (Training High Scores) | KÖK 18909, 18922, 18935, 18943, 18964 | eksik | Beceri ve top sürme antrenmanlarında (şut isabeti, kafa vuruşu, slalom vb.) kişisel en iyi derece/puan takibini ve ekranda gösterimini kaybediyor.
[ÖNEM 3] Askı Durumu Uyarı Şeridi (Account Suspension Banner) | KÖK 16875-16884 | yok | Hesabı askıya alındığında ekranın üstünde beliren kalıcı uyarı şeridini, bitiş süresini ve gerekçe notunu göremiyor.
[ÖNEM 3] Lig Teşhis Bilgisi Satırı (League Diagnostics Line) | KÖK 16851-16862 | yok | Lig sekmesinin altında toplam maç, onaylı maç sayısı ve lig adı bilgisini içeren alt teşhis satırını göremiyor.
[ÖNEM 3] Forma Editöründe Görsel Yükleme (Kit Editor File Upload) | KÖK 17367 | yok | Forma editöründe cihazdan özel logo/desen görsel dosyası yükleme butonunu kaybediyor.
[ÖNEM 3] Maç İçi Isı Haritası Veri Toplama (Heatmap Data Sampling) | KÖK 19109-19127 | yok | Maç boyunca oyuncu konumlarından 24x16 ızgara üzerinde ısı haritası verisi toplanması mekanizmasını kaybediyor.

=== TARAYICIYA ÖZGÜ ÖZELLİKLER (Motor Değişimi Kapsamı Dışında) ===
- Tarayıcı `localStorage` veri saklama API'si (Godot tarafında `ConfigFile` ve `user://` JSON dosyalarına taşınmıştır).
- DOM `MutationObserver`, `ResizeObserver` ve `requestAnimationFrame` zamanlayıcıları (Godot `Control` düzen motoru ve `process` döngüsü ile karşılanmaktadır).
- HTML5 `<input type="file">` yerel dosya seçici API'si.

KARAR: RET
