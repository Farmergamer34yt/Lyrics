// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// The ten first pictures
// the ten scenes of the first version, one shader each
var classic = (id, n, o, body) =>
  Sty(
    id,
    n,
    Object.assign({ old: 1 }, o),
    `
vec3 S(vec2 u){ float l=length(u)+.001,an=atan(u.y,u.x),k=B,t=T; vec3 o=vec3(0.); ${body} return o*(.8+k*.25); }`,
  );
classic(
  "tunnel",
  "Tunnel",
  { g: "edm rock bass", m: "hyper fierce", e: [0.5, 1], fx: "zoom" },
  `float z=.35/l+t*.6; o=mix(a,b,.5+.5*sin(z*1.7))*(pow(abs(sin(z*6.283)),24.)+.6*pow(abs(sin(an*6.+z)),30.))*l+c*.05/l*(.3+k);`,
);
classic(
  "liquid",
  "Liquid",
  { g: "pop rnb indie edm", m: "melancholy dreamy chill romantic", e: [0, 0.8], fx: "soft" },
  `vec2 q=u*1.3; for(int i=1;i<5;i++){ float f=float(i); q+=.6/f*sin(f*q.yx+t*.5+vec2(0.,1.7)); } o=mix(a,b,.5+.5*sin(q.x*1.5))*(.5+.5*sin(q.y*2.))*.55+c*pow(.5+.5*sin(q.x+q.y+k*2.),8.)*.5;`,
);
classic(
  "sunset",
  "Sunset",
  { g: "synth pop", m: "romantic chill nostalgic uplifting retro", e: [0.2, 0.8], fx: "sweep" },
  `if(u.y<-.05){ float z=.5/(-.05-u.y); vec2 g=abs(fract(vec2(u.x*z*1.5,z+t*1.5))-.5); o=a*smoothstep(.43,.5,max(g.x,g.y))*(1.5/(1.+z*.25))*(1.+k); } else { float sun=1.-smoothstep(.6+k*.05,.62+k*.05,length(u-vec2(0.,.25))); o=mix(b,c,u.y*1.4)*sun*min(1.,step(.35,fract(u.y*14.-t))+step(.3,u.y))*.75+a*.3*exp(-abs(u.y+.05)*7.); }`,
);
classic(
  "warp",
  "Warp",
  { g: "edm rock", m: "hyper uplifting cosmic", e: [0.5, 1], fx: "zoom" },
  `for(int i=0;i<3;i++){ float f=float(i),cell=floor(an*(30.+f*19.)),v=h2(vec2(cell,f)); o+=mix(a,b,v)*smoothstep(.7,1.,fract(l*.5-t*(.3+v*.7)-v*9.))*l*step(.45,h2(vec2(cell,f+3.))); } o+=c*.18*exp(-l*3.)*(1.+k*2.);`,
);
classic(
  "kaleido",
  "Kaleido",
  { g: "edm kpop pop", m: "hyper fierce euphoric", e: [0.5, 1], fx: "iris" },
  `float w=abs(mod(an+t*.1,.785)-.392); vec2 q=l*vec2(cos(w),sin(w)); for(int i=0;i<3;i++){ q=abs(q*1.5-.5)-.2*sin(t*.3); } o=mix(a,b,.5+.5*sin(l*4.-t))*.07/(abs(sin(length(q)*4.-t*2.))+.09)*(1.+k*.5);`,
);
classic(
  "galaxy",
  "Galaxy",
  { g: "edm classic indie", m: "melancholy dreamy cosmic christmas halloween", e: [0, 0.7], fx: "ripple" },
  `o=mix(a,b,min(l,1.))*pow(.5+.5*sin(an*3.+log(l)*9.-t*2.),4.)*exp(-l*.9)*(1.+k)+vec3(step(.993,h2(floor((u+t*.03)*80.))))+c*.05/l;`,
);
classic(
  "lava",
  "Lava Lamp",
  { g: "rock soul reggae", m: "fierce halloween retro", e: [0.2, 0.9], fx: "melt" },
  `float f=0.; for(int i=0;i<6;i++){ float n=float(i); f+=(.12+k*.03)/length(u-vec2(sin(t*.4+n*2.1)*1.3,cos(t*.3+n*1.7)*.8)); } o=mix(a,b,u.y*.5+.5)*smoothstep(.95,1.15,f)*.8+c*f*.1;`,
);
classic(
  "cityblocks",
  "City",
  { g: "hiphop edm", m: "hyper fierce party", e: [0.5, 1], fx: "blinds" },
  `float x=floor(u.x*14.),y=-.75+h2(vec2(x,1.))*.4+k*.6*h2(vec2(x,floor(t*3.)))+.12*sin(t*2.+x); o=mix(a,b,u.y+1.)*step(u.y,y)*step(.12,fract(u.x*14.))*step(.25,fract(u.y*18.))+c*.18*exp(-abs(u.y-y)*4.);`,
);
// a street at night in the rain: lights far away, a wet road that mirrors them, rain near and far
classic(
  "rainy",
  "Rainy",
  { g: "indie rnb lofi", m: "melancholy rainy nostalgic heartbreak", e: [0, 0.5], fx: "melt" },
  `float y0=-.44,wet=step(u.y,y0),z=max(0.,y0-u.y),rp=ns(vec2(u.x*6.,u.y*46.-t*1.6)),x=u.x+wet*(rp-.5)*(.05+z*.12); vec2 v=vec2(x,mix(u.y,y0+z*.9,wet));
 float n0=floor(v.x*3.1+40.),ht=y0+.2+.62*h1(n0+11.)*h1(n0+3.),hs=step(v.y,ht); vec2 w=vec2(v.x*3.1*7.,v.y*15.); float win=step(.8,h2(floor(w)+n0))*step(.3,fract(w.x))*step(.42,fract(w.y))*hs;
 o=mix(vec3(.07,.085,.15)+a*.09,vec3(.018,.022,.05),sm(-.5,.95,v.y)); o=mix(o,vec3(.016,.019,.036)+b*.02,hs*.86); o+=mix(vec3(1.,.74,.42),b,h1(n0+21.)*.6)*win*(.36+.12*sin(t*.4+n0*5.))*(1.-wet*.55); o+=mix(a,b,.5)*.1*exp(-abs(v.y-y0)*5.);
 for(int i=0;i<9;i++){ float n=float(i)+1.; vec2 p=vec2(fract(n*.618)*3.8-1.9,y0+.09+fract(n*.7549)*.36); float r=.028+.05*fract(n*.5698),dd=length(u-p),ex=(x-p.x)/(r*.9); vec3 g=mix(mix(a,b,fract(n*.381)),vec3(1.,.78,.5),.45); float gl=.82+.18*sin(t*.8+n*3.)+.35*k; o+=g*gl*mix(sm(r,r*.55,dd)*.3+.0019/(dd*dd+.007),exp(-ex*ex*1.6)*exp(-z*1.7)*(.12+.75*rp*rp)*.8,wet); }
 for(int i=0;i<3;i++){ float n=float(i); vec2 p=vec2((u.x+u.y*.07)*(24.+n*20.),u.y*(1.1+n*.5)+t*(3.1-n*.6)); float id=floor(p.x),h=h1(id*1.7+n*31.),f=fract(p.y*.5+h*9.); o+=vec3(.62,.72,.95)*pow(sm(.72,1.,f),2.)*step(f,.995)*sm(.42,.05,abs(fract(p.x)-.5))*step(.5,fract(h*13.7))*(.2-.05*n); }`,
);
// clouds at dusk, lit from one side, drifting slowly
classic(
  "clouds",
  "Clouds",
  { g: "indie folk gospel", m: "dreamy romantic uplifting ethereal", e: [0, 0.6], fx: "soft" },
  `vec2 p=vec2(u.x*.8-t*.03,u.y*1.25+.35),s=vec2(.82,.5),w=vec2(ns(p*1.5+t*.02)*.66+ns(p*3.3+4.)*.3,ns(p*1.5+9.4-t*.015)*.66+ns(p*3.3+17.)*.3); p=p*1.15+w*.6; float f=f3(p)+.08*ns(p*7.7)+.04*ns(p*15.9),g=f3(p+vec2(.1,.085))+.06,h=.07*(1.-u.y),m=sm(.4,.62,f+h),li=clamp(.42+(f-g)*4.2,0.,1.),dd=length(u-s);
 vec3 sky=mix(mix(a,vec3(1.,.72,.55),.45)*.62,mix(b,vec3(.16,.22,.52),.6)*.42,sm(-.8,.75,u.y)),lit=mix(vec3(1.,.9,.82),mix(a,vec3(1.,.8,.7),.5),.4)*.78,dim=mix(b,vec3(.3,.3,.46),.62)*.42;
 o=mix(sky,mix(dim,lit,li),m*(.72+.28*li)); o+=vec3(1.,.82,.62)*exp(-dd*2.1)*(.3+.12*k)*(1.-.35*m)+vec3(1.,.9,.75)*sm(.085,.07,dd)*.5*(1.-m); o*=.86+.1*k;`,
);
