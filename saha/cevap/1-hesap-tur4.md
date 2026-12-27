<!-- yazan: gemini-4-helium -->
### Geliştirici Açıklamalarının Koddan Doğrulaması
- **Gizli sekmeler (`SAHA_GIZLI_SAYFA`)**: KÖK 16020 ve `menu.gd` `GIZLI` eşleşiyor (`lig: true, arkadas: true`). Eksik sayılmadı.
- **`leagues/{lig}/maintenance`**: KÖK 14591'de bilerek `_sahaBakim = null` yapılıyor. Taşınmaması doğru.
- **Bakım (`bakim.gd`, `veri.gd`)**: `globalConfig/maintenanceSaha` ve `bakimSahaIzinli/<profil>` canlı dinleniyor, mesaj ve tahmini bitiş var, "Tekrar dene" sunucudan okuyor. **Ancak `google_ad` temizleme/doldurma hatası bulundu** (aşağıda).
- **4. tur düzeltmeleri**:
  - `durum_metni` → `kayit_yuklendi` ve `hata_tur` ayrımı eklendi, **ancak `kayit_oku()` 401/403 hatalarını hâlâ yakalamıyor** (aşağıda).
  - `_menu_ac → _onizle`: `giris.gd`'de doğrulandı.
  - `menu._logo` gerçek logo: `hizmet.gd` `takim_secim_ac()` ve `menu.gd` `_logo()` içinde doğrulandı.
  - `_son_http` ile kaldırılan arka plan temizliği: `veri.gd`'de doğrulandı (`u == null` için çalışıyor, `u == ""` eksik).
  - Üstü çizili tutar: `menu_ek.gd` `para_ac()` içinde `if x.geri:` çizimi doğrulandı.
  - Güncelleme şeridi (girişte engellemez): `uyari.gd` `_guncelle_bak()` içinde doğrulandı.
  - Bakım tanısı: `bakim.gd` `_tani()` eklendi (eksik alanlar aşağıda).
  - `Yakala extends Logger`: `hizmet.gd`'de doğrulandı.
  - Ayarlar'daki çıkışa onay: `menu.gd`'de doğrulandı.
  - Fotoğraf önizlemesi (`gb_on`) ve `gorsel_cevir` çağrısı: `menu_ek.gd`'de doğrulandı (`paylas.gd` verilmedi).
  - `main.gd` `_ekonomi_dongu`: 15 sn'de bir yenileme doğrulandı, **ancak aktif girdi alanlarını/sürüklemeyi bozan yeniden çizim sorunu bulundu** (aşağıda).
  - `google_sonuc` bağlantısı, `mac_ici_kadro`, KÖK 2120/2132 CSS ve Ayarlar'daki Yenilikler satırının KÖK'te kaldırılması bu pakette verilen kodla doğrulanamadı (aşağıda "Verilmedi / Doğrulanamadı").

---

### Bulgular (Önem Sırasına Göre)

[ÖNEM 2] 15 saniyelik ekonomi yenilemesi açık formu ve klavyeyi sıfırlıyor | KÖK 16060-16075 (`_shellDokunuyor || _kdSur` korumalı `sahaSayfaTazele`) | farklı (`main.gd` `_ekonomi_dongu` + `menu.gd` `tazele` → `_ac`) | `_ekonomi_dongu`, yalnız `onay_acik` ve `_mesgul` bakıp her 15 sn'de `menu.tazele()` çağırıyor; o da `icerik` altındaki tüm düğümleri `queue_free()` edip baştan kuruyor. Kullanıcı Geri bildirim yazarken (`TextEdit`), Transfer arama/min/max kutusuna yazarken (`LineEdit`) veya Ayarlar'da kaydırıcı sürüklerken odak ve mobil klavye 15 sn'de bir kapanıyor.

[ÖNEM 2] `kullanicilar` ve `oyuncuHavuzu` okuma reddi (401/403) durum şeridine yansımıyor | KÖK 15227-15230, 15245-15246 (`fbDurum = 'okuma-reddedildi'`) | eksik (`veri.gd` `kayit_oku`, `menu_ek.gd` `durum_metni`) | `hata_tur = "okuma"` yalnızca `baslat()` içindeki lig/takım okumasında atanıyor. `kayit_oku()` içinde `kullanicilar/<profil>` 401/403 dönerse kullanıcı "Veri okunamıyor. Kurallarda oyuncuHavuzu ve kullanicilar dalları tanımlı mı?" yerine süresiz "Hesap bilgisi okunuyor…" görüyor; `oyuncuHavuzu` 401/403 dönerse hiçbir uyarı şeridi çıkmıyor.

[ÖNEM 2] `google_ad` çıkışta sıfırlanmıyor ve taze girişte güncellenmiyor (bakım izni hatası) | KÖK 14428-14434 (`currentUser.displayName`) | farklı (`veri.gd` `cikis`, `giris`, `google_giris`, `hesap_bak`, `bakim_izinli`) | `cikis()` `google_ad` alanını `null` yapmıyor; ayrıca `hesap_bak()` yalnız `kayitli_giris()` içinde çağrılıyor. Google görünen adıyla izinli Kullanıcı A çıkış yapıp aynı cihazda izinsiz Kullanıcı B şifreyle veya Google ile taze giriş yaparsa `google_ad` eski kullanıcıda kalıp bakım ekranını atlatabiliyor; tersine taze giriş yapan izinli bir kullanıcı `google_ad` boş olduğu için bakımda kalabiliyor.

[ÖNEM 3] Kaldırılan arka plan/logo boş dize (`""`) ise önbellek silinmiyor | KÖK 14722, 14747-14750 (`String(v.girisArkaplan || '')`) | eksik (`veri.gd` `gorsel_guncelle`) | Yönetici alanı silmek (`null`) yerine `""` yazarsa `if u == null` koşulu sağlanmadığı için cihazdaki eski görsel kalmaya devam ediyor.

[ÖNEM 3] `lig_tazele()` başlangıç ve lig değişiminde kenar durumları | KÖK 14657-14674 (`_fkIsle`) | farklı (`veri.gd` `baslat`, `lig_tazele`) | `baslat()` `_taze_iz`'i dolduruyor ama `_taze_fz`'yi doldurmuyor (ilk 90 sn turunda gereksiz bir `menu.tazele()` tetiklenir); ayrıca aktif lig değiştiğinde yeni ligin `matches` düğümü boş (`null`) gelirse `if fk is Dictionary:` nedeniyle eski ligin fikstürü `fikstur` içinde kalır. Ayrıca `hakem_adi()` `referee` okurken `lig_tazele()` özeti `sahaHakem` anahtarını okuyor.

[ÖNEM 3] Bakım tanısı (`bakimEkraniGosterildi`) eksik alanlar ve hesap değişiminde tekrar yazmaması | KÖK 14513-14516 (`_sahaBakimTeshisUid`, `liste`, `listeDizi`, `kisiselIzin`, `izinDinleniyor`, `kuresel`) | eksik (`bakim.gd` `_tani`) | `has_meta("tani")` oturum boyunca sıfırlanmıyor (farklı hesapla tekrar tetiklenmez) ve izin listesi/kişisel izin teşhis alanları gönderilmiyor; yönetici kullanıcının neden bakıma takıldığını kayıttan göremiyor.

[ÖNEM 3] Giriş güncelleme şeridinde yönetici mesajı (`_min.mesaj`) gösterilmiyor | KÖK `ortak.js` (`SahaGuncelleme.bantGoster`) | eksik (`uyari.gd` `_guncelle_bak`) | Giriş ekranındaki üst şerit yalnız "Uygulamanın yeni bir sürümü mevcut · Güncelle" yazıyor; varsa özel sürüm notu/mesaj giriş öncesi görünmüyor.

[ÖNEM 3] Türkçe büyük harf dönüşümü (`i` → `İ`, `ı` → `I`) profil baş harflerinde eksik | KÖK 16090 (`toLocaleUpperCase('tr')`), `ortak.js` `ayarCiz`/`ipucu` | farklı (`giris.gd` `_ayar_ciz`, `_ipucu_tazele`, `_onizle`; `menu.gd` `_profil_avatar`, `_avatar`) | `.to_upper()` kullanıldığı için `i` ile başlayan isimlerde avatar baş harfi `İ` yerine `I` görünüyor.

[ÖNEM 3] Geri bildirim medya yüklemesinde küçük farklar | KÖK `ortak.js` `SahaYukleme.resim`, `SahaDestek.medyaCiz`, `SahaYukleme.gonder` | eksik/farklı (`menu_ek.gd` `_gb_yukle`, `gb_ekler`, `_video_sn`, `veri.gd` `dosya_yukle`) | Seçilen fotoğrafta 60 MB giriş / 15 MB çıkış kalite düşürme sınırı yok; video eklendiğinde önizleme küçük resmi yerine yalnız "Video eklendi ✕" düğmesi görünüyor; `_video_sn()` WebM süresini ölçmüyor; medya kapısı (`MEDYA_KAPI`) yoksa doğrudan depolama yedeği yok.

[ÖNEM 3] Takım seçimi yarış durumu mesajı ve "Sonra seç" düğmesi | KÖK 15331, 15359-15362 | farklı (`hizmet.gd` `takim_secim_ac`, `_takim_sec`) | Koşullu `PUT` 412 döndürdüğünde "Bu takım az önce başka bir kullanıcı tarafından seçildi" yerine "Takım seçilemedi" yazıyor; alttaki açık "Sonra seç" düğmesi yerine yalnız başlık `✕` düğmesi var.

[ÖNEM 3] Oyuncu satın alma onay kartında oyuncu görseli yok | KÖK 15455-15464, 15489 (`_sahaOyuncuKartHtml`) | eksik (`menu.gd` `_al_sor`) | Sözleşme onay penceresinde yalnız metin satırları görünüyor, oyuncunun avatarı/fotoğrafı gösterilmiyor.

[ÖNEM 3] `sahaAktif` için bağlantı kopma (`onDisconnect`) kaydı yok | KÖK 15756 (`onDisconnect().update(...)`) | farklı (`hizmet.gd` `_aktif_yaz`) | REST kullanıldığı için uygulama zorla kapatılır veya çökerse `sahaAktif/<uid>/online` değeri `true` olarak kalabilir (durum `lastSeen` ile anlaşılır).

[ÖNEM 3] Başarısız satın alma teşhis kaydı ve `_dalKaydi` yok | KÖK 14201-14223, 15523-15525 | yok (`veri.gd` `satin_al`) | Oyuncu satın alma reddedilirse `diagnostics/logs` içine `satinAlma` uyarısı düşmüyor ve yönetici için `_dalKaydi` keşif kaydı yazılmıyor (oyuncuya görünmez, teşhis verisini etkiler).

---

### Verilmedi / Doğrulanamadı (eksik sayılmadı)
- `main.gd` (`_ready`, `_giristen_sonra`, `_bildir`, `mac_ici_kadro`, `lig_lobi_gir`, `rehberIlkGiris` / `egitimOner`, `veri.google_sonuc.connect`) — yalnız `_ekonomi_dongu`, `_cikis` ve işlev adı listesi verildi.
- `ses.gd` (`sahaSesDinle`, `sahaMuzikDenetle`, `sahaTusSesi`, `sesDurumKart`).
- `paylas.gd` (`gorsel_cevir` — HEIC/GIF/AVIF dönüşümü).
- `canli.gd` (canlı dinleyici uygulaması — `bakim.gd` ve `uyari.gd` kullanıyor).
- KÖK `saha.html` içindeki 2120/2132 CSS satırları (`.gs-alt`, `.gs-not` gizliliği) ve `sayAyarCiz` (Yenilikler satırının KÖK'te kaldırılıp kaldırılmadığı).
- `arkadas_sayfa.gd` ve davet bağlantısı akışı (`davetLinkIsle`, gizli sekme).

---

### Yalnızca Tarayıcıya Özgü Olanlar
- Service Worker ve sayfa önbelleği temizliği (`caches.delete`, `registration.update`).
- `favicon` / `apple-touch-icon` güncellemeleri (`sahaLogoUygula` KÖK 14734-14736).
- `sessionStorage` ile güncelleme döngüsü koruması ve `surum.json` yenilemesi.
- WebView / APK köprü olayları (`window.SahaApp`, `window.__appGoogle`, `sahaGoogleDonus` sayfa yenilenme sonrası yetim belge).
- Web Audio / `navigator.audioSession` / `userActivation` / `navigator.connection` (`saveData`, `downlink`) API'leri.
- `heic2any` CDN betik yüklemesi ve `window.error` / `unhandledrejection` dinleyicileri (Godot'da `Yakala extends Logger` karşılığı var).

KARAR: RET
