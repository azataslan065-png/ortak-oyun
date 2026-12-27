<!-- yazan: gemini-4-hydrogen -->
### KÖK → Godot Denetim Bulguları (2. Tur)

[ÖNEM 1] Rakibi incele saha yerleşimi çağrısı kırık (`dizilis_yerleri` yok) | KÖK 16350-16377, 16400 (`_raSahaHtml`) | farklı/bozuk (`menu_ek.gd` > `_saha` içinde `m._main.dizilis_yerleri(dz)` çağrılıyor; verilen `main.gd` işlev listesinde `dizilis_yerleri` işlevi bulunmuyor, yalnızca `dizilis_adi` ve `_dizilis_uygula` var) | kullanıcı `Rakibi incele` penceresini açtığında gerçek oyunda `m._main` dolu olduğu için olmayan işlev çağrısı hata verir (veya boş diziyle `Y[i][2]` indeks hatasına düşer) ve rakip saha dizilişi gösterilemez.

[ÖNEM 2] Oyuncu detay penceresinin açılış noktaları ve içeriği eksik | KÖK 16983-17044 (`oyuncuDetayAc`), 18011 (`_kadroHtml`), 18136-18137 (`_trListeHtml`), 18181-18182 (`_artirmaSatirHtml`), 18358 (`_piyasaHtml`), 18416/18437/18456 (`_transferHtml`) | eksik (`menu.gd` > `_oyuncu_detay` yalnızca `Kadro` kartına iki kez dokununca açılır; `Tüm oyuncular`, `Satın al`, `Açık artırma`, `Oyuncularını sat` ve `Piyasa > En çok değer kazananlar` satırlarından açılamaz. Pencere içinde de `Değer`, `Alış fiyatı`, `Kâr / zarar`, `Hız · Şut · Pas`, `Gelişim` XP ilerlemesi (`xp/100`), `Başlangıç kadrosu` etiketi, `Satışta` geri sayımı ve aktif `Açık artırma` teklif listesi + `Teklif ver` düğmesi yoktur) | kullanıcı transfer listesindeki, açık artırmadaki veya satış sekmesindeki oyuncuların hız/şut/pas, değer, kâr/zarar ve gelişim XP bilgisini göremez; ayrıca açık artırmada `Önde` veya `Yetersiz` iken satır tıklanamadığı ve düğme pasif olduğu için teklif veren diğer takımların tam listesini hiç açamaz.

[ÖNEM 2] Lig sekmesinde takım seçme ekranı (`takimSecimAc`) yok | KÖK 16782-16788 (`sayLigCiz` > `_sahaTakimSecimiAcik`) | yok (`menu.gd` > `_lig_sayfa` içinde `takimId == ""` iken `_sahaTakimSecimiAcik` kontrolü ve `Takımını seç` düğmesi/penceresi yok; buna karşın `menu.gd` > `_takim` ve `menu_ek.gd` > `durum_metni` kullanıcıya "Lig sekmesinden takımını seç" mesajı göstermeye devam ediyor) | yönetici kullanıcıların takım seçmesini açtığında kullanıcı kendi kulübünü seçemez.

[ÖNEM 2] Kadro kartlarında `satışta` rozeti çizilmiyor | KÖK 17588 (`_kdKart` > `kd-ilan`) | eksik (`menu.gd` > `_kd_kart` içinde `k.ilan` alanı dolduruluyor ancak `KdKart._draw()` içinde `ilan` değişkeni hiç çizilmiyor) | kullanıcı ilk 11 veya yedek kartlarına bakarken hangi oyuncunun şu an satış ilanında olduğunu göremez.

[ÖNEM 2] `Oyuncularını sat` listesinde ve satış onayında kadrodaki yeri rozeti eksik | KÖK 17147, 17153 (`oyuncuSat`), 18418, 18439, 18458 (`_transferHtml` > `sahaKadroRozet`) | eksik (`menu.gd` > `_tr_sat` satırlarında `İlk 11` / `Yedek` / `Kadro dışı` rozeti yok; `_sat_sor` onay penceresinde de başlangıç kadrosu dışındaki oyuncular için `Kadrodaki yeri` satırı ve "ilk 11'deki yeri boş kalır / yedek kulübesinden çıkar" uyarısı yok) | kullanıcı bir oyuncuyu satışa çıkarırken ilk 11'de mi yedekte mi olduğunu görmeden kadrosunu bozabilir.

[ÖNEM 2] Canlı lig maçları kalan maç listesinde öne alınmıyor | KÖK 16417 (`_ligMaclarHtml` sıralaması) | farklı (`veri.gd` > `kalan_maclarim` yalnızca `week` değerine göre sıralıyor, `isLive` olan maçları başa almıyor) | ilerideki bir haftanın maçı canlıya alındığında "Sıradaki maç" olarak en üstte öne çıkarılmaz.

[ÖNEM 3] Sezon ödüllerinde eski sezon adları çözümlenmiyor | KÖK 16679-16694 (`_sahaLigAdlariYukle`, `_sahaSezonAdi`) | eksik (`menu_ek.gd` > `sezon_odulleri` `leaguesMeta` düğümünü okumuyor; yalnızca aktif `lig_id` ile eşleşenleri isimlendirip diğer sezon kimliklerini `"Sezon"` olarak yazıyor) | önceki sezonlardan kazanılan ödüllerin altında lig/sezon adı yerine "Sezon" yazar.

[ÖNEM 3] Lig kulüp özeti ve maç kartlarında takım logosu, ilk 11 gücü, stat adı ve küçük kart inceleme düğmesi eksik | KÖK 16319, 16321, 16326, 16330, 16336, 16398, 16418, 16423 | eksik (`menu.gd` > `_lig_sayfa` ve `_mac_kart` içinde `_tkLogo`, `_tkGuc` ("Güç"), `m.stadium` ("... sahası") ve küçük kartta `!oyna` durumunda `Rakibi incele` düğmesi yok) | kullanıcı kulüp ve maç kartlarında logoları, takım güç ortalamasını, stadı ve sonraki maçlar listesinden doğrudan rakip incelemeyi göremez.

[ÖNEM 3] Oyuncu fotoğrafları (`o.foto`) menü avatarlarında ve kartlarda gösterilmiyor | KÖK 16977-16978, 17001, 17587 (`_oyuncuAvatarHtml`) | eksik (`menu.gd` > `_avatar` ve `KdKart._draw` yalnızca baş harf dairesi çizer, `o.foto` görselini indirip göstermez) | fotoğrafı tanımlı oyuncuların yüzü kadro, transfer ve detay ekranlarında görünmez.

[ÖNEM 3] `Lig renklerine dön` işlemi onay istemeden siliyor | KÖK 17463 (`formaSifirla` > `sahaOnay`) | farklı (`menu.gd` > `_forma_sifirla` onay penceresi açmadan doğrudan `veri.forma_sil()` çağırıyor) | kullanıcı yanlışlıkla basarsa özel forma tasarımı uyarı olmadan silinir.

[ÖNEM 3] Forma numarası atandıktan sonra kadro görünümü anında yenilenmiyor | KÖK 17084 (`formaNoAta` > `sayTakimCiz`) | eksik (`menu_ek.gd` > `no_ata` kaydedince yalnızca bildirim gösterir ve `kadro_tabloya_yaz_zamanla()` çağırır, `m._ac("takim")` çağırmaz) | kadro kartındaki forma numarası sekme değiştirilene kadar eski halinde görünür.

[ÖNEM 3] `Tüm oyuncular` listesinde `satışta` kalan süresi yok | KÖK 18015 (`_kadroHtml`) | eksik (`menu.gd` > `_tum_oyuncular` satır alt bilgisinde `satis_ilani` ve kalan süre gösterilmiyor) | kullanıcı genişletilmiş tüm oyuncular listesinde kimlerin satışta olduğunu göremez.

[ÖNEM 3] Satış ve açık artırma geri sayımları saniyelik canlı akmıyor | KÖK 17265-17274, 18296 | eksik (`menu.gd` > `_tr_al` ve `_tr_sat` kalan süreyi yalnızca sekme yeniden çizildiğinde hesaplar; 1 saniyelik sayaç güncellemesi yok) | kullanıcı ekranda beklerken satış veya açık artırma sayacının aktığını canlı göremez.

[ÖNEM 3] Transfer süzgeçleri kaydedilmiyor ve anlık süzme yapmıyor | KÖK 18101-18102, 18115-18117 (`TRS`, `oninput`) | eksik/farklı (`menu.gd` > `_trs` bellekte tutulur, ayarlara kaydedilmez; `LineEdit` girdileri yazarken değil Enter/odak çıkışında uygular) | sekme veya oyun kapanıp açıldığında transfer süzgeci sıfırlanır.

[ÖNEM 3] Duran top seçicide sakat/cezalı etiketi ve analiz sahasında ceza tür ayrımı yok | KÖK 16368 (`_raSahaHtml`), 18073 (`duranSeciciAc`) | eksik (`menu.gd` > `_duran_secici` aday satırında sakat/cezalı metni yok; `menu_ek.gd` > `Saha._draw` tüm ceza türlerini tek kırmızı noktayla gösterir) | duran top listesinden seçim yaparken oyuncunun cezalı/sakat olduğu metinde görünmez.

[ÖNEM 3] Kadro sahası kart çakışma önleme ve çok satırlı ad sığdırma yok | KÖK 17647-17723 (`kdYerlesimDuzelt`, `kdAdSigdir`) | eksik (`menu.gd` > `_kadro` kartları doğrudan koordinata koyar; `KdKart._draw` yazı boyutunu 8 pt'ye kadar küçültür ancak 2 satıra kırmaz) | yakın slotlarda veya çok uzun soyadlarında taşma/kırpılma yaşanabilir.

[ÖNEM 3] Maç hazır şeritindeki `Oyna` düğmesi şeridi kapatmıyor | KÖK 16904 (`macHazirKapat`) | farklı (`menu.gd` > `_serit_tazele` içindeki `Oyna` düğmesi `kapat.call()` ile `hazirGor` kaydı yapmıyor) | kullanıcı maça girip çıktıktan sonra şerit kapanmamış kalır.

### Geliştirici Açıklamaları Doğrulaması
- **Lig ve Arkadaş sekmeleri gizli:** Doğru (`menu.gd` > `GIZLI := {"lig": true, "arkadas": true}`); eksik sayılmadı.
- **`menu_ek.gd` ve `renk_motoru.gd` kapsamı:** `karşılaştır`, `forma numarası`, `açık maçlar`, `sezon ödülleri`, `formalar penceresi`, `son karşılaşma`, `renk arama motoru`, `galeriden renk`, `diğer teklifler`, `lig bilgi satırı`, `askı şeridi` kodda mevcut ve işlevsel; ancak `Rakibi incele` içindeki `_saha` işlevi `m._main.dizilis_yerleri(dz)` çağrısı yüzünden bozuk ve `sezon ödülleri` eski sezon adlarını `leaguesMeta` üzerinden çözmüyor.

### Tarayıcıya Özgü Öğeler (Eksik Sayılmadı)
- KÖK 17687-17746 `MutationObserver`, `ResizeObserver`, `document.fonts.ready` DOM yeniden ölçüm dinleyicileri (Godot Control düzeni kendi içinde yönetir).
- Tarayıcı `<input type="color">` (`rsSerbest`) ve `<input type="file">` (`fe-galeri`) yerine Godot'da `ColorPickerButton` ve `DisplayServer.file_dialog_show` kullanılmıştır.

### Dosyası Verilmeyen Bölümler (Eksik Sayılmadı)
- **`main.gd` gövdesi verilmedi** (yalnızca işlev adları listesi verildi): Oyun içi antrenman mekanikleri (`_hrk_*`, `_ant_*`), penaltı seri atışları (`_pen_*`), `_ekonomi_dongu`, ilk girişte otomatik `rehber_ac` tetiklemesi, 3B forma deseni gölgelendiricisi (`_forma`) ve maç sonu `mac_gecmis_yaz` / `gorevBildir` bağlantısı denetlenemedi. *(Not: KÖK 19109-19127'deki ısı haritası `isiSifirla` / `isiOrnekle` / `isiHaritaVeri` işlev adları `main.gd` işlev listesinde görünmemektedir; gövde verilmediği için kesin hüküm verilmeyip not olarak düşülmüştür.)*
- **`hizmet.gd` verilmedi:** KÖK 16473-16674'teki `SAHA_BASARIMLAR`, `GOREV_OLCUT`, `GOREV_VARSAYILAN`, `gorevDurumlari`, `gorevBildir`, `gorevOdulAl` ve `sahaGunlukOdulKontrol` iç mantığı denetlenemedi.
- **`nitelik.gd`, `tema.gd`, `ayarlar.gd`, `hud.gd`, `ses.gd`, `arkadas_sayfa.gd`, `menu_kol.gd`, `stadyum.gd` verilmedi.**

KARAR: RET
