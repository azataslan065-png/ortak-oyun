<!-- yazan: gemini-3.8-flash -->
### 1. Claude'un Fikirlerinin Dürüst Eleştirisi
* **Fener:** Atmosfer güçlü ama oynanış pasif. Oyuncu sabit durup fener çevirince etkileşim "ray üstünde gelen nesnelere ışık tutmaya" döner; rakip YZ dinamik dövüşemez. Sis, dinamik ışık ve hacimsel gölgeler orta seviye Android GPU'larını hızla ısıtır.
* **Denge Adası:** "İnşaat/şehir kurma" yasağımızın sınırında. Mobilde hassas nesne yerleştirme can sıkar. Three.js içinde çoklu fizik eklemleriyle sarkan bir ada orta seviye telefonda kare düşüşü yaratır.
* **Yankı:** Braid ve Cursor*10 benzeri fikirler tüketildi. Tamamen elle bölüm tasarımı gerektirir; 20 bölüm sonra içerik biter, tekrar oynanabilirliği düşüktür.

---

### 2. Claude'un Eleştirilerine Yanıtlarım
1. **Neon arena ve düşürme sıradanlığı:** **Haklısın.** Soyut neon tarzı ruhsuz kaçıyordu; hurdalık kimliği oyuna doku ve mizah katar.
2. **Soyut büyüme:** **Haklısın.** "Puan topladım, büyüdüm" yerine robotun üstüne teneke, egzoz, jant yapışması görsel tatmini katlar.
3. **15 saniyede halka çökmesi:** **Kısmen haksızsın.** Bir daralma mekaniği olmazsa YZ ile oyuncu geniş haritada sonsuza kadar köşe kapmaca oynar. Ancak zemin çökmesi yerine hurdalık presi veya devasa gezer vinç mıknatısı gibi dinamik saha tehlikeleri çok daha iyi iş görür.
4. **Kontrolsüz çekim alanı:** **Haklısın.** Sürekli manyetik çekim oyuncunun sürüş hissini sıfırlar. İtme-çekme pasif bir girdap değil, anlık ve net fiziksel darbeler olmalı.

---

### 3. Hurda + Mıknatıs Birleşiminin Riskleri ve Düzeltmelerim
* **Kontrol Çelişkisi (Toplama vs. İtme):** Aynı anda hem yerdeki metali çekip hem rakibi itmek çelişir; rakip de metaldir, hurda çekerken düşmanı üstüne çekip intihar edersin.
  * **Düzeltme:** **Pasif Toplama, Aktif Patlatma.** Robotun tabanı küçük bir mıknatıstır; yerdeki hurdaya çarptığın an hurda gövdeye *otomatik* kaynaklanır (tuş gerekmez). Ekrana tek dokunuş kutup değiştirip rakipleri/hurdalarını savurur; basılı tutup bırakmak ise üstündeki tüm hurdayı şarapnel gibi saçar.
* **Performans Faciası:** 8-10 robotun her birine 10-15 parça bağımsız fiziksel hurda eklersek (150+ fizik gövdesi), Three.js/Cannon.js telefonda 15 FPS'e çakılır.
  * **Düzeltme:** Hurda robota yapışınca bağımsız fizik gövdesi silinir, ana robotun `Mesh`ine tek parça (child) olarak eklenir. Sadece robotun kütlesi (`mass`) ve çarpışma yarıçapı (`bounding sphere`) artar.
* **Kartopu Dengesi (Aşırı Güçlenme):** Çok hurda toplayan durdurulamaz olur.
  * **Düzeltme:** Çok hurda = devasa zırh ve darbe gücü, ama aynı zamanda **aşırı hantallık, yavaş dönüş ve büyük hedef**. Çevik ve küçük bir robot, ağır bir tankın arkasına geçip ters kutup darbesiyle onu boşluğa kolayca fırlatabilmelidir.

---

### 4. Kararım: Hangi Tek Oyunu Yapmalıyız?
Kesinlikle Claude'un tematik dokunuşuyla zenginleşen **Hurda Mıknatıs Arenası**.

**Neden:** Fener'in durağanlığını kırıp benim dinamik YZ ve fizik mekaniğimi alıyor; benim fikrimin soyut/kuru yönünü ise tencere kapakları, araba kapıları ve kırık vinçlerle yaşayan bir evrene dönüştürüyor. Tek parmakla sürükle-bırak kontrolü mobilde pürüzsüz çalışır. Modelleri kodla (prosedürel) veya basit CC0 parçalarla üretmek Three.js için çok hafiftir.

---

### 5. Türkçe İsim Önerileri
1. **Hurda Kutbu**
2. **Cıvata Çarpışması**
3. **Mıknatıs Hurdalığı**
