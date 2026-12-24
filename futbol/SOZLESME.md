# Efsane Yolu (çalışma adı) — kod sözleşmesi
Android 3D futbol oyunu. Godot 4.6.1, GDScript, tipli kod. SAHA FUTBOL'dan kod ya da tasarım alınmaz.
Modlar: Hızlı Maç, Ana Lig (takım yönetimi), Efsane Ol (tek futbolcu, hikâye). Arayüz tamamen Türkçe. Gerçek kulüp, gerçek futbolcu adı ve marka YOK.
| Klasör | Yazan |
|---|---|
| `mac/`, `oyuncu/`, `dunya/`, `arayuz/` maç, fizik, animasyon, kamera, ekranlar | Claude |
| `cekirdek/`, `hikaye/` lig, takımlar, transfer, gelişim, hikâye | Gemini |
## Veri biçimi (hepsi Dictionary; JSON'a kaydedilebilir, sayılar int/float, anahtarlar String)
Oyuncu: `{id:int, ad:String, soyad:String, yas:int, ulke:String, mevki:String, no:int, ayak:"sag|sol", boy:int, genel:int, potansiyel:int, nitelik:{hiz,sut,pas,topsurme,savunma,guc,dayaniklilik,refleks : 1..99}, deger:int, maas:int, sozlesme:int(yıl), moral:int 0..100, form:int 0..100, ten:int 0..4, sac:int 0..5}`
Mevkiler: KL, STP, SGB, SLB, DOS, MO, OOS, SGK, SLK, SF
Takım: `{id:int, ad:String, kisa:String(3 harf), sehir:String, renk1:"#rrggbb", renk2:"#rrggbb", guc:int, butce:int, dizilis:"4-3-3", oyuncular:[Oyuncu], ilk11:[oyuncu id, KL ilk]}`
## cekirdek/veri.gd
`class_name Veri extends RefCounted`, hepsi static:
- `takimlari_uret(tohum:int) -> Array` 18 kurgusal Türk takımı, her biri 23 oyuncu (3 KL), güçleri 58..84 arası dengeli dağılmış, adlar özgün, renkler birbirinden ayrı
- `oyuncu_uret(rng:RandomNumberGenerator, mevki:String, hedef_genel:int, id:int) -> Dictionary` nitelikler mevkiye uygun; değer ve maaş genel, yaş ve potansiyele göre gerçekçi
- `en_iyi_11(takim:Dictionary) -> Array` 4-3-3 sırası: KL, SGB, STP, STP, SLB, DOS, MO, MO, SGK, SF, SLK
## cekirdek/sezon.gd
`class_name Sezon extends RefCounted`, durum `d:Dictionary` içinde:
- `static func yeni(takimlar:Array, benim_id:int, tohum:int) -> Sezon`; `fikstur() -> Array` çift devre 34 hafta, dengeli iç/dış saha
- `haftayi_oyna(benim_skor:Array) -> Array` kendi maçının skoru dışarıdan gelir `[ev, dep]`, diğerleri güç+form+ev avantajı ile simüle edilir (Poisson benzeri, gerçekçi skorlar), dönüş: haftanın sonuçları
- `tablo() -> Array` puan, averaj, atılan gol sıralı; `siradaki_mac() -> Dictionary {ev, dep, hafta}`; `sezon_bitti() -> bool`; `kaydet() -> Dictionary`; `static yukle(d) -> Sezon`
- `hafta_sonu_gelisim()` genç oyuncular oynadıkça gelişir, 32+ düşer, form ve moral sonuçlara göre değişir
## cekirdek/transfer.gd
`class_name Transfer extends RefCounted`, gerçekçi pazarlık:
- `static func ara(takimlar:Array, benim_id:int, suzgec:Dictionary{mevki,yas_ust,genel_alt,deger_ust}) -> Array`
- `static func kulup_teklifi(oyuncu, satan:Dictionary, alan:Dictionary, bedel:int, rng) -> Dictionary {sonuc:"kabul|karsi|ret", istenen:int, soz:String}` ilk 11 oyuncusu pahalı, aşağılayıcı teklif kapıyı kapatır
- `static func oyuncu_teklifi(oyuncu, alan, maas:int, yil:int, rng) -> Dictionary {sonuc, istenen_maas, soz}` oyuncu kulübün gücüne ve rolüne de bakar
- `static func tamamla(oyuncu_id, satan, alan, bedel, maas, yil) -> bool` bütçe, kadro ve numara güncellenir; kadro 18'in altına düşmez
- `static func gelen_teklifler(benim, takimlar, rng) -> Array`; `static func yapay_transferler(takimlar, benim_id, rng) -> Array` haber metinleriyle
## hikaye/bolum1.json
`{"ad":..., "sahneler":[{"id":"...", "yer":"...", "konusan":"...", "metin":"...", "secenekler":[{"yazi":"...", "git":"sahne id", "etki":{"moral":0,"vefa":0,"un":0,"taraftar":0}}]} ]}`; `"mac":{"rakip":"...","hedef":"..."}` alanı olan sahnede maç oynanır, sonra `kazandi`/`kaybetti` sahnelerine gidilir. Seçeneksiz sahnede `"git"` bulunur, son sahne `"git":"son"`.
