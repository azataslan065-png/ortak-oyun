class_name Takimlar extends RefCounted
## Hızlı maç için geçici takımlar. Gemini'nin veri.gd dosyası gelince oradan üretilecek (yazan: Claude)
const L: Array[Dictionary] = [
	{"ad": "Körfez Martıları", "kisa": "KÖR", "guc": 78, "renk1": "b3202c", "renk2": "ffffff", "sort": "ffffff", "desen": 0},
	{"ad": "Anadolu Yıldırım", "kisa": "ANA", "guc": 76, "renk1": "17408c", "renk2": "ffd23c", "sort": "17408c", "desen": 1},
	{"ad": "Karadeniz Dalga", "kisa": "KRD", "guc": 74, "renk1": "6b1530", "renk2": "5fb4e6", "sort": "6b1530", "desen": 1},
	{"ad": "Ege Zeytin", "kisa": "EGE", "guc": 71, "renk1": "1f7a43", "renk2": "f4f1e4", "sort": "f4f1e4", "desen": 2},
	{"ad": "Kapadokya Atlı", "kisa": "KAP", "guc": 69, "renk1": "e07a1f", "renk2": "20201f", "sort": "20201f", "desen": 0},
	{"ad": "Toros Kartopu", "kisa": "TOR", "guc": 67, "renk1": "f2f2f2", "renk2": "16181c", "sort": "16181c", "desen": 1},
	{"ad": "Fırat Akıncı", "kisa": "FIR", "guc": 72, "renk1": "f5c518", "renk2": "a3161f", "sort": "a3161f", "desen": 3},
	{"ad": "Van Gölü", "kisa": "VAN", "guc": 65, "renk1": "3aa6b0", "renk2": "0f3d4a", "sort": "0f3d4a", "desen": 2}]
const AD: Array[String] = ["Emre","Kaan","Mert","Berk","Deniz","Ozan","Tuna","Alper","Yiğit","Onur","Serhat","Barış","Cem","Doruk","Efe","Furkan","Gökhan","Halil","İlker","Koray","Levent","Murat","Nevzat","Polat","Rıza","Sarp","Taner","Umut","Volkan","Yavuz"]
const SOY: Array[String] = ["Akçay","Balcı","Coşar","Dağlı","Ertaş","Fidan","Gürsoy","Hepgül","Işıldak","Karlı","Kumral","Mercan","Narin","Orhun","Pekdemir","Sağdıç","Somer","Tekeş","Uçkan","Ünsal","Varlı","Yalım","Zorba","Bozkır","Çınarlı","Denizci","Eryol","Göktaş","İnceer","Kavak"]
const MEV: Array[String] = ["KL","SGB","STP","STP","SLB","DOS","MO","MO","SGK","SF","SLK"]
const NO: Array[int] = [1,2,4,5,3,6,8,10,7,9,11]
static func kadro(i: int) -> Array:
	var r := RandomNumberGenerator.new(); r.seed = 100 + i * 77; var g: int = L[i]["guc"]; var c: Array = []
	for k: int in 11:
		var m: String = MEV[k]; var q: Callable = func(b: int) -> int: return clampi(g + b + r.randi_range(-6, 6), 35, 96)
		var hc: bool = m in ["SF","SGK","SLK"]; var df: bool = m in ["STP","SGB","SLB","DOS"]
		c.append({"ad": AD[r.randi() % AD.size()], "soyad": SOY[r.randi() % SOY.size()], "mevki": m, "no": NO[k], "boy": r.randf_range(1.74, 1.84) + (0.07 if m in ["KL","STP"] else 0.0), "model": 7 if m == "KL" else r.randi_range(0, 6),
			"n": {"hiz": q.call(6 if hc or m in ["SGB","SLB"] else -3), "sut": q.call(6 if hc else (0 if m == "MO" else -14)), "pas": q.call(5 if m in ["MO","DOS"] else -2), "topsurme": q.call(6 if hc else (2 if m == "MO" else -8)), "savunma": q.call(7 if df else -14), "guc": q.call(2), "refleks": q.call(4) if m == "KL" else 30}})
	return c
static func forma(i: int, dep: bool, kl: bool) -> Dictionary:
	var t: Dictionary = L[i]
	if kl: return {"renk1": Color("2fae6a") if not dep else Color("d9d13a"), "renk2": Color("16181c"), "sort_renk": Color("16181c"), "corap_renk": Color("2fae6a") if not dep else Color("d9d13a"), "yazi": Color("16181c"), "desen": 0}
	var a := Color(String(t["renk1"])); var b := Color(String(t["renk2"]))
	if dep: return {"renk1": Color("eceff1") if a.get_luminance() < 0.5 else Color("1b2430"), "renk2": a, "sort_renk": Color("eceff1") if a.get_luminance() < 0.5 else Color("1b2430"), "corap_renk": Color("eceff1") if a.get_luminance() < 0.5 else Color("1b2430"), "yazi": a, "desen": 2 if absf(a.get_luminance() - 0.8) > 0.1 else 0}
	return {"renk1": a, "renk2": b, "sort_renk": Color(String(t["sort"])), "corap_renk": a, "yazi": Color.WHITE if a.get_luminance() < 0.45 else Color("16181c"), "desen": int(t["desen"])}
