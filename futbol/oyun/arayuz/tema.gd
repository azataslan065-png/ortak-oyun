class_name Tema extends RefCounted
## Renkler ve hazır parçalar (yazan: Claude)
const GECE := Color("0b2323")
const PETROL := Color("123a3a")
const KEMIK := Color("f3efe3")
const SAFRAN := Color("ffb52e")
const KIZIL := Color("d2372f")
const SOLUK := Color("9fb5b0")
static var _k: Font
static func kalin() -> Font:
	if _k == null:
		var f := FontVariation.new(); f.base_font = load("res://varlik/kalin.ttf"); _k = f
	return _k
static func yuzey(c: Color, r: int = 10, p: int = 14, ken: Color = Color(0, 0, 0, 0), kw: int = 0) -> StyleBoxFlat:
	var s := StyleBoxFlat.new(); s.bg_color = c; s.set_corner_radius_all(r); s.content_margin_left = p; s.content_margin_right = p; s.content_margin_top = p * 0.6; s.content_margin_bottom = p * 0.6; s.border_color = ken; s.set_border_width_all(kw); return s
static func yazi(m: String, b: int, c: Color = KEMIK, kal: bool = false) -> Label:
	var l := Label.new(); l.text = m; l.add_theme_font_size_override("font_size", b); l.add_theme_color_override("font_color", c)
	if kal: l.add_theme_font_override("font", kalin())
	return l
static func dugme(m: String, is_: Callable, ana: bool = false, b: int = 26) -> Button:
	var d := Button.new(); d.text = m; d.focus_mode = Control.FOCUS_NONE; d.custom_minimum_size = Vector2(0, 62); d.add_theme_font_override("font", kalin()); d.add_theme_font_size_override("font_size", b)
	var c: Color = SAFRAN if ana else PETROL; var y: Color = GECE if ana else KEMIK
	d.add_theme_stylebox_override("normal", yuzey(c, 8, 22)); d.add_theme_stylebox_override("hover", yuzey(c.lightened(0.05), 8, 22)); d.add_theme_stylebox_override("pressed", yuzey(c.darkened(0.18), 8, 22)); d.add_theme_stylebox_override("disabled", yuzey(Color(PETROL, 0.55), 8, 22))
	for k: String in ["font_color", "font_hover_color", "font_pressed_color"]: d.add_theme_color_override(k, y)
	d.add_theme_color_override("font_disabled_color", Color(SOLUK, 0.7)); d.pressed.connect(func() -> void: Ses.cal("tik", -8.0); is_.call()); return d
