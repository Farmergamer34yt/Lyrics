// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Pictures for K-pop
// ---------- the option lists grow ----------
// ---------- K-pop pictures: stages, streets, sets and patterns ----------
Sty(
  "kpstage",
  "Comeback stage",
  { g: "kpop", m: "hyper euphoric party anthem fierce flex", e: [0.4, 1], fx: "zoom", kc: "crush cyber street royal" },
  `
vec3 S(vec2 u){ vec3 o=vec3(.012,.01,.02); if(u.y>-.38){ vec2 g=vec2(u.x*20.,(u.y+.38)*20.),i=floor(g),f=fract(g)-.5; float v=eq(abs(i.x+.5)/36.),on=step(i.y,v*22.-1.),rg=sm(.15,.0,abs(length(i/20.-vec2(0.,.5))-mod(T*.5+B*.1,1.6))); vec3 k=mix(a,b,i.y/24.); o+=(k*on*.95+c*rg*.75+k*.08)*sm(.5,.3,max(abs(f.x),abs(f.y)))*sm(1.75,1.3,abs(u.x)); }
 else { float r=-.38-u.y,v=eq(abs(floor(u.x*20.)+.5)/36.); o+=mix(a,b,r*1.4)*step(r*14.,v*22.)*exp(-r*3.2)*.55*(.72+.28*sin(u.x*126.)); o+=c*.1*exp(-r*7.)+.5*exp(-abs(u.y+.38)*160.)*mix(a,vec3(1.),.6); }
 for(int i=0;i<6;i++){ float f=float(i); vec2 p=rt(sin(T*.7+f*1.3)*.5)*(u-vec2((f-2.5)*.64,1.08)); float w=.02-.15*p.y; o+=pal(f*.17)*sm(w,0.,abs(p.x))*step(p.y,0.)*exp(p.y*.9)*(.24+.34*B); }
 for(int k=0;k<3;k++){ float K=float(k),s=10.-K*2.4,x=u.x*s+K*.37,i=floor(x),n=h1(i+K*31.); vec2 q=vec2((fract(x)-.5-.25*sin(T*2.4+i*.35))/s,u.y+.7+.13*K-.07*n-.03*sin(T*4.8+i*.35)); o+=mix(a,c,step(.6,n))*(.0016+.0008*K)/(dot(q,q)+.0011)*.42; } return o*(.76+.34*ct(u)); }`,
);
Sty(
  "kpsticks",
  "Light stick ocean",
  {
    g: "kpop",
    m: "euphoric dreamy romantic uplifting anthem sweet lonely",
    e: [0.15, 1],
    fx: "sweep",
    kc: "fresh dream royal school ballad",
  },
  `
vec3 S(vec2 u){ vec3 o=mix(b*.07,vec3(.012,.009,.024),sm(-.3,1.,u.y)); o+=mix(a,c,.4)*.5*exp(-length((u-vec2(0.,.5))*vec2(.55,1.7))*2.3)*(.75+.5*B); o+=vec3(1.)*.3*exp(-abs(u.y-.37)*70.)*sm(.9,.2,abs(u.x)); if(u.y>.62) return o;
 float cb=floor(T*.2)*.33; for(int i=0;i<12;i++){ float f=float(i),k=f/11.,s=.013+.062*k*k,y=.34-1.42*k*k-.06*k; if(abs(u.y-y+s)>s*7.) continue; float g=u.x/s/2.3+f*.5,i0=floor(g),n=fract(i0*.6180+f*.37+.11*sin(i0*1.7+f)),x=(i0+.5-f*.5)*s*2.3+(n-.5)*s*.8,sw=sin(T*2.5+x*1.5+f*.3)*s*.9; vec2 q=u-vec2(x+sw,y+s*1.5*(n-.5)); vec3 kc=mix(pal(floor((x*.16-T*.12+f*.03)*3.)/3.+cb),vec3(1.),.28);
  o*=1.-.82*sm(s*1.15,s*.5,length((u-vec2(x,y-s*3.1))*vec2(1.,.62)));
  float st2=q.y<0.&&q.y>-s*2.?sm(s*.17,s*.05,abs(q.x+sw*.4*(-q.y/s))):0.,dd=dot(q,q); o+=kc*(st2*.3*k+(sm(s*.46,s*.24,sqrt(dd))*1.05+s*s*.5/(dd+s*s*.4)*.55)*(.5+.5*k)*(.8+.4*B)); } return o; }`,
);
Sty(
  "kpneon",
  "Neon alley",
  {
    only: "kpop",
    g: "kpop hiphop rnb synth",
    m: "midnight flex moody retro groove rainy",
    e: [0.2, 0.9],
    fx: "glitch",
    kc: "street city noir",
  },
  `
float jm(vec2 p,float n){ return n<.2?abs(length(p)-.3):n<.4?abs(bx(p,vec2(.27))):n<.6?min(ln(p,vec2(-.3,.28),vec2(.3,.28)),ln(p,vec2(.3,.28),vec2(.3,-.3))):n<.8?min(ln(p,vec2(-.3,.3),vec2(-.3,-.28)),ln(p,vec2(-.3,-.28),vec2(.3,-.28))):min(ln(p,vec2(0.,.32),vec2(-.3,-.3)),ln(p,vec2(0.,.32),vec2(.3,-.3))); }
float syl(vec2 p,float n){ float d=jm((p-vec2(-.15,.1))*1.8,fract(n*7.3))/1.8,v=fract(n*13.7); d=min(d,ln(p,vec2(.27,.4),vec2(.27,-.16))); d=min(d,v<.5?ln(p,vec2(.27,.12),vec2(.4,.12)):ln(p,vec2(.27,.12),vec2(.14,.12))); return fract(n*31.)>.45?min(d,jm((p-vec2(.04,-.32))*vec2(1.9,2.9),fract(n*17.))/2.4):d; }
vec3 sg(vec2 u){ vec3 o=mix(b*.05,vec3(.01,.012,.03),.5); float w=h2(floor(u*vec2(9.,13.)+Z)); o+=mix(c,vec3(1.,.8,.5),.6)*step(.86,w)*.1*step(.25,abs(u.x)); for(int i=0;i<9;i++){ float f=float(i),sd=mod(f,2.)*2.-1.,z=.35+f*.09; float x=sd*(1.95-f*.19),s=.36-.028*f,yo=.32+.34*(h1(f+Z)-.4); vec2 q=(u-vec2(x,yo))/s; float bd=bx(q,vec2(.52,1.9)); if(bd<1.2){ vec3 k=pal(h1(f*3.)+.1); float fl=step(.06,fract(T*(.6+h1(f))+h1(f*7.)))*.5+.5; vec2 g=vec2(q.x,q.y*.92); float cy=floor(g.y+.5); float d=abs(cy)<1.6?syl(vec2(g.x,g.y-cy),h1(f*9.+cy+Z)):1.; o=mix(o,vec3(.02,.015,.03),sm(.02,-.02,bd)); o+=k*(sm(.05,.02,abs(bd+.06))*.8+.035/(abs(bd+.06)+.09)*.6+step(bd,0.)*(sm(.055,.02,d)*1.2+.05/(d+.06)*.45))*fl*(1.-f*.05); } } return o; }
vec3 S(vec2 u){ if(u.y>-.42) return sg(u)*(.95+.25*B); vec2 r=vec2(u.x+.03*sin(u.y*42.+T*2.)*(.3-u.y*.4),-.84-u.y); vec3 o=(sg(r)+sg(r+vec2(.02,.03)))*.36; float n=ns(vec2(u.x*5.,u.y*16.)); return o*(.55+.6*n)+vec3(.7,.8,1.)*.05*step(.975,h2(floor(vec2(u.x*40.,u.y*30.)+floor(T*9.)))); }`,
);
Sty(
  "kphanok",
  "Hanok night",
  {
    only: "kpop",
    g: "kpop folk classic",
    m: "nostalgic serene romantic midnight melancholy anthem",
    e: [0, 0.65],
    fx: "soft",
    kc: "royal ballad noir",
  },
  `
vec3 S(vec2 u){ vec3 o=mix(mix(a*.4,vec3(.2,.13,.3),.5),mix(b*.12,vec3(.02,.02,.06),.6),sm(-.5,1.,u.y)); vec2 m=u-vec2(.5,.36); o+=mix(vec3(1.,.93,.78),c,.15)*(sm(.36,.35,length(m))*(.78+.12*fb(m*5.))+.2*exp(-length(m)*1.9)); o+=st(u,9.,1.)*.4*sm(0.,.8,u.y);
 for(int i=0;i<4;i++){ float f=float(i),w=.62+.17*f,y0=-.06-.24*f,x=u.x+f*.61+Z*.1,ix=floor(x/(w*2.)),r=(x-(ix+.5)*w*2.)/w,n=h1(ix+f*7.); y0+=.1*(n-.5); float h=.25+.05*f; float up=y0+h*(1.-pow(abs(r),1.25))*sm(1.05,.9,abs(r))+.05*pow(abs(r),7.); float lo=y0-.045+.1*pow(abs(r),5.); vec3 tc=mix(vec3(.075,.08,.13),b*.12,.4)*(1.-.12*f); float tl=.62+.38*sm(.1,.5,abs(fract(r*(13.+f*2.))-.5));
  float in_=step(u.y,up)*step(lo,u.y); float wl=step(u.y,lo)*step(abs(r),.8); vec2 g=fract(vec2(r*7.,(u.y-lo)*22.))-.5; float lat=step(.1,abs(g.x))*step(.1,abs(g.y)); vec3 wn=mix(vec3(1.,.72,.36),c,.2)*(.55+.12*sin(T*2.+n*20.))*step(.35,h1(ix*3.+floor(r*3.5)+f)); o=mix(o,vec3(.03,.025,.04)+wn*lat*sm(-.3,-.02,u.y-lo)*.75,wl); o=mix(o,vec3(.02,.02,.035),step(u.y,lo)*step(.8,abs(r))); o=mix(o,tc*tl+.12*a*sm(.03,.0,up-u.y),in_); }
 for(int i=0;i<5;i++){ float f=float(i); vec2 q=u-vec2((f-2.)*.78+.02*sin(T+f),.62-.1*cos((f-2.)*.9)-.02*sin(T*1.3+f)); o+=mix(vec3(1.,.42,.2),a,.4)*(sm(.075,.055,length(q*vec2(1.,1.25)))*.9+.012/(dot(q,q)+.02)*.42); } return o; }`,
);
Sty(
  "kpdan",
  "Dancheong",
  {
    only: "kpop",
    g: "kpop folk",
    m: "anthem party groove uplifting euphoric nostalgic",
    e: [0.25, 0.95],
    fx: "iris",
    kc: "royal carnival",
  },
  `
vec3 tr5(float i){ i=mod(i,5.); return i<1.?vec3(.05,.42,.42):i<2.?vec3(.8,.16,.14):i<3.?vec3(.95,.72,.2):i<4.?vec3(.1,.24,.6):vec3(.96,.93,.84); }
vec3 S(vec2 u){ vec2 p=u*1.15+vec2(T*.03,0.); vec2 g=floor(p/1.1+.5); p-=g*1.1; float odd=mod(g.x+g.y,2.); p=rt(T*.08*(odd*2.-1.)+.12*B)*p; float r=length(p),an=atan(p.y,p.x); vec3 o=mix(vec3(.03,.13,.13),b*.18,.4); for(int i=0;i<6;i++){ float f=float(i),R0=.56-.085*f,np=f<1.?16.:f<3.?8.:f<4.?12.:6.; float pt=R0*(.8+.2*abs(cos(an*np*.5+f*.6))); vec3 k=mix(tr5(f+odd*2.),pal(f*.2),.38); float e=r-pt; o=mix(o,k*(.62+.38*sm(-.09,0.,e)),sm(.004,-.004,e)); o=mix(o,vec3(.98,.95,.86),sm(.0065,.002,abs(e))*.8); }
 float d2=abs(abs(p.x)+abs(p.y)-.66); o=mix(o,mix(vec3(.95,.72,.2),c,.3),sm(.012,.006,d2)); o+=mix(vec3(1.,.9,.6),a,.4)*sm(.05,.0,abs(r-fract(T*.35)*.9))*.35; return o*(.45+.35*ct(u)+.12*B); }`,
);
Sty(
  "kphan",
  "Rainbow bridge",
  { g: "kpop pop synth", m: "romantic midnight nostalgic dreamy euphoric", e: [0.1, 0.75], fx: "sweep", kc: "city summer ballad" },
  `
vec3 S(vec2 u){ vec3 o=mix(mix(a,b,.6)*.36,vec3(.02,.02,.06),sm(-.2,1.,u.y)); float wy=-.42; vec2 p=u; float rf=step(p.y,wy); float dp=max(0.,wy-u.y),ph=8.*log(dp*6.+.22)+2.2*ns(vec2(u.x*2.6+T*.25,dp*9.)); if(rf>.5){ p.y=wy+dp*(1.15+.9*dp)+(.004+.05*dp)*sin(ph*1.3+T*1.6); p.x+=(.002+.04*dp)*sin(ph-T*2.1)+(.001+.022*dp)*sin(ph*1.9+T*1.5+u.x*5.); } for(int i=0;i<2;i++){ float f=float(i),x=p.x*(6.+3.*f)+f*7.+Z,ix=floor(x),h=-.02+(.16+.3*h1(ix+f*3.))*(1.-.35*f); if(h1(ix)>.9)h+=.22*sm(.25,.05,abs(fract(x)-.5)); float bd=step(p.y,h)*step(wy,p.y); vec2 w=fract(vec2(x*5.,p.y*26.)); o=mix(o,mix(b*.09,vec3(.03,.03,.07),.5)*(1.+f*.5),bd*.94); o+=mix(vec3(1.,.8,.5),c,.4)*bd*step(.62,h2(floor(vec2(x*5.,p.y*26.))+f))*step(.3,w.x)*step(.4,w.y)*.42; }
 float dk=.0+.05*cos(p.x*.9); float d=abs(p.y-dk); o=mix(o,vec3(.06,.05,.08),sm(.04,.032,d)); o+=vec3(1.,.9,.7)*.6*sm(.006,.0,abs(p.y-dk-.036)); o+=vec3(1.,.95,.8)*sm(.02,.0,length(vec2(fract(p.x*7.-T*.6)-.5,(p.y-dk-.055)*7.)))*1.2; float fl=(dk-.03-p.y); if(fl>0.&&p.y>wy){ float n=ns(vec2(p.x*70.+fl*9.*sin(p.x*2.),fl*5.-T*3.4)),e=sm(.55,.0,fl); vec3 k=pal(p.x*.32+T*.06); o=mix(o,k*(.45+.9*n)+.12,sm(.25,.8,n*(.55+.6*e)+.12)*(.52+.42*e)); }
 o+=pal(u.x*.32+T*.06)*.18*exp(-abs(u.y-wy)*9.); float gl=ns(vec2(u.x*3.4+T*.2,ph*1.5-T*1.3)); return rf>.5?o*(.36+.42*gl)*sm(1.1,.0,dp)+mix(a,b,.5)*.05*gl:o; }`,
);
Sty(
  "kpholo",
  "Photocard foil",
  { g: "kpop pop", m: "sweet euphoric hyper party flex", e: [0.25, 0.95], fx: "prism", kc: "y2k fresh dream" },
  `
float s4(vec2 p,float r){ p=abs(p); return pow(p.x,.55)+pow(p.y,.55)-pow(r,.55); }
vec3 S(vec2 u){ float w=f3(u*1.3+Z)*1.2; float h=u.x*.42+u.y*.55+w+T*.05+M.x*.8; vec3 r=.5+.5*cos(TAU*(h*1.6+vec3(0.,.33,.67))); vec3 o=mix(mix(a,b,.5+.5*sin(h*5.)),r,.42)*(.42+.2*sin(h*9.)); vec2 g=rt(.4)*u*4.6,i=floor(g),f=fract(g)-.5; float n=h2(i); float tw=pow(.5+.5*sin(T*1.6+n*30.+h*14.),4.); float s=s4(f*(n>.5?1.:1.5),.32); o+=mix(vec3(1.),r,.5)*sm(.03,-.05,s)*(.12+.75*tw); vec2 g2=rt(.4)*u*18.; float n2=h2(floor(g2)); o+=r*step(.8,n2)*sm(.35,.1,length(fract(g2)-.5))*pow(.5+.5*sin(T*2.5+n2*50.+h*20.),6.)*.8; float sh=u.x*.8+u.y*.5-mod(T*.55,4.6)+2.3; o+=vec3(1.)*(.3*sm(.26,.0,abs(sh))+.35*sm(.03,.0,abs(sh-.34)))*(.6+.4*B); return o*(.8+.25*ct(u)); }`,
);
Sty(
  "kpglit",
  "Glitter rush",
  { g: "kpop pop edm", m: "party flex euphoric sweet hyper sensual", e: [0.3, 1], fx: "burn", kc: "y2k royal crush carnival" },
  `
vec3 S(vec2 u){ float s=u.y+.24*sin(u.x*1.5+T*.4)+.15*f3(u*2.+T*.08); vec3 o=mix(a,b,sm(-.9,.9,s))*.26; for(int k=0;k<5;k++){ float K=float(k),z=15.+K*13.; vec2 p=rt(K*.7)*u*z+vec2(0.,T*(.5+.25*K)),i=floor(p),f=fract(p)-.5; float n=h2(i+K*7.); f-=(h22(i)-.5)*.5; float tw=pow(abs(sin(T*(1.1+n)+n*60.+s*5.)),14.); float d=max(abs(f.x*cos(n*6.)+f.y*sin(n*6.)),abs(-f.x*sin(n*6.)+f.y*cos(n*6.))); vec3 kc=mix(pal(n*2.+s*.3),vec3(1.),.35+.5*tw); o+=kc*sm(.3,.12,d)*step(.35,n)*(.1+1.25*tw)*(1.1-K*.13); o+=kc*tw*step(.93,n)*(sm(.03,.0,abs(f.x))+sm(.03,.0,abs(f.y)))*sm(.5,.0,length(f))*1.3; } return o*(.8+.3*ct(u)+.18*B); }`,
);
Sty(
  "kpset",
  "Color set",
  { g: "kpop pop", m: "sweet euphoric party groove uplifting chill", e: [0.2, 0.9], fx: "slide", kc: "fresh summer school y2k" },
  `
vec3 S(vec2 u){ float q=mod(floor(N/8.),3.); vec3 k=q<1.?a:q<2.?b:c,k2=q<1.?b:q<2.?c:a; k=mix(k,vec3(1.,.93,.96),.34); vec2 s=vec2(.92,.5); vec2 v=abs(u)/s; float z=max(v.x,v.y); vec3 o; if(z<1.){ o=k*(.6+.12*u.y); vec2 w=abs(u-vec2(0.,.02)); float d=length(u-vec2(0.,.05)); o=mix(o,mix(k2,vec3(1.),.35)*.95,sm(.006,-.006,d-.36-.015*B)); o=mix(o,k*.42,sm(.006,-.006,abs(d-.36-.015*B)-.012)); o+=.12*exp(-d*3.); }
 else if(v.x>v.y){ o=k*(.46-.11*sign(u.x))*(1.18-.3*z); float st1=fract(1./z*5.5); o*=1.-.13*step(.5,st1); if(abs(u.x)>1.2&&abs(u.y)<.62*abs(u.x)/1.3-.1) o=mix(o,mix(k2,vec3(1.),.2)*.62,.75); } else if(u.y<0.){ vec2 f=vec2(u.x/z,1./z)*vec2(5.,7.); float ch=mod(floor(f.x)+floor(f.y+T*.0),2.); o=mix(k*.38,mix(k2,vec3(1.),.4)*.72,ch*.85)*(1.25-.32*z); o+=.16*k2*exp(-abs(u.x)*2.); } else { o=k*.66*(1.12-.22*z); float l=abs(fract(u.x/z*2.)-.5); o+=vec3(1.)*.5*sm(.06,.04,l)*step(1.12,z)*step(z,1.9)*(.7+.4*B); }
 o*=1.-.2*exp(-abs(z-1.)*26.); vec2 b1=u-vec2(-.62,-.4),b2=u-vec2(.6,-.36); float e1=bx(rt(.0)*b1,vec2(.13,.13)),e2=length(b2)-.15; o=mix(o,mix(k2,vec3(1.),.1)*(.62+.3*sm(-.1,.12,b1.y)),sm(.004,-.004,e1)); o=mix(o,c*(.5+.55*sm(-.2,.2,b2.x+b2.y)),sm(.004,-.004,e2)); return o*(.62+.36*ct(u)); }`,
);
Sty(
  "kpframes",
  "Light frames",
  { g: "kpop edm synth", m: "hyper fierce midnight flex cosmic euphoric", e: [0.45, 1], fx: "zoom", kc: "cyber crush city" },
  `
vec3 S(vec2 u){ vec3 o=vec3(.006,.006,.016); float sw=T*.3; for(int i=0;i<11;i++){ float f=float(i),z=fract(f/11.+T*.075+.02*B),s=.07*exp(z*3.7); float w=.09*sin(sw+z*4.)+z*.35,w2=w*w,sn=w*(1.-w2*(.1666-w2*.0083)),cs=1.-w2*(.5-w2*.0417); vec2 q=vec2(cs*u.x+sn*u.y,cs*u.y-sn*u.x); float d=abs(bx(q,vec2(1.62,.94)*s)-.02*s),l=.012*s+.0016; vec3 k=pal(f*.16+floor(N/4.)*.33); float on=(.55+.45*step(.5,fract(f*.5+floor(N)*.5)))*sm(0.,.13,z); if(d<l) o+=mix(k,vec3(1.),.35)*sm(l,l*.35,d)*on*(.75+.25*step(.12,abs(fract(atan(q.y,q.x)/TAU*8.+f*.1)-.5)))*sm(1.,.8,z); o+=k*l*1.1/(d+l*2.2)*.42*on*sm(1.,.72,z); } o+=c*.35*exp(-length(u)*7.)*(.6+B); return o; }`,
);
Sty(
  "kpchrome",
  "Chrome hearts",
  { g: "kpop pop", m: "flex euphoric party romantic retro", e: [0.3, 0.95], fx: "ripple", kc: "y2k crush" },
  `
float hr(vec2 p){ p.x=abs(p.x); p.y+=.5; return p.y+p.x>1.?sqrt(dot(p-vec2(.25,.75),p-vec2(.25,.75)))-.3535:sqrt(min(dot(p-vec2(0.,1.),p-vec2(0.,1.)),dot(p-.5*max(p.x+p.y,0.),p-.5*max(p.x+p.y,0.))))*sign(p.x-p.y); }
vec3 S(vec2 u){ vec3 o=mix(mix(a,vec3(.85,.8,.95),.35)*.5,b*.42,sm(-1.,1.,u.y+.3*sin(u.x*1.3+T*.3))); vec2 g=u*vec2(3.,3.); o+=.05*sm(.03,.0,min(abs(fract(g.x)-.5),abs(fract(g.y+.2*sin(u.x*2.+T))-.5))); for(int i=0;i<6;i++){ float f=float(i),s=(i==0?.92:i==1?.5:.17+.13*h1(f*3.)); vec2 c0=i==0?vec2(-1.22,.02+.03*sin(T*.6)):i==1?vec2(1.36,-.42+.04*sin(T*.8+2.)):vec2((h1(f)-.5)*3.4,(f<3.5?.62:-.66)+.16*(h1(f+5.)-.5)+.05*sin(T+f)); vec2 q=rt(i==0?.22+.05*sin(T*.7):i==1?-.3+.07*sin(T*.6):.5*sin(T*.5+f*2.))*(u-c0)/(s*(1.+.05*B)); float d=hr(q); if(d<.25){ vec2 e=vec2(.012,0.); vec2 n=vec2(hr(q+e.xy)-hr(q-e.xy),hr(q+e.yx)-hr(q-e.yx))/.024; float hgt=sm(0.,-.24,d); vec3 nr=normalize(vec3(n*(1.-hgt*.92),.35+hgt)); float r=nr.y*1.6+nr.x*.5+.4*sin(q.x*3.+T*.8); float ch=.5+.5*sin(r*4.2+T*.6); ch=mix(ch,sm(.35,.65,ch),.8); vec3 m=mix(mix(vec3(.1,.08,.16),a*.4,.5),mix(vec3(.97,.98,1.),c,.18),ch); m+=.35*b*sm(.3,1.,-nr.y)+pow(max(0.,dot(nr,normalize(vec3(-.4,.7,.6)))),22.); o*=1.-.35*sm(.2,.0,d)*step(0.,d); o=mix(o,m,sm(.008,-.008,d)); } } return o*(.62+.44*ct(u)); }`,
);
Sty(
  "kpstars",
  "Y2K stars",
  { g: "kpop pop", m: "sweet euphoric hyper party dreamy", e: [0.25, 0.9], fx: "iris", kc: "y2k dream fresh" },
  `
vec3 h3(float n){ vec3 p=fract(vec3(n+1.)*vec3(.1031,.1030,.0973)); p+=dot(p,p.yzx+33.33); return fract((p.xxy+p.yzz)*p.zyx); }
vec3 S(vec2 u){ vec3 o=mix(mix(a,vec3(.8,.72,1.),.45)*.62,mix(b,vec3(.55,.8,1.),.4)*.5,sm(-.9,1.,u.y+.2*sin(u.x*2.+T*.4))); float gr=min(abs(fract(u.x*4.+.18*sin(u.y*3.+T*.5))-.5),abs(fract(u.y*4.+.18*sin(u.x*3.-T*.4))-.5)); o+=.13*sm(.022,.004,gr); vec3 wc=mix(c,vec3(1.),.6); for(int i=0;i<3;i++){ float f=float(i); vec3 h=h3(f+Z); float d=abs(length((u-vec2((h.x-.5)*2.4,(h.y-.5)*1.2))*vec2(1.,1.9+.5*sin(T*.4+f)))-.5-.15*f); o+=wc*sm(.012,.003,d)*.5; } for(int i=0;i<13;i++){ float f=float(i); vec3 h=h3(f+5.); float n=h.x; vec2 q=u-vec2((fract(f*.618+.12*h.y+.08)-.5)*3.6,(h.z-.5)*1.95+.04*sin(T*.8+f)); float dd=dot(q,q); if(dd>.42) continue; float r=.07+.26*n*n*(1.+.25*sin(T*1.4+f*2.))+.03*B; vec2 p=sqrt(abs(q)/r); float d=(p.x+p.y-1.)*r; if(d<.006) o=mix(o,mix(vec3(1.),pal(f*.27),.22+.3*sm(.0,-.1,d)),sm(.006,-.004,d)*.95); o+=wc*(.00175/(dd+.012)-.004); } return o*(.74+.24*ct(u)); }`,
);
Sty(
  "kpcotton",
  "Cotton sky",
  {
    g: "kpop pop indie lofi",
    m: "sweet dreamy uplifting romantic serene chill",
    e: [0.05, 0.65],
    fx: "soft",
    kc: "fresh dream school summer",
  },
  `
vec3 S(vec2 u){ vec3 sk=mix(mix(a,vec3(1.,.78,.86),.6),mix(b,vec3(.56,.78,1.),.62),sm(-.8,.8,u.y))*.7; vec3 o=sk; vec2 s=u-vec2(-.7,.42); o+=vec3(1.,.95,.8)*(sm(.17,.155,length(s))*.3+.16*exp(-length(s)*2.)); for(int i=0;i<5;i++){ float f=float(i),y=.42-.36*f; vec2 p=vec2(u.x*(1.1-.1*f)+f*3.+Z+T*(.02+.012*f),u.y); float bs=y-.16; float bump=0.; for(int j=0;j<3;j++){ float J=float(j),w=.52-.15*J,x=p.x/w+J*.37,ix=floor(x),n=h1(ix+f*9.+J*4.); bump=max(bump,(sqrt(max(0.,.25-pw2(fract(x)-.5)))*w*(.9+.5*n)+(.1-.05*J)*n)*step(.18,n)); } bump*=.3+.75*ns(vec2(p.x*.8,f)); float d=u.y-bs-bump*.95; vec3 k=mix(mix(vec3(1.),a,.1),mix(b,vec3(.72,.66,.9),.5),sm(.03,-.34,d)*.72)*.94; o=mix(o,k,sm(.012,-.012,d)*.96); } vec2 g=u*5.,i2=floor(g); float n=h2(i2); vec2 q=fract(g)-.5-(h22(i2)-.5)*.6; float tw=pow(.5+.5*sin(T*2.+n*40.),6.); o+=vec3(1.)*step(.7,n)*tw*(sm(.02,.0,abs(q.x))*sm(.22,.0,abs(q.y))+sm(.02,.0,abs(q.y))*sm(.22,.0,abs(q.x))+sm(.07,.0,length(q))); return o*(.7+.25*ct(u)+.05*B); }`,
);
Sty(
  "kprose",
  "Black roses",
  { g: "kpop rnb rock", m: "fierce sensual dark heartbreak moody flex", e: [0.15, 0.95], fx: "ink", kc: "crush noir royal" },
  `
vec3 rose(vec2 p,float s,float t,vec3 k,vec3 o){ p/=s; float r=length(p),an=atan(p.y,p.x); if(r>1.15) return o; float d0=r-1.-.05*sin(an*5.+t); vec3 q=vec3(.05,.01,.02); for(int i=0;i<7;i++){ float f=float(i),R0=1.-f*.145,A=an+f*1.13+t*.3; float m=TAU/(5.-min(f*.35,2.)),w=abs(mod(A,m)-m*.5)/m*2.; float e=r-R0*(.9+.1*cos(w*3.14)); float in_=sm(.012,-.012,e); float sh=.22+.85*sm(-.24*R0,.0,e)*(1.-.62*w*w); q=mix(q,k*sh+vec3(1.,.7,.7)*.1*sm(-.05,.0,e)*(1.-w),in_); } return mix(o,q,sm(.012,-.012,d0)); }
vec3 S(vec2 u){ vec3 k=mix(a,vec3(.86,.05,.16),.45); vec3 o=mix(vec3(.012,.008,.014),b*.12,sm(1.4,.0,length(u))*.7); float v=9.; for(int i=0;i<4;i++){ float f=float(i); float y=(f-1.5)*.55+.18*sin(u.x*(1.3+.3*f)+f*2.+T*.1); float d=abs(u.y-y); v=min(v,d); float tx=u.x*3.4+f*.5,ti=fract(tx)-.5; float th=max(abs(ti)*.29-.045+(u.y-y)*(mod(floor(tx),2.)*2.-1.)*.55,-(u.y-y)*(mod(floor(tx),2.)*2.-1.)); v=min(v,max(th,0.)+.0); } o=mix(o,vec3(.03,.05,.045)+.12*k*sm(.03,.0,v),sm(.018,.01,v)); o=rose(u-vec2(0.,-.02),.58*(1.+.03*B),T*.2,k,o); o=rose(u-vec2(-1.2,.42),.36,T*.15+2.,k*.8,o); o=rose(u-vec2(1.24,-.42),.42,-T*.13+4.,k*.86,o); o=rose(u-vec2(1.02,.62),.22,T*.2+1.,k*.7,o); o=rose(u-vec2(-.98,-.66),.26,T*.1+5.,k*.72,o); vec2 g=u*3.+vec2(T*.14,T*.3),i=floor(g); float n=h2(i); vec2 q=rt(T+n*9.)*(fract(g)-.5); o=mix(o,k*.75,step(.86,n)*sm(.02,-.02,length(q*vec2(1.,1.7))-.1)); return o*(.8+.3*ct(u)); }`,
);
Sty(
  "kpfly",
  "Butterflies",
  { g: "kpop rnb indie", m: "ethereal dreamy romantic lonely melancholy sweet", e: [0.05, 0.7], fx: "soft", kc: "dream ballad fresh" },
  `
vec3 S(vec2 u){ vec3 o=mix(b*.1,vec3(.012,.012,.03),sm(1.5,.1,length(u-vec2(.2,.3)))); o+=mix(a,b,.5)*.24*f3(u*1.4+vec2(T*.05,0.))*sm(1.4,.0,length(u)); for(int i=0;i<15;i++){ float f=float(i),n=fract(f*.618+.13),z=.09+.17*n*n; vec2 q=u-vec2(sin(T*(.1+.05*n)+f*2.4)*1.6,cos(T*(.13+.04*n)+f*1.7)*.8+.05*sin(T*2.6+f)); float dd=dot(q,q); if(dd>.55) continue; vec3 k=mix(pal(f*.21),vec3(1.),.25); float fo=1.-dd*1.82; o+=k*(.0009*(1.+6.*n)/(dd+.004))*.8*fo*fo; if(dd<z*z*6.76){ q=rt(.5*sin(T*.4+f*3.)+f)*q/z; float fl=.25+.75*abs(cos(T*(5.+3.*n)+f*2.)); q.x=abs(q.x)/fl; vec2 e=q-vec2(.58,.46),g=q-vec2(.36,-.4); float w1=length(vec2(.8139*e.x-.5810*e.y,.5810*e.x+.8139*e.y)*vec2(1.12,1.95))-.72,w2=length(vec2(.6967*g.x+.7174*g.y,-.7174*g.x+.6967*g.y)*vec2(1.5,2.1))-.6,w=min(w1,w2); if(w<.06){ float vn=.8+.2*sin(atan(q.y,q.x)*13.); vec3 m=k*(.45+.6*vn)*(1.-.5*sm(-.12,.0,w))+.35*sm(.05,.0,abs(w+.05)); o=mix(o,m,sm(.05,-.05,w)*.94); } o=mix(o,vec3(.02),sm(.09,.04,abs(q.x)*fl)*step(abs(q.y),.62)); } } return o; }`,
);
Sty(
  "kpcage",
  "Laser cage",
  { g: "kpop edm bass", m: "fierce hyper dark rage flex midnight", e: [0.5, 1], fx: "glitch", kc: "cyber crush street" },
  `
vec3 S(vec2 u){ vec3 o=vec3(.004,.006,.014); float hz=f3(u*2.+vec2(T*.12,T*.05)); vec2 v=u*(1.+.02*B); for(int i=0;i<4;i++){ float f=float(i); vec2 q=i<2?v.yx:v; float s=mod(f,2.)*2.-1.; float d=s*q.y; if(d>.02){ float z=.34/d; float x=q.x*z*2.2; float w=.018*z*z*.7+.03; vec3 k=i<2?a:b; float l=abs(fract(x+.5*sin(floor(T*.5)*2.))-.5),m=abs(fract(z*1.6-T*1.1)-.5); o+=k*(w*.32/(l+.02)*.2+.045/(m+.05)*.3)*exp(-z*.32)*(.55+.7*B); } } for(int i=0;i<7;i++){ float f=float(i); float an=sin(T*.9+f*.9)*.55+(f-3.)*.12; vec2 q=rt(an)*(u-vec2((f-3.)*.1,-1.1)); float w=.004+.0025*q.y; o+=mix(c,vec3(1.),.35)*sm(w,0.,abs(q.x))*step(0.,q.y)*(.35+.65*hz)*(.35+.6*step(.5,fract(floor(N)*.5+f*.5))); } o+=mix(a,c,.5)*hz*.12; return o; }`,
);
Sty(
  "kppool",
  "Pool party",
  { g: "kpop pop latin reggae", m: "summer party euphoric chill sweet", e: [0.25, 0.9], fx: "ripple", kc: "summer fresh" },
  `
vec3 S(vec2 u){ vec2 p=u*vec2(1.,1.25)+.035*vec2(sin(u.y*5.+T*1.4),cos(u.x*4.+T*1.1)); vec3 w=mix(mix(vec3(.05,.72,.86),b,.28),mix(vec3(.02,.4,.72),b,.3),sm(.8,-1.,u.y)); vec3 o=w*.72; vec2 t=abs(fract(p*3.6)-.5); o*=1.-.16*sm(.455,.485,max(t.x,t.y)); float cs=0.; vec2 q=p*2.6; for(int i=0;i<4;i++){ float f=float(i); q+=vec2(cos(T*.8+q.y*1.6+f),sin(T*.7+q.x*1.5-f))*.55; cs+=1./length(vec2(p.x*2.2/(sin(q.x+T*.6)/.22+.001),p.y*2.2/(cos(q.y+T*.6)/.22+.001))*.6+.0001); } cs=pow(clamp(1.35-pow(cs/4.,.55)*.55,0.,1.),4.); o+=vec3(.9,1.,1.)*cs*.62*(.8+.4*B); for(int i=0;i<2;i++){ float y=(float(i)-.5)*1.36; float d=abs(p.y-y); vec3 k=mod(floor(p.x*8.+T*.15),2.)<1.?mix(a,vec3(1.),.1):vec3(.98); o=mix(o,k*(.6+.4*cos(d*36.)),sm(.04,.034,d)); } for(int i=0;i<3;i++){ float f=float(i); vec2 c0=vec2((f-1.)*1.18+.1*sin(T*.4+f*2.),.18*sin(T*.5+f*2.6)+(f==1.?-.02:.08)); float r=length(u-c0),an=atan(u.y-c0.y,u.x-c0.x)+T*.2*(f-1.); float R0=.25+.03*f; o*=1.-.22*sm(.09,.0,abs(length(u-c0-vec2(.04,-.05))-R0)-.05); vec3 k=mod(floor(an/TAU*8.+8.),2.)<1.?pal(f*.33):vec3(1.); o=mix(o,k*(.68+.4*sm(.09,.0,abs(r-R0-.02))),sm(.09,.084,abs(r-R0))); } return o*(.84+.18*ct(u)); }`,
);
Sty(
  "kpfinale",
  "Finale",
  { g: "kpop pop", m: "euphoric anthem uplifting party", e: [0.5, 1], fx: "iris", kc: "carnival royal fresh" },
  `
vec3 S(vec2 u){ vec3 o=mix(mix(a,b,.5)*.14,vec3(.02,.01,.03),.4); vec2 l=u-vec2(0.,.12); float an=atan(l.y,l.x),r=length(l); float ry=.5+.5*sin(an*14.+T*.35)*sin(an*9.-T*.22); o+=mix(a,vec3(1.,.9,.7),.5)*(.42*ry*exp(-r*1.05)+.5*exp(-r*3.6))*(.8+.45*B); for(int i=0;i<4;i++){ float f=float(i); float x=(f-1.5)*.95+.12*sin(u.y*4.+T*1.4+f*2.)+.05*sin(u.y*13.+T*2.+f); float d=abs(u.x-x); float tw=cos(u.y*11.+T*2.2+f*3.); o=mix(o,pal(f*.25)*(.45+.45*tw),sm(.03*abs(tw)+.006,.03*abs(tw),d)*.9); } for(int k=0;k<5;k++){ float K=float(k),s=2.4+K*1.15; vec2 p=(u+vec2(.1*sin(T*.7+K+u.y*2.),T*(.34+.07*K)))*s,i=floor(p),f=fract(p)-.5; float n=h2(i+K*19.); f-=(h22(i)-.5)*.62; f=rt(T*(1.4+n*2.)+n*30.)*f; float fl=abs(cos(T*(2.2+n*3.)+n*17.)); float d=n>.55?bx(f/vec2(1.,max(fl,.12)),vec2(.1,.075)):length(f/vec2(1.,max(fl,.12)))-.075; vec3 kc=mix(pal(n*7.),vec3(1.,.95,.85),.18)*(.55+.6*fl); o=mix(o,kc,step(.42,n)*sm(.015,-.015,d)*(1.-.1*K)); } return o; }`,
);
Sty(
  "kpsaek",
  "Rainbow sleeves",
  {
    only: "kpop",
    g: "kpop folk kids",
    m: "party uplifting sweet groove euphoric",
    e: [0.2, 0.85],
    fx: "blinds",
    kc: "carnival royal school",
  },
  `
vec3 S(vec2 u){ float w=.26*sin(u.x*1.4+T*.5)+.12*sin(u.x*3.1-T*.4)+.16*f3(u*1.2+T*.06); float y=(u.y+w)*3.4+T*.12; float i=floor(y),f=fract(y); float q=mod(i,6.); vec3 k=q<1.?vec3(.86,.16,.2):q<2.?vec3(.98,.78,.24):q<3.?vec3(.16,.5,.34):q<4.?vec3(.97,.95,.9):q<5.?vec3(.17,.3,.7):vec3(.93,.5,.66); k=mix(k,pal(i*.19),.42); float sl=cos(u.x*1.4+T*.5)*.36+cos(u.x*3.1-T*.4)*.37; float sh=.66+.42*sl+.12*sin(f*3.14); vec3 o=k*sh; o*=1.-.3*sm(.06,.0,min(f,1.-f)); o+=vec3(1.)*.05*(sin(u.x*320.)*sin(u.y*320.)); float g=h2(floor(u*vec2(60.,60.))); o+=mix(vec3(1.,.9,.6),c,.4)*step(.985,g)*pow(.5+.5*sin(T*3.+g*900.),4.)*.8; return o*(.5+.32*ct(u)+.1*B); }`,
);
Sty(
  "kptower",
  "City hill",
  { g: "kpop rnb lofi synth", m: "midnight lonely romantic nostalgic chill melancholy", e: [0, 0.65], fx: "soft", kc: "city ballad noir" },
  `
vec3 S(vec2 u){ vec3 o=mix(mix(a,b,.4)*.42,mix(b*.16,vec3(.02,.02,.07),.55),sm(-.4,1.,u.y)); o+=st(u+7.,8.,.9)*.35*sm(.1,.9,u.y); float hl=-.02+.34*exp(-pw2((u.x-.55)*1.35))+.05*f3(vec2(u.x*3.,1.)); vec2 t=u-vec2(.55,0.); float tw=9.; float w=mix(.02,.007,sm(.3,.95,t.y)); tw=max(abs(t.x)-w,max(.25-t.y,t.y-.96)); float hd=max(abs(t.x)-.052+.03*abs(t.y-.63),abs(t.y-.63)-.035); vec3 tk=pal(floor(N/16.)*.33+.02); o+=tk*.012/(abs(max(tw,0.))+.02)*step(.25,t.y)*step(t.y,.97)*.75; o=mix(o,mix(tk,vec3(1.),.3)*(.65+.35*sin(t.y*70.)),sm(.004,-.002,tw)*.9); o=mix(o,vec3(1.,.9,.7)*(.55+.4*step(.5,fract(t.x*70.))),sm(.004,-.002,hd)); o+=vec3(1.,.2,.2)*.0012/(dot(t-vec2(0.,.97),t-vec2(0.,.97))+.0006)*(.5+.5*sin(T*3.)); o=mix(o,mix(b*.06,vec3(.015,.02,.045),.6),sm(.006,-.006,u.y-hl));
 for(int k=0;k<4;k++){ float K=float(k),s=8.-K*1.6; vec2 p=vec2(u.x*s+K*3.+T*.02*(K+1.),(u.y+.14+.22*K)*s),i=floor(p); float n=h2(i+K*5.); float in_=step(u.y,hl-.04)*step(u.y,.0-.2*K+.12*h1(i.x+K))*step(-.55-.25*K,u.y); vec2 q=fract(p)-.5-(h22(i)-.5)*.5; float r=.1+.12*K*.5; o+=mix(pal(n*3.),vec3(1.,.8,.5),.55)*step(.35,n)*sm(r,r*.55,length(q))*in_*(.35+.3*sin(T*.8+n*30.))*(.9-.1*K); } for(int i=0;i<3;i++){ float f=float(i),y=-.8-.07*f; o+=(i==1?mix(a,vec3(1.,.2,.2),.5):vec3(1.,.95,.85))*sm(.012,.0,abs(u.y-y-.02*sin(u.x*2.)))*sm(.3,.0,abs(fract(u.x*.45*(i==1?1.:-1.)-T*(.3+.1*f))-.5)-.2)*.7; } return o; }`,
);
Sty(
  "kpdots",
  "Halftone pop",
  { g: "kpop pop", m: "party euphoric hyper sweet retro groove", e: [0.35, 1], fx: "blinds", kc: "y2k street summer carnival" },
  `
vec3 S(vec2 u){ float q=mod(floor(N/8.),3.); vec3 k=q<1.?a:q<2.?b:c,k2=q<1.?b:q<2.?c:a; vec3 o=mix(k,vec3(1.),.08)*.62; for(int l=0;l<2;l++){ float L0=float(l); vec2 p=rt(.42+L0*.6)*u*(8.5+L0*5.),i=floor(p),f=fract(p)-.5; vec2 w=rt(-.42-L0*.6)*((i+.5)/(8.5+L0*5.)); float v=.5+.5*sin(w.x*(1.5+L0)+w.y*(2.3-L0)+T*.9*(1.-2.*L0)+3.*L0); v*=.72+.5*B*(1.-L0); float r=.56*sqrt(v); o=mix(o,l==0?mix(k2,vec3(.05),.12)*.72:mix(vec3(1.),k2,.2)*.9,sm(r+.03,r-.03,length(f))*(l==0?.95:.5*step(.35,v))); } float d=abs(length(u-vec2(.0,.0))-mod(T*.6,2.4)); o=mix(o,vec3(1.),sm(.05,.03,d)*.35); return o*(.66+.28*ct(u)); }`,
);
Sty(
  "kpcheck",
  "Checker dream",
  { g: "kpop pop synth", m: "retro dreamy party sweet hyper", e: [0.25, 0.9], fx: "ripple", kc: "y2k city dream" },
  `
vec3 S(vec2 u){ vec3 sk=mix(mix(a,vec3(1.,.7,.85),.35)*.72,mix(b,vec3(.3,.2,.6),.4)*.5,sm(-.1,1.,u.y)); vec3 o=sk; vec2 s=u-vec2(0.,.26); float r=length(s); float cut=step(.0,sin(s.y*46.-T)*.5+.35+s.y*1.6); o=mix(o,mix(c,vec3(1.,.9,.6),.4)*(1.02+.3*s.y),sm(.4,.392,r)*cut); o+=c*.16*exp(-r*2.2)*(.7+.6*B); for(int i=0;i<7;i++){ float f=float(i); vec2 q=u-vec2((h1(f+2.)-.5)*3.2,.3+.62*h1(f*3.)); q=abs(q); float d=(pow(q.x/.09,.5)+pow(q.y/.09,.5)-1.); o+=vec3(1.)*sm(.1,-.1,d)*(.3+.7*pow(.5+.5*sin(T*1.7+f*2.),3.)); } float hz=-.12+.05*sin(u.x*2.+T*.6); float dp=hz-u.y; if(dp>0.){ float z=.42/(dp+.02); vec2 p=vec2(u.x*z*1.5+.5*sin(z*.9+T*.5),z*2.+T*1.2); float hgt=sin(p.x*.8+T)*sin(p.y*.5); float ch=mod(floor(p.x*1.2)+floor(p.y*1.2),2.); vec3 k=mix(mix(a,vec3(.08,.02,.12),.62),mix(vec3(1.),a,.14),ch)*(.72+.22*hgt); o=mix(k,sk*.9,1.-exp(-z*.09)); } return o*(.8+.2*ct(u)); }`,
);
Sty(
  "kpsmoke",
  "Color smoke",
  { g: "kpop hiphop rnb rock", m: "fierce dark flex moody sensual midnight", e: [0.3, 1], fx: "melt", kc: "crush street noir cyber" },
  `
vec3 S(vec2 u){ vec3 o=vec3(.012,.01,.016)+.05*exp(-length(u*vec2(.7,1.))*1.6); vec2 p=u*1.25; float w=fb(p+vec2(0.,-T*.22)),v=fb(p*1.5+vec2(w*2.6,-T*.3+w)); float l=sm(.55,-1.4,u.x+.5*(w-.5)+.14*sin(T*.4)),r=sm(-.55,1.4,u.x+.5*(v-.5)+.14*sin(T*.4)); float d=sm(.24,.86,v+.24*w-.12*u.y); vec3 k1=mix(a,vec3(1.),.08),k2=mix(b,vec3(1.),.05); o+=k1*l*d*1.25*(.8+.35*B)+k2*r*sm(.24,.86,w*.8+v*.42-.1*u.y)*1.25*(.8+.35*B); o+=mix(a,b,.5)*sm(.5,.95,v*w*2.6)*.35; float hl=pow(max(0.,v-w)*2.2,3.); o+=vec3(1.)*hl*.16; vec2 g=u*9.+vec2(T*.3,T*.9),i=floor(g); float n=h2(i); o+=c*step(.965,n)*sm(.12,.0,length(fract(g)-.5-(h22(i)-.5)*.5))*.9; return o*(.85+.3*ct(u)); }`,
);
Sty(
  "kppalace",
  "Crystal hall",
  { g: "kpop classic rnb", m: "romantic ethereal anthem sensual serene uplifting", e: [0.1, 0.8], fx: "iris", kc: "royal dream ballad" },
  `
vec3 S(vec2 u){ vec3 gd=mix(vec3(1.,.8,.46),a,.25); vec3 o=mix(b*.16,vec3(.05,.03,.05),.5)+gd*.13*exp(-length(u-vec2(0.,.4))*1.4); for(int i=0;i<8;i++){ float f=float(i),k=floor(f/2.),sd=mod(f,2.)*2.-1.; float x=sd*(.42+.36*k+.1*k*k),w=.035+.03*k; float d=abs(u.x-x)-w; float fl=.55+.45*cos((u.x-x)/w*9.); vec3 cl=mix(vec3(.92,.86,.8),a,.16)*(.16+.1*k)*fl; o=mix(o,cl,sm(.005,-.005,d)); float ar=abs(length((u-vec2(sd*(.42+.36*(k+.5)+.1*(k+.5)*(k+.5)),.5+.12*k))*vec2(1.,.8))-(.2+.07*k)); o+=gd*.22*sm(.014,.004,ar)*step(.45+.12*k,u.y); } if(u.y<-.45){ float z=.3/(-.36-u.y); vec2 p=vec2(u.x*z,z)*3.; float ch=mod(floor(p.x)+floor(p.y),2.); o=mix(vec3(.13,.1,.12),vec3(.36,.31,.3),ch)*(.5+.5*exp(-z*.3)); o+=gd*.35*exp(-abs(u.x)*2.4)*exp((u.y+.45)*2.6)*(.6+.4*sin(u.x*30.+T)); } for(int i=0;i<4;i++){ float f=float(i),R0=.46-.115*f,y=.4+.13*f-.02; for(int j=0;j<11;j++){ float an=float(j)/11.*TAU+T*.12*(1.-f*.3)+f; vec2 q=u-vec2(cos(an)*R0,y+sin(an)*R0*.17); float tw=.6+.4*sin(T*3.+float(j)*2.+f); o+=mix(gd,vec3(1.),.45)*(.00042*tw/(dot(q,q)+.00026))*(.75+.4*B); } float el=abs(length((u-vec2(0.,y))*vec2(1.,5.9))-R0); o+=gd*.4*sm(.02,.0,el); } o+=gd*.3*sm(.004,.0,abs(u.x))*step(.38,u.y); return o; }`,
);
Sty(
  "kpgate",
  "Moon gate",
  {
    g: "kpop classic indie rnb",
    m: "ethereal lonely romantic cosmic dreamy serene heartbreak",
    e: [0, 0.65],
    fx: "iris",
    kc: "dream ballad noir cyber",
  },
  `
vec3 S(vec2 u){ float wy=-.46; vec2 p=u; float rf=step(p.y,wy); if(rf>.5){ p.y=2.*wy-p.y; p.x+=.03*sin(p.y*34.-T*1.8)*(p.y-wy+.12); } vec3 o=mix(mix(a,b,.6)*.3,mix(b*.09,vec3(.012,.014,.04),.5),sm(-.4,1.1,p.y)); o+=st(p,10.,1.)*.5*sm(-.1,.7,p.y); for(int i=0;i<3;i++){ float f=float(i); float y=-.42+.13*f3(vec2(p.x*(1.3+.6*f)+f*5.+Z,f))+.03*(2.-f); o=mix(o,mix(b*.1,vec3(.02,.025,.06),.5)*(1.5-.4*f),sm(.006,-.006,p.y-y)); } vec2 q=p-vec2(0.,.12); float d=length(q)-.56; float gl=abs(d); vec3 k=mix(a,vec3(1.,.95,.9),.55); o=mix(o,o*.72+mix(a,c,.4)*.12*(1.-length(q)),sm(.005,-.005,d)); o+=k*(sm(.02,.012,gl)*1.05+.02/(gl+.035)*.42*(.8+.5*B)); float an=atan(q.y,q.x); o+=c*sm(.014,.0,abs(d+.05))*step(.72,fract(an/TAU*24.+T*.05))*.6; vec2 g=p*2.6+vec2(T*.16+.2*sin(T*.5+p.y*2.),T*.2),i=floor(g); float n=h2(i); vec2 z=rt(T*(.6+n)+n*20.)*(fract(g)-.5-(h22(i)-.5)*.5); o=mix(o,mix(a,vec3(1.,.8,.88),.5)*.85,step(.68,n)*sm(.012,-.012,length(z*vec2(1.,1.8))-.055)); return rf>.5?o*(.52+.14*sin(u.y*90.+T*2.))+.008:o; }`,
);
Sty(
  "kpsticker",
  "Sticker wall",
  { g: "kpop kids pop", m: "sweet party euphoric summer", e: [0.3, 0.95], fx: "blinds", tone: "light", kc: "fresh school summer y2k" },
  `
float hrt(vec2 p){ p.x=abs(p.x); p.y+=.5; return p.y+p.x>1.?sqrt(dot(p-vec2(.25,.75),p-vec2(.25,.75)))-.3535:sqrt(min(dot(p-vec2(0.,1.),p-vec2(0.,1.)),dot(p-.5*max(p.x+p.y,0.),p-.5*max(p.x+p.y,0.))))*sign(p.x-p.y); }
float sst(vec2 p,float n){ float an=atan(p.y,p.x),r=length(p); return n<.24?hrt(p*1.35)/1.35:n<.46?r-.36-.1*cos(an*5.):n<.66?r-.3-.13*pow(.5+.5*cos(an*5.+1.57),.7):n<.82?bx(p,vec2(.34,.2))-.08:min(length(p-vec2(-.17,-.03))-.2,min(length(p-vec2(.1,.06))-.25,length(p-vec2(.29,-.06))-.17)); }
vec3 S(vec2 u){ vec3 o=mix(mix(a,vec3(1.),.72),mix(b,vec3(1.),.7),sm(-1.4,1.4,u.x+u.y*.6)); vec2 g=abs(fract(u*5.)-.5); o*=1.-.06*sm(.46,.49,max(g.x,g.y)); for(int l=0;l<2;l++){ float L0=float(l); vec2 p=rt(.2-.5*L0)*u*(1.75+.7*L0)+vec2(T*.05*(1.-2.*L0),L0*.5),i=floor(p); float n=h2(i+L0*9.+Z),bt=step(.75,fract(n*9.+floor(N)*.25))*B; vec2 f=rt((n-.5)*1.1+.06*sin(T*1.5+n*20.))*(fract(p)-.5-(h22(i)-.5)*.22)/(.82+.14*bt); float d=sst(f,fract(n*5.7)); vec3 k=mix(pal(n*3.3),vec3(1.),.12); o*=1.-.2*sm(.09,-.02,sst(f+vec2(-.03,.04),fract(n*5.7))-.03); o=mix(o,vec3(1.),sm(.012,-.012,d-.055)); o=mix(o,k*(.92+.16*f.y),sm(.012,-.012,d)); vec2 e=vec2(abs(f.x)-.09,f.y-.03); float fc=min(length(e)-.024,max(abs(length(f-vec2(0.,-.02))-.09)-.011,f.y+.05)); o=mix(o,vec3(.2,.1,.18),sm(.008,-.008,fc)*step(.4,fract(n*11.))*step(d,-.03)); o+=vec3(1.)*.3*sm(.02,-.02,length((f-vec2(-.15,.17))*vec2(1.,1.6))-.05)*step(d,-.02); } return o*(.93+.05*ct(u)); }`,
);
