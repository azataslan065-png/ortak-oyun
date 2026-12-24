# Görev: Efsane Yolu (çalışma adı) — Claude + Gemini, sıfırdan 3D futbol oyunu (Godot 4.6.1, Android)
Repo: ortak-oyun  Dal: wip/futbol  Klasör: futbol/  Başlangıç: 2026-12-24 05:40
## Adımlar
- [x] 1. Futbolcu: Model Üretme projesinden (kaynak/model-uretme/fmac.js) -> varlik/futbolcu0-7.glb, hareket.glb, top.glb, seyirci.png
- [x] 2. Saha, stadyum, ışık, seyirci
- [x] 3. Maç motoru: top, kontrol, kamera, yapay zekâ, kaleci, kurallar (0.1)
- [x] 4. Sesler (kodla üretildi)
- [~] 5. Hızlı Maç menüsü var; Ana Lig/Efsane Ol kapalı. Menüler + Gemini'nin lig/transfer/hikâye kodu
- [x] 6. Test APK 0.1 sohbete gönderildi (24.12 06:25), AZAT telefonda deneyecek. (sohbete dosya olarak; GitHub'a APK KOYMA)
## Notlar
- SAHA FUTBOL'dan hiçbir şey alınmaz, ona dokunulmaz. Ad sonra belirlenecek. AZAT: detaylı olsun; transfer, grafik, gerçekçi menüler, oyun içi ses ve animasyon.
- Telefonda maç hissi onaylanmadan lig/hikâye derinleştirilmez. Üç Ortak Çiftliği: wip/ortak-oyun dalı.
- Gemini kod görevleri: gemini/sira/4x. Kota günlük; dolarsa aynı json yeniden gönderilir.
- KURAL (AZAT, 24.12 05:50): oyunda lazım olan HER ŞEYDE (futbolcu, top, kale, stadyum, eşya, hareket) öncelik Model Üretme projesinde (repo model-uretme: kaynak/src/human.js, kutuphane.js hareket.bin, test/hazir). Orada yoksa kendimiz yaparız, dışarıdan almadan önce söyleriz.
- kaynak/govde.py ve kaynak/hareket.py (MakeHuman'dan ayrı kurulan gövde) BIRAKILDI. Yerine kaynak/model-uretme/efsane.js: Model Üretme'nin insan üreticisi + tozluk eklentisi.
- Deneme: godot --headless res://mac/deneme.tscn (3 maç, 'hata 0' olmalı). Görüntü: xvfb-run godot --rendering-method mobile . -- --deneme (/tmp/gor).
- APK burada derleniyor: export şablonları + apt apksigner + sahte sdk klasörü; imza anahtarı yalnız oturumda (test), yeni oturumda değişirse eski sürüm kaldırılıp kurulmalı.
- SIRADA: AZAT'ın telefondaki izlenimi (akıcılık, kontrol, kamera) -> düzeltme; Gemini kotası açılınca gemini/sira/40-43 yeniden gönderilecek (dosyaya dokunup push).
