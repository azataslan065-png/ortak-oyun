shader_type spatial;
render_mode diffuse_lambert;
uniform sampler2D gurultu : repeat_enable, filter_linear_mipmap_anisotropic;
varying vec2 p;
void vertex(){ p=VERTEX.xz; }
float cizgi(float d, float w){ float f=fwidth(d)*0.75; return 1.0-smoothstep(w-f,w+f,abs(d)); }
float kutu(vec2 q, vec2 m){ vec2 d=abs(q)-m; return max(d.x,d.y); }
void fragment(){
	vec3 a=vec3(0.030,0.105,0.014), b=vec3(0.045,0.145,0.020);
	float s=smoothstep(-0.06,0.06,sin((p.x)*3.14159/5.25)); vec3 c=mix(a,b,s);
	float n=texture(gurultu,p*0.031).r, n2=texture(gurultu,p*0.21).r, n3=texture(gurultu,p*1.1).r;
	c*=0.78+0.25*n+0.2*n2+0.22*n3;
	float asin=smoothstep(7.0,1.0,length((abs(p)-vec2(49.0,0.0))*vec2(0.9,0.75)))*smoothstep(0.35,0.75,n2); c=mix(c,vec3(0.12,0.10,0.045),asin*0.35);
	float l=0.0; vec2 q=abs(p); float w=0.06;
	float ic=step(kutu(p,vec2(52.56,34.06)),0.0);
	l=max(l,cizgi(kutu(p,vec2(52.5,34.0)),w)); l=max(l,cizgi(p.x,w)*ic); l=max(l,cizgi(length(p)-9.15,w)); l=max(l,1.0-smoothstep(0.16,0.2,length(p)));
	l=max(l,cizgi(kutu(vec2(q.x-52.5+8.25,p.y),vec2(8.25,20.16)),w)*ic); l=max(l,cizgi(kutu(vec2(q.x-52.5+2.75,p.y),vec2(2.75,9.16)),w)*ic);
	vec2 pn=vec2(q.x-41.5,p.y); l=max(l,1.0-smoothstep(0.13,0.17,length(pn))); l=max(l,cizgi(length(pn)-9.15,w)*step(q.x,36.0));
	l=max(l,cizgi(length(q-vec2(52.5,34.0))-1.0,w)*ic);
	c=mix(c,vec3(0.62,0.66,0.60),l*(0.8+0.15*n3));
	if(q.x>56.5||q.y>38.0) c=mix(vec3(0.16,0.17,0.17),vec3(0.2,0.21,0.21),n2);
	ALBEDO=c; ROUGHNESS=0.92; SPECULAR=0.15;
}
