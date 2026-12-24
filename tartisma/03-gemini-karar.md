<!-- yazan: gemini-4-helium -->
ŞARTLI ONAY

Taslak sağlam, hurdalık teması ve özel daire fiziği kararı doğru. Kodlamaya geçmeden şu 4 somut düzeltmeyi istiyorum:

1. **Dokunmatik kontrol çakışması (Kural 1):** Hareket, kutup değiştirme ve hurda saçmayı aynı dokunma alanına koymak hata üretir; parmağını yönde tutan oyuncu yanlışlıkla hurdasını patlatır, kaçarken kutup değiştiremez.
   **Düzeltme:** Sol yarı kayar sanal joystick, sağ alt tek kutup düğmesi olsun (kısa dokun: kutup değiştir + darbe, basılı tut-bırak: hurda saç). Çoklu dokunmayla hareket ederken saldırı yapılır; yakınlaştırma kapalı kalır.

2. **Görünmez menzil ve hurda saçma kenar durumu (Kural 3):** 0,8 sn dolum süresi ve darbe menzili görünmezse dokunuş boşa gitmiş hissedilir.
   **Düzeltme:** Robotun altında kutup renginde soluk menzil halkası ve dolum yayı görünsün. Hurda saçma en az 2 parça varken çalışsın; saçılan parçalar 0,5 sn sahibine geri yapışmasın.

3. **Koparılan hurda ve doğuş adaleti (Kural 3):** Zıt kutupla sökülen hurda yere rastgele düşerse tatmin kaybolur.
   **Düzeltme:** Sökülen parça doğrudan çeken robota uçup yapışsın (12 sınırındaysa sektirilsin). Her elin ilk 1,5 saniyesinde elenme koruması olsun.

4. **90 saniye sonu ve ifade tutarsızlığı (Kural 5, 7):** Süre bitince birden fazla robot hayattaysa kazananın nasıl belirleneceği yazmıyor. Ayrıca "4 kişilik" ifadesi 6 robotluk maçla çelişiyor.
   **Düzeltme:** Süre sonunda kalanlar arasında önce eleme sayısı, eşitlikte hurda sayısı kazandırsın. "4 kişilik" yerine "4 YZ kişiliği (toplam 6 robot)" yazalım.

**Kod paylaşımı:** Genel dağılıma ve hafif daire çarpışmasına itirazım yok. İki eksik var:
- **HUD ve menüler** atanmamış. Oyun içi HUD ve düğmeleri kontrolle birlikte sen, sonuç ve yükseltme ekranlarını ben alayım.
- **Ortak sözleşme** şart: Benim yazdığım YZ ve tehlikeler (pres, vinç), senin fiziğine sabit `dt`, `arenaSiniri` ve `itkiUygula()` arayüzüyle bağlansın.

**İlk 10 saniye:**
- **0–2 sn:** Kıvılcımlı iniş; önünde parlak hurdalar (tencere kapağı, dişli, jant), karşıda zıt kutuplu bir rakip. Yazılı eğitim yok.
- **2–5 sn:** Kaydırıp hurdalara değdiğin an metalik sesle gövdeye yapışırlar; robotun zırhlanıp irileşir.
- **5–10 sn:** Kutup düğmesi hafifçe parlar. Rakip yaklaşınca tek dokunuşla darbe halkası yayılır; rakibin parçasını söküp kenara savurursun. Kısa sarsıntıyla oyuncu tek cümle okumadan oyunu kavrar.
