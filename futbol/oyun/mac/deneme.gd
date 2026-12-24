extends Node
## Ekransız maç denemesi: godot --headless res://mac/deneme.tscn
var m: Mac; var bx: Array[int] = [0,0,0,0,0]; var sy: Dictionary = {}; var hata: int = 0; var don: float = 0.0; var ad: String = ""
func _ready() -> void: _git.call_deferred()
func _git() -> void:
	for i: int in 3:
		m = Mac.new(); add_child(m); m.insan = 0 if i > 0 else -1; m.zor = 0.8; m.kur(i, i + 3); m.olay.connect(func(a: String, v: Dictionary) -> void: var k: String = a + (":" + String(v["tur"]) if a == "duran" else ""); sy[k] = int(sy.get(k, 0)) + 1)
		m.set_physics_process(false); m.set_process(false); m.basla(); var son_d: String = ""; var dt: float = 0.0
		for f: int in 60 * 420:
			m._physics_process(1.0 / 60.0)
			if m.insan == 0 and i == 1: _oyuncu(f)
			if m.durum == "ara": m.ikinci_yari()
			if m.durum == "bitti": break
			var im: String = m.durum + str(m.top.position.snapped(Vector3.ONE * 0.05)); bx[clampi(int((m.top.position.x * m.yonu[0] + 52.5) / 21.0), 0, 4)] += 1; dt = dt + 1.0 / 60.0 if im == son_d else 0.0; son_d = im
			if dt > 10.0: print("DONDU ", m.durum, " ", m.duran, " ", m.sahip, " ", m.top.position); hata += 1; dt = 0.0
			if is_nan(m.top.position.x): print("NAN"); hata += 1; break
		print("skor ", m.skor, " topla ", snappedf(m.top_sahip_t[0] / maxf(0.1, m.top_sahip_t[0] + m.top_sahip_t[1]), 0.01), " ", m.ist[0], "\n   ", m.ist[1]); m.queue_free()
	print("bölge ", bx); print(sy, " hata ", hata); get_tree().quit()

## basit insan taklidi: kaleye koşar, sıkışınca pas atar, yaklaşınca şut çeker
func _oyuncu(f: int) -> void:
	var s: float = m.yonu[0]
	if m.durum == "duran":
		m.cubuk = Vector2(s, 0) * 0.5
		if f % 40 == 0: m.tus(["pas", "orta", "sut"][m.rng.randi() % 3], 0.6)
		return
	if m.topum():
		var p: Futbolcu = m.sahip; var g: Vector3 = m.kale(0) - p.position; m.cubuk = Vector2(g.x, g.z).normalized(); m.kos = m._baski_uzak(p.position, 0) > 3.0; m.baski = false
		if g.length() < 21.0 and f % 12 == 0: m.cubuk = Vector2(s * 0.5, 0.8 * signf(m.rng.randf() - 0.5)); m.tus("sut", m.rng.randf_range(0.35, 0.8))
		elif m._baski_uzak(p.position, 0) < 2.4 and f % 15 == 0: m.tus(["pas", "pas", "ara", "orta"][m.rng.randi() % 4], 0.5)
	else:
		m.baski = true; m.cubuk = Vector2.ZERO
		if f % 400 == 0: m.tus("kay", 0.0)
		if f % 170 == 0: m.tus("degis", 0.0)
