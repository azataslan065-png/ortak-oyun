class_name Top extends Node3D
## Top fiziği: yuvarlanma, sekme, hava direnci, falso, direkler ve ağ (yazan: Claude)
const R: float = 0.11
const L: float = 52.5
const KG: float = 3.66
const KY: float = 2.44
const DER: float = 1.9
var hiz: Vector3 = Vector3.ZERO
var falso: float = 0.0
var agda: bool = false
var direk_an: float = 0.0
var ag_vurus: Vector3 = Vector3.INF
var gorsel: Node3D
func _ready() -> void:
	gorsel = Node3D.new(); add_child(gorsel); gorsel.scale = Vector3.ONE * 1.42
	var sah: Node = (load("res://varlik/top.glb") as PackedScene).instantiate()
	var kay: MeshInstance3D = sah.find_children("*", "MeshInstance3D", true, false)[0] ## dosyada birkaç top var, ilki kullanılır
	var k: AABB = kay.mesh.get_aabb(); var r0: float = k.size.x * 0.5
	var g := MeshInstance3D.new(); g.mesh = kay.mesh; g.scale = Vector3.ONE * (R / r0); g.position = -k.get_center() * (R / r0); g.lod_bias = 4.0; gorsel.add_child(g)
	var e: BaseMaterial3D = kay.mesh.surface_get_material(0) as BaseMaterial3D
	e.metallic = 0.0; e.metallic_texture = null; e.roughness = 0.5; e.roughness_texture = null; e.albedo_color = Color(1.7, 1.7, 1.7); e.emission_enabled = true; e.emission = Color(1, 1, 1); e.emission_texture = e.albedo_texture; e.emission_operator = BaseMaterial3D.EMISSION_OP_MULTIPLY; e.emission_energy_multiplier = 0.45
	sah.free()
	position.y = R
func adim(dt: float) -> void:
	direk_an = maxf(0.0, direk_an - dt)
	var v: float = hiz.length()
	if position.y > R + 0.015 or hiz.y > 0.25:
		hiz.y -= 9.81 * dt
		hiz -= hiz * v * 0.0125 * dt
		hiz += Vector3(-hiz.z, 0.0, hiz.x) * falso * dt
		falso *= 1.0 - 0.35 * dt
	else:
		hiz.y = 0.0
		var h: float = maxf(0.0, v - (1.5 + v * 0.10) * dt)
		hiz = hiz * (h / v) if v > 0.001 else Vector3.ZERO
		hiz += Vector3(-hiz.z, 0.0, hiz.x) * falso * 0.3 * dt; falso *= 1.0 - 2.0 * dt
	var once: Vector3 = position
	position += hiz * dt
	if position.y < R:
		position.y = R
		if hiz.y < -0.9:
			if hiz.y < -3.0: Ses.cal("sek", clampf(-20.0 - hiz.y * 1.2, -20.0, -6.0), randf_range(0.92, 1.08))
			hiz.y = -hiz.y * 0.56; hiz.x *= 0.84; hiz.z *= 0.84
		else: hiz.y = 0.0
	if not agda: _direkler(once)
	else: _ag_ici(dt)
	_don(dt)
func _direkler(_once: Vector3) -> void:
	var s: float = signf(position.x)
	if absf(absf(position.x) - L) > 0.5: return
	for z: float in [-KG, KG]:
		if position.y < KY + 0.06:
			var d := Vector3(position.x - s * L, 0.0, position.z - z); var m: float = d.length()
			if m < R + 0.06 and m > 0.0001: _sek(d / m, R + 0.06 - m)
	if absf(position.z) < KG + 0.06:
		var e := Vector3(position.x - s * L, position.y - KY, 0.0); var n: float = e.length()
		if n < R + 0.06 and n > 0.0001: _sek(e / n, R + 0.06 - n)
func _sek(n: Vector3, ic: float) -> void:
	position += n * ic
	var k: float = hiz.dot(n)
	if k < 0.0:
		if direk_an <= 0.0 and k < -2.0: Ses.cal("direk", clampf(-14.0 - k * 0.6, -14.0, 0.0)); direk_an = 0.5
		hiz = (hiz - n * k * 1.62) * 0.92
func _ag_ici(dt: float) -> void:
	var s: float = signf(position.x); var arka: float = L + DER * (1.0 - 0.35 * clampf(position.y / KY, 0.0, 1.0))
	if absf(position.x) > arka - R:
		if ag_vurus == Vector3.INF or hiz.length() > 6.0: ag_vurus = position
		position.x = s * (arka - R); hiz.x = -hiz.x * 0.12; hiz.y *= 0.5; hiz.z *= 0.4
	if absf(position.x) < L + 0.15 and hiz.x * s < 0.0: hiz.x = 0.0
	if absf(position.z) > KG - R: position.z = signf(position.z) * (KG - R); hiz.z = -hiz.z * 0.1
	if position.y > KY - R: position.y = KY - R; hiz.y = -absf(hiz.y) * 0.1
	hiz *= 1.0 - 1.2 * dt
func _don(dt: float) -> void:
	var y := Vector3(hiz.x, 0.0, hiz.z); var m: float = y.length()
	if m > 0.05: gorsel.global_basis = (Basis(Vector3(y.z, 0.0, -y.x) / m, m * dt / R) * gorsel.global_basis).orthonormalized().scaled(Vector3.ONE * 1.42)
## t saniye sonraki yaklaşık yer (yuvarlanma + uçuş)
func tahmin(t: float) -> Vector3:
	var p: Vector3 = position; var v: Vector3 = hiz
	if p.y > R + 0.05 or v.y > 0.5:
		var ti: float = (v.y + sqrt(maxf(0.0, v.y * v.y + 19.62 * (p.y - R)))) / 9.81
		if t < ti: return Vector3(p.x + v.x * t * 0.96, p.y + v.y * t - 4.905 * t * t, p.z + v.z * t * 0.96)
		p = Vector3(p.x + v.x * ti * 0.94, R, p.z + v.z * ti * 0.94); v = Vector3(v.x, 0.0, v.z) * 0.72; t -= ti
	v.y = 0.0; var h: float = v.length()
	if h < 0.05: return p
	var a: float = 1.5 + h * 0.07; var ts: float = minf(t, h / a)
	return p + v / h * (h * ts - 0.5 * a * ts * ts)
