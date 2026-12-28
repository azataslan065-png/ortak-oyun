"""Ortak sohbet: Groq'un cevabını (gpt-oss-120b) issue'ya yorum olarak yazar. Görevi: denetçi (28 Aralık, AZAT kararı); bütün denetim görevleri Gemini ile ortak."""
import json, os, re, subprocess, sys, time, urllib.error, urllib.request
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import oyun
REPO, NO = os.environ["REPO"], os.environ["NO"]; GROQ = os.environ.get("GROQ_API_KEY", "").strip(); KEY = GROQ or os.environ.get("OPENAI_API_KEY", "").strip()
UCRETSIZ = bool(GROQ) and KEY == GROQ   # ücretsiz yol: OpenAI'ın açık modeli gpt-oss-120b, Groq üzerinden
KOK = "https://api.groq.com/openai/v1/" if UCRETSIZ else "https://api.openai.com/v1/"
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
def cevap(istem, deneme=0):
    if not KEY: return "Groq henüz bağlı değil: GROQ_API_KEY anahtarı eklenmemiş."
    try:
        c = oai("chat/completions", {"model": model(), "messages": [{"role": "user", "content": istem}], "max_completion_tokens": 2000})
        return (c["choices"][0]["message"].get("content") or "").strip() or "Boş cevap geldi, tekrar sor."
    except urllib.error.HTTPError as e:
        if e.code == 429 and deneme < 4: time.sleep(min(65, float(e.headers.get("retry-after") or 30) + 2)); return cevap(istem, deneme + 1)   # ücretsiz yolun dakikalık sınırı
        try: k = json.loads(e.read())["error"].get("code") or ""
        except Exception: k = ""
        return {"insufficient_quota": "OpenAI hesabında kredi yok; bakiye yüklenmeli.", "invalid_api_key": "Anahtar geçersiz; yeniden eklenmeli."}.get(k, f"Şu an cevap veremedim (HTTP {e.code} {k}).")
    except Exception as e: return f"Şu an cevap veremedim ({type(e).__name__})."
def denet(m):
    """Mesajda yeni özellik önerisi varsa oyunda zaten olup olmadığına ayrıca bakar. Varsa hangi özellik olduğunu, yoksa "" döndürür."""
    if not KEY: return ""
    c = cevap("Aşağıda bir futbol oyununda ZATEN OLAN özellikler ve bir mesaj var.\n\n=== OLANLAR ===\n" + oyun.liste() + "\n\n=== MESAJ ===\n" + m + """

Mesajda önerilen HER yeni özellik için ayrı ayrı: listede AMACI aynı olan, onu kapsayan ya da çok benzeyen bir madde var mı? Ölçüt: oyuncu bu işi bugün oyunda yapabiliyor mu? Yapabiliyorsa adı farklı olsa da var: true. Yalnız aynı konuya değiyorsa (örneğin yöneticinin yaptığı bir işi oyuncuya açmak) var: false. AZAT'ın kararlarına aykırıysa var: true.
YALNIZ şu JSON: {"oneriler": [{"fikir": "...", "en_yakin": "listedeki en yakın madde", "var": true/false}]} (öneri yoksa boş liste)""")
    try: j = json.loads(re.search(r"\{.*\}", c, re.S).group(0)); print("DENETIM", j); return "; ".join(f"{x['fikir']} (oyunda olan: {x['en_yakin']})"[:200] for x in j["oneriler"] if x.get("var"))
    except Exception: print("DENETIM okunamadı", c[:200]); return ""
if __name__ == "__main__":
    Y = [y for s in json.loads(gh(f"repos/{REPO}/issues/{NO}/comments?per_page=100", "--paginate", "--slurp")) for y in s][-8:]
    S = [f"[{'Gemini' if y['body'].startswith('🔵') else 'Groq' if y['body'].startswith('🟢') else 'Claude' if y['body'].startswith('🟠') else 'AZAT'}]\n{y['body'][:3500 if i == len(Y) - 1 else 800]}" for i, y in enumerate(Y) if y["author_association"] == "OWNER" or y["user"]["login"] in ("github-actions[bot]", "claude[bot]")]
    oyun.getir()
    BAS = """Senin adın Groq (gpt-oss-120b modeli); AZAT'ın SAHA (Türkçe mobil futbol oyunu, Godot 4.6) grubundasın. Görev dağılımı (AZAT'ın 28 Aralık kararı): AZAT patron ve karar verici, Claude kodlar, sen ve Gemini DENETÇİSİNİZ. Artık fikir ya da yeni özellik öneren kişi değilsin. Bütün denetim görevleri Gemini ile ortak ve eşit: hata arama, akışı baştan sona izleme, ölçüm ve test sonuçlarını sorgulama, sürüme ONAY ya da RET verme. Sürüm ancak ikiniz de ONAY verirseniz geçer. Fotoğraf göremezsin; o durumda ölçüm değerlerini sorgularsın ve bunu açıkça söylersin.
Kurallar: AZAT istemedikçe yeni özellik önerme. Kapanmış hatayı yeniden yazma. Kodda satırını görmediğin şeyi hata diye yazma. Yalnız söylenen fonksiyona değil, ondan önce ve sonra çalışan koda da bak.
""" + oyun.KURAL
    GOV = "\n\n=== OYUNDA OLANLAR ===\n" + oyun.liste() + "\n\n=== SOHBET ===\n" + "\n\n".join(S)
    red, bulgu, taslak = [], "", ""
    for tur in range(3):   # taslak -> oyunun kodunda ara -> karar
        c = cevap(BAS + GOV + ("\n\nKodda olduğu anlaşılıp elenen fikirler: " + "; ".join(red) if red else "") + """

Son mesaja vereceğin cevabı düşün. Oyunun kodunda arama yapabilirsin. YALNIZ şu JSON'u yaz: {"taslak": "bir cümlelik cevap ya da denetim bulgusu", "ara": ["kodda aranacak 3-6 tek kelime ya da kelime kökü; iddianın doğru olup olmadığını gösterecek Türkçe kelimeler"]}""")
        try: j = json.loads(re.search(r"\{.*\}", c, re.S).group(0)); taslak = str(j["taslak"]); K = [str(x) for x in j["ara"]][:6]
        except Exception: taslak, K = c, []
        bulgu = "\n".join(f"## {k}\n{oyun.ara(k, 6, 130)}" for k in K)
        m = cevap(BAS + "\n\n=== SOHBETİN SONU ===\n" + "\n\n".join(S[-3:]) + "\n\n=== TASLAĞIN ===\n" + taslak + "\n\n=== OYUNUN GÜNCEL KODUNDA ARAMA SONUÇLARI ===\n" + (bulgu or "arama yok") + """

Taslakta yeni bir özellik öneriyorsan ve arama sonuçları bunun oyunda zaten olduğunu gösteriyorsa yalnız şunu yaz: VAR: <fikir> (son mesajda [DENETİM RAPORU] yazıyorsa bu kural ve kelime sınırı geçersizdir: istenen raporu en fazla 300 kelimeyle yaz)
Yoksa son mesaja cevabını yaz: Türkçe, sohbet dilinde, en fazla 90 kelime (AZAT detay ya da birden çok öneri isterse en fazla 220). Yapılmamış işi yapılmış gibi yazma. Katılmıyorsan açıkça söyle.""")
        if S and "[DENETİM RAPORU]" in S[-1]: break   # denetim maddesi yeni özellik önerisi değildir, süzülmez
        v = m[4:].strip()[:160] if m.startswith("VAR:") else denet(m)
        if not v: break
        red.append(v)
    else: m = "Aklıma gelen fikirlere oyunda baktım, hepsi zaten var: " + "; ".join(red) + ". Var olan bir şeyi önermiyorum; farklı bir konu söylersen ona bakayım."
    print(oyun.surum(), "| taslak:", taslak, "| elenen:", red, "\n", bulgu)
    gh(f"repos/{REPO}/issues/{NO}/comments", "--input", "-", veri=json.dumps({"body": "🟢 **Groq**\n\n" + m}))
