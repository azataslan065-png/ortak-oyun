<!-- yazan: gemini-3.6-flash -->
Tarafımdan gerçekleştirilen kod ve arayüz denetimi sonucunda tespit edilen eksiklikler, uyumsuzluklar ve eksik özellikler aşağıda önem sırasına göre listelenmiştir:

[ÖNEM 1] Google ile Giriş ve Hesap Bağlama Desteği | KÖK 2319, 15619-15649, ortak.js (SahaGoogle) | yok | Kullanıcı Google hesabı ile tek tıkla giriş yapma ve mevcut SAHA hesabına Google kimliğini bağlama imkanını kaybediyor; her defasında isim ve şifre yazmaya mecbur kalıyor.
[ÖNEM 1] Şifre Gösterme/Gizleme (Göz) Düğmesi | KÖK 2309 (`gsGoz`) | yok | Kullanıcı giriş yaparken `secret = true` olan şifre alanına ne yazdığını (göz düğmesine basarak) göremiyor; mobil klavyelerde hatalı şifre yazımını fark edemiyor.
[ÖNEM 1] Giriş Ekranında Profil Fotoğrafı Önizlemesi | KÖK 2290, 15583 (`gsAvatar`, `gsProfilAra`) | eksik | Kullanıcı giriş alanına ismini yazdığında hesabına ait Puan Tablosu profil fotoğrafı çekilip gösterilmiyor; yalnızca ismin baş harfi gösterildiği için doğru hesaba baktığını şifreyi girmeden doğrulayamıyor.
[ÖNEM 1] Giriş Ekranı "Beni Hatırla" Onay Kutusu | KÖK 2312-2315 (`gsHatirla`) | yok | Kullanıcı giriş ekranında cihazın kimliğini hatırlayıp hatırlamayacağını kendisi seçemiyor.
[ÖNEM 1] Duraklatılan Maça Menü Kabuğundan Dönüş Çubuğu (`shellMacaDon`) | KÖK 2350-2352 | yok | Maç duraklatılıp menü kabuğuna geçildiğinde üstte beliren "Maça dön — maç duraklatıldı" yeşil yönlendirme çubuğu gösterilmiyor; kullanıcı duraklatılmış maça menüden kolayca dönemiyor.
[ÖNEM 1] Üst Bar Profil Fotoğrafı Gösterimi (Avatar URL) | KÖK 2356, 16085-16098 (`sahaAvatarCiz`) | eksik | Godot sürümünde (`menu.gd` satır 122-127) `_profil_avatar` yalnızca ismin baş harfini çiziyor; kullanıcının hesabında tanımlı profil resmi URL'si üst barda yüklenip gösterilmiyor.
[ÖNEM 2] Hesap Hareketleri (SL Gelir/Gider Dökümü ve Detaıı) Penceresi | KÖK 15142-15173 (`sahaParaHareketleri`) | yok | Kullanıcı bakiye detayını, son 30 günlük Gelir/Gider/Net hesap özetini, maç kazançlarını, transfer harcamalarını ve yönetici düzenleme geçmişini liste halinde inceleyemiyor.
[ÖNEM 2] Yönetici Bakiye Düzenleme ve Şüpheli İşlem Bildirimleri | KÖK 15123-15136 (`sahaSupheliBildirim`), 15174-15192 (`sahaParaBildirim`) | yok | Yöneticinin hesaba gönderdiği/düştüğü SL bakiyesi değişiklikleri bildirim olarak ekrana gelmiyor; yönetici tarafından alınan şüpheli işlem kararları modal pencere olarak kullanıcıya gösterilmiyor.
[ÖNEM 2] Sezon Sonu Ödül Bildirimi | KÖK 15110-15119 (`sahaSezonOdulBildirim`) | yok | Sezon tamamlandığında kullanıcının kazandığı sezon sonu derece ödülü SL miktarı ve lig bilgisi bildirim olarak ekrana yansıtılmıyor.
[ÖNEM 2] Ana Menü Kabuk Durum Şeridi (`shellDurum`) | KÖK 2372, 16101-16127 (`shellDurumCiz`) | yok | Hesap onay durumu (yönetici onayı bekliyor/reddedildi), takım atama uyarısı ve bağlantı/okuma hataları menü üstünde sabit durum şeridi olarak bilgilendirilmiyor.
[ÖNEM 2] Lige Özel Bakım Modu Dinlemesi | KÖK 14591-14594 (`leagues/{sahaLigId}/maintenance`) | eksik | Godot sürümünde (`veri.gd` satır 188-212) bakım kontrolü yalnızca küresel `globalConfig/maintenanceSaha` için yapılıyor; aktif lige özel tanımlanan bakım modu dinlenmiyor ve devreye girmiyor.
[ÖNEM 2] Transfer İmzası Öncesi Katılım Kaybı ve Sözleşme Önizleme Kartı | KÖK 15485-15496 (`oyuncuSatinAl`, `_sahaOyuncuKartHtml`) | eksik | Godot sürümünde oyuncu satın alırken Bonservis bedeli, takıma katılınca oyuncunun yaşayacağı değer kaybı (katılım kaybı) ve imza sonrası kalan bakiye detaylı sözleşme kartında önizlenmeden doğrudan satın alma onayına geçiliyor.
[ÖNEM 3] Giriş Ekranı Yüklü Sürüm Rozeti (`surumRozet`) | KÖK 2330 | yok | Giriş ekranının alt kısmında sabit duran yüklü sürüm etiketi ("Yüklü sürüm: ...") gösterilmiyor.
[ÖNEM 3] Giriş Ekranı Cihaz Hesap Yönetimi / Unut Menüsü (`gsAyar`) | KÖK 2321, 15608-15618 (`gsAyarCiz`, `SahaGirisKabuk.ayarCiz`) | eksik | Giriş ekranındaki hesap ayarları panelinde cihazdaki hesabı unutma, şifre değiştirme veya Google hesabı bağlama seçenekleri yer almıyor.
[ÖNEM 3] Puan Tablosu Özel CSS Teması Dinleme (`sahaPtTemaDinle`) | KÖK 15536-15562 (`sahaPtTemaUygula`, `sahaPtTemaDinle`) | yok | Puan Tablosu profilinde kayıtlı özel renk temaları (`userProfiles/{vid}/temaCss`) Godot tarafında dinlenip uygulanmıyor.

---

### Tarayıcıya Özgü (Browser-Specific) Özellikler
- Service Worker önbellek temizleme ve SW güncelleme denetimi (`navigator.serviceWorker`, `caches.delete`, KÖK 16235)
- Tarayıcı Tam Ekran API'si (`requestFullscreen`, `exitFullscreen`)
- Web Uygulaması Manifest ve Favicon / Apple Touch Icon dinamik değişimi (`sahaFavicon`, `sahaAppleIcon`, KÖK 14733-14736)

---

KARAR: RET
