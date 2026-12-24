extends Node
## Maç ve menü sesleri (yazan: Claude)
var _s: Dictionary = {}
var _hav: Array[AudioStreamPlayer] = []
var _i: int = 0
var ugultu: AudioStreamPlayer
var acik: bool = true
var hedef_db: float = -60.0
func _ready() -> void:
	process_mode = Node.PROCESS_MODE_ALWAYS
	for ad: String in ["pas","sut","sek","kay","direk","ag","tik","duduk","duduk_kisa","duduk_son","gol","oov","heyecan","alkis","ugultu"]:
		_s[ad] = load("res://ses/%s.wav" % ad)
	var u: AudioStreamWAV = _s["ugultu"]
	u.loop_mode = AudioStreamWAV.LOOP_FORWARD; u.loop_begin = 0; u.loop_end = int(u.get_length() * u.mix_rate)
	for i: int in 14:
		var p := AudioStreamPlayer.new(); add_child(p); _hav.append(p)
	ugultu = AudioStreamPlayer.new(); ugultu.stream = u; ugultu.volume_db = -60.0; add_child(ugultu)
func cal(ad: String, db: float = 0.0, ton: float = 1.0) -> void:
	if not acik: return
	var p: AudioStreamPlayer = _hav[_i]; _i = (_i + 1) % _hav.size()
	p.stream = _s[ad]; p.volume_db = db; p.pitch_scale = ton; p.play()
func tribun(db: float) -> void:
	hedef_db = db
	if db > -50.0 and not ugultu.playing: ugultu.play()
func _process(dt: float) -> void:
	ugultu.volume_db = lerpf(ugultu.volume_db, hedef_db if acik else -60.0, minf(1.0, dt * 1.6))
	if ugultu.volume_db < -55.0 and hedef_db < -50.0 and ugultu.playing: ugultu.stop()
