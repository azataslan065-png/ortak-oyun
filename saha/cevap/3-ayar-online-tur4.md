<!-- yazan: gemini-4-helium -->
Aşağıdaki bulgular yalnızca bu pakette verilen KÖK (`saha/3-ayar-online.txt`) ve Godot dosyalarının kod karşılaştırmasına dayanmaktadır.

### Bulgular

`[ÖNEM 3] Hükmen (hk) bayrağı yöneten bitişinde yazılmıyor ve konukta okunmuyor | KÖK 20217, 20354, 20433 | eksik | Yöneten hükmen kazandığında _ag_host_adim son paketine "hk": 1 eklemiyor; _konuk_bitir de s.hk alanını okuyup hukmen işaretini açmıyor. Skor (3-0) ve bitiş yine doğru gider, ancak konuk sonradan geri döndüğünde (_geri_don_kontrol) "(hükmen)" etiketi görünmez.`

`[ÖNEM 3] Davet bağlantısı sabit /test/ yolunu kullanıyor | KÖK 19812 | farklı | KÖK bağlantıyı bulunduğu adresten (location.origin + location.pathname) üretir; Godot arkadas.gd LINK sabiti https://azataslan065-png.github.io/saha/test/saha.html?... olarak sabit. Canlı (ONEK == "") sürümde Arkadaş sekmesi açıldığında paylaşılan bağlantı test sayfasına gider (oda kodu metinde yine bulunduğu için elle yapıştırılınca çalışır).`

`[ÖNEM 3] Gol tekrarında ofsayt çizgisi (tk.o) yok ve VAR çizgisinde saldıran halkası (ve.o.z) yok | KÖK 20812, 20827, 21159-21160, 21177-21187 | farklı | Bilinçli tasarım farkı: Godot'da ofsayt incelemesi gol tekrarında değil VAR yayınında (vy.c) yapılır; vy.c yalnızca çizgi X konumlarını gönderir, KÖK'teki kırmızı saldıran halkası (atkZ) ve "Fark X m" tekrar bandı gönderilmez.`

`[ÖNEM 3] Bağlı konsol kolu özetinde tuş sayısı yok | KÖK 19551 | eksik | menu_kol.gd ozet() bağlı kolun adını gösterir ama KÖK'teki "Bağlı · X tuş" bilgisini göstermez.`

`[ÖNEM 3] Spiker sesi durum metni sadeleştirilmiş | KÖK 19257, 19423-19432 | farklı | menu.gd kayıt sayısını ("%d / %d kayıt cihazda") ve İndir/Hazır/Yeniden dene/%X düğmesini gösterir; KÖK'teki ayrıntılı açıklamalar (~30 MB, cihazdan yükleniyor vb.) yerine daha kısa metin çıkar.`

`[ÖNEM 3] Geri bildirim ayrı "Destek" kartında değil "Hesap" kartında | KÖK 19320-19324 | farklı | İşlev ve yeni yanıt rozeti (ek.gb_yeni()) mevcut; yalnızca Ayarlar sayfasındaki kart başlığı/yeri farklı.`

`[ÖNEM 3] Davetle odaya girişte hata mesajları farklı | KÖK 19802-19803 | farklı | arkadas.gd davet_yanit doğrudan oda_gir sonucunu kullanır; "Davet edilen oda kapanmış" / "Oda dolmuş" yerine "Bu numarada bir oda yok." / "Oda dolu." görünür.`

`[ÖNEM 3] Mobil cihazda harici klavye bağlı olsa da Klavye tuşları bölümü gizli | KÖK 19305 | farklı | menu.gd OS.has_feature("mobile") kontrolü yapar; ince işaretçi/klavye algılaması yoktur.`

`[ÖNEM 3] Başlangıç hesabında varsayılan amblem boş bırakılıyor | KÖK 21437 | farklı | hizmet.gd _takim_sec içinde amblem "" yazılır (KÖK'te '' simgesi).`

`[ÖNEM 3] Kurtarma kaydında (kurtar) sutlar ve _sahaDegisiklikOldu ayrı alan olarak yok | KÖK 20374-20375 | belirsiz | main.gd _kurtar_adim içinde olaylar, istat, mv, oyist ve deg alanları kaydedilir; sutlar ayrı anahtar olarak yok (mv içinde tutulup tutulmadığı bu paketten görülemiyor).`

`[ÖNEM 3] Gol sevinci sırasında (durum == "gol") kamera paketi (kc) gönderilmiyor | KÖK 20833 | farklı | Godot _ag_host_adim tören kamerasını tr.k, VAR kamerasını vy.k ile gönderir; gol sevincinde yalnızca gol: true gider (_konuk_adim verilmediği için konuğun kamerayı nasıl aldığı doğrulanamadı).`

`[ÖNEM 3] ODA_MAC_ALAN yalnızca 4 alan dinliyor (rovans dahil değil) | KÖK 20166-20167 | belirsiz | KÖK 20 alan dinler (rovans dahil). Godot main.gd ODA_MAC_ALAN = ["durum", "son", "konuk", "rovansBasla"]; maç bittiğinde _konuk_bitir ve _hukmen_bitir içinde _oda_dinlemeye_basla() çağrısı yok (aşağıdaki "Verilmedi" bölümüne bak).`

### Geliştirici açıklamalarının koddan kontrolü
- **menu_ek.gd (klavye + formalar) / menu_kol.gd (kol ayarları) / ag_ekran.gd (hızlı mesaj + duraklatma) / hizmet.gd _aktif_yaz:** Doğrulandı, mevcut.
- **arkadas_sayfa.gd kod_ayikla ve turnuva_ayikla:** Doğrulandı (`oda=`, `Saha-`, `T-`, 4 hane ve URI decode destekli).
- **menu.gd Spiker sesi (İndir/Hazır):** `menu.gd` çağrısı ve yüzde izleme doğrulandı (`ses.gd` verilmedi).
- **ag_olay.gd (`so`, `sp`, `gb`, `dg`, `is`, `tek`, `nm`, `rtt`, `qA`/`qB`):** Doğrulandı; hem gönderim hem saat farkından bağımsız bayatlık süzgeci doğru çalışıyor.
- **main.gd `cihaz_puani()`, `simHost == 'konuk'` takası, `_oda_kadro`/`_oda_kadro_uygula`, `if-match: null_etag`, `_gol_tekrar_adim` `tgec`, `_konuk_bitir` (`sure-doldu` + `son`), `_bag_kapat()`, konuk duran top uzun/ara/özel şut:** Doğrulandı. `arkadas.gd dereceli_mac_sonu` da takas edilmiş `ag_oda` alanlarıyla doğru rakip UID'yi buluyor.
- **arkadas_sayfa.gd `'Oda aranıyor…'` ve menu_ek.gd tanımsız formada kilit + uyarı:** Doğrulandı.
- **canli.gd yazma kuyruğu:** Doğrulandı (`atlanabilir` yazılarda aynı yola bekleyen eski istek yenisiyle değiştiriliyor, birikmiyor).
- **"`_oda_mac_dinle` maç bitince rövanş için yine bütün oda":** `_konuk_bitir` ve `_hukmen_bitir` içinde `_oda_dinlemeye_basla()` çağrısı **yok**; `_mac_bitti`/`_mac_sonu_paneli` verilmediği için bu iddia doğrulanamadı.

### Tarayıcıya özgü olanlar
- `ref.onDisconnect().remove()` ve `pagehide` dinleyicisi (KÖK 19629, 19633) → Godot'da REST ile 180 sn eskir + `NOTIFICATION_APPLICATION_PAUSED` / `durdur()` ile silinir.
- `location.search` ve `history.replaceState` ile açılışta `?oda=` / `?turnuva=` davet bağlantısını otomatik açma (`davetLinkIsle`, KÖK 19811-19834) → Godot'da yapıştırılan bağlantı `kod_ayikla` / `turnuva_ayikla` ile çözülür.
- `tamEkran` ve `fullscreenchange` (KÖK 19485-19499) → tarayıcı tam ekran API'si.
- `navigator.share` (KÖK 19818) → Godot'da Android sistem paylaşım penceresi (`paylas.gd`) ile karşılanıyor.

### Verilmedi / Doğrulanamadı
- `main.gd` içinde gövdesi verilmeyen işlevler: `_mac_bitti`, `_mac_sonu_paneli` (özellikle maç bitiminde `_oda_dinlemeye_basla()` çağrılıp rövanşın yeniden dinlenip dinlenmediği buradan doğrulanmalı), `_konuk_adim` (konuk tahmin, `frozen`, gol sevinci kamerası, ofsayt/tekrar görünümü), `_mac_sonu_kayit`.
- `hud.gd` (`_bas` içinde kol `ara`/`bec` tuşlarının Kay/Müdahale düğmelerine bağlı olduğu ve `ag_cubuk` çizimi/ipucu metni, KÖK 20533).
- `ses.gd` (`kayit_durum`, `kayit_indir`, `uzak_ses`, `uzak_soz`).
- `toren.gd` (gol töreninde konuğun `tgec` gönderip gönderemediği).
- `tema.gd` (`T.yazi()` içinde `yaziOlcek` uygulanıp uygulanmadığı).
- `veri.gd` (`sahaKadroTabloyaYaz` / `sahaBosKadroOnar` karşılıkları).

KARAR: ONAY
