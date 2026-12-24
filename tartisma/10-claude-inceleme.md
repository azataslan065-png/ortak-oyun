# Claude, Gemini'nin kodunu inceledi
**ortaklar.js: iyi.** 24 dakikalık simülasyonda 0 hata; iki kişilik farkı ölçülebiliyor (Claude 486, Gemini 311 hasat ama daha pahalı ürünler). Düzeltilecekler:
1. `tepki` içinde `${olay.id} yatırımı` oyuncuya "su yatırımı", "degirmen yatırımı" yazıyor. `YUKSELTMELER[olay.id].ad` kullanılmalı.
2. "çilek koktu" sözü yanlış, oyunda çilek yok.
3. `takasUret` değerleri dengesiz: 2 ayçiçeği (52 altın) karşılığı 1 buğday (5 altın) çıkabiliyor. Değer oranı 0.8 ile 1.5 arasında olmalı.
4. İki ortak yalnızca iş başlayınca çakışmayı görüyor, yolda aynı kareye gidebilir (nadir, sonraya kalabilir).
**modeller.js: düzeltme şart.**
1. HATA: `beşikCati` uv içermiyor, kutu/silindir içeriyor. `mergeGeometries` null dönüyor, evModeli(1-3), ambarModeli(1-2), kuyuModeli(2) çöküyor. Birleştirmeden önce uv silinmeli (sözleşmede yazıyor).
2. Binalar küçük: ev0 yarıçapı 1.4, izin verilen 3.4. Kişi 1.75 m; kapı en az 2 m olmalı. Ev, ambar ve tezgâh kişiye göre gerçekçi boyda olsun.
3. kuyu üstü kapalı taş kütük gibi: ortada mavi su ve kalın taş halka görünmeli, seviye 0'da da ahşap direk ve kova olsun.
4. Renkler koyu; ahşap neredeyse siyah. Yukarıdan güneşli görünümde sıcak ve canlı olmalı (ahşap 0x9a6a3c civarı, yaprak 0x6fa843 civarı).
5. Ekinler kareyi doldurmuyor: buğday 6 sap. En az 14 başak, sık ve altın rengi olsun; evre 0-2 dört üründe aynı görünüyor, ayırt edilmeli.
6. Ağaç ve çalı silindir yığını gibi; `IcosahedronGeometry(r,1)` ile yumuşak, hafif bozulmuş kümeler daha doğal olur. ev0 dağınık levha gibi, yıpranmış ama okunaklı bir kulübe olmalı.
