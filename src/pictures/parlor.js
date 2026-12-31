// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// A picture for songs that play after closing time: a checkered floor under lamps that flicker
Sty(
  "parlor",
  "Checkered Parlor",
  {
    g: "haunt",
    m: "eerie halloween dark midnight fierce storm hyper",
    no: "gospel country reggae latin classic kids",
    e: [0.05, 1],
    fx: "glitch",
  },
  `
float fk(float i){ float t=floor(T*11.),s=floor(T*.6+i*.37); return 1.-.75*step(.72,h1(s+i*9.))*step(.45,h1(t+i*3.)); }
vec3 S(vec2 u){ float hz=-.2,g=0.; for(int i=0;i<3;i++){ float f=float(i); g+=fk(f)*exp(-pw2((u.x-(f-1.)*1.05)*1.5)); }
  vec3 o; if(u.y<hz){ float z=.42/(hz-u.y+.03); vec2 p=vec2(u.x*z*1.5,z*1.5+T*.12),k=abs(fract(p*.5)-.5)*2.,w=vec2(.02+z*z*.012,.03+z*z*.03); vec2 s=clamp((k-.5)/w,-1.,1.); float ck=.5+.5*s.x*s.y; ck=mix(ck,.5,sm(5.,11.,z)); o=mix(vec3(.012,.01,.016),vec3(.36,.345,.31),ck)*(.18+.8*g)*exp(-z*.09)*(1.+.25*B); o+=a*.10*exp(-pw2(u.x*.8))*ck/(1.+z*.5); }
  else { float h=u.y-hz; o=mix(vec3(.05,.075,.08),vec3(.015,.02,.026),sm(0.,1.1,h)); vec2 t=abs(fract(u*vec2(4.,7.))-.5); o*=.8+.2*step(t.x,.47)*step(t.y,.45);
    if(h<.16){ vec2 q=floor(vec2(u.x,h)*12.5); o=mix(vec3(.02),vec3(.3,.285,.255),mod(q.x+q.y,2.)); } o+=a*.35*(sm(.012,.0,abs(h-.175))+sm(.012,.0,abs(h-.008))); o*=.3+.95*g; }
  for(int i=0;i<3;i++){ float f=float(i),k=fk(f); vec2 p=u-vec2((f-1.)*1.05+.02*sin(T*.7+f*2.),.72); float w=.05+max(0.,-p.y)*.52; o+=vec3(1.,.86,.6)*k*.1*step(p.y,0.)*sm(w,w*.35,abs(p.x))*exp(p.y*1.5); o=mix(o,a*.32,step(abs(p.y-.05),.05)*step(abs(p.x),.13-(p.y)*.9)); o+=vec3(1.,.9,.68)*k*(sm(.05,.02,length(p*vec2(1.,1.8)))*.8+.05/(.12+length(p)*3.)); }
  return o*(.62+.4*ct(u)); }`,
);
