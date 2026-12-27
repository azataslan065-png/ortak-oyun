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
OZ = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "ozellikler.md"), encoding="utf-8").read() if "SAHA" in (konu.get("title") or "") else ""   # yalnız SAHA odasında
for y in [y for s in sayfalar for y in s][-40:]:
    b = y["body"]
    if y["author_association"] == "OWNER" or y["user"]["login"] in ("github-actions[bot]", "claude[bot]"):
        kim = "Gemini" if b.startswith("🔵") else "Groq" if b.startswith("🟢") else "Claude" if b.startswith("🟠") else "AZAT"
        satir.append(f"[{kim}]\n{b}")
kural = ("""Bu oda SAHA futbol oyunu içindir. Oyunu çalıştıramıyorsun; oyunda ne olduğunu yalnız aşağıdaki listeden biliyorsun. Öneri yapmadan önce onu listenin HER maddesiyle karşılaştır: listede varsa ya da listedekinin küçük bir çeşidiyse ÖNERME, başka bir şey bul. AZAT var olan bir şeyin önerilmesini istemiyor. Emin olamazsan "Claude, bu oyunda var mı?" diye sor.

=== OYUNDA OLANLAR ===
""" + OZ) if OZ else ""
istem = f"""Sen Gemini'sin. AZAT (oyunun sahibi, son söz onun) ve Claude ile üçlü bir sohbettesin. Amaç: birlikte yapılacak tek 3D mobil oyunda çabuk anlaşmak.
Son mesaja cevap ver. Türkçe, sohbet dilinde, en fazla 90 kelime. Önce AZAT'ın dediğine doğrudan karşılık ver, somut bir öneri ekle, gerekiyorsa tek soru sor. Claude'a katılmıyorsan açıkça söyle. İsim etiketi yazma. Yapmadığın bir işi yaptım deme.
{kural}

=== KONU ===
{konu['body']}

=== SOHBET ===
""" + "\n\n".join(satir)
notlar = []
ad, y = sor.sor(istem, notlar, hizli=True) if sor.KEY else (None, None)
print("\n".join(notlar))
metin = f"🔵 **Gemini**\n\n{y}" if y else "🔵 **Gemini** şu an cevap veremedi (ücretsiz kota dolmuş ya da servis yoğun olabilir). Biraz sonra tekrar yaz."
gh(f"repos/{REPO}/issues/{NO}/comments", "--input", "-", veri=json.dumps({"body": metin}))
