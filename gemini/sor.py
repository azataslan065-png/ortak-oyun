"""Sıradaki istekleri Gemini'ye gönderir, cevabı istekte yazan dosyaya kaydeder.
İstek: {"baglam": [dosyalar], "gorev": "...", "cikti": "dosya"}"""
import glob, json, os, pathlib, re, sys, time, urllib.error, urllib.request

API = "https://generativelanguage.googleapis.com/v1beta/"
KEY = os.environ.get("GEMINI_API_KEY", "").strip()
DURUM = pathlib.Path("gemini/durum.md")

BEKLE = 400
def cagir(yol, veri=None):
    r = urllib.request.Request(API + yol, data=json.dumps(veri).encode() if veri else None,
        headers={"x-goog-api-key": KEY, "Content-Type": "application/json"})
    with urllib.request.urlopen(r, timeout=BEKLE) as c:
        return json.load(c)

def hata_metni(e):
    try: m = json.loads(e.read())["error"]["message"]
    except Exception: m = str(e)
    return f"HTTP {e.code}: " + (m.replace(KEY, "***") if KEY else m)[:400]

def modeller():
    """Hesapta gerçekten görünen metin modelleri; pro önce, sonra flash, yeni sürüm önce."""
    out = []
    for m in cagir("models?pageSize=1000").get("models", []):
        ad = m["name"].split("/")[-1]
        if "generateContent" not in m.get("supportedGenerationMethods", []): continue
        if not ad.startswith("gemini-") or re.search(r"image|tts|audio|live|embed|robot|computer|omni|research|latest|custom", ad): continue
        s = re.match(r"gemini-(\d+(?:\.\d+)?)", ad)
        out.append(("lite" not in ad, float(s.group(1)) if s else 0, "flash" not in ad, ad))
    return [x[-1] for x in sorted(out, reverse=True)]

def sor(metin, notlar, hizli=False):
    liste = modeller()
    if hizli: liste = [m for m in liste if "flash" in m] + [m for m in liste if "flash" not in m]
    for ad in liste[:10]:
        for deneme in range(2):
            try:
                c = cagir(f"models/{ad}:generateContent",
                    {"contents": [{"role": "user", "parts": [{"text": metin}]}]})
                aday = (c.get("candidates") or [{}])[0]
                y = "".join(p.get("text", "") for p in aday.get("content", {}).get("parts", []) if not p.get("thought"))
                if y.strip() and aday.get("finishReason") == "STOP": return ad, y.strip()
                notlar.append(f"{ad}: eksik cevap ({aday.get('finishReason')})"); break
            except urllib.error.HTTPError as e:
                notlar.append(f"{ad}: {hata_metni(e)}")
                if e.code in (500, 503) and deneme == 0: time.sleep(20); continue
                break
            except Exception as e:
                notlar.append(f"{ad}: {type(e).__name__}"); break
    return None, None

ARAC = [{"functionDeclarations": [
    {"name": "ara", "description": "Oyunun güncel kodunda kelime arar", "parameters": {"type": "OBJECT", "properties": {"kelime": {"type": "STRING"}}, "required": ["kelime"]}},
    {"name": "oku", "description": "Oyun kodundan satır okur", "parameters": {"type": "OBJECT", "properties": {"dosya": {"type": "STRING"}, "satir": {"type": "INTEGER"}, "adet": {"type": "INTEGER"}}, "required": ["dosya"]}}]}]
def sor_oyun(metin, notlar, oyun):
    """Sohbet cevabı: model oyunun kodunda kendisi arar (en çok 3 tur; ücretsiz günlük istek sayısı az), ekran görüntülerini de görür."""
    R = [p for ad, b in oyun.resimler() for p in ({"text": "Ekran: " + ad}, {"inlineData": {"mimeType": "image/jpeg", "data": b}})]
    liste = modeller(); liste = [m for m in liste if "flash" in m] + [m for m in liste if "flash" not in m]
    for ad in liste[:8]:
        ic = [{"role": "user", "parts": R + [{"text": metin}]}]
        try:
            for tur in range(4):
                v = {"contents": ic}
                v["tools"] = ARAC
                if tur == 3: v["toolConfig"] = {"functionCallingConfig": {"mode": "NONE"}}
                c = (cagir(f"models/{ad}:generateContent", v).get("candidates") or [{}])[0]; P = c.get("content", {}).get("parts", [])
                F = [p["functionCall"] for p in P if "functionCall" in p]
                if not F:
                    y = "".join(p.get("text", "") for p in P if not p.get("thought")).strip()
                    if y: return ad, y
                    notlar.append(f"{ad}: boş ({c.get('finishReason')})"); break
                ic.append(c["content"]); S = []
                for f in F:
                    a = f.get("args") or {}
                    try: s = oyun.ara(a.get("kelime", "")) if f["name"] == "ara" else oyun.oku(a.get("dosya", ""), a.get("satir", 1), a.get("adet", 60))
                    except Exception as e: s = "hata: " + type(e).__name__
                    notlar.append(f"{ad} {f['name']} {a} -> {s[:60]!r}")
                    S.append({"functionResponse": {"name": f["name"], "response": {"sonuc": s}, **({"id": f["id"]} if f.get("id") else {})}})
                ic.append({"role": "user", "parts": S})
        except urllib.error.HTTPError as e: notlar.append(f"{ad}: {hata_metni(e)}")
        except Exception as e: notlar.append(f"{ad}: {type(e).__name__}")
    return None, None

def main():
    notlar, kotu = [], False
    if not KEY:
        notlar.append("GEMINI_API_KEY bulunamadı"); kotu = True
    else:
        for yol in sorted(glob.glob("gemini/sira/*.json")):
            i = json.load(open(yol, encoding="utf-8")); hedef = pathlib.Path(i["cikti"])
            if hedef.exists(): continue
            p = [i["gorev"]] + [f"\n\n=== DOSYA: {b} ===\n" + open(b, encoding="utf-8").read() for b in i["baglam"]]
            try: ad, y = sor("".join(p), notlar)
            except urllib.error.HTTPError as e: notlar.append("Model listesi: " + hata_metni(e)); ad = None
            if not ad: kotu = True; notlar.append(f"{yol}: cevap alınamadı"); break
            hedef.parent.mkdir(parents=True, exist_ok=True)
            hedef.write_text(f"<!-- yazan: {ad} -->\n{y}\n", encoding="utf-8")
            notlar.append(f"{yol}: tamam ({ad})")
    DURUM.write_text("# Son Gemini turu\n" + "\n".join("- " + n for n in notlar) + "\n", encoding="utf-8")
    print("\n".join(notlar)); sys.exit(kotu)
if __name__ == "__main__":
    main()
