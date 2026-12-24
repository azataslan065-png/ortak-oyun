shader_type spatial;
render_mode unshaded;
uniform sampler2D yazi : source_color, filter_linear_mipmap, repeat_enable;
uniform float tekrar = 4.0;
void fragment(){ vec3 c=texture(yazi,vec2(fract(UV.x*tekrar-TIME*0.05),UV.y)).rgb; ALBEDO=c*1.25; }
