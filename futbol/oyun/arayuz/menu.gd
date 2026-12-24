class_name Menu extends Control
## Ana menü, takım seçimi, duraklatma ve istatistik ekranları (yazan: Claude)
signal basla(ev: int, dep: int, sure: float, zor: float)
signal vitrin(takim: int)
signal devam
signal cik
signal ikinci
var ev: int = 0; var dep: int = 1; var sure_i: int = 1; var zor_i: int = 1
const SURE: Array[float] = [120.0, 180.0, 300.0, 420.0]
const ZOR: Array = [["Kolay", 0.45], ["Orta", 0.8], ["Zor", 1.05]]
var _g: Control
func _ready() -> void:
	set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT); process_mode = Node.PROCESS_MODE_ALWAYS; mouse_filter = Control.MOUSE_FILTER_IGNORE
func temizle() -> void:
	if _g: _g.queue_free()
	_g = Control.new(); _g.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT); _g.mouse_filter = Control.MOUSE_FILTER_IGNORE; add_child(_g)
func _sol(gen: float) -> VBoxContainer:
	temizle(); var p := PanelContainer.new(); var s: StyleBoxFlat = Tema.yuzey(Color(Tema.GECE, 0.93), 0, 44); s.content_margin_left = 70; p.add_theme_stylebox_override("panel", s); p.set_anchors_and_offsets_preset(Control.PRESET_LEFT_WIDE); p.custom_minimum_size = Vector2(gen, 0); _g.add_child(p)
	var v := VBoxContainer.new(); v.alignment = BoxContainer.ALIGNMENT_CENTER; v.add_theme_constant_override("separation", 12); p.add_child(v); return v
func ana() -> void:
	var v: VBoxContainer = _sol(500.0); v.add_child(Tema.yazi("EFSANE YOLU", 66, Tema.KEMIK, true)); v.add_child(Tema.yazi("Toprak sahadan zirveye", 22, Tema.SOLUK)); v.add_child(_bosluk(18))
	v.add_child(Tema.dugme("Hızlı Maç", secim, true, 30)); 
	for a: Array in [["Ana Lig", "Takımını kur, transfer yap. Hazırlanıyor."], ["Efsane Ol", "Hikâyen toprak sahada başlıyor. Hazırlanıyor."]]:
		var b: Button = Tema.dugme(a[0], func() -> void: pass, false, 28); b.disabled = true; v.add_child(b); v.add_child(Tema.yazi(a[1], 17, Tema.SOLUK))
	v.add_child(_bosluk(6)); var sb: Button = Tema.dugme("Ses: açık" if Ses.acik else "Ses: kapalı", func() -> void: Ses.acik = not Ses.acik; ana(), false, 22); v.add_child(sb); v.add_child(Tema.yazi("Test sürümü 0.1", 15, Tema.SOLUK)); vitrin.emit(ev)
func _bosluk(h: float) -> Control:
	var c := Control.new(); c.custom_minimum_size = Vector2(0, h); return c
func _sec(v: VBoxContainer, bas: String, deger: String, alt: String, renk: Color, az: Callable, art: Callable) -> void:
	v.add_child(Tema.yazi(bas, 17, Tema.SOLUK)); var h := HBoxContainer.new(); h.add_theme_constant_override("separation", 10); v.add_child(h)
	var a: Button = Tema.dugme("<", az); a.custom_minimum_size = Vector2(66, 66); h.add_child(a); var p := PanelContainer.new(); p.size_flags_horizontal = Control.SIZE_EXPAND_FILL; var s: StyleBoxFlat = Tema.yuzey(Tema.PETROL, 8, 16); s.border_color = renk; s.border_width_left = 8 if renk.a > 0.0 else 0; p.add_theme_stylebox_override("panel", s); h.add_child(p)
	var k := VBoxContainer.new(); k.alignment = BoxContainer.ALIGNMENT_CENTER; k.add_theme_constant_override("separation", -2); p.add_child(k); k.add_child(Tema.yazi(deger, 25, Tema.KEMIK, true))
	if alt != "": k.add_child(Tema.yazi(alt, 16, Tema.SOLUK))
	var b: Button = Tema.dugme(">", art); b.custom_minimum_size = Vector2(66, 66); h.add_child(b)
func secim() -> void:
	var v: VBoxContainer = _sol(560.0); v.add_theme_constant_override("separation", 8); v.add_child(Tema.yazi("Hızlı Maç", 44, Tema.KEMIK, true)); var n: int = Takimlar.L.size()
	_sec(v, "Senin takımın", Takimlar.L[ev]["ad"], "Güç %d" % int(Takimlar.L[ev]["guc"]), Color(String(Takimlar.L[ev]["renk1"])), func() -> void: ev = (ev + n - 1) % n; ev = (ev + n - 1) % n if ev == dep else ev; secim(), func() -> void: ev = (ev + 1) % n; ev = (ev + 1) % n if ev == dep else ev; secim())
	_sec(v, "Rakip", Takimlar.L[dep]["ad"], "Güç %d" % int(Takimlar.L[dep]["guc"]), Color(String(Takimlar.L[dep]["renk1"])), func() -> void: dep = (dep + n - 1) % n; dep = (dep + n - 1) % n if dep == ev else dep; secim(), func() -> void: dep = (dep + 1) % n; dep = (dep + 1) % n if dep == ev else dep; secim())
	_sec(v, "Maç süresi", "%d dakika" % int(SURE[sure_i] * 2.0 / 60.0), "", Color.TRANSPARENT, func() -> void: sure_i = maxi(0, sure_i - 1); secim(), func() -> void: sure_i = mini(3, sure_i + 1); secim())
	_sec(v, "Zorluk", ZOR[zor_i][0], "", Color.TRANSPARENT, func() -> void: zor_i = maxi(0, zor_i - 1); secim(), func() -> void: zor_i = mini(2, zor_i + 1); secim())
	v.add_child(_bosluk(4)); var h := HBoxContainer.new(); h.add_theme_constant_override("separation", 10); v.add_child(h); var g: Button = Tema.dugme("Geri", ana); g.custom_minimum_size.x = 130; h.add_child(g); var b: Button = Tema.dugme("Maça çık", func() -> void: basla.emit(ev, dep, SURE[sure_i], float(ZOR[zor_i][1])), true, 30); b.size_flags_horizontal = Control.SIZE_EXPAND_FILL; h.add_child(b); vitrin.emit(ev)
func _orta(gen: float) -> VBoxContainer:
	temizle(); var k := ColorRect.new(); k.color = Color(0.02, 0.07, 0.07, 0.6); k.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT); _g.add_child(k); var c := CenterContainer.new(); c.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT); _g.add_child(c); var p := PanelContainer.new(); p.custom_minimum_size = Vector2(gen, 0); p.add_theme_stylebox_override("panel", Tema.yuzey(Tema.GECE, 14, 34)); c.add_child(p); var v := VBoxContainer.new(); v.add_theme_constant_override("separation", 10); p.add_child(v); return v
func dur() -> void:
	var v: VBoxContainer = _orta(440.0); v.add_child(Tema.yazi("Maç durdu", 40, Tema.KEMIK, true)); v.add_child(Tema.dugme("Devam et", func() -> void: devam.emit(), true)); v.add_child(Tema.dugme("Ses: açık" if Ses.acik else "Ses: kapalı", func() -> void: Ses.acik = not Ses.acik; dur())); v.add_child(Tema.dugme("Maçtan çık", func() -> void: cik.emit()))
func ozet(m: Mac, bitti: bool) -> void:
	var v: VBoxContainer = _orta(660.0); var a: Dictionary = Takimlar.L[ev]; var b: Dictionary = Takimlar.L[dep]; var bas: Label = Tema.yazi("Maç sonu" if bitti else "Devre arası", 22, Tema.SAFRAN, true); bas.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER; v.add_child(bas)
	var s: Label = Tema.yazi("%s  %d - %d  %s" % [a["ad"], m.skor[0], m.skor[1], b["ad"]], 34, Tema.KEMIK, true); s.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER; v.add_child(s); v.add_child(_bosluk(4))
	var tt: float = maxf(0.1, m.top_sahip_t[0] + m.top_sahip_t[1]); var o0: int = int(round(m.top_sahip_t[0] / tt * 100.0)); var i0: Dictionary = m.ist[0]; var i1: Dictionary = m.ist[1]
	var yz: Callable = func(i: Dictionary) -> String: return "%%%d" % int(100.0 * float(i["pasok"]) / maxf(1.0, float(i["pas"])))
	for r: Array in [["Topla oynama", "%%%d" % o0, "%%%d" % (100 - o0)], ["Şut (isabetli)", "%d (%d)" % [i0["sut"], i0["isabet"]], "%d (%d)" % [i1["sut"], i1["isabet"]]], ["Pas isabeti", yz.call(i0), yz.call(i1)], ["Kurtarış", str(i0["kurtaris"]), str(i1["kurtaris"])], ["Korner", str(i0["korner"]), str(i1["korner"])], ["Faul", str(i0["faul"]), str(i1["faul"])], ["Sarı / kırmızı", "%d / %d" % [i0["sari"], i0["kirmizi"]], "%d / %d" % [i1["sari"], i1["kirmizi"]]]]:
		var h := HBoxContainer.new(); v.add_child(h); var l1: Label = Tema.yazi(r[1], 22, Tema.KEMIK, true); l1.custom_minimum_size.x = 120; h.add_child(l1); var l2: Label = Tema.yazi(r[0], 19, Tema.SOLUK); l2.size_flags_horizontal = Control.SIZE_EXPAND_FILL; l2.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER; h.add_child(l2); var l3: Label = Tema.yazi(r[2], 22, Tema.KEMIK, true); l3.custom_minimum_size.x = 120; l3.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT; h.add_child(l3)
	v.add_child(_bosluk(4))
	if bitti: v.add_child(Tema.dugme("Yeniden oyna", func() -> void: basla.emit(ev, dep, SURE[sure_i], float(ZOR[zor_i][1])), true)); v.add_child(Tema.dugme("Ana menü", func() -> void: cik.emit()))
	else: v.add_child(Tema.dugme("İkinci yarı", func() -> void: ikinci.emit(), true))
