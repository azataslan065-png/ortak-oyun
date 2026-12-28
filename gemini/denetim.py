"""Kör denetim: Gemini ve Groq'a AYNI kod parçaları tam metin olarak verilir, JSON bulgu listesi istenir. Sohbet geçmişi ve öneri süzgeci karışmaz.
Girdi PAKET (JSON): {"ad": "...", "no": issue, "istek": "...", "parcalar": ["kod", ...]}; çıktı issue yorumu + günlük."""
import json, os, re, subprocess, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
KIM = os.environ["KIM"]; P = json.loads(os.environ["PAKET"])
SAHNE = "mac toren_giris toren_giris_gec toren_ikinci toren_ikinci_gec devre_arasi devre_arasi_devam duraklat duraklat_devam kilit kilit_devam cizgi tac korner kale serbest penalti gol_tekrari degisim mac_sonu menu_kadro menu_transfer menu_antrenman menu_ayarlar".split()
def yaz(kim, govde): subprocess.run(["gh", "api", f"repos/{os.environ['REPO']}/issues/{P['no']}/comments", "--input", "-"], input=json.dumps({"body": ("🔵 **Gemini**" if kim == "gemini" else "🟢 **Groq**") + " · " + govde}), text=True, check=True, stdout=subprocess.DEVNULL)
def goruntu():
    """İKİNCİ TUR (yalnız Gemini görebilir): denetçilerin istediği ekranların gerçek görüntüsüne bakıp her iddiaya hüküm verir.
    P["delil"]: [{"iddia", "kim", "sahne", "url", "durum", "medya"}]; url yalnız saha deposunun görüntüleri olabilir."""
    if KIM != "gemini": return
    import base64, urllib.request, sor as g
    g.BEKLE = 90
    KOK = "https://raw.githubusercontent.com/azataslan065-png/saha/"
    al = lambda u: {"inlineData": {"mimeType": "image/jpeg", "data": base64.b64encode(urllib.request.urlopen(u, timeout=60).read()).decode()}}
    for i in range(4):
        try: ML = [x for x in g.modeller() if "flash" in x][:10]; break
        except Exception as e: print("liste", getattr(e, "code", e)); time.sleep(20)
    for d in P["delil"]:
        if not d["url"].startswith(KOK) or not d.get("ornek", KOK).startswith(KOK): continue
        R = ([{"text": "DOĞRU GÖRÜNÜM ÖRNEĞİ:"}, al(d["ornek"])] if d.get("ornek") else []) + [{"text": "DENETLENEN GÖRÜNTÜ:"}, al(d["url"])]
        m = f"""Bir mobil futbol oyununun denetçisisin. Kod okunarak yazılan iddia ({d['kim']}): {d['iddia']}
Ekteki görüntü oyunun o anından alındı ({d['sahne']}). Oyunun o anda ölçülen durumu: {d['durum']}
Sahne adında _gec varsa törendeki Geç düğmesine gerçekten basıldıktan sonrasıdır; duraklat_devam ve devre_arasi_devam: çubuk, Koş ve Şut basılıyken ekran açılmış, parmaklar panelde kaldırılmış, sonra oyuna dönülmüştür.
Örnek verildiyse iki görüntüyü karşılaştır: orta yuvarlağın ekrandaki büyüklüğü, görünen oyuncu sayısı ve oyuncu boyu aynı mı? Belirgin farklıysa kamera açısı farklıdır. Görüntüye ve ölçüme bakarak karar ver. İlk satır yalnız biri: HATA VAR / HATA YOK / BU GÖRÜNTÜ KANITLAMAZ. Sonra en fazla 45 kelimeyle görüntüde gerçekten ne gördüğünü ve kararının nedenini yaz. Görmediğini görmüş gibi yazma. Türkçe."""
        y = None
        for model in ML:
            try:
                c = (g.cagir(f"models/{model}:generateContent", {"contents": [{"role": "user", "parts": [{"text": m}] + R}]}).get("candidates") or [{}])[0]
                y = "".join(p.get("text", "") for p in c.get("content", {}).get("parts", []) if not p.get("thought")).strip()
                if y: break
            except Exception as e: print(model, type(e).__name__, getattr(e, "code", ""))
        print("HUKUM", json.dumps({"sahne": d["sahne"], "model": model, "cevap": y}, ensure_ascii=False))
        if d.get("sessiz"): continue   # tuzak fotoğraf: hüküm yalnız günlüğe
        yaz("gemini", f"görüntülü denetim, {d['sahne']}\n\nİddia ({d['kim']}): {d['iddia']}\n\n{y or 'Şu an görüntüye bakamadım (servis yoğun).'}" + (f"\n\n📷 {d['medya']}" if d.get("medya") else ""))
        time.sleep(5)
ISTEM = """Sen bir Godot 4.6 (GDScript) kod denetçisisin. Aşağıda Türkçe bir mobil futbol oyunundan fonksiyonlar var. Oyunun bu sürümünde İSTENEN davranış:
%s

Kodu satır satır oku; isteğe, futbol kuralına ya da kodun kendi açıklamalarına aykırı davranan GERÇEK hataları bul. Kodda hata olmayabilir de: emin olmadığını, üslubu ve "olabilir" türü genel uyarıları yazma. Verilmeyen fonksiyonların doğru çalıştığını varsay. Yeni özellik önerme. Her maddeyi yazmadan önce KENDİN ÇÜRÜTMEYE çalış: satırdan önce ve sonra çalışan koda, eşzamanlı sinyallere ve Godot 4 komutlarının gerçek anlamına bak (Camera3D.unproject_position dünya→ekran, project_position ekran→dünya). Yazdığın madde diğer denetçiye çürüttürülecek; kanıtsız madde silinir ve hanene yanlış yazılır.
Notlar: dis = oyundan çıkmış oyuncu; takim 1 = kullanıcı (ev), -1 = rakip (dep); mevki "K" = kaleci; duran_oyuncu = duran topu kullanacak oyuncu; hy(t) = t takımının hücum yönü.
YALNIZ şu JSON'u yaz: {"bulgular": [{"fonksiyon": "ad", "satir": "hatalı satırın aynısı", "neden": "maçta ne olur", "kanit": "adım adım somut değerler: şu girdiyle şu satır şu değeri üretir, olması gereken şu", "sinama": "nasıl denenir", "goruntu": "iddianı gösterecek ekran: listeden bir ad ya da boş"}]} (hata yoksa boş liste)

Görüntü listesi: """ + ", ".join(SAHNE) + """. Kod dışında gözle görülecek bir belirti varsa mutlaka seç; oyundan o ekranın gerçek fotoğrafı çekilip iddian sınanacak.

=== KOD ===
%s"""
def sor(m, kim=None):
    if (kim or KIM) == "groq":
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
if P.get("delil"): goruntu(); sys.exit()
CURUT = """Sen kıdemli bir Godot 4.6 (GDScript) uzmanısın. Başka bir denetçi aşağıdaki kod için hata iddiaları yazdı; denetçi sık sık yanılıyor. Görevin her iddiayı ÇÜRÜTMEYE çalışmak: kodu baştan sona izle, Godot komutlarının gerçek davranışını düşün, somut değer koyup hesapla.
İstenen davranış:
%s

İddialar (JSON): %s

Her iddia için yalnız şu JSON'u yaz: {"karar": [{"no": 1, "gercek": true ya da false, "neden": "en fazla 30 kelime, somut"}]}. Kodda gerçekten gösterilemeyen, varsayıma dayanan, isteğe zaten uyan ya da komutu yanlış bilen iddia false'tur.

=== KOD ===
%s"""
duz = lambda t: re.sub(r"\s+", "", re.sub(r"#.*", "", str(t)))
out = []; model = None; hata = 0; elenen = []; DIGER = "groq" if KIM == "gemini" else "gemini"; AD = {"gemini": "Gemini", "groq": "Groq"}
for i, k in enumerate(P["parcalar"]):
    if i: time.sleep(62 if KIM == "groq" else 5)
    model2, y = sor(ISTEM % (P["istek"], k)); model = model2 or model
    try: B = [dict(b, parca=i + 1) for b in json.loads(re.search(r"\{.*\}", y, re.S).group(0))["bulgular"]]
    except Exception: hata += 1; print("okunamadı", (y or "")[:500]); continue
    kod = duz(k); kalan = []
    for b in B:   # 1. eleme: gösterdiği satır kodda gerçekten var mı, kanıt yazmış mı
        st = [duz(x) for x in str(b.get("satir", "")).splitlines() if len(duz(x)) > 5]
        if not st or not all(x in kod for x in st): elenen.append((b, "gösterdiği satır kodda yok"))
        elif len(str(b.get("kanit", ""))) < 25: elenen.append((b, "kanıt yazmamış"))
        else: kalan.append(b)
    if kalan:   # 2. eleme: diğer denetçi çürütmeye çalışır
        _, c = sor(CURUT % (P["istek"], json.dumps([{"no": n, **{a: b.get(a, "") for a in ("fonksiyon", "satir", "neden", "kanit")}} for n, b in enumerate(kalan, 1)], ensure_ascii=False), k), DIGER)
        try: K = {int(x["no"]): x for x in json.loads(re.search(r"\{.*\}", c, re.S).group(0))["karar"]}
        except Exception: K = None; print("çürütme okunamadı", (c or "")[:300])
        for n, b in enumerate(kalan, 1):
            v = (K or {}).get(n)
            if v and v.get("gercek") is True: out.append(dict(b, dogrulama=f"{AD[DIGER]} de doğruladı: {v.get('neden', '')}"))
            elif v: elenen.append((b, f"{AD[DIGER]} çürüttü: {v.get('neden', '')}"))
            else: out.append(dict(b, dogrulama=f"{AD[DIGER]} bakamadı, doğrulanmadı"))
print("SONUC", json.dumps({"ad": P["ad"], "kim": KIM, "model": model, "okunamayan": hata, "bulgular": out, "elenen": [dict(b, eleme=n) for b, n in elenen]}, ensure_ascii=False))
if P.get("sessiz"): sys.exit()   # sınav (tuzaklı kopya): sonuç yalnız günlüğe
govde = "\n\n".join(f"{i}. {b.get('fonksiyon', '?')}\nSatır: {str(b.get('satir', '')).strip()}\nNe olur: {b.get('neden', '')}\nKanıt: {b.get('kanit', '')}\n{b['dogrulama']}\nNasıl denenir: {b.get('sinama', '')}" + (f"\n📷 İstediği görüntü: {b['goruntu']}" if b.get('goruntu') in SAHNE else "") for i, b in enumerate(out, 1)) or ("Rapor yazılamadı (servis yoğun)." if hata else "Kanıtlanabilen hata bulmadım.")
if elenen: govde += f"\n\nKendi süzgecinde elenen madde: {len(elenen)} (kanıtsız ya da çürütüldü, kimseyi oyalamaz)."
yaz(KIM, f"kör denetim {P['ad']}\n\n{govde}")
