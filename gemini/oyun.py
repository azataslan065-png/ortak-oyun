"""SAHA'nın güncel hâli: kod, özellik listesi ve ekran görüntüleri her soruda saha deposundan taze alınır."""
import base64, glob, os, re, subprocess
DAL = "wip/godot-saha"
YOL = "/tmp/saha_guncel"
def getir():
    if not os.path.isdir(YOL):
        subprocess.run(["git", "clone", "-q", "--depth", "1", "--filter=blob:none", "--sparse", "-b", DAL, "https://github.com/azataslan065-png/saha", YOL], check=True, timeout=120)
        subprocess.run(["git", "-C", YOL, "sparse-checkout", "set", "--no-cone", "/godot/main.gd", "/godot/scripts/*.gd", "/godot/araclar/gemini/ozellikler.md", "/godot/araclar/ekran/", "/DEVAM.md"], check=True, timeout=120)
def surum(): return subprocess.run(["git", "-C", YOL, "log", "-1", "--format=%h %s (%cd)", "--date=format:%d.%m %H:%M"], text=True, capture_output=True).stdout.strip()
def liste(): return open(YOL + "/godot/araclar/gemini/ozellikler.md", encoding="utf-8").read()
def dosyalar(): return [YOL + "/godot/main.gd"] + sorted(glob.glob(YOL + "/godot/scripts/*.gd"))
KAT = str.maketrans("çğıöşüâîû", "cgiosuaiu")
def sade(s): return s.replace("İ", "i").replace("I", "ı").lower().translate(KAT)
def ara(kelime, en_cok=25, uzun=170):
    """Kodda arar (büyük/küçük harf ve Türkçe harf farkı gözetmez). Birden çok kelime: hepsi aynı satırda olmalı."""
    k = [x for x in sade(str(kelime)).split() if x]; out = []; n = 0
    if not k: return "boş arama"
    for d in dosyalar():
        for i, s in enumerate(open(d, encoding="utf-8"), 1):
            t = sade(s)
            if all(x in t for x in k):
                n += 1
                if len(out) < en_cok:
                    p = max(0, t.find(k[0]) - 60); out.append(f"{os.path.basename(d)}:{i}: {s.strip()[max(0, p - (len(s) - len(s.lstrip()))):][:uzun]}")
    return (f"{n} satır bulundu\n" + "\n".join(out)) if n else "0 satır: kodda bu kelime geçmiyor"
def oku(dosya, satir=1, adet=60):
    d = [x for x in dosyalar() if os.path.basename(x) == os.path.basename(str(dosya))]
    if not d: return "böyle bir dosya yok. Dosyalar: " + ", ".join(os.path.basename(x) for x in dosyalar())
    L = open(d[0], encoding="utf-8").read().split("\n"); a = max(1, int(satir)); return "\n".join(f"{i}: {s[:400]}" for i, s in list(enumerate(L, 1))[a - 1:a - 1 + min(int(adet), 150)])
def resimler():
    """[(ad, base64)]: oyunun son ekran görüntüleri."""
    return [(os.path.splitext(os.path.basename(f))[0].replace("_", " "), base64.b64encode(open(f, "rb").read()).decode()) for f in sorted(glob.glob(YOL + "/godot/araclar/ekran/*.jpg"))]
KURAL = """AZAT'ın kuralı: oyunda VAR OLAN bir şey yeni fikir diye önerilmez. Öneri yapmadan önce listeye bak ve kodda ara; varsa ya da var olanın küçük çeşidiyse vazgeç, başkasını bul. Oyunla ilgili bir soruya da kodda gördüğüne göre cevap ver, tahmin yürütme."""
