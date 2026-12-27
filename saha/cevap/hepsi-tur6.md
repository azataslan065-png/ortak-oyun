<!-- yazan: gemini-4-hydrogen -->
### 1. 5. Tur Bulgularının Tek Tek Denetimi

#### A. 4. Turdan Kalan Maddelerin 6. Turdaki Durumu

**HESAP**
- **[ÖNEM 2] `tazele_arka()` / `tazele_sessiz()` açık onay penceresini (`onay_acik`) atlıyordu — ÇÖZÜLDÜ**  
  `godot/scripts/menu.gd:155` (`tazele_sessiz`): `or has_meta("onay_acik")` kontrolü doğrudan `tazele_sessiz()` içine eklendi; hem 15 sn'lik yenileme hem `tazele_arka()` onay penceresi açıkken yenileme yapmaz.
- **[ÖNEM 2] `kullanicilar` ve `oyuncuHavuzu` 401/403 okuma reddi — ÇÖZÜLDÜ** (5. turda doğrulanmıştı; bu farkta değişmedi).
- **[ÖNEM 2] `google_ad` çıkışta sıfırlanmıyor / taze girişte güncellenmiyor — ÇÖZÜLDÜ** (5. turda doğrulanmıştı; bu farkta değişmedi).
- **[ÖNEM 3] Kaldırılan arka plan/logo `""` ise önbellek silinmiyordu — ÇÖZÜLDÜ**  
  `godot/scripts/veri.gd:526` (`gorsel_guncelle`): `(u == null or String(u) == "")` kontrolü eklendi; boş metin geldiğinde de önbellek dosyaları silinir.
- **[ÖNEM 3] `lig_tazele()` kenar durumları (`_taze_fz`, `matches` null, `sahaHakem`/`referee`) — KISMEN ÇÖZÜLDÜ**  
  `godot/scripts/veri.gd:73, 77` (`lig_tazele`): `_taze_fz != 0 and fz != _taze_fz` kontrolü ve farklı lige geçerken `fk` boşsa (`_son_http == 200`) `fikstur = {}` temizliği eklendi (**ÇÖZÜLDÜ**). Ancak `fz` içinde `x.get("sahaHakem")` var, `referee` yok (**ÇÖZÜLMEDİ** — ÖNEM 3).
- **[ÖNEM 3] Bakım tanısı eksik alanlar / `has_meta("tani")` sıfırlanmaması — ÇÖZÜLDÜ (küçük kenar durum var)**  
  `godot/scripts/bakim.gd:63-66` (`_tani`, `_tani_liste`): `get_meta("tani", "-") != String(ana.veri.profil)` ile kullanıcı değişiminde sıfırlanır hale getirildi ve `liste`, `listeDizi`, `kisiselIzin`, `izinDinleniyor`, `kuresel`, `anlami` alanları eklendi. *(Aynı kullanıcı oturum kapatmadan yeniden bakıma düşerse yine tek kez loglanır — ÖNEM 3.)*
- **[ÖNEM 3] Giriş güncelleme şeridinde `_min.mesaj` — ÇÖZÜLDÜ**  
  `godot/scripts/uyari.gd:35` (`_guncelle_bak`): `_min.get("mesaj")` varsa ilk 90 karakter alt satır olarak eklendi.
- **[ÖNEM 3] Avatar baş harflerinde Türkçe `i → İ` — ÇÖZÜLDÜ**  
  `godot/scripts/tema.gd:63` (`T.buyuk`), `godot/scripts/giris.gd:195, 246, 277`, `godot/scripts/menu.gd:183, 379, 402`, `godot/scripts/menu_ek.gd:209`.
- **[ÖNEM 3] Takım seçimi 412 yarış mesajı ve "Sonra seç" düğmesi — ÇÖZÜLDÜ**  
  `godot/scripts/hizmet.gd:253, 261` (`takim_secim_ac`, `_takim_sec`).
- **[ÖNEM 3] Oyuncu satın alma onay kartında görsel — ÇÖZÜLDÜ**  
  `godot/scripts/menu.gd:1030, 1035-1037` (`_al_sor`, `_al_kart`).
- **[ÖNEM 3] Başarısız satın alma teşhis kaydı ve `_dalKaydi` — KISMEN ÇÖZÜLDÜ**  
  `godot/scripts/menu.gd:1031-1034`: `satin_al` başarısız olursa `hizmet.kayit("saha_oyun", "uyari", "satinAlma: ...")` eklendi (**ÇÖZÜLDÜ**). `_dalKaydi` farkta yok (**ÇÖZÜLMEDİ** — ÖNEM 3; KÖK bu pakette verilmediği için tam karşılığı konusunda **emin değilim**).
- **[ÖNEM 3] Geri bildirim medya yükleme farkları (video küçük resmi, WebM süresi vb.) — ÇÖZÜLMEDİ**  
  Farkta ilgili dosya yok; Claude'un notuyla uyumlu biçimde bu turda yapılmamış (ÖNEM 3).
- **[ÖNEM 3] `sahaAktif` `onDisconnect` kaydı — ÇÖZÜLMEDİ**  
  Farkta yok; Claude'un notunda belirtildiği gibi REST'te `onDisconnect` yerine `lastSeen` kullanılıyor (ÖNEM 3).

**TAKIM**
- **[ÖNEM 2] Renk aramasında büyük "İ" bozulması — ÇÖZÜLDÜ** (5. tur).
- **[ÖNEM 2] Maç hazır şeridinde onay durumu kontrolü — ÇÖZÜLDÜ** (5. tur).
- **[ÖNEM 3] Rakibi incele sahası (`Saha`) avatar, font küçültme ve kart ayırma — ÇÖZÜLDÜ (ancak yeni ÖNEM 2 taşma/kesilme hatası oluştu)**  
  `godot/scripts/menu_ek.gd:167-210`. *(Yeni hata Bölüm 3'te.)*
- **[ÖNEM 3] Ceza türü simgesi — ÇÖZÜLDÜ**  
  `godot/scripts/menu.gd:475-477` (`KdKart._draw`): `sakat` (`0xe9c6`), `sari` (`0xe961`), kırmızı (`0xe962`) simgeleri çiziliyor.
- **[ÖNEM 3] Rehber notları ve tıklanabilir noktalar — ÇÖZÜLDÜ**  
  `godot/scripts/menu.gd:1740, 1743-1744, 1764` (`REHBER`, `rehber_ac`).
- **[ÖNEM 3] Askı engeli pencere öncesi ve bitiş/not ayrıntısı — ÇÖZÜLDÜ**  
  `godot/scripts/veri.gd:807-811, 864, 885, 914, 1038` (`aski_metni`), `godot/scripts/menu.gd:1023, 1076, 1092`.
- **[ÖNEM 3] Satış kilidi ilan iptal önerisi — ÇÖZÜLDÜ**  
  `godot/scripts/menu.gd:1055` (`_tr_sat`).
- **[ÖNEM 3] Duran top "Otomatik" parantez içi oyuncu ismi — ÇÖZÜLDÜ**  
  `godot/scripts/menu.gd:501, 509` (`_duran_secici`).
- **[ÖNEM 3] Türkçe alfabetik sıralama — ÇÖZÜLDÜ**  
  `godot/scripts/menu.gd:982-985, 1002` (`_tr_sira`).
- **[ÖNEM 3] Boş transfer listesinde `sahipli` sayısı — ÇÖZÜLDÜ**  
  `godot/scripts/menu.gd:1005`.
- **[ÖNEM 3] Açık artırmada "henüz teklif yok" — ÇÖZÜLDÜ**  
  `godot/scripts/menu.gd:1012`.
- **[ÖNEM 3] Görevler sekmesi lig bilgi satırı ve sırası — ÇÖZÜLDÜ**  
  `godot/scripts/menu.gd:1654`: `_gorevler(v); ek.sezon_odulleri(v); ek.lig_satiri(v)`.
- **[ÖNEM 3] Şablon yüklemede yerel `diz` güncellemesi — ÇÖZÜLDÜ**  
  `godot/scripts/menu.gd:576` (`_sablon_yukle`): `ayarlar.yaz("diz", String(x.dizilis))`.
- **[ÖNEM 3] `_kd_ayir` %10 küçültme yedeği — ÇÖZÜLMEDİ**  
  Farkta yok; Claude'un notuyla uyumlu (5 dizilişte çakışma kalmadığı belirtilmiş — ÖNEM 3).
- **[ÖNEM 3] "Tüm oyuncular" iç kaydırması (320 px sınırı) — ÇÖZÜLMEDİ**  
  Farkta yok; Claude'un notuna göre AZAT'ın iç içe kaydırma şikâyeti nedeniyle bilerek tek kaydırma bırakılmış (ÖNEM 3).

**MAÇ**
- **[ÖNEM 2] Stadyum dev ekranları (takım logoları eksiği) — ÇÖZÜLDÜ**  
  `godot/scripts/stadyum.gd:18, 210-224`, `godot/scripts/main.gd:102, 345-346`: `_e_logo` alanları, `ekran_logo()` ve `_stat_uygula()` çağrısı eklendi; `24_stadyum_ekrani.jpg` görselinde iki logo da görünüyor. *(3D stadyum modeli `assets/stad/*.res` bu pakette verilmediği için sahnedeki 3D konumlandırma açısından **emin değilim**.)*
- **[ÖNEM 2] Sesli/anlatımlı maç özeti video indirme — KAPSAM DIŞI / EMİN DEĞİLİM**  
  KÖK 30119 bu pakette verilmediği için doğrudan koddan doğrulanamadı (**emin değilim**); geliştirici notuna göre KÖK'te kapalı olduğu için eksik sayılmadı.
- **[ÖNEM 2] Ofsayt tekrarı (kare dondurma + VAR bandı) — ÇÖZÜLDÜ** (5. turdaki iki yeni ÖNEM 2 hatanın çözümü aşağıda).
- **[ÖNEM 3] Çubuk eksen algılama sihirbazı — ÇÖZÜLDÜ** (5. tur).

---

#### B. 5. Turda Bildirilen Yeni Hatalar ve Ekran Sorunları

1. **[ÖNEM 2] Çevrimiçi konukta ofsayt tekrarının "Geç" yetkisi ve metni yanlış — ÇÖZÜLDÜ**  
   `godot/scripts/main.gd:4174-4177, 4889, 5023-5024, 5078-5079`: Host `p["of"]` içine `int(oT.takim)` ekliyor; konuk `_konuk_adim` içinde `_konuk_ofs_tk` ve `_konuk_hak = -int(o0[7])` hesaplıyor; `_tekrar_dugme` artık konukta `_konuk_hak` ve `_konuk_ofs_tk` kullanıyor.
2. **[ÖNEM 2] Ofsayt tekrarı son kareye denk gelirse 4,6 sn donmadan 1 karede kapanıyordu — ÇÖZÜLDÜ**  
   `godot/scripts/main.gd:2338`: `if (TEK.kf >= _kayit.size() - 1 and TEK.dur >= OFS_DONDUR) or gec:`.
3. **[ÖNEM 2] `tazele_arka()` / `tazele_sessiz()` `onay_acik` kontrolünü atlıyordu — ÇÖZÜLDÜ**  
   `godot/scripts/menu.gd:155`.
4. **[ÖNEM 2] `21_mac_sonu.jpg` tören `Geç ▶` düğmesinin `MAÇ SONU` paneline binmesi — ÇÖZÜLDÜ**  
   `godot/scripts/mac_ekran.gd:208` (`if ana.toren != null: ana.toren._gec.visible = false`) ve yeni `21_mac_sonu.jpg` görüntüsünde `Geç ▶` artık görünmüyor.
5. **[ÖNEM 3] `_mac_sifirla()` ofsayt tekrarı HUD alanlarını eksik temizliyor — ÇÖZÜLMEDİ**  
   Bu farkta `main.gd:2001` çevresi yok (fonksiyonun devamında temizlenmiyorsa açık — **emin değilim**).
6. **[ÖNEM 3] Dev ekran başlık kutuları çakışıyor ve ilk 1–2 karede tüm HUD yayına yansıyordu — ÇÖZÜLDÜ**  
   `godot/scripts/stadyum.gd:210-215, 235, 239-240`: Konumlar çakışmasız düzenlendi; `_yayin_alan()` atlas oluşturulur oluşturulmaz çağrılıyor ve genişlik `0.47` ile daraltıldı. `24_stadyum_ekrani.jpg`'de HUD sızması ve başlık çakışması yok.
7. **[ÖNEM 3] `menu.gd:155` `str(...).hash()` bellek/GC maliyeti — ÇÖZÜLDÜ**  
   `godot/scripts/menu.gd:157`: `[veri.kayit, veri.havuz, veri.durum].hash()`.
8. **[ÖNEM 3] `menu.gd:141-149` `_kilit` sürükleme bitince sıfırlanmıyordu — ÇÖZÜLDÜ**  
   `godot/scripts/menu.gd:142`: `if not Input.is_mouse_button_pressed(MOUSE_BUTTON_LEFT): _kilit = -1.0`.
9. **[ÖNEM 3] `veri.gd:645` `kadro_yaz()` hata dönüşünde hesap değişimi yarışı — ÇÖZÜLDÜ**  
   `godot/scripts/veri.gd:646`: `and k.contains(profil) and profil != ""`.
10. **[ÖNEM 3] `veri.gd:551` `kayit_oku()` önceki `"okuma"` hatasını sıfırlayabilir — ÇÖZÜLMEDİ**  
    Farkta yok (çağrı sırası diff dışı — **emin değilim**).
11. **[ÖNEM 3] `menu.gd:1095-1096` `_islem()` sonrası ölen etikete yazma — ÇÖZÜLMEDİ**  
    Farkta yok.
12. **[ÖNEM 3] `menu_kol.gd:18` sihirbazda `1.5 → 2` geçişinde `alg.t` sıfırlanmıyor — ÇÖZÜLMEDİ**  
    Farkta yok.
13. **[ÖNEM 3] `mac_ekran.gd:137` kırılgan koşul önceliği — ÇÖZÜLDÜ**  
    `godot/scripts/mac_ekran.gd:137`: `and (_sec_saha != null or _sec_yedek >= 0)`.
14. **[ÖNEM 3] `gecis.gd:20` katman ve re-entrant `oynat()` sırası — KISMEN ÇÖZÜLDÜ**  
    `godot/scripts/toren.gd:78, 150` doğrudan `ana.gecisle(...)` çağrısına geçirildi; ancak `gecis.gd` farkta değişmedi (**ÇÖZÜLMEDİ** — ÖNEM 3).
15. **AZAT'ın 3 hatasındaki küçük ÖNEM 3 notları** (`oyuncu.gd:435` `ag_poz`, `toren` geçişinde `Teşhis`/`Geç` üstte kalması) — farkta yok (**ÇÖZÜLMEDİ** / `toren.gd`'deki `ana.gecisle` yalnızca kamera kesmesini layer 9'a aldı).

---

### 2. Farkta Bulunan Yeni Hatalar ve Ekran Görüntüsü Denetimi

#### Yeni Açık Bulgu
- **[ÖNEM 2] Rakip analizi sahasında kaleci kartının altı kesiliyor ve kalecinin adı görünmüyor** | KÖK `saha.html kdYerlesimDuzelt` (tam satır verilmedi) | Godot `menu_ek.gd` (`Saha._draw`, `_saha`) | Oyuncu rakip analizi penceresini (`23_rakip_analizi.jpg`) açtığında en alttaki kaleci (`KL`) kartının alt kısmı kesilir ve kalecinin adı okunamaz/görünmez.  
  **Kod kanıtı:** `godot/scripts/menu_ek.gd:175, 182, 209`. Kart boyutu `KB := Vector2(74, 62)` olarak büyütüldü (yarı yükseklik `31` px), ancak kalecinin dikey konumu `0.93` bırakıldı (`0.93 * 380 + 31 = 384.4 > 380`). `menu_ek.gd:182`'deki `.clamp(...)` yalnızca iki kart çakıştığında çalıştığı için kaleci kartı hiç sınır içine çekilmiyor; üstüne `23_rakip_analizi.jpg`'deki açılır pencere yerleşimi `Saha` alt kenarını kırptığından kalecinin ismi tamamen kesiliyor.

#### Ekran Görüntüleri Değerlendirmesi
- **`16_mac.jpg`:** Maç içi HUD, skor (`AZA 0 - 0 FEH 00:16`), oyuncular, minimap ve dokunmatik düğmeler düzgün. Sağdaki `Baskı` düğmesi arkadaki rakip oyuncu adı (`Erd...`) üzerine biniyor (normal oyun içi HUD) ve `4 FPS` test/yazılım çizici ortamından kaynaklı.
- **`21_mac_sonu.jpg`:** Önceki turdaki `Geç ▶` çakışması giderilmiş. Tüm istatistiklerin `0` olması (Claude'un notunda belirtildiği üzere) maçın birkaç saniyeye kısaltıldığı testten kaynaklı. Alttaki `Ana sayfaya dön` düğmesi ekranın alt kenarına çok yakın (~4–6 px — **ÖNEM 3**).
- **`22_ofsayt_tekrari.jpg`:** VAR ofsayt çizgileri, kırmızı halka, `OFSAYT` bandı ve `Tekrarı Geç ▶` düğmesi görünüyor. Görüntü çözünürlüğü düşük olduğu için `Fark ... m` rakamı seçilemiyor; savunmacı ve mavi halka kamera kadrajı dışında kalıyor (**ÖNEM 3**).
- **`23_rakip_analizi.jpg`:** `Fehimspor FK` (`FEH 4-3-3`), istatistikler, son maçlar ve diğer 10 oyuncunun dairesel avatar rozetleri düzgün; ancak en alttaki kaleci (`KL`) kartının alt kısmı ve adı kesilmiş (**ÖNEM 2** — yukarıda açıldı).
- **`24_stadyum_ekrani.jpg`:** Üst şeritte takım logoları, `AZA 0 - 0 FEH`, `00:26` çakışmasız; alt bölümde canlı maç yayını HUD/minimap sızması olmadan temiz görünüyor.

---

### 3. Claude'un Notlarının Kodla Karşılaştırılması
- **Geri bildirim eklerinde video küçük resmi ve WebM süresi:** Farkta yer almıyor, yapılmamış (doğru).
- **`sahaAktif` `onDisconnect`:** Farkta yok; REST API kısıtı nedeniyle `lastSeen` kullanılıyor (doğru).
- **`_kd_ayir` küçültme yedeği:** Farkta yok (doğru).
- **"Tüm oyuncular" iç kaydırması:** Farkta yok; AZAT'ın isteğiyle tek kaydırma bırakılmış (doğru).
- **`21_mac_sonu.jpg` 0 istatistikleri:** Maç testinde sürenin kısaltılmasından kaynaklandığı açıklaması tutarlı; `21_mac_sonu.jpg`'de başka bir oynanış/yerleşim çökmesi yok.

---

### Sonuç

HESAP: ONAY
TAKIM: RET
MAÇ: ONAY
