// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// The library every moving picture uses, and how one picture turns into the next
// ---------- generation styles: the picture behind the words ----------
// Every style is one small shader. Uniforms: T time, B beat, E energy, L bass, N beats so far, D drop,
// Z a number per song, a b c the three song colors, q the spectrum, M mouse, P last click.
var GenLib = `precision highp float;
uniform vec2 R,M; uniform float T,B,E,L,N,Z,D,q[16]; uniform vec3 a,b,c,P;
#define TAU 6.2831853
float h1(float n){ return fract(sin(n*127.1+3.7)*43758.5453); }
float h2(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
vec2 h22(vec2 p){ float n=h2(p); return vec2(n,h2(p+n+17.3)); }
float ns(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+vec2(1.,1.)),f.x),f.y); }
float fb(vec2 p){ float s=0.,k=.5; for(int i=0;i<5;i++){ s+=k*ns(p); p=mat2(1.6,1.2,-1.2,1.6)*p; k*=.5; } return s; }
float f3(vec2 p){ float s=0.,k=.55; for(int i=0;i<3;i++){ s+=k*ns(p); p=mat2(1.6,1.2,-1.2,1.6)*p; k*=.5; } return s; }
mat2 rt(float x){ float s=sin(x),k=cos(x); return mat2(k,-s,s,k); }
float ln(vec2 p,vec2 x,vec2 y){ vec2 d=y-x; return length(p-x-d*clamp(dot(p-x,d)/dot(d,d),0.,1.)); }
float bx(vec2 p,vec2 s){ vec2 d=abs(p)-s; return length(max(d,0.))+min(max(d.x,d.y),0.); }
float sm(float x,float y,float v){ v=clamp((v-x)/(y-x),0.,1.); return v*v*(3.-2.*v); }
float pw2(float x){ return x*x; }
float eq(float x){ x=clamp(x,0.,.999)*15.; float i=floor(x),f=fract(x),A=0.,C=0.; for(int j=0;j<16;j++){ float w=float(j); if(w==i)A=q[j]; if(w==i+1.)C=q[j]; } return mix(A,C,f); }
vec3 pal(float x){ x=fract(x)*3.; return x<1.?mix(a,b,x):x<2.?mix(b,c,x-1.):mix(c,a,x-2.); }
float st(vec2 p,float s,float w){ p*=s; vec2 i=floor(p),f=fract(p)-.5; float n=h2(i); f-=(h22(i+3.1)-.5)*.7; return step(.7,n)*sm(.1,0.,length(f))*(.6+.4*sin(T*w+n*40.)); }
float ct(vec2 u){ return sm(.05,1.35,length(u*vec2(.6,1.))); }
vec3 gy(vec3 x){ return vec3(dot(x,vec3(.3,.59,.11))); }
`;
var GenEnd = `
void main(){
  vec2 u=(gl_FragCoord.xy*2.-R)/R.y; float d=length(u-P.xy);
  u+=normalize(u-P.xy+.001)*sin(d*30.-P.z*18.)*.09*exp(-P.z*1.5)*exp(-abs(d-P.z*1.8)*4.);
  u-=M*.07; u/=1.+B*.03+D*.08;
  vec3 o=S(u); o+=c*D*.12+mix(a,b,.5+.5*sin(u.x*1.1+T*.13))*LF*exp(-dot(u*vec2(.5,.85),u*vec2(.5,.85)));
  gl_FragColor=vec4(o+(h2(gl_FragCoord.xy+T)-.5)*.012,1.);
}`;
// how one style turns into the next
var GenMix = `precision highp float;
uniform sampler2D x,y; uniform vec2 R; uniform float k,w,Z; uniform vec3 a,c;
float h2(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float ns(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+vec2(1.,1.)),f.x),f.y); }
float fb(vec2 p){ float s=0.,m=.5; for(int i=0;i<4;i++){ s+=m*ns(p); p*=2.03; m*=.5; } return s/.94; }
vec3 X(vec2 v){ return texture2D(x,clamp(v,.001,.999)).rgb; } vec3 Y(vec2 v){ return texture2D(y,clamp(v,.001,.999)).rgb; }
void main(){
  vec2 v=gl_FragCoord.xy/R, u=(v-.5)*vec2(R.x/R.y,1.); float s=k*k*(3.-2.*k); vec3 o;
  if(w<1.5){ o=mix(X((v-.5)/(1.+s*.07)+.5),Y((v-.5)/(1.07-s*.07)+.5),s); }
  else if(w<2.5){ float n=fb(u*3.2+Z)*.62+length(u)*.5; float e=s*1.55-.2; float m=smoothstep(e+.1,e-.1,n); o=mix(X(v),Y(v),m); }
  else if(w<3.5){ float d=length(u), e=s*1.35-.1; float m=smoothstep(e+.06,e-.06,d); o=mix(X((v-.5)*(1.-.05*s)+.5),Y(v),m)+c*.22*exp(-abs(d-e)*18.)*sin(k*3.14); }
  else if(w<4.5){ float d=u.x*.8+u.y*.45+(fb(u*2.+Z)-.5)*.25, e=s*2.6-1.3; o=mix(X(v),Y(v),smoothstep(e+.16,e-.16,d)); }
  else if(w<5.5){ vec3 p=vec3(0.),r=vec3(0.); for(int i=0;i<9;i++){ float f=float(i)/8.; p+=X((v-.5)/(1.+s*(.35+f*.5))+.5); r+=Y((v-.5)*(1.+(1.-s)*(.15+f*.45))+.5); } o=mix(p/9.,r/9.,smoothstep(.25,.75,k)); }
  else if(w<6.5){ float n=floor(v.x*14.), e=clamp(s*1.7-n/14.*.7,0.,1.); o=fract(v.x*14.)<e?Y(v):X(v+vec2(0.,e*.05)); }
  else if(w<7.5){ float t=floor(k*14.), n=h2(vec2(floor(v.y*22.),t)), g=sin(k*3.14); vec2 j=vec2((n-.5)*.34*g*step(.45,n),0.); float m=step(h2(vec2(floor(v.y*22.),3.)),s);
    o=mix(vec3(X(v+j+vec2(.012*g,0.)).r,X(v+j).g,X(v+j-vec2(.012*g,0.)).b),vec3(Y(v+j+vec2(.012*g,0.)).r,Y(v+j).g,Y(v+j-vec2(.012*g,0.)).b),m); }
  else if(w<8.5){ float n=ns(vec2(u.x*7.,Z))*.55+ns(vec2(u.x*23.,Z))*.12, e=s*1.75-.45; float m=smoothstep(.0,.03,(e+n*.7)-(1.-v.y)); o=mix(X(v+vec2(0.,(1.-m)*s*.12*n)),Y(v),m); }
  else if(w<9.5){ float d=length(u), e=s*1.5, r=sin((d-e)*46.)*.028*exp(-abs(d-e)*7.)*sin(k*3.14); vec2 j=normalize(u+.0001)*r; o=mix(X(v+j),Y(v+j),smoothstep(e+.12,e-.12,d)); }
  else if(w<10.5){ float n=fb(u*4.+Z), e=s*1.25-.12, m=smoothstep(e+.012,e-.012,n); o=mix(X(v),Y(v),m)+(a*1.3+vec3(.5,.22,.02))*exp(-abs(n-e)*34.)*step(.001,k)*sin(k*3.14); }
  else if(w<11.5){ float e=1.-pow(1.-s,1.6); vec2 j=vec2(e,0.); o=v.x<1.-e?X(v+j*.55):Y(v-vec2(1.-e,0.)*.55); float d=abs(v.x-(1.-e)); o*=1.-.5*exp(-d*22.)*step(v.x,1.-e)*(1.-s*.6); }
  else { float g=sin(k*3.14)*.05; o=mix(vec3(X(v+vec2(g,0.)).r,X(v).g,X(v-vec2(g,0.)).b),vec3(Y(v+vec2(g,0.)).r,Y(v).g,Y(v-vec2(g,0.)).b),s); }
  gl_FragColor=vec4(o,1.);
}`;
// a little light in the room for the pictures that are mostly black
var PictureLift = {
  warpstars: 0.13,
  silk: 0.11,
  contour: 0.12,
  circuit: 0.1,
  scope: 0.11,
  rainglass: 0.08,
  strobe: 0.05,
  laser: 0.08,
  kaleido: 0.06,
  rainy: 0.08,
  lanterns: 0.05,
  ledwall: 0.04,
  speakers: 0.08,
  gears: 0.07,
};
var GenFx = ["soft", "ink", "iris", "sweep", "zoom", "blinds", "glitch", "melt", "ripple", "burn", "slide", "prism"];
var makeGen;
var Styles = {};
var Sty = (id, n, o, glsl) => (Styles[id] = Object.assign({ id, n: n.replace(/ [A-Z](?=[a-z])/g, (c) => c.toLowerCase()), glsl }, o));
