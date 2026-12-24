class_name Stadyum extends Node3D
## Saha, kaleler, ağlar, tribün, seyirci, ışık (yazan: Claude). Seyirci görselleri: Model Üretme projesi
var seyirci: ShaderMaterial
var aglar: Array[ShaderMaterial] = []
var cosku: float = 0.05
var _h: float = 0.05
const RX: float = 48.0
const RZ: float = 29.5
func kur(c1: Color, c2: Color, d1: Color) -> void:
	_isik(); _saha(); _tribun(); _ledler(); _halk(c1, c2, d1)
	for s: float in [-1.0, 1.0]: _kale(s)
func cos(h: float) -> void: _h = h
func _process(dt: float) -> void:
	cosku = move_toward(cosku, _h, dt * (2.2 if _h > cosku else 0.35))
	if seyirci: seyirci.set_shader_parameter("cosku", cosku)
	for m: ShaderMaterial in aglar:
		var d: float = m.get_shader_parameter("dalga"); m.set_shader_parameter("dalga", maxf(0.0, d - dt * 0.7))
func ag_salla(p: Vector3) -> void:
	var m: ShaderMaterial = aglar[0 if p.x < 0.0 else 1]; m.set_shader_parameter("nokta", p); m.set_shader_parameter("dalga", 1.0)
func _mat(c: Color, r: float = 0.85) -> StandardMaterial3D:
	var m := StandardMaterial3D.new(); m.albedo_color = c; m.roughness = r; return m
func _ekle(m: Mesh, mt: Material, golge: bool = false) -> MeshInstance3D:
	var i := MeshInstance3D.new(); i.mesh = m; i.material_override = mt; i.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON if golge else GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; add_child(i); return i
func _isik() -> void:
	var e := Environment.new(); var sk := ProceduralSkyMaterial.new()
	sk.sky_top_color = Color("16263f"); sk.sky_horizon_color = Color("7d7f92"); sk.ground_horizon_color = Color("5d6270"); sk.ground_bottom_color = Color("20262c"); sk.sky_curve = 0.12; sk.sun_angle_max = 0.0
	var s := Sky.new(); s.sky_material = sk; s.radiance_size = Sky.RADIANCE_SIZE_64
	e.background_mode = Environment.BG_SKY; e.sky = s; e.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR; e.ambient_light_color = Color("dcdde0"); e.ambient_light_energy = 0.5
	e.tonemap_mode = Environment.TONE_MAPPER_ACES; e.tonemap_exposure = 1.0; e.tonemap_white = 5.0
	e.glow_enabled = true; e.glow_intensity = 0.35; e.glow_bloom = 0.02; e.glow_hdr_threshold = 1.15
	e.fog_enabled = true; e.fog_light_color = Color("6d7890"); e.fog_density = 0.0011; e.fog_sky_affect = 0.0
	var w := WorldEnvironment.new(); w.environment = e; add_child(w)
	var g := DirectionalLight3D.new(); g.light_color = Color("fff4e2"); g.light_energy = 1.35; g.rotation_degrees = Vector3(-58, -32, 0); g.shadow_enabled = true; g.directional_shadow_mode = DirectionalLight3D.SHADOW_ORTHOGONAL; g.directional_shadow_max_distance = 75.0; g.shadow_bias = 0.04; g.shadow_normal_bias = 1.2; g.shadow_opacity = 0.72; add_child(g)
	var g2 := DirectionalLight3D.new(); g2.light_color = Color("bcd2ff"); g2.light_energy = 0.4; g2.rotation_degrees = Vector3(-42, 140, 0); add_child(g2)
func _saha() -> void:
	var p := PlaneMesh.new(); p.size = Vector2(150, 110); p.subdivide_width = 6; p.subdivide_depth = 4
	var m := ShaderMaterial.new(); m.shader = load("res://golge/cim.gdshader"); m.set_shader_parameter("gurultu", load("res://varlik/gurultu.png")); _ekle(p, m)
## yuvarlatılmış dikdörtgen yol: her örnek {p, n}
func _yol(adim: float) -> Array:
	var a: Array = []; var r: float = 12.5
	var kose: Array[Vector2] = [Vector2(RX, RZ), Vector2(-RX, RZ), Vector2(-RX, -RZ), Vector2(RX, -RZ)]
	for i: int in 4:
		var c: Vector2 = kose[i]; var a0: float = PI * 0.5 * i
		for j: int in 11:
			var t: float = a0 + PI * 0.05 * j; var n := Vector2(cos_(t), sin(t)); a.append({"p": c + n * r, "n": n})
		var c2: Vector2 = kose[(i + 1) % 4]; var n2 := Vector2(cos_(a0 + PI * 0.5), sin(a0 + PI * 0.5)); var u: float = c.distance_to(c2); var k: int = maxi(2, int(u / adim))
		for j: int in range(1, k): a.append({"p": c.lerp(c2, float(j) / k) + n2 * r, "n": n2})
	return a
func cos_(x: float) -> float: return sin(x + PI * 0.5)
func _supur(kesit: Array[Vector2], renk: Color, yol: Array, bas: int = 0, adet: int = -1) -> void: ## kesit: (derinlik, yükseklik)
	var st := SurfaceTool.new(); st.begin(Mesh.PRIMITIVE_TRIANGLES); var n: int = yol.size(); var ad: int = n if adet < 0 else adet
	for i: int in ad:
		var a: Dictionary = yol[(bas + i) % n]; var b: Dictionary = yol[(bas + i + 1) % n]
		for k: int in kesit.size() - 1:
			var q: Array[Vector3] = []
			for o: Dictionary in [a, b]:
				for z: int in 2:
					var v: Vector2 = (o["p"] as Vector2) + (o["n"] as Vector2) * kesit[k + z].x; q.append(Vector3(v.x, kesit[k + z].y, v.y))
			for ix: int in [0, 1, 2, 2, 1, 3]: st.add_vertex(q[ix])
	st.generate_normals(); var m: StandardMaterial3D = _mat(renk, 0.95); m.cull_mode = BaseMaterial3D.CULL_DISABLED; _ekle(st.commit(), m)
func _tribun() -> void:
	var y: Array = _yol(12.0); var alt: Array[Vector2] = [Vector2(0, 0), Vector2(0, 1.3)]; var ust: Array[Vector2] = [Vector2(21.0, 13.2), Vector2(21.0, 16.0)]
	for i: int in 22: alt.append(Vector2(i * 0.92 + 0.9, 1.3 + i * 0.5)); alt.append(Vector2(i * 0.92 + 0.9, 1.8 + i * 0.5))
	for i: int in 20: ust.append(Vector2(21.0 + i * 0.92 + 0.9, 16.0 + i * 0.68)); ust.append(Vector2(21.0 + i * 0.92 + 0.9, 16.68 + i * 0.68))
	alt.append(Vector2(21.0, 12.4)); ust.append(Vector2(40.5, 31.0))
	_supur(alt, Color("39434f"), y); _supur([Vector2(20.8, 12.3), Vector2(20.8, 13.2), Vector2(21.0, 13.2)], Color("0f3a3a"), y); _supur(ust, Color("323b47"), y)
	_supur([Vector2(40.5, 31.0), Vector2(41.0, 38.5), Vector2(14.0, 35.8), Vector2(13.6, 34.6), Vector2(40.6, 37.2)], Color("c9d0d6"), y)
	var im := MultiMesh.new(); im.transform_format = MultiMesh.TRANSFORM_3D; var b := BoxMesh.new(); b.size = Vector3(2.2, 0.35, 0.5); im.mesh = b; var yy: Array = _yol(7.0); im.instance_count = yy.size()
	for i: int in yy.size():
		var o: Dictionary = yy[i]; var v: Vector2 = (o["p"] as Vector2) + (o["n"] as Vector2) * 14.0; im.set_instance_transform(i, Transform3D(Basis(Vector3.UP, atan2((o["n"] as Vector2).x, (o["n"] as Vector2).y)), Vector3(v.x, 34.7, v.y)))
	var mi := MultiMeshInstance3D.new(); mi.multimesh = im; var lm := StandardMaterial3D.new(); lm.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; lm.albedo_color = Color(2.2, 2.25, 2.4); mi.material_override = lm; mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; add_child(mi)
func _halk(c1: Color, c2: Color, d1: Color) -> void:
	seyirci = ShaderMaterial.new(); seyirci.shader = load("res://golge/seyirci.gdshader"); seyirci.set_shader_parameter("doku", load("res://varlik/seyirci.png")); seyirci.set_shader_parameter("isik", 0.62)
	var r := RandomNumberGenerator.new(); r.seed = 5; var q := QuadMesh.new(); q.size = Vector2(0.98, 1.22); q.center_offset = Vector3(0, 0.55, 0); q.flip_faces = false
	var y: Array = _yol(0.86); var n: int = y.size(); var par: int = 10
	for g: int in par:
		for kat: int in 2:
			var tr: Array[Transform3D] = []; var rk: Array[Color] = []; var oz: Array[Color] = []
			for i: int in range(n * g / par, n * (g + 1) / par):
				var o: Dictionary = y[i]; var a: Dictionary = y[(i + 1) % n]; var aralik: float = (o["p"] as Vector2).distance_to(a["p"])
				for s: int in (21 if kat == 0 else 19):
					var der: float = (0.45 + s * 0.92) if kat == 0 else (21.45 + s * 0.92); var yk: float = (1.3 + s * 0.5) if kat == 0 else (16.0 + s * 0.68)
					var tane: int = 1 if aralik > 0.6 else (1 if i % 2 == 0 else 0)
					if absf((o["n"] as Vector2).x * (o["n"] as Vector2).y) > 0.05: tane = 2 if der > 10.0 else 1
					if i % 26 < 2: continue
					for z: int in tane:
						if r.randf() > (0.93 if kat == 0 else 0.86): continue
						var v: Vector2 = (o["p"] as Vector2).lerp(a["p"], float(z) / tane) + (o["n"] as Vector2) * der; var dep: bool = v.x > 40.0 and v.y < -10.0
						tr.append(Transform3D(Basis(Vector3.UP, atan2(-(o["n"] as Vector2).x, -(o["n"] as Vector2).y) + r.randf_range(-0.2, 0.2)).scaled(Vector3.ONE * r.randf_range(0.92, 1.06)), Vector3(v.x + r.randf_range(-0.1, 0.1), yk, v.y)))
						var c: Color = d1 if dep else (c1 if r.randf() < 0.66 else (c2 if r.randf() < 0.6 else Color.from_hsv(r.randf(), 0.25, r.randf_range(0.35, 0.9)))); rk.append(c * r.randf_range(0.8, 1.05)); oz.append(Color(r.randf(), r.randf(), r.randf(), r.randf()))
			var m := MultiMesh.new(); m.transform_format = MultiMesh.TRANSFORM_3D; m.use_colors = true; m.use_custom_data = true; m.mesh = q; m.instance_count = tr.size()
			for i: int in tr.size(): m.set_instance_transform(i, tr[i]); m.set_instance_color(i, rk[i]); m.set_instance_custom_data(i, oz[i])
			var mi := MultiMeshInstance3D.new(); mi.multimesh = m; mi.material_override = seyirci; mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; add_child(mi)
func _ledler() -> void:
	var lm := ShaderMaterial.new(); lm.shader = load("res://golge/led.gdshader"); lm.set_shader_parameter("yazi", load("res://varlik/led.png"))
	for d: Array in [[Vector3(0, 0, -38.6), 0.0, 100.0], [Vector3(-57.0, 0, 0), PI * 0.5, 66.0], [Vector3(57.0, 0, 0), -PI * 0.5, 66.0], [Vector3(0, 0, 38.6), PI, 100.0]]:
		var q := QuadMesh.new(); q.size = Vector2(d[2], 0.95); var m2: ShaderMaterial = lm.duplicate(); m2.set_shader_parameter("tekrar", roundf(float(d[2]) / 30.0)); var i: MeshInstance3D = _ekle(q, m2); i.position = (d[0] as Vector3) + Vector3(0, 0.5, 0); i.rotation.y = d[1]
		var b := BoxMesh.new(); b.size = Vector3(d[2], 1.05, 0.25); var k: MeshInstance3D = _ekle(b, _mat(Color("15181c"))); k.position = (d[0] as Vector3) + Vector3(0, 0.5, 0) - Vector3(sin(float(d[1])), 0, cos_(float(d[1]))) * 0.14; k.rotation.y = d[1]
func _kale(s: float) -> void:
	var bm: StandardMaterial3D = _mat(Color("f7f8f8"), 0.35); var x: float = s * Top.L
	for z: float in [-Top.KG, Top.KG]:
		var c := CylinderMesh.new(); c.top_radius = 0.06; c.bottom_radius = 0.06; c.height = Top.KY + 0.06; c.radial_segments = 12; var i: MeshInstance3D = _ekle(c, bm, true); i.position = Vector3(x, c.height * 0.5, z)
	var u := CylinderMesh.new(); u.top_radius = 0.06; u.bottom_radius = 0.06; u.height = Top.KG * 2.0 + 0.12; u.radial_segments = 12; var j: MeshInstance3D = _ekle(u, bm, true); j.position = Vector3(x, Top.KY, 0); j.rotation.x = PI * 0.5
	var st := SurfaceTool.new(); st.begin(Mesh.PRIMITIVE_TRIANGLES); var D: float = Top.DER; var UD: float = D * 0.65; var G: float = Top.KG; var Y: float = Top.KY
	var yuz: Callable = func(a: Vector3, b: Vector3, c: Vector3, d: Vector3, nu: int, nv: int) -> void: ## a-b alt, d-c üst
		var w: float = a.distance_to(b) / 0.13; var h: float = a.distance_to(d) / 0.13
		var P: Callable = func(p: float, q: float) -> Vector3: var e: Vector3 = a.lerp(b, p).lerp(d.lerp(c, p), q); e.y -= 0.07 * sin(p * PI) * sin(q * PI); return e
		for iu: int in nu:
			for iv: int in nv:
				for k: Array in [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]:
					var p: float = float(iu + int(k[0])) / nu; var q: float = float(iv + int(k[1])) / nv; st.set_uv(Vector2(p * w, q * h)); st.add_vertex(P.call(p, q))
	yuz.call(Vector3(x + s * D, 0, -G), Vector3(x + s * D, 0, G), Vector3(x + s * UD, Y, G), Vector3(x + s * UD, Y, -G), 20, 8)
	yuz.call(Vector3(x + s * UD, Y, -G), Vector3(x + s * UD, Y, G), Vector3(x, Y, G), Vector3(x, Y, -G), 20, 4)
	for z: float in [-G, G]: yuz.call(Vector3(x, 0, z), Vector3(x + s * D, 0, z), Vector3(x + s * UD, Y, z), Vector3(x, Y, z), 5, 7)
	st.generate_normals(); var m := ShaderMaterial.new(); m.shader = load("res://golge/ag.gdshader"); m.set_shader_parameter("dalga", 0.0); aglar.append(m); _ekle(st.commit(), m)
	for z: float in [-G, G]:
		var c3 := CylinderMesh.new(); c3.top_radius = 0.025; c3.bottom_radius = 0.025; c3.height = Vector2(D - UD, Y).length(); c3.radial_segments = 6; var k3: MeshInstance3D = _ekle(c3, _mat(Color("8d959c"))); k3.position = Vector3(x + s * (D + UD) * 0.5, Y * 0.5, z); k3.rotation.z = s * atan2(D - UD, Y)
