# Üç Ortak Çiftliği — kod sözleşmesi
Three.js (npm `three`), saf ES modülleri, esbuild ile tek HTML. Harici dosya, doku, ağ isteği yok. Hedef: orta seviye Android, 60 FPS.
Eksenler: +x sağ, +z kameraya (güney), y yukarı. 1 birim = 1 metre. Kamera yukarıdan eğik bakar.
**Oyun:** Çorak vadide üç ortak (AZAT ortada oyuncu, Claude solda, Gemini sağda) yan yana tarlaları işler. Sür → ek → sula → biç → çanta → ortak ambar → pazar/sipariş → ortak kasa → yükseltme. Vadi yükseltmelerle yeşerir.
## Dosyalar
| Dosya | Yazan |
|---|---|
| `src/dunya.js` kurallar | Claude |
| `src/oyun.js` sahne, kamera, kontrol, arayüz, kayıt; `src/ciftci.js` karakter | Claude |
| `src/modeller.js` bina, ekin, doğa modelleri | Gemini |
| `src/ortaklar.js` ortakların davranış zekâsı | Gemini |
| `src/kararlar/claude.json`, `gemini.json` her ortağın günlük gerçek kararı | herkes kendininkini |
## modeller.js
`import * as THREE from 'three'`. Her fonksiyon `THREE.Group` döndürür, taban y=0, merkez x=z=0, ön yüz +z.
- `evModeli(seviye 0..3)` 0 yıkık kulübe, 1 taş temelli köy evi, 2 iki katlı ahşap balkonlu Anadolu evi, 3 geniş konak. Yarıçap en çok 3.4
- `ambarModeli(seviye 0..2)` yarıçap en çok 2.5; `pazarModeli()` tenteli tezgâh, yarıçap 2.1; `kuyuModeli(seviye 0..2)` taş kuyu, yarıçap 1; `degirmenModeli(seviye 1..2)` yel değirmeni, dönen kanat grubu `group.userData.kanat` (z ekseni etrafında döner), yarıçap 2.3
- `agacModeli(tur 0..2, tohum)` yaklaşık 3-5 m; `kayaModeli(tohum)`; `calıModeli` yerine `caliModeli(tohum)`; `citModeli(uzunluk)` x boyunca
- `ekinGeometrisi(urun, evre 0..3)` → köşe renkli TEK `BufferGeometry` (InstancedMesh için; bir 1.4×1.4 kareyi dolduran ekin). evre 0 filiz, 3 olgun ve hasada hazır, belirgin renkli.
- Aynı grup içindeki parçalar köşe renkli tek geometride birleştirilir (`three/addons/utils/BufferGeometryUtils.js` → `mergeGeometries`), malzeme tek ve paylaşımlı `MeshStandardMaterial({vertexColors:true, flatShading:true})`. Birleştirmeden önce hepsi `toNonIndexed()` ve yalnız position/normal/color taşır.
## ortaklar.js
Saf mantık, THREE yok. `dunya.js`'ten import edebilir. Rastgelelik yalnız verilen `rnd()`.
- `ortakKarar(S, kim, plan, rnd)` ortağın işi bitince çağrılır. Dönüş: `{git:{x,z}, is:{tur,sahip,i,urun}}` (motor oraya yürütür, varınca `baslaIs` çağırır), ya da `{git:{x,z}}`, ya da `{bekle: saniye}`. S'yi ASLA değiştirmez.
- `takasUret(S, kim, plan, rnd)` → `takasOner` biçiminde nesne ya da `null`. Yaklaşık 40 saniyede bir sorulur. Yalnız çantadaki ürün teklif edilir.
- `tepki(S, kim, olay, rnd)` → kısa Türkçe söz (en çok 60 karakter) ya da `null`. olay = S.olaylar öğesi.
- `plan` = o günün kararı: `{ekim:{bugday:0..1,...}, yatirim:'tarla|ambar|su|degirmen|ev', yardim:0..1, soz:'...'}`
- Claude: planlı, sırayla ve düzenli çalışır, stok sever. Gemini: atak, pahalı ürün dener, sık takas önerir. İkisi de AZAT'ın tarlasında ekin susuz kalınca `yardim` oranında yardım eder (sular, izinsiz biçmez).
