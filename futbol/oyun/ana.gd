extends Node3D
## Akış, yayın kamerası, işaretler (yazan: Claude)
var st: Stadyum; var mac: Mac; var hud: Hud; var menu: Menu; var kam: Camera3D; var vit: Futbolcu; var vit_t: int = -1
var _bak := Vector3.ZERO; var _yer := Vector3(0, 18, 46); var _zum: float = 30.0; var halka: MeshInstance3D; var ok_: MeshInstance3D; var pasok: MeshInstance3D; var ui: CanvasLayer; var _sars: float = 0.0; var _st_t := Vector2i(-1, -1)
func _ready() -> void:
	get_tree().set_auto_accept_quit(true); Engine.max_fps = 60; DisplayServer.screen_set_keep_on(true)
	kam = Camera3D.new(); kam.far = 260.0; kam.near = 0.3; kam.keep_aspect = Camera3D.KEEP_HEIGHT; add_child(kam); kam.current = true; kam.physics_interpolation_mode = Node.PHYSICS_INTERPOLATION_MODE_OFF
	halka = _isaret(0.62, 0.74, Tema.SAFRAN); pasok = _isaret(0.45, 0.53, Color(1, 1, 1, 0.55)); ok_ = MeshInstance3D.new(); var pr := PrismMesh.new(); pr.size = Vector3(0.42, 0.34, 0.05); ok_.mesh = pr; var om := StandardMaterial3D.new(); om.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; om.albedo_color = Tema.SAFRAN; om.billboard_mode = BaseMaterial3D.BILLBOARD_FIXED_Y; om.no_depth_test = true; ok_.material_override = om; ok_.scale.y = -1.0; om.cull_mode = BaseMaterial3D.CULL_DISABLED; ok_.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; add_child(ok_); ok_.visible = false
	for x: Node3D in [halka, pasok, ok_]: x.physics_interpolation_mode = Node.PHYSICS_INTERPOLATION_MODE_OFF
	ui = CanvasLayer.new(); add_child(ui); hud = Hud.new(); ui.add_child(hud); hud.visible = false; menu = Menu.new(); ui.add_child(menu)
	menu.basla.connect(_basla); menu.vitrin.connect(_vitrin); menu.devam.connect(_devam); menu.cik.connect(_cik); menu.ikinci.connect(_ikinci); hud.duraklat.connect(_dur); _stad(0, 1); menu.ana(); Ses.tribun(-26.0)
	if "--yuz" in OS.get_cmdline_user_args(): _yuz()
	if "--deneme" in OS.get_cmdline_user_args(): _deneme()
func _isaret(a: float, b: float, c: Color) -> MeshInstance3D:
	var t := TorusMesh.new(); t.inner_radius = a; t.outer_radius = b; t.rings = 32; t.ring_segments = 4; var i := MeshInstance3D.new(); i.mesh = t; i.scale.y = 0.12; var m := StandardMaterial3D.new(); m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; m.albedo_color = c; m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA; i.material_override = m; i.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; add_child(i); i.visible = false; return i
func _stad(a: int, b: int) -> void:
	if _st_t == Vector2i(a, b) and st: return
	if st: st.queue_free()
	_st_t = Vector2i(a, b); st = Stadyum.new(); add_child(st); st.kur(Color(String(Takimlar.L[a]["renk1"])), Color(String(Takimlar.L[a]["renk2"])), Color(String(Takimlar.L[b]["renk1"])))
func _vitrin(t: int) -> void:
	if mac or vit_t == t and vit: return
	if vit: vit.queue_free()
	vit_t = t; var k: Dictionary = Takimlar.kadro(t)[9]; vit = Futbolcu.new(); add_child(vit); vit.kur(int(k["model"]), Takimlar.forma(t, false, false), 9, 1.84); vit.position = Vector3(1.05, 0, 0.0); vit.yon = -0.35; vit.pivot.basis = Basis(Vector3.UP, -0.35)
func _basla(a: int, b: int, sure: float, zor: float) -> void:
	get_tree().paused = false
	if mac: mac.queue_free()
	if vit: vit.queue_free(); vit = null; vit_t = -1
	_stad(a, b); mac = Mac.new(); mac.yari_sn = sure; mac.zor = zor; add_child(mac); mac.kur(a, b); mac.olay.connect(_olay); hud.m = mac; hud.a_ev = Takimlar.L[a]; hud.a_dep = Takimlar.L[b]; hud.birak(); hud.visible = true; menu.temizle(); Ses.tribun(-13.0); mac.basla(); Ses.cal("alkis", -4.0); hud.yaz("%s - %s" % [Takimlar.L[a]["ad"], Takimlar.L[b]["ad"]], "", 2.6)
func _dur() -> void:
	if mac and mac.durum not in ["ara", "bitti"]: hud.birak(); get_tree().paused = true; menu.dur()
func _devam() -> void:
	menu.temizle(); get_tree().paused = false
func _cik() -> void:
	get_tree().paused = false; mac.queue_free(); mac = null; hud.m = null; hud.visible = false; halka.visible = false; pasok.visible = false; ok_.visible = false; Ses.tribun(-26.0); st.cos(0.05); menu.ana()
func _ikinci() -> void:
	menu.temizle(); hud.visible = true; mac.ikinci_yari()
func _notification(w: int) -> void:
	if w in [NOTIFICATION_APPLICATION_PAUSED, NOTIFICATION_WM_GO_BACK_REQUEST] and is_inside_tree() and mac and not get_tree().paused: _dur()
func _olay(ad: String, v: Dictionary) -> void:
	match ad:
		"gol":
			var p: Futbolcu = v["p"]; hud.yaz("GOL!  %s" % (mac.isim(p) if p else ""), ("Kendi kalesine" if v["kk"] else ("%d. dakika" % mac.dakika() + (", asist: " + mac.isim(v["asist"]) if v["asist"] else ""))), 4.5); st.cos(1.0 if int(v["takim"]) == 0 else 0.12); st.ag_salla(mac.top.position); _sars = 0.5; Ses.tribun(-6.0 if int(v["takim"]) == 0 else -17.0); Input.vibrate_handheld(220)
		"gol_bitti": st.cos(0.05); Ses.tribun(-13.0)
		"sut": st.cos(0.4); get_tree().create_timer(1.6).timeout.connect(func() -> void: if mac and mac.durum != "gol": st.cos(0.05))
		"faul":
			if String(v["kart"]) != "": hud.yaz(mac.isim(v["p"]), "Kırmızı kart" if v["kart"] == "kirmizi" else "Sarı kart", 2.4, Tema.KIZIL if v["kart"] == "kirmizi" else Color("ffd80f"))
			elif v["penalti"]: hud.yaz("PENALTI", "", 2.0)
		"ofsayt": hud.yaz("Ofsayt", "", 1.5)
		"devre", "bitti": hud.visible = false; hud.birak(); menu.ozet(mac, ad == "bitti"); st.cos(0.05); Ses.tribun(-16.0)
func _process(dt: float) -> void:
	_sars = maxf(0.0, _sars - dt)
	if mac == null:
		var t: float = Time.get_ticks_msec() * 0.001
		if vit: vit.goster(dt)
		kam.fov = 34.0; kam.position = Vector3(0.15 + sin(t * 0.22) * 0.18, 1.45, 4.35); kam.look_at(Vector3(0.15, 1.12, 0)); _yer = Vector3(0, 18, 46); return
	var b: Vector3 = mac.top.get_global_transform_interpolated().origin; var hd: Vector3; var ko: Vector3; var fv: float = 23.5; var hz: float = 3.2
	if mac.durum == "gol" and mac.golcu and mac.gol_t > 1.5 and mac.golcu.oyunda:
		var g: Vector3 = mac.golcu.get_global_transform_interpolated().origin; hd = g + Vector3(0, 1.1, 0); ko = g + Vector3(-signf(g.x) * 2.5, 2.1, 7.5); fv = 34.0; hz = 4.5
	elif mac.durum == "duran" and not mac.duran.is_empty() and String(mac.duran["tur"]) == "penalti" and bool(mac.duran["kondu"]):
		var s: float = signf(b.x); hd = Vector3(s * 52.5, 1.0, 0); ko = Vector3(s * 31.0, 4.2, 1.2); fv = 34.0; hz = 5.0
	else:
		var il: Vector3 = mac.top.hiz * 0.30; hd = Vector3(clampf(b.x + clampf(il.x, -5.0, 5.0), -43.0, 43.0), 0.4, clampf(b.z * 0.78, -26.0, 22.0) - 1.0); ko = Vector3(hd.x * 0.94, 14.2, hd.z + 35.5)
	var w: float = 1.0 - exp(-dt * hz)
	if _bak.distance_to(hd) > 45.0: w = 1.0
	_bak = _bak.lerp(hd, w); _yer = _yer.lerp(ko, w); _zum = lerpf(_zum, fv, w); kam.position = _yer + Vector3(randf_range(-1, 1), randf_range(-1, 1), 0) * _sars * 0.06; kam.look_at(_bak); kam.fov = _zum
	var a: Futbolcu = mac.aktif; var go: bool = a != null and a.oyunda and mac.durum in ["oyun", "duran"] and mac.insan >= 0; halka.visible = go; ok_.visible = go
	if go:
		var p: Vector3 = a.get_global_transform_interpolated().origin; halka.position = Vector3(p.x, 0.03, p.z); ok_.position = Vector3(p.x, 2.35 + sin(Time.get_ticks_msec() * 0.006) * 0.05, p.z)
	var q: Futbolcu = mac._secim(mac.sahip, false) if mac.topum() and mac.durum == "oyun" else null; pasok.visible = q != null
	if q:
		var r: Vector3 = q.get_global_transform_interpolated().origin; pasok.position = Vector3(r.x, 0.03, r.z)
# ---- ekran görüntülü deneme
func _cek(ad: String) -> void:
	await RenderingServer.frame_post_draw; get_viewport().get_texture().get_image().save_png("/tmp/gor/%s.png" % ad); print("GOR ", ad)
func _bekle(n: int) -> void:
	for i: int in n:
		await get_tree().process_frame
func _dok(i: int, p: Vector2, b: bool) -> void:
	var e := InputEventScreenTouch.new(); e.index = i; e.position = p; e.pressed = b; Input.parse_input_event(e)
func _deneme() -> void:
	await _bekle(8); await _cek("m1_menu"); menu.secim(); await _bekle(4); await _cek("m2_secim"); _basla(0, 1, 180.0, 0.8); await _bekle(20); await _cek("m3_santra")
	for f: int in 60 * 70:
		mac._physics_process(1.0 / 60.0)
		if f % 60 == 0 and mac.durum == "oyun" and mac.topum(): mac.tus("pas", 0.5)
	await _bekle(30); await _cek("m4_oyun"); mac.insan = -1
	for k: int in 3:
		for f: int in 60 * 9: mac._physics_process(1.0 / 60.0)
		await _bekle(25); await _cek("m5_oyun%d" % k)
	mac._duran_kur("korner", 0, Vector3(52.2 * mac.yonu[0], 0, 33.7)); 
	for f: int in 200: mac._physics_process(1.0 / 60.0)
	await _bekle(40); await _cek("m6_korner"); mac.insan = 0
	# kaleci dalışı
	mac.durum = "oyun"; mac.duran = {}; mac.sahip = null; mac.bekleyen = {}; mac.son = mac.t[0][9]; mac.sut_no += 1; mac.top.position = Vector3(36.0 * mac.yonu[0], 0.2, 2.0); mac.top.hiz = Vector3(24.0 * mac.yonu[0], 3.2, 3.4); mac.t[1][0].position = Vector3(51.3 * mac.yonu[0], 0, 0.3); mac.t[1][0].durum = ""
	for f: int in 32:
		mac._physics_process(1.0 / 60.0); mac._process(1.0 / 60.0)
	set_process(false); set_physics_process(false); mac.set_physics_process(false); mac.set_process(false)
	kam.fov = 30.0; kam.position = Vector3(38.0 * mac.yonu[0], 2.4, 4.5); kam.look_at(Vector3(52.0 * mac.yonu[0], 1.1, 0.8)); hud.visible = false; await _bekle(3); await _cek("m6b_dalis"); hud.visible = true; set_process(true); mac.set_physics_process(true); mac.set_process(true)
	mac.durum = "oyun"; mac.duran = {}; mac.top.position = Vector3(50.0 * mac.yonu[0], 0.8, 1.5); mac.top.hiz = Vector3(22.0 * mac.yonu[0], 0, 2.0); mac.sahip = null; mac.son = mac.t[0][9]; mac.kl_karar = [mac.sut_no, mac.sut_no]; mac.t[1][0].position.z = -4.0
	for f: int in 12: mac._physics_process(1.0 / 60.0)
	await _bekle(6); await _cek("m7_gol")
	for f: int in 210: mac._physics_process(1.0 / 60.0)
	await _bekle(40); await _cek("m8_sevinc"); menu.ozet(mac, true); hud.visible = false; await _bekle(3); await _cek("m9_ozet"); get_tree().quit()

func _yuz() -> void:
	await _bekle(8)
	set_process(false); kam.fov = 16.0; kam.position = Vector3(0.75, 1.72, 2.6); kam.look_at(Vector3(1.05, 1.62, 0)); menu.visible = false
	await _bekle(3)
	await _cek("yakin"); get_tree().quit()
