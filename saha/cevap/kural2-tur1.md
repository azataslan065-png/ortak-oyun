<!-- yazan: gemini-4-hydrogen -->
[ÖNEM 1] Penaltıda savunan kullanıcıya kaleci kontrolü verilmemesi ve seçim yapılmazsa davranış | `duranBaslat` & `duranCalistir` (`ctrl = _gkS`, `_gkS` merkeze konur; seçim yoksa AI gibi atlar) | `_duran_baslat` & `_penalti_vur` | Rakip penaltı atarken kullanıcı kontrolü otomatik olarak kaleciye geçmez (`kontrol` yalnızca atıcı `takim == 1` iken atanıyor); kullanıcı bir şekilde kaleciyi yönetiyor olsa bile yön seçmezse KÖK'te refleksle bir köşeye atlarken Godot'ta olduğu yerde (ortada) kalır.

[ÖNEM 1] Serbest vuruş baraj mesafesi, kişi sayısı ve aralığı farklı | `duvarKur` & `duranCalistir` (`BARAJ_MESAFE = 7` m, 4 kişi, `0.8` m aralık, max `30` m, baraj üstü `W = 5.8`, `Yw = 2.5..2.8`) | `_baraj_kur` & `_serbest_vur` (`9.15` m, 24–32 m arası 3 kişi / 24 m altı 4 kişi, `0.72` m aralık, max `32` m, baraj üstü `W = 9.15`, `Yw = 2.75..3.0`) | Serbest vuruşlarda baraj KÖK'teki gibi 7 m yerine 9.15 m uzağa ve daha sıkışık kurulur; 24–30 m arasında 4 yerine 3 kişilik baraj çıkar, 30–32 m arasında da baraj kurulur.

[ÖNEM 1] Kale vuruşunda rakiplerin ceza sahası dışına çıkarılmaması (Kural 16) | `duranBaslat` (`tip === 'kale'` iken `HLX - 17.5` içindeki rakipler `HLX - 18.5` dışına alınır) | `_out_oldu` & `_duran_hedef` (kale vuruşu için ceza sahası sınırı uygulanmaz) | Kale vuruşu kullanılırken rakip oyuncular ceza sahasının içinde beklemeye devam edip kalecinin vuruşunu hemen kesebilir.

[ÖNEM 2] Kale vuruşunda doğrudan `_duran_baslat("kale", ...)` çağrılırsa kaleci yerine saha oyuncusunun seçilmesi | `duranBaslat` (`tip === 'kale'` iken `(takim === 0 ? teamA : teamB)[0]` kaleciyi seçer) | `_duran_baslat` (`for o in tk: if o.dis or o.mevki == "K": continue`) | `_out_oldu` üzerinden değil doğrudan `_duran_baslat("kale", ...)` ile kale vuruşu başlatılırsa kale vuruşunu kaleci yerine bir saha oyuncusu kullanır.

[ÖNEM 2] Taç, kale vuruşu ve kornerde topun yerleştirildiği noktalar farklı | `tacAt` (`HWZ - 0.4`), `kaleVurusu` (`z = 0`), `korner` (`HLX - 0.6`, `HWZ - 0.6`) | `_out_oldu` (`SAHA_Z + 0.4`, `z = 4.0 * sign(p.z)`, `SAHA_X - 0.3`, `SAHA_Z - 0.3`) | Kale vuruşu ceza sahası ortası yerine çıktığı taraftaki altıpas köşesinden, taç çizgi dışı yerine değil çizginin 0.4 m dışından, korner ise köşeye 0.3 m daha yakın noktadan kullanılır.

[ÖNEM 2] Taç atıcısı seçiminde 22 m sınırı yok ve otomatik atıcı maç boyunca saklanmıyor | `duranAtici` & `duranBaslat` (`window._duranRastgele` maç boyu sabit; taçta `> 22` m ise en yakın oyuncu atar) | `_duran_atici` | Kullanıcının belirlediği taç atıcısı sahanın öbür ucunda olsa bile taçı atmak için en çok 9 sn boyunca oraya koşar; otomatik seçimde ise her duran topta yeniden hesaplanır ve taçta `mesafe * 0.25` puan kırılır.

[ÖNEM 2] AI taç atışı yüksekliği ve yönü farklı | `duranCalistir` (`tip === 'tac'` iken `y = 1.9`'dan, `gUcus(3.4)` dikey hızla takım arkadaşına yaylı atış) | `_duran_ai` (`_pas(o, Vector3(hy(o.takim), 0, 0))`) | Yapay zekâ taç atışını elden yaylı taç pası şeklinde değil, doğrudan ileri yönde normal pas olarak kullanır.

[ÖNEM 2] Penaltıda diğer oyuncuların diziliş sınırı ve atıcının başlangıç konumu farklı | `duranBaslat` (diğerleri `HLX - 21` çizgisine dizilir; atıcı doğrudan topun `0.75 m` arkasına konur) | `_duran_hedef` & `_duran_baslat` (merkezde `SAHA_X - 20.6`, kanatta `SAHA_X - 17.2`; atıcı 1.2 m'den uzaksa koşarak gelir) | Penaltıda saha oyuncuları tek çizgi yerine kademeli dizilir; penaltıyı atacak oyuncu KÖK'teki gibi hazır konumda başlamak yerine uzaksa topa doğru koşar.

[ÖNEM 2] Penaltı nişanında yatay sınır daha dar | `duranCalistir` (`pz` sınırı `±(GOAL_HW + 1.4)` m) | `_penalti_vur` (`pz` sınırı `±(GH + 0.6)` m) | İnsan oyuncu penaltıda direklerin 0.6 m'den fazla dışına nişan alamaz (KÖK'te 1.4 m dışına kadar gidebiliyordu).

[ÖNEM 2] Korner varyasyon olasılıkları, falso, koşucu sayısı ve bekleme süresi farklı | `duranBaslat`, `kornerRolleri`, `kornerVaryasyonVur`, `_kornerHazir` (AI: %20 kısa / %35 ön / %30 arka / %15 otomatik; otomatikte rol yok; AI ön/arka direkte `bSpin` falso var; max 7 sn ve 3 m mesafe) | `_korner_kur`, `korner_var_sec`, `_korner_vur`, `_duran_ai` (AI: %20 kısa / %40 ön / %40 arka / %0 otomatik; otomatikte bile 5 koşucu; ceza sahası yayına 2 ek kişi; falso `Vector3.ZERO`; max 5 sn bekleme ve 2 m mesafe) | Yapay zekâ kornerlerinde falso görülmez ve otomatik korner kullanılmaz; kullanıcı "Otomatik" seçtiğinde bile oyuncular sabit korner koşusu yapar.

[ÖNEM 2] Kaçırılan faul ve kırmızı kart VAR kontrollerinde 2 sn bekleme ve serbest maç kontrolü eksik | `faul` & `kartVer` (`varUygun()` ile `(saat - VAR.son) > 2`, `!PEN.aktif`, `!_antrenmanModu()` kontrol edilir) | `_faul` & `_kart_ver` (`_var_uygun()` yerine doğrudan `ayarlar.al("var", true)` ve `VAR.is_empty()` / `ant_tur == ""` bakılır) | Bir VAR incelemesi bittikten hemen sonraki 2 saniye içinde kaçırılan faul veya kırmızı kart pozisyonu olursa yeniden VAR devreye girebilir; ayrıca serbest antrenman maçı (`_serbest()`) için `_var_uygun()` içinde hariç tutma yoktur.

[ÖNEM 2] Online maçta sakatlanan oyuncu otomatik olarak değiştiriliyor | `sakatlikVer` (`if(window._sahaOdaHost || window._sahaOdaKonuk) return;`) | `_sakatlik_ver` (`ag_rol` kontrolü yok) | Arkadaş maçında (online) bir oyuncu sakatlandığında kullanıcının kararını beklemek yerine otomatik olarak kulübeden yedekle değişiklik kuyruğuna alınır.

[ÖNEM 3] Değişiklik kuyruğundaki oyuncu kırmızı kart görürse seçilen yedek listeden kaybolur (Godot iç tutarsızlığı) | `sakatlikVer` & `_kirmiziUygula` (KÖK `degisimKuyruguIsle` verilmedi) | `degisim_iste` (`yedekler[t].remove_at(yedek_i)` hemen siler) & `_kirmizi` (`deg_kuyruk` filtrelenir ama yedek geri konmaz) | Çıkmayı bekleyen bir oyuncu oyun durmadan kırmızı kartla atılırsa seçilmiş olan yedek oyuncu bir daha kullanılamaz.

[ÖNEM 3] Sarı kartta ekran mesajı ve kırmızı kart sonrası kaptan morali güncellemesi | `kartVer` (`olayMesaj('', 'Sarı kart', 1200)`) & `_kirmiziUygula` (`sahaKaptanMorali()`) | `_kart_ver` & `_kirmizi` | Sarı kartta kart ikonu ve ses çıkar ancak ekranda "Sarı kart" metin bildirimi görünmez.

---

**Emin değilim / Verilmeyen işlevler:**
- **Saat, Uzatma, Devre Arası ve Maç Bitimi (`_saat_adim`, `_uzatma_ver`, `_devre_arasi`, `_ikinci_yari`, `_mac_bitti`, `_baslama_vurusu`):** KÖK'teki karşılıkları (`saat`, `devreArasi`, `uzatma`, `macBitti`, `baslamaVurusu`) bu dosyada **verilmedi**. Godot tarafında devre arasında `_yon_ayarla(-yon_k)` çağrıldığı ve `_gol_oldu`, `_out_oldu`, `_ofs_hesapla`, `_duran_baslat` işlevlerinin `hy(takim)` üzerinden yönü tersine çevirdiği görülüyor; ancak `hy()` ve `_yon_ayarla()` tanımları da **verilmedi** (2. yarı yön tutarlılığı konusunda `hy` ve `_yon_ayarla` varsayımına dayanıldığı için **emin değilim**).
- **Ofsayt (`_ofs_hesapla`, `_ofs_cal`):** KÖK'teki `ofsaytHesapla`, `ofsaytKontrol` ve `ofsaytTemizle` işlevlerinin gövdeleri **verilmedi** (`0.4 m` toleransın ve çizgi hesabının KÖK ile aynı olup olmadığından **emin değilim**).
- **Oyuncu Değişikliği (`_degisim_uygula`, `degisim_iste`):** KÖK'teki `degisimKuyruguIsle` ve `oyuncuDegistir` işlevleri **verilmedi** (`30.0` sn durma süresi, kondisyon ve hak düşme kurallarının KÖK ile birebir eşleşmesinden **emin değilim**).
- **Avantaj ve Faulün Devamı:** KÖK'teki `faul` işlevi dosyanın sonunda kesilmiş ve `avantaj` mekanizması **verilmedi**.
- **VAR İnceleme Akışı (`_var_baslat`, `_var_kacan_kontrol`, `_var_ofs_incele`):** KÖK'te `varBaslat`, `varAdim`, `varKacanKontrol` verilmişken Godot'taki karşılıkları **verilmedi**.
- **Duran Top Vuruş Yardımcıları (`_pas`, `_sut`, `_hedef_hiz`, `_ucus_y`):** KÖK ve Godot'ta her iki tarafta da bir kısmı **verilmedi**.

KURAL2: RET
