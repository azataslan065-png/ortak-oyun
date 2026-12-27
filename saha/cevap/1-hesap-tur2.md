<!-- yazan: gemini-4-helium -->
### Geliştirici Açıklamalarının Koddan Denetimi
- **Lig ve Arkadaş sekmeleri gizli:** Doğru (`saha.html` 16020 `SAHA_GIZLI_SAYFA = { lig:true, arkadas:true }`, `menu.gd` `GIZLI := {"lig": true, "arkadas": true}`). Eksik sayılmadı.
- **`hidden` öğeler ve gizli ayar düğmeleri:** Doğru (`saha.html` 2405-2407). Eksik sayılmadı.
- **Giriş ekranı / Google / tek seferlik şifre / beni hatırla / hesap ayarları / profil önizleme:** Büyük ölçüde doğru (`giris.gd`, `veri.gd`). Ancak bakım akışında 3 adet ÖNEM 2 eksik ve giriş ekranında birkaç ÖNEM 3 fark bulundu (aşağıda).
- **SL düğmesi, yönetici SL/sezon/şüpheli karar bildirimleri, durum ve askı şeridi:** Doğru (`menu.gd` `pk.gui_input`, `menu_ek.gd` `para_ac`, `bildirimler`, `_karar`, `durum_metni`, `serit`).
- **`leagues/{lig}/maintenance` yok sayılır:** Doğru (`saha.html` 14591-14592 `_sahaBakim = null`). Eksik sayılmadı.
- **Zorunlu güncelleme, pil/bağlantı uyarıları, teşhis rozeti:** Doğru (`uyari.gd`: `globalConfig/minSurum`, `diagnostics/flags`, kasma/internet/veri tasarrufu/pil uyarıları). Küçük bir giriş ekranı görünüm farkı var (ÖNEM 3).
- **Maça dönüş çubuğu (`mac_ici_kadro`):** İşlev adı `main.gd` listesinde var, gövdesi verilmediği için içeriği doğrulanamadı (`verilmedi` listesinde).

---

### Eksik / Farklı Özellikler

[ÖNEM 2] Bakım modu giriş sonrasında canlı izlenmiyor | KÖK 14475-14520, 14555-14603 (`_sahaBakimDinle` → `globalConfig/maintenanceSaha` ve `bakimSahaIzinli/{uid}` canlı `.on('value')` + 60 sn aralıkla `_sahaBakimUygula`, açık maçı `duraklat = true` yapar) | Godot'da yok (`veri.gd` `bakim_durumu()` yalnızca `giris.gd` `_bakim_ve_gir()` içinde giriş anında bir kez çağrılıyor; `hizmet.gd` `_saat_esitle()` sadece `shallow=true` HTTP Date başlığını okuyor, `uyari.gd` yalnızca `minSurum` ve `diagnostics/flags` dinliyor) | Kullanıcı oyundayken ya da maçtayken yönetici bakım açarsa bakım ekranı gelmez, maç duraklatılmaz ve kullanıcı bakım sırasında oynamaya/işlem yapmaya devam eder.

[ÖNEM 2] Bakım ekranında yöneticinin özel mesajı ve tahmini bitiş zamanı gösterilmiyor | KÖK 14496-14507 (`_mt.message` ve `_mt.endAt` → `"Tahmini bitiş: ..."` tr-TR tarih/saat) | Godot'da eksik (`veri.gd` `bakim_durumu()` yalnızca `{"bakim": bool, "izinli": bool}` döndürüyor; `giris.gd` `_bakim_kur()` sabit `"SAHA şu an bakımda. Çalışma bitince tekrar girebilirsin."` yazıyor) | Kullanıcı bakımın nedenini ve ne zaman biteceğini göremez.

[ÖNEM 2] Bakım ekranındaki "Tekrar dene" düğmesi bozuk / geri bildirimsiz | KÖK 14526-14537 (`sahaBakimTekrarDene()` doğrudan bakım ve izin düğümlerini tekrar okur; bakım sürüyorsa `'Bakım sürüyor; bu hesaba henüz izin verilmemiş.'` bildirimi verir) | Godot'da farklı/eksik (`giris.gd` `_bakim_kur()`: `tekrar.pressed.connect(_dokun)` çağrılıyor; "Beni hatırla" kapalıysa `hatirlanan_ad() == ""` olduğu için bakım yenilemek yerine giriş panelini açıyor, hatırlanan hesapta ise gereksiz yere `kayitli_giris()` çalıştırıyor ve bakım sürüyorsa hiçbir uyarı metni göstermiyor) | "Beni hatırla" kapalı giriş yapan kullanıcı "Tekrar dene"ye bastığında tekrar giriş paneline düşer; diğer kullanıcılar bakımın sürüp sürmediğine dair geri bildirim alamaz.

[ÖNEM 3] Açılışta hatırlanan kullanıcının profil fotoğrafı yüklenmiyor | KÖK 15582-15583 (`gsIpucuTazele()` `userProfiles/{vid}/avatar` okuyup dokun-başla ekranında gösterir) | Godot'da eksik (`giris.gd` `kur()` içinde `_avatar` hiç indirilmiyor; yalnızca menü açılınca `_oturum_denetle()` veya dokunma sonrası yükleniyor) | Hatırlanan kullanıcı ilk açılışta fotoğrafı yerine yalnızca baş harfini görür.

[ÖNEM 3] Giriş panelinde alt başlık ve "Hesabın yok mu?" açıklaması yok | KÖK 2292 (`Lig · Transfer · Antrenman`), 2322-2324 (`Hesabın yok mu? Önce Puan Tablosu'na o isimle giriş yap, sonra buraya dön.`) | Godot'da yok (`giris.gd` `_panel_kur()`) | Yeni kullanıcı hesabını nereden açacağına dair yönlendirmeyi göremez.

[ÖNEM 3] "Beni hatırla" kapalı tercihi saklanmıyor | KÖK 14342-14347, 15719 (`saha_hatirla = '0'` kaydedilip sonraki açılışta kutucuk işaretsiz gelir) | Godot'da farklı (`giris.gd` `_hatirla.button_pressed = true` her açılışta sabit işaretli) | Kutucuğu kapatan kullanıcı sonraki açılışta tekrar işaretli görür.

[ÖNEM 3] Bakım ekranından "← Giriş ekranına dön" oturum değişkenlerini temizlemiyor | KÖK 14539-14548 (`sahaBakimdanDon()` `benimKayit`, `benimUid`, `_benimKayitYuklendi`, `_sahaProfil` ve izin dinleyicisini sıfırlar) | Godot'da eksik (`giris.gd` `_bakim_kur()` yalnızca `bakim.visible = false; _ipucu_tazele()` yapıyor, `veri.cikis()` çağırmıyor) | Bellekteki `veri.profil` ve `kullanici_oturumu` eski hesapta kalır.

[ÖNEM 3] Bakım izin kontrolü yalnızca `ad` alanına bakıyor | KÖK 14428-14447 (`eposta`, `eposta.split('@')[0]`, `displayName`, `benimKayit.ad`, `_sahaProfil.ad`, `_sahaGirisAd` kontrol edilir) | Godot'da eksik (`veri.gd` `bakim_durumu()` sadece `[tr_kucuk(ad.strip_edges())]` kontrol ediyor) | İzin listesinde yalnızca farklı yazımlı profil/hesap adı ya da e-posta olan izinli kullanıcı bakım ekranında kalabilir.

[ÖNEM 3] Şifresiz (eski) hesapta "Beni hatırla" kaydedilmiyor ve taşınma mesajı yok | KÖK 15695 (`"Hesabın güvenli sisteme taşınıyor..."`), 15716-15722 (`_girisDevam()` içinde `saha_girisIsim` kaydı) | Godot'da eksik (`veri.gd` `giris()` içinde `authEposta` olmayan dalda `oturum_sakla(hatirla)` çağrılmıyor ve taşıma bildirimi yok) | Şifresiz eski hesaplarda veya taşıma hatası yedeğinde cihaz ismi hatırlanmaz; taşıma sırasında ara ileti görünmez.

[ÖNEM 3] Takım seçiminde logo, yeniden açma yolu ve eski atama yedeği eksik | KÖK 15270-15277 (`kullanicilar` üzerinden eski `takimId` atamalarını okuma), 15316 (takım logosu `t.logo`), 15336-15346 (`takimSecimAc()`) | Godot'da eksik (`veri.gd` `sahiplik_oku()` yalnızca `takimSahipleri` okuyor; `hizmet.gd` `takim_secim_ac()` logo yerine harf avatarı çiziyor ve Lig sekmesi gizli olduğundan pencere kapatılınca yeniden açacak düğme yok) | Logo görünmez; `takimSahipleri` kaydı olmayan eski dolu takımlar boş görünebilir; pencereyi kapatan kullanıcı yeniden açmak için uygulamayı yeniden başlatmak zorunda kalır.

[ÖNEM 3] `oyuncuHavuzu` yalnızca `kayit.kadro` varsa okunuyor | KÖK 15235 (her girişte `oyuncuHavuzu` koşulsuz okunur) | Godot'da farklı (`veri.gd` `kayit_oku()`: `if kayit.has("kadro"):`) | `kadro` alanı eksik ama `oyuncuHavuzu`nda oyuncusu olan bozuk/kısmi hesapta havuz boş gelir.

[ÖNEM 3] Çevrimiçi kaydında `avatar` ve bağlantı kopunca otomatik `online: false` yok | KÖK 15756 (`onDisconnect().update`), 15760 (`avatar`) | Godot'da yok (`hizmet.gd` `_aktif_yaz()` REST kullandığı için `onDisconnect` yok ve `avatar` alanını göndermiyor) | Uygulama zorla kapatılırsa kullanıcı `lastSeen` eskiyene dek çevrimiçi görünebilir; yönetici panelinde profil fotoğrafı eksik kalır.

[ÖNEM 3] Geri bildirimde video süre sınırı (3 dk), yükleme ilerlemesi, ham boyut sınırı ve canlı yanıt yok | KÖK `ortak.js` `SahaYukleme` (60 MB ham resim, 15 MB sıkıştırılmış limit, `%` ilerleme çubuğu, `maxSn: 180` sn video sınırı), `saha.html` 16176 (`sahaGbDinle` canlı dinleme) | Godot'da eksik (`menu_ek.gd` `_gb_yukle()` sadece 50 MB video kontrolü ve `"Dosya yükleniyor…"` yazısı gösteriyor; `hizmet.gd` `gb_yanit()` girişte bir kez çalışıyor) | 3 dakikadan uzun video yüklemeye çalışılır, ilerleme yüzdesi görünmez; oturum sırasında gelen yönetici yanıtı uygulama yeniden açılana dek bildirilmez.

[ÖNEM 3] Geri bildirim sürüm bilgisi ve teşhis paketi eksik | KÖK 16137-16162 (`APP_BUILD`, `durum`, `sekme`, `mac`, `fb`, `ag`, `cevrimici`, `hatalar`, `sessiz`, `teshis`) | Godot'da farklı/eksik (`veri.gd` `SURUM := "Godot deneme"` sabit; `teshis` içinde yalnızca `surum, cihaz, ekran, lig, uid, takim` var) | Yönetici geri bildirimlerde gerçek sürüm numarasını, hata geçmişini ve ağ/ekran durumunu göremez.

[ÖNEM 3] Yenilikler penceresinde kategori rozetleri ve "Geri Bildirim Gönder" düğmesi yok | KÖK `ortak.js` `SahaDestek.yenilikler` (Hata Düzeltmesi / Tasarım / Yeni Özellik / İyileştirme rozetleri ve geri bildirim düğmesi), `saha.html` 16208 (canlı dinleme) | Godot'da eksik (`menu.gd` `yenilikler()` düz madde listesi gösteriyor; `sahaSurumNotlari` girişte bir kez okunuyor) | Sürüm notları kategorisiz görünür; pencereden doğrudan geri bildirime geçilemez.

[ÖNEM 3] Zorunlu güncelleme ekranı giriş ekranında üst bant yerine tam ekran perde | KÖK `ortak.js` `SahaGuncelleme.goster()` (`!benimUid` iken `#sahaGuncelleBant` üst şeridi) | Godot'da farklı (`uyari.gd` `_guncelle_bak()` her durumda tam ekran perde açıyor) | Giriş yapmamış kullanıcı da giriş ekranı yerine tam ekran güncelleme uyarısı görür (güncelleme düğmesi yine çalışır).

[ÖNEM 3] Lig verisi, görseller ve yönetici ayarları canlı dinlenmiyor | KÖK 14627-14690 (`activeDisplayLeague`, `teams`, `matches`, `leagueName`), 14740-14764 (`sahaGorunum`) | Godot'da farklı (`veri.gd` ve `hizmet.gd` açılışta/girişte tek seferlik REST GET yapıyor) | Yönetici arka plan, logo, reklam panosu veya aktif lig değiştirdiğinde uygulama yeniden açılana dek yansımaz.

[ÖNEM 3] `_dalKaydet` (yönetici veritabanı dal kaydı) yok | KÖK 14201-14224 (`_dalKaydi/<k>`) | Godot'da yok | Son kullanıcıyı etkilemez; yalnızca yönetici tarafındaki dal keşfine katkı sağlamaz.

[ÖNEM 3] Google bağlama bildirimi (`google_sonuc`) — belirsiz | KÖK 15643-15649 (`sahaGoogleBaglandi` olayıyla başarı/baska/hata bildirimi) | Godot'da `veri.gd` `google_sonuc` sinyalini yayıyor ancak verilen dosyaların hiçbirinde (`giris.gd`, `menu.gd`, `menu_ek.gd`, `hizmet.gd`, `uyari.gd`) bağlanmıyor; `main.gd` gövdesi verilmediği için `belirsiz` | `main.gd` bağlamıyorsa kullanıcı giriş sonrası bekleyen Google hesabının bağlanıp bağlanmadığını bildirim olarak görmez.

[ÖNEM 3] Yönetici SL bildirimlerinin ardışık gecikmesi — belirsiz | KÖK 15190 (`i * 4400` ms aralık) | Godot'da `menu_ek.gd` `bildirimler()` en çok 3 bildirimin hepsini `_sonra(0.2, ...)` ile aynı anda tetikliyor (`main.gd` `_bildir` kuyruğu görülmediği için `belirsiz`) | `_bildir` kuyruklamıyorsa birden fazla işlemde yalnızca son bildirim okunabilir.

---

### Verilmeyen Dosyalar (eksik sayılmadı)
- `main.gd` gövdesi (yalnızca işlev adları verildi): `mac_ici_kadro` (maça dönüş çubuğu), `_duraklat` (`p-ayar`), `_mac_sonu_paneli` (`p-end`), `_bildir`, `_ekonomi_dongu`, `lig_lobi_gir`, `ligMacHavasi` karşılığı, ilk girişte `rehber_ac()` / eğitim önerisi ve `google_sonuc` bağlantısı.
- `hud.gd`: dokunmatik maç düğmeleri (`tb-sut`, `tb-kos`, `tb-pas`, `tb-mud`, `tb-kay`).
- `ses.gd`: `SAHA_SES` (menü tuş sesi, arka plan müziği kuyruğu/karıştırma, `sesDurumKart`).
- `project.godot`: yatay ekran kilidi (`#dikey` uyarısı karşılığı).

### Yalnızca Tarayıcıya Özgü Olanlar
- `surum.json` üzerinden otomatik/sessiz sayfa yenileme ve Service Worker / `caches` temizliği (`ortak.js` `SahaGuncelleme.sunucuIzle`, `guncelle`).
- `favicon` / `apple-touch-icon` güncellemesi (`saha.html` 14733-14736).
- `davetLinkIsle` URL sorgu parametresi ile davet açma (`saha.html` 15208).
- Tarayıcı `popup`/`window.__appGoogle` dönüş köprüsü ve `heic2any` HEIC dönüştürücü yükleme (`ortak.js`).
- `pagehide` / `visibilitychange` tarayıcı olayları (Godot'da `NOTIFICATION_APPLICATION_PAUSED/RESUMED` kullanılıyor).
- `navigator.audioSession` / Web Audio `AudioContext.resume()` kilidi açma (`saha.html` 14820-14828, 15086).

KARAR: RET
