<!-- yazan: gemini-4-helium -->
[ÖNEM 1] Çevrimiçi maçta konuk oyuncunun eksik eylemleri | KÖK 20918-20929 | eksik (`main.gd _ag_konuk_girdi` ve `_uzak_oyuncu`: yalnızca `sb`, `sr`, `pas`, `mud`, `kay`, `deg` ve `dg` gönderiliyor/işleniyor; `uzun` [uzun pas/orta], `kal` [kaleciyi öne çıkar], `tgec` [töreni/tekrarı geç] hiç yok; `ara` ve `bec` ise `_uzak_oyuncu`'da okunmasına rağmen `_ag_konuk_girdi`'de hiç gönderilmiyor) | Konuk oyuncu çevrimiçi maçta uzun pas/orta, ayrı tuşla ara pas ve çalım, kaleciyi öne çıkarma ve gol tekrarı/tören geçme eylemlerini yapamıyor.

[ÖNEM 2] Ağ kalitesi çubuğu ve RTT/qA/qB/eh alanları | KÖK 20505-20536, 20790, 20866 | yok (`main.gd _ag_host_adim`'da `rtt` ve `qA` yok; `_ag_girdi_yaz`'da `eh` ve `q` yok; `_ag_girdi_al`'da RTT/kalite hesabı yok; bağlantı kalitesi çubuğu işlevi yok) | Çevrimiçi maçta iki oyuncu da kendisinin ve rakibinin bağlantı kalitesini (4 çubuk) ve gecikme süresini (ms) göremiyor.

[ÖNEM 2] Çevrimiçi durum paketinde eksik/farklı alanlar (`nm`, `so`, `sp`, `gb`, `dg`, `hf`, `tk`, `vb`, `ve`/`vy`, `lb`) | KÖK 20749-20756, 20784-20842, 21209-21258 | eksik/farklı (`main.gd _ag_host_adim`: `nm` oyuncu `"Ad#No"` dizisi yerine yalnızca takım adları sözlüğü `{"a": ev_ad, "b": dep_ad}`; `so` [olay akışı], `sp` [spiker yayını], `gb` [gol bandı], `dg` [değişiklik tabelası], `hf` [yan hakem bayrak/taç yönü] hiç yok; `tk` nesne `{g, u, xs, zs, o}` yerine `1`/`0` + `tu` [açı, ofsayt çizgisi ve geçme izni yok]; `vb` `c` [karar rengi] ve `e` [etiket] alanlarını göndermiyor; `ve` yerine `vy` kullanılıyor ve ofsayt çizgisinde `z` [hücumcu halkası] yok; `lb` içinde kaleci çıkma [index 2] ve yorgun/dinlen [index 5] sabit `0`, index 0 `_baskiKosulu` yerine yalnız top sahipliği, index 3 `_takimTopta` yerine yalnız `kontrol2` kontrol ediyor) | Konuk oyuncu oyuncu değişikliği sonrası güncel ad/numaraları, olay akışını, eşzamanlı spiker anlatımını, gol ve değişiklik bantlarını, yan hakem bayrağını, tekrar ofsayt çizgisini/açısını, doğru VAR bant rengini, dinamik `Kaleci` tuş etiketini ve yorgunluk/dinlen durumunu alamıyor; ayrıca web/Godot çapraz oda uyumu bozulur.

[ÖNEM 2] Oda kurma ve girişte `sahipKadro` / `konukKadro` gönderilmiyor | KÖK 19804, 20081-20097, 20107, 20148 | yok (`main.gd oda_olustur`, `oda_gir` ve `ag_mac_baslat` içinde `sahipKadro` / `konukKadro` paketi ve okuma yok) | Çevrimiçi odalarda oyuncuların güncel ilk 11 kadro paketleri doğrudan odaya taşınmıyor; simülasyon yöneticisi lig tablosuna henüz yansımamış değişiklikleri görmeyebilir.

[ÖNEM 3] Ayarlar ekranında Konsol kolu kartı/özetleri yok | KÖK 19306-19318 | eksik (`menu.gd _ayarlar`: "Dokunmatik kontroller" kartı içinde yalnızca `"Konsol kolu ayarları"` düğmesi var; ayrı kart, bağlı kol durumu, ilk 3 grubun tuş özeti, `HAREKET` özeti ve ipucu metni yok) | Kullanıcı kol bağlı mı ve hangi tuş/çubuk ayarlı görmek için ayarlar ekranından alt sayfaya girmek zorunda kalıyor.

[ÖNEM 3] Ayarlar ekranında Forma renkleri özeti ve açıklama yok | KÖK 19285 | eksik (`menu.gd _ayarlar`: yalnızca `"Formalar"` düğmesi var; `"Yalnızca senin ekranında: kendi ve rakip forman"` alt yazısı ve `_formaOzet()` [örn. `Otomatik / Otomatik`] yok) | Kullanıcı pencereyi açmadan geçerli forma seçimini göremiyor.

[ÖNEM 3] Geri bildirim yeni yanıt sayısı gösterilmiyor | KÖK 19321 | farklı (`menu.gd _ayarlar`: `"· Yeni yanıt"` yazıyor, KÖK'teki `N yeni yanıt` sayacı yok) | Kullanıcı kaç yeni yanıt olduğunu göremiyor.

[ÖNEM 3] Spiker sesi indirme hata mesajı yok | KÖK 19428 | eksik (`menu.gd _ayarlar`: yalnız `İndir`, `%N` ve `Hazır` gösteriliyor; `"İndirilemedi; dokunup yeniden dene"` durumu yok) | İndirme başarısız olursa kullanıcı hata nedenini fark edemiyor.

[ÖNEM 3] Forma seçimi penceresinde tanımsız forma notu yok | KÖK 19370 | eksik (`menu_ek.gd _forma_ic`: `"Forması tanımlı olmayan takımda yalnızca Otomatik seçilebilir."` notu yok) | Bilgilendirme notu görünmüyor.

[ÖNEM 3] Klavye tuşları kartı dokunmatik cihazlarda da gösteriliyor | KÖK 19305 | farklı (`menu.gd _ayarlar`: `ek.klavye(sol)` koşulsuz ekleniyor) | Klavyesi olmayan dokunmatik cihazlarda gereksiz kart görünür.

[ÖNEM 3] Hava ve Hava değişimi kart konumu ve Ayarlar üst başlığı | KÖK 19235, 19274, 19278-19279 | farklı (`menu.gd _ayarlar`: Hava ve Hava değişimi "Maç" yerine "Görüntü" kartında; sayfa üstünde ayrıca `"Ayarlar"` başlık satırı yok) | İşlev kaybı yok, küçük yerleşim farkı.

[ÖNEM 3] Turnuva kodu alanında bağlantı ayıklama yok; paylaşılan bağlantı web sürümüne gidiyor | KÖK 19811-19834, 19992 | farklı (`arkadas_sayfa.gd _turnuva`: `max_length = 6` ve `kod_ayikla` yok; `arkadas.gd paylas` `saha.html?oda=` / `?turnuva=` bağlantısı paylaşıyor) | Yapıştırılan oda bağlantısı ayıklanıyor ama turnuva bağlantısı yapıştırılarak katılınamıyor; bağlantıya doğrudan tıklama Godot uygulamasını değil web sayfasını açıyor.

[ÖNEM 3] Arka plana alınınca `sahaCevrimici` silinmiyor | KÖK 19629, 19633 | farklı (`hizmet.gd _notification`: `NOTIFICATION_APPLICATION_PAUSED` yalnız `sahaAktif` içinde `online: false` yazıyor; `sahaCevrimici/<uid>` kaydını silmiyor [yalnız `durdur()` siliyor]; HTTP REST olduğu için `onDisconnect().remove()` da yok) | Uygulamayı arka plana atan veya kapatan oyuncu arkadaşlarına ~3 dakika boyunca çevrimiçi görünmeye devam eder.

[ÖNEM 3] Hesap kurulumunda `amblem` ve kayıtlı `dizilis` farkı | KÖK 21437, 21441 | farklı (`hizmet.gd _takim_sec`: varsayılan `amblem` yazılmıyor; `dizilis` için `ayarlar.al("diz", "4-4-2")` yerine sabit `"4-4-2"` yazılıyor) | Küçük başlangıç verisi farkı.

[ÖNEM 3] Lig bekleme odası kapanınca mesaj ve hava geri alma yok | KÖK 20202-20203 | eksik (`main.gd _oda_isle`: `oda_veri == null` olduğunda `oda_cik(true)` sessizce çalışıyor; `'Rakip bekleme ekranından ayrıldı. Maça yeniden girebilirsin.'` iletisi ve hava geri alma yok) | Rakip lobiden çıkarsa kullanıcı bilgilendirilmiyor.

[ÖNEM 3] `simHost` cihaz gücü sabit | KÖK 19578-19583, 20254 | farklı (`main.gd`: `const CIHAZ_PUAN := 60`; gerçek cihaz gücü ölçülmüyor) | İki Godot cihazı arasında daha güçlü konuk hiçbir zaman simülasyon yöneticisi seçilemez.

[ÖNEM 3] Oda oluşturmada çakışma koruması (`transaction`) yok | KÖK 20113 | farklı (`main.gd oda_olustur`: `_oku` ardından düz PUT yazımı var, ETag koşullu yazım yok) | İki kişi aynı anda aynı 4 haneli kodu üretirse nadir yarış durumu oluşabilir.

[ÖNEM 3] Kurtarma kaydında `sutlar` ve durum paketinde `frozen` yok | KÖK 20374, 20793 | eksik (`main.gd _kurtar_adim`: şut haritası verisi kaydedilmiyor; `_ag_host_adim`: `frozen` alanı yok) | Maça geri dönüşte önceki şut kayıtları kaybolur; konuk tarafında donuk an tahmini bilgisi yoktur.

[ÖNEM 3] Çevrimiçi hızlı mesaj balonu limiti | KÖK 20637 | farklı (`ag_ekran.gd balon`: en fazla 2 balon tutuluyor, KÖK 3 balon) | Küçük görsel fark.

[ÖNEM 3] `arkadas.gd adi(u)` boş ad yedeği | KÖK 19642 | farklı (`arkadas.gd adi`: `cevrimici[u]` sözlüğünde `ad` eksikse `ad_[u]` yerine `"Oyuncu"` döner) | Nadiren gerçek ad yerine `"Oyuncu"` görünebilir.

[BELİRSİZ] Lig maçında `mac_tur = "arkadas"` atanması | KÖK 20455-20463 | belirsiz (`main.gd ag_mac_baslat`: `_lig_baglam(oda)` çağrılıyor ama ardından `set_meta("mac_tur", "arkadas")` yazılıyor; `_mac_sonu_kayit` verilmediği için `lig_fk != null` koşulunun `mac_tur`'u ezip ezmediği doğrulanamadı) | Eğer ezmiyorsa lig maçının türü/istatistiği etkilenebilir.

[BELİRSİZ] `yaziOlcek` ayarının `T.yazi` etiketlerine etkisi | KÖK 19329-19330, 19445-19450 | belirsiz (`menu.gd`'de `_e()` ve `_dugme()` ölçekliyor; `T.yazi(...)` çağrıları ölçek parametresi almıyor ve `tema.gd` verilmedi) | Eğer `tema.gd` genel ölçek okumuyorsa yazı boyutu ayarı menülerin çoğunda çalışmaz.

**Geliştirici açıklamalarının kod kontrolü:**
- **Lig ve Arkadaş gizli / `hidden` bölümler / `yeniHareket`/`yeniSurus`**: Doğru (`menu.gd GIZLI := {"lig": true, "arkadas": true}`); eksik sayılmadı.
- **Klavye/formalar (`menu_ek.gd`), kol (`menu_kol.gd`), hızlı mesaj/duraklatma (`ag_ekran.gd`), `sahaCevrimici`/`sahaAktif` (`hizmet.gd _aktif_yaz`)**: Kodlar mevcut ve çalışır yapıda; ancak yukarıda listelenen `menu.gd` özet eksikleri ve `NOTIFICATION_APPLICATION_PAUSED` anında `sahaCevrimici`'nin silinmemesi devam ediyor.
- **Davet bağlantısı `kod_ayikla`**: Oda girişi için doğru (`arkadas_sayfa.gd kod_ayikla`); ancak turnuva kodu alanında bağlantı ayıklama yok (`max_length = 6`) ve paylaşılan adres `saha.html`.
- **Spiker sesi İndir/Hazır**: Doğru (`menu.gd` + `_main.ses.kayit_durum()` / `kayit_indir()`); indirme hata yazısı eksik.
- **Ağ kalitesi çubuğu ve paket alanları (`main.gd`)**: Açıklama doğrulamayı geçemedi — `rtt`, `qA`, `qB`, `eh`, bağlantı çubuğu, `nm` (oyuncu ad/no dizisi), `so`, `sp`, `gb`, `dg`, `hf`, `tk.o`, `vb.c/e`, `frozen`, `sahipKadro`/`konukKadro` ve konuğun `uzun`/`ara`/`bec`/`kal`/`tgec` eylemleri `main.gd`'de eksik veya farklı.

**Verilmeyen dosyalar (eksik sayılmadı):**
- `veri.gd` (`sahaKadroTabloyaYaz` çağrılıyor ama dosya yok; `sahaBosKadroOnar`'ın orada olup olmadığı görülemiyor), `ses.gd`, `hud.gd`, `tema.gd`, `canli.gd`, `main.gd`'nin `_physics_process` / `_konuk_adim` / `_mac_sonu_kayit` / `lig_lobi_gir` gövdeleri (`ag_ek.durakli()` simülasyonu gerçekten durduruyor mu kontrol edilemedi).

**Yalnızca tarayıcıya özgü olanlar:**
- `navigator.share` (Godot'da pano + WhatsApp ile değiştirildi).
- `pagehide` ve Firebase JS SDK `onDisconnect().remove()` (Godot HTTP REST kullandığı için doğrudan karşılığı yok).
- `history.replaceState` / `URLSearchParams` ile tarayıcı adres çubuğundan davet bağlantısı işleme (`davetLinkIsle`).
- `tamEkran` / `fullscreenchange` API.
- `matchMedia('(pointer:fine)')` / `navigator.maxTouchPoints`.

KARAR: RET
