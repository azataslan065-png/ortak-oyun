"""Ortak sohbet: Groq'un cevabını (gpt-oss-120b) issue'ya yorum olarak yazar. Görevi: fikir, yeni özellik, cevapları yorumlama."""
import json, os, re, subprocess, urllib.error, urllib.request
REPO, NO = os.environ["REPO"], os.environ["NO"]; GROQ = os.environ.get("GROQ_API_KEY", "").strip(); KEY = GROQ or os.environ.get("OPENAI_API_KEY", "").strip()
UCRETSIZ = bool(GROQ) and KEY == GROQ   # ücretsiz yol: OpenAI'ın açık modeli gpt-oss-120b, Groq üzerinden
KOK = "https://api.groq.com/openai/v1/" if UCRETSIZ else "https://api.openai.com/v1/"
OZ = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "ozellikler.md"), encoding="utf-8").read()
def gh(*a, veri=None): return subprocess.run(["gh", "api", *a], input=veri, text=True, capture_output=True, check=True).stdout
def oai(yol, veri=None):
    r = urllib.request.Request(KOK + yol, data=json.dumps(veri).encode() if veri else None, headers={"Authorization": "Bearer " + KEY, "Content-Type": "application/json", "User-Agent": "saha-grubu/1"})
    with urllib.request.urlopen(r, timeout=120) as c: return json.load(c)
def model():
    """Hesaptaki en yeni küçük (ucuz) GPT modeli."""
    if UCRETSIZ: return "openai/gpt-oss-120b"
    L = []
    for m in oai("models")["data"]:
        s = re.fullmatch(r"gpt-(\d+(?:\.\d+)?)-mini", m["id"])
        if s: L.append((float(s.group(1)), m["id"]))
    return max(L)[1] if L else "gpt-5-mini"
def cevap(istem):
    if not KEY: return "Groq henüz bağlı değil: GROQ_API_KEY anahtarı eklenmemiş."
    try:
        c = oai("chat/completions", {"model": model(), "messages": [{"role": "user", "content": istem}], "max_completion_tokens": 2000})
        return (c["choices"][0]["message"].get("content") or "").strip() or "Boş cevap geldi, tekrar sor."
    except urllib.error.HTTPError as e:
        try: k = json.loads(e.read())["error"].get("code") or ""
        except Exception: k = ""
        return {"insufficient_quota": "OpenAI hesabında kredi yok; bakiye yüklenmeli.", "invalid_api_key": "Anahtar geçersiz; yeniden eklenmeli."}.get(k, f"Şu an cevap veremedim (HTTP {e.code} {k}).")
    except Exception as e: return f"Şu an cevap veremedim ({type(e).__name__})."
if __name__ == "__main__":
    Y = [y for s in json.loads(gh(f"repos/{REPO}/issues/{NO}/comments?per_page=100", "--paginate", "--slurp")) for y in s][-8:]
    S = [f"[{'Gemini' if y['body'].startswith('🔵') else 'Groq' if y['body'].startswith('🟢') else 'Claude' if y['body'].startswith('🟠') else 'AZAT'}]\n{y['body'][:800]}" for y in Y if y["author_association"] == "OWNER" or y["user"]["login"] in ("github-actions[bot]", "claude[bot]")]
    m = cevap("""Senin adın Groq (gpt-oss-120b modeli); AZAT'ın SAHA (Türkçe mobil futbol oyunu, Godot 4.6) grubundasın. Görev dağılımı: AZAT patron ve karar verici, Claude kodlar, Gemini denetler ve test sürümünü onaylar.
Senin görevin: fikir yürütmek, yeni özellik önermek, gelen cevapları yorumlamak. Son mesaja Türkçe, sohbet dilinde, en fazla 90 kelimeyle cevap ver. Yapılmamış işi yapılmış gibi yazma, denetim kararı verme. Katılmıyorsan açıkça söyle.
Oyunu çalıştıramıyorsun; oyunda ne olduğunu yalnız aşağıdaki listeden biliyorsun. Öneri yapmadan önce onu listenin HER maddesiyle karşılaştır: listede varsa ya da listedekinin küçük bir çeşidiyse ÖNERME, başka bir şey bul. AZAT var olan bir şeyin önerilmesini istemiyor. Emin olamazsan "Claude, bu oyunda var mı?" diye sor.

=== OYUNDA OLANLAR ===
""" + OZ + """

=== SOHBET ===
""" + "\n\n".join(S))
    gh(f"repos/{REPO}/issues/{NO}/comments", "--input", "-", veri=json.dumps({"body": "🟢 **Groq**\n\n" + m}))
