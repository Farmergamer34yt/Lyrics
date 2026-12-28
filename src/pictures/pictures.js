// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Moving pictures behind the words. One entry each
// --- neon, clubs and machines ---
Sty(
  "neonroad",
  "Neon Road",
  { g: "synth edm kpop", m: "retro midnight hyper euphoric", e: [0.35, 1], fx: "sweep" },
  `
vec3 S(vec2 u){ float y=-.2; vec3 o;
 if(u.y>y){ float v=(u.y-y)/1.2; o=mix(mix(b,a,.5)*.42,vec3(.02,.01,.06),pow(min(v*1.4,1.),.6)); o+=vec3(.8)*st(u+3.,9.,2.)*sm(.15,.7,v);
  vec2 s=u-vec2(0.,.2); float d=length(s), cut=step(.16+.5*sm(.28,-.42,s.y),fract(s.y*9.-T*.12));
  o=mix(o,mix(a,mix(c,vec3(1.,.9,.6),.5),sm(-.4,.4,s.y)),sm(.46,.452,d)*max(cut,step(.2,s.y))*.8); o+=a*.26*exp(-max(d-.45,0.)*5.)*(1.+B*.8);
  float m=.06+.36*ns(vec2(u.x*2.2+9.+Z,1.))*sm(.3,1.35,abs(u.x))+.05*ns(vec2(u.x*9.,4.)), e=u.y-y-m;
  o=mix(o,vec3(.015,.005,.04)+a*.05,sm(.004,-.004,e)); o+=a*.8*exp(-abs(e)*90.)+b*.14*exp(e*14.)*step(e,0.);
 } else { float z=.36/(y-u.y+.012); vec2 g=abs(fract(vec2(u.x*z*.9+.5,z*1.1+T*1.5))-.5); float w=.012*z+.02, l=max(sm(.5-w*1.6,.5,g.x),sm(.5-w*1.8,.5,g.y)), f=exp(-z*.16);
  o=vec3(.02,.006,.05)+a*l*f*(.7+B*.6)+b*.2*exp(-(y-u.y)*9.)+mix(a,c,.5)*.25*exp(-abs(u.x)*2.4)*f; }
 return o; }`,
);
Sty(
  "laser",
  "Laser Hall",
  { g: "edm bass kpop", m: "hyper party euphoric", e: [0.6, 1], fx: "zoom" },
  `
vec3 S(vec2 u){ vec3 o=mix(vec3(.01,.01,.03),b*.07,sm(1.,-1.,u.y)); float hz=.35+.7*f3(u*1.6+vec2(T*.12,-T*.05));
 for(int i=0;i<6;i++){ float f=float(i),x=(f-2.5)*.62; vec2 d=u-vec2(x,1.08); float an=atan(d.x,-d.y),r=length(d); vec3 k=pal(f*.17+floor(N/8.)*.33);
  float w=sin(T*.5+f*1.3+floor(N*.25)*2.1)*.55;
  for(int j=0;j<3;j++){ float t=an-w-(float(j)-1.)*.17*(1.+.5*sin(T*.3+f)); o+=k*(exp(-abs(t)*r*190.)*1.2+exp(-abs(t)*r*26.)*.18)*hz*(.5+B*.7); }
  o+=k*.02/(r*r*6.+.02); }
 return (o+mix(a,b,.5)*.16*exp(-(u.y+1.)*3.)*(1.+B))*(.7+.3*E); }`,
);
Sty(
  "ringtunnel",
  "Hex Tunnel",
  { g: "edm bass synth", m: "hyper cosmic midnight", e: [0.55, 1], fx: "zoom" },
  `
vec3 S(vec2 u){ u*=rt(sin(T*.12)*.4); vec2 w=abs(u); float r=max(w.x*.866+w.y*.5,w.y)+.02,z=.55/r+T*1.1,an=atan(u.y,u.x)/TAU+.5;
 float g=floor(z*2.),f=fract(z*2.),s=floor(an*6.),n=h2(vec2(g,s)+Z); vec3 o=pal(n+g*.05)*.09;
 o+=pal(g*.11)*step(.62,n)*(.35+.35*sin(T*2.+n*30.)+.6*B)*sm(0.,.15,f)*sm(1.,.6,f);
 o+=pal(g*.06+.3)*exp(-abs(f-.03)*26.)*.9; o+=a*.25*exp(-(.5-abs(fract(an*6.)-.5))*r*70.);
 return o*sm(.06,.8,r)*(1.+.2*B); }`,
);
Sty(
  "circuit",
  "Circuit",
  { g: "edm bass lofi", m: "midnight dark hyper", e: [0.3, 0.8], fx: "glitch" },
  `
vec3 S(vec2 u){ vec2 p=u*2.7+vec2(T*.07,T*.03); vec3 o=mix(vec3(.004,.012,.02),mix(a,b,.5)*.1,.5-.5*u.y);
 for(int k=0;k<2;k++){ float K=float(k),W=1./(1.+K*1.4); vec2 q=p*(1.+K*1.1)+K*7.3,i=floor(q),f=q-i-.5; float n=h2(i+Z),fl=fract(n*9.)<.5?-1.:1.; vec2 pd=i+.5+(abs(f.x)>abs(f.y)?vec2(sign(f.x)*.5,0.):vec2(0.,sign(f.y)*.5)); float pn=h2(floor(pd*2.+.5)+Z); f.x*=fl; vec3 e=k==0?a:b;
  if(n>.9&&k==0){ float d=bx(f,vec2(.24))-.03,lg=abs(fract((abs(f.x)>abs(f.y)?f.y:f.x)*9.)-.5); o+=e*.5*sm(.12,.0,lg-.12)*step(.27,max(abs(f.x),abs(f.y)))*step(max(abs(f.x),abs(f.y)),.4)*step(min(abs(f.x),abs(f.y)),.24); o=mix(o,mix(e*.12,vec3(.01,.02,.03),.6),sm(.006,-.006,d)); o+=e*(.75*sm(.012,.002,abs(d))+.5*c*exp(-dot(f,f)*60.)*(.35+B)); continue; }
  float s=f.x+f.y,g=f.x-f.y,d=min(abs(s-.5),abs(s+.5))*.707,d2=abs(min(abs(s-.62),abs(s+.62))*.707); float pu=fract(n*3.+floor(N)*.13+T*.3-g*.42-(i.x+i.y)*.21),pu2=fract(pu+.37); o+=e*(sm(.02,.008,d)*.34+sm(.014,.005,d2)*.14)*W; o+=mix(e,c,.6)*(exp(-d*34.)*pow(1.-pu,10.)*(1.3+B)+sm(.02,.004,d2)*pow(1.-pu2,14.)*.7)*W;
  float nd=length(q-pd); o+=e*(sm(.012,.004,abs(nd-.05))*.8+sm(.03,.02,nd)*.5)*step(.6,pn)*W; }
 return o*(.5+.62*ct(u)); }`,
);
Sty(
  "ledwall",
  "Spectrum Wall",
  { g: "edm kpop pop hiphop", m: "hyper party euphoric", e: [0.55, 1], fx: "blinds" },
  `
vec3 S(vec2 u){ vec2 g=u*17.,i=floor(g)+.5,f=fract(g)-.5; float x=abs(i.x)/(17.*R.x/R.y),v=eq(x),y=abs(i.y)/17.,on=step(1.02-v*.82-B*.05,y);
 float d=sm(.42,.34,max(abs(f.x),abs(f.y))); vec3 k=pal(x*.8+T*.03+y*.3); vec3 o=vec3(.012,.012,.02)+k*.05*d;
 o+=k*d*on*(.35+.8*y); float cap=step(abs(y-(1.02-v*.82-B*.05)),.045); return o+vec3(1.)*d*cap*.55; }`,
);
Sty(
  "leaks",
  "Light Leaks",
  { g: "pop indie rnb kpop soul", m: "uplifting summer romantic sweet nostalgic euphoric", e: [0.2, 0.8], fx: "sweep" },
  `
vec3 S(vec2 u){ vec2 p=rt(.5)*u; vec3 o=mix(b*.1,a*.12,.5+.5*u.y)+.01;
 for(int i=0;i<5;i++){ float f=float(i),x=sin(T*(.11+f*.03)+f*2.4+Z)*1.7,w=.18+.16*sin(f*3.+T*.17); float g=exp(-pw2((p.x-x)/w))*(.35+.65*f3(p*vec2(.6,1.3)+f*9.+T*.06)); o+=pal(f*.23+p.y*.12)*g*(.42+.25*B); }
 o+=vec3(1.,.85,.6)*.5*exp(-length(u-vec2(1.5,.9))*2.4); return o*(.5+.6*ct(u)); }`,
);
Sty(
  "chrome",
  "Liquid Chrome",
  { g: "kpop pop hiphop bass rnb", m: "midnight hyper cosmic", e: [0.35, 0.95], fx: "ripple" },
  `
float H(vec2 p){ p+=.7*vec2(ns(p*1.1+T*.12),ns(p*1.1+7.-T*.1)); return f3(p*.8+T*.05); }
vec3 S(vec2 u){ vec2 p=u*1.05+Z; float e=.04,h=H(p); vec2 n=vec2(H(p+vec2(e,0.))-h,H(p+vec2(0.,e))-h)/e; float r=n.y*1.5+n.x*.8+h*1.4,m=.5+.5*sin(r*6.5);
 vec3 o=mix(vec3(.015,.018,.035),vec3(.8,.85,.95),pow(m,3.)*.8); o=mix(o,o*mix(a,b,sm(-.8,.8,n.x*2.))*1.2,.7); o+=c*pow(m,20.)*.7*(1.+B); return o*(.2+.8*ct(u)); }`,
);
Sty(
  "glitchfeed",
  "Broken Signal",
  { g: "bass edm hiphop punk", m: "hyper fierce dark eerie", e: [0.5, 1], fx: "glitch" },
  `
vec3 S(vec2 u){ float t=floor(T*6.),w=floor(u.y*14.),j=h2(vec2(w,t)); vec2 p=u+vec2(j>.86?(h2(vec2(w,t+3.))-.5)*.9*(.4+B):0.,0.); vec3 o=vec3(.01,.01,.018);
 o+=a*sm(.42,.8,f3(p*vec2(1.4,2.6)+vec2(T*.15-.06-.08*B,-T*.1)))*.5; o+=b*sm(.42,.8,f3(p*vec2(1.4,2.6)+vec2(T*.15,-T*.1)))*.4; o+=c*sm(.42,.8,f3(p*vec2(1.4,2.6)+vec2(T*.15+.06+.08*B,-T*.1)))*.5;
 vec2 k=floor(p*vec2(9.,16.)); float n=h2(k+t); o+=pal(n*3.)*step(.975-.03*B,n)*.8; o*=.82+.18*sin(u.y*R.y*.9); return (o+.07*exp(-abs(fract(u.y*.5-T*.17)-.5)*24.))*(.45+.7*ct(u)); }`,
);
Sty(
  "scope",
  "Old Screen",
  { g: "lofi synth indie edm", m: "retro nostalgic midnight eerie", e: [0.15, 0.7], fx: "blinds" },
  `
vec3 S(vec2 u){ vec2 p=u*(1.+.045*dot(u,u)); vec3 g=mod(floor(Z),2.)<1.?vec3(.3,1.,.52):vec3(1.,.68,.24); g=mix(g,c,.12); vec3 o=g*.035;
 for(int i=0;i<3;i++){ float f=float(i),y=(f-1.)*.72,am=(.1+.16*eq(.1+f*.25)+.06*B); float v=y+am*sin(p.x*(3.+f*2.1)+T*(2.+f))*sin(p.x*1.3-T*.9+f)+am*.35*sin(p.x*17.+T*6.); float d=abs(p.y-v); o+=g*(exp(-d*110.)*1.25+exp(-d*11.)*.24)*(f==1.?.4:1.); }
 vec2 q=abs(fract(p*5.)-.5); o+=g*.045*max(sm(.485,.5,q.x),sm(.485,.5,q.y)); o*=.72+.28*sin(p.y*R.y*.75); o+=g*.05*exp(-abs(fract(p.y*.4+T*.11)-.5)*16.); return o*sm(1.35,.9,abs(p.y)*1.12)*sm(1.12,.98,abs(p.x)/(R.x/R.y)); }`,
);
Sty(
  "holo",
  "Hologram Foil",
  { g: "kpop pop bass edm", m: "euphoric sweet cosmic ethereal party", e: [0.4, 1], fx: "prism" },
  `
vec3 S(vec2 u){ vec2 p=u*1.3; float n=f3(p*1.2+T*.06),w=p.x*.9+p.y*1.4+n*2.2+T*.12; vec3 r=.5+.5*cos(TAU*(w*.42+vec3(0.,.33,.67))); r=mix(r,pal(w*.3),.5);
 float f=pow(.5+.5*sin(w*5.+n*6.),5.); vec3 o=r*(.2+.72*f)*(.72+.35*B); vec2 g=floor(p*42.); float s=h2(g); o+=r*step(.985,s)*pow(.5+.5*sin(T*3.+s*90.+w*4.),8.)*1.1; return o*(.35+.75*ct(u)); }`,
);
Sty(
  "slime",
  "Toxic Slime",
  { g: "bass edm hiphop", m: "hyper fierce eerie halloween", e: [0.5, 1], fx: "melt" },
  `
float F(vec2 u){ float f=0.; for(int i=0;i<9;i++){ float n=float(i); vec2 q=vec2(sin(T*(.2+n*.03)+n*2.3)*1.5,cos(T*(.17+n*.02)+n*1.9)*.95); f+=(.055+.03*sin(n*7.))*(1.+B*.25)/(dot(u-q,u-q)+.012); } return f; }
vec3 S(vec2 u){ float f=F(u),e=.02; vec2 n=vec2(F(u+vec2(e,0.))-f,F(u+vec2(0.,e))-f); vec3 k=mix(vec3(.42,1.,.16),c,.16),o=k*.035+b*.07*(.5-.5*u.y); float m=sm(.95,1.08,f);
 vec3 N3=normalize(vec3(-n*3.2,.6)); float l=max(dot(N3,normalize(vec3(.4,.7,.6))),0.); vec3 s=k*(.16+.55*l)+vec3(1.)*pow(l,26.)*.9+mix(k,c,.5)*pw2(1.-N3.z)*.55; o=mix(o,s,m); o+=k*.3*exp(-abs(f-1.)*7.)*(1.-m); return o*(.4+.7*ct(u)); }`,
);
Sty(
  "strobe",
  "Strobe Room",
  { g: "edm bass", m: "hyper fierce party", e: [0.75, 1], fx: "glitch" },
  `
vec3 S(vec2 u){ float k=pow(B,1.3),fl=-.5,dp=max(0.,fl-u.y); vec2 w=u; bool rf=u.y<fl; if(rf){ w.y=fl+dp*(1.1+.5*dp); w.x=u.x/(1.+.35*dp)+.006*sin(16.*log(dp*7.+.3)-T*1.4)*(.4+3.*dp); }
 vec3 o=mix(mix(a,b,.5)*.075,vec3(.006,.006,.014),sm(-.7,1.,w.y)); float s=mod(floor(N),4.),X=w.x*4.6,c0=floor(X)+.5;
 for(int j=-2;j<=2;j++){ float i=c0+float(j),m=abs(i),on=s<1.?step(.5,fract(floor(i)*.5+.25)):s<2.?sm(1.6,.4,abs(m-mod(floor(N*2.),5.)*1.7)):s<3.?step(.52,h1(i*3.+floor(N*4.))):1.; vec3 h=pal(floor(m)*.11+floor(N/8.)*.33); float l=.05+on*(.24+1.05*k),d=bx(vec2((X-i)/4.6,w.y-.14),vec2(.005,.44))-.005; o+=mix(h,vec3(1.),.62)*sm(.007,-.002,d)*l*1.15+h*(.017/(d+.018)*exp(-d*2.4))*l; }
 o+=mix(a,c,.5)*.05*sm(.012,.0,abs(w.y-.62))+vec3(.05)*sm(.004,.0,abs(w.y-.62)); float hz=.62+.7*ns(u*vec2(1.6,2.4)+vec2(T*.12,-T*.05)); if(rf) o=o*(.5*exp(-dp*2.2))*(.7+.5*ns(vec2(u.x*5.,dp*60.)))+mix(a,b,.5)*.02*k; return o*hz*(.46+.6*ct(u)); }`,
);
// --- streets and night ---
Sty(
  "brick",
  "Brick Wall",
  { g: "hiphop punk rock rnb", m: "fierce party hyper midnight dark", e: [0.35, 1], fx: "slide" },
  `
vec3 S(vec2 u){ vec2 p=(u+vec2(T*.02,0.))*vec2(3.2,6.4); float r=floor(p.y); p.x+=mod(r,2.)*.5; vec2 i=vec2(floor(p.x),r),f=fract(p); float e=min(min(f.x,1.-f.x)*2.,min(f.y,1.-f.y)),m=sm(.04,.11,e),n=h2(i),g=fb(u*9.);
 vec3 k=mix(vec3(.21,.105,.085),vec3(.34,.18,.135),n)*(.65+.6*g); k=mix(vec3(.06,.055,.06),k,m)*(.82+.3*sm(0.,.3,f.y)*m);
 for(int j=0;j<3;j++){ float w=float(j); vec2 q=vec2(sin(w*2.4+Z)*1.3,cos(w*1.7+Z)*.6); float d=length((u-q)*vec2(.75,1.2))+(f3(u*2.3+w*7.)-.5)*.9; k=mix(k,(j==0?a:j==1?b:c)*(.5+.4*g),sm(.62,.22,d)*.68*(.7+.3*m)); }
 float l1=exp(-pw2(length(u-vec2(sin(T*.35)*1.15,.35+.2*cos(T*.27)))*1.2)),l2=exp(-pw2(length(u-vec2(-sin(T*.28+1.)*1.25,-.35))*1.35));
 return k*(.2+1.2*l1*(.75+.5*B)+l2*.85*mix(vec3(1.),b,.4)); }`,
);
Sty(
  "nightcity",
  "Night City",
  { g: "hiphop rnb synth lofi pop jazz", m: "midnight chill lonely sensual dark party", e: [0.15, 0.8], fx: "soft" },
  `
vec3 sky(vec2 u){ vec3 o=mix(mix(a,b,.35)*.5+vec3(.02,.01,.03),vec3(.01,.011,.045),pow(clamp((u.y+.62)/1.35,0.,1.),.55)); o+=st(u+5.,8.,1.5)*.5*sm(0.,.8,u.y); float d=length(u-vec2(1.05,.55)); o+=c*.3*exp(-d*4.5)+vec3(1.,.96,.88)*sm(.112,.106,d)*(.8+.12*ns(u*16.)); return o; }
vec3 S(vec2 u){ float g=-.55,dp=max(0.,g-u.y),ph=8.*log(dp*6.+.22)+2.2*ns(vec2(u.x*2.6+T*.2,dp*9.)); vec2 w=u; bool rf=u.y<g; if(rf){ w.y=g+dp*(1.1+.8*dp)+(.003+.04*dp)*sin(ph*1.3+T*1.5); w.x+=(.002+.045*dp)*sin(ph-T*2.)+(.001+.02*dp)*sin(ph*1.9+T*1.4+u.x*5.); } vec3 o=sky(w);
 for(int i=0;i<3;i++){ float f=float(i),sc=6.4-f*1.7,x=w.x*sc+T*(.03+f*.05)+f*13.7,id=floor(x),fx=x-id,n=h2(vec2(id,f+Z)),n2=h1(id*1.7+f*5.); float ht=g+.16+(.78-f*.24)*n*(.7+.3*n2); float in1=abs(fx-.5); float tp=n2>.62?.1*step(in1,.26)+.07*step(in1,.12):n2>.42?.13*(n2>.52?fx:1.-fx):0.; if(n>.74) tp+=.2*sm(.022,.0,in1)*step(.0,.1); float q=step(w.y,ht+tp*(1.-.2*f))*step(in1,.485);
  vec3 k=mix(mix(mix(a,b,.4)*.34,vec3(.05,.04,.09),.5),vec3(.012,.012,.026),.3+f*.34)*(1.+.25*step(fx,.5)); vec2 wp=vec2(fx*(6.+2.*mod(id,3.)),(w.y-g)*(46.-f*11.)),wi=floor(wp),wf=wp-wi; float fr=h2(vec2(wi.y,id+f*7.)),on=step(.66-.3*step(.86,fr),h2(wi+id*7.+f*3.))*step(.24,wf.x)*step(wf.x,.76)*step(.3,wf.y)*step(wf.y,.78)*step(w.y,ht-.02)*step(in1,.43);
  k+=mix(mix(vec3(1.,.74,.42),vec3(.7,.86,1.),step(.8,n2)),pal(n2),.25)*on*(.2+f*.24)*(.8+.2*h2(wi+3.)); k+=mix(a,b,.4)*(.16-.03*f)*exp(-(w.y-g)*5.); o=mix(o,k,q); if(n>.74) o+=vec3(1.,.16,.16)*.00006/(pw2((fx-.5)/sc)+pw2(w.y-ht-tp*(1.-.2*f))+.00007)*(.25+.75*step(.5,fract(T*.6+n2)))*step(in1,.3); }
 for(int i=0;i<6;i++){ float f=float(i),v=mod(f,2.)*2.-1.,x=(fract(h1(f)+T*(.05+.04*h1(f+4.))*(1.+E))*2.-1.)*2.1*v; vec2 d=w-vec2(x,g+.018+.012*mod(f,2.)); o+=(v>0.?vec3(1.,.12,.08):vec3(1.,.95,.8))*(.0012/(d.x*d.x*.35+d.y*d.y*9.+.0006))*.35; }
 if(rf) o=o*mix(vec3(.5,.52,.62),mix(a,b,.5),.18)*(.55+.75*ns(vec2(u.x*3.4,ph*1.5-T*1.2)))*exp(-dp*1.5)+mix(a,b,.5)*.02; return o; }`,
);
Sty(
  "smoke",
  "Smoke and Lights",
  { g: "hiphop rnb jazz rock metal", m: "dark sensual midnight fierce eerie", e: [0.1, 0.8], fx: "ink" },
  `
vec3 S(vec2 u){ vec2 p=u*1.1; vec2 q=vec2(fb(p+vec2(T*.05,-T*.09)),fb(p+vec2(5.2-T*.04,1.3))); float f=fb(p+1.7*q+vec2(0.,-T*.07)); f=sm(.25,.95,f);
 float l=exp(-length(u-vec2(-1.5,-.1))*1.05),r=exp(-length(u-vec2(1.5,.2))*1.05); return vec3(.012)+f*(a*l*1.05+b*r*1.05)*(1.+.35*B)+f*f*vec3(.05)+c*.1*f*exp(-length(u-vec2(0.,1.))*1.4); }`,
);
Sty(
  "goldleaf",
  "Black and Gold",
  { g: "hiphop rnb jazz classic latin", m: "sensual midnight party fierce", e: [0.2, 0.9], fx: "burn" },
  `
vec3 S(vec2 u){ vec2 p=u*1.15+Z; vec2 w=vec2(f3(p+T*.02),f3(p+4.-T*.02)); float v=0.; for(int i=0;i<3;i++){ float f=float(i); float n=abs(fb(p*(1.+f*.8)+w*1.6+f*5.)-.5); v+=sm(.03/(1.+f*.5),0.,n)*(1.-f*.28); }
 float m=fb(p*3.+w*2.); vec3 o=vec3(.018,.017,.02)+vec3(.05,.047,.055)*m; vec3 g=mix(vec3(1.,.74,.3),c,.18); float s=.45+.55*sin(u.x*2.4+u.y*3.6-T*.8+w.x*5.); o+=g*v*(.28+.6*pow(max(s,0.),3.)+.35*B); o+=g*step(.994,h2(floor(u*110.)))*pow(.5+.5*sin(T*2.+h2(floor(u*110.)+2.)*60.),6.)*.8; return o*(.5+.65*ct(u)); }`,
);
Sty(
  "flashbulbs",
  "Flashbulbs",
  { g: "hiphop pop kpop rnb", m: "party hyper fierce euphoric", e: [0.6, 1], fx: "prism" },
  `
vec3 h3(float n){ vec3 p=fract(vec3(n+1.)*vec3(.1031,.1030,.0973)); p+=dot(p,p.yzx+33.33); return fract((p.xxy+p.yzz)*p.zyx); }
vec3 S(vec2 u){ float hz=f3(u*1.7+vec2(T*.1,0.)); vec3 o=mix(mix(a,b,.5+.4*sin(u.x*1.2))*.42,vec3(.014,.012,.03),sm(-1.,.8,u.y))*(.62+.6*hz); for(int i=0;i<4;i++){ float f=float(i),x0=(f-1.5)*1.05,an=atan(u.x-x0,1.15-u.y)-.35*sin(T*.4+f*1.9); o+=pal(f*.29)*.3*exp(-an*an*90.)*sm(-1.1,1.,u.y)*(.5+.5*B)*(.6+.5*hz); } float lit=0.;
 for(int i=0;i<12;i++){ float f=float(i),t=T*(1.1+.5*fract(f*.618))+fract(f*.414+.3)*9.,p=fract(t); if(p>.8) continue; vec3 h=h3(f*7.+floor(t)); if(h.x<.3-.2*E) continue; float on=exp(-p*6.5); vec2 q=u-vec2((h.y-.5)*3.6,-.5+1.15*h.z); float d=length(q); o+=vec3(.93,.96,1.)*on*(.011/(d*d+.0035)+.0012/(abs(q.x)*abs(q.y)*22.+.0014)*exp(-d*4.5)+.16*exp(-d*3.2)); lit+=on*exp(-d*1.6); }
 if(u.y<-.1) for(int k=0;k<2;k++){ float K=float(k),n=8.2-K*2.4,x=u.x*n+K*.37+.07*sin(T*1.8+K),i=floor(x),f=x-i-.5,m=h2(vec2(i,K)),m2=fract(m*7.); float y=-.63-K*.17+.09*m+.025*B*step(.5,m2); vec2 q=vec2(f+(m2-.5)*.2,(u.y-y)*n); float hd=length(q*vec2(1.12,.92))-.2,sh=bx(q+vec2(0.,3.34),vec2(.15,2.8))-.28; float d=min(min(hd,sh),bx(q+vec2(0.,.24),vec2(.05,.12))-.02);
  if(m>.5){ float sd=m2>.5?1.:-1.; vec2 e=vec2(sd*.36,-.18),hnd=vec2(sd*(.2+.1*m2),.5+.25*m2); d=min(d,min(ln(q,vec2(sd*.42,-.75),e)-.075,ln(q,e,hnd)-.06)); if(m>.72) d=min(d,bx(q-hnd-vec2(0.,.1),vec2(.075,.13))-.02); } vec3 bd=vec3(.012,.01,.018)*(1.6-K*.5)+mix(a,b,.5)*(.13-.03*K)*lit*sm(-.1,.0,d); o=mix(o,bd,sm(.02,-.02,d)); if(m>.72){ float sd=m2>.5?1.:-1.; vec2 e=q-vec2(sd*(.2+.1*m2),.6+.25*m2); o=mix(o,mix(vec3(.75,.88,1.),c,.25)*.55,sm(.01,-.01,bx(e,vec2(.055,.1)))); } }
 return o; }`,
);
Sty(
  "fastlane",
  "Fast Lane",
  { g: "hiphop synth edm rock metal bass", m: "fierce hyper midnight dark storm", e: [0.6, 1], fx: "zoom" },
  `
vec3 S(vec2 u){ float cv=sin(T*.21)*.35,hz=.08; vec2 p=u; vec3 o=mix(mix(a,b,.5)*.3,vec3(.008,.008,.03),sm(hz-.05,.95,u.y)); float sp=T*(3.2+E*2.);
 if(p.y<hz){ float z=.32/(hz-p.y+.004); float x=(p.x-cv*(.02*z))*z; vec3 r=vec3(.024,.024,.032)*(1.+.5*ns(vec2(x*14.,z*22.+sp*22.)));
  float dash=step(.45,fract(z*.55+sp*.55)); r+=vec3(.95,.9,.75)*sm(.05,.02,abs(abs(x)-.55))*dash*exp(-z*.12)*.75; r+=vec3(.9)*sm(.05,.02,abs(abs(x)-1.75))*exp(-z*.12)*.5; r=mix(r,vec3(.012,.014,.012),step(1.9,abs(x))); r+=(x<0.?vec3(1.,.96,.85):vec3(1.,.1,.06))*exp(-abs(abs(x)-1.15)*7.)*exp(-z*.09)*(.16+.22*pow(.5+.5*sin(z*1.4+(x<0.?1.:-.4)*sp*4.),4.)); o=r+mix(a,b,.5)*.22*exp(-(hz-p.y)*9.); }
 else { float bh=.03+.13*h2(vec2(floor((u.x-cv*.2)*17.),3.))*exp(-abs(u.x)*.35),e=u.y-hz-bh; vec3 k=vec3(.01,.01,.022); vec2 w=fract(vec2((u.x-cv*.2)*17.*4.,u.y*60.)); k+=vec3(1.,.8,.5)*step(.62,h2(floor(vec2((u.x-cv*.2)*17.*4.,u.y*60.))))*step(.3,w.x)*step(.3,w.y)*.4; o=mix(o,k,sm(.003,-.003,e)); o+=a*.3*exp(-max(e,0.)*6.)*step(0.,e); }
 for(int i=0;i<6;i++){ float f=float(i),k=fract(h1(f)+T*(.55+.4*E)),z=mix(9.,.35,k*k); for(int s=0;s<2;s++){ float g=s==0?-1.:1.; vec2 q=vec2(g*2.3/z+cv*.02*z/z,hz-.32/z+1.55/z); float d=length((u-q)*vec2(1.,1.+.0*z)); o+=mix(vec3(1.,.82,.55),c,.25)*.0016/(d*d*z*.35+.0009/z)*sm(0.,.2,k)*.3; } }
 float an=atan(u.y-hz,u.x); o+=vec3(.7,.8,1.)*pow(ns(vec2(an*42.,T*9.)),14.)*sm(.45,1.6,length(u))*(.5+E)*1.1; return o*(1.+.12*B); }`,
);
Sty(
  "neonsign",
  "Neon Signs",
  { g: "synth jazz rnb latin pop", m: "midnight sensual retro party lonely", e: [0.2, 0.8], fx: "prism" },
  `
float tube(float d){ return exp(-abs(d)*130.)+exp(-abs(d)*15.)*.22; }
vec3 S(vec2 u){ vec2 p=u*vec2(3.4,8.),i=floor(p); p.x+=mod(i.y,2.)*.5; vec2 f=fract(p); float e=min(min(f.x,1.-f.x)*2.,min(f.y,1.-f.y)),m=sm(.03,.12,e); vec3 o=mix(vec3(.02),vec3(.055,.045,.05),m)*(.7+.5*fb(u*7.)); vec3 g=vec3(0.);
 float fl=step(.06,fract(sin(floor(T*9.))*43.))*.9+.1; vec2 q=u-vec2(-1.28,.42); g+=a*tube(length(q)-.24)*fl; g+=c*tube(ln(q,vec2(0.,0.),.17*vec2(sin(T*.3),cos(T*.3)))); g+=c*tube(ln(q,vec2(0.,0.),.11*vec2(sin(T*1.8),cos(T*1.8))));
 q=u-vec2(1.3,.38); g+=b*tube(bx(q,vec2(.2,.27))-.03); float w=.1*sin(q.x*14.+T*3.); g+=c*tube(q.y-w)*sm(.2,.165,abs(q.x));
 q=u-vec2(1.22,-.5); float hx=max(abs(q.x)*.866+abs(q.y)*.5,abs(q.y)); g+=a*tube(hx-.2); g+=b*tube(hx-.12*(1.+.25*B)); q=u-vec2(-1.25,-.52); q.x=abs(q.x); g+=b*(tube(ln(q,vec2(0.,.12),vec2(.25,-.105)))+tube(ln(q,vec2(0.,.02),vec2(.25,-.205))));
 g+=mix(a,b,.5)*tube(u.y+.93)*.8; g+=mix(b,c,.5)*tube(u.y-.93)*.8; float fa=exp(-length(u-vec2(-1.28,.42))*1.7),fb2=exp(-length(u-vec2(1.3,.3))*1.7),fc=exp(-length(u-vec2(1.2,-.5))*1.9); o+=o*(a*fa+b*fb2+a*fc)*7.; return o+g*(.8+.35*B); }`,
);
// --- loud and on stage ---
Sty(
  "embers",
  "Embers",
  { g: "rock metal folk latin", m: "fierce dark storm heartbreak anthem", e: [0.3, 1], fx: "burn" },
  `
vec3 S(vec2 u){ vec3 h=mix(vec3(1.,.36,.06),a,.35); float f=fb(vec2(u.x*1.6,u.y*1.1-T*.45)+vec2(0.,f3(u*2.+T*.1)*.8)); float g=sm(.15,-1.15,u.y+f*.35); vec3 o=vec3(.018,.012,.016)+h*g*(.35+.35*f)*(1.+.3*B)+vec3(1.,.75,.35)*pow(g*f*1.5,3.)*.8;
 for(int k=0;k<4;k++){ float K=float(k),s=3.+K*2.2; vec2 p=u*s+vec2(sin(T*.4+K+u.y*1.7)*.35,-T*(.7+.25*K)*(.8+.5*E)); vec2 i=floor(p),q=fract(p)-.5; float n=h2(i+K*31.); q-=(h22(i+K)-.5)*.75; float d=length(q*vec2(1.,.7)); o+=mix(h,vec3(1.,.8,.4),n)*step(.66,n)*exp(-d*d*(140.+K*40.))*(.45+.55*sin(T*5.+n*50.))*sm(1.25,-.7,u.y)*1.3; }
 return o; }`,
);
Sty(
  "lavacrust",
  "Molten Rock",
  { g: "metal rock bass", m: "fierce dark hyper halloween storm", e: [0.55, 1], fx: "burn" },
  `
vec3 S(vec2 u){ vec2 p=u*2.3+vec2(T*.05,T*.03),i=floor(p),f=fract(p); float d1=9.,d2=9.,id=0.; for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 g=vec2(float(x),float(y)),o=h22(i+g); o=.5+.38*sin(T*.25+TAU*o); float d=length(g+o-f); if(d<d1){ d2=d1; d1=d; id=h2(i+g); } else if(d<d2) d2=d; }
 float e=d2-d1+(f3(p*3.)-.5)*.16; vec3 h=mix(vec3(1.,.3,.03),a,.25); float r=fb(p*3.+id*9.); vec3 o=vec3(.05,.042,.045)*(.35+1.1*r)*(.6+.6*id); float k=.75+.25*sin(T*.9+id*20.)+.5*B; o+=h*exp(-max(e,0.)*13.)*k*.85+vec3(1.,.82,.4)*sm(.07,.0,e)*k*.75; return o*(.42+.68*ct(u)); }`,
);
Sty(
  "thunder",
  "Thunderhead",
  { g: "rock metal classic indie bass", m: "storm fierce dark rainy eerie", e: [0.35, 1], fx: "ink" },
  `
vec3 S(vec2 u){ vec2 p=u*vec2(.8,1.5)+vec2(T*.045,0.); float q=fb(p+vec2(0.,T*.03)),f=fb(p+q*1.6+vec2(T*.055,0.)); f=sm(.22,.86,f); float up=sm(-.75,.9,u.y); vec3 lo=mix(vec3(.05,.06,.1),mix(a,b,.6)*.3,.6),hi=mix(vec3(.3,.34,.44),mix(a,b,.55)*.75,.55); vec3 o=mix(lo*.35,hi,f*(.26+.62*up)); o+=mix(a,vec3(.9,.7,.5),.3)*.17*exp(-pw2((u.y+.52)*4.2))*(.55+.6*f);
 for(int k=0;k<2;k++){ float K=float(k),t=T*.55+K*.43,i=floor(t),fr=t-i,n=h1(i+K*17.); if(n>.42){ float x=(h1(i*2.3+K)-.5)*2.9,fl=exp(-fr*6.5)*(.6+.4*step(.5,fract(fr*17.))),dx=(ns(vec2(u.y*3.1,i+K))-.5)*.55+(ns(vec2(u.y*11.,i))-.5)*.14; float d=abs(u.x-x-dx*sm(1.1,.2,u.y)),on=sm(-.62,-.56,u.y); float bx1=x+.24*(n-.6)*4.*(.45-u.y)*step(u.y,.45),d2=abs(u.x-bx1-dx*.8); o+=(vec3(.78,.85,1.)*(.0046/(d+.0025))+b*.022/(d+.05))*fl*on; o+=vec3(.7,.8,1.)*.0016/(d2+.003)*fl*on*step(u.y,.45)*sm(-.4,.1,u.y); o+=mix(b,vec3(.72,.82,1.),.65)*fl*(.12+f)*.6*exp(-abs(u.x-x)*1.1); } }
 float hl=-.66+.05*sin(u.x*1.7+Z)+.03*sin(u.x*4.3)+.012*ns(vec2(u.x*24.,1.)); vec2 tr=(u-vec2(1.02,-.64))*1.3; float tk=sm(.034-.05*tr.y,.024-.05*tr.y,abs(tr.x-.02*sin(tr.y*9.)))*step(-.1,tr.y)*step(tr.y,.34),cr=sm(.02,-.012,min(length((tr-vec2(.02,.43))*vec2(.8,1.12)),length((tr-vec2(-.1,.36))*vec2(.9,1.3))+.05)-.15-.07*ns(tr*13.+3.)-.045*ns(tr*41.)); float sil=max(sm(.006,-.004,u.y-hl),max(tk,cr)); o=mix(o,vec3(.006,.007,.014),sil*.96);
 vec2 rp=vec2((u.x+u.y*.13)*62.,u.y*1.5+T*2.7); float rc=h2(vec2(floor(rp.x),5.)),rn=fract(rp.y+h2(vec2(floor(rp.x),1.))); o+=vec3(.55,.64,.8)*sm(.9,1.,rn)*step(.52,rc)*sm(.5,.2,abs(fract(rp.x)-.5))*.2; return o*(.62+.42*ct(u)); }`,
);
Sty(
  "halftone",
  "Halftone Poster",
  { g: "punk rock indie pop hiphop", m: "fierce hyper anthem party uplifting", e: [0.5, 1], fx: "iris" },
  `
vec3 S(vec2 u){ vec3 k1=a*.2+vec3(.008),k2=mix(a,b,.25+.25*u.y)*.86; vec2 p=rt(.52)*u*19.,i=floor(p)+.5,f=fract(p)-.5; vec2 w=rt(-.52)*(i/19.); float r=length(w*vec2(.72,1.)),v=.05+.62*sm(.35,1.5,r+.18*sin(atan(w.y,w.x)*3.+T*.4)+.12*sin(r*7.-T*1.4))+.1*B*sm(.5,1.4,r); float d=sm(v+.05,v-.03,length(f)); vec3 o=mix(k1,k2,d);
 float s=step(.5,fract(atan(u.y,u.x)/TAU*18.+T*.012)); o*=.86+.14*s; float g=fb(u*24.); return o*(.86+.28*g); }`,
);
Sty(
  "scratch",
  "Scratched Film",
  { g: "punk rock metal indie jazz", m: "eerie dark nostalgic lonely halloween", e: [0.15, 0.8], fx: "melt" },
  `
vec3 S(vec2 u){ float t=floor(T*11.); vec2 j=(vec2(h1(t),h1(t+9.))-.5)*.02; u+=j; float fl=.84+.16*h1(t+3.); float n=fb(u*vec2(1.3,1.)+vec2(0.,t*.013)),g=h2(gl_FragCoord.xy*.7+t); float v=(.1+.32*sm(.3,.85,n)*ct(u))*fl; v+=.075*(g-.5);
 for(int i=0;i<5;i++){ float f=float(i),x=(h1(f*3.+floor(T*(.7+f*.23)))-.5)*3.6+.02*sin(u.y*4.+f); v+=sm(.0035,.0,abs(u.x-x))*step(.35,ns(vec2(u.y*3.,t+f)))*.34; }
 vec2 p=u*5.+t*3.7,i2=floor(p); float dn=h2(i2+t); v+=step(.965,dn)*sm(.16,.04,length(fract(p)-.5-(h22(i2)-.5)*.6))*.55; v*=sm(1.35,.95,length(u*vec2(.62,1.)))*.7+.3; vec3 o=v*mix(vec3(1.,.94,.84),mix(a,c,.5)*1.3,.28); float b1=fb(vec2(u.x*1.4-T*.05,u.y*1.4+t*.01)); o+=vec3(1.,.42,.1)*sm(.62,.9,b1*sm(.7,1.9,abs(u.x)+.3*abs(u.y)))*.9; return o; }`,
);
Sty(
  "stagelights",
  "Stage Lights",
  { g: "rock pop indie country metal soul gospel", m: "anthem euphoric uplifting party romantic", e: [0.45, 1], fx: "sweep" },
  `
vec3 S(vec2 u){ vec3 o=mix(vec3(.012,.01,.022),mix(a,b,.5)*.1,sm(.9,-1.,u.y)); float hz=.45+.6*f3(u*vec2(1.3,1.8)+vec2(T*.09,-T*.05));
 for(int i=0;i<7;i++){ float f=float(i),x=(f-3.)*.56; vec2 s=vec2(x,.96),d=u-s; float an=atan(d.x,-d.y),r=length(d),w=sin(T*.42+f*.9)*.34-x*.24; vec3 k=pal(f*.14+floor(N/16.)*.33); float t=an-w; o+=k*exp(-pw2(t/(.105+.02*B)))*exp(-r*.62)*hz*(.62+.42*B)*step(d.y,0.); o+=mix(k,vec3(1.),.6)*(.0011/(r*r+.0009))*(.55+.5*B); float gx=w; vec2 e=vec2(x+sin(gx)*1.75,-.9); o+=k*.16*exp(-pw2(length((u-e)*vec2(1.,3.4))*2.6)); }
 float tr=min(abs(u.y-.985),abs(u.y-.915)); float zz=abs(fract(u.x*7.)-.5)*.14+.915; o=mix(o,vec3(.05,.05,.062),sm(.009,.005,min(tr,abs(u.y-zz)*.7))*step(.9,u.y)); return o; }`,
);
Sty(
  "speakers",
  "Speaker Stack",
  { g: "hiphop reggae bass edm rock", m: "party hyper fierce anthem", e: [0.55, 1], fx: "ripple" },
  `
float cone(vec2 p,float r,out float l){ float d=length(p)/r; l=max(0.,dot(normalize(p+.0001),vec2(-.5,.8))); return d; }
vec3 S(vec2 u){ vec3 o=vec3(.014,.013,.018); float A=R.x/R.y; vec2 p=vec2(abs(u.x)-A+.42,u.y); float box=bx(p,vec2(.4,1.2)); vec3 wd=vec3(.055,.05,.056)*(.8+.35*ns(p*vec2(60.,5.))); float l;
 if(box<0.){ o=wd; for(int i=0;i<2;i++){ float y=i==0?-.42:.48,r=i==0?.35:.27; vec2 q=p-vec2(0.,y); float pu=1.-.07*B*(i==0?1.:.6); float d=cone(q,r*pu,l); if(d<1.12){ vec3 k=vec3(.02); k=mix(k,vec3(.13)*(.4+l),sm(1.12,1.08,d)); k=mix(k,vec3(.035)*(.6+1.5*l*sm(1.,.4,d)),sm(1.,.97,d)); k+=vec3(.09)*l*(.5+.5*sin(d*70.))*step(d,.96)*.35; k=mix(k,mix(vec3(.12),a*.85,.75)*(.35+.9*l),sm(.36,.33,d)); k+=a*.6*exp(-abs(d-1.02)*30.)*(.25+B); o=k; } } o+=b*.06*exp(-abs(box)*40.); }
 float w=(1.-B)*1.6; float e=length(p-vec2(0.,-.42)); o+=mix(a,c,.5)*exp(-abs(e-.35-w)*11.)*B*.5*step(0.,box); o+=mix(b,a,.5+.5*u.x)*.13*f3(u*2.+vec2(0.,-T*.2))*step(0.,box)*(1.+B); return o; }`,
);
Sty(
  "comic",
  "Comic Burst",
  { g: "pop kpop punk kids hiphop", m: "hyper party uplifting anthem euphoric", e: [0.6, 1], fx: "iris" },
  `
vec3 S(vec2 u){ vec2 p=u-vec2(0.,-.05); float an=atan(p.y,p.x)/TAU,r=length(p); float w=abs(fract(an*15.+T*.02)-.5)*2.; vec3 k1=mix(a,vec3(.02,.0,.05),.42),k2=mix(b,vec3(.02,.0,.05),.5); vec3 o=mix(k1,k2,sm(.47,.53,w)); vec2 q=rt(.6)*u*23.; float d=length(fract(q)-.5),v=.5*sm(.55,1.9,r+.1*sin(T)); o=mix(o,mix(c,vec3(1.),.25)*.9,sm(v+.04,v-.04,d)*.8);
 float s=.62+.09*B,j=abs(fract(an*11.-T*.01)-.5)*2.; float e=r*(vec2(1.,1.).x)-(s+.22*j)*(1.+.25*abs(cos(an*TAU))); o=mix(o,vec3(.02,.01,.05),sm(.035,.02,e)); o=mix(o,mix(a,b,.5)*.2+vec3(.03,.01,.07),sm(.0,-.015,e)); return o; }`,
);
Sty(
  "confetti",
  "Confetti",
  { g: "pop kids soul latin gospel kpop", m: "party euphoric uplifting summer sweet", e: [0.5, 1], fx: "soft" },
  `
vec3 S(vec2 u){ vec3 o=mix(mix(a,b,.4)*.34,mix(b,vec3(.05,.02,.12),.75)*.5,sm(-1.,1.,u.y)); o+=c*.2*exp(-length(u-vec2(0.,1.2))*1.2);
 for(int k=0;k<5;k++){ float K=float(k),s=1.7+K*.75; vec2 p=u*s+vec2(sin(T*.5+K*2.+u.y)*.25,T*(.55+.1*K)*(.8+.5*E)); vec2 i=floor(p),f=fract(p)-.5; float n=h2(i+K*17.); f-=(h22(i+K*3.)-.5)*.62; f*=rt(T*(1.+2.*n)+n*20.); float w=cos(T*(2.+3.*n)+n*30.),bl=.012+.02*abs(K-2.); float d=bx(f,vec2(.075,.034*abs(w)+.004)); o=mix(o,mix(pal(n*5.),vec3(1.),.12)*(.8+.42*w)+.06,step(.3,n)*sm(bl,-bl,d)*(1.-.1*abs(K-2.))); }
 return o*(.55+.5*ct(u)); }`,
);
Sty(
  "mirrorball",
  "Mirror Ball",
  { g: "soul pop edm latin kpop", m: "party euphoric retro romantic midnight", e: [0.45, 1], fx: "ripple" },
  `
vec3 S(vec2 u){ vec2 o0=vec2(0.,.98); vec2 d=u-o0; float r=length(d),an=atan(d.x,-d.y); vec3 o=mix(vec3(.02,.012,.04),mix(a,b,.5)*.13,sm(1.,-1.,u.y)); vec2 g=vec2((an+T*.16)*9.,log(r+.12)*6.5),i=floor(g),f=fract(g)-.5; float n=h2(vec2(mod(i.x,57.),i.y)); f-=(h22(i)-.5)*.35; float w=sm(.33,.08,length(f*vec2(1.,1.25))); o+=pal(n*2.+floor(N/8.)*.33)*w*step(.42,n)*(.3+.5*B)*sm(.32,.9,r);
 float R0=.27; if(r<R0){ vec3 q=vec3(d/R0,0.); q.z=sqrt(max(0.,1.-dot(q.xy,q.xy))); float lo=atan(q.x,q.z)+T*.35,la=asin(clamp(q.y,-1.,1.)); vec2 t=vec2(lo*6.,la*7.),ti=floor(t),tf=fract(t)-.5; float m=h2(ti+3.),s=pow(.5+.5*sin(m*40.+T*2.),7.); o=mix(vec3(.05),mix(vec3(.42),pal(m),.5),.3+.55*m*q.z)+vec3(1.)*s*.9; o*=sm(.5,.42,max(abs(tf.x),abs(tf.y)))*.85+.15; }
 o+=vec3(1.)*(.0009/(abs(d.x+.09)*abs(d.y+.13)+.0011))*.28*exp(-length(d+vec2(.09,.13))*7.)*(1.+B); return o; }`,
);
Sty(
  "stripes",
  "Candy Waves",
  { g: "pop kpop kids indie soul", m: "sweet summer uplifting euphoric party", e: [0.35, 0.9], fx: "slide" },
  `
vec3 S(vec2 u){ float y=u.y+.17*sin(u.x*1.7+T*.5)+.08*sin(u.x*3.9-T*.7),v=y*3.6+T*.22,i=floor(v),f=fract(v); vec3 k=mod(i,4.)<1.?a:mod(i,4.)<2.?mix(b,vec3(1.),.12):mod(i,4.)<3.?c:mix(a,b,.5); k=pow(k,vec3(1.35))*.58; k*=.72+.42*sm(0.,.5,f); k*=1.-.5*exp(-f*9.); k+=vec3(1.)*.12*sm(.06,.0,abs(f-.86)); return k*(.62+.45*ct(u))*(1.+.12*B); }`,
);
Sty(
  "kaleido2",
  "Kaleido Bloom",
  { g: "pop kpop indie edm latin", m: "euphoric dreamy cosmic hyper sweet", e: [0.45, 1], fx: "iris" },
  `
vec3 S(vec2 u){ float r=length(u),an=atan(u.y,u.x)+T*.05; float s=TAU/10.; an=abs(mod(an,s)-s*.5); vec2 p=r*vec2(cos(an),sin(an)); p=p*1.9-vec2(T*.12,0.); vec3 o=vec3(0.); for(int i=0;i<4;i++){ float f=float(i); p=abs(p)-vec2(.62,.24); p*=rt(.62+.1*sin(T*.13+f)); p*=1.32; float d=abs(length(p)-.42-.06*B); o+=pal(f*.24+r*.4-T*.05)*(.018/(d+.022))*.62; } o=o/(1.+o*.35); return o*(.18+.8*sm(.12,1.15,r)); }`,
);
Sty(
  "bubbles",
  "Glass Bubbles",
  { g: "pop kpop kids lofi rnb", m: "sweet dreamy summer chill ethereal", e: [0.15, 0.7], fx: "ripple" },
  `
vec3 S(vec2 u){ vec3 o=mix(mix(a,vec3(.12,.06,.22),.6),mix(b,vec3(.05,.1,.25),.62),.5+.5*u.y)*.75;
 for(int i=0;i<11;i++){ float f=float(i),r=.1+.24*h1(f*3.),y=fract(h1(f+2.)+T*(.018+.02*h1(f)))*(2.6+r)-1.3-r*.5; vec2 q=u-vec2((h1(f*7.)-.5)*3.5+.08*sin(T*.5+f),y); float d=length(q)/r; if(d<1.){ float z=sqrt(1.-d*d); float fr=pow(1.-z,2.4); vec3 ir=.5+.5*cos(TAU*(d*1.1+f*.3+vec3(0.,.33,.67))+T*.4); o=o*(.96-.1*fr)+mix(ir,pal(f*.3),.5)*fr*.85; float h=sm(.2,.0,length(q/r-vec2(-.42,.5))); o+=vec3(1.)*h*.75+vec3(1.)*sm(.1,.0,length(q/r-vec2(.5,-.55)))*.3; } }
 return o*(.6+.5*ct(u)); }`,
);
Sty(
  "sparkle",
  "Glitter",
  { g: "pop kpop rnb holiday kids", m: "euphoric sweet romantic party christmas", e: [0.3, 1], fx: "prism" },
  `
vec3 S(vec2 u){ float w=u.y+.16*sin(u.x*1.4+T*.2); vec3 o=mix(mix(a,c,.35)*.42,mix(b,vec3(.03,.01,.08),.45)*.34,sm(-1.1,1.,w)); o+=mix(a,c,.5)*.16*exp(-abs(w+.18-.3*u.x*u.x*.2)*2.6);
 for(int k=0;k<2;k++){ float K=float(k); vec2 p=(u+vec2(T*.02*(K*2.-1.),-T*.018))*(1.7+K*.9)+K*4.,i=floor(p),f=p-i-.5; float n=h2(i+K*5.); f-=(h22(i)-.5)*.5; float d=length(f),r=.1+.16*n; o+=pal(n*3.)*step(.5,n)*(sm(r,r-.05,d)*.1+sm(.02,.0,abs(d-r+.02))*.07)*(.6+.4*sin(T*.7+n*30.)); }
 for(int k=0;k<4;k++){ float K=float(k); vec2 p=(u+vec2(T*.015*(K-1.),T*.03*(1.+K*.4)))*(5.+K*9.),i=floor(p),f=p-i-.5; float n=h2(i+K*9.); f-=(h22(i)-.5)*.62; float tw=pow(.5+.5*sin(T*(1.5+3.*n)+n*80.),6.),d=dot(f,f); vec3 q=mix(pal(n*4.),vec3(1.),.5); vec2 s=abs(f); float st4=K<2.?exp(-(s.x*s.y*260.+(s.x+s.y)*5.5))*.95:0.; o+=q*step(.56,n)*(tw+.07)*(exp(-d*(150.-K*18.))*1.1+st4)*(.8+.7*B); }
 return o*(.56+.56*ct(u)); }`,
);
Sty(
  "arcade",
  "8-bit sky",
  { g: "kpop edm lofi kids synth", m: "retro hyper sweet chill party", e: [0.2, 0.9], fx: "blinds" },
  `
vec3 S(vec2 u){ float px=R.y/108.; vec2 g=floor(gl_FragCoord.xy/px),v=(g+.5)*px; u=(v*2.-R)/R.y; vec2 c4=mod(g,4.); float by=fract((c4.x*2.+c4.y*3.+mod(c4.x+c4.y,2.)*5.)/16.*2.1),y=u.y*.5+.5,q=floor(y*8.+by*.95)/8.; vec3 lo=mix(a,vec3(1.,.66,.5),.45)*.85,hi=mix(b,vec3(.05,.04,.22),.66)*.8; vec3 o=mix(lo,hi,sm(.1,1.,q)); vec2 s=floor(g/3.); o+=vec3(1.)*step(.988,h2(s))*step(.55,y)*step(.4,fract(h2(s+1.)*7.+T*.6))*.8;
 float sd=length(u-vec2(.98,.18)); vec3 su=mix(vec3(1.,.93,.7),c,.3); o=mix(o,su*(.98-.22*step(.5,fract(u.y*9.))*step(u.y,.18)),step(sd,.26)); o+=su*.16*step(sd,.36+.02*B)*step(.26,sd);
 for(int i=0;i<3;i++){ float f=float(i),X=u.x*(1.5-.3*f)+T*(.05+.035*f)+f*7.3,cy=.56-.3*f; for(int j=0;j<2;j++){ float J=float(j),x=X+J*.5,id=floor(x),n=h2(vec2(id+J*9.,f)); if(n<.38) continue; vec2 p=vec2(x-id-.5,(u.y-cy-(n-.6)*.24)*(1.5-.3*f)); float d=min(min(length(p*vec2(1.,1.25)-vec2(-.1,.05))-.1-.04*n,length(p-vec2(.05,.085))-.115),length(p*vec2(1.,1.2)-vec2(.2,.03))-.085); d=max(min(d,bx(p-vec2(.04,.0),vec2(.25,.035))),-p.y-.03); if(d<0.) o=mix(vec3(1.),mix(a,b,.5),.16+.4*step(p.y,.03+.02*by)+.1*f)*(.95-.1*f); } }
 for(int i=0;i<3;i++){ float f=float(i),x=(u.x+T*(.03+.04*f))*(9.-f*2.)+f*9.,id=floor(x),h=-.6-f*.14+.32*h2(vec2(id,f))*(1.-f*.2); vec3 k=mix(mix(lo,b,.6)*.7,vec3(.03,.02,.1),.42+f*.24); if(u.y<h){ vec2 wg=floor(vec2(fract(x)*5.,(u.y+1.)*16.)); k+=mix(vec3(1.,.85,.5),c,.4)*step(.74,h2(wg+id*3.+f))*step(.5,wg.x)*step(wg.x,3.5)*step(u.y,h-.05)*(.2+.2*f); o=k; } } return o*(.66+.38*ct(u)); }`,
);
Sty(
  "fiesta",
  "Fiesta Lights",
  { g: "latin reggae pop folk", m: "party summer uplifting euphoric romantic", e: [0.35, 1], fx: "sweep" },
  `
vec3 S(vec2 u){ vec3 o=mix(mix(vec3(1.,.42,.2),a,.4)*.5,mix(vec3(.1,.03,.22),b*.25,.4),sm(-1.05,.6,u.y)); o+=vec3(1.,.6,.25)*.25*exp(-abs(u.y+.95)*3.);
 for(int k=0;k<3;k++){ float K=float(k),y0=.92-K*.27,sg=.13+.03*K; float cy=y0-sg*(1.-pw2(abs(fract(u.x*.42+K*.37)-.5)*2.))+.012*sin(T*1.3+u.x*3.+K); float n=7.-K; float x=u.x*n+K*.3,i=floor(x),f=fract(x)-.5; float sw=.09*sin(T*1.7+i*.9+K); vec2 q=vec2(f/n+(u.y-cy)*sw,u.y-cy); float h=.15-.02*K,w=.43/n; float in_=step(abs(q.x),w)*step(q.y,0.)*step(-h-.018*abs(sin(q.x*n*9.)),q.y); vec2 z=vec2(q.x/w,(q.y+h*.5)/(h*.5)); float hole=sm(.05,.0,abs(length(z)-.42)-.1)+sm(.05,.0,length(abs(z)-vec2(.68,.7))-.13)+sm(.04,.0,length(z)-.14); vec3 fc=pal(i*.29+K*.4); fc=mix(fc,vec3(1.,.95,.85),.08)*(.75+.25*z.y); o=mix(o,fc*(.92-.16*K),in_*(1.-clamp(hole,0.,1.))); o=mix(o,vec3(.06,.03,.06),sm(.004,.002,abs(u.y-cy))); }
 for(int i=0;i<16;i++){ float f=float(i),x=(f-7.5)*.25; vec2 q=u-vec2(x,-.55-.12*(1.-pw2(abs(fract(x*.5)-.5)*2.))); float tw=.65+.35*sin(T*2.+f*1.9); o+=mix(vec3(1.,.8,.45),pal(f*.37),.3)*(.0008/(dot(q,q)+.0007))*tw*(.75+.5*B); } return o*(.72+.34*ct(u)); }`,
);
// --- quiet, warm and natural ---
Sty(
  "goldenhour",
  "Golden Hour",
  { g: "country folk indie soul gospel latin", m: "nostalgic summer uplifting romantic chill", e: [0.15, 0.75], fx: "sweep" },
  `
vec3 S(vec2 u){ vec2 s=u-vec2(.55,-.12); float d=length(s); vec3 o=mix(vec3(1.,.55,.2)*.62,mix(vec3(.28,.12,.26),b*.3,.35),sm(-.75,.95,u.y)); o=mix(o,o*mix(a,vec3(1.),.5)*1.15,.4); o+=vec3(1.,.72,.36)*(.55*exp(-d*2.1)+.7*sm(.21,.15,d)); float r=atan(s.y,s.x); o+=vec3(1.,.7,.4)*.09*pw2(ns(vec2(r*7.,T*.12)))*exp(-d*.7);
 for(int i=0;i<2;i++){ float f=float(i); float h=-.52-f*.14+.09*sin(u.x*(1.1+f)+f*2.+Z)+.05*ns(vec2(u.x*2.3,f)); o=mix(o,mix(vec3(.23,.1,.09),vec3(.06,.03,.04),f),sm(.006,-.006,u.y-h)); }
 for(int k=0;k<3;k++){ float K=float(k),n=26.-K*7.,x=u.x*n+K*3.1,i=floor(x),f=fract(x)-.5; float h=h2(vec2(i,K)),y=(u.y+1.06)/(.3+.34*h+.1*K); float bend=(.22+.5*h)*sin(T*.8+i*.35+K)*y*y+(h-.5)*y*y*1.3; float w=(.13-.13*y)*(1.+K*.25); o=mix(o,vec3(.05,.022,.03)*(1.+(1.-K*.3)),step(abs(f-bend),w)*step(0.,y)*step(y,1.)); float hd=length((vec2(f-(.22+.5*h)*sin(T*.8+i*.35+K)-(h-.5)*1.3,(y-1.)*(.3+.34*h+.1*K)*n)*vec2(1.,.42))); o=mix(o,vec3(.07,.03,.035),sm(.24,.18,hd)*step(.6,h)); }
 for(int i=0;i<14;i++){ float f=float(i); vec2 q=u-vec2(fract(h1(f)+T*.011*(1.+h1(f+3.)))*3.8-1.9,-.7+1.4*h1(f+5.)+.06*sin(T*.7+f*2.)); o+=vec3(1.,.85,.55)*.0005/(dot(q,q)+.0007)*(.5+.5*sin(T*1.3+f*3.)); } return o*(.62+.42*ct(u-vec2(.1,0.))); }`,
);
Sty(
  "woodlight",
  "Cabin Light",
  { g: "country folk jazz lofi gospel holiday", m: "nostalgic chill romantic sweet christmas lofi", e: [0.05, 0.55], fx: "soft" },
  `
vec3 S(vec2 u){ float n=2.6,x=u.y*n,i=floor(x),f=fract(x); vec2 p=vec2(u.x*.7+h2(vec2(i,1.))*9.,x); float kn=0.; for(int k=0;k<2;k++){ vec2 q=p-vec2(floor(p.x)+.5+(h2(vec2(floor(p.x),i+float(k)))-.5)*.6,i+.5); kn+=exp(-dot(q*vec2(3.,2.2),q*vec2(3.,2.2))*5.)*step(.55,h2(vec2(floor(p.x),i))); }
 float g=fb(vec2(p.x*1.4,p.y*7.+kn*2.4)); float l=.5+.5*sin(g*22.+p.y*9.+kn*9.); vec3 w=mix(vec3(.24,.125,.06),vec3(.42,.235,.115),l*.5+g*.45)*(.82+.3*h2(vec2(i,7.))); w*=.35+.65*sm(.0,.035,min(f,1.-f)); float xj=abs(fract(u.x*.33+h2(vec2(i,3.)))-.5); w*=.45+.55*sm(.0,.004,xj);
 vec3 o=w*(.2+1.25*exp(-length(u-vec2(-1.25,1.05))*.95)+.75*exp(-length(u-vec2(1.35,.9))*1.15))*vec3(1.,.82,.6);
 for(int k=0;k<15;k++){ float K=float(k),xx=(K-7.)*.27; vec2 q=u-vec2(xx,.8-.1*(1.-pw2(abs(fract(xx*.37+.5)-.5)*2.))); float d=length(q); o+=mix(vec3(1.,.72,.36),pal(K*.31),.22)*(.0011/(d*d+.0011)*.5+.05*exp(-d*7.))*(.75+.25*sin(T*1.6+K*2.2)+.2*B); } return o*(.8+.25*ct(u)); }`,
);
Sty(
  "bigsky",
  "Open Sky",
  { g: "country folk indie classic lofi gospel", m: "dreamy cosmic nostalgic lonely romantic ethereal", e: [0.05, 0.6], fx: "soft" },
  `
vec3 S(vec2 u){ vec2 p=rt(-.55)*(u+vec2(T*.004,0.)); float bnd=exp(-pw2(p.y*1.7+.25*(f3(p*1.4)-.5))*2.2),n=fb(p*2.3+4.); vec3 o=mix(vec3(.012,.02,.06),vec3(.05,.045,.13),.5-.5*u.y)+mix(a,b,.5+.5*sin(p.x))*.05; o+=bnd*(mix(a,vec3(.85,.8,1.),.55)*.34*sm(.25,.85,n)+vec3(.12,.1,.2)*.5); o-=bnd*.22*sm(.55,.8,fb(p*3.2+vec2(9.,T*.004)));
 o+=vec3(1.)*(st(p+3.,9.,1.1)*.9+st(p+7.,19.,1.7)*.55+st(p,38.,2.3)*(.2+.6*bnd)); float t=T*.16,i=floor(t),f=fract(t); vec2 s0=vec2((h1(i)-.4)*2.4,.35+.5*h1(i+5.)),dr=normalize(vec2(-1.,-.42)); vec2 h=s0+dr*f*3.4; float d=ln(u,h,h-dr*.42*sm(0.,.1,f)); o+=vec3(1.,.96,.9)*exp(-d*260.)*sm(0.,.4,1.-length(u-h)*2.2)*step(f,.32)*1.4;
 o+=mix(vec3(1.,.55,.3),a,.3)*.3*exp(-(u.y+.72)*4.2)*step(-.8,u.y); float hl=-.7+.07*sin(u.x*1.3+Z)+.05*ns(vec2(u.x*3.,2.)),x=u.x*13.,ti=floor(x),tf=abs(fract(x)-.5); float th=.05+.2*h2(vec2(ti,4.))*step(.3,h2(vec2(ti,8.))); float ty=(u.y-hl)/th; float tr=step(tf,(.42*(1.-ty))*(.72+.28*fract(ty*5.)))*step(0.,ty)*step(ty,1.); o=mix(o,vec3(.008,.01,.016),max(sm(.004,-.004,u.y-hl),tr)); return o; }`,
);
Sty(
  "rainglass",
  "Rain on Glass",
  { g: "lofi rnb jazz indie folk pop", m: "rainy melancholy lonely lofi heartbreak midnight chill", e: [0.0, 0.5], fx: "melt" },
  `
vec3 cty(vec2 u){ vec3 o=mix(vec3(.015,.02,.045),mix(a,b,.5)*.12,sm(1.,-1.,u.y)); for(int i=0;i<13;i++){ float f=float(i); vec2 q=u-vec2((h1(f)-.5)*3.7,(h1(f+9.)-.62)*1.35); float r=.07+.12*h1(f+4.),d=length(q); o+=mix(pal(f*.21),vec3(1.,.72,.4),.4)*(sm(r,r*.82,d)*.36+.12*sm(r*1.1,r*.92,d)*sm(r*.72,r*.95,d))*(.75+.25*sin(T*.5+f*2.)); } return o; }
vec3 S(vec2 u){ vec2 off=vec2(0.); float lit=0.; for(int k=0;k<2;k++){ float K=float(k); vec2 g=vec2(5.5+K*3.5,1.7+K*.8); vec2 p=u*g; float id=floor(p.x),n=h1(id+K*40.); p.y+=T*(.16+.12*n)+n*9.; vec2 i=vec2(id,floor(p.y)),f=fract(p)-.5; float m=h2(i+K*7.); float x=(m-.5)*.6; float wig=.09*sin(p.y*9.+m*30.); float y=-.32+.62*sm(.0,.85,fract(T*.12*(1.+m)+m)); vec2 q=(f-vec2(x+wig*(.5-f.y),y))/g; float d=length(q*vec2(1.,.82)); float dr=sm(.034,.012,d)*step(.35,m); off+=q*dr*-13.; lit+=dr*sm(.03,.0,length(q-vec2(-.008,.011)))*.4; float tr=sm(.02,.004,abs(f.x-x-wig*(.5-f.y))/g.x)*sm(y,y+.1,f.y)*sm(.5,.2,f.y)*step(.35,m); off+=vec2(sign(f.x-x)*.02,0.)*tr; }
 vec2 p=u*15.,i=floor(p),f=fract(p)-.5; float n=h2(i); vec2 q=f-(h22(i)-.5)*.7; float ds=sm(.3*n,.04*n,length(q))*step(.66,n)*sm(1.,.6,fract(T*.05*(1.+n)+n*7.)); off+=-q*ds*.55; lit+=ds*sm(.09,.0,length(q-vec2(-.05,.07)))*.3; vec3 o=cty(u+off); o+=lit*vec3(.6,.7,.85); return o*(.72+.35*ct(u)); }`,
);
Sty(
  "vinyl",
  "Spinning Vinyl",
  { g: "jazz soul hiphop lofi rnb rock", m: "nostalgic retro chill lofi romantic midnight", e: [0.1, 0.7], fx: "iris" },
  `
vec3 S(vec2 u){ vec3 o=mix(vec3(.05,.032,.026),mix(a,vec3(.2,.1,.05),.6)*.22,.5+.5*u.y)*(.75+.4*fb(u*vec2(2.,9.))); vec2 q=u-vec2(.86,-.34); float r=length(q),an=atan(q.y,q.x); o*=1.-.6*exp(-max(r-1.02,0.)*7.); float z0=2.4/R.y; vec3 O=o; if(r<1.03){ float g=.5+.5*sin(r*420.),bd=.75+.25*sm(.3,.7,ns(vec2(r*22.,1.))); float l=pow(abs(cos(an-.9)),22.)+.6*pow(abs(cos(an+.55)),30.); o=vec3(.016,.016,.02)+vec3(.05)*g*bd*.35; o+=mix(vec3(.75,.8,.9),pal(r*1.2),.35)*l*(.12+.22*g*bd)*(1.+.25*B); o+=vec3(.05)*sm(.012,.0,abs(r-.985)); float gp=sm(.006,.0,abs(r-.62))+sm(.006,.0,abs(r-.8)); o*=1.-.5*gp;
  o=mix(O,o,sm(1.02+z0,1.02-z0,r)); O=o; if(r<.37){ float w=an+T*1.9; vec2 z=r*vec2(cos(w),sin(w)); o=mix(a,vec3(1.,.93,.82),.12)*.75; o=mix(o,vec3(.97,.92,.82)*.85,sm(.012+z0,.012-z0,abs(r-.29))); o=mix(o,mix(b,vec3(.05),.3)*.8,sm(.03+z0,.03-z0,abs(z.y-.1))*sm(.2+z0,.2-z0,abs(z.x))+sm(.014+z0,.014-z0,abs(z.y+.12))*sm(.15+z0,.15-z0,abs(z.x))+sm(.01+z0,.01-z0,abs(z.y+.17))*sm(.1+z0,.1-z0,abs(z.x))); o*=.8+.25*sm(-.3,.3,q.y); o=mix(o,vec3(.02),sm(.024,.018,r)); o=mix(O,o,sm(.36+z0,.36-z0,r)); } }
 vec2 h=vec2(1.72,.72); float t=ln(u,h,vec2(1.06,.4))-.012; t=min(t,ln(u,vec2(1.06,.4),vec2(.98,.24))-.02); t=min(t,length(u-h)-.085); o=mix(o,vec3(.62,.62,.66)*(.6+.5*sm(-.02,.0,t)),sm(.004,-.004,t)); return o*(.72+.35*ct(u)); }`,
);
Sty(
  "velvet",
  "Velvet Curtain",
  { g: "jazz soul rnb classic latin pop", m: "sensual romantic midnight sweet dark", e: [0.1, 0.65], fx: "sweep" },
  `
vec3 S(vec2 u){ float x=u.x*5.2+.12*sin(u.y*1.4+T*.3)+.5*ns(vec2(u.x*1.6,u.y*.55+T*.05)),q=x+.7*sin(x*.61+Z),w=sin(q*1.9),s=.5+.5*w,n=cos(q*1.9); vec3 k=mix(a,vec3(.78,.03,.12),.45); float ao=.5+.5*sin(q*1.9-.5); vec3 o=k*(.12+.4*pow(s,1.15)*(.6+.4*ao)); o+=mix(k,vec3(1.,.72,.66),.38)*(.2*pow(s,7.)+.1*pow(max(n,0.),5.)*s); o*=.9+.1*ns(u*vec2(190.,46.)); float l=exp(-length((u-vec2(sin(T*.13)*.3,.3))*vec2(.55,.85))*1.15); o*=.36+1.25*l*(1.+.2*B);
 float sw=abs(fract(u.x*.62+.5)-.5)*2.,y=u.y-.66-.24*sw*sw; if(y>0.){ float f=sin((u.y*9.-sw*sw*5.)*1.7+sin(u.x*3.)); o=k*(.1+.26*pow(.5+.5*f,1.5))*(.6+.7*sm(.5,.0,y))*(.8+.5*l); o+=k*.2*pow(.5+.5*f,8.); } else o*=1.-.5*exp(y*9.); float fr=-y; o=mix(o,mix(vec3(1.,.74,.32),c,.15)*(.36+.36*pw2(.5+.5*sin(u.x*210.)))*(.55+.6*l),sm(.066+.007*sin(u.x*210.),.05,fr)*step(0.,fr)); o+=vec3(1.,.8,.4)*.5*sm(.012,.0,abs(y))*(.5+.6*l); return o; }`,
);
Sty(
  "noir",
  "Noir Blinds",
  { g: "jazz lofi rnb classic soul", m: "lonely dark eerie midnight melancholy sensual heartbreak", e: [0.0, 0.55], fx: "blinds" },
  `
vec3 S(vec2 u){ vec2 p=rt(-.2)*(u-vec2(sin(T*.07)*.12,0.)); p.x+=p.y*.35; float bl=sm(.18,.3,abs(fract(p.y*5.2)-.5)*1.); float win=sm(.03,-.03,bx(p-vec2(.45,.1),vec2(.95,.72)))*(1.-sm(.02,.0,abs(p.x-.45))*.9); float sk=fb(u*1.5+vec2(T*.05,-T*.07)+fb(u*2.+T*.03)); float l=win*(1.-bl)*(.55+.6*sk); float beam=exp(-abs(p.y-.1)*1.1)*sm(1.9,-.6,p.x)*.13*sk; vec3 k=mix(vec3(.92,.94,1.),mix(b,c,.5),.28); vec3 o=vec3(.016,.017,.022)+k*(l*.42+beam)*(.94+.06*sin(T*13.)*step(.93,h1(floor(T*2.)))); float g=h2(gl_FragCoord.xy+floor(T*18.)); return (o+.022*(g-.5))*sm(2.2,.6,length(u*vec2(.75,1.))); }`,
);
Sty(
  "lanterns",
  "Lantern Night",
  { g: "folk classic kpop indie latin lofi", m: "romantic dreamy ethereal uplifting chill sweet", e: [0.1, 0.6], fx: "soft" },
  `
vec3 h3(float n){ vec3 p=fract(vec3(n+1.)*vec3(.1031,.1030,.0973)); p+=dot(p,p.yzx+33.33); return fract((p.xxy+p.yzz)*p.zyx); }
vec3 lan(vec2 u){ vec3 o=vec3(0.); for(int i=0;i<16;i++){ float f=float(i); vec3 h=h3(f+2.); float z=.35+.65*h.x; vec2 q=(u-vec2((fract(f*.618+.14*h.y)-.5)*3.8+.08*sin(T*.3+f),fract(h.z+T*.013*(.5+z))*2.6-1.2))/(z*.13); float r2=dot(q,q); if(r2<36.){ float w=.62+.17*q.y,d=max(abs(q.x)-w,abs(q.y)-.85); vec3 k=mix(vec3(1.,.56,.2),pal(f*.27),.22); float fl=.85+.15*sin(T*5.+f*9.)*sin(T*3.1+f); o+=k*(sm(.12,-.12,d)*(.45+.5*sm(.9,-.9,q.y))*fl+.17*max(0.,exp(-sqrt(r2)*.95)-.0033))*(.35+.75*z); } } return o; }
vec3 S(vec2 u){ float w=-.55; vec3 o; if(u.y>w){ o=mix(mix(a,b,.6)*.2,vec3(.012,.016,.05),sm(w,.7,u.y)); o+=st(u+3.,11.,1.3)*.45; o+=lan(u); if(u.y<w+.3){ float m=w+.05+.17*ns(vec2(u.x*1.4+Z,1.))+.05*ns(vec2(u.x*5.,2.)); o=mix(o,vec3(.012,.014,.03),sm(.004,-.004,u.y-m)*.92); } } else { vec2 v=vec2(u.x+.03*sin(u.y*60.+T*1.6)*(w-u.y+.1)*5.,2.*w-u.y); o=mix(vec3(.016,.022,.055),mix(a,b,.6)*.12,.4)+lan(v)*.5*exp(-(w-u.y)*1.1); o+=.02*sm(.8,1.,ns(vec2(u.x*6.,u.y*60.-T*.6))); } return o; }`,
);
Sty(
  "silk",
  "Silk Lines",
  { g: "classic rnb pop edm indie", m: "dreamy sensual ethereal chill romantic", e: [0.1, 0.7], fx: "soft" },
  `
vec3 S(vec2 u){ vec3 o=mix(vec3(.012,.012,.028),mix(a,b,.5)*.07,.5-.5*u.y); float x1=u.x*.9+T*.28,x2=u.x*2.1-T*.37,x3=u.x*1.3+T*.4; vec2 p=vec2(cos(x1),sin(x1)),q=vec2(cos(x2),sin(x2)),r=vec2(cos(x3),sin(x3)); for(int i=0;i<26;i++){ float f=float(i)/26.,d=abs(u.y-(.62*p.y*(.45+.6*f)+.22*q.y+(f-.5)*.34)); if(d<.16) o+=pal(f*.85+u.x*.08)*(exp(-d*230.)*.5+exp(-d*34.)*.036-.00016)*(.45+.55*r.y)*(1.+.4*B); p=vec2(p.x*.99674-p.y*.08068,p.y*.99674+p.x*.08068); q=vec2(q.x*.98819-q.y*.15324,q.y*.98819+q.x*.15324); r=vec2(r.x*.98157-r.y*.19112,r.y*.98157+r.x*.19112); } return o*(.5+.6*ct(u)); }`,
);
Sty(
  "northern",
  "Northern Lights",
  { g: "classic folk edm indie lofi", m: "ethereal dreamy cosmic uplifting lonely", e: [0.1, 0.7], fx: "soft" },
  `
vec3 au(vec2 u){ vec3 o=vec3(0.); for(int i=0;i<3;i++){ float f=float(i); float y0=.02+f*.2+.17*sin(u.x*(.9+.3*f)+T*(.12+.04*f)+f*2.+Z)+.06*sin(u.x*3.1-T*.2+f); float h=u.y-y0; float ray=.35+.65*ns(vec2(u.x*(8.+f*5.)+sin(u.x*2.+T*.2)*1.5,T*.25+f*3.)); float g=sm(-.03,.03,h)*exp(-h*(2.1+f*.6))*ray; o+=mix(mix(vec3(.2,1.,.6),a,.45),mix(vec3(.5,.3,1.),b,.5),sm(.0,.6,h))*g*(.62-.14*f)*(1.+.3*B); } return o; }
vec3 S(vec2 u){ float w=-.5; vec3 o; if(u.y>w){ o=mix(vec3(.02,.05,.1),vec3(.005,.01,.035),sm(w,.8,u.y))+st(u+3.,12.,1.4)*.55+st(u,24.,2.)*.3+au(u); float m=w+.03+.34*pow(ns(vec2(u.x*1.15+Z,3.)),1.6)+.05*ns(vec2(u.x*6.,1.)); float e=u.y-m; o=mix(o,mix(vec3(.01,.02,.035),vec3(.1,.16,.2),sm(-.07,.0,e)*ns(vec2(u.x*14.,u.y*20.))*.8),sm(.004,-.004,e)); } else { vec2 v=vec2(u.x+.02*sin(u.y*46.+T),2.*w-u.y); o=vec3(.008,.02,.035)+au(v)*.42*exp(-(w-u.y)*1.3)+.02*sm(.75,1.,ns(vec2(u.x*4.,u.y*50.+T*.5))); } return o; }`,
);
Sty(
  "deepsea",
  "Deep Water",
  { g: "lofi classic edm indie rnb", m: "dreamy chill lonely ethereal melancholy summer", e: [0.05, 0.6], fx: "ripple" },
  `
vec3 S(vec2 u){ vec3 o=mix(vec3(.004,.02,.05),mix(vec3(.05,.4,.55),mix(b,a,.3),.35)*.55,pow(sm(-1.2,1.15,u.y),1.6)); vec2 s=u-vec2(.25,1.75); float an=atan(s.x,-s.y),r=length(s); float ry=ns(vec2(an*11.+T*.12,T*.1))*ns(vec2(an*23.-T*.15,3.)); o+=mix(vec3(.6,.95,1.),b,.3)*ry*exp(-r*.72)*1.25*(1.+.2*B); vec2 p=u*2.2; float cs=0.; for(int i=0;i<3;i++){ float f=float(i); p+=vec2(sin(p.y*1.6+T*.5+f),cos(p.x*1.4-T*.4+f*2.)); cs+=.012/abs(.02+sin(p.x+p.y)*.5); } o+=vec3(.5,.9,1.)*min(cs,.6)*sm(.1,1.05,u.y)*.35;
 for(int k=0;k<3;k++){ float K=float(k),q=3.5+K*3.; vec2 v=u*q+vec2(sin(T*.2+K)*.6,-T*(.13+.06*K)),i=floor(v),f=fract(v)-.5; float n=h2(i+K*5.); f-=(h22(i)-.5)*.7; o+=vec3(.6,.85,.95)*step(.7,n)*sm(.1,.02,length(f))*(.1+.12*n); } return o; }`,
);
Sty(
  "nebula",
  "Nebula",
  { g: "edm classic rnb indie kpop lofi", m: "cosmic dreamy ethereal euphoric midnight", e: [0.2, 0.85], fx: "ink" },
  `
vec3 S(vec2 u){ vec2 p=u*.95+vec2(T*.018,-T*.01)+Z; vec2 q=vec2(fb(p+T*.012),fb(p+vec2(5.2,1.3))); vec2 r=vec2(fb(p+2.2*q+vec2(1.7,9.2)),fb(p+2.2*q+vec2(8.3,2.8)-T*.02)); float f=fb(p+2.*r); vec3 o=mix(vec3(.008,.008,.03),a*.75,sm(.35,.95,f)); o=mix(o,b*.8,sm(.42,.95,q.y)*sm(.2,.85,f)*.85); o+=c*.65*pow(sm(.45,.95,r.x),2.2)*f; o*=.35+1.05*sm(.18,.85,f); o+=vec3(1.)*(st(u+9.,10.,1.3)+st(u+4.,22.,1.9)*.6+st(u,44.,2.4)*.35); vec2 g=u-vec2(-1.05,.5); float d=length(g); o+=mix(c,vec3(1.),.6)*(.004/(d*d+.004)+.0016/(abs(g.x*g.y)*30.+.003)*exp(-d*5.))*(.75+.4*B); return o*(.62+.45*ct(u)); }`,
);
// --- paper, ink and craft. tone: "light" means dark lettering on a bright picture ---
Sty(
  "papercut",
  "Paper Cut",
  { g: "indie folk kids pop holiday lofi", m: "sweet uplifting nostalgic summer chill dreamy", e: [0.1, 0.65], tone: "light", fx: "slide" },
  `
vec3 S(vec2 u){ vec3 pp=vec3(.97,.94,.88); vec3 o=mix(pp,mix(c,pp,.72),sm(-1.,1.,u.y)); o=mix(o,mix(vec3(1.,.86,.5),a,.18),sm(.33,.325,length(u-vec2(1.05,.5)))); o-=.1*exp(-abs(length(u-vec2(1.04,.485))-.33)*30.)*step(.33,length(u-vec2(1.05,.5)));
 for(int i=0;i<6;i++){ float f=float(i); float y=-.12-f*.17+(.19-.018*f)*sin(u.x*(.95+f*.33)+f*2.3+Z+T*(.03+.012*f))+.045*sin(u.x*(3.1+f)+f); float d=u.y-y; vec3 k=mix(mix(a,b,f/5.),pp,.62-f*.11); k*=.97+.05*ns(u*90.+f*7.); o*=1.-.3*exp(-max(d,0.)*17.)*step(0.,d)*sm(.32,.0,d); o=mix(o,k,step(d,0.)); o+=.09*sm(.012,.0,abs(d+.004))*step(d,0.); }
 for(int i=0;i<3;i++){ float f=float(i); vec2 q=u-vec2(mod(f*1.5+T*.025*(1.+f*.4)+Z,4.4)-2.2,.62-f*.17); float d=min(min(length(q)-.1,length(q-vec2(.12,-.02))-.075),min(length(q+vec2(.12,.02))-.07,bx(q+vec2(0.,.05),vec2(.17,.04))-.02)); vec2 q2=q+vec2(.015,.03); float d2=min(min(length(q2)-.1,length(q2-vec2(.12,-.02))-.075),min(length(q2+vec2(.12,.02))-.07,bx(q2+vec2(0.,.05),vec2(.17,.04))-.02)); o*=1.-.16*sm(.03,-.02,d2); o=mix(o,vec3(1.,.99,.97),step(d,0.)); }
 return o*(.96+.05*ns(u*220.)); }`,
);
Sty(
  "watercolor",
  "Watercolor",
  {
    g: "folk indie classic jazz lofi rnb",
    m: "sweet romantic dreamy nostalgic melancholy ethereal rainy",
    e: [0.05, 0.55],
    tone: "light",
    fx: "ink",
  },
  `
vec3 h3(float n){ vec3 p=fract(vec3(n+1.)*vec3(.1031,.1030,.0973)); p+=dot(p,p.yzx+33.33); return fract((p.xxy+p.yzz)*p.zyx); }
vec3 S(vec2 u){ float gr=f3(u*26.); vec3 o=vec3(.965,.95,.92)-.035*gr; vec2 w=vec2(fb(u*1.5+Z+T*.012),fb(u*1.5+9.-T*.01))-.5; vec2 n6=vec2(f3(u*6.),f3(u*6.+31.)),n3=vec2(fb(u*3.1),f3(u*3.1+17.)); for(int i=0;i<6;i++){ float f=float(i),e=mod(f,2.); vec2 q=vec2(cos(f*1.13+Z)*1.35,sin(f*1.97+Z)*.78); float d=length((u-q+w*1.05)*vec2(.8,1.))-(.36+.17*h1(f+Z)+.02*sin(T*.2+f)); if(d<.26){ d+=(mix(n6.x,n6.y,f*.2)-.5)*.2; float in_=sm(.05,-.09,d),t=(d+.02)*26.,ed=exp(-t*t); vec3 k=mix(pal(f*.31),vec3(1.),.12); float am=in_*(.3+.42*mix(n3.x,n3.y,e*.8+.1))+ed*.3; o*=mix(vec3(1.),k,am*(.85+.3*gr)); } }
 for(int i=0;i<9;i++){ float f=float(i); vec3 h=h3(f+Z); vec2 q=u-vec2((h.x-.5)*3.5,(h.y-.5)*1.9); float r=.012+.03*h.z; if(dot(q,q)<r*r) o*=mix(vec3(1.),pal(f*.4),sm(r,r*.5,length(q))*.5); } return mix(o,vec3(.965,.95,.92),.28*(1.-ct(u*1.1))); }`,
);
Sty(
  "inkwater",
  "Ink in Water",
  { g: "classic indie rock hiphop folk", m: "melancholy dark ethereal heartbreak lonely storm", e: [0.05, 0.7], tone: "light", fx: "ink" },
  `
vec3 S(vec2 u){ vec2 p=u*vec2(.85,1.)+vec2(Z,T*.045); vec2 q=vec2(fb(p*1.2+T*.03),fb(p*1.2+vec2(3.7,8.1)-T*.02)); vec2 r=vec2(fb(p*1.3+2.6*q+vec2(1.7,9.2)),fb(p*1.3+2.6*q+vec2(8.3,2.8))); float f=fb(p*1.2+2.4*r); float tp=sm(-.55,1.15,u.y+.55*(r.x-.5)+.18*abs(u.x)); float k=sm(.36,.72,f)*tp*1.35; float fil=pow(1.-abs(2.*fb(p*2.4+r*2.)-1.),9.)*tp*.5; k=clamp(k+fil,0.,1.); vec3 wt=mix(vec3(.93,.94,.95),vec3(.8,.84,.88),length(u)*.35); vec3 ik=mix(vec3(.05,.05,.1),mix(a,b,q.x)*.5,.5*sm(.3,.75,q.y)); return mix(wt,ik,k); }`,
);
Sty(
  "newsprint",
  "Newsprint",
  { g: "punk indie jazz hiphop rock", m: "nostalgic anthem fierce lonely retro", e: [0.2, 0.9], tone: "light", fx: "slide" },
  `
vec3 S(vec2 u){ vec2 p=rt(.035)*(u+vec2(0.,T*.018)); vec3 pp=vec3(.89,.86,.79)*(.93+.1*fb(u*7.)); float ik=0.; float cw=.56,x=p.x/cw,i=floor(x),f=fract(x); vec2 bl=vec2(i,floor(p.y/.9)); float kind=h2(bl+3.); vec2 l=vec2(f,fract(p.y/.9)); if(kind>.6&&l.y>.2){ vec2 g=rt(.78)*p*52.; float v=fb(p*3.+kind*20.); v=sm(.2,.8,v)*.62; ik=sm(v+.09,v-.09,length(fract(g)-.5))*step(.07,f)*step(f,.93); } else { float ly=p.y*36.,r=floor(ly),ft=fract(ly); float wd=h2(vec2(floor(p.x*46.+r*3.7),r)); float bd=step(.22,ft)*step(ft,.68); ik=bd*step(.24,wd)*step(.07,f)*step(f,.93-.35*step(.86,h2(vec2(r,i))))*.62; if(l.y<.13) ik=step(.07,f)*step(f,.8)*step(.2,h2(vec2(floor(p.x*13.),bl.y)))*step(.02,l.y)*.8; }
 float hush=1.-.82*sm(1.05,.55,length(u*vec2(.62,1.))); vec3 o=mix(pp,vec3(.12,.11,.12),ik*.62*hush); float st1=sm(.45,.42,length(u-vec2(1.35,-.55))); o=mix(o,o*mix(a,vec3(1.),.12),st1*.85); vec2 s2=u-vec2(-1.38,.55); o=mix(o,o*mix(b,vec3(1.),.15),sm(.005,-.005,bx(rt(.3)*s2,vec2(.3,.18)))*.85); return o; }`,
);
Sty(
  "sketch",
  "Pencil Sketch",
  { g: "folk indie kids lofi classic", m: "sweet nostalgic romantic chill lonely", e: [0.05, 0.55], tone: "light", fx: "sweep" },
  `
float hat(vec2 u,float an,float d){ vec2 p=rt(an)*u; float w=ns(vec2(p.x*2.,floor(p.y*34.)))*.5; return sm(.36,.12,abs(fract(p.y*34.+w)-.5))*(.55+.45*ns(p*vec2(9.,34.)))*d; }
vec3 S(vec2 u){ float t=floor(T*5.); vec2 j=vec2(ns(u*8.+t),ns(u*8.+t+7.))*.012; vec2 p=u+j; float tone=.0; float sun=length(p-vec2(1.12,.5)); tone+=sm(.012,.0,abs(sun-.24))*1.2; float r=atan(p.y-.5,p.x-1.12); tone+=sm(.05,.0,abs(fract(r/TAU*13.)-.5)*sun)*step(.3,sun)*step(sun,.44)*.9; for(int i=0;i<3;i++){ float f=float(i),y=-.22-f*.25+(.25-.05*f)*(ns(vec2(p.x*(1.2+f*.5)+f*4.+Z,1.))-.3); float e=p.y-y; tone+=sm(.011,.0,abs(e))*1.2; tone+=hat(u,.55+f*.5,step(e,0.)*sm(-.6,.0,e)*(.35+.2*f)); } float sk=hat(u,-.35,sm(.45,1.05,u.y)*.35); tone+=sk; vec3 pp=vec3(.965,.955,.93)*(.96+.05*fb(u*30.)); vec3 k=mix(vec3(.17,.17,.22),mix(a,b,.5+.5*u.x)*.7,.38); return mix(pp,k,clamp(tone,0.,1.)*.8); }`,
);
Sty(
  "blueprint",
  "Blueprint",
  { g: "indie edm rock lofi classic", m: "chill hyper anthem midnight cosmic", e: [0.15, 0.75], fx: "blinds" },
  `
vec3 S(vec2 u){ vec3 bs=mix(vec3(.045,.17,.38),b*.32,.4); vec3 o=bs*(.85+.25*fb(u*5.)); vec2 g=abs(fract(u*4.)-.5),g2=abs(fract(u*20.)-.5); o+=vec3(.5,.7,1.)*(.1*max(sm(.485,.5,g.x),sm(.485,.5,g.y))+.035*max(sm(.45,.5,g2.x),sm(.45,.5,g2.y))); vec3 w=vec3(.86,.94,1.); float l=0.;
 for(int i=0;i<4;i++){ float f=float(i); vec2 q=u-vec2(sin(f*2.2+Z)*1.35,cos(f*1.6+Z)*.62); float t=fract(T*.045+f*.27),an=atan(q.y,q.x)/TAU+.5,r=.17+.11*h1(f+Z); float dr=step(an,min(t*2.2,1.))*sm(1.,.86,t); l+=sm(.0055,.001,abs(length(q)-r))*dr; l+=sm(.004,.001,abs(length(q)-r*.55))*dr*step(.5,fract(an*24.)); l+=(sm(.0035,.001,abs(q.x))*step(abs(q.y),r*1.35)+sm(.0035,.001,abs(q.y))*step(abs(q.x),r*1.35))*dr*step(.35,fract((q.x+q.y)*17.))*.7; vec2 e=rt(f)*q; float tt=6.; float ge=length(q)-r*(1.12+.05*sm(-.2,.2,sin(an*TAU*tt*2.+T*(mod(f,2.)*2.-1.)))); l+=sm(.0045,.001,abs(ge))*dr; } 
 float y=-.86; l+=sm(.004,.001,abs(u.y-y))*.8+sm(.004,.0,abs(fract(u.x*4.)-.5)/4.)*step(abs(u.y-y),.025); return (o+w*l*.72)*(.72+.34*ct(u)); }`,
);
Sty(
  "chalk",
  "Chalkboard",
  { g: "kids indie folk punk lofi", m: "sweet nostalgic chill uplifting retro", e: [0.1, 0.8], fx: "sweep" },
  `
float ch(float d,vec2 u){ return sm(.011,.002,abs(d))*sm(.25,.6,ns(u*95.)+.22); }
vec3 S(vec2 u){ vec3 o=mix(vec3(.055,.105,.085),vec3(.075,.08,.09),step(.5,fract(Z*.5)))*(.85+.35*fb(u*2.3)); o+=vec3(.075)*sm(.5,.85,fb(rt(.4)*u*vec2(1.2,4.)+3.)); float w=0.,k=0.; vec2 j=.006*vec2(ns(u*20.+floor(T*4.)),ns(u*20.+9.+floor(T*4.))); vec2 p=u+j; vec2 q=p-vec2(-1.35,.55); float an=atan(q.y,q.x); w+=ch(length(q)-.2-.025*cos(an*5.),u); k+=ch(length(q)-.07,u); q=p-vec2(1.32,-.52); w+=ch(max(abs(q.x),abs(q.y))-.17,u); q-=vec2(.075,.075); w+=ch(max(abs(q.x),abs(q.y))-.17,u); q=p-vec2(1.35,.55); float s=abs(q.x)*.5; k+=ch(length(q-vec2(0.,s*1.3))-.15*(1.+.08*B),u)*step(-.2,q.y); q=p-vec2(-1.3,-.55); float hy=q.y+.16; w+=ch(ln(q,vec2(-.22,-.16),vec2(.22,-.16)),u)+ch(ln(q,vec2(-.22,-.16),vec2(0.,.2)),u)+ch(ln(q,vec2(.22,-.16),vec2(0.,.2)),u); w+=ch(p.y+.88+.03*sin(p.x*7.+T),u)*.7; w+=ch(p.y-.9-.02*sin(p.x*5.),u)*.5; o+=vec3(.9,.92,.88)*w*.72+mix(a,vec3(1.),.35)*k*.8; return o+.02*h2(gl_FragCoord.xy); }`,
);
Sty(
  "stainedglass",
  "Stained Glass",
  { g: "gospel classic metal folk rock", m: "ethereal dark anthem romantic uplifting halloween", e: [0.15, 0.85], fx: "burn" },
  `
vec3 S(vec2 u){ vec2 p=u*2.6+Z,i=floor(p),f=fract(p); float d1=9.,d2=9.; vec2 id=vec2(0.); for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 g=vec2(float(x),float(y)),o=.5+.36*sin(TAU*h22(i+g)); float d=dot(g+o-f,g+o-f); if(d<d1){ d2=d1; d1=d; id=i+g; } else if(d<d2) d2=d; } float e=sqrt(d2)-sqrt(d1),n=h2(id+7.); vec3 k=mix(pal(n*3.),n>.72?vec3(1.,.82,.4):pal(n*3.+.2),.4); vec2 l=vec2(sin(T*.17)*1.1,.4+.3*cos(T*.13)); float lt=.2+.95*exp(-length(u-l)*1.05)*(1.+.25*B); k*=lt*(.7+.5*fb(p*3.5+n*9.)); k*=.75+.35*sin(T*.6+n*20.)*.5; vec3 ld=vec3(.022)+vec3(.12)*sm(.1,.04,e)*sm(.0,.05,e)*lt; float R0=length(u*vec2(.72,1.)); vec3 o=mix(ld,k,sm(.055,.09,e)); o=mix(o,ld+.02,sm(.028,.015,abs(R0-.98))); return o*(.34+.72*ct(u)); }`,
);
Sty(
  "contour",
  "Contour Lines",
  { g: "indie edm lofi classic folk rnb", m: "chill dreamy midnight lonely cosmic", e: [0.05, 0.6], fx: "ripple" },
  `
float H(vec2 u){ vec2 p=u*.95+vec2(T*.022,T*.012)+Z; return f3(p+.55*f3(p*1.6+T*.03))*13.; }
vec3 S(vec2 u){ float h=H(u),x=2.5/R.y; float g=length(vec2(H(u+vec2(x,0.))-h,H(u+vec2(0.,x))-h))/x; float e=abs(fract(h)-.5),d=(.5-e)/max(g,.4); float mj=step(mod(floor(h+.5),4.),.5); float l=sm(.0055+.003*mj,.0015,d)*(.42+.5*mj); vec3 k=pal(h*.055+.1); vec3 o=mix(vec3(.012,.016,.028),k*.085,sm(3.,10.,h)); o+=k*l*(.8+.45*B*mj); return o*(.5+.62*ct(u)); }`,
);
Sty(
  "mosaic",
  "Tile Mosaic",
  { g: "latin jazz soul reggae folk", m: "summer romantic party uplifting sensual", e: [0.2, 0.8], fx: "blinds" },
  `
vec3 S(vec2 u){ vec2 p=u*2.7+vec2(T*.03,0.),i=floor(p),f=fract(p)-.5; float n=h2(i+Z); vec2 q=abs(f); float s8=max(max(q.x,q.y),(q.x+q.y)*.7071)-.36,st1=min(max(q.x,q.y)-.27,(q.x+q.y)*.7071-.27),ci=length(f); vec3 k1=a*.55,k2=b*.6,k3=mix(c,vec3(1.,.95,.85),.35)*.85; vec3 o=k2*.55; o=mix(o,k3,sm(.008,-.008,s8)); o=mix(o,k1,sm(.008,-.008,st1)); o=mix(o,k3*.9,sm(.008,-.008,ci-.16)); float an=atan(f.y,f.x); o=mix(o,mix(k2,vec3(1.,.72,.25),.4),sm(.008,-.008,ci-.12*(.72+.28*cos(an*8.)))); vec2 c0=.5-q; o=mix(o,vec3(1.,.72,.3)*.7,sm(.008,-.008,length(c0)-.12)); float gr=min(min(abs(s8),abs(st1)),min(abs(ci-.16),abs(length(c0)-.12))); o*=.35+.65*sm(.002,.012,gr); o*=.3+.7*sm(.485,.468,max(q.x,q.y)); float sh=pow(.5+.5*sin((i.x+i.y*.6)*.8-T*1.1+n*1.5),6.); o*=.62+.3*n+.75*sh*(.6+.6*B); return o*(.32+.72*ct(u)); }`,
);
Sty(
  "palms",
  "Palm Shade",
  { g: "reggae latin pop rnb hiphop", m: "summer chill sensual romantic nostalgic", e: [0.15, 0.75], fx: "sweep" },
  `
vec2 leaf(vec2 q,float an,float L){ q=rt(an)*q; float t=q.x/L; if(t<0.||t>1.) return vec2(0.); float y=q.y+q.x*q.x*.62/L,e=abs(y),w=.2*L*pow(max(0.,sin(3.1416*pow(t,.72))),.75)+.004; if(e>w) return vec2(0.); float g=abs(fract((q.x-e*.75)*26./L)-.5)*2.; return vec2(max(sm(.95-.55*(1.-e/w),.7-.6*(1.-e/w),g),sm(.009,.004,e)),t); }
vec3 S(vec2 u){ float hz=-.4; vec3 o=mix(mix(vec3(1.,.55,.28),a,.35)*.92,mix(mix(a,b,.6),vec3(.2,.08,.34),.45)*.5,sm(-.45,.95,u.y)); vec2 s=u-vec2(.12,-.16); float sl=length(s); o+=vec3(1.,.8,.5)*(.42*exp(-sl*2.3)+sm(.232,.222,sl)*.55); float cl=ns(vec2(u.x*1.1+T*.03,u.y*9.)); o+=vec3(1.,.6,.5)*.16*sm(.56,.95,cl)*sm(-.3,.4,u.y);
 if(u.y<hz){ float dp=hz-u.y,ph=9.*log(dp*7.+.2)+2.*ns(vec2(u.x*2.+T*.2,dp*9.)); float gl=sm(.45,1.,ns(vec2(u.x*5.,ph*1.4-T*1.6))); o=mix(mix(vec3(.9,.42,.3),a,.4)*.42,mix(b,vec3(.05,.03,.14),.6)*.36,sm(0.,.6,dp)); o+=vec3(1.,.72,.42)*(gl*.9+.18)*exp(-pw2((u.x-.12)/(.16+dp*.8))); o+=a*.1*gl; }
 float sh=0.; for(int k=0;k<2;k++){ float K=float(k),sd=K<.5?1.:-1.,sw=.03*sin(T*.6+K*2.); vec2 cr=vec2(sd*(1.32-.12*K)+sw,.52-.2*K),q=u-cr; float tx=sd*(1.62-.1*K)-sd*.3*pow(clamp((u.y+1.)/(cr.y+1.),0.,1.),1.6)+sw*(u.y+1.)*.6; if(u.y<cr.y) sh=max(sh,sm(.006,-.004,abs(u.x-tx)-.03-.012*(cr.y-u.y)-.004*step(.5,fract(u.y*17.)))); if(dot(q,q)<.72) for(int i=0;i<9;i++){ float f=float(i); sh=max(sh,leaf(q,-3.5+f*.5+.05*sin(T*.8+f*1.3+K),.62+.16*sin(f*2.4+K)).x); } }
 o=mix(o,mix(vec3(.03,.012,.05),b*.06,.4),sh*.97); return o*(.68+.36*ct(u)); }`,
);
Sty(
  "lowpoly",
  "Folded Paper",
  { g: "edm kpop indie pop classic", m: "chill uplifting ethereal cosmic dreamy", e: [0.2, 0.8], fx: "slide" },
  `
vec2 pt(vec2 i){ vec2 n=h22(i); return i+.5+.36*sin(T*.32+TAU*n); }
vec3 S(vec2 u){ vec2 p=u*2.5+Z,i0=floor(p)-1.,P[16]; for(int y=0;y<4;y++)for(int x=0;x<4;x++) P[y*4+x]=pt(i0+vec2(float(x),float(y))); vec3 o=vec3(0.); float hit=0.; for(int y=0;y<3;y++){ for(int x=0;x<3;x++){ if(hit>0.) continue; vec2 g=i0+vec2(float(x),float(y)),A=P[y*4+x],Bv=P[y*4+x+1],C=P[y*4+x+4],Dv=P[y*4+x+5],e1=C-Bv,e2=p-Bv; float sd=step(0.,e1.x*e2.y-e1.y*e2.x)*2.-1.; vec2 t0=sd*(e1.x*(A.y-Bv.y)-e1.y*(A.x-Bv.x))>0.?A:Dv,t1=Bv,t2=C,v0=t1-t0,v1=t2-t0,v2=p-t0; float de=v0.x*v1.y-v1.x*v0.y,s=(v2.x*v1.y-v1.x*v2.y)/de,t=(v0.x*v2.y-v2.x*v0.y)/de; if(s>=0.&&t>=0.&&s+t<=1.){ float n=h2(g+(t0.x==A.x&&t0.y==A.y?0.:.5)+3.),li=.5+.5*sin(T*.4+n*TAU+dot(t0,vec2(.5,.8))); vec2 cn=(t0+t1+t2)/3.; vec3 k1=pal(cn.x*.09+cn.y*.13+n*.12); o=k1*(.12+.5*li*li)+k1*.35*sm(.03,.0,min(min(s,t),1.-s-t)); hit=1.; } } } return o*(.42+.66*ct(u))*(1.+.12*B); }`,
);
Sty(
  "strings",
  "Harp Strings",
  { g: "classic folk jazz gospel soul", m: "romantic ethereal melancholy chill dreamy", e: [0.0, 0.6], fx: "soft" },
  `
vec3 S(vec2 u){ vec3 o=mix(vec3(.02,.014,.02),mix(a,vec3(.4,.2,.08),.55)*.18,sm(1.2,-.9,u.y+.3*u.x)); o+=vec3(1.,.8,.5)*.12*exp(-length(u-vec2(-1.1,.9))*1.3); float gp=.128+.006*u.y,i0=floor(u.x/gp+15.); for(int i=-1;i<=1;i++){ float f=i0+float(i); if(f<0.||f>29.) continue; float hit=fract(T*.37+h1(f)*7.),am=.017*exp(-hit*4.5)*(1.+B); float y=am*sin((u.y+1.)*1.57)*sin(T*31.+f),d=abs(u.x-(f-14.5)*gp-y),gl=exp(-hit*3.); vec3 k=mix(vec3(1.,.86,.62),pal(f*.07),.35); o+=k*(sm(.0045,.0008,d)*(.15+.75*gl)+exp(-d*60.)*.14*gl); } vec3 w=mix(vec3(.24,.12,.05),vec3(.42,.23,.1),abs(u.y)>.7?fb(u*vec2(3.,30.)):.5); float fr=u.y+.93+.06*sin(u.x*1.4); o=mix(o,w*(.55+.45*sm(-.08,.0,fr)),sm(.004,-.004,fr)); fr=u.y-.9-.1*sin(u.x*1.1+.8); o=mix(o,w*.8,sm(-.004,.004,fr)); return o*(.62+.45*ct(u)); }`,
);
Sty(
  "blossom",
  "Cherry Blossom",
  { g: "kpop folk classic lofi indie", m: "romantic sweet dreamy nostalgic uplifting", e: [0.1, 0.65], fx: "soft" },
  `
vec3 h3(float n){ vec3 p=fract(vec3(n+1.)*vec3(.1031,.1030,.0973)); p+=dot(p,p.yzx+33.33); return fract((p.xxy+p.yzz)*p.zyx); }
vec3 S(vec2 u){ vec3 pk=mix(vec3(1.,.68,.78),a,.35); vec3 o=mix(mix(pk,vec3(.36,.2,.38),.62)*.72,mix(b,vec3(.12,.1,.26),.7)*.75,sm(-1.,1.,u.y)); o+=pk*.2*exp(-length(u-vec2(.4,-.4))*1.2); for(int i=0;i<9;i++){ vec3 h=h3(float(i)); vec2 q=u-vec2((h.x-.5)*3.6,(h.y-.5)*2.); float r=.1+.16*h.z,d=dot(q,q); if(d<r*r) o+=pk*sm(r,r*.6,sqrt(d))*.075; }
 if(u.y>.2){ float tr=9.; vec2 p0=vec2(-2.,.86); for(int i=0;i<6;i++){ float f=float(i); vec2 p1=p0+vec2(.36,-.03-.05*sin(f*1.9)); if(abs(u.x-p1.x)<.62){ tr=min(tr,ln(u,p0,p1)-(.034-.0045*f)); vec2 tw=p1+vec2(.17,(mod(f,2.)*2.-1.)*(.17-.01*f)); tr=min(tr,ln(u,p1,tw)-.008); for(int k=0;k<3;k++){ float K=float(k); vec2 fl=u-(k==0?tw:k==1?mix(p1,tw,.5):p1+vec2(-.08,.05))-vec2(.02*sin(T*.6+f+K),0.); float dd=dot(fl,fl); if(dd<.0055){ float an=atan(fl.y,fl.x)+f+K,r=sqrt(dd)/(.052+.012*sin(f*3.+K)),pe=.62+.38*abs(cos(an*2.5)); o=mix(o,mix(vec3(1.,.93,.95),pk,.45*r),sm(pe+.06,pe-.06,r)*step(-2.,u.x)); o=mix(o,vec3(.85,.3,.42),sm(.22,.12,r)); } } } p0=p1; } o=mix(o,vec3(.13,.07,.08),sm(.004,-.004,tr)*.94); }
 for(int k=0;k<3;k++){ float K=float(k),s=2.2+K*1.3; vec2 p=(u+vec2(-T*.09*(1.+K*.3)+.12*sin(T*.5+u.y*2.),T*.13*(1.+K*.35)))*s,i=floor(p); float n=h2(i+K*11.); if(n>.62){ vec2 f=fract(p)-.5-(h22(i)-.5)*.6; f*=rt(T*(.6+n)+n*20.); f.x/=.35+.65*abs(cos(T*(1.+n)+n*9.)); float d=length(f*vec2(1.,1.6))-.06; o=mix(o,mix(vec3(1.,.9,.94),pk,.4),sm(.02,-.02,d)*(.9-.2*K)); } } return o*(.66+.4*ct(u)); }`,
);
Sty(
  "snownight",
  "Snowy Night",
  { g: "holiday classic folk lofi jazz", m: "christmas melancholy lonely dreamy chill sweet", e: [0.0, 0.6], fx: "soft" },
  `
vec3 S(vec2 u){ vec3 o=mix(mix(vec3(.2,.28,.48),mix(a,b,.6)*.5,.3),vec3(.012,.024,.07),sm(-.7,.95,u.y)); vec2 m=u-vec2(-1.05,.52); float ml=length(m); o+=vec3(.92,.96,1.)*(sm(.15,.143,ml)*(.8+.12*ns(u*18.))+.16*exp(-ml*2.4)); o+=st(u+3.,11.,1.2)*.5*sm(-.1,.6,u.y);
 for(int i=0;i<4;i++){ float f=float(i),sc=8.6-f*1.9,y=-.3-.18*f+.11*sin(u.x*(1.2+.4*f)+f*2.+Z)+.03*sin(u.x*4.+f); float far=1.-f*.3;
  for(int j=0;j<2;j++){ float J=float(j),x=u.x*sc+f*3.+J*.47,ti=floor(x),n=h2(vec2(ti+J*31.,f)); if(n<.32) continue; float xx=(x-ti-.5)/(1.-.2*J)-(n-.66)*.3,h=(.17+.17*n)*(1.+.42*f),ty=(u.y-y+.02)/h; if(ty<0.||ty>1.) continue; float ly=ty*(5.+floor(n*3.)),lf=fract(ly),wd=(1.-ty)*(.5-.2*lf)*sc*h*.62+.012,e=abs(xx)-wd-.02*sin(ly*19.+xx*40.); vec3 tc=mix(vec3(.02,.045,.08),vec3(.1,.16,.27),far*.8); tc=mix(tc,vec3(.74,.84,1.)*(.42+.3*f*.33),sm(.5,1.,abs(xx)/wd)*sm(.75,.1,lf)*.7+.35*sm(.35,.0,lf)*sm(.9,.2,abs(xx)/wd)*step(xx,.0)); o=mix(o,tc,sm(.03,-.01,e)); }
  float sh=ns(vec2(u.x*3.+f*7.,(u.y-y)*7.)); vec3 sn=mix(vec3(.34,.44,.66),vec3(.7,.8,.97),f/3.)*(.5+.32*sm(-.34,.0,u.y-y)+.16*sh); o=mix(o,sn*.8+vec3(.9,.95,1.)*.16*sm(.03,.0,abs(u.y-y)),sm(.004,-.004,u.y-y)); }
 for(int k=0;k<4;k++){ float K=float(k),s=3.+K*2.6; vec2 p=(u+vec2(.1*sin(T*.4+K*2.+u.y*1.5)+T*.02,T*(.16+.05*K)))*s,i=floor(p),f=p-i-.5; float n=h2(i+K*13.); f-=(h22(i)-.5)*.72; o+=vec3(.92,.96,1.)*step(.42,n)*sm(.1-.012*K,.015,length(f))*(.7-.12*K); } return o*(.72+.32*ct(u)); }`,
);
Sty(
  "dunes",
  "Desert Dunes",
  { g: "country latin rock hiphop reggae folk", m: "summer lonely storm nostalgic chill fierce", e: [0.1, 0.75], fx: "sweep" },
  `
vec3 S(vec2 u){ vec3 h=mix(vec3(1.,.56,.24),a,.28); vec3 o=mix(h*.85,mix(vec3(.22,.13,.32),b*.35,.4),sm(-.35,1.05,u.y)); vec2 s=u-vec2(-.72,.18); o+=vec3(1.,.82,.52)*(sm(.17,.16,length(s))*.75+.32*exp(-length(s)*2.3)); for(int i=0;i<5;i++){ float f=float(i); float x=u.x*(.55+.17*f)+f*2.7+Z+T*.004*(f+1.); float y=.0-.2*f+.24*(1.-.1*f)*(1.-pow(abs(fract(x*.42)-.5)*2.,1.35))-.09; float cr=fract(x*.42); float d=u.y-y; vec3 li=mix(h*1.02,h*.42+b*.03,sm(.44,.56,cr+(u.y-y)*.35)*sm(1.,.72,cr)); li*=1.-.13*f; li*=.92+.1*sin((u.y-y)*(120.-f*12.)+sin(u.x*9.+f)*2.5+f); li=mix(li,h*.9,exp(-f*1.1)*.42); o=mix(o,li,sm(.004,-.004,d)); float wd=exp(-abs(d-.012)*60.)*ns(vec2(u.x*7.-T*2.2,f+T*.3)); o+=vec3(1.,.8,.55)*wd*.16; } return o*(.66+.38*ct(u)); }`,
);
Sty(
  "cathedral",
  "Cathedral Light",
  { g: "gospel classic metal rnb rock", m: "ethereal dark anthem melancholy uplifting eerie", e: [0.05, 0.8], fx: "iris" },
  `
vec3 S(vec2 u){ vec3 o=vec3(.02,.018,.026); float gl=0.; for(int i=0;i<5;i++){ float f=float(i),x=(f-2.)*.82; vec2 q=u-vec2(x,.12); float w=.24,ar=q.y>.18?max(length(q-vec2(-w*.55,.18))-w*1.55,length(q-vec2(w*.55,.18))-w*1.55):max(abs(q.x)-w,-q.y-.62); float in_=sm(.006,-.006,ar); vec2 g=q*vec2(9.,7.),gi=floor(g); float ld=min(min(abs(fract(g.x)-.5),abs(fract(g.y)-.5))*1.,1.); vec3 gc=mix(pal(h2(gi+f*3.)*2.),vec3(1.,.86,.55),.42)*(.5+.5*h2(gi+f)); gc*=.25+.75*sm(.0,.07,.5-abs(fract(g.x)-.5))*sm(.0,.07,.5-abs(fract(g.y)-.5)); o=mix(o,gc*(.72+.35*B+.18*sin(T*.4+f)),in_); o+=vec3(.12,.1,.1)*sm(.03,.0,abs(ar-.03))*.7; }
 float cl=0.; for(int i=0;i<6;i++){ float x=(float(i)-2.5)*.82; float d=abs(u.x-x)-.085; cl=max(cl,sm(.004,-.004,d)); o=mix(o,vec3(.075,.066,.072)*(.6+.6*cos((u.x-x)*16.)),sm(.004,-.004,d)); }
 float hz=f3(u*1.7+vec2(T*.05,-T*.03)); for(int i=0;i<5;i++){ float f=float(i); vec2 s=u-vec2((f-2.)*.82,.5); s=rt(-.42)*s; float bm=sm(.27,.05,abs(s.x)+.04*s.y)*sm(.05,-.25,s.y)*exp(s.y*.85); o+=mix(pal(f*.21),vec3(1.,.88,.62),.55)*bm*hz*(.44+.2*B); } vec2 p=u*7.+vec2(T*.06,T*.1),i2=floor(p); float n=h2(i2); o+=vec3(1.,.9,.7)*step(.8,n)*sm(.08,.0,length(fract(p)-.5-(h22(i2)-.5)*.6))*.28*(.5+.5*sin(T+n*30.)); float fl=sm(-.7,-.72,u.y); o=mix(o,mix(vec3(.05,.045,.052),mix(a,vec3(1.,.8,.5),.5)*.24,hz*sm(1.6,.0,abs(u.x)))*(.75+.25*step(.5,fract((u.x/(1.1+u.y))*1.6)+0.)),fl); return o*(.62+.45*ct(u)); }`,
);
Sty(
  "mistpeaks",
  "Misty Peaks",
  { g: "folk lofi classic indie country", m: "lonely melancholy chill ethereal dreamy nostalgic", e: [0.0, 0.5], fx: "soft" },
  `
float n1(float x){ float i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(h1(i),h1(i+1.),f); }
vec3 S(vec2 u){ vec3 hi=mix(mix(a,b,.55),vec3(.85,.88,.95),.55)*.52,lo=mix(b*.12,vec3(.02,.035,.06),.6); vec3 o=mix(hi,lo*2.1+.02,sm(-.35,1.05,u.y)); vec2 s=u-vec2(.62,.34); o+=mix(c,vec3(1.),.6)*(.3*sm(.18,.172,length(s))+.12*exp(-length(s)*2.2)); float fg=f3(vec2(u.x*1.3+T*.045,u.y*4.)),fh=f3(vec2(u.x*1.3+T*.08+31.,u.y*4.)); for(int i=0;i<7;i++){ float f=float(i),k=f/6.,x=u.x*(.75+.3*f)+f*5.3+Z+T*.006*(f+1.),y0=.27-.2*f,A=.3*(1.-.07*f); if(u.y>y0+A*.62+.05) continue; float y=y0+A*(n1(x*1.15+f*17.)*.5+n1(x*2.3+f*9.)*.25+n1(x*4.7+f*5.)*.125+n1(x*9.3)*.0625-.4)+.045*(1.-abs(fract(x*1.9)-.5)*2.),d=u.y-y; vec3 m=mix(hi*.92,lo*.42,pow(k,.75)); m=mix(m,hi*1.05,sm(.0,-.34,d)*(1.-k)*.85); o=mix(o,m,sm(.004,-.004,d)); float t=(d+.13)*7.; o=mix(o,hi,mix(fg,fh,fract(f*.37))*exp(-t*t)*.34*(1.-k*.55)); } for(int i=0;i<4;i++){ float f=float(i); vec2 q=u-vec2(fract(T*.012+f*.03+.2)*4.6-2.3-f*.09,.55+.03*sin(T*.5)+f*.035*(mod(f,2.)*2.-1.)); if(abs(q.x)<.045){ float w=abs(q.x)*(.9+.5*sin(T*4.+f)); o=mix(o,lo*.5,sm(.006,.0,abs(q.y-w*.45+.012))); } } return o*(.78+.28*ct(u)); }`,
);
Sty(
  "gears",
  "Clockwork",
  { g: "metal classic indie rock jazz", m: "dark eerie nostalgic midnight halloween", e: [0.2, 0.85], fx: "iris" },
  `
float gear(vec2 p,float r,float n,float w){ p=rt(w)*p; float an=atan(p.y,p.x),d=length(p); float t=r*(1.+.09*sm(-.35,.35,sin(an*n))); float b1=max(d-t,-(d-r*.3)); float sp=abs(mod(an+TAU/10.,TAU/5.)-TAU/10.)*d-.165*r; float hole=max(max(-(sp),d-r*.78),-(d-r*.42)); return max(b1,-hole); }
vec3 S(vec2 u){ vec3 o=vec3(.03,.024,.022)*(.6+.8*f3(u*3.)); vec3 br=mix(vec3(.82,.52,.22),a,.22); float s=T*.32+floor(N)*.13+.13*sm(.0,.25,1.-B); for(int i=0;i<6;i++){ float f=float(i); vec3 g0=i==0?vec3(-1.32,.42,.5):i==1?vec3(-.93,-.52,.36):i==2?vec3(1.38,-.38,.54):i==3?vec3(1.02,.58,.35):i==4?vec3(-1.86,-.28,.3):vec3(1.88,.4,.28); float r=g0.z; vec2 q=u-g0.xy; if(dot(q,q)>(r*1.1+.06)*(r*1.1+.06)) continue; float n=floor(r*34.),W=s*(mod(f,2.)*2.-1.)*.5/r+f; o*=1.-.5*sm(.03,-.01,gear(q-vec2(.016,-.022),r,n,W)); float g=gear(q,r,n,W); if(g<.012){ float an=atan(q.y,q.x),cs=abs(cos(an-.8)),c2=cs*cs; vec3 k=br*(.16+.3*c2*c2*c2*cs+.1*f3(q*22.)); k*=mod(f,3.)<1.?1.:.72; k+=br*.55*sm(.012,.0,abs(g+.008)); o=mix(o,k,sm(.004,-.004,g)); } } return o*(.32+.78*ct(u)); }`,
);
Sty(
  "jungle",
  "Night Jungle",
  { g: "reggae bass latin edm folk", m: "eerie summer storm chill dark", e: [0.2, 0.85], fx: "melt" },
  `
vec3 h3(float n){ vec3 p=fract(vec3(n+1.)*vec3(.1031,.1030,.0973)); p+=dot(p,p.yzx+33.33); return fract((p.xxy+p.yzz)*p.zyx); }
vec3 S(vec2 u){ vec3 gn=mix(vec3(.07,.42,.24),b,.25),ac=mix(a,c,.5)*.42; vec3 o=mix(gn*.14,vec3(.006,.02,.026),sm(.0,1.5,length(u*vec2(.6,1.)))); o+=mix(c,vec3(.7,1.,.8),.5)*.13*exp(-length(u-vec2(.1,.3))*1.7); vec3 F=vec3(0.); float A=1.; for(int i=0;i<18;i++){ float f=17.-float(i),k=f/18.,sd=mod(f,2.)*2.-1.; vec3 h=h3(f),g3=h3(f+31.); float L0=.72+.5*g3.x; vec2 q=u-vec2(sd*(2.05-.35*h.x),-1.05+2.1*h.y); if(dot(q,q)<L0*L0){ q=rt((sd>0.?3.14:0.)+(h.z-.5)*1.7+.05*sin(T*.6+f))*q; if(q.x>0.&&abs(q.y)<.21*L0){ float t=q.x/L0,w=.2*L0*sin(3.14*pow(t,.72)),l=sm(.006,-.006,abs(q.y)-w); if(l>0.){ float v=sm(.0065,.0,abs(q.y))+.5*sm(.12,.0,abs(fract(t*7.-abs(q.y)/L0*2.6)-.5)*.6),e=sm(-.05,.0,abs(q.y)-w); vec3 g=mix(gn*.22,gn*.62,k*g3.y+.15); g=mix(g,ac,step(.8,g3.z)*.7); F+=A*l*(g*(.55+.45*k)*(1.-.3*e)+g*v*.5); A*=1.-l; } } } if(A<.02) break; } o=F+o*A*(.65+.35*A); for(int i=0;i<18;i++){ float f=float(i); vec2 q=u-vec2(sin(T*.13*(1.+fract(f*.618))+f*2.)*1.7,cos(T*.11+f*1.7)*.8); float d=dot(q,q); if(d<.05){ float s=.5+.5*sin(T*1.7+f*2.6); o+=mix(vec3(.75,1.,.35),c,.25)*(.00045/(d+.0005)-.0089)*s*s*s*1.4; } } return o*(.72+.34*ct(u)); }`,
);
Sty(
  "hearts",
  "Heart Lights",
  { g: "pop rnb kpop soul country", m: "romantic sweet sensual heartbreak euphoric", e: [0.1, 0.75], fx: "iris" },
  `
vec3 h3(float n){ vec3 p=fract(vec3(n+1.)*vec3(.1031,.1030,.0973)); p+=dot(p,p.yzx+33.33); return fract((p.xxy+p.yzz)*p.zyx); }
float hrt(vec2 p){ p.x=abs(p.x); p.y+=.18; return p.y+p.x>1.?length(p-vec2(.25,.75))-.3535:sqrt(min(dot(p-vec2(0.,1.),p-vec2(0.,1.)),dot(p-.5*max(p.x+p.y,0.),p-.5*max(p.x+p.y,0.))))*sign(p.x-p.y); }
vec3 S(vec2 u){ vec3 k=mix(a,vec3(1.,.25,.42),.35); vec3 o=mix(k*.36,mix(b,vec3(.12,.02,.14),.62)*.42,sm(-1.,1.,u.y+.14*sin(u.x*1.6+T*.25))); o+=mix(k,c,.4)*.13*exp(-length((u-vec2(.3*sin(T*.1),-.95))*vec2(.55,1.))*1.7);
 for(int i=0;i<14;i++){ float f=float(i); vec3 h0=h3(f+1.); float z=h0.x,s=.085+.22*z*z; vec2 q=(u-vec2((fract(f*.618+.14*h0.y)-.5)*3.9+.09*sin(T*.4+f),fract(h0.z+T*.016*(1.+z))*2.8-1.4))/s; if(dot(q,q)<1.75){ q=rt(.28*sin(T*.5+f*2.))*q; float d=hrt(q*.92+vec2(0.,.36)),bl=.035+.3*abs(z-.55); vec3 kk=mix(k,pal(f*.3),.4); float in_=sm(bl,-bl,d); o=mix(o,kk*(.5+.34*q.y+.1),in_*(.34+.3*z)); o+=kk*.42*sm(.07+bl,.0,abs(d))*(.55+.6*z)*(1.+.4*B); o+=vec3(1.,.9,.95)*.3*in_*sm(.22,.05,length((q-vec2(-.3,.32))*vec2(1.,1.6)))*(1.-abs(z-.55)); } }
 vec2 p=u*7.+vec2(0.,-T*.22),i=floor(p),f=p-i-.5; float n=h2(i); f-=(h22(i)-.5)*.6; o+=mix(c,vec3(1.),.6)*step(.7,n)*sm(.05,.0,length(f))*(.3+.7*pow(.5+.5*sin(T*2.+n*50.),4.))*.7; return o*(.62+.48*ct(u)); }`,
);
// --- the looks from the first version, now drawn behind the words like all others ---
Sty(
  "warpstars",
  "Star Warp",
  { old: 1, g: "edm synth bass rock", m: "hyper cosmic euphoric", e: [0.5, 1], fx: "zoom" },
  `
vec3 S(vec2 u){ vec3 o=mix(vec3(.004,.004,.02),b*.05,length(u)*.6); for(int i=0;i<8;i++){ float f=float(i),z=fract(f/8.+T*.17),s=mix(9.,.6,z); vec2 p=u*s+f*7.3,g=floor(p),q=fract(p)-.5; float n=h2(g+f); q-=(h22(g)-.5)*.7; vec2 dr=normalize(u+.0001); float al=dot(q,dr),ac=length(q-dr*al); o+=mix(pal(n*3.),vec3(1.),.5)*step(.72,n)*sm(.05,.0,ac)*sm(.05+.36*z*(1.+B),.0,abs(al))*z*z*sm(1.,.86,z)*1.5; } return o; }`,
);
Sty(
  "lowfog",
  "Low Fog",
  { old: 1, g: "rock metal indie folk hiphop", m: "dark eerie halloween storm melancholy heartbreak lonely", e: [0.05, 0.7], fx: "ink" },
  `
vec3 S(vec2 u){ vec3 o=mix(vec3(.05,.055,.075)+mix(a,b,.5)*.05,vec3(.008,.008,.018),sm(-.9,.8,u.y)); vec2 p=u*vec2(.9,1.7); float f=fb(p+vec2(T*.08,0.)+fb(p*1.3-vec2(T*.05,0.))*1.1); float g=sm(.35,-1.05,u.y+.25*(f-.5)); o+=mix(vec3(.55,.58,.68),mix(a,b,.5),.32)*f*g*.75*(1.+.2*B); vec2 m=u-vec2(.95,.52); o+=vec3(.85,.88,1.)*(sm(.13,.122,length(m))*.6*(.7+.5*f)+.1*exp(-length(m)*2.4)); return o; }`,
);
Sty(
  "bokeh",
  "Soft Bokeh",
  { old: 1, g: "rnb lofi pop jazz soul indie", m: "romantic sweet sensual lofi chill dreamy", e: [0.0, 0.6], fx: "soft" },
  `
vec3 h23(vec2 p){ vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973)); q+=dot(q,q.yxz+33.33); return fract((q.xxy+q.yzz)*q.zyx); }
vec3 S(vec2 u){ vec3 o=mix(mix(a,b,.4)*.24,mix(b,a,.3)*.07+vec3(.01,.01,.026),sm(-1.,1.,u.y)); for(int l=0;l<3;l++){ float K=float(l),cs=.95-.23*K; vec2 p=vec2(u.x+K*3.7,u.y-T*.02*(1.+.5*K))/cs,i0=floor(p-.5); for(int j=0;j<4;j++){ vec2 id=i0+vec2(mod(float(j),2.),floor(float(j)*.5)); vec3 h=h23(id+K*37.+61.); if(h.x>.6) continue; float z=h.x*1.66,r=.04+.15*z*z,bl=.12+.4*abs(z-.5),R=r*(1.+bl),f=h.y*31.; vec2 q=(p-id-.5-(h.yz-.5)*.7)*cs-vec2(.05*sin(T*.3+f),0.); float d=dot(q,q); if(d<R*R){ d=sqrt(d); o+=mix(pal(h.z*3.),vec3(1.,.85,.65),.2)*(sm(R,r*(1.-bl),d)*.36+sm(r*.14,.0,abs(d-r*.94))*.16)*(.62+.38*sin(T*.6+f*2.1))*(.8+.5*B); } } } return o*(.66+.42*ct(u)); }`,
);
Sty(
  "sunrays",
  "Sun Rays",
  { old: 1, g: "gospel pop country folk soul", m: "uplifting summer anthem euphoric ethereal", e: [0.3, 1], fx: "sweep" },
  `
vec3 S(vec2 u){ vec2 s=u-vec2(.1*sin(T*.1),1.25); float an=atan(s.x,-s.y),r=length(s); vec3 o=mix(mix(b,a,.3)*.16,mix(a,vec3(1.,.8,.5),.4)*.42,exp(-r*.75)); float w=ns(vec2(an*7.+T*.08,1.))*.6+ns(vec2(an*17.-T*.11,5.))*.4; o+=mix(vec3(1.,.86,.58),pal(an*.4+.2),.42)*pow(w,1.7)*exp(-r*.52)*1.15*(1.+.35*B); return o*(.66+.42*ct(u)); }`,
);
