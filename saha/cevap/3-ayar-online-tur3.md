<!-- yazan: gemini-4-helium -->
### Geliştiricinin (Claude) açıklamalarının kod doğrulaması

- **Lig ve Arkadaş sekmeleri gizli:** Doğru (`menu.gd`: `const GIZLI := {"lig": true, "arkadas": true}`). Eksik sayılmadı.
- **Hidden / açılmayan bölümler:** Eksik sayılmadı.
- **Klavye, formalar, kol ayarları, hızlı mesaj, karşılıklı duraklatma, çevrimiçi yazımı:** Büyük ölçüde doğru (`menu_ek.gd`, `menu_kol.gd`, `ag_ekran.gd`, `hizmet.gd _aktif_yaz`). Küçük farklar aşağıda listelendi.
- **Davet bağlantısı (`kod_ayikla`):** Kısmen doğru. Oda alanında bağlantı/numara ayıklama var (`arkadas_sayfa.gd kod_ayikla`), fakat turnuva kodu alanında (`max_length = 6`) yok ve açılışta `?oda=` / `?turnuva=` otomatik girişi yok.
- **`yeniHareket` / `yeniSurus`:** Tek motor olduğu için eksik sayılmadı.
- **Spiker sesi İndir/Hazır:** Doğru (`menu.gd` içinde `kayit_durum()`, `kayit_indir()`, `_indirme_izle()`; `ses.gd` verilmedi). Alt durum metni farklı (ÖNEM 3).
- **Ağ kalitesi çubuğu ve paket alanları:** Kalite formülü doğru (`ag_olay.gd`). Paketlerde `frozen` yok; `sp` ve `hf` yerine `so` içinde `sp` ve `is` kullanılıyor.
- **Ortak olaylar (`ag_olay.gd`):** Doğru (`s`, `sp`, `m`, `gm`, `gb`, `dg`, `kr`, `kg`, `is`, `tek` tümü `_uygula` içinde var).
- **Konuk `uzun`, `kal`, `tgec`, `kay`, `mud`:** **Yanlış/Eksik.** `main.gd _ag_konuk_girdi` `tgec` gönderiyor ama yöneten tarafındaki `main.gd _uzak_oyuncu` **`tgec` sayacını hiç okumuyor ve işlemiyor.** `hud.gd` verilmediği için kolun `ara`/`bec` bağlaması doğrulanamadı.
- **Tekrar ofsayt çizgisi (`tk.o`):** Doğru; VAR yayınında `vy.c` gönderiliyor (`main.gd _ag_host_adim`). Gol tekrarında bilinçli fark olarak not edildi.
- **`simHost`:** **Kodla çelişiyor.** `main.gd oda_baslat()` hâlâ `simHost: "konuk" if kp > sp + 40 else "sahip"` yazıyor ve `ag_mac_baslat()` `# GÜÇLÜ CİHAZ YÖNETİR` yorumuyla `simHost`'u okuyor; pratikte `const CIHAZ_PUAN := 60` sabit olduğu için her zaman sahip yönetiyor, yani KÖK'teki gerçek cihaz güç ölçümü yok.
- **`sahipKadro` / `konukKadro` ve `if-match: null_etag`:** Doğru (`main.gd oda_olustur`, `oda_gir`, `ag_mac_baslat`).

---

### Bulgular

[ÖNEM 2] Konuğun "Tekrarı Geç" (`tgec`) eylemi yönetende işlenmiyor | KÖK 20929 | farklı/eksik (`main.gd _ag_konuk_girdi` `n["tgec"]` gönderiyor, ama `main.gd _uzak_oyuncu` içinde `tgec` hiç okunmuyor) | Konuk "Tekrarı Geç"e bassa da tekrar/gol töreni yönetende geçilmiyor; konuk kendi düğmesini gizlediği halde tekrar bitene kadar bekliyor.

[ÖNEM 2] Maç sırasında tüm oda düğümü dinlenmeye devam ediyor (belirsiz — `canli.gd` verilmedi) | KÖK 20166-20187 (`ODA_MAC_ALANLAR`) | farklı (`main.gd _oda_dinlemeye_basla` maç başladığında `_oda_dinle`'yi kapatmıyor; `sahaOdalar/<kod>` altındaki `net/durum` ve `net/girdi` her 50-80 ms değiştiği halde tüm oda dinlenip `v2.erase("net")` ile ayıklanıyor) | Gereksiz ağ trafiği, cihaz ısınması ve kopma/gecikme riski artar.

[ÖNEM 2] Turnuva davet bağlantısı yapıştırıldığında ayıklanmıyor | KÖK 19811-19834 (`davetLinkIsle`, `?turnuva=`) | eksik (`arkadas_sayfa.gd _turnuva` içinde `le := _girdi("T-1234", 6)` yalnızca 6 karakter kabul ediyor; `arkadas.gd paylas` tam URL kopyalıyor) | Kullanıcı WhatsApp'tan gelen turnuva davet bağlantısını yapıştırınca kesiliyor ve turnuvaya katılamıyor (Arkadaş sekmesi şu an gizli, açıldığında etkili).

[ÖNEM 2] Cihaz güç puanı ölçümü ve güçlü cihazın maçı yönetmesi yok | KÖK 19578-19583 (`_cihazGucPuani`), 20254 (`odaBaslat`) | eksik (`main.gd` içinde `const CIHAZ_PUAN := 60` sabit; `oda_baslat` ve `ag_mac_baslat` hâlâ `simHost` okusa da pratikte hep odayı kuran yönetiyor) | Zayıf bir telefon oda kurduğunda güçlü rakip cihazın simülasyonu devralması özelliği kaybediliyor; performans sorunu yaşanabiliyor.

[ÖNEM 3] Konukta süre dolunca yedek maç bitiş kontrolü yok (belirsiz — `_konuk_adim` verilmedi) | KÖK 20319-20321 (`odaBaglantiKontrol`: `sure-doldu`) | eksik (`main.gd _bag_adim` içinde yok) | Son saniyelerde yönetenden paket kesilirse konuk 120 sn hükmen sayacını beklemek zorunda kalabilir.

[ÖNEM 3] Konukta `odaVeri.son` alanından yedek maç bitişi yok (belirsiz — `_konuk_adim` verilmedi) | KÖK 20216-20218 (`odaKonukBitir('oda-kaydi')`) | eksik (`main.gd _oda_isle` içinde `son` kontrolü yok) | Bitiş durum paketi kaçarsa konuk maç sonu ekranına yedek yoldan düşmeyebilir.

[ÖNEM 3] Kopma uyarısı kutusu maç bittiğinde kendiliğinden kaldırılmıyor | KÖK 20316 (`odaBaglantiKontrol`: `bitti` ise `koptuKutu.remove()`) | farklı (`main.gd _bag_adim` `durum == "bitti"` olunca `return false` ediyor ama `_bag.kutu.queue_free()` çağırmıyor) | `_bag_durdur()` çağrılana kadar kopma penceresi ekran üzerinde kalabilir.

[ÖNEM 3] Gol tekrarında ofsayt çizgisi ve fark bandı yok | KÖK 20812, 21177-21187 (`tk.o`, `_knOfsG`, `varBantGoster('OFSAYT', ...)`) | farklı (Godot'da `vy.c` ile yalnız VAR yayınında gösteriliyor) | Normal gol tekrarında ofsayt çizgisi ve `"Fark X.XX m"` bandı görünmüyor.

[ÖNEM 3] Durum paketinde `frozen` alanı yok (belirsiz — `_konuk_adim` verilmedi) | KÖK 20793 (`frozen`) | eksik (`main.gd _ag_host_adim` içinde `frozen` alanı yok) | Konuk tarafındaki duraklama/tahmin bastırma mantığı yalnızca diğer alanlara (`duran`, `tk`, `tr`, `vg`) kalıyor.

[ÖNEM 3] `odaNetDurumYaz` 2 sn ağ bekleme kilidi / `ODA_AG.atlanan` yok (belirsiz — `canli.gd` verilmedi) | KÖK 20771 (`odaNetDurumYaz._bekle`) | farklı (`main.gd _ag_host_adim` yalnız 80 ms / 500 ms zamanlayıcı kullanıyor) | Ağ yavaşladığında eski durum yazımlarının üst üste binip birikme ihtimali doğabilir.

[ÖNEM 3] `oda_gir` / `_gir_ekrani` "Oda aranıyor…" mesajı ekranda görünmüyor | KÖK 20073, 20138 | farklı (`arkadas_sayfa.gd` içinde `mesaj = "Oda aranıyor…"` atanıp `await ana.oda_gir(...)` bitene kadar `M._ac("arkadas")` çağrılmıyor) | Kullanıcı odaya girerken arama durumunu göremiyor.

[ÖNEM 3] Oda numarası alanına otomatik odaklanma yok | KÖK 20075 (`odaKodGirdi.focus()`) | eksik (`arkadas_sayfa.gd _gir_ekrani`) | Kullanıcı ek dokunuşla giriş alanına odaklanmak zorunda kalıyor.

[ÖNEM 3] Çevrimiçi durum için `onDisconnect().remove()` yok | KÖK 19629 (`cevrimiciBasla`) | eksik (`hizmet.gd _aktif_yaz` yalnızca duraklama/çıkışta siliyor; REST/SSE nedeniyle `onDisconnect` yok) | Uygulama çökerse veya zorla kapatılırsa kullanıcı 180 sn boyunca çevrimiçi görünebilir.

[ÖNEM 3] Arkadaşlık istekleri ayrı başlık/sayaç kutusunda değil | KÖK 19665-19668 (`Arkadaşlık istekleri (N)`) | farklı (`arkadas_sayfa.gd _liste` aynı kartta farklı zeminle gösteriyor) | Çok istek geldiğinde liste görsel olarak daha zor ayrışıyor.

[ÖNEM 3] Karşılıklı istekte ve davet+istek şeridinde küçük metin/gösterim farkı | KÖK 19735, 19708-19715, 19783-19787 | farklı (`arkadas.gd istek_yanit` her zaman `"artık arkadaşsınız"` diyor; `_serit_ciz` davet ve isteği aynı anda göstermiyor) | Davet varken gelen arkadaşlık isteği davet kapanana dek görünmüyor; küçük metin farkı.

[ÖNEM 3] Sistem paylaşım menüsü yerine doğrudan WhatsApp açılıyor | KÖK 19818 (`navigator.share`) | farklı (`arkadas.gd paylas` panoya kopyalayıp doğrudan `wa.me` açıyor) | Kullanıcı WhatsApp dışındaki bir uygulamaya tek dokunuşla paylaşamıyor.

[ÖNEM 3] Forma seçim ekranında konuk tarafı, maç içi uygulama ve tanımsız forma kilidi farkı | KÖK 19353-19363, 19370, 19383 | farklı (`menu_ek.gd _forma_ic` her zaman `veri.kayit.takimId` alıyor; `ev`/`dep` devre dışı kalma durumu ve uyarı metni yok; "Tamam" sonrası maç içi `takimUygula` çağrısı yok) | Çevrimiçi maçta konuk önizlemesi ters görünebilir; tanımsız formada otomatik dışında seçenek açık görünür.

[ÖNEM 3] Spiker sesi durum metni ayrıntısı daha kısa | KÖK 19423-19432 (`spkSesDurumYazi`: `~30 MB`, cihazdan yükleme bilgisi) | farklı (`menu.gd` `"%d / %d kayıt cihazda"` yazıyor) | Kullanıcı indirme boyutunu (~30 MB) ve hata nedenini göremiyor.

[ÖNEM 3] Bağlı konsol kolunda tuş sayısı bilgisi yok | KÖK 19551 (`kolAyarShellCiz`: `<N> tuş`) | eksik (`menu_kol.gd ozet` yalnız kol adını yazıyor) | Küçük bilgi kaybı.

[ÖNEM 3] "Destek" kartı yerine "Hesap" kartı altında "Geri bildirim gönder" | KÖK 19320-19324 | farklı (`menu.gd`) | Görsel düzen farkı.

[ÖNEM 3] Kopma kutusunda geri dönüş açıklaması eksik | KÖK 20337 (`uygulamayı yeniden açarsa maç kaldığı yerden sürer`) | farklı (`main.gd _bag_adim` yalnız `"Geri bağlanması bekleniyor"` yazıyor) | Kullanıcı geri dönüş mekanizmasını mesajda görmüyor.

[ÖNEM 3] Uzak oyuncuda oyun içi eylemler `if/elif` ile tek seferde biri işleniyor ve duran top `uzun`/`ara`/`st` geçmiyor | KÖK 20919-20928 (`odaUzakEylemIsle`) | farklı (`main.gd _uzak_oyuncu` `toplu` dalında `if/elif` kullanıyor; `durum != "oyun"` dalında `uzun`, `ara` ve `st` geçirmiyor) | Aynı pakette iki eylem gelirse ikincisi atlanır; konuk duran topta `uzun` veya özel şut türü kullanamaz.

[ÖNEM 3] Konuk oyuncu değişikliğinde yerel hak/yedek geri alınmıyor ve tek slotlu `dg` | KÖK 20925-20926 | farklı (`main.gd konuk_degisim` yöneten onayı beklemeden `deg_hak[-1] -= 1; yedekler[-1].erase(y)` yapıyor) | Yöneten değişikliği reddederse ya da arka arkaya iki istek gönderilirse konuğun yerel listesi tutarsız kalabilir.

[ÖNEM 3] `ag_mac_baslat` içinde `window._sahaArkadasSureDk` önceliği yok | KÖK 20450 | farklı (`main.gd` yalnız `oda.get("sureDk", ...)`) | Küçük fark.

[ÖNEM 3] Ayarlar "Grafik" alt metni farklı | KÖK 19327 | farklı (`menu.gd` `"Gölge ve kenar yumuşatma kalitesi"` + ek `"Otomatik kalite"` ve `"FPS göstergesi"`) | Açıklama metni ve ek ayar farkı.

---

### Dosyası verilmeyenler (doğrulanamadı)

- `ses.gd` — `kayit_durum`, `kayit_indir`, `uzak_ses`, `uzak_soz`, `gol_muzik` iç işleyişi.
- `hud.gd` — kolun `ara`/`bec` tuşlarının `kay`/`mud` düğmelerine bağlandığı iddia edilen `_bas` fonksiyonu, `ag_cubuk` çizimi.
- `main.gd _konuk_adim`, `_mac_sonu_kayit`, `_pas_manuel` gövdeleri — konuğun `duran` (`ODA_DURAN_AD`), `konukTorenBilgi`, `frozen`, `odaVeri.son` yedek bitişi, `sure-doldu` bitişi, `turnuvaSonucYaz` ve `dereceliMacSonu` çağrıları, `_kurtar_adim` çağrısı.
- `canli.gd` — SSE akışında `_oda_dinle` trafiği ve ardışık yazımlarda bekleme/sıralama davranışı.
- `veri.gd` — `kadro_tabloya_yaz_zamanla`, `sahaBosKadroOnar` (girişte boş başlangıç kadrosu onarımı).
- `mv.gd` — kurtarma kaydında `sutlar` verisinin karşılığı (`mv.sakla()` / `mv.yukle()`).
- KÖK `_tusAyarHtml` — klavye tuş listesinin birebir karşılaştırması.

---

### Yalnızca tarayıcıya özgü olanlar (ayrı kısa liste)

- `location.search` / `history.replaceState` ile URL'den davet bağlantısı (`?oda=` / `?turnuva=`) otomatik okuma ve temizleme (KÖK 19811, 19825).
- `tamEkran` / `fullscreenchange` / `webkitfullscreenchange` API (KÖK 19485-19499).
- `pagehide` olayı ile çevrimiçi kaydı silme (KÖK 19633).
- `navigator.hardwareConcurrency`, `navigator.deviceMemory` ve `navigator.getGamepads()` tarayıcı API'leri (KÖK 19545, 19580).
- `navigator.clipboard` / `navigator.share` tarayıcı API'leri (KÖK 19817-19818).

KARAR: RET
