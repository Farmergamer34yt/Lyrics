// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Draws the moving pictures on the graphics card
// ---------- the picture engine: draws a style, turns one into the next, adds glow and film look on fast computers ----------
var GenDown = `precision mediump float; uniform sampler2D x; uniform vec2 R; uniform float k;
vec3 X(vec2 v){ return texture2D(x,v).rgb; }
void main(){ vec2 v=gl_FragCoord.xy/R, e=.75/R; vec3 o=(X(v+e)+X(v-e)+X(v+vec2(e.x,-e.y))+X(v+vec2(-e.x,e.y)))*.25; float l=max(o.r,max(o.g,o.b)); gl_FragColor=vec4(o*smoothstep(k,k+.5,l),1.); }`;
var GenBlur = `precision mediump float; uniform sampler2D x; uniform vec2 R,d;
vec3 X(vec2 v){ return texture2D(x,v).rgb; }
void main(){ vec2 v=gl_FragCoord.xy/R, e=d/R; gl_FragColor=vec4(X(v)*.227+(X(v+e*1.385)+X(v-e*1.385))*.316+(X(v+e*3.231)+X(v-e*3.231))*.0703,1.); }`;
// The picture behind frosted glass: made from very few dots without showing them, and with a trace of grain, or dark colors get stripes
var GenFog = `precision highp float; uniform sampler2D x; uniform vec2 R,d; uniform float k;
vec3 X(vec2 v){ return texture2D(x,v).rgb; }
void main(){ vec2 v=gl_FragCoord.xy/R, e=.5*d, f=vec2(e.x,-e.y); vec3 o=(X(v+e)+X(v-e)+X(v+f)+X(v-f))*.25; vec2 p=fract(gl_FragCoord.xy*vec2(.1031,.1030)+k); p+=dot(p,p.yx+33.33); gl_FragColor=vec4(o+(fract((p.x+p.y)*p.x)-.5)*.012,1.); }`;
// S the picture, G glow close by, W glow far away, F the frame before. k: glow, lens, rays, trail. q: one dot of the picture,
// and how much its edges are brought out when it has fewer dots than the screen
var GenPost = `precision highp float; uniform sampler2D S,G,W,F; uniform vec2 R; uniform vec4 k; uniform float T,B,D; uniform vec3 a,q;
float h2(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
void main(){
  vec2 v=gl_FragCoord.xy/R, u=v-.5; float r=dot(u,u); vec3 o;
  if(k.y>0.){ vec2 j=u*r*(.012+.02*B)*k.y; o=vec3(texture2D(S,v+j).r,texture2D(S,v).g,texture2D(S,v-j).b); } else o=texture2D(S,v).rgb;
  if(q.z>0.){ vec2 e=vec2(q.x,0.), f=vec2(0.,q.y); vec3 m=texture2D(S,v+e).rgb+texture2D(S,v-e).rgb+texture2D(S,v+f).rgb+texture2D(S,v-f).rgb; o=max(o+clamp((o-m*.25)*q.z,-.12,.12),0.); }
  vec3 g=texture2D(G,v).rgb, w=texture2D(W,v).rgb;
  o+=(g*.5+w*.62)*k.x*(.8+.5*B+.5*D);
  if(k.z>0.){ vec2 q=vec2(.5+.22*sin(T*.21),.86), s=(q-v)/14., p=v; vec3 m=vec3(0.); float f=1.; for(int i=0;i<14;i++){ p+=s; m+=texture2D(G,p).rgb*f; f*=.9; } o+=m*.055*k.z*(.7+.6*B); }
  if(k.w>0.) o=mix(o,max(o,texture2D(F,v).rgb*.97),k.w*(1.-.7*B));
  o=o/(1.+max(0.,max(o.r,max(o.g,o.b))-.82)*.9);
  if(k.y>0.){ o*=1.-r*.5*k.y; o+=(h2(gl_FragCoord.xy+fract(T)*91.)-.5)*.034*k.y; }
  gl_FragColor=vec4(o,1.);
}`;
makeGen = (cv, plain) => {
  let gl =
    cv.getContext("webgl", { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: "high-performance" }) ||
    cv.getContext("experimental-webgl");
  if (!gl) return softBox(cv);
  let par = gl.getExtension("KHR_parallel_shader_compile"),
    progs = {},
    vs = null,
    bad = {},
    now = "",
    old = "",
    kind = 0,
    from = 0,
    span = 0,
    fbo = {},
    pics = {}, // pictures and films of mods, as textures
    baked = { id: "", all: new Set() },
    lost = !1,
    flat = !1,
    last = !1, // is there a frame before this one, for the trail
    spec = new Float32Array(16),
    OWN = {
      // plain colors: three soft clouds, next to no work
      "!c": [
        () =>
          "precision mediump float; uniform vec2 R; uniform float T,B,Z; uniform vec3 a,b,c; void main(){ vec2 p=gl_FragCoord.xy/R; float r=R.x/R.y; vec3 k=vec3(.024,.016,.05); for(int i=0;i<3;i++){ float f=float(i); vec2 q=vec2(.5+.36*sin(T*(.09+f*.03)+f*2.1+Z),.5+.34*cos(T*(.11+f*.02)+f*1.7+Z)); vec2 d=(p-q)*vec2(r,1.); float m=1.-smoothstep(0.,.62+B*.05,length(d)); k+=(i==0?a:i==1?b:c)*m*m*(.42+B*.1); } gl_FragColor=vec4(k,1.); }",
        "R T B Z a b c",
      ],
      "*": [() => GenMix, "x y R k w Z a c"],
      "!d": [() => GenDown, "x R k"],
      "!b": [() => GenBlur, "x R d"],
      "!f": [() => GenFog, "x R d k"],
      "!p": [() => GenPost, "S G W F R k T B D a q"],
    },
    sh = (type, src) => {
      let s = gl.createShader(type);
      return (gl.shaderSource(s, src), gl.compileShader(s), s);
    },
    setup = () => {
      ((progs = {}),
        (fbo = {}),
        (pics = {}),
        (last = !1),
        (vs = sh(gl.VERTEX_SHADER, "attribute vec2 v; void main(){ gl_Position=vec4(v,0.,1.); }")));
      (gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()),
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW),
        gl.enableVertexAttribArray(0),
        gl.vertexAttribPointer(0, 2, gl.FLOAT, !1, 0, 0));
    },
    // start building a program; it is used once the graphics driver says it is done, so nothing stutters
    build = (key) => {
      if (progs[key] || bad[key]) return progs[key];
      let src = OWN[key] ? OWN[key][0]() : "#define LF " + (PictureLift[key] || 0).toFixed(3) + "\n" + GenLib + Styles[key].glsl + GenEnd,
        p = gl.createProgram(),
        f = sh(gl.FRAGMENT_SHADER, src);
      (gl.attachShader(p, vs), gl.attachShader(p, f), gl.bindAttribLocation(p, 0, "v"), gl.linkProgram(p));
      return (progs[key] = { p, f, at: performance.now(), u: null });
    },
    ready = (key, wait) => {
      let g = build(key);
      if (!g) return null;
      if (g.u) return g;
      if (!wait && (par ? !gl.getProgramParameter(g.p, par.COMPLETION_STATUS_KHR) : performance.now() - g.at < 350)) return null;
      if (!gl.getProgramParameter(g.p, gl.LINK_STATUS)) {
        ((bad[key] = gl.getShaderInfoLog(g.f) || gl.getProgramInfoLog(g.p) || "failed"), delete progs[key]);
        window.__genBad = bad;
        return null;
      }
      let u = {};
      (OWN[key] ? OWN[key][1] : "R M T B E L N Z D q a b c P I J").split(" ").forEach((n) => (u[n] = gl.getUniformLocation(g.p, n)));
      return ((g.u = u), g);
    },
    target = (name, w, h) => {
      let o = fbo[name];
      if (o && o.w === w && o.h === h) return o;
      o ? gl.deleteTexture(o.t) : (o = fbo[name] = { f: gl.createFramebuffer() });
      ((o.w = w), (o.h = h), (o.t = gl.createTexture()));
      (gl.bindTexture(gl.TEXTURE_2D, o.t),
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null),
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR),
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR),
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE),
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE),
        gl.bindFramebuffer(gl.FRAMEBUFFER, o.f),
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, o.t, 0));
      return o;
    },
    // what is not needed at this level goes back to the graphics memory
    drop = (names) => names.forEach((n) => fbo[n] && (gl.deleteTexture(fbo[n].t), gl.deleteFramebuffer(fbo[n].f), delete fbo[n])),
    into = (o, w, h) => (gl.bindFramebuffer(gl.FRAMEBUFFER, o ? o.f : null), gl.viewport(0, 0, w, h)),
    tex = (i, t, u) => (gl.activeTexture(gl.TEXTURE0 + i), gl.bindTexture(gl.TEXTURE_2D, t), gl.uniform1i(u, i)),
    go = () => gl.drawArrays(gl.TRIANGLES, 0, 3),
    pic = (key, u, w, h) => {
      let t = Styles[key] && Styles[key].tex,
        p = pics[key] || (pics[key] = { t: gl.createTexture(), v: null, w: 1, h: 1 }),
        e = t && t.el(w, h);
      (gl.activeTexture(gl.TEXTURE5), gl.bindTexture(gl.TEXTURE_2D, p.t));
      if (e ? p.v !== e || t.live : !p.set) {
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, !0);
        if (e) {
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, e);
          ((p.w = e.videoWidth || e.width), (p.h = e.videoHeight || e.height), (p.v = e));
        } else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, 1, 1, 0, gl.RGB, gl.UNSIGNED_BYTE, new Uint8Array([16, 9, 26]));
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, !1);
        if (!p.set)
          for (let [a, b] of [
            [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
            [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
            [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
            [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
          ])
            gl.texParameteri(gl.TEXTURE_2D, a, b);
        p.set = !0;
      }
      (gl.uniform1i(u.I, 5), gl.uniform2f(u.J, p.w, p.h), gl.activeTexture(gl.TEXTURE0));
    },
    paint = (g, x, w, h, key) => {
      let u = g.u;
      (gl.useProgram(g.p), u.I && pic(key, u, w, h));
      (gl.useProgram(g.p),
        gl.uniform2f(u.R, w, h),
        gl.uniform2f(u.M, x.mx, x.my),
        gl.uniform1f(u.T, x.t % 3600),
        gl.uniform1f(u.B, x.beat),
        gl.uniform1f(u.E, x.energy),
        gl.uniform1f(u.L, x.bass),
        gl.uniform1f(u.N, x.n % 4096),
        gl.uniform1f(u.Z, x.seed % 97),
        gl.uniform1f(u.D, x.drop),
        u.q && gl.uniform1fv(u.q, spec),
        gl.uniform3fv(u.a, x.cols[0]),
        gl.uniform3fv(u.b, x.cols[1]),
        gl.uniform3fv(u.c, x.cols[2]),
        gl.uniform3f(u.P, x.px, x.py, x.pt),
        go());
    },
    blur = (from, name, w, h, dx, dy) => {
      let g = ready("!b", !0),
        o = target(name, w, h);
      (into(o, w, h), gl.useProgram(g.p), tex(0, from.t, g.u.x), gl.uniform2f(g.u.R, w, h), gl.uniform2f(g.u.d, dx, dy), go());
      return o;
    },
    down = (from, name, w, h, k) => {
      let g = ready("!d", !0),
        o = target(name, w, h);
      (into(o, w, h), gl.useProgram(g.p), tex(0, from.t, g.u.x), gl.uniform2f(g.u.R, w, h), gl.uniform1f(g.u.k, k), go());
      return o;
    };
  setup();
  cv.addEventListener("webglcontextlost", (e) => (e.preventDefault(), (lost = !0)));
  cv.addEventListener("webglcontextrestored", () => (setup(), (lost = !1), (now = old = "")));
  return {
    ok: !0,
    bad,
    styles: () => ({ now, old, k: span ? (performance.now() - from) / span : 1 }),
    // switch without a transition, for when the picture is covered anyway
    cut: (id, wait) =>
      !lost && flat
        ? !0
        : !lost && Styles[id] && !bad[id] && (id === now && !span ? !0 : ready(id, wait) ? ((now = id), (old = ""), (span = 0), !0) : !1),
    // get the next style ready while nobody is looking
    warm: (id) => !lost && Styles[id] && (build(id), build("*"), ready(id)),
    // While nothing plays, the graphics driver translates one picture after the other. It keeps the result for the next start, and
    // nothing has to be translated in the middle of a song. (On Windows this takes much longer than elsewhere.) Gives false when all are done
    bake(list) {
      if (lost || !par) return !1;
      let id = baked.id;
      if (id && progs[id] && !ready(id) && !bad[id] && performance.now() - progs[id].at < 2e4) return !0;
      // (it only had to be translated once, and does not have to stay in the memory)
      if (id && progs[id] && id !== now && id !== old) (gl.deleteProgram(progs[id].p), gl.deleteShader(progs[id].f), delete progs[id]);
      baked.id = id = list.find((k) => !baked.all.has(k) && !progs[k] && !bad[k] && Styles[k] && Styles[k].glsl && !Styles[k].tex);
      return !!id && (baked.all.add(id), build(id), !0);
    },
    // x: { id, fx, ms, w, h (the size it is drawn at), post, sharp, fog, now, t, beat, energy, bass, n, seed, drop, cols, mx, my, px, py, pt, spec }
    draw(x) {
      if (lost || gl.isContextLost()) return !1;
      flat = !!x.flat;
      let id = flat ? "!c" : Styles[x.id] && !bad[x.id] ? x.id : "liquid",
        fog = !!x.fog && !plain, // only colors, as if behind frosted glass
        post = fog ? 1 : plain ? 0 : x.post || 0,
        w = x.w,
        h = x.h;
      for (let i = 0; i < 16; i++) spec[i] = x.spec ? x.spec[i] : 0;
      if (!now) {
        if (!ready(id, !0)) return !1;
        now = id;
      } else if (id !== now && !span) {
        // the old picture stays until the new one is ready to draw
        if (ready(id, x.wait) && ready("*", x.wait))
          ((old = now),
            (now = id),
            (kind = x.simple ? 0 : Math.max(0, GenFx.indexOf(x.fx || "soft"))),
            (from = x.now),
            (span = x.simple ? 700 : x.ms || 1400));
      }
      if (post && !(ready("!d", x.wait || fog) && ready("!b", x.wait || fog) && (fog || ready("!p", x.wait)))) post = 0;
      let k = span ? Math.min(1, (x.now - from) / span) : 1;
      if (k >= 1) ((span = 0), (old = ""));
      // without effects the canvas is as big as the picture, and the browser stretches it
      let CW = post ? x.cw : w,
        CH = post ? x.ch : h;
      if (cv.width !== CW || cv.height !== CH) ((cv.width = CW), (cv.height = CH), (last = !1));
      let out = post ? target("s", w, h) : null;
      if (!old) {
        (into(out, w, h), paint(ready(now, !0), x, w, h, now));
      } else {
        let A = target("o", w, h);
        (into(A, w, h), paint(ready(old, !0), x, w, h, old));
        let N = target("n", w, h);
        (into(N, w, h), paint(ready(now, !0), x, w, h, now));
        let g = ready("*", !0);
        (into(out, w, h),
          gl.useProgram(g.p),
          tex(0, A.t, g.u.x),
          tex(1, N.t, g.u.y),
          gl.uniform2f(g.u.R, w, h),
          gl.uniform1f(g.u.k, k),
          gl.uniform1f(g.u.w, kind + 1),
          gl.uniform1f(g.u.Z, (x.seed + from * 0.001) % 97),
          gl.uniform3fv(g.u.a, x.cols[0]),
          gl.uniform3fv(g.u.c, x.cols[2]),
          go());
      }
      if (!old && fbo.o) drop(["o", "n"]);
      if (!post) {
        fbo.s && (drop(["s", "d", "b1", "b2", "e", "c1", "c2", "f0", "f1"]), (last = !1));
        return !0;
      }
      if (fog) {
        // made very small and soft three times over. The browser stretches it over the window
        let fw = 96,
          fh = 54,
          a = down(out, "d", fw, fh, -1);
        for (let r of [1, 2, 3]) a = blur(blur(a, "b1", fw, fh, r, 0), "b2", fw, fh, 0, r);
        let c = ready("!f", !0);
        (into(null, CW, CH),
          gl.useProgram(c.p),
          tex(0, a.t, c.u.x),
          gl.uniform2f(c.u.R, CW, CH),
          gl.uniform2f(c.u.d, 1 / fw, 1 / fh),
          gl.uniform1f(c.u.k, (x.t * 7) % 1),
          go());
        return ((last = !1), !0);
      }
      // glow: the bright parts, made small and soft twice
      let bw = Math.max(16, Math.round(Math.min(CW, 1920) / 4)),
        bh = Math.max(9, Math.round((bw * CH) / CW)),
        d = down(out, "d", bw, bh, x.light ? 0.86 : 0.42),
        near = blur(blur(d, "b1", bw, bh, 1.2, 0), "b2", bw, bh, 0, 1.2),
        ew = bw >> 2 || 4,
        eh = bh >> 2 || 4,
        far = blur(blur(down(near, "e", ew, eh, 0), "c1", ew, eh, 1.6, 0), "c2", ew, eh, 0, 1.6),
        g = ready("!p", !0),
        trail = post > 2,
        prev = trail ? target("f" + (x.fr5 & 1), CW, CH) : null,
        next = trail ? target("f" + ((x.fr5 + 1) & 1), CW, CH) : null,
        pass = (o) => {
          (into(o, CW, CH),
            gl.useProgram(g.p),
            tex(0, out.t, g.u.S),
            tex(1, near.t, g.u.G),
            tex(2, far.t, g.u.W),
            tex(3, (prev || near).t, g.u.F),
            gl.uniform2f(g.u.R, CW, CH),
            gl.uniform3f(g.u.q, 1 / w, 1 / h, x.sharp || 0),
            gl.uniform4f(
              g.u.k,
              x.light ? 0.25 : post > 1 ? 0.8 : 0.62,
              post > 1 ? 1 : 0,
              post > 2 && !x.light ? 1 : 0,
              trail && last && !x.light ? 0.36 : 0,
            ),
            gl.uniform1f(g.u.T, x.t % 3600),
            gl.uniform1f(g.u.B, x.beat),
            gl.uniform1f(g.u.D, x.drop),
            gl.uniform3fv(g.u.a, x.cols[0]),
            go());
        };
      pass(next);
      if (trail) {
        // the finished frame is kept for the next one and copied to the screen
        let c = ready("!b", !0);
        (into(null, CW, CH), gl.useProgram(c.p), tex(0, next.t, c.u.x), gl.uniform2f(c.u.R, CW, CH), gl.uniform2f(c.u.d, 0, 0), go());
        last = !0;
      }
      return !0;
    },
    dispose() {
      let e = gl.getExtension("WEBGL_lose_context");
      ((lost = !0), e && e.loseContext());
    },
  };
};
