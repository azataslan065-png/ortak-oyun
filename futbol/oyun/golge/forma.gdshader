shader_type spatial;
render_mode cull_disabled, diffuse_burley;
uniform sampler2D doku : source_color, filter_linear_mipmap;
uniform sampler2D kabarti : hint_normal, filter_linear_mipmap;
uniform sampler2D rakam : filter_linear_mipmap;
uniform vec3 renk1 : source_color = vec3(0.7,0.1,0.15);
uniform vec3 renk2 : source_color = vec3(1.0);
uniform vec3 sort_renk : source_color = vec3(1.0);
uniform vec3 corap_renk : source_color = vec3(0.7,0.1,0.15);
uniform vec3 krampon : source_color = vec3(0.06);
uniform vec3 krampon2 : source_color = vec3(0.85,1.0,0.2);
uniform vec3 yazi : source_color = vec3(1.0);
uniform int numara = 10;
uniform int desen = 0;
varying vec2 yer;
varying vec2 bolge;
void vertex(){ yer = UV2; bolge = COLOR.rg; }
float hane(int d, vec2 p){ if(p.x<0.0||p.x>1.0||p.y<0.0||p.y>1.0) return 0.0; return texture(rakam, vec2((float(d)+p.x)/10.0, 1.0-p.y)).r; }
float sayi(vec2 p, float h){ // p: orta nokta, h: boy
	float w=h*0.62; if(numara<10) return hane(numara, vec2(p.x/w+0.5, p.y/h+0.5));
	return max(hane(numara/10, vec2(p.x/w+1.0, p.y/h+0.5)), hane(numara%10, vec2(p.x/w, p.y/h+0.5))); }
void fragment(){
	vec3 t=texture(doku,UV).rgb; float k=clamp(t.g/max(t.r+t.g,0.02),0.0,1.0); k=smoothstep(0.35,0.65,k); float isik=clamp(max(t.r,t.g)*1.05,0.35,1.0);
	vec3 a=renk1,b=renk2; float arka=step(0.5,bolge.g);
	if(bolge.r>0.83){
		if(desen==1) a=mix(renk1,renk2,smoothstep(0.42,0.46,abs(fract(yer.x*7.0)-0.5)*2.0)*step(abs(yer.x),0.2));
		if(desen==2) a=mix(renk1,renk2,step(abs(yer.y-1.27),0.055));
		if(desen==3) a=mix(renk1,renk2,smoothstep(0.0,0.02,0.05-abs(yer.x*0.8+(yer.y-1.25))));
		if(arka>0.5){ a=mix(a, renk1, step(length((yer-vec2(0.0,1.24))/vec2(0.16,0.17)),1.0)*float(desen>0)); a=mix(a,yazi,sayi(vec2(-yer.x,yer.y-1.24),0.25)); }
		else a=mix(a,yazi,sayi(vec2(yer.x+0.085,yer.y-1.335),0.07));
	} else if(bolge.r>0.5){ a=sort_renk; b=mix(sort_renk,renk1,0.8); }
	else if(bolge.r>0.16){ a=corap_renk; b=renk2; a=mix(a,b,step(0.425,yer.y)); }
	else { a=krampon; b=krampon2; }
	ALBEDO=mix(a,b,k)*isik; NORMAL_MAP=texture(kabarti,UV).rgb; NORMAL_MAP_DEPTH=0.7; ROUGHNESS=bolge.r<0.16?0.45:0.82; SPECULAR=0.35;
}
