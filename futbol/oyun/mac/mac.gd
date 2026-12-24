class_name Mac extends Node3D
## Maç motoru: takım zekâsı, top kapma, vuruşlar, kaleci, kurallar (yazan: Claude)
signal olay(ad: String, v: Dictionary)
const L: float = 52.5
const W: float = 34.0
const DIZ: Array[Vector2] = [Vector2(-0.98,0),Vector2(-0.60,0.66),Vector2(-0.70,0.22),Vector2(-0.70,-0.22),Vector2(-0.60,-0.66),Vector2(-0.40,0.0),Vector2(-0.14,0.36),Vector2(-0.10,-0.36),Vector2(0.24,0.74),Vector2(0.34,0.0),Vector2(0.24,-0.74)]
var top: Top
var t: Array = [[], []]            ## takımlar
var hep: Array[Futbolcu] = []
var yonu: Array[float] = [1.0, -1.0]
var skor: Array[int] = [0, 0]
var durum: String = "bekle"
var yari: int = 1
var saniye: float = 0.0            ## maç saati (saniye)
var yari_sn: float = 180.0         ## bir yarının gerçek süresi
var uzatma: float = 0.0
var sahip: Futbolcu = null
var elde: bool = false
var son: Futbolcu = null
var aktif: Futbolcu = null
var insan: int = 0                 ## insanın takımı, -1: ikisi de yapay zekâ
var zor: float = 0.85
var cubuk: Vector2 = Vector2.ZERO
var kos: bool = false
var baski: bool = false
var duran: Dictionary = {}
var ist: Array = []
var bekleyen: Dictionary = {}
var alici: Futbolcu = null
var ofsaytta: Array = []
var pas_an: float = 0.0
var kovalayan: Array = [null, null]
var kov_nokta: Array = [Vector3.ZERO, Vector3.ZERO]
var kov_t: float = 0.0
var sut_no: int = 0
var kl_karar: Array[int] = [-1, -1]
var kurtar: Dictionary = {}
var elde_t: float = 0.0
var gol_t: float = 0.0
var golcu: Futbolcu = null
var avantaj: Dictionary = {}
var rng := RandomNumberGenerator.new()
var gecen: float = 0.0
var top_sahip_t: Array[float] = [0.0, 0.0]
var baslatan: int = 0
var son_pasci: Futbolcu = null
var muaf: float = 0.0

func kur(ev: int, dep: int, goruntu: bool = true) -> void:
	rng.randomize(); top = Top.new(); add_child(top)
	for k: int in 2:
		ist.append({"sut": 0, "isabet": 0, "pas": 0, "pasok": 0, "faul": 0, "korner": 0, "kurtaris": 0, "ofsayt": 0, "sari": 0, "kirmizi": 0})
		var i: int = [ev, dep][k]; var kd: Array = Takimlar.kadro(i)
		for j: int in 11:
			var o: Dictionary = kd[j]; var p := Futbolcu.new(); p.takim = k; p.sira = j; p.mevki = o["mevki"]; p.veri = o; p.n = o["n"]; p.kaleci = j == 0
			add_child(p); p.kur(int(o["model"]), Takimlar.forma(i, k == 1, j == 0), int(o["no"]), float(o["boy"]))
			t[k].append(p); hep.append(p)
	baslatan = rng.randi() % 2; _santra(baslatan, true)

func isim(p: Futbolcu) -> String: return "%s %s" % [p.veri["ad"], p.veri["soyad"]]
func dakika() -> int: return mini(int(saniye / 60.0) + 1, 45 * yari) + (0)
func ek_dakika() -> int: return maxi(0, int((saniye - 2700.0 * yari) / 60.0) + 1) if saniye > 2700.0 * yari else 0
func _d(a: Vector3, b: Vector3) -> float: return Vector2(a.x - b.x, a.z - b.z).length()
func _yer(p: Vector3) -> Vector3: return Vector3(p.x, 0.0, p.z)
func kale(k: int) -> Vector3: return Vector3(L * yonu[k], 0.0, 0.0)   ## k takımının hücum ettiği kale
func rakip(k: int) -> Array: return t[1 - k]
func _oyn(k: int) -> Array: return (t[k] as Array).filter(func(p: Futbolcu) -> bool: return p.oyunda)

# ---------------------------------------------------------------- ana döngü
func _physics_process(dt: float) -> void:
	if durum in ["bekle", "bitti", "ara"]: return
	gecen += dt; pas_an += dt; muaf = maxf(0.0, muaf - dt)
	if durum in ["oyun", "duran"]:
		saniye += dt * 2700.0 / yari_sn
		if saniye >= 2700.0 * yari + uzatma * 60.0 and durum == "oyun" and not _tehlike(): _yari_bitti(); return
	if durum == "oyun":
		_kovala(dt); _vurus_isle(dt); _kaleciler(dt)
	for k: int in 2: _takim(k, dt)
	if insan >= 0: _insan(dt)
	for p: Futbolcu in hep:
		if p.oyunda: p.adim(dt)
	_ayrik(dt); _top_isle(dt)
	if durum == "oyun": _temaslar(dt); _sinir()
	elif durum == "duran": _duran_isle(dt)
	elif durum == "gol": _gol_isle(dt)
func _process(dt: float) -> void:
	for p: Futbolcu in hep:
		if p.oyunda: p.goster(dt)
func _tehlike() -> bool: return absf(top.position.x) > 34.0 and top.hiz.length() > 8.0 or not bekleyen.is_empty()

# ---------------------------------------------------------------- takım yerleşimi
func _hucum(k: int) -> bool:
	if sahip: return sahip.takim == k
	return son != null and son.takim == k
func _ofsayt_cizgi(k: int) -> float: ## k takımı hücum ederken x*yön cinsinden sınır
	var a: Array[float] = []
	for q: Futbolcu in rakip(k):
		if q.oyunda: a.append(q.position.x * yonu[k])
	a.sort(); var c: float = a[a.size() - 2] if a.size() > 1 else L
	return maxf(maxf(c, top.position.x * yonu[k]), 0.0)
func _takim(k: int, dt: float) -> void:
	var s: float = yonu[k]; var h: bool = _hucum(k); var tp: Vector3 = _yer(top.position); var bp: float = tp.x * s / L; var of: float = _ofsayt_cizgi(k)
	for p: Futbolcu in t[k]:
		if not p.oyunda or p.kaleci: continue
		if durum == "gol": continue
		if p.mesgul(): p.istek = Vector3.ZERO if p.durum != "vurus" else p.istek; continue
		var b: Vector2 = DIZ[p.sira]; var hd := Vector3.ZERO; var hz: float = p.azami(); p.bak = Vector3.ZERO
		hd.x = (b.x * 0.66 + bp * 0.52 + (0.15 if h else -0.05)) * L; hd.z = b.y * s * (31.0 if h else 23.0) + tp.z * (0.18 if h else 0.36)
		if p.sira <= 4: hd.x = clampf(hd.x, -46.0, 14.0 if p.sira in [2, 3] else 34.0)
		hd.x = clampf(hd.x, -47.0, 47.0)
		if h and p.sira >= 6:
			var kt: float = float(p.get_meta("kt", -rng.randf_range(0.5, 5.0))) + dt
			if kt > 2.8: kt = -rng.randf_range(0.8, 3.2)
			p.set_meta("kt", kt)
			if kt > 0.0 and sahip and sahip.takim == k and sahip != p: hd.x += 11.0; hd.z *= 0.72
			hd.x = minf(hd.x, of - 0.6)
		hd.x *= s; hd.z = clampf(hd.z, -32.5, 32.5)
		if not h and durum == "oyun": # yakın rakibi kapat
			var en: Futbolcu = null; var ed: float = 11.0
			for q: Futbolcu in rakip(k):
				if q.oyunda and not q.kaleci and q != sahip:
					var u: float = _d(q.position, hd)
					if u < ed: ed = u; en = q
			if en:
				var kc := Vector3(-L * s, 0, 0); var m: Vector3 = _yer(en.position) + (kc - _yer(en.position)).normalized() * 1.9
				hd = hd.lerp(m, 0.5 if p.sira <= 5 else 0.3)
			if _d(p.position, hd) < 3.5: p.bak = tp - p.yer()
		if durum == "duran": hd = _duran_yer(p, hd)
		var on: bool = durum == "oyun"
		if on and p == kovalayan[k] and sahip == null: hd = kov_nokta[k]; hz = p.azami()
		elif on and not h and p == kovalayan[k] and sahip: # topa baskı
			var kc2 := Vector3(-L * s, 0, 0); var ara: float = 0.5 if p.hamle_t <= 0.0 else 1.1
			hd = _yer(top.position) + (kc2 - tp).normalized() * ara + sahip.hiz * 0.22
			if k != insan: hz *= 0.86 + 0.14 * zor
			if _d(p.position, tp) < 3.0: p.bak = tp - p.yer()
		elif on and h and sahip and sahip != p and p != alici: # pas açısı aç
			for q: Futbolcu in rakip(k):
				if q.oyunda and _d(q.position, hd) < 2.6: hd += (hd - _yer(q.position)).normalized() * 2.2 if _d(q.position, hd) > 0.05 else Vector3(0, 0, 2)
		if p == sahip: continue
		if p == alici and on and sahip == null: hd = kov_nokta[k] if p == kovalayan[k] else top.tahmin(0.5); hd.y = 0.0; hz = p.azami()
		var f: Vector3 = hd - p.yer(); var m2: float = f.length()
		var ac: bool = p == kovalayan[k] or p == alici or m2 > 9.0 or (h and float(p.get_meta("kt", -1.0)) > 0.0)
		var v: float = minf(hz if ac else hz * 0.62, m2 * 2.4)
		if m2 < (0.45 if p != kovalayan[k] else 0.1): v = 0.0
		p.istek = f / maxf(m2, 0.01) * v
	if sahip and sahip.takim == k and durum == "oyun" and not (sahip == aktif and k == insan): _top_karari(sahip, dt)

func _kovala(dt: float) -> void:
	kov_t -= dt
	if kov_t > 0.0: return
	kov_t = 0.08
	for k: int in 2:
		var en: Futbolcu = null; var ez: float = 99.0; var yer := Vector3.ZERO
		for p: Futbolcu in t[k]:
			if not p.oyunda or p.mesgul() or (p.kilit > 0.0 and sahip == null): continue
			if p.kaleci and (sahip != null or absf(top.position.x + L * yonu[k]) > 15.0 or absf(top.position.z) > 18.0): continue
			var z: float = 99.0; var y := Vector3.ZERO
			if sahip: z = _d(p.position, top.position) / 6.0 + (0.5 if (p.position.x - top.position.x) * yonu[k] > 0.0 else 0.0); y = _yer(top.position)
			else:
				for i: int in 26:
					var a: float = i * 0.12; var q: Vector3 = top.tahmin(a)
					if q.y < 1.0 and _d(p.position, q) <= p.azami() * 0.93 * a + 0.55: z = a; y = q; break
				if z > 98.0: y = top.tahmin(3.2); z = 3.2 + _d(p.position, y) / 7.0
			if p == alici: z -= 0.25
			if z < ez: ez = z; en = p; yer = y
		kovalayan[k] = en; yer.y = 0.0; kov_nokta[k] = yer

# ---------------------------------------------------------------- yapay zekâ: top ayakta
func _baski_uzak(p: Vector3, k: int) -> float:
	var e: float = 99.0
	for q: Futbolcu in rakip(k):
		if q.oyunda: e = minf(e, _d(q.position, p))
	return e
func _hat_riski(a: Vector3, b: Vector3, k: int) -> float:
	var r: float = 0.0; var d: Vector3 = b - a; d.y = 0.0; var m: float = maxf(d.length(), 0.1); d /= m
	for q: Futbolcu in rakip(k):
		if not q.oyunda: continue
		var f: Vector3 = _yer(q.position) - _yer(a); var u: float = f.dot(d)
		if u < 0.6 or u > m + 1.0: continue
		var y: float = (f - d * u).length(); var ul: float = 0.7 + u * 0.30
		r = maxf(r, clampf(1.0 - (y - 0.4) / ul, 0.0, 1.0))
	return r
func _pas_puan(p: Futbolcu, q: Futbolcu, of: float) -> float:
	var s: float = yonu[p.takim]; var d: float = _d(p.position, q.position)
	if d < 4.0 or d > 38.0: return -9.0
	if q.position.x * s > of + 0.1: return -9.0
	var c: float = 1.0 - _hat_riski(p.position, q.position, p.takim) * 1.5
	c += clampf((q.position.x - p.position.x) * s / 20.0, -0.9, 1.1) * 1.15 + clampf(_baski_uzak(q.position, p.takim) / 7.0, 0.0, 1.0) * 0.55 - absf(d - 14.0) * 0.012
	if q.kaleci: c -= 0.9
	return c
func _top_karari(p: Futbolcu, dt: float) -> void:
	if p.mesgul() or not bekleyen.is_empty(): return
	var k: int = p.takim; var s: float = yonu[k]; var g: Vector3 = kale(k); var d: float = _d(p.position, g); var bas: float = _baski_uzak(p.position, k)
	if p.kaleci:
		p.istek = Vector3.ZERO
		if elde:
			elde_t += dt; p.bak = Vector3(s, 0, 0)
			if elde_t > 1.5: _kaleci_dagit(p)
		else: _uzaklastir(p)
		return
	p.karar_t -= dt
	if p.karar_t <= 0.0:
		p.karar_t = lerpf(0.42, 0.2, zor) * rng.randf_range(0.8, 1.3)
		var ac: float = absf(p.position.z) / maxf(4.0, absf(g.x - p.position.x)); var sp: float = clampf(1.45 - d / 25.0, 0.0, 1.2) * clampf(1.3 - ac, 0.15, 1.0) * (1.0 - 0.5 * _hat_riski(p.position, g, k))
		if d < 27.0 and rng.randf() < sp * (1.3 if bas < 2.5 else 0.75): _ai_sut(p, d); return
		var of: float = _ofsayt_cizgi(k); var en: Futbolcu = null; var ep: float = -5.0
		for q: Futbolcu in t[k]:
			if q == p or not q.oyunda or q.mesgul(): continue
			var u: float = _pas_puan(p, q, of) + (0.35 if float(q.get_meta("kt", -1.0)) > 0.0 else 0.0) + rng.randf_range(-0.22, 0.22) * (1.4 - zor)
			if u > ep: ep = u; en = q
		if absf(p.position.x) > 34.0 and p.position.x * s > 0.0 and absf(p.position.z) > 15.0 and rng.randf() < 0.5:
			var ic: Array = _oyn(k).filter(func(q: Futbolcu) -> bool: return q != p and q.position.x * s > 36.0 and absf(q.position.z) < 12.0)
			if ic.size() > 0: orta(p, ic[rng.randi() % ic.size()]); return
		var es: float = 0.5 if bas < 2.0 else (1.15 if bas < 4.0 else 1.75)
		if en and ep > es: pas(p, en, (float(en.get_meta("kt", -1.0)) > 0.0 or rng.randf() < 0.2) and en.position.x * s > p.position.x * s + 3.0); return
		if p.position.x * s < -33.0 and bas < 2.0: _uzaklastir(p); return
		# sürüş yönü: kaleye doğru, rakipten kaçarak
		var iy: Vector3 = (g - p.yer()).normalized(); var ey: float = -99.0; var ed := iy
		for i: int in 9:
			var a: Vector3 = iy.rotated(Vector3.UP, (i - 4) * 0.36); var pt: Vector3 = p.yer() + a * 6.0; var u2: float = a.dot(iy) * 1.35 - _hat_riski(p.position, pt, k) * 1.3
			if absf(pt.z) > 32.0 or absf(pt.x) > 51.0: u2 -= 1.6
			if u2 > ey: ey = u2; ed = a
		p.hedef = ed
	var hz: float = p.azami() * (0.90 if bas > 3.0 else 0.74); p.istek = p.hedef * hz
func _ai_sut(p: Futbolcu, d: float) -> void:
	var kl: Futbolcu = rakip(p.takim)[0]; var kz: float = -signf(kl.position.z - p.position.z * 0.12 + rng.randf_range(-0.5, 0.5)); sut(p, clampf(0.45 + d / 45.0 + rng.randf_range(-0.12, 0.15), 0.3, 1.0), kz * rng.randf_range(1.7, 3.2))
func _uzaklastir(p: Futbolcu) -> void:
	var s: float = yonu[p.takim]; _hazir(p, _havadan(p, p.yer() + Vector3(s * rng.randf_range(30, 42), 0, rng.randf_range(-16, 16)), 0.72), "orta", "uzak")
func _kaleci_dagit(p: Futbolcu) -> void:
	var en: Futbolcu = null; var e: float = 3.5
	for q: Futbolcu in t[p.takim]:
		if q.sira in [1, 2, 3, 4, 5] and q.oyunda:
			var b: float = _baski_uzak(q.position, p.takim) - _hat_riski(p.position, q.position, p.takim) * 7.0
			if b > e: e = b; en = q
	if en: pas(p, en, false)
	else: _uzaklastir(p)

# ---------------------------------------------------------------- vuruşlar
func _hazir(p: Futbolcu, v: Vector3, an: String, tur: String, fl: float = 0.0) -> void:
	if not bekleyen.is_empty() or p.mesgul(): return
	var g: float = {"sut": 0.22, "pas": 0.13, "orta": 0.20, "kafa": 0.10, "tac": 0.30}[an]
	p.yon = lerp_angle(p.yon, atan2(v.x, v.z), 0.85); p.bak = Vector3.ZERO; p.durum = "vurus" if an != "tac" else "tac"; p.sure = g + 0.26
	match an:
		"sut": p.oynat("sut", 0.99, 1.86, 1.35)
		"pas": p.oynat("pas", 0.92, 1.62, 1.5)
		"orta": p.oynat("orta", 0.62, 1.5, 1.3)
		"kafa": p.oynat("kafa", 0.16, 0.95, 1.4)
		"tac": p.oynat("tac", 0.1, 1.0, 1.3)
	bekleyen = {"p": p, "v": v, "t": g, "tur": tur, "an": an, "f": fl}
func _vurus_isle(dt: float) -> void:
	if bekleyen.is_empty(): return
	bekleyen["t"] = float(bekleyen["t"]) - dt; var p: Futbolcu = bekleyen["p"]
	if sahip != p: bekleyen = {}; return
	if float(bekleyen["t"]) > 0.0: return
	var v: Vector3 = bekleyen["v"]; var tur: String = bekleyen["tur"]; var an: String = bekleyen["an"]; top.falso = bekleyen["f"]; bekleyen = {}
	if an == "tac": top.position.y = 2.1
	elif an != "kafa" and top.position.y > 0.6 and not elde: top.position.y = 0.3
	if elde: top.position = p.position + p.ileri() * 0.6 + Vector3(0, 0.5, 0)
	top.hiz = v; sahip = null; elde = false; son = p; p.kilit = 0.5; pas_an = 0.0; sut_no += 1
	Ses.cal("sut" if an in ["sut", "orta"] else "pas", clampf(-15.0 + v.length() * 0.45, -14.0, 0.0), randf_range(0.93, 1.07))
	ofsaytta.clear()
	if tur in ["pas", "ara", "orta"]:
		ist[p.takim]["pas"] += 1; son_pasci = p
		if duran.is_empty() or String(duran.get("tur", "")) not in ["tac", "korner", "aut"]:
			var of: float = _ofsayt_cizgi(p.takim)
			for q: Futbolcu in t[p.takim]:
				if q.oyunda and q != p and q.position.x * yonu[p.takim] > of + 0.25: ofsaytta.append(q)
	elif tur == "sut": ist[p.takim]["sut"] += 1; alici = null; olay.emit("sut", {"p": p}); Ses.cal("heyecan", -9.0)
	duran = {}
	if tur == "uzak": alici = null
	if p.takim == insan and alici and alici.takim == insan: aktif = alici
func _hata(p: Futbolcu, nt: String, k: float) -> float:
	var b: float = 1.35 if _baski_uzak(p.position, p.takim) < 1.7 else 1.0; return rng.randfn(0.0, 1.0) * (105.0 - float(p.n[nt])) / 100.0 * k * b
func pas(p: Futbolcu, q: Futbolcu, ara: bool = false) -> void:
	var d: float = _d(p.position, q.position); var tm: float = d / 13.0; var hd: Vector3 = q.yer() + q.hiz * tm * 0.85
	if ara: hd += Vector3(yonu[p.takim] * (4.5 + d * 0.16), 0, 0); hd.x = clampf(hd.x, -49.0, 49.0)
	hd.z = clampf(hd.z, -33.0, 33.0); var f: Vector3 = hd - _yer(top.position); d = f.length()
	var v: float = clampf(sqrt(4.6 * d + (30.0 if not ara else 12.0)), 7.5, 25.0); var y: Vector3 = (f / maxf(d, 0.1)).rotated(Vector3.UP, _hata(p, "pas", 0.17)) * v * (1.0 + _hata(p, "pas", 0.12)); y.y = 0.35 if d < 18.0 else 1.1
	alici = q; _hazir(p, y, "pas", "ara" if ara else "pas")
func _havadan(p: Futbolcu, hd: Vector3, aci: float) -> Vector3:
	var f: Vector3 = hd - _yer(top.position); f.y = 0.0; var d: float = clampf(f.length(), 8.0, 58.0); var v: float = sqrt(9.81 * d / sin(2.0 * aci)) * (1.03 + d * 0.0032)
	return (f.normalized() * cos(aci) * v).rotated(Vector3.UP, _hata(p, "pas", 0.20)) * (1.0 + _hata(p, "pas", 0.06)) + Vector3(0, sin(aci) * v, 0)
func orta(p: Futbolcu, q: Futbolcu) -> void:
	var hd: Vector3 = q.yer() + q.hiz * 1.1; var s: float = yonu[p.takim]
	if hd.x * s > 47.0: hd.x = 46.0 * s
	alici = q; _hazir(p, _havadan(p, hd, 0.62), "orta", "orta", 0.18 * signf(p.position.z) * s)
func sut(p: Futbolcu, guc: float, hz: float) -> void:
	var g: Vector3 = kale(p.takim); var bz: Vector3 = _yer(top.position); var h := Vector3(g.x, 0, clampf(hz, -3.35, 3.35)); var d: float = _d(bz, h); var er: float = (0.35 + guc * 0.55) * (1.0 if absf(bz.x) > 20.0 else 1.4)
	h.z += _hata(p, "sut", 0.30) * d * er * 0.8; var yk: float = clampf(0.25 + guc * guc * 2.05, 0.2, 2.3) + absf(_hata(p, "sut", 1.0)) * guc * d * 0.13
	var v: float = 15.5 + guc * 14.5 + (float(p.n["sut"]) - 70.0) * 0.06; var y: Vector3 = (h - bz).normalized(); var tm: float = d / (v * 0.93); y *= v; y.y = (yk - 0.15) / tm + 4.905 * tm * 0.96
	_hazir(p, y, "sut", "sut", rng.randf_range(-0.14, 0.14))

# ---------------------------------------------------------------- insan kontrolü
func _yon3() -> Vector3: return Vector3(cubuk.x, 0.0, cubuk.y)
func _insan(_dt: float) -> void:
	if durum == "gol": return
	if durum == "duran": return
	if sahip and sahip.takim == insan and not sahip.kaleci: aktif = sahip
	elif sahip and sahip.takim == insan and sahip.kaleci: aktif = sahip
	elif sahip == null and alici and alici.takim == insan and alici.oyunda: aktif = alici
	elif aktif == null or not aktif.oyunda or aktif.kaleci: aktif = kovalayan[insan] if kovalayan[insan] and not (kovalayan[insan] as Futbolcu).kaleci else t[insan][6]
	elif sahip == null and kovalayan[insan] and not (kovalayan[insan] as Futbolcu).kaleci and _d(aktif.position, top.position) > _d((kovalayan[insan] as Futbolcu).position, top.position) + 5.0: aktif = kovalayan[insan]
	if aktif.mesgul(): return
	var c: Vector3 = _yon3(); var m: float = minf(c.length(), 1.0)
	if aktif.kaleci: 
		if sahip == aktif and bekleyen.is_empty():
			elde_t += _dt
			aktif.istek = Vector3.ZERO
			aktif.bak = _yon3() if c.length() > 0.25 else Vector3(yonu[insan], 0, 0)
			if elde_t > 5.0: _kaleci_dagit(aktif)
		return
	if m > 0.15:
		aktif.bak = Vector3.ZERO; aktif.istek = c / c.length() * aktif.azami() * ((1.0 if kos else 0.70) * (0.94 if sahip == aktif else 1.0)) * smoothstep(0.1, 0.75, m)
	elif sahip == aktif: aktif.istek = Vector3.ZERO
	elif sahip == null and (alici == aktif or aktif == kovalayan[insan]): pass
	elif baski: pass
	elif aktif != kovalayan[insan]: pass
	else: aktif.istek = Vector3.ZERO; aktif.bak = _yer(top.position) - aktif.yer()
	if baski and sahip and sahip.takim != insan: # baskı düğmesi: topa kendiliğinden yürür
		var f: Vector3 = _yer(top.position) + sahip.hiz * 0.2 - aktif.yer(); aktif.istek = f.normalized() * aktif.azami() * (1.0 if f.length() > 1.4 else 0.75)
func topum() -> bool: return insan >= 0 and sahip != null and sahip.takim == insan
func _secim(p: Futbolcu, uzun: bool) -> Futbolcu: ## çubuğun gösterdiği yöndeki en iyi arkadaş
	var y: Vector3 = _yon3(); y = y.normalized() if y.length() > 0.2 else p.ileri(); var en: Futbolcu = null; var e: float = -99.0
	for q: Futbolcu in t[p.takim]:
		if q == p or not q.oyunda or q.mesgul(): continue
		var f: Vector3 = q.yer() + q.hiz * 0.4 - p.yer(); var d: float = f.length()
		if d < 2.5 or d > (60.0 if uzun else 40.0): continue
		var u: float = y.dot(f / d) * 3.2 - absf(d - (28.0 if uzun else 12.0)) * 0.026 - _hat_riski(p.position, q.position, p.takim) * (0.2 if uzun else 0.7)
		if q.kaleci: u -= 1.0
		if u > e: e = u; en = q
	return en
func tus(ad: String, guc: float) -> void:
	if insan < 0: return
	if durum == "duran":
		if duran.is_empty() or int(duran["takim"]) != insan or not bool(duran.get("hazir", false)): return
		_duran_kullan(ad, guc); return
	if durum != "oyun": return
	if topum():
		var p: Futbolcu = sahip
		if p.mesgul(): return
		match ad:
			"pas": 
				var q: Futbolcu = _secim(p, false)
				if q: pas(p, q)
			"ara":
				var q2: Futbolcu = _secim(p, false)
				if q2: pas(p, q2, true)
			"orta":
				var q3: Futbolcu = _secim(p, true)
				if q3: orta(p, q3)
			"sut":
				if not p.kaleci: sut(p, clampf(guc, 0.15, 1.0), clampf(cubuk.y * 3.4, -3.3, 3.3) if absf(cubuk.y) > 0.25 else -signf(p.position.z) * 1.2)
				else: _uzaklastir(p)
	else:
		match ad:
			"kay":
				if aktif and not aktif.mesgul() and not aktif.kaleci: var y: Vector3 = _yer(top.position) + top.hiz * 0.15 - aktif.yer(); aktif.kaydir(y if y.length() < 5.0 else (aktif.ileri()))
			"degis": _degis()
func _degis() -> void:
	var en: Futbolcu = null; var e: float = 999.0
	for q: Futbolcu in t[insan]:
		if q == aktif or q.kaleci or not q.oyunda: continue
		var u: float = _d(q.position, top.position) + (4.0 if (q.position.x - top.position.x) * yonu[insan] > 1.0 else 0.0)
		if u < e: e = u; en = q
	if en: aktif = en

# ---------------------------------------------------------------- top, temas, faul
func _ayrik(_dt: float) -> void:
	for i: int in hep.size():
		var a: Futbolcu = hep[i]
		if not a.oyunda or a.durum in ["kay", "dus", "dalis"]: continue
		for j: int in range(i + 1, hep.size()):
			var b: Futbolcu = hep[j]
			if not b.oyunda or b.durum in ["kay", "dus", "dalis"]: continue
			var f: Vector3 = a.yer() - b.yer(); var d: float = f.length()
			if d < 0.62 and d > 0.001: f *= (0.62 - d) * 0.5 / d; a.position += f; b.position -= f
func _top_isle(dt: float) -> void:
	if sahip:
		var p: Futbolcu = sahip
		if elde:
			top.position = top.position.lerp(p.position + p.ileri() * 0.38 + Vector3(0, 1.12, 0), minf(1.0, dt * 14.0)); top.hiz = Vector3.ZERO; return
		var v: float = p.hiz.length(); var u: float = 0.52 + v * 0.045 + (0.10 + v * 0.05) * maxf(0.0, sin(p._faz * TAU * 2.0)); var yan: Vector3 = p.ileri().rotated(Vector3.UP, -PI * 0.5) * 0.10
		if not bekleyen.is_empty(): u = 0.50 + v * 0.05
		var hd: Vector3 = p.yer() + p.ileri() * u + yan; var ek: Vector3 = top.position; var y: float = maxf(Top.R, top.position.y - 6.0 * dt)
		var c: Vector3 = _yer(top.position).lerp(hd, minf(1.0, dt * 13.0)); top.position = Vector3(c.x, y, c.z); top.hiz = (top.position - ek) / dt; top.hiz.y = 0.0; top._don(dt); return
	top.adim(dt)
func _al(p: Futbolcu) -> void:
	if ofsaytta.has(p) and p.takim == (son.takim if son else -1): _ofsayt(p); return
	var on: Futbolcu = son; sahip = p; son = p; p.karar_t = rng.randf_range(0.12, 0.4); p.hedef = (kale(p.takim) - p.yer()).normalized(); ofsaytta.clear()
	if on and on != p and on.takim == p.takim and pas_an < 6.0: ist[p.takim]["pasok"] += 1
	alici = null; kurtar = {}
	if p.kaleci and _ceza_sahasi(p.position, p.takim) and not (on and on.takim == p.takim and on != p): elde = true; elde_t = 0.0; p.oynat("al", 1.25, 2.1, 1.5)
	if p.takim == insan: aktif = p
func _ceza_sahasi(y: Vector3, k: int) -> bool: return -y.x * yonu[k] > L - 16.5 and absf(y.z) < 20.16
func _temaslar(dt: float) -> void:
	if sahip:
		top_sahip_t[sahip.takim] += dt; var k: int = 1 - sahip.takim
		if not elde:
			for q: Futbolcu in t[k]:
				if not q.oyunda: continue
				var d: float = _d(q.position + q.ileri() * 0.35, top.position)
				if q.durum == "kay" and q.sure > 0.75:
					if d < 0.95:
						var once: bool = _d(q.position, top.position) < _d(q.position, sahip.position) + 0.15
						if once and rng.randf() < 0.80: _kap(q, true)
						else: _faul(q, sahip); 
						return
					elif _d(q.position + q.ileri() * 0.5, sahip.position) < 0.7: _faul(q, sahip); return
				elif not q.mesgul() and d < 0.95 and q.hamle_t <= 0.0:
					q.hamle_t = 0.55; var is_: bool = q == aktif and q.takim == insan
					if is_ and not baski and cubuk.length() < 0.2: continue
					var s: float = 0.30 + (float(q.n["savunma"]) - float(sahip.n["topsurme"])) * 0.006 + (0.10 if is_ and baski else 0.0) - (0.08 if sahip.hiz.length() > 6.0 else 0.0) + (0.28 if sahip.hiz.length() < 1.6 else 0.0)
					if not is_ and q.takim != insan: s *= 0.65 + 0.4 * zor
					var arka: float = sahip.ileri().dot((q.yer() - sahip.yer()).normalized())
					if arka < -0.3: s *= 0.55
					var r: float = rng.randf()
					if r < s: _kap(q, false); return
					elif r > (0.985 if arka > -0.3 else 0.955): _faul(q, sahip); return
		return
	# serbest top
	var en: Futbolcu = null; var e: float = 9.0
	for p: Futbolcu in hep:
		if not p.oyunda or p.kilit > 0.0 or p.durum in ["dus", "dalis"]: continue
		var d2: float = _d(p.position + p.ileri() * 0.25, top.position); var ul: float = 0.62
		if p.durum == "kay": ul = 0.95
		if p.kaleci and _ceza_sahasi(p.position, p.takim): ul = 0.85
		if d2 < ul and d2 < e and top.position.y < (2.3 if p.kaleci else 2.25): e = d2; en = p
	if en == null: return
	var v: float = top.hiz.length()
	if en.kaleci and _ceza_sahasi(en.position, en.takim):
		if kurtar.is_empty() or v < 9.0 or bool(kurtar.get("ok", true)): 
			if v < 17.0: _al(en)
			elif rng.randf() < 0.55 + float(en.n["refleks"]) * 0.003: _al(en); ist[en.takim]["kurtaris"] += 1
			else: _sektir(en)
		return
	if ofsaytta.has(en) and son and en.takim == son.takim: _ofsayt(en); return
	if en.durum == "kay": top.hiz = en.ileri() * 7.0 + Vector3(0, 1.0, 0); son = en; en.kilit = 0.4; return
	if top.position.y > 1.25: _kafa(en); return
	if v > 17.0 and not en.kaleci and son and en.takim != son.takim and rng.randf() < 0.8:
		top.hiz = Vector3(top.hiz.x * rng.randf_range(-0.25, 0.35), rng.randf_range(1.0, 5.0), top.hiz.z * 0.4 + rng.randf_range(-7.0, 7.0)); son = en; en.kilit = 0.4; ofsaytta.clear(); alici = null; Ses.cal("pas", -6.0, 0.8); return
	if v > 21.0 and rng.randf() < 0.75: # sert topu kontrol edemez, seker
		top.hiz = top.hiz.bounce((_yer(top.position) - en.yer()).normalized() if _d(top.position, en.position) > 0.05 else en.ileri()) * 0.35 + Vector3(0, 1.5, 0); son = en; en.kilit = 0.35; return
	if en == alici or v < 13.0 or rng.randf() < 0.5 + float(en.n["topsurme"]) * 0.004: _al(en)
	else: top.hiz *= 0.3; son = en; en.kilit = 0.25
func _kafa(p: Futbolcu) -> void:
	if p.mesgul(): return
	var s: float = yonu[p.takim]; var g: Vector3 = kale(p.takim); var d: float = _d(p.position, g); p.oynat("kafa", 0.16, 0.95, 1.5); p.durum = "vurus"; p.sure = 0.45; p.kilit = 0.6; var once: int = son.takim if son else -1; son = p; Ses.cal("pas", -8.0, 0.8)
	if d < 14.0 and once == p.takim: # kafa şutu
		var h := Vector3(g.x, 0, rng.randf_range(-3.6, 3.6) + _hata(p, "sut", 1.6)); var f: Vector3 = (h - p.yer()).normalized() * rng.randf_range(12.0, 16.5); f.y = rng.randf_range(-2.2, 1.6); top.hiz = f; ist[p.takim]["sut"] += 1; sut_no += 1; ofsaytta.clear(); olay.emit("sut", {"p": p}); Ses.cal("heyecan", -9.0)
	elif p.position.x * s < -20.0: top.hiz = Vector3(s * rng.randf_range(9, 13), rng.randf_range(3, 6), rng.randf_range(-6, 6))
	else:
		var en: Futbolcu = null; var e: float = -9.0
		for q: Futbolcu in t[p.takim]:
			if q != p and q.oyunda and not q.kaleci and _d(q.position, p.position) < 16.0:
				var u: float = _baski_uzak(q.position, p.takim) + q.position.x * s * 0.08
				if u > e: e = u; en = q
		if en: alici = en; top.hiz = (en.yer() - p.yer()).normalized() * 8.5 + Vector3(0, 2.0, 0)
		else: top.hiz = p.ileri() * 7.0 + Vector3(0, 2.5, 0)
func _kap(q: Futbolcu, kay: bool) -> void:
	var p: Futbolcu = sahip; bekleyen = {}; sahip = null; p.kilit = 0.7; p.hamle_t = 0.8; Ses.cal("pas", -10.0, 0.9)
	if kay or rng.randf() < 0.42: top.hiz = q.ileri().rotated(Vector3.UP, rng.randf_range(-1.2, 1.2)) * rng.randf_range(5.0, 11.0); son = q; q.kilit = 0.15 if not kay else 0.9; ofsaytta.clear(); alici = null
	else: ofsaytta.clear(); son = q; _al(q)
func _faul(q: Futbolcu, p: Futbolcu) -> void:
	ist[q.takim]["faul"] += 1; p.dus(); var y: Vector3 = p.yer(); bekleyen = {}; sahip = null; elde = false; top.hiz *= 0.3
	var kr: String = ""; var sert: float = 0.55 if q.durum == "kay" else 0.14
	if q.durum == "kay" and p.ileri().dot((q.yer() - p.yer()).normalized()) < -0.4: sert += 0.25
	if rng.randf() < sert * 0.12: kr = "kirmizi"
	elif rng.randf() < sert:
		q.kart += 1; kr = "sari"; ist[q.takim]["sari"] += 1
		if q.kart >= 2: kr = "kirmizi"
	if kr == "kirmizi" and not q.kaleci: ist[q.takim]["kirmizi"] += 1
	elif kr == "kirmizi": kr = "sari"
	var pen: bool = _ceza_sahasi(y, q.takim); olay.emit("faul", {"p": q, "kart": kr, "penalti": pen}); Ses.cal("duduk"); Ses.cal("oov", -8.0)
	if pen: y = Vector3((L - 11.0) * yonu[p.takim], 0, 0)
	_duran_kur("penalti" if pen else "serbest", p.takim, y)
	if kr == "kirmizi": q.set_meta("at", true)
func _ofsayt(p: Futbolcu) -> void:
	ist[p.takim]["ofsayt"] += 1; olay.emit("ofsayt", {"p": p}); Ses.cal("duduk"); _duran_kur("serbest", 1 - p.takim, p.yer())

# ---------------------------------------------------------------- kaleci
func _kaleciler(_dt: float) -> void:
	for k: int in 2:
		var p: Futbolcu = t[k][0]; var s: float = yonu[k]; var gx: float = -L * s
		if p == sahip or p.mesgul(): continue
		if p == kovalayan[k] and sahip == null and _d(top.position, p.position) < 16.0 and top.hiz.length() < 16.0 and kov_nokta[k].distance_to(p.yer()) < kov_nokta[1 - k].distance_to((kovalayan[1 - k] as Futbolcu).yer() if kovalayan[1 - k] else Vector3(99, 0, 0)) + 1.0:
			var f0: Vector3 = kov_nokta[k] - p.yer(); p.istek = f0.normalized() * minf(p.azami(), f0.length() * 4.0); p.bak = Vector3.ZERO; continue
		var b: Vector3 = _yer(top.position); var g := Vector3(gx, 0, 0); var f: Vector3 = b - g; var d: float = f.length(); var ac: float = clampf(d * 0.13, 0.7, 6.5)
		if sahip and sahip.takim != k and d < 17.0 and _baski_uzak(sahip.position, sahip.takim) > 3.0: ac = d * 0.48
		var hd: Vector3 = g + f / maxf(d, 0.1) * ac; hd.z = clampf(hd.z, -3.4, 3.4)
		if durum == "duran" and String(duran.get("tur", "")) == "penalti": hd = g + Vector3(s * 0.2, 0, 0)
		var y: Vector3 = hd - p.yer(); p.istek = y.normalized() * minf(p.azami() * 0.8, y.length() * 3.5) if y.length() > 0.12 else Vector3.ZERO; p.bak = b - p.yer(); p.poz("cok", 0.42 if d < 30.0 and sahip and sahip.takim != k else 0.0)
		if sahip == null and top.hiz.x * -s > 7.0 and kl_karar[k] != sut_no: # kaleye gelen top
			var tm: float = (p.position.x - top.position.x) / top.hiz.x
			if tm > 0.04 and tm < 0.95:
				var yy: Vector3 = top.tahmin(tm); var kt: float = (gx - top.position.x) / top.hiz.x; var kp: Vector3 = top.tahmin(kt)
				if absf(kp.z) < 4.6 and kp.y < 2.9:
					kl_karar[k] = sut_no; var yn: float = yy.z - p.position.z; var cev: bool = absf(kp.z) < 3.7 and kp.y < 2.5
					if cev and son: ist[son.takim]["isabet"] += 1
					var gr: float = 0.10 + maxf(0.0, absf(yn) - 0.75) / (4.4 + float(p.n["refleks"]) * 0.022); var v: float = top.hiz.length()
					var sns: float = clampf(0.66 + (float(p.n["refleks"]) - 60.0) * 0.008 - maxf(0.0, v - 19.0) * 0.016 - maxf(0.0, absf(yn) - 1.8) * 0.15 + (0.14 if tm > gr * 1.5 else 0.0), 0.05, 0.96)
					var ok: bool = tm > gr and absf(yn) < 3.3 and rng.randf() < sns; kurtar = {"p": p, "ok": ok, "t": tm, "no": sut_no}
					if absf(yn) > 0.75 or yy.y > 1.9: p.dal(Vector3(0, 0, signf(yn) if absf(yn) > 0.05 else 1.0) * clampf(absf(yn) / 1.9, 0.35, 1.0), yy.y, tm)
					else: p.oynat("tac" if yy.y > 1.4 else "al", 0.2, 0.9, 1.6)
	if not kurtar.is_empty() and sahip == null:
		kurtar["t"] = float(kurtar["t"]) - _dt; var q: Futbolcu = kurtar["p"]
		if float(kurtar["t"]) <= 0.015:
			if bool(kurtar["ok"]) and int(kurtar["no"]) == sut_no:
				ist[q.takim]["kurtaris"] += 1; olay.emit("kurtaris", {"p": q}); Ses.cal("oov", -3.0); Ses.cal("pas", -4.0, 0.75)
				if q.durum != "dalis" and top.hiz.length() < 24.0: _al(q)
				elif top.hiz.length() < 17.0 and rng.randf() < 0.6:
					top.hiz = Vector3.ZERO; sahip = q; son = q; elde = true; elde_t = -1.2
				else: _sektir(q)
			kurtar = {}
func _sektir(q: Futbolcu) -> void:
	var s: float = yonu[q.takim]; var z: float = signf(top.position.z) if absf(top.position.z) > 0.6 else signf(rng.randf() - 0.5)
	top.hiz = Vector3(s * rng.randf_range(-7.0, 5.0), rng.randf_range(1.5, 5.0), z * rng.randf_range(7.0, 14.0)); son = q; q.kilit = 0.7; ofsaytta.clear(); alici = null; Ses.cal("pas", -4.0, 0.7)

# ---------------------------------------------------------------- sınırlar ve duran toplar
func _sinir() -> void:
	if muaf > 0.0: return ## taç/korner kullanılırken top çizginin dışından başlar
	var p: Vector3 = top.position
	if absf(p.x) > L + Top.R:
		var k: int = 0 if signf(p.x) == yonu[0] else 1 ## bu kaleye hücum eden takım
		if absf(p.z) < Top.KG and p.y < Top.KY and not sahip: _gol(k); return
		if sahip and elde: return
		var z: float = signf(p.z) if p.z != 0.0 else 1.0; sahip = null
		if son and son.takim == k:
			Ses.cal("oov", -7.0) if absf(p.z) < 9.0 and pas_an < 2.5 else null
			_duran_kur("aut", 1 - k, Vector3(signf(p.x) * (L - 5.5), 0, z * 5.0))
		else: ist[k]["korner"] += 1; _duran_kur("korner", k, Vector3(signf(p.x) * (L - 0.25), 0, z * (W - 0.25)))
	elif absf(p.z) > W + Top.R: _duran_kur("tac", 1 - (son.takim if son else 0), Vector3(clampf(p.x, -L + 1.0, L - 1.0), 0, signf(p.z) * W))
func _santra(k: int, ilk: bool) -> void:
	for p: Futbolcu in hep:
		if p.oyunda: p.durum = ""; p.poz("", 0.0)
		if ilk: p.position = _santra_yer(p, k); p.yon = atan2(yonu[p.takim], 0.0); p.hiz = Vector3.ZERO; p.istek = Vector3.ZERO
	top.agda = false; top.position = Vector3(0, Top.R, 0); top.hiz = Vector3.ZERO; top.falso = 0.0; _duran_kur("santra", k, Vector3.ZERO)
func _santra_yer(p: Futbolcu, k: int) -> Vector3:
	var s: float = yonu[p.takim]; var b: Vector2 = DIZ[p.sira]
	if p.kaleci: return Vector3(-L * s + s * 2.0, 0, 0)
	var x: float = minf((b.x * 0.62 - 0.17) * L, -1.2)
	if p.takim == k and p.sira == 9: return Vector3(-0.55 * s, 0, 0.1)
	if p.takim == k and p.sira == 7: return Vector3(-3.0 * s, 0, -7.5 * s)
	var y := Vector3(x * s, 0, b.y * 30.0 * s)
	if p.takim != k and y.length() < 9.6:
		y = y.normalized() * 9.9 if y.length() > 0.1 else Vector3(-9.9 * s, 0, 0)
		if y.x * s > -1.0: y.x = -1.2 * s
	return y
func _duran_kur(tur: String, k: int, y: Vector3) -> void:
	durum = "duran"; sahip = null; elde = false; bekleyen = {}; alici = null; ofsaytta.clear(); kurtar = {}
	var p: Futbolcu = null
	if tur == "santra": p = t[k][9] if (t[k][9] as Futbolcu).oyunda else _oyn(k).back()
	elif tur == "aut": p = t[k][0]
	else:
		var e: float = 999.0
		for q: Futbolcu in t[k]:
			if not q.oyunda or q.kaleci: continue
			var u: float = _d(q.position, y) + (18.0 if q.durum == "dus" else 0.0)
			if tur in ["korner"] and q.sira not in [6, 7, 8, 10]: u += 40.0
			if tur == "tac" and q.sira in [2, 3, 9]: u += 12.0
			if tur == "penalti": u = 100.0 - float(q.n["sut"])
			if u < e: e = u; p = q
	duran = {"tur": tur, "takim": k, "yer": y, "p": p, "t": 0.0, "hazir": false, "bek": 0.0, "kondu": tur == "santra"}
	if k == insan: aktif = p
	olay.emit("duran", {"tur": tur, "takim": k})
func _duran_yer(p: Futbolcu, hd: Vector3) -> Vector3:
	if duran.is_empty(): return hd
	var tur: String = duran["tur"]; var k: int = duran["takim"]; var y: Vector3 = duran["yer"]; var s: float = yonu[k]
	if p == duran["p"]: return _kullanma_yeri(p)
	match tur:
		"santra": return _santra_yer(p, k)
		"korner":
			var gx: float = L * s
			if p.takim == k:
				if p.sira in [2, 3, 5, 9, 8, 10]: return Vector3(gx - s * [6.5, 9.0, 13.0, 7.5, 10.5, 5.5][[2, 3, 5, 9, 8, 10].find(p.sira)], 0, [3.0, -3.5, 0.5, -0.5, 6.0, -5.5][[2, 3, 5, 9, 8, 10].find(p.sira)])
				return Vector3(gx - s * (24.0 + p.sira * 2.0), 0, (p.sira - 4) * 5.0)
			if p.sira in [9]: return Vector3(gx - s * 34.0, 0, 0)
			return Vector3(gx - s * (3.5 + (p.sira % 5) * 2.0), 0, (p.sira - 5.0) * 1.7)
		"penalti":
			if p.kaleci: return hd
			return Vector3((L - 18.5 - (p.sira % 3) * 1.6) * s, 0, (p.sira - 5.0) * 2.6 + (1.0 if p.takim == k else 0.0))
	if p.takim != k:
		var u: float = 9.6 if tur == "serbest" else (4.0 if tur == "tac" else 0.0)
		if tur == "aut": hd.x = clampf(hd.x * -s, -30.0, 30.0) * -s
		if u > 0.0 and _d(hd, y) < u: hd = y + ((hd - y).normalized() if _d(hd, y) > 0.1 else Vector3(s, 0, 0)) * u
	elif tur == "tac" and p.sira in [1, 4, 5, 6, 7, 8, 9, 10] and _d(p.position, y) < 24.0: hd = hd.lerp(y + Vector3((p.sira % 3 - 1) * 7.0, 0, -signf(y.z) * (6.0 + p.sira)), 0.6)
	return hd
func _kullanma_yeri(p: Futbolcu) -> Vector3:
	var tur: String = duran["tur"]; var y: Vector3 = duran["yer"]; var s: float = yonu[p.takim]
	match tur:
		"tac": return y + Vector3(0, 0, signf(y.z) * 0.35)
		"korner": return y + Vector3(signf(y.x) * 0.5, 0, signf(y.z) * 0.6)
		"santra": return y + Vector3(-0.55 * s, 0, 0.1)
		"penalti": return y + Vector3(-1.6 * s, 0, 0.35)
	return y + Vector3(-0.75 * s, 0, 0.0)
func _duran_isle(dt: float) -> void:
	if duran.is_empty(): durum = "oyun"; return
	_kaleciler(0.0); duran["t"] = float(duran["t"]) + dt; var p: Futbolcu = duran["p"]; var tt: float = duran["t"]; var tur: String = duran["tur"]
	if p.kaleci and not p.mesgul(): var f: Vector3 = _kullanma_yeri(p) - p.yer(); p.istek = f.normalized() * minf(p.azami(), f.length() * 3.0); p.bak = Vector3.ZERO
	if not bool(duran["kondu"]):
		if tt > (1.1 if tur in ["tac", "aut", "korner"] else 1.8):
			duran["kondu"] = true; top.hiz = Vector3.ZERO; top.falso = 0.0; top.agda = false; top.position = (duran["yer"] as Vector3) + Vector3(0, Top.R, 0)
			for q: Futbolcu in hep:
				if q.has_meta("at") and q.oyunda: q.oyunda = false; q.visible = false; olay.emit("atildi", {"p": q})
			if _d(p.position, duran["yer"]) > 14.0 and not p.mesgul(): p.position = _kullanma_yeri(p) + ((p.yer() - _kullanma_yeri(p)).normalized() * 7.0) ## uzaktaki oyuncu bekletmez
		return
	top.position = (duran["yer"] as Vector3) + Vector3(0, Top.R, 0); top.hiz = Vector3.ZERO
	var haz: bool = _d(p.position, _kullanma_yeri(p)) < 0.35 or tt > 5.0
	if haz and not p.mesgul():
		p.hiz *= 0.5; p.istek = Vector3.ZERO; var y: Vector3 = (kale(p.takim) - p.yer()) if tur != "tac" else Vector3(0.3 * yonu[p.takim], 0, -signf(p.position.z))
		if p.takim == insan and cubuk.length() > 0.25: y = _yon3()
		elif tur == "korner": y = kale(p.takim) + Vector3(-9.0 * yonu[p.takim], 0, 0) - p.yer()
		p.bak = y.normalized()
		if tur == "tac": top.position = p.position + p.ileri() * 0.2 + Vector3(0, 1.75, 0)
		duran["hazir"] = true; duran["bek"] = float(duran["bek"]) + dt; var b: float = duran["bek"]
		if (p.takim != insan and b > (0.7 if tur != "penalti" else 1.4)) or b > 4.0: _duran_kullan("", 0.62)
func _duran_kullan(ad: String, guc: float) -> void:
	var p: Futbolcu = duran["p"]; var tur: String = duran["tur"]; var k: int = p.takim; var in_: bool = k == insan and ad != ""; var d: float = _d(p.position, kale(k))
	if p.mesgul(): return
	p.position = _kullanma_yeri(p) if tur != "penalti" else p.position; durum = "oyun"; sahip = p; son = p; elde = false; top.agda = false; muaf = 1.0 if tur in ["tac", "korner"] else 0.0
	if tur == "penalti": p.position = (duran["yer"] as Vector3) - Vector3(0.6 * yonu[k], 0, 0); sut(p, guc if in_ else rng.randf_range(0.45, 0.8), clampf(cubuk.y * 3.4, -3.3, 3.3) if in_ else rng.randf_range(-3.0, 3.0)); return
	if tur == "tac":
		var q: Futbolcu = _secim(p, false) if in_ else null
		if q == null or _d(q.position, p.position) > 24.0:
			var e: float = -9.0
			for r: Futbolcu in t[k]:
				if r != p and r.oyunda and not r.kaleci and _d(r.position, p.position) < 22.0:
					var u: float = _baski_uzak(r.position, k) - _d(r.position, p.position) * 0.12
					if u > e: e = u; q = r
		if q == null: q = t[k][6]
		alici = q; var f: Vector3 = q.yer() + q.hiz * 0.5 - p.yer(); var u2: float = clampf(f.length(), 4.0, 22.0); _hazir(p, f.normalized() * (4.2 + u2 * 0.52) + Vector3(0, 2.6, 0), "tac", "pas"); return
	if tur in ["korner"] or (tur == "serbest" and not in_ and d < 38.0 and absf(p.position.z) > 14.0):
		if not in_ or ad == "orta" or ad == "sut":
			var ic: Array = _oyn(k).filter(func(x: Futbolcu) -> bool: return x != p and x.position.x * yonu[k] > 35.0 and absf(x.position.z) < 13.0)
			if ic.size() > 0: orta(p, ic[rng.randi() % ic.size()]); return
	if (in_ and ad == "sut") or (not in_ and tur == "serbest" and d < 27.0): sut(p, guc if in_ else 0.62, clampf(cubuk.y * 3.4, -3.3, 3.3) if in_ else rng.randf_range(-3.0, 3.0)); return
	if in_ and ad == "orta":
		var qo: Futbolcu = _secim(p, true)
		if qo: orta(p, qo); return
	if tur == "aut" and not in_ and rng.randf() < 0.5: _uzaklastir(p); return
	var qq: Futbolcu = _secim(p, false) if in_ else null
	if tur == "santra" and not in_: qq = t[k][7] if (t[k][7] as Futbolcu).oyunda else null
	if qq == null:
		var e2: float = -9.0
		for r2: Futbolcu in t[k]:
			if r2 != p and r2.oyunda:
				var u3: float = _pas_puan(p, r2, 99.0)
				if u3 > e2: e2 = u3; qq = r2
	if qq == null: _uzaklastir(p)
	else: pas(p, qq, in_ and ad == "ara")

# ---------------------------------------------------------------- gol, devre, son
func _gol(k: int) -> void:
	skor[k] += 1; durum = "gol"; gol_t = 0.0; top.agda = true; golcu = son; var kk: bool = son != null and son.takim != k; sahip = null; bekleyen = {}; kurtar = {}
	var as_: Futbolcu = son_pasci if son_pasci and son_pasci != son and son_pasci.takim == k and not kk else null
	if kl_karar[1 - k] != sut_no and not kk: ist[k]["isabet"] += 1
	olay.emit("gol", {"takim": k, "p": son, "kk": kk, "asist": as_}); Ses.cal("ag", -2.0); Ses.cal("gol", 2.0 if k == 0 else -4.0); Ses.cal("duduk", -4.0); Ses.cal("alkis", -4.0)
	if kk: golcu = _oyn(k).back()
	if golcu and golcu.oyunda: golcu.durum = ""; golcu.set_meta("kose", Vector3(signf(top.position.x) * 46.0, 0, signf(golcu.position.z if absf(golcu.position.z) > 1.0 else 1.0) * 30.0))
func _gol_isle(dt: float) -> void:
	gol_t += dt
	for p: Futbolcu in hep:
		if not p.oyunda or p.mesgul(): continue
		p.bak = Vector3.ZERO
		if golcu and p.takim == golcu.takim and not p.kaleci:
			var hd: Vector3 = golcu.get_meta("kose", Vector3.ZERO)
			if p != golcu: hd = golcu.yer() + Vector3(sin(p.sira * 1.1), 0, cos(p.sira * 1.1)) * 2.0
			var f: Vector3 = hd - p.yer(); var bit: bool = f.length() < 1.2 or (p == golcu and gol_t > 3.2)
			if bit or gol_t > 4.3:
				p.istek = Vector3.ZERO
				if not p.has_meta("sv"): p.set_meta("sv", true); p.bak = Vector3(0, 0, 1); p.oynat(["sevinc3", "sevinc1", "sevinc2"][p.sira % 3])
				p.bak = Vector3(0, 0, 1) if p == golcu else golcu.yer() - p.yer()
			else: p.istek = f.normalized() * p.azami() * (0.85 if p == golcu else 0.8)
		else:
			p.istek = Vector3.ZERO
			if not p.has_meta("sv") and p.sira % 4 == 1: p.set_meta("sv", true); p.oynat("itiraz")
	if gol_t > 7.2:
		var k: int = 1 - golcu.takim if golcu else 0
		for p: Futbolcu in hep: p.remove_meta("sv") if p.has_meta("sv") else null; p.tek_kes()
		olay.emit("gol_bitti", {}); son = null; son_pasci = null; _santra(k, true)
func _yari_bitti() -> void:
	Ses.cal("duduk_son", 0.0); sahip = null; bekleyen = {}; elde = false; durum = "ara" if yari == 1 else "bitti"
	for p: Futbolcu in hep: p.istek = Vector3.ZERO; p.hiz = Vector3.ZERO
	olay.emit("devre" if yari == 1 else "bitti", {})
func ikinci_yari() -> void:
	yari = 2; saniye = 2700.0; uzatma = float(rng.randi_range(2, 4)); yonu = [-yonu[0], -yonu[1]]
	for p: Futbolcu in hep: p.yorgun *= 0.6
	_santra(1 - baslatan, true)
func basla() -> void: uzatma = float(rng.randi_range(1, 3)); durum = "duran"
