class_name Hud extends Control
## Maç ekranı: çok parmaklı kontroller, skor, radar (yazan: Claude)
signal duraklat
var m: Mac
var a_ev: Dictionary; var a_dep: Dictionary
var _kol: int = -1; var _k0 := Vector2.ZERO; var _k1 := Vector2.ZERO
var _bas: Dictionary = {}          ## parmak -> düğme adı
var _sut_t: float = -1.0
var _yazi: String = ""; var _alt: String = ""; var _yt: float = 0.0
var _kart: Color = Color.TRANSPARENT
var f: Font
func _ready() -> void:
	set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT); mouse_filter = Control.MOUSE_FILTER_IGNORE; f = Tema.kalin()
func dugmeler() -> Array:
	var W: float = size.x; var H: float = size.y; var g: float = _kenar(); var top: bool = m.topum() or (m.durum == "duran" and not m.duran.is_empty() and int(m.duran["takim"]) == m.insan)
	if top: return [["pas", "PAS", Vector2(W - 205 - g, H - 100), 54.0], ["sut", "ŞUT", Vector2(W - 92 - g, H - 190), 58.0], ["ara", "ARA", Vector2(W - 215 - g, H - 232), 46.0], ["orta", "ORTA", Vector2(W - 325 - g, H - 150), 46.0], ["kos", "DEPAR", Vector2(W - 84 - g, H - 70), 44.0]]
	return [["baski", "BASKI", Vector2(W - 205 - g, H - 100), 54.0], ["kay", "KAY", Vector2(W - 92 - g, H - 190), 58.0], ["degis", "DEĞİŞ", Vector2(W - 215 - g, H - 232), 46.0], ["kos", "DEPAR", Vector2(W - 84 - g, H - 70), 44.0]]
func _kenar() -> float: ## çentik payı
	var s: Rect2i = DisplayServer.get_display_safe_area(); var w: Vector2i = DisplayServer.window_get_size(); return clampf(float(maxi(s.position.x, w.x - s.end.x)) * size.x / maxf(1.0, w.x), 0.0, 90.0) if s.size.x > 0 else 0.0
func _input(e: InputEvent) -> void:
	if not visible or m == null or get_tree().paused: return
	if e is InputEventScreenTouch:
		var p: Vector2 = get_global_transform_with_canvas().affine_inverse() * (e as InputEventScreenTouch).position; var i: int = (e as InputEventScreenTouch).index
		if (e as InputEventScreenTouch).pressed:
			if Rect2(size.x - 74 - _kenar(), 10, 64, 60).has_point(p): duraklat.emit(); return
			for d: Array in dugmeler():
				if p.distance_to(d[2]) < float(d[3]) + 9.0: _bas[i] = d[0]; _dug(d[0], true); return
			if p.x < size.x * 0.5 and _kol < 0: _kol = i; _k0 = p; _k1 = p
		else:
			if i == _kol: _kol = -1; m.cubuk = Vector2.ZERO
			if _bas.has(i):
				var ad: String = _bas[i]; _bas.erase(i); _dug(ad, false)
	elif e is InputEventScreenDrag and (e as InputEventScreenDrag).index == _kol:
		_k1 = get_global_transform_with_canvas().affine_inverse() * (e as InputEventScreenDrag).position; var v: Vector2 = _k1 - _k0
		if v.length() > 78.0: _k0 = _k1 - v.normalized() * 78.0; v = _k1 - _k0
		m.cubuk = v / 78.0 if v.length() > 9.0 else Vector2.ZERO
func _dug(ad: String, bas: bool) -> void:
	match ad:
		"kos": m.kos = bas
		"baski": m.baski = bas
		"sut":
			if bas: _sut_t = 0.0
			elif _sut_t >= 0.0: m.tus("sut", clampf(_sut_t / 0.85, 0.12, 1.0)); _sut_t = -1.0
		_: if bas: m.tus(ad, 0.6)
	if bas and ad != "kos": Input.vibrate_handheld(12)
func birak() -> void:
	_kol = -1; _bas.clear(); _sut_t = -1.0
	if m: m.cubuk = Vector2.ZERO; m.kos = false; m.baski = false
func yaz(a: String, b: String = "", sn: float = 2.6, kart: Color = Color.TRANSPARENT) -> void:
	_yazi = a; _alt = b; _yt = sn; _kart = kart
func _process(dt: float) -> void:
	if m == null: return
	_yt = maxf(0.0, _yt - dt)
	if _sut_t >= 0.0:
		_sut_t += dt
		if not m.topum() and m.durum == "oyun": _sut_t = -1.0
	if OS.has_feature("pc") and _kol < 0:
		var k := Vector2(Input.get_axis("ui_left", "ui_right"), Input.get_axis("ui_up", "ui_down"))
		if k != Vector2.ZERO: m.cubuk = k.normalized()
	queue_redraw()
func _ort(m2: String, p: Vector2, b: int, c: Color) -> void:
	var w: Vector2 = f.get_string_size(m2, HORIZONTAL_ALIGNMENT_LEFT, -1, b); draw_string(f, p + Vector2(-w.x * 0.5, b * 0.35), m2, HORIZONTAL_ALIGNMENT_LEFT, -1, b, c)
func _draw() -> void:
	if m == null: return
	var W: float = size.x; var H: float = size.y; var g: float = _kenar()
	# skor
	var x: float = 22.0 + g; draw_rect(Rect2(x, 18, 330, 46), Color(Tema.GECE, 0.88)); draw_rect(Rect2(x, 18, 8, 46), Color(String(a_ev["renk1"]))); draw_rect(Rect2(x + 238 - 8, 18, 8, 46), Color(String(a_dep["renk1"])) if String(a_dep["renk1"]) != String(a_ev["renk1"]) else Color.WHITE)
	draw_string(f, Vector2(x + 20, 50), a_ev["kisa"], HORIZONTAL_ALIGNMENT_LEFT, -1, 27, Tema.KEMIK); draw_string(f, Vector2(x + 168, 50), a_dep["kisa"], HORIZONTAL_ALIGNMENT_LEFT, -1, 27, Tema.KEMIK)
	draw_rect(Rect2(x + 78, 18, 80, 46), Tema.SAFRAN); _ort("%d - %d" % m.skor, Vector2(x + 118, 41), 30, Tema.GECE)
	var dk: String = "%02d:%02d" % [int(minf(m.saniye, 2700.0 * m.yari)) / 60, int(minf(m.saniye, 2700.0 * m.yari)) % 60]; _ort(dk, Vector2(x + 285, 41), 25, Tema.KEMIK)
	if m.saniye > 2700.0 * m.yari: draw_rect(Rect2(x + 334, 18, 50, 46), Tema.KIZIL); _ort("+%d" % int(m.uzatma), Vector2(x + 359, 41), 25, Color.WHITE)
	draw_rect(Rect2(W - 62 - g, 24, 8, 30), Color(1, 1, 1, 0.8)); draw_rect(Rect2(W - 46 - g, 24, 8, 30), Color(1, 1, 1, 0.8))
	# radar
	var rw: float = 190.0; var rh: float = rw * 0.648; var ro := Vector2(W * 0.5 - rw * 0.5, H - rh - 14.0); draw_rect(Rect2(ro, Vector2(rw, rh)), Color(0.03, 0.16, 0.12, 0.5)); draw_rect(Rect2(ro, Vector2(rw, rh)), Color(1, 1, 1, 0.35), false, 1.5); draw_line(ro + Vector2(rw * 0.5, 0), ro + Vector2(rw * 0.5, rh), Color(1, 1, 1, 0.3), 1.2)
	for p: Futbolcu in m.hep:
		if p.oyunda:
			var q: Vector2 = ro + Vector2((p.position.x / 105.0 + 0.5) * rw, (p.position.z / 68.0 + 0.5) * rh); draw_circle(q, 4.6 if p == m.aktif else 3.4, Color.WHITE if p == m.aktif else (Tema.SAFRAN if p.takim == 0 else Color("6fc3ff")))
	draw_circle(ro + Vector2((m.top.position.x / 105.0 + 0.5) * rw, (m.top.position.z / 68.0 + 0.5) * rh), 2.6, Color.BLACK)
	# aktif oyuncu
	if m.aktif: draw_string(f, Vector2(x, H - 26), "%d  %s" % [int(m.aktif.veri["no"]), String(m.aktif.veri["soyad"])], HORIZONTAL_ALIGNMENT_LEFT, -1, 24, Tema.KEMIK); draw_rect(Rect2(x, H - 18, 130, 5), Color(0, 0, 0, 0.45)); draw_rect(Rect2(x, H - 18, 130.0 * (1.0 - m.aktif.yorgun * 0.8), 5), Color("6fdc8c"))
	# kontroller
	var kb: Vector2 = _k0 if _kol >= 0 else Vector2(165 + g, H - 165); draw_circle(kb, 78, Color(1, 1, 1, 0.10)); draw_arc(kb, 78, 0, TAU, 48, Color(1, 1, 1, 0.38), 2.0, true); draw_circle(_k1 if _kol >= 0 else kb, 33, Color(1, 1, 1, 0.45))
	for d: Array in dugmeler():
		var b: bool = _bas.values().has(d[0]); var c: Color = Tema.KIZIL if d[0] in ["sut", "kay"] else (Tema.SAFRAN if d[0] in ["pas", "baski"] else Color("dfe8e4")); draw_circle(d[2], d[3], Color(Tema.GECE, 0.55)); draw_circle(d[2], float(d[3]) - 4.0, Color(c, 0.62 if b else 0.22)); draw_arc(d[2], d[3], 0, TAU, 48, Color(c, 0.9), 2.6, true); _ort(d[1], d[2], 20 if float(d[3]) > 50.0 else 16, Color.WHITE)
	if _sut_t >= 0.0:
		var gu: float = clampf(_sut_t / 0.85, 0.0, 1.0); draw_arc(Vector2(W - 92 - g, H - 190), 67, -PI * 0.5, -PI * 0.5 + TAU * gu, 40, Tema.KIZIL.lerp(Tema.SAFRAN, 1.0 - gu), 8.0, true)
	if _yt > 0.0:
		var k: float = clampf(_yt * 3.0, 0.0, 1.0); var ww: float = maxf(f.get_string_size(_yazi, HORIZONTAL_ALIGNMENT_LEFT, -1, 44).x, f.get_string_size(_alt, HORIZONTAL_ALIGNMENT_LEFT, -1, 24).x) + 70.0; var y0: float = H * 0.17
		draw_rect(Rect2(W * 0.5 - ww * 0.5, y0, ww, 104 if _alt != "" else 66), Color(Tema.GECE, 0.88 * k)); draw_rect(Rect2(W * 0.5 - ww * 0.5, y0, 7, 104 if _alt != "" else 66), Color(_kart if _kart.a > 0.0 else Tema.SAFRAN, k)); _ort(_yazi, Vector2(W * 0.5, y0 + 35), 44, Color(Tema.KEMIK, k))
		if _alt != "": _ort(_alt, Vector2(W * 0.5, y0 + 78), 24, Color(Tema.SOLUK, k))
