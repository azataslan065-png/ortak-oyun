<!-- yazan: gemini-4-helium -->
[ÖNEM 2] Renk aramasında büyük "İ" bozulması | KÖK 17426 | farklı (`scripts/renk_motoru.gd` `duz()` satır 11: `q.replace("İ", "i̇")`) | Godot'da `"İ"` harfi iki kod noktalı `"i\u0307"` (combining dot above) olarak değiştiriliyor ve sonraki Türkçe karakter temizleme adımı U+0307'yi silmiyor; "İnci", "İndigo", "İspanyol" gibi büyük İ ile yazılan renk adları sözlükte doğrudan eşleşmez.
[ÖNEM 2] Maç hazır şeridinde onay durumu kontrolü yok | KÖK 16888 | eksik (`scripts/menu.gd` `_serit_tazele()`) | KÖK `benimKayit.durum !== 'onayli'` iken şeridi göstermez; Godot yalnız `takimId` dolu mu diye baktığı için yönetici onayı bekleyen veya reddedilmiş kullanıcıya "maçın oynanmaya hazır" şeridi çıkıp lobiye girmeye çalışabilir.
[ÖNEM 3] Rakibi incele sahasında fotoğraf, ad sığdırma ve çakışma çözümü yok | KÖK 16371, 16411 | eksik (`scripts/menu_ek.gd` `Saha._draw()`) | Rakip saha kartlarında oyuncu fotoğrafı/baş harfi çizilmiyor; uzun soyadlarda yazı küçültme ve değen kartları ayırma yok.
[ÖNEM 3] Kadro kartında ceza türü simgesi yok | KÖK 17591 | farklı (`scripts/menu.gd` `KdKart._draw()`) | Sakat/sarı/kırmızı ayrımı yalnız renkli daire + maç sayısıyla yapılıyor; KÖK'teki simgeler (U+E9C6, U+E961, U+E962) çizilmiyor.
[ÖNEM 3] Rehberde eksik notlar ve tıklanamayan ilerleme noktaları | KÖK 16732, 16745, 16750, 16763 | eksik (`scripts/menu.gd` `REHBER`, `rehber_ac()`) | Saha Lirası sayfasında "Sezon sonu" maddesi, dokunmatik sayfasında "duran toplarda Pas/Şut" notu, maç kurallarında oyuncu değişikliğinin aynı oyun alanı ve yönetici hak sayısı bilgisi yok; alt ilerleme noktaları `Panel` olduğu için tıklanıp sayfa atlanamıyor.
[ÖNEM 3] Askı engeli pencere açılmadan çalışmıyor ve ayrıntı eksik | KÖK 16872, 18190 | farklı (`scripts/menu.gd` `_al_sor`, `_teklif_sor`, `_sat_sor`; `scripts/veri.gd` `satin_al`, `satisa_cikar`, `baslangic_cikar`, `artirma_teklif`) | Alım ve açık artırma teklifinde onay penceresi açıldıktan sonra reddediliyor; ret bildirimlerinde askı bitiş tarihi ve `a.not` yer almıyor (üst şeritte var).
[ÖNEM 3] Satış kilidi uyarısında ilan iptal önerisi yok | KÖK 17122 | eksik (`scripts/menu.gd` `_tr_sat()`) | Kadronda satıştaki oyuncu varken "ya da satıştaki bir oyuncunun ilanını iptal et" önerisi gösterilmiyor.
[ÖNEM 3] Duran top "Otomatik" satırında önerilen isim yok | KÖK 18080 | eksik (`scripts/menu.gd` `_duran_secici()`) | "Otomatik" seçeneğinde şu an kullanacak oyuncunun soyadı (`(şu an ...)`) yazmıyor.
[ÖNEM 3] Transferde Türkçe alfabetik sıralama farkı | KÖK 18130 | farklı (`scripts/menu.gd` `_tr_al_liste()`) | `localeCompare(..., 'tr')` yerine `naturalnocasecmp_to` kullanılıyor; Ç, Ğ, İ, Ö, Ş, Ü içeren adlarda sıralama sapabilir.
[ÖNEM 3] Boş transfer listesinde sahipli sayısı yok | KÖK 18387-18389 | eksik (`scripts/menu.gd` `_tr_al_liste()`) | Satışta oyuncu yokken "Havuzda okunan kayıt" yanında `sahipli` sayısı gösterilmiyor.
[ÖNEM 3] Açık artırma satırında "henüz teklif yok" eki yok | KÖK 18184 | eksik (`scripts/menu.gd` `_tr_al_liste()`) | Teklif gelmemiş açık artırmada yalnız başlangıç tutarı yazıyor.
[ÖNEM 3] Görevler sekmesinde lig bilgi satırı eksik, sezon ödülleri üstte | KÖK 16711-16714, 16815 | farklı (`scripts/menu.gd` `_lig_sayfa()`) | Görevler (`basarim`) alt sekmesinde `ek.lig_satiri(v)` çağrılmadan erken dönülüyor ve `ek.sezon_odulleri(v)` en altta değil en üstte gösteriliyor.
[ÖNEM 3] `_kd_ayir` kart küçültme yedeği yok | KÖK 17654-17684 | farklı (`scripts/menu.gd` `_kd_ayir()`) | 60 iterasyonda çakışma kalırsa KÖK'teki gibi kart boyutunu %10 küçültüp yeniden denemiyor (mevcut 412×524 sahada 66×86 kartlar normalde sığıyor).
[ÖNEM 3] "Tüm oyuncular" listesinde sabit yükseklik sınırı yok | KÖK 18001 | farklı (`scripts/menu.gd` `_tum_oyuncular()`) | Açıldığında kendi içinde 320 px kaydırmalı alan yerine sayfanın tamamını uzatıyor.
[ÖNEM 3] Şablon yükleme yerel `diz` ayarını güncellemiyor | KÖK 17963 | farklı (`scripts/menu.gd` `_sablon_yukle()`) | Kendi kadro varken sorun olmasa da yerel `ayarlar["diz"]` değeri şablonun dizilişiyle güncellenmiyor.

Geliştirici açıklamalarının koddan kontrolü:
- Doğrulandı: Lig/Arkadaş gizli (`GIZLI`); `menu_ek.gd` ve `renk_motoru.gd` özellikleri; `KdKart._draw` U+E956 satışta simgesi; oyuncu bilgi penceresi tüm satırlardan (`ekst.id`) açılıyor ve değer/alış/kâr-zarar/XP/hız-şut-pas/teklifler mevcut; satışta kadro yeri rozeti ve canlı sayaç (`_sayaclar`); ligde takım seçme kartı ve sezon ödüllerinin Görevler sekmesinde olması; `_sat_sor` ve `baslangic_cikar` askı kontrolü; `_tum_oyuncular` başlık dokunuşu (y < 64 px, kaydırma değil); satış listesinde etkin güç; küçük maç kartında saat ve `'Tarih yok'`; rakip analiz başlığında logo; `'+N takım daha'`; renk seçicinin değiştirilmeden kapatıldığında uygulamaması; `REHBER[3]` LB + B satırı; `_kd_ayir`.
- Kısmen doğrulandı / verilmedi: `satisKayit` KÖK 18278 ve Godot `veri.gd`'de aynı şekilde yazılıyor; ancak `sahaParaHareketleri` (KÖK 15142-15154) bu kesitte verilmedi. `_hrk_rekor` ve `dizilis_yerleri` yalnız işlev adları listesinde doğrulandı, gövdeleri verilmedi.

Verilmedi / Belirsiz:
- `main.gd` gövdesi verilmedi: `_hrk_rekor`, `dizilis_yerleri`, `_ekonomi_dongu` (satış/açık artırma zamanlayıcısı), `HRK`/`ANT`/`PEN` mantığı doğrulanamadı. Ayrıca listede KÖK 19130 `antKornerKose` ve KÖK 19109-19127 `isiSifirla`/`isiOrnekle`/`isiHaritaVeri` karşılıkları görünmüyor (`belirsiz`).
- `hizmet.gd` verilmedi: görev hesaplama, ödül alma ve günlük giriş ödülü mantığı.
- `assets/renkler.json` verilmedi: sözlük kapsamı.
- `formaGaleridenRenk` KÖK gövdesi verilmedi (KÖK 17367 sonrası kesilmiş); ayrıca `DisplayServer.file_dialog_show` mobil davranışı `belirsiz`.

Tarayıcıya özgü:
- `localStorage` (`ayarlar` ile değiştirilmiş), `document.fonts`, `ResizeObserver`, `MutationObserver`, `<input type="file">`.

KARAR: RET
