<!-- yazan: gemini-4-helium -->
[ÖNEM 2] Askıdaki hesapta başlangıç kadrosu oyuncusu çıkarılabiliyor | KÖK 17125-17137, 17172-17207 | eksik | KÖK'te `oyuncuSat` en başta `sahaAskiEngel()` ile durur ve `baslangicOyuncusuCikar`'a geçmez. Godot'da `veri.gd` içinde `satin_al`, `satisa_cikar` ve `artirma_teklif` askı kontrolü yaparken `baslangic_cikar()` ve `menu.gd` `_sat_sor()` `askida()` kontrolü yapmıyor. Hesabı askıya alınmış kullanıcı başlangıç kadrosu oyuncusunu kalıcı olarak kadrodan silebilir; normal satışta da askı engeli onay penceresinden sonra devreye giriyor.

[ÖNEM 2] "Tüm oyuncular" listesinde satıra dokununca liste kendi kendine kapanıyor | KÖK 18000-18020 | farklı | KÖK'te açıp kapatma yalnız `<summary>` başlığındadır. Godot `menu.gd` `_tum_oyuncular` tüm `PV[0]` panelinde `gui_input` ile `_tum_acik = not _tum_acik; _ac("takim")` çalıştırıyor ve `_satir` içindeki `gui_input` `accept_event()` çağırmıyor. Kullanıcı listedeki bir oyuncunun bilgisine dokunduğunda olay üst panele iletilip liste arkada kapanıyor (boş alana ya da kaydırma sonuna dokunulunca da liste kapanıyor).

[ÖNEM 3] Kadro kartında satışta simgesi (`kd-ilan`) çizilmiyor | KÖK 17588 | eksik | KÖK'te `<span class="kd-ilan"></span>` **boş değildir**, simge glifi içerir (geliştiricinin "boş span" açıklaması verilen KÖK satır 17588 ile çelişiyor). Godot `menu.gd` `_kd_kart` içinde `k.ilan` dolduruluyor ama `KdKart._draw()` hiç çizmiyor. Kullanıcı satışa çıkardığı oyuncuyu kadro sahası/yedek/kadro dışı kartında doğrudan ayırt edemiyor (detayda ve listelerde görünüyor).

[ÖNEM 3] "Oyuncularını sat" listesinde etkin güç yerine taban güç gösteriliyor | KÖK 18440, 18459 | farklı | KÖK `sahaEtkinGuc(o)` yazar. Godot `menu.gd` `_tr_sat` `bosta` ve `bas` bölümlerinde `int(o.get("guc", 0))` kullanıyor. Gelişim bonusu olan oyuncuların satış satırında etkin güçleri yerine taban güçleri görünüyor.

[ÖNEM 3] Küçük maç kartında saat ve "Tarih yok" metni eksik | KÖK 16316 | eksik | Godot `menu.gd` `_mac_kart` (`!buyuk` kolu) yalnız `date` ekliyor, `time` bilgisini ve `"Tarih yok"` yedeğini göstermiyor. Sonraki maçlar satırlarında maç saati kayboluyor.

[ÖNEM 3] Rakibi incele penceresinde başlık logosu ve saha içi oyuncu fotoğrafları yok | KÖK 16371, 16398 | eksik | Godot `menu_ek.gd` `analiz()` başlığında takım logosu (`_logo(rid, 40)`), `Saha._draw()` içinde de oyuncu avatar fotoğrafı çizilmiyor. Metin ve güç bilgileri tam, yalnız görsel eksiklik var.

[ÖNEM 3] Açık artırma teklif listesinde 20 takım sonrası "+N takım daha" yazmıyor | KÖK 18170 | eksik | Godot `menu_ek.gd` `teklif_listesi()` ilk 20 teklifçiyi gösterip kesiyor. 20'den fazla teklifçi olduğunda kalan sayı görünmüyor.

[ÖNEM 3] Renk arama motorunda "Serbest seç" iptal edilince yine renk uygulanıyor | KÖK 17443 | farklı | KÖK `<input type="color">` `change` olayını dinler. Godot `menu_ek.gd` `renk_ara()` `ColorPickerButton.popup_closed` dinliyor. Kullanıcı seçiciyi değiştirmeden kapattığında pencere kapanıp mevcut renk uygulanıyor.

[ÖNEM 3] Rehber > Konsol kolu tablosunda `LB + B` (aşırtma şut) satırı yok | KÖK 16740 | eksik | Godot `menu.gd` `REHBER[3]` tablosunda bu satır eksik. Kullanıcı konsol kolu aşırtma şut kısayolunu rehberde göremiyor.

[ÖNEM 3] Kadro sahasında kart çakışma çözücü (`kdYerlesimDuzelt`) yok | KÖK 17647-17686 | farklı | Godot `menu.gd` `_kadro()` sabit `412×524` sahaya clamp ederek yerleştiriyor; sıkışık dizilişlerde kart kenarları yaklaşabilir.

[ÖNEM 3] Küçük görsel/metin farkları | KÖK 16711-16714, 17038, 17591, 18075, 18170, 18376 | farklı | Sezon ödülleri Görevler sekmesinde altta değil üstte; oyuncu detayında alt "Kapat" düğmesi yok (üst `✕` ve perdeye dokunma var); kadro kartı ceza rozeti ikon glifi yerine renkli daire+sayı; duran top seçicide uygunluk çubuğu (`ds-puan`) yerine yalnız sayı; çevrimdışıyken Transferler boş listesi durum kodunu yazmıyor.

[ÖNEM 3] `satisKayit` Hesap hareketleri listesinde okunmuyor (belirsiz) | KÖK 18278 | farklı/belirsiz | Godot `veri.gd` açık artırma satıcı ödemesini KÖK gibi `satisKayit` altına yazıyor; `menu_ek.gd` `hareketler()` yalnız `kazancKayit`, `harcamaKayit` ve `paraGecmis` okuyor. KÖK'teki `sahaParaHareketleri` gövdesi verilmediği için KÖK'te görünüp görünmediği **belirsiz**.

---
**Geliştirici açıklamalarının koddan doğrulaması:**
- Lig ve Arkadaş gizli: Doğru, eksik sayılmadı.
- Gizli öğeler (`sw-tip`, `sw-hava`, `KeyH`): Doğru, eksik sayılmadı.
- `menu_ek.gd` ve `renk_motoru.gd` (rakibi incele, karşılaştır, forma no, açık maçlar, sezon ödülleri, formalar, son karşılaşma, renk arama, galeriden renk, diğer teklifler, lig satırı, askı şeridi): Tümü kodda VAR (yukarıdaki küçük farklar dışında).
- `_hrk_rekor` ve `static func dizilis_yerleri`: `main.gd` işlev adları listesinde VAR (gövdeleri verilmedi).
- **`kd-ilan` boş `<span>` iddiası: YANLIŞ.** Verilen KÖK satır 17588'de `<span class="kd-ilan"></span>` glifi vardır; Godot'da `k.ilan` alanı tutuluyor ama çizilmiyor.
- Oyuncu detay penceresi bütün satırlardan açılma (`_satir` `ekst.id`), değer/alış/kâr-zarar/XP/hız-şut-pas/açık artırma teklifleri, `yer` rozeti, `_sayaclar` canlı geri sayım ve lig sekmesinde takım seçme kartı: Tümü kodda VAR (`_tum_oyuncular` satır tıklama olayı bubblingle listeyi kapatıyor — ÖNEM 2).

**Verilmedi (eksik sayılmadı):**
- `main.gd` gövdesi (`_ekonomi_dongu` içinde `satislari_tamamla`/`artirma_denetle` çağrıları, `lig_lobi_gir`/`oda_olustur` askı kontrolleri, `dizilis_yerleri`, antrenman/penaltı/ısı haritası akışı — `main.gd` işlev listesinde `isi*` adlı işlev görünmüyor, satır içi mi eksik mi **belirsiz**).
- `hizmet.gd` (görev/başarım/günlük ödül hesaplama ve yazımı, `takim_secim_ac`).
- `nitelik.gd`, `tema.gd`, `arkadas_sayfa.gd`, `menu_kol.gd`, `assets/renkler.json`.
- KÖK `formaSecAc`, `formaGaleridenRenk`, `oyuncuSatinAl`, `sahaParaHareketleri` gövdeleri.

**Tarayıcıya özgü öğeler:**
- `localStorage` (`saha-tr-suzgec`, `saha-hazir-gor`, `saha-rehber-gor`, `saha-*-eniyi`) → Godot'da `ayarlar` / yerel dosya.
- `<input type="file">`, `<input type="color">`, `MutationObserver`, `ResizeObserver`, `requestAnimationFrame`, `document.fonts.ready` → Godot `DisplayServer.file_dialog_show`, `ColorPickerButton`, doğal Control düzeni.

KARAR: RET
