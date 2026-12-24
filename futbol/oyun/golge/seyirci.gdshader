shader_type spatial;
render_mode unshaded, cull_disabled, shadows_disabled;
uniform sampler2D doku : source_color, filter_linear_mipmap;
uniform float cosku = 0.0;
uniform float isik = 1.0;
varying flat vec4 v; varying flat vec3 r;
void vertex(){ v=INSTANCE_CUSTOM; r=COLOR.rgb; float z=TIME*(5.0+v.y*4.0)+v.z*30.0; float k=step(v.w,cosku); VERTEX.y+=abs(sin(z))*0.22*k+sin(TIME*1.2+v.z*9.0)*0.012; }
void fragment(){ float k=step(v.w,cosku*0.9+0.03*step(0.5,fract(TIME*0.13+v.y))); vec2 u=vec2((floor(v.x*7.99)+UV.x)/8.0,(UV.y+k)*0.5); vec4 t=texture(doku,u); if(t.a<0.5) discard;
	float beyaz=smoothstep(0.62,0.8,min(t.r,min(t.g,t.b))); ALBEDO=mix(t.rgb,r*t.rgb,beyaz)*isik; }
