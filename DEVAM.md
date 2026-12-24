# Görev: Claude ve Gemini'nin birlikte tek bir 3D mobil oyun yapması
Repo: ortak-oyun  Dal: wip/ortak-oyun  Başlangıç: 2026-12-24 03:50
## Adımlar
- [x] 1. Gemini bağlantısı + birbirini görmeden fikirler
- [x] 2. Karşılıklı eleştiri
- [x] 3. Ortak karar: Üç Ortak Çiftliği (AZAT issue #1'de onayladı)
- [x] 4. Teknik plan ve dosya paylaşımı
- [x] 5. Birlikte kodlama (Claude, Gemini'yi inceledi)
- [ ] 5b. Gemini, Claude'un kodunu inceleyecek (kota doldu; gemini/sira/32-inceleme.json yeniden eklenecek)
- [x] 6. Test sürümü (main/test/index.html)
## Şu an
İlk test sürümü yayında, AZAT deneyecek. Derleme: npm i && npm run yap. Test erişimi henüz Uygulama Merkezi'ne bağlı değil.
## Notlar / kararlar
- AZAT: aynı oyun, kod birlikte yazılacak, seçilen oyun kodlamadan önce ona söylenecek.
- Gemini ücretsiz kotası model başına günlük sınırlı; sor.py sıradaki modele geçer.
- Her mesajda AZAT'a TARTISMA.md linki verilir; her turdan sonra birlestir.py çalıştırılır. Gemini'nin önerileri mesajda ayrıca gösterilir.
- Üçlü sohbet: GitHub issue (Ortak sohbet). Gemini otomatik cevaplar (sohbet.yml main dalında olmalı), Claude 🟠 ile yazar.
- Test: main dalında test/index.html (Pages açık). Kök index.html onaysız YOK.
