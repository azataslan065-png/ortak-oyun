<!-- yazan: gemini-4-helium -->
### Geliştirici Açıklamalarının Koddan Kontrolü
- **Doğrulananlar:**
  - `main.gd` `_lig_canli_ek`: Renkler `to_rgba32() >> 8` ile sayı olarak yazılıyor, kaleci renkleri `tabela.kit` içinde ayrı (`[jer, shr, gk]`), `tabela.gb`, `dg`, `kadro`, `tk`, `ol` alanları mevcut ve KÖK `_sahaIzle*` biçimiyle uyumlu.
  - `mac_veri.gd`: Isı haritası (`sahaIsi`), şut haritası (`sahaSutlar`), oyuncu puanları (`sahaOyuncuPuan`), olay kaydı (`sahaOlayKaydi`), sarı kart birikimi/ceza/sakatlık ve `sahaGeriAl`, özet/VAR (`kodla`, `_ozet_yaz`, `sahaOzetVar`) ve maç sonu arka plan oynatımı (`oynat_basla`) mevcut.
  - `main.gd` `_kontrol_duzen_bitti`: Vazgeçildiğinde `_duzen_once` ile eski parlaklık/boyut geri yazılıyor.
  - `main.gd` `_mac_sonu_kayit` ve `sonuc_paylasilir`: `mac_tur == "serbest"` iken kayıt ve sohbet paylaşımı atlanıyor (ancak `_mac_bitti` içindeki `_gecmis_yaz` atlanmıyor — aşağıda listelendi).
  - `mac_ekran.gd` `_panel`: Duraklatma ekranı KÖK `p-ayar` ile aynı düğmeleri gösteriyor (Ses, Ses düzeyi, Radar, Grafikler, Kadro, Oyuncu değişikliği, kol bağlıyken Kol tuşları, Üst menüye dön, Devam et).
  - `klip.gd`: Canlı → sevinç → üç açılı tekrar, gole göre değişen skor, `SAHA` yazısı, kayıtlı spiker/yorumcu ve gol müziği mevcut (iki küçük eksik aşağıda).
  - `main.gd` `_mac_sonu_kayit`: `arkadas.trn_sonuc` ve `arkadas.dereceli_mac_sonu` çağrıları mevcut.
  - `uyari.gd`: `minSurum`, teşhis rozeti (`diagnostics/flags`), cihaz kartı (`diagnostics/devices`), düşük FPS/ağ/veri tasarrufu/RTT/düşük pil uyarıları mevcut.
  - `hizmet.gd`: Günlük ödül, görev/başarım (gizli `lig` sekmesinde bildirim kapalı), duyuru, ETag'li takım seçimi, reklam panoları/gol animasyonu, hakem havuzu, çevrimiçi kaydı, sürüm notları, logo temizleme, teşhis ve yarıda kalan maç temizliği mevcut.
  - `baglam.gd`: Turnuva/lig/şampiyonluk bağlam kontrolleri mevcut.
  - `sonuc_kart.gd`: 1080×1080 sonuç görseli KÖK `macSonucGorsel` ile aynı alanları içeriyor.

---

### Bulgular (Önem Sırasına Göre)

[ÖNEM 2] Kontrol eğitimi klavye ipuçları varsayılan tuşlarla çelişiyor | KÖK: (eğitim bölümü bu parçada verilmedi; Godot içi çelişki `hud.gd` `TUS_VARSAYILAN` ↔ `main.gd` `EGT_ADIM`) | Godot'da farklı | `hud.gd` `TUS_VARSAYILAN` içinde `pas: KEY_E`, `sut: KEY_SPACE`, `mudahale: KEY_F`, `beceri: KEY_X`, `degistir: KEY_Q`, `asirtma: KEY_G`, `plase: KEY_B` iken `main.gd` `EGT_ADIM` klavye metinleri hâlâ `pas` için `K`, `calim` için `L`, `sut` için `J`, `asirtma` için `Q` ve `Shift + J`, `duran` için `K ya da J` diyor; klavyeyle eğitim oynayan kullanıcı yanlış tuşlara yönlendirilir.

[ÖNEM 2] Maç sonu ve devre arası ekranlarında `P` tuşu (devre arasında ayrıca Android geri) paneli kapatıp oyuncuyu kilitli bırakıyor | KÖK: 35205-35209, 33790 | Godot'da farklı | KÖK'te `p-end` açıkken `P`/`Esc` duraklatmayı tetiklemez, Android geri `macSonuEkran`'da `macSonuEkraniKapat()` çağırır. Godot `kol_menu.gd` `_input` ve `_notification` içinde `_panelde()` `mac_katman.visible` olduğu sürece `true` döner; `durum == "bitti"` veya `"devre"` kontrolü olmadan `ana._devam()` çağrılıp panel gizlenir (`mac_sonu()` zaten `hud.visible = false` yaptığı için kullanıcı bitmiş ya da devre arasındaki maçta arayüzsüz kalır).

[ÖNEM 2] `_mac_bitti()` içindeki `_gecmis_yaz`, lig, arkadaş ve serbest maçları `"tur": "ai"` olarak dinamik zorluk geçmişine yazıyor | KÖK: 33017-33022 | Godot'da farklı | KÖK'te AI maç kaydı yalnız `mod === 'mac' && !window._sahaIzleModu && window._sahaAntrenmanTur !== 'serbestMac'` koşulunda yapılır. Godot `main.gd` `_mac_bitti()` yalnız `if not demo and ant_tur == "":` kontrolüyle `_gecmis_yaz(skor[0], skor[1])` çağırıyor; bu işlev her maçı `"tur": "ai"` ve çevrimiçi konukta bile `skor[0]`'ı `"ben"` olarak `user://gecmis.json`'a yazdığından `dinamik_kat()` (dinamik zorluk) bozuluyor.

[ÖNEM 3] Gol klibinde ikinci anons çağrısı (`a2` + `soy`) ve saha kenarı LED gol kutlaması yok | KÖK: 31453, 31498, 31521, 31554 | Godot'da eksik | Godot `klip.gd` `_ses_hazirla` yalnız `G.a1` + `G.soy` çalıyor (`G.a2` ve ikinci `G.soy` yok); ayrıca top çizgiyi geçtiğinde (`_golde`) `stadyum.gol(...)` tetiklenmiyor. Kullanıcı indirilen gol videosunda ikinci anons tekrarını ve LED gol efektini görmez.

[ÖNEM 3] Sonuç görseli ve gol klibi kaydedildiğinde sistem paylaşım penceresi açılmıyor | KÖK: 30988-30991, 31576-31581 | Godot'da eksik | Godot `main.gd` `sonuc_gorsel()` ve `klip.gd` `kaydet()` / `mac_ekran.gd` dosyayı yalnız diske kaydediyor; gol klibi düğmesi de tekrar paylaşım düğmesine dönüşmeden devre dışı kalıyor. Kullanıcı tek dokunuşla başka uygulamalara paylaşamıyor.

[ÖNEM 3] Maç sonu arka plan önemli anlarında hakem konumları ve top dönüşü uygulanmıyor | KÖK: 30599-30600, 30643 | Godot'da eksik | Godot `mac_veri.gd` `_kare()` hakem verilerini (`hk`) kaydediyor ancak `kare_uygula()` yalnız top konumunu ve oyuncuları güncelliyor; hakemlere konum uygulanmıyor ve top hareket ederken dönmüyor.

[ÖNEM 3] Konsol kolu maç sırasında ilk kez bağlanırsa tuş atama ekranı maç sonuna ertelenmiyor | KÖK: 33876, 33888 | Godot'da eksik | Godot `kol_menu.gd` `_kol_degisti`, `ana.oyun_acik` iken doğrudan `return` ediyor (`_kolAtamaBekle` benzeri erteleme yok). Maç içinde ilk kez kol bağlayan oyuncuya maç bitince tuş atama penceresi otomatik açılmıyor.

[ÖNEM 3] Kolda `bsk` (topa baskı) tuşu `sut_basili`/`sut_sure` durumunu paylaşıyor | KÖK: 33951-33952 | Godot'da farklı | KÖK'te `OYN[o].baski` ile `OYN[o].ch` ayrıdır. Godot `hud.gd` `_bas("bsk", ...)` savunmada `sut_basili = true` ve `sut_sure = 0.0` yaptığı için baskı sırasında Şut düğmesinde sarı güç halkası dolar ve top kazanılırsa `bsk` bırakılana kadar `sut_basili` açık kalır.

[ÖNEM 3] Kontrol yerleşimi düzenlemede joystick tutma yarıçapı sabit 80 px | KÖK: 34277-34283 | Godot'da farklı | Godot `hud.gd` `_duzen_input` diğer düğmelerde `D[k][1] * 1.3` ölçekli alan kullanırken `stick` için sabit `< 80.0` px kontrol ediyor; yüksek çözünürlükte veya büyük düğme ölçeğinde joystick'i tutup sürüklemek zorlaşır.

[ÖNEM 3] Değişiklik panelinde klavyede `Space` tuşu seçim yapmıyor | KÖK: 35200 | Godot'da eksik | Godot `kol_menu.gd` `_input` yalnız `KEY_ENTER`/`KEY_KP_ENTER` tuşlarını `menuSec` olarak işliyor; klavyeyle `Space` basarak değişiklik seçimi yapılamıyor.

[ÖNEM 3] `SahaSensor` canlı tanısal kontrolleri (NaN konum, donuk saat, takılan duran top, saha dışı top, bayat canlı yazım, askıda ses) | KÖK: 36481-36524 | Godot'da yok (`uyari.gd`'de yalnız FPS, ağ, veri tasarrufu, RTT, pil, cihaz kartı ve teşhis rozeti var) | Yalnız yönetici teşhis kayıtlarını etkiler; kullanıcı doğrudan bir özellik kaybetmez.

---

### Yalnızca Tarayıcıya Özgü Olanlar
- `herZamanTamEkran` / `tamEkran` Fullscreen API (KÖK: 34163-34177, 35160, 35347-35350).
- `kolGeriKoruma` `history.pushState` / `popstate` (KÖK: 34314-34333; Godot'da `NOTIFICATION_WM_GO_BACK_REQUEST` var).
- `MediaRecorder` / `captureStream` / `VideoEncoder` / `OfflineAudioContext` / `_webmYaz` / `webmSureYaz` ve `meSpeak` tabanlı Web özet/klip indirme motoru (KÖK: 30109-30234, 31054-31257; Godot'da yerel `medya.gd` + `klip.gd` kullanılıyor).
- `webglcontextlost` / `webglcontextrestored`, `userAgent` / `userAgentData` / `matchMedia(standalone)` ve `performance.memory` / `navigator.connection` (KÖK: 36527-36531, 36593-36599, 36637-36675).
- Çerçeve (`window.parent.postMessage`) YouTube-benzeri izleyici köprüsü ve `?izle=1` / `?ozet=1` / `?var=` URL modları (KÖK: 35254-35671, 36001-36056, 36738-36754).
- `beforeunload` / `pagehide` ile `devamKaydet` (KÖK: 34624-34645).
- `giris-ekrani` şifre göz / profil avatar önizleme ve Google giriş düğmeleri (`p-start` DOM bağları, KÖK: 35078-35151; ilgili Godot dosyası verilmedi).
- `_kareAtla` / `_vsyncDt` / `visualViewport` / `orientationchange` tarayıcı kare/boyut düzeltmeleri (KÖK: 34396-34431, 35218-35220).

### Verilmeyen Dosyalar / Bölümler (Eksik Sayılmadı)
- `veri.gd`, `arkadas.gd`, `ses.gd`, `medya.gd`, `canli.gd`, `menu.gd`, `ag_ekran.gd`, `gecis.gdshader`, `nv12.gdshader`.
- `main.gd` içinde yalnız adı verilen işlev gövdeleri: `_perf_adim`, `_gelisim_mac_sonu`, `_yorgunluk_yaz`, `_mvp_paket`, `oda_cik`, `kontrol_duzen_ac`, `_kayit_kare`, `devre_arasi`, `_uzatma_ver`, `_gol_tekrar_*`, `ag_mac_baslat`.
- `saha.html` içinde bu parçada bulunmayan kısımlar (ör. `degisimSec`, `TUS_VARSAYILAN`, `EGT_ADIM`, `b-again`).
- **Belirsiz:** `main.gd` `oda_cik()` gövdesi verilmediği için, canlı bir lig maçından "Üst menüye dön" ile çıkıldığında `isLive: true` bayrağının hemen temizlenip temizlenmediği (`hizmet.mac_gecersiz` yalnız 3 dk sonra `yarim_maclar()` içinde çağrılıyor) bu dosyalardan kesin doğrulanamadı.

KARAR: RET
