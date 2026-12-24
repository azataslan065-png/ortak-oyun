class_name Futbolcu extends Node3D
## Tek futbolcu: görünüm, animasyon ağacı, hareket (yazan: Claude). Model ve hareketler: Model Üretme projesi
const ADIM: Dictionary = {"walk": 1.36, "jog": 2.28, "kos": 2.74, "depar": 4.9, "geri": 1.7, "yan": 1.35}
static var _kit: AnimationLibrary
static var _rakam: Texture2D
var takim: int = 0
var sira: int = 0
var mevki: String = "MO"
var veri: Dictionary = {}
var kaleci: bool = false
var hiz: Vector3 = Vector3.ZERO
var istek: Vector3 = Vector3.ZERO
var bak: Vector3 = Vector3.ZERO      ## sıfır değilse yüzünü buraya döner (geri/yan koşu)
var yon: float = 0.0
var durum: String = ""
var sure: float = 0.0
var kilit: float = 0.0               ## vuruştan sonra topa yeniden dokunamaz
var kart: int = 0
var oyunda: bool = true
var yorgun: float = 0.0
var karar_t: float = 0.0
var hamle_t: float = 0.0
var hedef: Vector3 = Vector3.ZERO
var sahne: Node3D
var pivot: Node3D
var agac: AnimationTree
var iskelet: Skeleton3D
var _tek: AnimationNodeAnimation
var _poz: AnimationNodeAnimation
var _poz_k: float = 0.0
var _poz_h: float = 0.0
var _dalis: Vector3 = Vector3.ZERO
var _faz: float = 0.0
var n: Dictionary = {"hiz": 70, "sut": 65, "pas": 68, "topsurme": 66, "savunma": 62, "guc": 68, "refleks": 40}

static func _kutuphane(yol: String) -> AnimationLibrary:
	if _kit: return _kit
	var s: Node = (load("res://varlik/hareket.glb") as PackedScene).instantiate()
	var ap: AnimationPlayer = s.find_children("*", "AnimationPlayer", true, false)[0]
	_kit = AnimationLibrary.new()
	var dongu: Array[String] = ["walk","jog","kos","depar","geri","yan_sol","yan_sag","bekle","cok","ucus","kay_d","yorgun"]
	for ad: StringName in ap.get_animation_list():
		var a: Animation = ap.get_animation(ad).duplicate(true)
		for i: int in range(a.get_track_count() - 1, -1, -1):
			var p: NodePath = a.track_get_path(i)
			var k: String = String(p.get_concatenated_subnames()) if p.get_subname_count() > 0 else String(p.get_name(p.get_name_count() - 1))
			if a.track_get_type(i) == Animation.TYPE_SCALE_3D or k.contains("_leaf") or k in ["Futbolcu", "Armature"]: a.remove_track(i); continue
			a.track_set_path(i, NodePath(yol + ":" + k))
		var t: String = String(ad).replace("-loop", "")
		a.loop_mode = Animation.LOOP_LINEAR if t in dongu else Animation.LOOP_NONE
		_kit.add_animation(t, a)
	s.free()
	return _kit

func kur(model: int, formalar: Dictionary, numara: int, boy: float) -> void:
	pivot = Node3D.new(); add_child(pivot)
	sahne = (load("res://varlik/futbolcu%d.glb" % model) as PackedScene).instantiate() as Node3D
	pivot.add_child(sahne); sahne.scale = Vector3.ONE * (boy / 1.82)
	iskelet = sahne.find_children("*", "Skeleton3D", true, false)[0]
	for c: Node in sahne.find_children("*", "AnimationPlayer", true, false): c.queue_free()
	if not _rakam: _rakam = load("res://varlik/rakam.png")
	for m: Node in sahne.find_children("*", "MeshInstance3D", true, false):
		var mi: MeshInstance3D = m as MeshInstance3D
		mi.extra_cull_margin = 1.0; mi.lod_bias = 0.8
		var e: BaseMaterial3D = mi.mesh.surface_get_material(0) as BaseMaterial3D
		if mi.name.begins_with("Forma"):
			var sm := ShaderMaterial.new(); sm.shader = load("res://golge/forma.gdshader")
			sm.set_shader_parameter("doku", e.albedo_texture); sm.set_shader_parameter("kabarti", e.normal_texture); sm.set_shader_parameter("rakam", _rakam)
			for k: String in formalar: sm.set_shader_parameter(k, formalar[k])
			sm.set_shader_parameter("numara", numara); mi.material_override = sm
		else:
			e.roughness = 0.12 if mi.name.begins_with("Goz") else (0.55 if mi.name.begins_with("Ten") else 0.8); e.metallic = 0.0
			if mi.name.begins_with("Ten"): e.albedo_color = Color(1.16, 1.02, 0.93)
			if mi.name.begins_with("Goz"): mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	_agac_kur()

func _an(ad: String) -> AnimationNodeAnimation:
	var a := AnimationNodeAnimation.new(); a.animation = "h/" + ad; return a
func _agac_kur() -> void:
	var lib: AnimationLibrary = _kutuphane(String(sahne.get_path_to(iskelet)))
	agac = AnimationTree.new(); sahne.add_child(agac)
	agac.add_animation_library("h", lib); agac.root_node = agac.get_path_to(sahne)
	var t := AnimationNodeBlendTree.new()
	var b := AnimationNodeBlendSpace2D.new(); b.min_space = Vector2(-3, -4); b.max_space = Vector2(3, 10); b.sync = true; b.auto_triangles = true
	b.add_blend_point(_an("walk"), Vector2(0, 1.0)); b.add_blend_point(_an("jog"), Vector2(0, 2.9)); b.add_blend_point(_an("kos"), Vector2(0, 4.4)); b.add_blend_point(_an("depar"), Vector2(0, 7.6))
	b.add_blend_point(_an("geri"), Vector2(0, -2.2)); b.add_blend_point(_an("yan_sol"), Vector2(2.4, 0)); b.add_blend_point(_an("yan_sag"), Vector2(-2.4, 0))
	t.add_node("kosu", b); t.add_node("tempo", AnimationNodeTimeScale.new()); t.add_node("bekle", _an("bekle")); t.add_node("gecis", AnimationNodeBlend2.new())
	_poz = _an("cok"); t.add_node("poz", _poz); t.add_node("pozk", AnimationNodeBlend2.new())
	_tek = _an("sut"); t.add_node("tek", _tek); t.add_node("tekhiz", AnimationNodeTimeScale.new())
	var o := AnimationNodeOneShot.new(); o.fadein_time = 0.09; o.fadeout_time = 0.22; t.add_node("os", o)
	t.connect_node("tempo", 0, "kosu"); t.connect_node("gecis", 0, "bekle"); t.connect_node("gecis", 1, "tempo")
	t.connect_node("pozk", 0, "gecis"); t.connect_node("pozk", 1, "poz")
	t.connect_node("tekhiz", 0, "tek"); t.connect_node("os", 0, "pozk"); t.connect_node("os", 1, "tekhiz"); t.connect_node("output", 0, "os")
	agac.tree_root = t; agac.active = true
	agac.callback_mode_process = AnimationMixer.ANIMATION_CALLBACK_MODE_PROCESS_MANUAL

func oynat(ad: String, bas: float = 0.0, son: float = 0.0, tempo: float = 1.0) -> void:
	var a: Animation = _kit.get_animation(ad)
	_tek.animation = "h/" + ad; _tek.use_custom_timeline = true; _tek.stretch_time_scale = false; _tek.start_offset = bas; _tek.timeline_length = (son if son > 0.0 else a.length) - bas; _tek.loop_mode = Animation.LOOP_NONE
	agac.set("parameters/tekhiz/scale", tempo); agac.set("parameters/os/request", AnimationNodeOneShot.ONE_SHOT_REQUEST_FIRE)
func tek_kes() -> void: agac.set("parameters/os/request", AnimationNodeOneShot.ONE_SHOT_REQUEST_FADE_OUT)
func poz(ad: String, k: float) -> void:
	if ad != "": _poz.animation = "h/" + ad
	_poz_h = k
func azami() -> float: return (5.9 + float(n["hiz"]) * 0.031) * (1.0 - yorgun * 0.10)
func ileri() -> Vector3: return Vector3(sin(yon), 0.0, cos(yon))
func mesgul() -> bool: return durum in ["kay", "dus", "dalis", "vurus", "tac"]
func yer() -> Vector3: return Vector3(position.x, 0.0, position.z)

func kaydir(d: Vector3) -> void:
	durum = "kay"; sure = 1.55; yon = atan2(d.x, d.z); hiz = d.normalized() * maxf(7.2, hiz.length() + 1.2); oynat("kay_b", 0.12, 0.7, 1.7); poz("kay_d", 1.0); Ses.cal("kay", -9.0)
func dus() -> void:
	durum = "dus"; sure = 2.5; hiz *= 0.6; oynat("dus", 0.45, 0.0, 1.15)
## kaleci dalışı: d yan yön ve yükseklik, t topun varış süresi
func dal(yan: Vector3, yuk: float, t: float) -> void:
	durum = "dalis"; sure = 1.75; _dalis = yan; hiz = yan * clampf(3.4 / maxf(t, 0.25), 2.0, 5.6); hiz.y = 0.0
	set_meta("yuk", clampf(yuk, 0.25, 2.1)); set_meta("t0", maxf(0.22, t)); poz("ucus", 1.0)

func adim(dt: float) -> void:
	kilit = maxf(0.0, kilit - dt); hamle_t = maxf(0.0, hamle_t - dt)
	if durum != "":
		sure -= dt
		match durum:
			"kay":
				hiz = hiz.move_toward(Vector3.ZERO, 7.5 * dt)
				if sure < 0.45 and _poz_h > 0.0: poz("", 0.0); oynat("kay_s", 0.0, 0.5, 1.1)
			"dus", "dalis": hiz = hiz.move_toward(Vector3.ZERO, (3.0 if durum == "dalis" else 6.0) * dt)
			"vurus": hiz = hiz.move_toward(istek * 0.55, 9.0 * dt)
			"tac": hiz = Vector3.ZERO
		if sure <= 0.0:
			if durum == "dalis": poz("", 0.0); oynat("kalk", 0.55, 0.0, 1.6)
			durum = ""
	else:
		var v: float = hiz.length(); var h: Vector3 = istek
		var iv: float = (10.5 if h.length() > v else 15.0) * (1.0 + (float(n["hiz"]) - 65.0) * 0.004)
		# hızlıyken keskin dönüş yavaşlatır
		if v > 3.0 and h.length() > 1.0:
			var ac: float = absf(hiz.signed_angle_to(h, Vector3.UP)); h *= 1.0 - 0.45 * clampf((ac - 0.5) / 1.6, 0.0, 1.0)
		hiz = hiz.move_toward(h, iv * dt)
		var b: Vector3 = bak if bak != Vector3.ZERO else hiz
		if b.length() > 0.25:
			var f: float = angle_difference(yon, atan2(b.x, b.z)); yon += clampf(f, -dt * 11.0, dt * 11.0)
		yorgun = clampf(yorgun + dt * (0.0022 if v > 6.0 else -0.0012), 0.0, 1.0)
	position += Vector3(hiz.x, 0.0, hiz.z) * dt
	position.x = clampf(position.x, -56.0, 56.0); position.z = clampf(position.z, -37.5, 37.5)

## görüntü: her çizim karesinde
func goster(dt: float) -> void:
	var v: float = Vector2(hiz.x, hiz.z).length(); var y: Vector3 = Vector3(hiz.x, 0.0, hiz.z).rotated(Vector3.UP, -yon)
	var k: Vector2 = Vector2(clampf(y.x, -2.4, 2.4) if absf(y.x) > absf(y.z) * 0.7 else y.x * 0.4, clampf(y.z, -2.2, 9.0))
	agac.set("parameters/kosu/blend_position", k)
	var st: float = ADIM["walk"]
	if absf(y.x) > absf(y.z): st = ADIM["yan"]
	elif y.z < 0.0: st = ADIM["geri"]
	elif v < 1.0: st = ADIM["walk"]
	elif v < 2.9: st = lerpf(ADIM["walk"], ADIM["jog"], (v - 1.0) / 1.9)
	elif v < 4.4: st = lerpf(ADIM["jog"], ADIM["kos"], (v - 2.9) / 1.5)
	else: st = lerpf(ADIM["kos"], ADIM["depar"], clampf((v - 4.4) / 3.2, 0.0, 1.0))
	var tm: float = clampf(v / st, 0.35, 2.3); agac.set("parameters/tempo/scale", tm); _faz = fposmod(_faz + tm * dt, 1.0)
	agac.set("parameters/gecis/blend_amount", smoothstep(0.12, 0.9, v))
	_poz_k = move_toward(_poz_k, _poz_h, dt * (9.0 if _poz_h > _poz_k else 5.0)); agac.set("parameters/pozk/blend_amount", _poz_k)
	var hb := Basis(Vector3.UP, yon)
	if durum == "dalis":
		var t0: float = get_meta("t0"); var ge: float = 1.75 - sure; var a: float = smoothstep(0.0, t0 * 0.9, ge); var ye: float = float(get_meta("yuk"))
		var yk: Vector3 = _dalis.normalized(); var uc := Basis(Vector3.UP, atan2(yk.x, yk.z)); var on: Vector3 = ileri()
		uc = Basis(yk, (PI * 0.5) * (1.0 if yk.cross(Vector3.UP).dot(on) > 0.0 else -1.0)) * uc
		var qa: Quaternion = hb.get_rotation_quaternion().slerp(uc.get_rotation_quaternion(), a); pivot.basis = Basis(qa)
		var yks: float = lerpf(0.95, ye, a) if ge < t0 else maxf(0.24, ye - 4.9 * pow(ge - t0, 2.0))
		pivot.position = Vector3(0, yks, 0) - pivot.basis * Vector3(0, lerpf(0.95, 1.38, a), 0)
	else:
		pivot.basis = pivot.basis.slerp(hb, minf(1.0, dt * 22.0)).orthonormalized()
		var eg: float = 0.0
		if v > 2.0 and durum == "": eg = clampf(istek.rotated(Vector3.UP, -yon).x * 0.025, -0.16, 0.16)
		pivot.position = pivot.position.lerp(Vector3.ZERO, minf(1.0, dt * 14.0)); sahne.rotation.z = lerpf(sahne.rotation.z, -eg, minf(1.0, dt * 7.0))
	agac.advance(dt)
