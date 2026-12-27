<!-- yazan: gemini-4-helium -->
[ÖNEM 2] Yeni kullanıcıda durum şeridi "Hesap bilgisi okunuyor…"da takılı kalıyor | KÖK 15197, 16114-16115 | farklı (`veri.gd kayit_oku`, `menu_ek.gd durum_metni`) | KÖK'te `_benimKayitYuklendi` bayrağı `sn.val()` boş (`null`) dönse bile `true` olur ve yeni kullanıcıya "Henüz bir takımın yok. Lig sekmesinden takımını seç." yazar. Godot'da ayrı bir yüklendi bayrağı yok; `kullanicilar/<profil>` kaydı henüz olmayan kullanıcıda `v.kayit` `{}` kaldığı için `v.kayit.is_empty()` sürekli `true` döner ve şerit "Tekrar dene" düğmesiyle sonsuza kadar "Hesap bilgisi okunuyor…"da kalır.

[ÖNEM 2] 90 sn fikstür yenilemesi maç onayını (`sahaOnayli`) ve maç ayrıntılarını yakalamıyor | KÖK 14657-14668 | eksik (`veri.gd lig_tazele`, `hizmet.gd _tazele`) | KÖK `matches` dalını canlı dinleyip her değişimde `maclarCiz()` ve `macHazirKontrol()` çalıştırır. Godot'da `lig_tazele()` içindeki `fz` özeti yalnızca `[week, played, isLive, homeGoals, awayGoals]` alanlarını içerir; yönetici maçı onayladığında (`sahaOnayli: true`) veya tarih/saat/hava/stat/hakem bilgisini değiştirdiğinde `lig_tazele()` `false` döndürür, `ana.menu.tazele()` çağrılmaz ve "maçın oynanmaya hazır" şeridi kendiliğinden görünmez.

[ÖNEM 3] İlk 90 sn tazeleme turunda takım/forma/lig değişiklikleri atlanıyor | KÖK 14642-14652 | farklı (`veri.gd lig_tazele`) | `var ilk := _taze_iz == 0` yüzünden `if yeni and not ilk:` koşulu ilk `_tazele()` çağrısında takım, forma ve lig adı değişikliklerini uygulamaz (`_taze_iz` o anki değeri baz alır). İlk 90 saniye içinde yönetici bir şeyi değiştirirse kullanıcı bunu bir sonraki 90 sn turuna kadar göremez.

[ÖNEM 3] `kullanicilar/<profil>` ve `oyuncuHavuzu` canlı dinlemesi/tazelemesi belirsiz | KÖK 15195-15247 | belirsiz (`hizmet.gd _tazele`, `main.gd _ekonomi_dongu`) | KÖK bu iki dalı canlı dinleyip para/karar/sezon ödülü/askı/havuz değişikliklerini anında yansıtır. `hizmet.gd _tazele()` bunları yenilemez. `main.gd`'nin işlev adlarında `_ekonomi_dongu` görünüyor ancak gövdesi verilmediği için bu dalların ne sıklıkla yenilendiği ve `ek.bildirimler()` / `artirma_denetle()` / `satislari_tamamla()` çağrılarının tetiklenip tetiklenmediği doğrulanamadı.

[ÖNEM 3] Hatırlanan ad giriş paneli açılınca profil önizlemesine hemen yansımıyor | KÖK 14355 | eksik (`giris.gd _menu_ac`, `_onizle`) | KÖK hatırlanan adı `gsIsim`'e yazınca hemen `gsProfilAra()` çağırır. Godot `_menu_ac()` içinde `ad_g.text = veri.hatirlanan_ad()` atar ama `_onizle()` yalnızca `text_changed` ile tetiklendiği için kullanıcı metni değiştirene kadar üstte kendi avatarı/adı yerine SAHA logosu görünür.

[ÖNEM 3] Takım seçim penceresinde takım logosu yerine baş harf gösteriliyor | KÖK 15316 | farklı (`hizmet.gd takim_secim_ac`) | KÖK `t.logo` varsa logoyu çizer. Godot her takım için `T.Avatar` ile renkli daire içinde baş harf gösterir; ayrıca ayrı bir "Sonra seç" düğmesi yerine pencerenin `✕` düğmesi/perde dokunuşu kullanılır.

[ÖNEM 3] Giriş arka planı yönetici tarafından kaldırılınca önbellek giriş ekranında temizlenmiyor | KÖK 14743-14761 | farklı (`veri.gd gorsel_guncelle`) | `u == null and durum != "hazir"` koşulu giriş ekranında (`durum` henüz `hazir` değilken) eski önbellek görselini silmeden `null` döndürür. Ayrıca `sahaGorunum` görselleri canlı dinlenmez, yalnızca açılış/girişte okunur.

[ÖNEM 3] Geri bildirim eki yüklerken ilerleme yüzdesi, önizleme ve HEIC/GIF/BMP/AVIF desteği yok | KÖK 16155, `ortak.js SahaYukleme / SahaDestek` | eksik (`menu_ek.gd gb_ekler / _gb_yukle`, `veri.gd _gorsel_coz`) | KÖK fotoğraf/video yüklerken `%` ilerleme çubuğu ve gönderim öncesi küçük resim önizlemesi gösterir, ayrıca HEIC/HEIF dahil daha geniş görsel biçimlerini çevirir. Godot yalnızca "Dosya yükleniyor…" ve "Fotoğraf eklendi ✕" / "Video eklendi ✕" metnini gösterir ve yalnız JPG/PNG/WebP çözer.

[ÖNEM 3] Hesap hareketlerinde geri alınan kazanç tutarının üstü çizilmiyor | KÖK 15170 | farklı (`menu_ek.gd para_ac`) | KÖK `geriAlindi` olan satırda tutarı üstü çizili gösterir. Godot gri renge (`#9aa4b1`) çevirip "· yönetici geri aldı" metnini yazar.

[ÖNEM 3] Durum şeridi bağlantı/izin hata türlerini ayırmıyor | KÖK 16110-16112 | farklı (`menu_ek.gd durum_metni`) | KÖK `kimliksiz`, `okuma-reddedildi` ve `giris-hatasi` için ayrı yol gösterici iletiler verir; Godot hepsini "Bağlantı kurulamadı - lig, transfer ve kayıt çalışmaz." altında birleştirir.

[ÖNEM 3] Zorunlu güncelleme ekranı giriş öncesinde de tam ekran engelliyor ve kaldırılmış menüyü anıyor | `ortak.js SahaGuncelleme` | farklı (`uyari.gd _guncelle_bak`) | KÖK giriş ekranında engelleyici olmayan üst şerit gösterir, girişten sonra tam ekran pencereye geçer; Godot `veri.hazir` olunca giriş ekranında da tam ekran pencere açar. Ayrıca varsayılan metin "Ayarlar > Yenilikler bölümünde." der ama Ayarlar'da Yenilikler satırı yoktur.

[ÖNEM 3] Bakım ekranı teşhis kaydı ve `u.displayName` eşleşmesi yok | KÖK 14432, 14513-14516 | eksik (`bakim.gd`, `veri.gd bakim_izinli`) | KÖK bakım ekranına düşen kullanıcı için `bakimEkraniGosterildi` teşhis kaydı bırakır ve izin eşleşmesinde `currentUser.displayName` de adaylara ekler. Godot `bakim.gd` bu teşhis kaydını yazmaz; `bakim_izinli` e-posta, e-posta öneki, `ad`, `profil_kaydi.name`, `kayit.ad` ve `profil_kimligi` kontrol eder.

[ÖNEM 3] Yakalanmamış hatalar geri bildirim teşhis ekine otomatik düşmüyor | KÖK 16134-16135, 16145 | eksik (`hizmet.gd teshis_topla`) | KÖK `error` ve `unhandledrejection` olaylarını toplayıp geri bildirim teşhisine ekler; Godot yalnızca açıkça `hizmet.kayit()` ile yazılan son kayıtları ekler.

[ÖNEM 3] Ayarlar'daki "Çıkış yap" düğmesi onay sormuyor | KÖK 15793 | farklı (`menu.gd _ayarlar`) | Üst çubuktaki çıkış düğmesi onay penceresi açarken Ayarlar > Hesap altındaki "Çıkış yap" düğmesi doğrudan `cikis_istendi` yayar.

Geliştirici (Claude) açıklamalarının kod kontrolü:
- Lig ve Arkadaş sekmeleri KÖK'te gizli (`SAHA_GIZLI_SAYFA`): **Doğru** (KÖK 16020-16026). Eksik sayılmadı.
- `hidden` bölümler (`sw-tip`, `sw-hava` vb.): **Doğru** (KÖK 2405-2407). Eksik sayılmadı.
- Giriş ekranı, Google, tek seferlik/geçici şifre, beni hatırla, hesap ayarları, profil önizleme: **Doğru** (`giris.gd`, `veri.gd` kimlik bölümü mevcut; yalnız hatırlanan adın önizlemesi yukarıda ÖNEM 3 olarak yazıldı).
- SL düğmesi → hesap hareketleri, yönetici SL/sezon ödülü/şüpheli karar bildirimleri, durum ve askı şeridi: **Kısmen doğru** (tümü `menu_ek.gd`'de mevcut; ancak `durum_metni` yeni kullanıcıda takılıyor → ÖNEM 2).
- `leagues/{lig}/maintenance` KÖK'te yok sayılır: **Doğru** (KÖK 14591: `_sahaBakim = null`).
- Zorunlu güncelleme, pil/bağlantı uyarıları, teşhis rozeti: **Doğru** (`uyari.gd`'de mevcut; küçük farklar ÖNEM 3).
- Bakım (`bakim.gd`, `veri.gd bakim_izinli`): **Doğru** (canlı dinleme, maçı durdurma, mesaj + tahmini bitiş, sunucudan "Tekrar dene" ve izin eşleşmesi mevcut).
- 90 sn tazeleme (`hizmet.gd _tazele`, `veri.gd lig_tazele`): **Kısmen yanlış** (`sahaOnayli` ve maç ayrıntı değişiklikleri `fz` özetinde yok → ÖNEM 2; ilk turda değişiklik atlanıyor → ÖNEM 3).
- KÖK 2120/2132 CSS ve 2026-12-05 Yenilikler satırının kaldırılması, `main.gd` `google_sonuc` bağlantısı, `_bildir` kuyruğu, `mac_ici_kadro` dönüş çubuğu: ilgili kaynak bölümleri bu turda verilmediği için **koddan doğrulanamadı**.

Dosyası verilmeyenler (eksik sayılmadı):
- `main.gd` gövdesi (yalnızca işlev adları listesi verildi): `google_sonuc` bağlantısı ve mesajları, `_bildir` kuyruğu, `mac_ici_kadro` maça dönüş çubuğu, `_ekonomi_dongu` içeriği, `_cikis` temizliği.
- `ses.gd`: menü tuş sesi, arka plan müziği, `sahaGorunum/ses`, maç sonu stadyum yankısı, `sesDurumKart`.
- Duraklatma ekranı (`p-ayar`), maç sonu ekranı (`p-end`), `menu_kol.gd`, `arkadas_sayfa.gd`, `ag*.gd`.
- KÖK'ün 2255 öncesi CSS bölümü (2120/2132 yatay ekran gizlemeleri) ve `sayAyarCiz` bölümü (Yenilikler satırının kaldırıldığı iddia edilen yer).

Tarayıcıya özgü olanlar:
- Servis çalışanı, `caches` temizliği ve `location.reload()` (`SahaGuncelleme.guncelle`).
- `surum.json` web yoklaması ve sessiz yeniden yükleme (`SahaGuncelleme.sunucuIzle`).
- `favicon` / `apple-touch-icon` güncellemesi (`sahaLogoUygula`, KÖK 14734-14736).
- `navigator.audioSession`, Web Audio kilidi ve `ptBildirimsizSes` akış yedeği (KÖK 14820-15018).
- Firebase WebSocket `onDisconnect()` (KÖK 15756, 15932) — REST API ile doğrudan karşılığı yok.
- `SahaGoogle` popup/WebView köprüsü (`window.__appGoogle`, `SahaApp.googleGiris`) — Godot `OS.shell_open` + `googleDonus/<kod>` kullanıyor.
- `SahaKimlik` ikincil Firebase uygulaması (`adminOturumuMu` / `ikincil`, `ortak.js`) — aynı tarayıcıda yönetici oturumuyla çakışmama amaçlı.

KARAR: RET
