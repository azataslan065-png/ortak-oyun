<!-- yazan: gemini-4-helium -->
[ÖNEM 1] Canlı izleme forma renkleri sayı yerine metin ve kaleci rengi yanlış | KÖK 35537-35552, 35684-35685 | farklı (`main.gd` `_lig_canli_ek`) | KÖK web canlı izleyicisi `typeof homeJer === 'number'` denetler ve `tabela.kit.h/a` dizisini doğrudan Three.js `color.setHex(...)` içine verir. Godot `hx()` ile `"#rrggbb"` **metni** yazdığı için web izleyicide forma renkleri uygulanamaz/bozulur; ayrıca `kit.h[2]` ve `kit.a[2]` (kaleci forması yuvası) içine `kaleci_rengi` yerine saha oyuncusu forma rengi (`evR[0]`, `depR[0]`) yazılıyor.

[ÖNEM 2] Maç sonucu görseli yerine ham ekran görüntüsü kaydediliyor | KÖK 30961-30998 (`macSonucGorsel`) | farklı (`main.gd` `sonuc_gorsel`) | KÖK 1080×1080 kare, saha çizgili, takım renk geçişli, maç türü/hafta başlıklı, 250px skorlu, penaltılı, en çok 6'şar golcülü, MVP ve tarih/kullanıcı alt bilgili temiz paylaşım kartı üretir. Godot sadece o anki ekranın ham görüntüsünü (`get_viewport().get_texture().get_image()`) aldığı için "Ana sayfaya dön", "Sohbette paylaş" gibi düğmeler görselin içinde kalır; maç türü, hafta, tarih ve kare tasarım kaybolur.

[ÖNEM 2] Sohbette paylaş kartında (`sahaMac`) yönetici, takım ID ve hafta eksik/yanlış | KÖK 30908, 31016-31036 (`macSonucuPaylas`) | eksik/farklı (`main.gd` `sonuc_paylas`) | Godot lig maçlarında `hafta`, `evSahip`, `depSahip`, `evTakimId`, `depTakimId` alanlarını hiç yazmıyor. Arkadaş maçlarında ise `depSahip`/`depTakimId` eksik ve kullanıcı **konuk** olsa bile `evSahip = ben` yazılıyor; sohbet kartlarında menajer adları ve hafta bilgisi kayboluyor ya da yanlış tarafa yazılıyor.

[ÖNEM 2] Gol klibinde maç içi anlatım (`an.soz`) ve stat anons gol çağrısı yok | KÖK 31270-31307, 31490-31502 (`_klipAnlatimHazirla`) | eksik (`klip.gd` `_ses_hazirla`) | KÖK o gol sırasında gerçekten söylenen spiker/yorumcu cümlelerini (`an.soz`) ve stadyum anonsçusunun gol çağrısını (`window._golCagriL`: giriş + golcü soyadı + devam + soyadı + gol müziği) klibe ekler. Godot yalnızca 1 rastgele kayıtlı `spiker/gol`, 1 rastgele `yorumcu/golY` ve (ev sahibi golüyse) rastgele `golMuzik` koyuyor; maçın kendi anlatımı ve anonsçunun golcü adını okuması kayboluyor.

[ÖNEM 2] Kol/Esc ve Android geri tuşu alt maç panellerinde yanlış/tepkisiz | KÖK 33744-33759, 33769-33797 (`_kolGeri`, `__appGeri`) | eksik/farklı (`kol_menu.gd` `_geri`, `_notification`) | `_geri()` yalnızca `"‹"`, `"Vazgeç"`, `"Kapat"`, `"Devam et"`, `"Hayır"` arıyor; `mac_ekran.gd` içindeki `"← Geri"` (`degisim`) ve `"Tamam"` (`ayarlar`) eşleşmediği için kol B / klavye Esc bu ekranları kapatamıyor. Ayrıca Android geri tuşu duraklatılmış herhangi bir alt paneldeyken (`degisim`, `mac_ici_kadro`, `kol`) bir üst panele dönmek yerine doğrudan `ana._devam()` ile maçı sürdürüyor.

[ÖNEM 2] Canlı ve maç sonu veri yolu (`sahaVeri/leagues/...` vs `leagues/...`) — belirsiz | KÖK 30813, 34568 | belirsiz (`mac_veri.gd` `lig_yaz`/`_havuz_yaz`/`_ozet_yaz`, `main.gd` `_lig_canli_adim`/`_lig_sonuc_yaz`, `hizmet.gd` `mac_gecersiz` → `sahaVeri/leagues/...`; ancak `main.gd` `sonuc_paylas` → `leagues/...`) | `scripts/veri.gd` verilmediği için `sahaVeri/` önekini web'in okuduğu `leagues/` yoluna yönlendirip yönlendirmediği doğrulanamadı. Yönlendirmiyorsa Puan Tablosu canlı veriyi, sonucu, ısı/şut haritasını, oyuncu puanlarını ve `sahaOzetVar` bayrağını göremez.

[ÖNEM 2] Kontrol yerleşimi düzenleyicide `Vazgeç` parlaklık/boyutu geri almıyor olabilir — belirsiz | KÖK 34237, 34261 (`dokDuzenKapat`) | belirsiz (`hud.gd` `_duzen_input`) | `hud.gd` içinde `par−`/`par+`/`boy−`/`boy+` düğmeleri `ana.ayarlar.yaz(...)` ile ayarı anında değiştiriyor; `Vazgeç` ise sadece `emit_signal("duzen_bitti", false, {})` gönderiyor. `main.gd` `kontrol_duzen_bitti` gövdesi verilmediği için eski `dokSaydam`/`dokBoyut` değerlerinin geri yüklenip yüklenmediği doğrulanamadı.

[ÖNEM 3] Maç sonu görselinde ve gol klibinde sistem paylaşım menüsü yok | KÖK 30989-30990, 31577-31580 (`navigator.share`) | yok (`mac_ekran.gd`, `main.gd` `sonuc_gorsel`, `klip.gd`) | Dosya Resimler/Filmler/İndirilenler klasörüne kaydediliyor ama doğrudan paylaşım penceresi açılmıyor.

[ÖNEM 3] Maç sonu arka plan özetinde an etiketi (`#msEtiket`) ve ses efektleri (`an.ses`) yok | KÖK 30568, 30610-30615, 30659, 30672 | eksik (`mac_veri.gd` `_oynat_adim`, `mac_ekran.gd` `mac_sonu`) | Arka planda dönen önemli anların hangisi olduğu (dakika, tür, oyuncu) ekranda yazmıyor ve vuruş/gol sesleri çalmıyor.

[ÖNEM 3] Gol klibi düğme etiketinde takım adı yok | KÖK 31319-31322 (`_klipEtiket`) | farklı (`mac_ekran.gd` `mac_sonu`) | `"42' Icardi · Takım"` yerine yalnızca `"Icardi 42'"` görünüyor.

[ÖNEM 3] Gol klibi çekilirken stadyum LED gol animasyonu tetiklenmiyor | KÖK 31521 (`ledGol`) | yok (`klip.gd`) | Gol klibindeki stadyum panolarında gol anına özel LED animasyonu oynamıyor.

[ÖNEM 3] Canlı izleme `tabela` paketinde `kadro`, `dg`, `gb`, `tk` alanları yok | KÖK 35936-35947, 36179 | eksik (`main.gd` `_lig_canli_ek`) | Web canlı izleyicide değişiklik bandı (`dg`), gol bandı (`gb`), kadro adları (`kadro`) ve tören/tünel kamerası (`tk`) senkronlanmıyor.

[ÖNEM 3] Düşük FPS/donma/dokunma gecikmesinde otomatik grafik düşürme yok | KÖK 36682-36717 (`kaliteyiDusur`) | yok (`uyari.gd`) | Godot 20 fps altında yalnızca teşhis kaydı yazıyor; KÖK gibi grafiği otomatik en alt kademeye indirip `"Cihaz zorlanıyor: grafik hafifletildi..."` bildirimi vermiyor.

[ÖNEM 3] Cihaz bilgi kartı (`diagnostics/devices/<id>`) ve zayıf ağ/RTT uyarısı yok | KÖK 36661-36670, 36722-36726 | yok (`uyari.gd`, `hizmet.gd`) | Yönetici cihaz modeli/GPU/ekran/ağ/pil özet kartını görmüyor; online gecikme >350 ms uyarısı `uyari.gd` içinde yok.

[ÖNEM 3] Kol bağlanma bildirimi ve ilk bağlanmada otomatik tuş ekranı açma yok | KÖK 33873-33876 (`kolOku`) | yok (`hud.gd`, `kol_menu.gd`) | Kol bağlandığında `"Kol bağlandı"` bildirimi çıkmıyor ve ilk kez bağlandığında tuş atama ekranı kendiliğinden açılmıyor.

[ÖNEM 3] Çoklu kolda son basılan kola otomatik geçiş yok | KÖK 33882-33887 (`_kolAktifIdx`) | yok (`hud.gd` `kol_no`) | Birden fazla kol bağlıyken seçili kol yoksa hep ilk kol (`L[0]`) kullanılıyor.

[ÖNEM 3] Takım ağırlığı değişiminde ekran bildirimi yok | KÖK 34139 (`agirlikSec`) | yok (`hud.gd` `agirlik_sec`) | Kısa süreli `"Takım ağırlığı: ..."` metin bildirimi gösterilmiyor.

[ÖNEM 3] Oyuncu değişikliği ekranında `R` tuşuyla kapatma yok | KÖK 35201 | yok (`kol_menu.gd`) | Klavyede `R` tuşu değişiklik panelini kapatmıyor.

[ÖNEM 3] Uygulama kapatılırken aktif lig maçını anında geçersiz sayma yok | KÖK 34638-34644 (`devamKaydet`) | farklı (`hizmet.gd` `mac_gecersiz` / `yarim_maclar`) | Godot maçı kapanışta değil, sonraki girişte 180 sn sessizlikten sonra temizliyor.

[ÖNEM 3] `mac_tur == "serbest"` kontrolü `_mac_sonu_kayit` içinde yok — belirsiz | KÖK 33017 (`_sahaAntrenmanTur !== 'serbestMac'`) | belirsiz (`main.gd` `_mac_sonu_kayit`) | `sonuc_paylasilir()` serbest maçı açıkça dışlarken `_mac_sonu_kayit()` yalnızca `ant_tur` ve `kur_ant` denetliyor; serbest maçta `kur_ant` boşsa yapay zekâ maçı gibi kaydedilebilir.

[ÖNEM 3] `ozet` kaydı FPS değeri | KÖK 30781 | farklı (`mac_veri.gd` `kodla`) | KÖK 15/30 fps, Godot 10 fps yazıyor (`ozetCoz` `o.fps` alanını okuduğu için oynatım bozulmaz, sadece daha düşük kare sıklığı).

### Geliştirici (Claude) açıklamaları kontrolü
- Gizli `lig`/`arkadas` sekmeleri ve `hidden` `sw-*` düğmeleri / `KeyH`: Eksik sayılmadı.
- İzleyici ekranları (`?izle=1`, `?ozet=1`, `?var=`): Eksik sayılmadı; veri biçimi denetlendi ve **`homeJer`/`awayJer`/`tabela.kit` metin-sayı ve kaleci rengi hatası**, **`tabela` eksik alt alanları** ve **`sahaVeri/` yolu (belirsiz)** bulundu. `ozetKodla` ikili biçimi (`L`, `K=7`, `Int16` *200/*10000, `an`, `hk`, `han`, `to_rgba32() >> 8`) KÖK `ozetCoz` ile uyumlu.
- Isı/şut haritası, oyuncu puanları, olay kaydı, sarı kart birikimi/ceza/sakatlık, geri alma günlüğü: `mac_veri.gd` içinde doğrulandı (mevcut).
- Turnuva sonucu ve dereceli puan: `main.gd` `_mac_sonu_kayit` → `arkadas.trn_sonuc` / `arkadas.dereceli_mac_sonu` çağrısı doğrulandı (`arkadas.gd` verilmedi).
- Kolla menü gezinme ve `KOL_VARSAYILAN`: `kol_menu.gd` ve `hud.gd` içinde mevcut (20 KÖK eylemi + `kam` var); ancak `_geri` / Android geri hatası bulundu.
- Duraklatma ekranı (`p-ayar`): `mac_ekran.gd` `_panel` içinde KÖK'teki görünür öğelerle birebir eşleşiyor (Ses, Ses düzeyi, Radar, Grafikler, Kadro, Oyuncu değişikliği, Kol tuşları [kol bağlıyken], Üst menüye dön, Devam et).
- Gol klibi: `klip.gd` içinde canlı → sevinç → geçiş → 3 açılı tekrar, gole göre skor, `S A H A` yazısı, kayıtlı spiker/yorumcu ve ev sahibi gol müziği doğrulandı; ancak `an.soz` ve anonsçu gol çağrısı eksik.
- Maç sonu arka planında önemli anlar: `mac_veri.gd` `oynat_basla` içinde doğrulandı (mevcut; yalnızca an etiketi ve ses yok).

### Dosyası verilmeyenler (verilmedi)
- `scripts/veri.gd` (`sahaVeri/leagues/...` yönlendirmesi ve `_temiz_anahtar`)
- `scripts/menu.gd` (konsol kolu ayar ekranı `kolAtamaCiz`, canlı çubuk/eksen testi, `kolCubukAlgila`, titreşim deneme düğmesi)
- `scripts/stadyum.gd` (4 dev stadyum ekranı `_stadEkran` ve tema konumları)
- `scripts/arkadas.gd` (`trn_sonuc` ve `dereceli_mac_sonu` iç mantığı)
- `scripts/medya.gd` (video kodlayıcı ve galeriye kayıt ayrıntıları)
- `scripts/oyuncu.gd` (`an_kaydi()` içindeki `A[2..4]` eksen sırasının `mac_veri.gd` `kodla()` ile uyumu)
- `main.gd` kesilen gövdeler (`_devre_arasi`, `_uzatma_ver`, `kontrol_duzen_bitti`, `_gol_tekrar_adim`, `toren`)

### Yalnızca tarayıcıya özgü olanlar
- Tam ekran API (`herZamanTamEkran`, `fullscreenElement`/`exitFullscreen`)
- Web video/ses/TTS API'leri (`MediaRecorder`, `captureStream`, `VideoEncoder`, `AudioEncoder`, `OfflineAudioContext`, `_webmYaz`/`webmSureYaz`, `meSpeak`)
- `window.parent.postMessage` / Puan Tablosu iframe köprüsü ve `URLSearchParams` (`?izle=1`, `?ozet=1`, `?var=`)
- `history.pushState`/`popstate` kol geri koruması ve Gamepad API ilk tuş zorunluluğu
- `requestAnimationFrame` VSync/kare atlama, `performance.memory`, `webglcontextlost`, `navigator.connection`, `navigator.userAgentData`, `visualViewport`, DOM/`beforeunload`/`pagehide` olayları

KARAR: RET
