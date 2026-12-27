<!-- yazan: gemini-3.5-flash -->
[ÖNEM 2] Stadyum Dev Ekranları (Jumbotron) Canlı Yayın ve Skor Tabelası | KÖK satır 33099-33382 | Godot'da durum: yok | Stadyum içine yerleştirilen 4 adet 3D dev ekranda maç kamerasının canlı yayını, takım logoları, özel skor başlığı ve seçilen stadyum temasına (naimspor, mazlumsp, fehimspor, azatspor) göre ekran konumlandırması Godot'da oluşturulmuyor; stadyum atmosferi ve görsel detay kaybediliyor.
[ÖNEM 2] Sesli ve Anlatımlı Maç Özeti Video Kaydı / İndirme | KÖK satır 30109-30234 | Godot'da durum: yok | Tüm maç özetini sesli spiker/yorumcu anlatımıyla (`mespeak` sentezi) birleştirip video dosyası (WebM/MP4) olarak cihaza indirmeyi sağlayan "Özeti indir" / "Sesli video indir" (`ozetIndir`) özelliği Godot'da yoktur (Godot'da yalnızca tekil gol klip kaydı bulunmaktadır).
[ÖNEM 2] Ofsayt Tekrarında Kare Dondurma ve VAR Mesafe Bandı | KÖK satır 31685-31700 | Godot'da durum: farklı | Ofsayt pozisyonlarının tekrarında görüntünün pas anında dondurulması ve ekranda oyuncunun milimetrik ofsayt mesafesini gösteren VAR etiket bandı (`hud.gd` 265. satırda `pass` ile boş bırakıldığı için) ekrana çizilmiyor.
[ÖNEM 3] İnteraktif Çubuk Eksen Algılama Sihirbazı | KÖK satır 33602-33624 | Godot'da durum: yok | Standart dışı gamepad/kollar için çubuğu sırayla sağa ve yukarı iterek eksen yönlerini otomatik öğrenen 2 adımlı çubuk algılama sihirbazı (`kolCubukAlgila`) Godot `hud.gd` içinde bulunmuyor.

=== YALNIZCA TARAYICIYA ÖZGÜ ÖZELLİKLER ===
- KÖK satır 34163-34177 (`herZamanTamEkran`): Ekrana her dokunuşta tarayıcı Fullscreen API'sini tetikleme.
- KÖK satır 34314-34333 (`kolGeriKoruma`): Tarayıcı `history.pushState` ve `popstate` olaylarını dinleyerek mobil tarayıcı geri tuşunu duraklatma menüsüne bağlama.
- KÖK satır 34557-34653 (`devamKaydet`, `devamOku`): Sayfa yenilendiğinde veya sekme kapatıldığında maçı `localStorage` üzerine kaydedip tarayıcı yeniden açıldığında maça kaldığı yerden devam etme (`SAHA_DEVAM_ANAHTAR`).

KARAR: RET
