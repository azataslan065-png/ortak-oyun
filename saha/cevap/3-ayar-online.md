<!-- yazan: gemini-4-helium -->
`[ÖNEM 1] Lig ve Arkadaş maçı sekmeleri varsayılan olarak gizli | KÖK 19590-19616 (`sayArkadasCiz`, `sahaSayfaGizli`) | farklı (Godot `menu.gd` içinde `const GIZLI := {"lig": true, "arkadas": true}`; yalnızca `--gizli-ac` komut satırı argümanıyla açılıyor) | Normal kullanıcı Arkadaş maçı, oda kurma/katılma, arkadaşlar listesi, dereceli sıralama, mini turnuva ve Lig sekmelerine erişemiyor.`

`[ÖNEM 1] Çevrimiçi varlık kaydı (`sahaCevrimici/{uid}`) hiç yazılmıyor | KÖK 19623-19639 (`cevrimiciBasla`, periyodik `ref.set`, `onDisconnect().remove()`, `pagehide`) | yok (Godot `arkadas.gd` `basla()` yalnızca `sahaCevrimici` dalını dinliyor, kendi kaydını yazmıyor ve çıkışta silmiyor) | Kullanıcı diğer oyunculara hiç "Çevrimiçi" görünmüyor; arkadaş listesindeki "Davet et" düğmesi çevrimiçi şartına bağlı olduğundan davet akışı kilitleniyor.`

`[ÖNEM 1] Online maçta hızlı mesaj / emote sistemi yok | KÖK 20594-20639 (`HIZLI_MESAJLAR`, `odaHizliBaslat`, `hizliDugmeGoster`, `hizliMenu`, `hizliGonder`, `hizliBalon`) | yok (Godot `main.gd` işlev listesinde ve verilen hiçbir dosyada `hizli*` sistemi yok) | Çevrimiçi maç sırasında 10 hazır mesaj ve emote ile sohbet balonları gönderilemiyor.`

`[ÖNEM 1] Online maçta rakip duraklattığında gösterilen özel ekran yok | KÖK 20672-20710 (`odaDuraklatEkrani`, `#odaDuraklatKutu`) | yok (Godot `main.gd` işlev listesinde ve `mac_ekran.gd` içinde rakibin duraklatma penceresi yok) | Rakip maçı duraklattığında kullanıcı "{ad} maçı duraklattı" uyarısını göremiyor ve bu sürede kendi oyuncu değişikliği/kadro ekranını açamıyor.`

`[ÖNEM 1] Online maçta duraklatma senkronizasyonu doğrulanamıyor | KÖK 20641-20668, 20711-20724 (`odaDuraklatYaz`, `odaDuraklatUygula`, `odaDuraklatDinle`) | belirsiz (Godot `main.gd` işlev adları listesinde `duraklat` ağ senkronu için ayrı işlev görünmüyor, gövde verilmedi) | Rakip duraklattığında ya da devam ettiğinde maçın iki tarafta eşzamanlı durup sürmemesi riski var.`

`[ÖNEM 2] Klavye tuş ayarları bölümü yok | KÖK 19305 (`_tusAyarHtml()`) | yok (Godot `menu.gd` `_ayarlar()` içinde klavye tuş ayar kartı yok) | Klavyeyle oynayan kullanıcı tuş ayarlarını göremiyor ve değiştiremiyor.`

`[ÖNEM 2] Konsol kolu gelişmiş ayarları ve durum/özet kartı yok | KÖK 19306-19318, 19542-19559 (`KOL_GRUPLAR`, `kolHareket()`, `kolAyarShellCiz()`, canlı test, çubuğu algıla) | eksik (Godot `_ayarlar()` içinde yalnızca tek satır metin + "Kol tuşlarını ata" düğmesi var; `_kol_sayfa()` içinde bağlı kol rozeti/tuş sayısı, gruplanmış tuş rozet özeti, çubuk seçimi [Otomatik/Sol/Sağ/Özel eksen], ölü bölge %, tepki eğrisi [hassas/doğrusal], X/Y eksen tersleme, titreşim açık/kapalı ve gücü, canlı test ve çubuğu algıla yok) | Kullanıcı kol hareket ayarlarını, titreşimi ve çubuk tanıma sorunlarını çözemiyor; mevcut atamaların özetini ayarlar sayfasında göremiyor.`

`[ÖNEM 2] Forma renkleri canlı önizleme penceresi ve uyarıları yok | KÖK 19285, 19348-19386 (`formaSecAc`, `_formaSecHtml`, `formaSvg`, `_renkFark < 60`, tanımsız takımda kilitleme, maçta anında `takimUygula()`) | farklı/eksik (Godot `menu.gd` `_ayarlar()` içinde yalnızca iki metin döngü düğmesi [`formaBen`, `formaRakip`] var; "Sen vs Rakip" forma önizleme penceresi, benzer renk uyarısı, forması tanımsız takımda seçenek kilitleme yok; değişiklik sonrası maçta anında uygulama `belirsiz`) | Kullanıcı seçtiği formanın rakiple çakışıp çakışmadığını görerek seçemiyor; tanımsız formalarda geçersiz seçim yapılabiliyor.`

`[ÖNEM 2] Spiker konuşma hızı ayarı yok | KÖK 19258, 19437 (`spkHiz`: Yavaş / Normal / Hızlı) | yok (Godot `menu.gd` `_ayarlar()` Ses kartında `spkHiz` yok) | Kullanıcı spiker ve yorumcunun konuşma temposunu ayarlayamıyor.`

`[ÖNEM 2] Spiker insan sesi indirme/durum denetimi yok | KÖK 19257, 19423-19434 (`spkSes`, `spkSesDurumYazi()`, `SahaSes.hazirMi`, "İndir"/"Hazır", indirme yüzdesi, hata yeniden dene) | yok (Godot `menu.gd` `_ayarlar()` Ses kartında bu satır yok; indirme mantığı kısmen ses altyapısına/tarayıcıya bağlı olsa da kullanıcıya durum ve yeniden deneme kontrolü sunulmuyor) | Kullanıcı spiker ses paketinin hazır olup olmadığını, indirme yüzdesini göremiyor ve hata durumunda elle yeniden başlatamıyor.`

`[ÖNEM 2] Geri bildirimde yeni yönetici yanıtı rozeti ve fotoğraf/video ekleme yok | KÖK 19321 (`window._sahaGbYeniYanit`, "fotoğraf/video eklenebilir") | yok (Godot `menu.gd` `_ayarlar()` içindeki "Geri bildirim gönder" düğmesinde yeni yanıt rozeti yok; `_gb_sayfa()` içinde yalnızca metin alanı var, dosya/medya ekleme yok) | Kullanıcı yeni yönetici yanıtı geldiğini ayarlarda fark edemiyor; hata bildirirken ekran görüntüsü ya da video ekleyemiyor.`

`[ÖNEM 2] Tıklanabilir davet bağlantısı ve bağlantıdan otomatik katılım yok | KÖK 19811-19834 (`davetLinkUrl`, `davetLinkPaylas`, `davetLinkIsle`) | eksik (Godot `arkadas.gd` `paylas()` yalnızca düz metin kopyalayıp WhatsApp açıyor; oda/turnuva URL'si üretilmiyor ve bağlantıyla doğrudan odaya/turnuvaya katılma yok) | Davet edilen oyuncu kodu elle girmek zorunda kalıyor.`

`[ÖNEM 2] Deneme motoru anahtarları (`yeniHareket`, `yeniSurus`) yok | KÖK 19333-19336 (`ayarYeniHareketAcKapa`, `ayarYeniSurusAcKapa`) | yok (Godot `menu.gd` `_ayarlar()` Görüntü kartında yok; yeni motorun Godot'da sabit açık olup olmadığı `belirsiz`) | Kullanıcı yeni hareketler ve yeni top sürme modlarını açıp kapatamıyor.`

`[ÖNEM 2] Ağ kalitesi göstergesi (4 çubuk + RTT tooltip) ve cihaz gücüne göre host seçimi doğrulanamıyor | KÖK 19578-19586, 20254, 20505-20536 (`_cihazGucPuani`, `simHost: 'konuk'`, `ODA_AG`, `odaAgCubuk`) | belirsiz (Godot `main.gd` işlev adları listesinde `ag_cubuk` veya cihaz gücü hesaplama işlevi görünmüyor, gövde verilmedi) | Bağlantı kalitesi ve RTT göstergesi ile güçlü cihazın host seçilmesi eksik olabilir.`

`[ÖNEM 2] Online oda kadro paketi, alan bazlı maç dinleme, ağ paket alanları ve kadro eşitleme/onarım/hesap kurma doğrulanamıyor | KÖK 20081-20097, 20166-20198, 20295-20356, 20749-20931, 21042-21257, 21302-21453 (`_odaKadroPaket`, `_odaMacDinle`, `odaNetDurumYaz` alanları [`nm`, `pen`, `duran`, `tr`, `gb`, `dg`, `tk`, `lb`, `so`, `sp`, `ve`, `kc`, `vb`, `hv`, `h`, `hf`, `gk`], konuk `dg`/`tgec`, `koptuKutu`, `sahaKadroTabloyaYaz`, `sahaBosKadroOnar`, `_baslangicOyunculariEkle`, `hesapKur`) | belirsiz (Godot `main.gd` gövdesi ve `veri.gd` dosyası verilmedi; yalnızca işlev adları listesinde bazıları görünüyor, `_oda_kadro*` ve `tgec` karşılıkları listede yok) | Gerçek ilk 11 aktarımı, konuk değişiklik/tören-tekrar geçme, kopma ekranı, otomatik başlangıç kadrosu onarımı ve tablo senkronu doğrulanamıyor.`

`[ÖNEM 3] Ses ve dokunmatik kaydırıcılarında canlı uygulama ve tuş sesi önizlemesi yok | KÖK 19244-19254, 19294-19299, 19470-19476, 19521-19533 (`oninput`, `sesTus` değişince `sahaTusSesi()`) | farklı (Godot `menu.gd` `_kayan()` ayarı yalnızca `drag_ended` sırasında kaydediyor ve `sesTus` için önizleme sesi çalmıyor) | Kaydırırken ses seviyesi ve menü tuş sesi anında duyulmuyor.`

`[ÖNEM 3] Lobi ekranında turnuva kodu, "Hazır"/"Bekliyor" rozetleri ve "Odayı kapat" metni eksik/farklı | KÖK 21266-21287 (`_odaLobiHtml`) | eksik/farklı (Godot `arkadas_sayfa.gd` `_lobi()` içinde turnuva kodu `tid` gösterilmiyor, oyuncular için "Hazır"/"Bekliyor" rozeti yok, oda sahibi düğmesinde "Odayı kapat" yerine "Odadan çık" yazıyor, "Davet bağlantısını paylaş" yerine "Davet et" yazıyor) | Görsel netlik ve durum geri bildirimi azalıyor.`

`[ÖNEM 3] Ayar kartları ve açıklamalarında metin farkları | KÖK 19273, 19274, 19280, 19301 (`sayAyarCiz`) | farklı/eksik (Godot `menu.gd`'de Hava ayarı Görüntü kartına taşınmış ve "yağmurda top kayar, karda yavaşlar, siste uzun pas zorlaşır" oynanış açıklaması kaldırılmış; Kamera açıklamasında "V tuşu" bilgisi yok; VAR açıklamasında "(tek kişilik maç)" kısıtı yok; Dokunmatik kontrollerdeki sürükleme açıklaması yok) | Kullanıcı bazı ayarların oynanış etkisi ve kısayolu hakkında daha az bilgi görüyor.`

`[ÖNEM 3] Oda kodu giriş alanında maksimum uzunluk farkı | KÖK 20071 (`maxlength="12"`) | farklı (Godot `arkadas_sayfa.gd` `_gir_ekrani()` içinde `le.max_length = 9`) | Başında/sonunda boşlukla yapıştırılan `Saha-1234` kodlarının son karakteri kırpılabilir.`

`[ÖNEM 3] Maç sırasında arkadaşlık kabul bildiriminin ertelenmesi | KÖK 19703, 19711, 19782 (`_macSuruyor()` erteleme) | farklı (Godot `arkadas.gd` `_yanit_al()` maç kontrolü yapmadan `_bildir()` çağırıyor; `_serit_ciz()` maçta şeridi gizliyor ama maç bitince yeniden çağrılması `belirsiz`) | Arkadaşlık kabul bildirimi maç sırasında ekrana çıkabilir; bekleyen şeridin maç bitiminde tekrar açılması garanti görünmüyor.`

`[ÖNEM 3] `pasManuel` davranışı doğrulanamıyor | KÖK 19396-19422 (`pasManuel`) | belirsiz (Godot `main.gd` işlev listesinde `_pas_manuel` adı var ancak gövde verilmedi) | Manuel pas yönlendirme ve alıcı seçimi kurallarının birebir aynı olup olmadığı denetlenemiyor.`

Yalnızca tarayıcıya özgü olanlar:
- `ayarTamEkranAcKapa`, `fullscreenchange` / `webkitfullscreenchange` (19485-19499): Tarayıcı Tam Ekran API'si.
- `window.matchMedia('(pointer:fine)')`, `navigator.maxTouchPoints` (19305): Tarayıcı işaretçi/dokunmatik algılama.
- `navigator.getGamepads` ve "tarayıcı ancak o zaman görür" uyarısı (19545, 19553): Web Gamepad API kısıtı.
- `navigator.hardwareConcurrency`, `navigator.deviceMemory` (19580): Tarayıcı donanım okuma API'leri.
- `addEventListener('pagehide', ...)` (19633): Tarayıcı sayfa kapanma olayı.
- `URLSearchParams(location.search)`, `history.replaceState`, `navigator.clipboard`, `navigator.share` (19811-19825): Web URL/Pano/Paylaşım API'leri.
- `localStorage` anahtarları (`saha_son_fps`, `saha-turnuva`, `saha-aktif-oda`; 19581, 19875, 19940, 19985, 20369, 20424): Godot tarafında `user://` dosyalarıyla yer değiştiriyor.
- `SahaSes` tarayıcı önbellekli insan sesi indirme altyapısı (19425-19434): Önbellek mekanizması tarayıcıya özgü (eksik UI kontrolü yukarıda ayrıca listelendi).

KARAR: RET
