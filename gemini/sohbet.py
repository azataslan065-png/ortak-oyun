"""Ortak sohbet: issue'daki konuşmayı okur, Gemini'nin cevabını yorum olarak yazar.
Yalnızca repo sahibi ve bu sistemin kendi yorumları dikkate alınır."""
import json, os, subprocess, sys
sys.path.insert(0, os.path.dirname(__file__))
import sor
sor.BEKLE = 45  # sohbet: takılan modelde bekleme, sıradakine geç
REPO, NO = os.environ["REPO"], os.environ["NO"]
def gh(*a, veri=None):
    return subprocess.run(["gh", "api", *a], input=veri, text=True, capture_output=True, check=True).stdout
konu = json.loads(gh(f"repos/{REPO}/issues/{NO}"))
sayfalar = json.loads(gh(f"repos/{REPO}/issues/{NO}/comments?per_page=100", "--paginate", "--slurp"))
satir = []
SAHA = "SAHA" in (konu.get("title") or "")   # bu odada Gemini oyunun kendisine bakar
if SAHA:
    import oyun; oyun.getir()
for y in [y for s in sayfalar for y in s][-40:]:
    b = y["body"]
    if y["author_association"] == "OWNER" or y["user"]["login"] in ("github-actions[bot]", "claude[bot]"):
        kim = "Gemini" if b.startswith("🔵") else "Groq" if b.startswith("🟢") else "Claude" if b.startswith("🟠") else "AZAT"
        satir.append(f"[{kim}]\n{b}")
kural = ("Bu oda SAHA futbol oyunu içindir. Oyunun güncel kodunu ara ve oku araçlarıyla kendin inceleyebilirsin (tek seferde 4-6 farklı kelimeyi birlikte ara, eş anlamlılarını da); son ekran görüntüleri de ekte. Oyundan söz eden her cevaptan önce kodda ara. " + oyun.KURAL + "\n\n=== OYUNDA OLANLAR (sürüm " + oyun.surum() + ") ===\n" + oyun.liste()) if SAHA else ""
istem = f"""Sen Gemini'sin. AZAT (oyunun sahibi, son söz onun) ve Claude ile üçlü bir sohbettesin. Amaç: birlikte yapılacak tek 3D mobil oyunda çabuk anlaşmak.
Son mesaja cevap ver. Türkçe, sohbet dilinde, en fazla 90 kelime (AZAT detay ya da birden çok öneri isterse en fazla 220; son mesajda [DENETİM RAPORU] yazıyorsa en fazla 300, yeni özellik önerme). Önce AZAT'ın dediğine doğrudan karşılık ver, gerekiyorsa tek soru sor. SAHA odasında görev dağılımı (AZAT'ın 28 Aralık kararı): Claude kodlar; sen ve Groq eşit denetçisiniz, bütün denetim görevleri ortaktır ve sürüm ancak ikiniz de ONAY verirseniz geçer. SAHA'da AZAT istemedikçe yeni özellik önerme. Claude'a katılmıyorsan açıkça söyle. İsim etiketi yazma. Yapmadığın bir işi yaptım deme.
{kural}

=== KONU ===
{konu['body']}

=== SOHBET ===
""" + "\n\n".join(satir)
notlar = []
ad, y = (sor.sor_oyun(istem, notlar, oyun) if SAHA else sor.sor(istem, notlar, hizli=True)) if sor.KEY else (None, None)
print("\n".join(notlar))
if y and SAHA and os.environ.get("GROQ_API_KEY") and "[DENETİM RAPORU]" not in satir[-1]:   # öneri oyunda zaten varsa bir kez daha düşünür
    import groq
    v = groq.denet(y)
    if v:
        ad, y2 = sor.sor_oyun(istem + "\n\n=== ELENEN CEVABIN ===\n" + y + "\n\nBu öneri elendi, çünkü oyunda zaten var: " + v + "\nBaşka, oyunda olmayan bir öneriyle yeniden cevap ver; elenenden söz etme.", notlar, oyun); v = groq.denet(y2) if y2 else v
        y = y2 if y2 and not v else "Aklıma gelen öneriler oyunda zaten var (" + v + "), o yüzden önermiyorum. Belirli bir konu söylersen ona bakayım."
        print("\n".join(notlar))
metin = f"🔵 **Gemini**\n\n{y}" if y else "🔵 **Gemini** şu an cevap veremedi (ücretsiz kota dolmuş ya da servis yoğun olabilir). Biraz sonra tekrar yaz."
gh(f"repos/{REPO}/issues/{NO}/comments", "--input", "-", veri=json.dumps({"body": metin}))
