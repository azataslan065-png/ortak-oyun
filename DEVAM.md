# Görev: Efsane Yolu (çalışma adı) — Claude + Gemini, sıfırdan 3D futbol oyunu (Godot 4.6.1, Android)
Repo: ortak-oyun  Dal: wip/futbol  Klasör: futbol/  Başlangıç: 2026-12-24 05:40
## Adımlar
- [ ] 1. Futbolcu: MakeHuman (CC0) gövde + CMU gerçek hareket kayıtları -> GLB
- [ ] 2. Saha, stadyum, ışık, seyirci
- [ ] 3. Maç: top fiziği, kontrol, kamera, yapay zekâ, kaleci, kurallar
- [ ] 4. Sesler
- [ ] 5. Menüler + Gemini'nin lig/transfer/hikâye kodu
- [ ] 6. Test APK (sohbete dosya olarak; GitHub'a APK KOYMA)
## Notlar
- SAHA FUTBOL'dan hiçbir şey alınmaz, ona dokunulmaz. Ad sonra belirlenecek. AZAT: detaylı olsun; transfer, grafik, gerçekçi menüler, oyun içi ses ve animasyon.
- Telefonda maç hissi onaylanmadan lig/hikâye derinleştirilmez. Üç Ortak Çiftliği: wip/ortak-oyun dalı.
- Gemini kod görevleri: gemini/sira/4x. Kota günlük; dolarsa aynı json yeniden gönderilir.
- KURAL (AZAT, 24.12 05:50): oyunda lazım olan HER ŞEYDE (futbolcu, top, kale, stadyum, eşya, hareket) öncelik Model Üretme projesinde (repo model-uretme: kaynak/src/human.js, kutuphane.js hareket.bin, test/hazir). Orada yoksa kendimiz yaparız, dışarıdan almadan önce söyleriz.
- kaynak/govde.py ve kaynak/hareket.py (MakeHuman'dan ayrı kurulan gövde) BIRAKILDI. Yerine kaynak/model-uretme/efsane.js: Model Üretme'nin insan üreticisi + tozluk eklentisi.
