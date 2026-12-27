<!-- yazan: gemini-4-helium -->
### 1. 4. Tur Maddelerinin Tek Tek Kontrolü

#### HESAP (`1-hesap-tur4.md`)
- **[ÖNEM 2] 15 sn'lik yenilemenin açık formu/klavyeyi sıfırlaması — ÇÖZÜLDÜ (yeni kenar hata var)**  
  `main.gd:1930` `menu.tazele_sessiz()` çağırıyor; `menu.gd:152-158` `gui_is_dragging()`, `MOUSE_BUTTON_LEFT`, `_mesgul`, odak `LineEdit`/`TextEdit` ise ve `str([veri.kayit, veri.havuz, veri.durum]).hash()` değişmediyse yenileme yapmıyor. *Ancak `tazele_arka()` yolu `has_meta("onay_acik")` kontrolünü atlıyor (Bölüm 3'te ÖNEM 2 olarak açıldı).*
- **[ÖNEM 2] `kullanicilar` ve `oyuncuHavuzu` 401/403 okuma reddi — ÇÖZÜLDÜ**  
  `veri.gd:551, 555` `_son_http in [401, 403]` durumunda `hata_tur = "okuma"` atıyor; `menu_ek.gd:97` artık `v.durum == "cevrimdisi"` şartı olmadan `if v.hata_tur == "okuma":` ile uyarı şeridini gösteriyor.
- **[ÖNEM 2] `google_ad` çıkışta sıfırlanmıyor / taze girişte güncellenmiyor — ÇÖZÜLDÜ**  
  `veri.gd:341` (`cikis`) `google_ad = null; hata_tur = ""; kayit_yuklendi = false` yapıyor; `veri.gd:279` (`_hesap_ac`) sonunda `await hesap_bak()` çağrılıyor.
- **[ÖNEM 3] Kaldırılan arka plan/logo `""` ise önbellek silinmiyor — ÇÖZÜLMEDİ** (`gorsel_guncelle` bu farkta yok).
- **[ÖNEM 3] `lig_tazele()` başlangıç/lig değişimi kenar durumları (`_taze_fz`, `matches` null, `sahaHakem`/`referee`) — ÇÖZÜLMEDİ** (bu farkta yok).
- **[ÖNEM 3] Bakım tanısı eksik alanlar / `has_meta("tani")` sıfırlanmaması — ÇÖZÜLMEDİ** (`bakim.gd` bu farkta yok).
- **[ÖNEM 3] Giriş güncelleme şeridinde `_min.mesaj` — ÇÖZÜLMEDİ** (`uyari.gd` bu farkta yok).
- **[ÖNEM 3] Avatar baş harflerinde Türkçe `i → İ` — ÇÖZÜLMEDİ** (bu farkta `giris.gd`/`menu.gd` avatar dönüşümü yok).
- **[ÖNEM 3] Geri bildirim medya yükleme farkları (60/15 MB sınır, video küçük resmi, WebM süre, doğrudan yedek) — ÇÖZÜLMEDİ**.
- **[ÖNEM 3] Takım seçimi 412 yarış mesajı ve "Sonra seç" düğmesi — ÇÖZÜLMEDİ**.
- **[ÖNEM 3] Oyuncu satın alma onay kartında görsel — ÇÖZÜLMEDİ**.
- **[ÖNEM 3] `sahaAktif` `onDisconnect` kaydı — ÇÖZÜLMEDİ**.
- **[ÖNEM 3] Başarısız satın alma teşhis kaydı ve `_dalKaydi` — ÇÖZÜLMEDİ**.

#### TAKIM (`2-takim-tur4.md`)
- **[ÖNEM 2] Renk aramasında büyük "İ" bozulması — ÇÖZÜLDÜ**  
  `renk_motoru.gd:12`: `q = q.replace("İ", "i").to_lower().strip_edges()` (tek kod noktalı `"i"`).
- **[ÖNEM 2] Maç hazır şeridinde onay durumu kontrolü — ÇÖZÜLDÜ**  
  `menu.gd:88`: `if ben == "" or String(veri.kayit.get("durum", "")) != "onayli": return`.
- **[ÖNEM 3] Kalan 13 madde — ÇÖZÜLMEDİ** (rakibi incele sahası, ceza türü simgesi, rehber notları ve tıklanabilir noktalar, askı engeli pencere öncesi/ayrıntı, satış kilidi ilan iptal önerisi, duran top "Otomatik" ismi, Türkçe alfabetik sıralama, boş transfer listesinde `sahipli` sayısı, açık artırmada "henüz teklif yok", Görevler sekmesi lig bilgi satırı/sırası, `_kd_ayir` %10 küçültme yedeği, "Tüm oyuncular" 320 px kaydırma sınırı, şablon yüklemede yerel `diz` güncellemesi — hiçbiri bu farkta değişmedi).

#### MAÇ (`4-mac-ekran-tur4.md`)
- **[ÖNEM 2] Stadyum dev ekranları (canlı yayın + skor tabelası) — KISMEN ÇÖZÜLDÜ**  
  `stadyum.gd:97, 206-229, 287` ile canlı yayın kopyası, üst şeritte kod/skor/süre ve düşük kalitede büyük skor eklendi. **Eksik:** `stadyum.gd:206-214`'te **takım logoları yok**; `assets/stad/*.res` yerleşimleri bu pakette olmadığından doğrulanamadı (**emin değilim**); `16_mac.jpg` kadrajında dev ekranlar görünmüyor.
- **[ÖNEM 2] Sesli/anlatımlı maç özeti video indirme — KAPSAM DIŞI (geliştirici notuna göre)**  
  Claude'un notuna göre KÖK 30119'da AZAT'ın kararıyla kapalı; bu pakette KÖK 30119 verilmediği için **doğrudan koddan doğrulanamadı (emin değilim)**. Eksik sayılmadı.
- **[ÖNEM 2] Ofsayt tekrarında kare dondurma ve VAR mesafe bandı — ÇÖZÜLDÜ (ancak yeni ÖNEM 2 hatalar var)**  
  `main.gd:2284-2342`, `hud.gd:64, 398` ve `22_ofsayt_tekrari.jpg` ile dondurma, mavi/kırmızı çizgi-halka ve mesafe bandı eklendi. *Ancak son karede 1 karede kapanma ve çevrimiçi konuk yetki/metin hatası bulundu (Bölüm 3).*
- **[ÖNEM 3] Çubuk eksen algılama sihirbazı — ÇÖZÜLDÜ**  
  `scripts/menu_kol.gd:12-23, 37-43` (sağa it → bırak → yukarı it → `cubuk: "ozel"` kaydı).

---

### 2. AZAT'ın Bildirdiği 3 Hatanın Denetimi

1. **Kaleci topa ters duruyordu — ÇÖZÜLDÜ**  
   - Kod: `oyuncu.gd:200-207` (`_gk_bak`, `_yon_kosu`), `290-297` (`surus`), `435` (`ag_poz`). Godot'da +Z ileri / -X sağ eksenine göre `atan2(hiz.x, hiz.z)` işareti doğru (`Yan_Sag` / `Yan_Sol` / `Geri` doğru seçiliyor).  
   - Ekran (`kaleci_yonu.jpg`): 25 karenin tamamında kalecinin ön yüzü (göğüs/yüz) topa/kameraya dönük, ters durmuyor. *(Not: 1. satır 5. karede kale direği arkasına, 3. satır 4–5. karelerde ağ arkasına geçiyor; bunun nedeni `main.gd:96-97` içindeki `--gk-yakin` test betiğinin sınır kontrolsüz `±2.6 m/s` sürmesi.)*  
   - Küçük eksik (ÖNEM 3): `oyuncu.gd:435` `ag_poz` içinde `_gk_bak(false)` sabit; ayrıca konukta `hiz` ve `Oyuncu.top_yeri` güncellenmesi bu farkta görünmediğinden **emin değilim**.

2. **Maç başlarken geçiş yoktu — ÇÖZÜLDÜ**  
   - Kod: `main.gd:1786-1788` (serbest/antrenman doğrudan `gecisle`), `mac_oncesi.gd:67-68` (rastgele maçta "Maça Gir" → `gecisle`), `toren.gd:31, 138, 142, 157-160` (tünelden santraya `_santraya()` → `gecisle`), `main.gd:4145-4146` (`_gecis.layer = 9`), `main.gd:709` (`_3b_guncelle` geçişte 3D'yi açık tutuyor), `main.gd:2691` (`_mactan_cik` iptal ediyor).  
   - Ekran (`mac_basi_gecisi.jpg`): Hem **Maça Gir → tünel töreni** (1–2. satırlar) hem **tünel → santra** (3–4. satırlar) kırmızı/beyaz altıgen geçişiyle çalışıyor. *(4. satır 1–4. karelerde `Geç ▶` düğmesi ve yönetici `Teşhis` düğmesi geçişin üstünde kalıyor — ÖNEM 3.)*

3. **Maç ayarları ekranında hava sesi çalıyordu — ÇÖZÜLDÜ**  
   - Kod: `ses.gd:866-870` (`yagmur_izin := false; yagmur_istek := false`), `main.gd:706` (`oyun_acik` değiştikçe `ses.yagmur_izin = oyun_acik; ses.yagmur(ses.yagmur_istek)`). Maç ayarları ekranında `oyun_acik = false` olduğu için yağmur sesi durur; sahaya inince bekleyen istek açılır.  
   - *(Yağmur dışında başka bir hava sesi — rüzgâr/gök gürültüsü gibi — varsa bu farkta görünmüyor: **emin değilim**.)*

---

### 3. Farktaki Kodda Yeni Hatalar ve İyileştirmeler

- **[ÖNEM 2] Çevrimiçi konukta ofsayt tekrarının "Geç" yetkisi ve metni yanlış**  
  `main.gd:4172-4174, 5024`. Konukta `_tekrar_dugme()` hâlâ önceki golün `_konuk_golcu` değerini okuyor; ayrıca `_konuk_adim` `TEK` içine `"ofs"` anahtarını hiç koymuyor.  
  **Ne olur:** Son golü host attıysa ve host ofsayta düşerse serbest vuruşu kazanan **konukta "Geç" düğmesi gizli kalır**; tersinde (konuk gol attı, konuk ofsayta düştü) konukta düğme görünür ama host `main.gd:2329` (`int(T.takim) == 1`) ile konuğun `tgec` isteğini yok sayar. Ayrıca konukta uyarı metni `"serbest vuruşu kazanan taraf"` yerine **`"golü atan taraf"`** yazar.

- **[ÖNEM 2] Ofsayt tekrarı son kareye denk gelirse 4,6 sn donmadan 1 karede kapanır**  
  `main.gd:2301-2302, 2330-2335`. Pas karesi `_kayit`'in son karesiyse (`en == _kayit.size() - 1`), `T.dur_kare == _kayit.size() - 1` olur. `_ofs_tekrar_adim()` önce çizgileri/bandı açıp `TEK.kf = T.dur_kare` bırakır; **aynı karede** hemen altındaki `if TEK.kf >= _kayit.size() - 1 or gec:` doğru olur ve tekrarı hemen bitirir.

- **[ÖNEM 2] `tazele_arka()` / `tazele_sessiz()` açık onay penceresi (`onay_acik`) kontrolünü atlıyor**  
  `menu.gd:140, 152-158` (`main.gd:1932, 1935`, `hizmet.gd:92, 125`). `main.gd:1930`'daki 15 sn'lik yenileme `not menu.has_meta("onay_acik")` bakarken `satislari_tamamla()`, `artirma_denetle()`, `lig_tazele()` ve `gunluk_odul()` çağrılarındaki `tazele_arka()` → `_process` → `tazele_sessiz()` bu kontrolü yapmıyor.  
  **Ne olur:** Kullanıcı alım/satım/teklif/çıkış onay penceresi açıkken arka planda satış, artırma veya 90 sn'lik `lig_tazele` gelirse sayfa pencere açıkken arkadan yeniden kurulur. (`_onay()` gövdesi verilmediği için pencerenin kendisinin kapanıp kapanmadığından **emin değilim**.)

- **[ÖNEM 3] `_mac_sifirla()` ofsayt tekrarı HUD alanlarını eksik temizliyor**  
  `main.gd:2001`. `hud.var_kutu = "VAR"` var ama `hud.var_bant = ""`, `hud.var_alt = ""`, `hud.ekran_etiket`, `_tekrar_dugme(false)` temizlenmiyor (fonksiyonun devamında temizleniyorsa — diff dışı — **emin değilim**).

- **[ÖNEM 3] Dev ekran başlık kutuları çakışıyor ve ilk 1–2 karede tüm HUD yayına yansıyor**  
  `stadyum.gd:211-214, 225-228`. `_e_kod[0]` (`x=8..128`), `_e_skor` (`x=126..256`), `_e_kod[1]` (`x=254..374`) arasında 2 px çakışma var. `_yayin_adim()` ilk `ac = true` karesinde `_e_atlas.region` atanmadan `UPDATE_ONCE` yaptığı için ilk 1–2 karede tüm ekran (HUD dahil) kopyalanır; ayrıca `0.13..0.75` yüksekliği maçtaki minimap/pencereleri de kapsayabilir.

- **[ÖNEM 3] `menu.gd:155` `str([veri.kayit, veri.havuz, veri.durum]).hash()` maliyeti**  
  Tüm `oyuncuHavuzu` sözlüğünü her 15 sn'de metne çeviriyor; havuz büyüdükçe mobilde bellek/GC yükü oluşturur.

- **[ÖNEM 3] `menu.gd:141-149` `_kilit` sürükleme bitince `-1.0`'a sıfırlanmıyor**  
  `kart_basildi()` çağırmayan başka bir sürükleme başlarsa eski `_kilit` değeriyle sayfa kayabilir.

- **[ÖNEM 3] `veri.gd:645` `kadro_yaz()` hata dönüşünde hesap değişimi yarışı**  
  HTTP yazımı sürerken çıkış yapılıp başka hesaba girilirse `no == _kadro_yazim` hâlâ tutabilir ve `kayit["kadro"] = once` eski kadroyu yeni hesaba yazar (nadir).

- **[ÖNEM 3] `veri.gd:551` `kayit_oku()` önceki `"okuma"` hatasını sıfırlayabilir**  
  `kullanicilar` 200 dönerse `hata_tur = ""` yapılır; öncesinde `baslat()` başka bir daldan 401/403 aldıysa ezilebilir (çağrı sırası diff dışı: **emin değilim**).

- **[ÖNEM 3] `menu.gd:1095-1096` `_islem()` sonrası ölen etikete yazma**  
  `tazele()` sonrası `_bilgi.text = r.mesaj` çalışıyor; `tazele()` `_bilgi`'yi `queue_free()` ettiyse yeni etikete değil eskisine yazar (`_bildir` sonucu gösterdiği için küçük).

- **[ÖNEM 3] `menu_kol.gd:18` sihirbazda `1.5 → 2` geçişinde `alg.t` sıfırlanmıyor**  
  Çubuğu bırakma gecikirse yukarı itme adımı için 15 sn'lik süreden kalan süre azalır.

- **[ÖNEM 3] `mac_ekran.gd:137` kırılgan koşul önceliği**  
  `if is_instance_valid(_kay_k[i]) and _sec_saha != null or _sec_yedek >= 0:` (içteki ikinci `is_instance_valid` çöküşü engelliyor ama okunabilirlik zayıf).

- **[ÖNEM 3] `gecis.gd:20` + `main.gd:4146` katman ve re-entrant `oynat()` sırası**  
  `oynat()` önce `layer = 4` yapıp `gecisle()` sonra `9` yapıyor; devam eden geçişin `f.call()`'ı içinden yeniden `oynat()` çağrılırsa dıştaki çağrı içteki `orta` ve `layer`'ı ezer (teorik).

- **Doğrulanan diğer düzeltmeler (hata görülmedi):**  
  `giris.gd:67` (`zemin.mouse_filter = IGNORE`) ve `304-306` (`_mesgul` kilidi); `menu.gd:644-649` (`_takas` ilk 11 düzeltmesi), `915-917` (satırdaki düğmeye basınca detay açılmaması — yalnız gizli `Button` kontrolü yok, çok küçük), `1088-1097` (`_islem(Callable)` + `.bind`); `veri.gd:637, 796-801, 927` (boş ilk 11 koruması, `tazele_ekonomi` ve `satislari_tamamla` kadro yarış koruması); `paylas.gd:22` (`setClipData`).

---

### 4. Ekran Görüntülerinde Yerleşim / Yazı Sorunları

- **[ÖNEM 2] `21_mac_sonu.jpg`:** Sağ üstteki tören **`Geç ▶`** düğmesi `MAÇ SONU` panelinin sağ üst köşesiyle üst üste biniyor. Alt taraftaki **`Ana sayfaya dön`** düğmesi ekranın alt kenarına çok yakın. *(İstatistiklerin tamamının `0` olması test senaryosu olabilir: **emin değilim**.)*
- **[ÖNEM 3] `11_transfer_pazari.jpg` (yalnız yönetici):** Yeşil **`Teşhis`** düğmesi **`Tümü`** filtre hapını neredeyse tamamen kapatıyor.
- **[ÖNEM 3] `01_menu_ana_sayfa.jpg` (yalnız yönetici):** **`Teşhis`** düğmesi **`4-4-2`** hapının baştaki **`4`** rakamını kapatıyor.
- **[ÖNEM 3] `08_kadro_duzenleme.jpg` (yalnız yönetici):** **`Teşhis`** düğmesi sahanın sol kenarına biniyor.
- **[ÖNEM 3] `mac_basi_gecisi.jpg`:** 4. satır 1–4. karelerde **`Geç ▶`** düğmesi ve geçiş boyunca **`Teşhis`** düğmesi altıgen geçişin üstünde kalıyor.
- **[ÖNEM 3] `22_ofsayt_tekrari.jpg`:** Çok düşük çözünürlüklü olduğu için `Fark ... m` rakamı net okunamıyor; mavi çizgide savunmacı ve mavi halka kadraj dışında (sadece kırmızı hücumcu ve kırmızı halka görünüyor).
- **[ÖNEM 3] `18_oyuncu_degisikligi.jpg`:** Sol liste kaydırıldığı için en üstteki `2 Demir · SGB` satırı yarıdan kesilmiş (normal kaydırma kırpması).
- **[ÖNEM 3] `16_mac.jpg`:** Üstte `4 FPS` görünüyor (yazılım çizici/test ortamı muhtemel); sağdaki `Baskı` düğmesi arkadaki rakip oyuncu adı etiketinin (`Erd...`) üstüne biniyor (normal oyun içi HUD).

---

HESAP: RET
TAKIM: RET
MAÇ: RET
