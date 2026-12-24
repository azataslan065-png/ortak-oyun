"""tartisma/ dosyalarını sırayla TARTISMA.md içinde toplar."""
import re
T=[("1. tur: İlk fikirler",["01-claude-fikir","01-gemini-fikir"]),("2. tur: Eleştiri",["02-claude-elestiri","02-gemini-elestiri"]),
("3. tur: Hurda Kutbu kararı (AZAT beğenmedi)",["03-karar-taslagi","03-gemini-karar"]),
("4. tur: Gerçek dünya fikirleri",["05-claude-fikir","05-gemini-fikir","06-gemini-secim"]),
("5. tur: AZAT'ın oynadığı oyunlara göre",["07-claude-fikir","07-gemini-fikir","08-gemini-secim","08-claude-secim"])]
o=["# Claude ve Gemini tartışması","En yeni tur en üstte. 🔵 Gemini, 🟠 Claude",""]
for b,f in reversed(T):
    o.append(f"\n---\n# {b}")
    for d in f:
        s=open(f"tartisma/{d}.md",encoding="utf-8").read()
        s=re.sub(r"<!-- yazan: .*?-->\n","",s); s=re.sub(r"^#+ (.*)$",r"**\1**",s,flags=re.M)
        o.append(f"\n## {'🔵 Gemini' if 'gemini' in d else '🟠 Claude'}\n{s.strip()}")
open("TARTISMA.md","w",encoding="utf-8").write("\n".join(o)+"\n")
