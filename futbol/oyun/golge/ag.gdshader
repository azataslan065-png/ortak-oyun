shader_type spatial;
render_mode cull_disabled, shadows_disabled;
uniform float dalga = 0.0; uniform vec3 nokta = vec3(0.0);
varying vec3 d;
void vertex(){ d=VERTEX; float u=distance(VERTEX,nokta); VERTEX+=NORMAL*sin(u*4.0-TIME*22.0)*exp(-u*0.9)*dalga*0.28; }
void fragment(){ vec2 q=UV; vec2 g=abs(fract(q)-0.5); vec2 f=fwidth(q); float k=max(smoothstep(0.5-0.045-f.x,0.5-0.045,g.x),smoothstep(0.5-0.045-f.y,0.5-0.045,g.y)); ALBEDO=vec3(0.92); ALPHA=clamp(k*0.75,0.0,1.0)*mix(1.0,0.45,clamp(max(f.x,f.y)*1.6,0.0,1.0)); }
