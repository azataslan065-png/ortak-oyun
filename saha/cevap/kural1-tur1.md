<!-- yazan: gemini-3.7-flash -->
[ÖNEM 1] 0.5 m – 0.95 m arası seken topların kontrol edilememesi (ölü yükseklik aralığı) | KÖK `topKontrol` | Godot `_top_kontrol` ve `_hava_topu` | KÖK'te 0.95 m altındaki tüm toplar yer kontrolüne girerken; Godot'ta `_hava_topu()` 0.95 m altındaki sert olmayan toplarda `false` döner, ardından `_top_kontrol` içindeki saha oyuncuları döngüsü `elif top.position.y > 0.5: continue` ile topu atlar. Diz hizasında (0.5–0.95 m) seken veya havalanan yavaş/orta hızlı toplara saha oyuncuları dokunamaz, top oyuncuların içinden geçip gider.

[ÖNEM 1] Ceza sahasındaki sahipsiz yavaş topa kalecinin otomatik çıkmaması | KÖK `_gkHedef` (kural 2, ceza sahası sahipsiz top) | Godot `_kaleci` | KÖK'te ceza sahası içinde sahipsiz, 9 m/sn'den yavaş ve kalecinin rakipten önce yetişebileceği toplara kaleci otomatik olarak koşup topu toplarken; Godot'ta bu kontrol hiç eklenmemiştir. Kaleci kale çizgisinde bekler, oyuncu manuel "Kaleci Çık" düğmesine basmadıkça altıpastaki sahipsiz topa dahi hamle yapmaz.

[ÖNEM 1] Kaleciye ayakla geri pas kuralı (Kural 12) denetiminin bulunmaması | KÖK `topKontrol` / `_gkElleAlabilir` / `sonVurusTuru` | Godot `_top_kontrol` | KÖK'te takım arkadaşının ayakla bilerek verdiği geri pasları kaleci elle alamazken; Godot'ta ceza sahasında kaleciye gelen her topta `en.set_meta("elde_t", 0.0)` çağrılarak top kalecinin eline verilir. Kural ihlali oluşur.

[ÖNEM 2] Kaleci açı daraltma / öne çıkma derinlik sınırı farkı | KÖK `_gkHedef` | Godot `_kaleci` | KÖK'te kalecinin kaleden açı daraltmak için en fazla 3.0 m açılmasına izin verilirken (`Math.min(3.0, derin * ...)`), Godot'ta bu sınır 5.0 m (`clamp(top.position.distance_to(kale) * 0.12, 1.0, 5.0)`) yapılmıştır. Kaleci kaleden aşırı fazla öne çıkar ve aşırtma/uzak şutlarda kaleyi korumasız bırakır.

[ÖNEM 2] Takım arkadaşından kontrol devralma (Müdahale tuşu ile) eksikliği | KÖK `mudahale` | Godot `_mudahale` | KÖK'te Müdahale tuşuna basıldığında top 2.0 m yakındaki bir takım arkadaşındaysa kontrol o arkadaşa geçer (`sahip.team === t && yakin(p, 2.0)`). Godot'ta ise yalnızca rakip takım kontrol edilir (`s.takim != p.takim`); kendi takım arkadaşının yanındayken basıldığında hiçbir şey yapmaz ve 1.1 sn bekleme süresine girer.

[ÖNEM 2] Top zıplama/sekme dikey hız eşiği farkı | KÖK `topYolu` / `_topUcusSim` | Godot `top.gd: adim` | KÖK'te dikey sekme eşiği `vy < -0.6` m/sn iken Godot'ta `v.y < -1.1` m/sn olarak tanımlanmıştır. -0.6 ile -1.1 m/sn arasındaki alçak düşüşlerde top KÖK'te hafifçe sekerek ilerlerken, Godot'ta yere doğrudan yapışır ve yuvarlanmaya geçer.

[ÖNEM 2] Top sürme (dribbling) dokunuş ve ayak temas ritmi eksikliği | KÖK `topKontrol` (DOKUNUŞ RİTMİ) | Godot `_top_kontrol` | KÖK'te top sürme sırasında her dokunuş koşu animasyonunun adım evresine (`_adimAn`), oyuncunun sürme yeteneğine (`nSur`) ve yorgunluğuna göre topu öne açıp geri toplarken; Godot'ta zamana bağlı sabit bir sinüs dalgası (`sin(Time.get_ticks_msec() * ...)`) kullanılmıştır. Top sürme hissi robotik kalır, oyuncu nitelikleri top kontrol mesafesini etkilemez.

[ÖNEM 2] Sert topta yumuşak ilk dokunuş (damping) mekanizmasının bulunmaması | KÖK `topKontrol` (Yumuşak ilk dokunuş) | Godot `_top_kontrol` | KÖK'te hızlı gelen topta oyuncu topu hemen ayağına yapıştırmaz, top sürüş yeteneğine göre seker ve `_alT` süresince ayağa yumuşatılarak alınır. Godot'ta ise 24 m/sn altındaki top oyuncunun menziline girdiği karede `top.sahip = en` yapılarak anında mıknatıs gibi ayağa sabitlenir.

[ÖNEM 2] Kendi pasını hemen geri alma engeli süresi farkı | KÖK `topKontrol` | Godot `_pas` / `_top_kontrol` | KÖK'te pas veren oyuncu pas alıcıya ulaşana kadar 1.6 saniye boyunca topu geri alamazken; Godot'ta bu yalnızca `vurus_bekle = 0.35` (0.35 sn) ile sınırlandırılmıştır. Yavaş veya kısa paslarda pasör henüz top hedefe gitmeden topu anında tekrar ayağına alır.

[ÖNEM 3] Kaleci şut sezgisi mesafe ve takım filtresi eksikliği | KÖK `_gkSutTahmin` | Godot `_kaleci` | KÖK'te şut tahmini için kaleye varış süresi 2.2 sn'ye kadar izlenir ve takım arkadaşının vuruşları elenirken; Godot'ta varış süresi 1.2 sn ile sınırlıdır ve takım kontrolü yapılmaz. Uzaktan gelen şutlara kaleci geç tepki verir; savunmanın kaleye doğru yaptığı uzaklaştırmalarda ise gereksiz plonjon yapar.

KURAL1: RET
