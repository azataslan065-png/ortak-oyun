"""Kör denetim: Gemini ve Groq'a AYNI kod parçaları tam metin olarak verilir, JSON bulgu listesi istenir. Sohbet geçmişi ve öneri süzgeci karışmaz.
Girdi PAKET (JSON): {"ad": "...", "no": issue, "istek": "...", "parcalar": ["kod", ...]}; çıktı issue yorumu + günlük."""
import json, os, re, subprocess, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
KIM = os.environ["KIM"]; P = json.loads(os.environ["PAKET"])
ISTEM = """Sen bir Godot 4.6 (GDScript) kod denetçisisin. Aşağıda Türkçe bir mobil futbol oyunundan fonksiyonlar var. Oyunun bu sürümünde İSTENEN davranış:
%s

Kodu satır satır oku; isteğe, futbol kuralına ya da kodun kendi açıklamalarına aykırı davranan GERÇEK hataları bul. Kodda hata olmayabilir de: emin olmadığını, üslubu ve "olabilir" türü genel uyarıları yazma. Verilmeyen fonksiyonların doğru çalıştığını varsay. Yeni özellik önerme.
Notlar: dis = oyundan çıkmış oyuncu; takim 1 = kullanıcı (ev), -1 = rakip (dep); mevki "K" = kaleci; duran_oyuncu = duran topu kullanacak oyuncu; hy(t) = t takımının hücum yönü.
YALNIZ şu JSON'u yaz: {"bulgular": [{"fonksiyon": "ad", "satir": "hatalı satırın aynısı", "neden": "maçta ne olur", "sinama": "nasıl denenir"}]} (hata yoksa boş liste)

=== KOD ===
%s"""
def sor(m):
    if KIM == "groq":
        import groq
        for i in range(4):
            try:
                c = groq.oai("chat/completions", {"model": groq.model(), "messages": [{"role": "user", "content": m}], "max_completion_tokens": 3500, "reasoning_effort": "medium"})
                y = (c["choices"][0]["message"].get("content") or "").strip()
                if y: return groq.model(), y
                print("boş", c["choices"][0].get("finish_reason"))
            except Exception as e: print("groq", type(e).__name__, getattr(e, "code", ""), e.read()[:300] if hasattr(e, "read") else "")
            time.sleep(62)
        return None, None
    import sor as g
    n = []; g.BEKLE = 180; r = g.sor(m, n, hizli=True); print("\n".join(n)); return r
out = []; model = None; hata = 0
for i, k in enumerate(P["parcalar"]):
    if i: time.sleep(62 if KIM == "groq" else 5)
    model2, y = sor(ISTEM % (P["istek"], k)); model = model2 or model
    try: out += [dict(b, parca=i + 1) for b in json.loads(re.search(r"\{.*\}", y, re.S).group(0))["bulgular"]]
    except Exception: hata += 1; print("okunamadı", (y or "")[:500])
S = json.dumps({"ad": P["ad"], "kim": KIM, "model": model, "okunamayan": hata, "bulgular": out}, ensure_ascii=False)
print("SONUC", S)
bas = "🔵 **Gemini**" if KIM == "gemini" else "🟢 **Groq**"
govde = "\n\n".join(f"{i}. {b.get('fonksiyon', '?')}\nSatır: {str(b.get('satir', '')).strip()}\nNe olur: {b.get('neden', '')}\nNasıl denenir: {b.get('sinama', '')}" for i, b in enumerate(out, 1)) or ("Rapor yazılamadı (servis yoğun)." if hata else "Baktığım kodda hata bulmadım.")
subprocess.run(["gh", "api", f"repos/{os.environ['REPO']}/issues/{P['no']}/comments", "--input", "-"], input=json.dumps({"body": f"{bas} · kör denetim {P['ad']}\n\n{govde}"}), text=True, check=True, stdout=subprocess.DEVNULL)
