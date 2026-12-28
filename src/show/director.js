// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// The show director: moves, combos, crowd, drops, party games
var makeExtra = (root, S) => {
  let cam = root.querySelector(".cam"),
    X = {},
    lastMove = {},
    cx = null, // overlay canvas context
    cv = root.querySelector(".xcv"),
    vz = root.querySelector(".viz"),
    cw = root.querySelector(".crowd"),
    rnd = (i) => {
      let v = Math.sin((i + 1) * 91.7 + 13.3) * 43758.5453;
      return v - Math.floor(v);
    },
    div = (cls, html) => {
      let d = document.createElement("div");
      ((d.className = cls), html && (d.innerHTML = html), root.appendChild(d));
      return d;
    },
    size = (c, q = 1) => {
      let w = Math.round(innerWidth * q),
        h = Math.round(innerHeight * q);
      (c.width !== w || c.height !== h) && ((c.width = w), (c.height = h));
      let g = c.getContext("2d");
      (g.setTransform(1, 0, 0, 1, 0, 0), g.clearRect(0, 0, w, h), g.scale(q, q));
      return g;
    },
    show = (c, v) => {
      let s = v > 0.004 ? v.toFixed(3) : "0";
      c._o !== s && ((c._o = s), (c.style.opacity = s), (c.style.visibility = s === "0" ? "hidden" : "visible"));
    },
    ease = (a, b, dt, k) => a + (b - a) * (1 - Math.exp(-dt * k)),
    T = {
      dt: 0.016,
      re: 0,
      beat: 0,
      phase: 0,
      bpm: 100,
      idx: 0,
      cols: [
        [1, 0.4, 0.7],
        [0.4, 0.4, 1],
        [1, 0.8, 0.4],
      ],
      live: null,
      playing: !1,
      now: 0,
    },
    rgb = (i, al = 1) => `rgba(${T.cols[i % 3].map((v) => Math.round(v * 255)).join(",")},${al})`,
    trip = (i) => T.cols[i % 3].map((v) => Math.round(v * 255)).join(",");
  ((X.sc = 1), (X.jx = X.jy = 0), (X.bar = S.prefs && S.prefs.bars ? 0 : 0.09));

  // ----- little layers that come and go
  X.layer = (cls, ms, html = "") => {
    let d = div(cls, html);
    setTimeout(() => d.remove(), ms);
    return d;
  };
  X.hearts = (el, n) => {
    let b = el ? el.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 2, width: 0, height: 0 };
    for (let i = 0; i < n; i++) {
      let h = X.layer("pheart", 1500, "\u2665");
      ((h.style.left = b.left + b.width * (0.1 + 0.8 * rnd(i)) + "px"), (h.style.top = b.top + b.height * 0.3 + "px"));
      (h.style.setProperty("--dx", (rnd(i + 9) - 0.5) * 16 + "vh"), (h.style.animationDelay = i * 70 + "ms"));
    }
  };
  X.freeze = (ms) => {
    if (Calm.on) return;
    let run = root.getAnimations ? root.getAnimations({ subtree: !0 }).filter((n) => n.playState === "running") : [];
    run.forEach((n) => n.pause());
    S.hold = performance.now() + ms;
    let f = X.layer("frz", ms + 260);
    cam && (cam.style.filter = "contrast(1.25) saturate(.25)");
    setTimeout(() => {
      run.forEach((n) => n.playState === "paused" && n.play());
      (cam && (cam.style.filter = ""), f.classList.add("go"));
    }, ms);
  };
  X.slow = (ms) => {
    if (Calm.on) return;
    let run = root.getAnimations ? root.getAnimations({ subtree: !0 }).filter((n) => n.playState === "running") : [];
    run.forEach((n) => (n.playbackRate = 0.3));
    S.slow = 0.25;
    X.layer("slomo", ms);
    setTimeout(() => {
      run.forEach((n) => (n.playbackRate = 1));
      S.slow = 1;
    }, ms - 300);
  };
  X.spot = (el, ms, sad) => {
    if (Calm.on) return;
    let d = X.layer("spot" + (sad ? " sad" : ""), ms),
      t0 = performance.now();
    d.style.animationDuration = ms + "ms";
    (function f() {
      if (!d.isConnected) return;
      let w = root.querySelector('.cam .w[data-s="now"]') || el,
        b = w && w.isConnected ? w.getBoundingClientRect() : null;
      if (b && b.width) {
        let nx = b.left + b.width / 2,
          ny = b.top + b.height / 2,
          first = d._x == null;
        ((d._x = first ? nx : d._x + (nx - d._x) * 0.16), (d._y = first ? ny : d._y + (ny - d._y) * 0.16));
        (d.style.setProperty("--sx", d._x + "px"),
          d.style.setProperty("--sy", d._y + "px"),
          d.style.setProperty("--sr", Math.min(innerWidth * 0.42, Math.max(b.width * 0.85, innerHeight * 0.2)) + "px"));
      }
      performance.now() - t0 < ms && requestAnimationFrame(f);
    })();
  };
  X.move = (k, el, force) => {
    let m = Moves[k],
      now = performance.now();
    if (!m || (Calm.on && !force && !Calm.move(k)) || (!force && now - (lastMove[k] || -1e9) < m.cd * 1e3)) return !1;
    // two big camera moves never fight each other
    let big = m.big !== !1 && !["huge", "tiny", "vanish", "melt", "apart", "hug", "zigzag", "climb"].includes(k);
    if (big && !force && now < (X.busy || 0)) return !1;
    ((lastMove[k] = now), big && (X.busy = now + 1600));
    let line = el && el.closest(".shot, .say");
    m.run({
      root,
      cam,
      el,
      X,
      S,
      beat: 60 / Math.max(60, Math.min(180, T.bpm || 100)),
      pop: (w, kf, ms) =>
        w &&
        ((w.style.zIndex = 9),
        w.animate(kf, { duration: ms, easing: "cubic-bezier(.3,1.3,.5,1)" }).finished.then(
          () => (w.style.zIndex = ""),
          () => {},
        )),
      words: (fn, ms, easing = "cubic-bezier(.4,0,.2,1)") => {
        let ws = line ? [...line.querySelectorAll(".w")] : [];
        ws.forEach((w, i) => w.animate(fn(w, i, ws.length), { duration: ms, easing }));
      },
    });
    Finds.add("m_" + k, S.stats);
    return !0;
  };

  // ----- numbers and repeats
  X.big = (txt) => {
    if (Calm.on) return;
    let d = X.layer("bignum", 1250),
      m = /^(\D*)(\d{2,4})(\D*)$/.exec(txt);
    if (!m) d.textContent = txt;
    else {
      let to = +m[2],
        from = to > 1000 ? to - 60 : 0,
        t0 = performance.now();
      (function f() {
        let k = Math.min(1, (performance.now() - t0) / 480);
        d.textContent = m[1] + Math.round(from + (to - from) * (1 - Math.pow(1 - k, 3))) + m[3];
        k < 1 && d.isConnected && requestAnimationFrame(f);
      })();
    }
    d.style.setProperty("--fs", Math.min(74, 150 / Math.max(1, txt.length)) + "vh");
    Finds.add("x_count", S.stats);
  };
  let rep = { w: "", at: 0, n: 0 };
  X.repeat = (el, w) => {
    let now = performance.now();
    rep = w && w === rep.w && now - rep.at < 2600 ? { w, at: now, n: rep.n + 1 } : { w, at: now, n: 1 };
    if (rep.n < 2 || !el || Calm.on || S.storyOn || S.stairs || root.classList.contains("taken")) return;
    let b = el.getBoundingClientRect(),
      cs = getComputedStyle(el);
    if (!b.width) return;
    for (let i = 0; i < Math.min(4, rep.n); i++) {
      let g = X.layer("rep", 1500);
      g.textContent = el.textContent.replace(/(.)\1{4,}$/, "$1");
      g.style.cssText = `left:${b.left + b.width / 2}px;top:${b.top + b.height / 2}px;font-family:${cs.fontFamily.replace(/"/g, "'")};font-size:${cs.fontSize};font-weight:${cs.fontWeight} !important;letter-spacing:${cs.letterSpacing};text-transform:${cs.textTransform} !important;--rs:${1 + (i + 1) * 0.42 + rep.n * 0.12};--rc:var(--${"abc"[(rep.n + i) % 3]});animation-delay:${i * 55}ms`;
    }
    rep.n >= 3 && (X.kick = Math.min(0.12, 0.035 * rep.n));
    Finds.add("x_echo", S.stats);
  };

  // ----- combos
  let trail = [];
  X.combo = (kw, force) => {
    if (Calm.on && !force) return !1;
    let now = performance.now();
    trail = trail.filter((c) => now - c.at < 9000 && c.kw !== kw);
    let hit = null;
    for (let c of trail) {
      hit = Combos.find(([p, q]) => (p.includes(kw) && q.includes(c.kw)) || (q.includes(kw) && p.includes(c.kw)));
      if (hit) break;
    }
    trail.push({ kw, at: now });
    if (!hit || (!force && now - (X.comboAt || -1e9) < 12000)) return !1;
    ((X.comboAt = now), (trail = []));
    X.runCombo(hit);
    return !0;
  };
  X.runCombo = (c) => {
    S.stage.play(c[2], innerWidth / 2, innerHeight / 2, !0);
    let st = Stage[c[2]];
    st.cls && S.react && S.react(st.cls, st.dur || 1200);
    X.kick = 0.08;
    X.layer("combo", 2600, `<span>Combo</span><b>${c[3]}</b>`);
    (S.stats && (S.stats.combos = (S.stats.combos || 0) + 1), Finds.add("x_" + c[2], S.stats));
  };

  // ----- Auto sync can move a line that has only just been shown. Its words light up again, but set nothing off twice
  let fired = {};
  X.fresh = (li, wi, now) => {
    let k = li + ":" + wi,
      [at, lines] = fired[k] || [-1e9, S.lines];
    fired[k] = [now, S.lines];
    return now - at > (lines === S.lines ? 1500 : 3000);
  };

  // ----- called once for every word as it is sung
  X.word = (y, el, li, wi) => {
    X.took = !1;
    if (!S.Q.fx) return;
    let w = bareWord(y.s),
      line = S.lines[li];
    Mods.has("word") && Mods.emit("word", { text: y.s, start: y.a, end: y.b, element: el, line: li, number: wi });
    X.repeat(el, w);
    if (X.song.on && X.song.word(y, el)) return (X.took = !0);
    if (S.prefs.moves !== 1 && MoveOf[w] && (!y.kw || Moves[MoveOf[w]].big === !1) && !S.storyOn) X.move(MoveOf[w], el);
    if (S.prefs.moves === 1) return;
    if (/\d/.test(y.s)) X.big(y.s.replace(/^[^\d$#]+|[^\d%]+$/g, "").slice(0, 7));
    else if (NUM[w] != null) {
      if (X._ln !== line.ln || X._ls !== S.lines)
        ((X._ln = line.ln),
          (X._ls = S.lines),
          (X._nn = S.lines
            .filter((l) => l.ln === line.ln)
            .reduce((n, l) => n + l.words.filter((q) => NUM[bareWord(q.s)] != null).length, 0)));
      X._nn > 1 && X.big(String(NUM[w]));
    }
  };

  // ----- the crowd
  let people = null,
    crowdV = 0,
    handsV = 0,
    phoneV = 0,
    flashes = [];
  let castCrowd = () => {
    let mk = (w, h, fn) => {
        let c = document.createElement("canvas");
        ((c.width = w * 2), (c.height = h * 2));
        let g = c.getContext("2d");
        (g.scale(2, 2), fn(g));
        return c;
      },
      shades = ["#0a0812", "#120e1f", "#1d1730"],
      heads = [
        (g) => g.ellipse(50, 34, 15, 18, 0, 0, TAU),
        (g) => (g.ellipse(50, 34, 15, 18, 0, 0, TAU), g.moveTo(58, 10), g.ellipse(50, 11, 8, 8, 0, 0, TAU)),
        (g) => (
          g.ellipse(50, 33, 17, 19, 0, 0, TAU),
          g.moveTo(66, 34),
          g.quadraticCurveTo(72, 66, 64, 82),
          g.lineTo(36, 82),
          g.quadraticCurveTo(28, 66, 34, 34)
        ),
        (g) => (
          g.ellipse(50, 35, 15, 17, 0, 0, TAU),
          g.moveTo(33, 30),
          g.quadraticCurveTo(34, 13, 50, 13),
          g.quadraticCurveTo(66, 13, 67, 30),
          g.lineTo(76, 32),
          g.lineTo(76, 35),
          g.lineTo(33, 35)
        ),
        (g) =>
          [
            [50, 32, 20],
            [36, 28, 11],
            [64, 28, 11],
            [42, 16, 11],
            [58, 16, 11],
            [34, 42, 9],
            [66, 42, 9],
          ].forEach(([x, y, r]) => (g.moveTo(x + r, y), g.arc(x, y, r, 0, TAU))),
        (g) => (
          g.ellipse(50, 34, 15, 18, 0, 0, TAU),
          g.moveTo(60, 22),
          g.quadraticCurveTo(84, 26, 76, 62),
          g.quadraticCurveTo(70, 44, 60, 38)
        ),
      ];
    return {
      bodies: shades.map((col, row) =>
        heads.map((hd) =>
          mk(100, 150, (g) => {
            g.beginPath();
            hd(g);
            (g.moveTo(43, 46),
              g.lineTo(43, 58),
              g.bezierCurveTo(30, 66, 12, 66, 8, 88),
              g.lineTo(2, 150),
              g.lineTo(98, 150),
              g.lineTo(92, 88),
              g.bezierCurveTo(88, 66, 70, 66, 57, 58),
              g.lineTo(57, 46));
            // a thin rim of stage light, drawn first so only the outer edge shows
            ((g.lineWidth = 2.4), (g.strokeStyle = `rgba(255,255,255,${0.26 - row * 0.06})`), g.stroke(), (g.fillStyle = col), g.fill());
          }),
        ),
      ),
      arms: shades.map((col, row) =>
        [
          "M22 150L17 82C15 72 16 62 18 54L15 40C12 34 14 30 18 32L21 38L19 18C19 13 24 13 24.5 18L26 33L27 14C27 9 32 9 32 14L32.5 33L35 17C36 12 41 13 40 18L38 38L41 31C44 27 48 30 46 35L40 54C38 64 38 74 40 84L44 150Z",
          "M20 150L17 84C15 74 17 64 19 56C13 50 13 34 18 29C24 24 38 24 42 29C47 36 46 50 40 56C39 66 39 76 41 86L44 150Z",
          "M22 150L17 82C15 72 16 62 18 54C13 46 14 40 16 36L15 14C15 9 20 9 21 14L23 31H36L38 14C39 9 44 9 44 14L43 38C44 44 43 50 40 54C38 64 38 74 40 84L44 150Z",
          "M22 150L17 82C15 72 16 62 19 54C15 48 15 42 19 38H40C44 42 44 48 40 54C38 64 38 74 40 84L44 150Z",
        ].map((d) =>
          mk(60, 150, (g) => {
            let p = new Path2D(d);
            ((g.fillStyle = col),
              g.fill(p),
              (g.globalCompositeOperation = "source-atop"),
              (g.lineWidth = 2),
              (g.strokeStyle = `rgba(255,255,255,${0.18 - row * 0.05})`),
              g.stroke(p));
          }),
        ),
      ),
    };
  };
  let drawCrowd = (want) => {
    crowdV = ease(crowdV, want ? 1 : 0, T.dt, want ? 2.6 : 2);
    show(cw, Math.min(1, crowdV * 1.6));
    if (crowdV < 0.01) return;
    people = people || castCrowd();
    let g = size(cw, Gfx.dots(1)),
      W = innerWidth,
      H = innerHeight,
      E = S.E == null ? 0.5 : S.E,
      hot = Math.min(1, X.cheer || 0),
      hands = S.chorus || E > 0.72 || hot > 0.3 ? 1 : E > 0.5 ? 0.35 : 0,
      soft_ = E < 0.52 || ["melancholy", "romantic", "dreamy", "chill"].includes(moodFamily(S.mood));
    handsV = ease(handsV, Math.max(hands * (soft_ && !S.chorus ? 0.3 : 1), hot), T.dt, 3);
    phoneV = ease(phoneV, soft_ ? 1 : 0.18, T.dt, 1.5);
    let sticks = S.gk === "kpop" && (S.prefs.sticks || 0) !== 1,
      kc = sticks && [0, 1, 2].map((i) => T.cols[i].map((v) => Math.round(v * 205 + 50)).join(",")),
      wave5 = T.re * (T.bpm / 60) * 0.5;
    let unit = Math.min(H * 0.17, W * 0.13),
      jumpA = unit * (0.1 + 0.32 * E) * (soft_ ? 0.3 : 1) * (T.playing ? 1 : 0),
      glow = [];
    for (let row = [0, 0, 2, 4][Gfx.v.crowd]; row >= 0; row--) {
      let sz = unit * Math.max(0.36, 1 - row * 0.2),
        n = Math.ceil(W / (sz * 0.62)) + 2,
        base = H + sz * 0.62 - row * unit * 0.36 + (1 - crowdV) * unit * 2;
      for (let i = 0; i < n; i++) {
        let id = i + row * 100,
          x = (i - 0.5) * sz * 0.62 + (rnd(id) - 0.5) * sz * 0.26 + (row % 2) * sz * 0.3,
          ph = (T.phase + rnd(id + 7) * 0.16) % 1,
          y = base - jumpA * (0.5 + rnd(id + 3) * 0.7) * Math.max(0, 1 - Math.pow(2 * ph - 0.9, 2)),
          sway = Math.sin((T.re * T.bpm * Math.PI) / 120 + rnd(id) * 0.8),
          s = sz * (0.9 + rnd(id + 5) * 0.22),
          lean = sway * (soft_ ? 0.07 : 0.03),
          up = rnd(id + 11) < handsV * 0.72,
          tel = sticks ? rnd(id + 13) < 0.8 : !up && rnd(id + 13) < phoneV * 0.42;
        sticks && tel && (up = !1);
        if (up || tel || rnd(id + 11) < handsV * 0.72 + 0.1) {
          let k = Math.max(0, Math.min(1, tel ? 1 : (handsV * 0.72 - rnd(id + 11)) * 8 + 0.2)),
            pose = tel ? 3 : Math.floor(rnd(id + 17) * 3),
            two = up && rnd(id + 19) < 0.5;
          for (let side = 0; side < (two ? 2 : 1); side++) {
            let q = side ? -1 : 1,
              ang = q * (0.16 + rnd(id + 23 + side) * 0.2) + sway * (tel ? 0.13 : 0.2),
              ax = x + q * s * 0.3,
              ay = y - s * 0.62,
              len = s * (tel ? 1.05 : 1.2);
            g.setTransform(q * Math.cos(ang), q * Math.sin(ang), -Math.sin(ang), Math.cos(ang), ax, ay + (1 - k) * s);
            g.drawImage(people.arms[Math.min(2, row)][pose], -len * 0.2, -len * 0.82, len * 0.4, len);
            if (tel) {
              let hx = ax + Math.sin(ang) * len * 0.62,
                hy = ay - Math.cos(ang) * len * 0.62;
              glow.push([hx, hy, s, ang, id, x]);
            }
          }
        }
        (g.setTransform(Math.cos(lean), Math.sin(lean), -Math.sin(lean), Math.cos(lean), x, y),
          g.drawImage(people.bodies[Math.min(2, row)][Math.floor(rnd(id + 29) * 6)], -s / 2, -s * 1.02, s, s * 1.5));
      }
      g.setTransform(1, 0, 0, 1, 0, 0);
      // phones light up in front of their row
      glow.forEach(([x, y, s, a, id, bx]) => {
        if (sticks) {
          // the color runs through the crowd like a wave
          let q = Math.floor(wave5 + (bx / W) * 1.6 + row * 0.2),
            col = kc[((q % 3) + 3) % 3];
          ((g.globalCompositeOperation = "lighter"),
            soft(g, x + Math.sin(a) * s * 0.3, y - Math.cos(a) * s * 0.3, s * 0.5, col, 0.5),
            (g.globalCompositeOperation = "source-over"));
          at(g, x, y, a, s / 62, () => {
            box(g, -2.6, -4, 5.2, 22, 2.6, "#e6e9f4");
            dot(g, 0, -13, 10.5, `rgb(${col})`);
            dot(g, 0, -13, 6.6, "rgba(255,255,255,.75)");
          });
          return;
        }
        let tw = 0.75 + 0.25 * Math.sin(T.now / 300 + id);
        ((g.globalCompositeOperation = "lighter"),
          soft(g, x, y, s * 0.62, "205,225,255", 0.34 * tw),
          soft(g, x, y, s * 0.2, "255,255,255", 0.9 * tw),
          (g.globalCompositeOperation = "source-over"));
        at(
          g,
          x,
          y,
          a,
          1,
          () => (box(g, -s * 0.085, -s * 0.15, s * 0.17, s * 0.29, s * 0.03, "#0b0b12"), dot(g, 0, -s * 0.09, s * 0.035, "#fff")),
        );
      });
      glow = [];
    }
    // cameras going off out there
    T.playing &&
      handsV > 0.4 &&
      Math.random() < T.dt * 2.2 &&
      flashes.push({ x: Math.random() * W, y: H - unit * (0.5 + Math.random() * 0.9), t: 0.22 });
    g.globalCompositeOperation = "lighter";
    flashes = flashes.filter((f) => (f.t -= T.dt) > 0);
    flashes.forEach(
      (f) => (
        soft(g, f.x, f.y, unit * 0.7 * (f.t / 0.22), "235,242,255", 0.9),
        trace(
          g,
          [
            [f.x - unit * 0.5, f.y],
            [f.x + unit * 0.5, f.y],
          ],
          `rgba(255,255,255,${f.t * 2})`,
          1.5,
        )
      ),
    );
    ((g.globalCompositeOperation = "source-over"), (X.cheer = Math.max(0, (X.cheer || 0) - T.dt * 0.35)));
  };

  // ----- visualizers, fed by the Mac's own sound when it is available
  let bands = new Array(28).fill(0),
    hist = [],
    histAt = 0,
    vizV = 0,
    vizK = 0,
    ang = 0;
  let listen = () => {
    for (let i = 0; i < 28; i++) {
      let v =
        T.live && T.live.spec
          ? T.live.spec[i] || 0
          : T.playing
            ? Math.max(
                0.04,
                (0.5 + 0.5 * Math.sin(T.re * (2.1 + (i % 5) * 0.7) + i * 1.9) * Math.sin(T.re * 1.3 + i * 0.6)) *
                  (0.35 + T.beat * 0.65) *
                  (1 - i / 60),
              )
            : 0.03;
      bands[i] += (v - bands[i]) * (v > bands[i] ? 0.55 : 0.14);
    }
  };
  let VIZ = {
    1: (g, W, H) => {
      let R = Math.min(W, H) * 0.33 * (1 + bands[1] * 0.09),
        n = 120;
      ang += T.dt * (0.08 + bands[0] * 0.3);
      g.translate(W / 2, H / 2);
      g.globalCompositeOperation = "lighter";
      for (let i = 0; i < n; i++) {
        let q = i < n / 2 ? i / (n / 2) : 2 - i / (n / 2),
          f = q * 26,
          v = bands[Math.floor(f)] * (1 - (f % 1)) + bands[Math.min(27, Math.floor(f) + 1)] * (f % 1),
          a = ang + (i / n) * TAU,
          L = R * (0.04 + v * 0.75);
        trace(
          g,
          [
            [Math.cos(a) * R, Math.sin(a) * R],
            [Math.cos(a) * (R + L), Math.sin(a) * (R + L)],
          ],
          rgb(i % 3 ? 0 : 1, 0.75),
          Math.max(2, R * 0.02),
        );
        trace(
          g,
          [
            [Math.cos(a) * R * 0.95, Math.sin(a) * R * 0.95],
            [Math.cos(a) * (R * 0.95 - L * 0.28), Math.sin(a) * (R * 0.95 - L * 0.28)],
          ],
          rgb(2, 0.4),
          Math.max(1.5, R * 0.012),
        );
      }
      hoop(g, 0, 0, R * 0.975, "rgba(255,255,255,.55)", 1.6);
    },
    2: (g, W, H) => {
      if (T.now - histAt > 55) {
        histAt = T.now;
        let row = Array.from({ length: 57 }, (_, i) => {
          let q = Math.abs(i - 28) / 28,
            f = q * 25;
          return (
            (bands[Math.floor(f)] * (1 - (f % 1)) + bands[Math.floor(f) + 1] * (f % 1)) *
            Math.pow(1 - q, 0.8) *
            (0.8 + 0.4 * Math.sin(i * 2.3 + T.re * 3))
          );
        });
        // rolling hills, not spikes
        for (let k = 0; k < 2; k++) row = row.map((v, i) => (v * 2 + (row[i - 1] || 0) + (row[i + 1] || 0)) / 4);
        (hist.unshift(row), (hist = hist.slice(0, 26)));
      }
      let frac = (T.now - histAt) / 55;
      for (let j = hist.length - 1; j >= 0; j--) {
        let z = 1 / (1 + (j + frac) * 0.13),
          y = H * 0.42 + H * 0.56 * z,
          w = W * 1.5 * z,
          pts = hist[j].map((v, i) => [W / 2 + (i / 56 - 0.5) * w, y - v * H * 0.46 * z]);
        (g.beginPath(),
          pts.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))),
          g.lineTo(pts[56][0], y + H * 0.1),
          g.lineTo(pts[0][0], y + H * 0.1),
          g.closePath());
        ((g.fillStyle = `rgba(6,5,16,${0.82 * (1 - j / 27)})`), g.fill());
        trace(g, pts, rgb(j % 7 === 0 ? 2 : j < 9 ? 0 : 1, 0.95 * (1 - j / 26)), 1 + 2.6 * z);
      }
    },
    3: (g, W, H) => {
      g.globalCompositeOperation = "lighter";
      for (let k = 0; k < 7; k++) {
        let amp = (bands[k * 3] * 0.7 + bands[k * 3 + 1] * 0.5) * H * 0.27 + H * 0.02,
          pts = [];
        for (let i = 0; i <= 70; i++) {
          let q = i / 70;
          pts.push([
            q * W,
            H / 2 +
              Math.sin(q * (5 + k * 1.4) + T.re * (1.1 + k * 0.23) + k) * amp * Math.pow(Math.sin(q * Math.PI), 1.3) +
              Math.sin(q * 3 + T.re * 0.6) * H * 0.05,
          ]);
        }
        (trace(g, pts, rgb(k, 0.12), H * 0.04), trace(g, pts, rgb(k, 0.3), H * 0.014), trace(g, pts, rgb(k, 0.95), H * 0.005));
      }
    },
    4: (g, W, H) => {
      let R = Math.min(W, H) * 0.39 * (1 + bands[1] * 0.12),
        n = 760;
      ang += T.dt * (0.25 + bands[0] * 0.5);
      g.globalCompositeOperation = "lighter";
      soft(g, W / 2, H / 2, R * 1.9, trip(1), 0.3 + bands[0] * 0.25);
      for (let i = 0; i < n; i++) {
        let y = 1 - (2 * (i + 0.5)) / n,
          rr = Math.sqrt(1 - y * y),
          a = i * 2.39996 + ang,
          v = bands[Math.floor((Math.abs(y) * 0.7 + 0.3 * Math.abs(Math.sin(i * 2.39996 * 2))) * 27)],
          d = R * (1 + v * v * 0.75),
          x = Math.cos(a) * rr,
          z = Math.sin(a) * rr,
          p = 1.7 / (2.5 - z);
        g.fillStyle = rgb(v > 0.62 ? 2 : i % 2, 0.35 + 0.65 * (z * 0.5 + 0.5));
        let s = (1.7 + v * 3) * p * (H / 620);
        g.fillRect(W / 2 + x * d * p - s, H / 2 + y * d * p - s, s * 2, s * 2);
      }
    },
  };
  // these pictures already show the sound themselves, or leave no room
  let VizOwn = new Set(
    "ledwall speakers scope strings comic halftone kaleido2 mirrorball ringtunnel laser warpstars fastlane arcade city tunnel kaleido stagelights strobe contour flashbulbs".split(
      " ",
    ),
  );
  // which one comes by itself: the four of the app take turns, one of a mod comes when it fits better
  let castViz = (sec) => {
    let l = Object.keys(Visualizers).filter((k) => Visualizers[k].w > 0);
    if (l.length) {
      let c = { key: S.sKey, g: S.gk, m: S.mood, b: moodFamily(S.mood || "chill"), e: S.E || 0.5 },
        k = l.find((k) => castHash(S.sKey + "viz" + sec + k) < 0.12 + 0.3 * Math.min(2.5, Math.max(0, fits(Visualizers[k], c))));
      if (k) return +k;
    }
    return 1 + ((sec + (S.seed || 0)) % 4);
  };
  let drawViz = (kind) => {
    if (kind && !vizV) vizK = kind;
    let on = kind && kind === vizK;
    vizV = Math.max(0, Math.min(1, vizV + (on ? T.dt : -T.dt) * 1.4));
    show(vz, vizV * (S.readable ? 0.62 : 0.85));
    if (!vizV) return;
    let g = size(vz, Gfx.dots(1));
    if (VIZ[vizK]) (g.save(), VIZ[vizK](g, innerWidth, innerHeight), g.restore());
    else Visualizers[vizK] && (g.save(), Visualizers[vizK].draw(g, bands), g.restore());
  };

  // ----- the run-up to a chorus, and the drop
  let bits = [],
    waves = [],
    streaks = [],
    build = 0,
    nextFor = -1,
    nextT = 1e9,
    punch = 0,
    overlay = 0;
  X.drop = (pow = 1) => {
    let now = performance.now();
    if (Calm.on || now - (X.dropAt || -1e9) < 5000) return;
    X.dropAt = now;
    let W = innerWidth,
      H = innerHeight;
    punch = 0.16 * pow;
    X.cheer = 1;
    waves.push({ t: 0, d: 1.1, w: 1 }, { t: -0.14, d: 1.3, w: 0.6 });
    for (let i = 0; i < 150 * pow; i++) {
      let s = i % 2 ? 1 : -1,
        a = -Math.PI / 2 - s * (0.18 + Math.random() * 0.55),
        v = H * (0.95 + Math.random() * 1.05);
      bits.push({
        x: s > 0 ? W * 1.01 : -W * 0.01,
        y: H * 0.98,
        vx: Math.cos(a) * v * (0.8 + W / H / 4),
        vy: Math.sin(a) * v,
        r: Math.random() * 6,
        vr: (Math.random() - 0.5) * 14,
        s: H * (0.008 + Math.random() * 0.011),
        c: i % 4,
        life: 3 + Math.random() * 1.6,
        k: i % 5,
        e: /^(metal|rock|punk|bass)$/.test(S.gk) || /^(rage|fierce|storm|dark|eerie)$/.test(S.mood),
      });
    }
    S.flash && S.flash(0.32 * pow);
  };
  let drawDrop = (g, W, H) => {
    if (build > 0.02) {
      Math.random() < build * 0.9 && streaks.push({ a: Math.random() * TAU, d: 1, v: 0.9 + build * 1.6 });
      let v = g.createRadialGradient(W / 2, H / 2, H * (0.75 - build * 0.3), W / 2, H / 2, Math.hypot(W, H) * 0.56);
      (v.addColorStop(0, "rgba(0,0,0,0)"), v.addColorStop(1, `rgba(0,0,0,${0.75 * build})`), (g.fillStyle = v), g.fillRect(0, 0, W, H));
    }
    let D = Math.hypot(W, H) * 0.56;
    streaks = streaks.filter((s) => (s.d -= T.dt * s.v) > 0.3);
    streaks.forEach((s, i) => {
      let d = D * s.d;
      trace(
        g,
        [
          [W / 2 + Math.cos(s.a) * d, H / 2 + Math.sin(s.a) * d],
          [W / 2 + Math.cos(s.a) * (d + D * 0.12), H / 2 + Math.sin(s.a) * (d + D * 0.12)],
        ],
        rgb(i, 0.7 * Math.min(1, (s.d - 0.3) * 4)),
        H * 0.0035,
      );
    });
    waves = waves.filter((w) => (w.t += T.dt) < w.d);
    waves.forEach((w) => {
      if (w.t < 0) return;
      let k = eOut(w.t / w.d);
      (hoop(g, W / 2, H / 2, D * k, `rgba(255,255,255,${0.7 * (1 - k) * w.w})`, H * 0.05 * (1 - k) + 1),
        hoop(g, W / 2, H / 2, D * k * 0.93, rgb(0, 0.6 * (1 - k) * w.w), H * 0.09 * (1 - k) + 1));
    });
    bits = bits.filter((b) => (b.life -= T.dt) > 0 && b.y < H * 1.1);
    bits.forEach((b) => {
      let dr = Math.pow(0.22, T.dt);
      ((b.vx *= dr),
        (b.vy = b.vy * dr + H * 0.62 * T.dt),
        (b.x += (b.vx + Math.sin(b.r * 1.3) * H * 0.05) * T.dt),
        (b.y += b.vy * T.dt),
        (b.r += b.vr * T.dt));
      if (b.e) {
        let q = Math.min(1, b.life * 0.7) * (0.65 + 0.35 * Math.sin(b.r * 9));
        g.globalCompositeOperation = "lighter";
        trace(
          g,
          [
            [b.x, b.y],
            [b.x - b.vx * 0.05, b.y - b.vy * 0.05],
          ],
          ["255,205,110", "255,130,45", "255,244,210", "255,84,28"].map((c) => `rgba(${c},${q.toFixed(2)})`)[b.c],
          b.s * 0.42,
        );
        g.globalCompositeOperation = "source-over";
        return;
      }
      ((g.globalAlpha = Math.min(1, b.life)), (g.fillStyle = b.c === 3 ? "#fff" : rgb(b.c)));
      (g.save(), g.translate(b.x, b.y), g.rotate(b.r));
      b.k
        ? (g.scale(1, Math.sin(b.r * 2.2)), g.fillRect(-b.s, -b.s * 0.5, b.s * 2, b.s))
        : (g.beginPath(), g.arc(0, 0, b.s * 0.6, 0, TAU), g.fill());
      g.restore();
    });
    g.globalAlpha = 1;
  };
  let plan = () => {
    // when does the next chorus start?
    let P = S.plan;
    if (!P || !S.lines.length) return ((nextT = 1e9), 0);
    if (nextFor !== T.idx || X._pl !== P) {
      ((nextFor = T.idx), (X._pl = P), (nextT = 1e9));
      for (let j = T.idx + 1; j < Math.min(S.lines.length, T.idx + 7); j++)
        if (P.chorus[j] && !P.chorus[j - 1] && S.lines[j].words.length) {
          nextT = S.lines[j].t;
          break;
        }
    }
    return nextT;
  };

  // ----- hit the beat: games/hit-the-beat.js
  X.fest = makeFest(root, S, X);
  X.room = makeRoom(root, S, X);
  // is somebody playing on the roads right now, alone or with others?
  X.inGame = () => X.fest.on || X.room.on;

  // ----- finish the lyric: hides a word and lets the room shout it
  let quiz = null,
    quizL = null,
    quizEl = null,
    loadQuiz = () => {
      ((quizL = []), (X._ql = S.lines));
      let by = [];
      S.lines.forEach((l, C) =>
        l.words.forEach((w, M) => {
          let g = by[by.length - 1];
          (!g || g.ln !== l.ln) && by.push((g = { ln: l.ln, w: [] }));
          g.w.push({ s: w.s, a: w.a, b: w.b, C, M });
        }),
      );
      let last = 4;
      by.forEach((g) => {
        if (g.w.length < 4) return;
        let c = g.w
          .map((w, i) => ({ w, i }))
          .filter((q) => q.i >= g.w.length / 2 && bareWord(q.w.s).length >= 4 && bareWord(q.w.s).length <= 12);
        let p = c[c.length - 1];
        if (!p || p.w.a < last + 13) return;
        last = p.w.a;
        quizL.push({ words: g.w, i: p.i, t: p.w.a, from: Math.max(0, p.w.a - 6) });
      });
    };
  let runQuiz = (on) => {
    if (on && X._ql !== S.lines) loadQuiz();
    let q = on && quizL.find((z) => T.re >= z.from && T.re < z.t + 2);
    if (q !== quiz) {
      quizEl &&
        (quizEl.classList.add("bye"),
        setTimeout(
          (
            (e) => () =>
              e.remove()
          )(quizEl),
          500,
        ));
      ((quizEl = null), (quiz = q || null));
      root.querySelectorAll('[data-q="1"]').forEach((e) => delete e.dataset.q);
      if (quiz) {
        let esc = (v) => String(v).replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);
        quizEl = div(
          "quiz",
          `<small>Finish the lyric</small><p>${q.words.map((w, i) => (i === q.i ? `<b>${[...bareWord(w.s)].map((c, j) => `<i style="--k:${j}"><u>${esc(c)}</u></i>`).join("")}</b>` : i > q.i ? "" : `<span>${esc(w.s)}</span>`)).join(" ")}</p><em></em>`,
        );
      }
    }
    if (!quiz) return;
    let w = quiz.words[quiz.i],
      el = root.querySelectorAll(`.cam .xi [data-i="${w.C}"]`),
      open = T.re >= quiz.t - 0.05;
    el.forEach((l) => l.children[w.M] && (open ? delete l.children[w.M].dataset.q : (l.children[w.M].dataset.q = "1")));
    quizEl.querySelector("em").style.transform = `scaleX(${Math.max(0, Math.min(1, (quiz.t - T.re) / (quiz.t - quiz.from))).toFixed(3)})`;
    open && !quizEl.classList.contains("open") && (quizEl.classList.add("open"), (X.cheer = 1), (X.kick = 0.05));
  };

  // ----- type anything and the show performs it
  let bar = null;
  X.typing = () => {
    if (bar) return bar.querySelector("input").focus();
    ((bar = div(
      "typebar",
      '<input maxlength="80" spellcheck="false" autocomplete="off" placeholder="Type anything, then press Return"><small>try: nuke the disco</small>',
    )),
      (window.__typing = !0));
    let i = bar.querySelector("input"),
      tips = [
        "nuke the disco",
        "happy birthday",
        "a shark in a lamborghini",
        "turn it upside down",
        "make it rain gold",
        "3 2 1 rocket",
        "love on fire",
      ];
    bar.querySelector("small").textContent = "try: " + tips[Math.floor(Math.random() * tips.length)];
    let close = () => {
      bar &&
        (bar.remove(), (bar = null), setTimeout(() => (window.__typing = !1), 50), document.activeElement && document.activeElement.blur());
    };
    i.onkeydown = (e) => {
      e.stopPropagation();
      if (e.key === "Escape") close();
      else if (e.key === "Enter" && !e.isComposing) {
        let v = i.value.trim();
        (close(), v && X.say(v));
      }
    };
    i.onblur = () => setTimeout(close, 120);
    setTimeout(() => i.focus(), 30);
  };
  let sayEl = null,
    sayT = [];
  X.say = (text) => {
    (sayT.forEach(clearTimeout), (sayT = []), sayEl && sayEl.remove());
    let ws = text.split(/\s+/).slice(0, 16);
    sayEl = div("say shot center");
    let long = Math.max(3, ...ws.map((w) => w.length));
    sayEl.style.fontSize = `min(${Math.max(7, 22 - ws.length * 1.5)}vh, ${Math.min(128 / long, 30)}vw)`;
    let els = ws.map((w, n) => {
      let s = document.createElement("span");
      s.className = "w";
      [...w].forEach((c, j) => {
        let l = document.createElement("span");
        ((l.className = "l"),
          (l.textContent = c),
          l.style.setProperty("--j", j),
          l.style.setProperty("--x", (((n * 17 + j * 53) % 21) - 10) * 24 + "px"),
          l.style.setProperty("--y", (((n * 7 + j * 5) % 11) - 5) * 40 + "px"),
          l.style.setProperty("--r", (((j * 53) % 21) - 10) * 14 + "deg"));
        s.appendChild(l);
      });
      sayEl.appendChild(s);
      return s;
    });
    let gap = Math.max(240, Math.min(420, 60000 / Math.max(80, T.bpm || 100) / 1.5));
    ws.forEach((w, n) =>
      sayT.push(
        setTimeout(
          () => {
            (els.forEach((e, k) => k < n && (e.dataset.s = "sung")), (els[n].dataset.s = "now"));
            let k = effectForWord(w),
              m = MoveOf[bareWord(w)];
            X.kick = 0.05;
            S.fireWord && k && S.fireWord(k, els[n], ws);
            m && !k && X.move(m, els[n], !0);
            /\d/.test(w) && X.big(w.slice(0, 7));
            X.repeat(els[n], bareWord(w));
          },
          140 + n * gap,
        ),
      ),
    );
    sayT.push(setTimeout(() => sayEl && sayEl.classList.add("bye"), 140 + ws.length * gap + 3000));
    sayT.push(setTimeout(() => (sayEl && sayEl.remove(), (sayEl = null)), 140 + ws.length * gap + 3600));
  };
  let toast = (t, ms = 1700) => {
    root.querySelectorAll(".tst").forEach((e) => e.remove());
    let e = X.layer("tst", ms);
    e.textContent = t;
    ms > 1700 && ((e.style.animationDuration = ms / 1000 + "s"), t.length > 60 && e.classList.add("long"));
  };
  window.__toast = toast;
  X.key = (e) => {
    if (e.metaKey || e.ctrlKey || (e.altKey && e.code !== "KeyK")) return !1;
    let p = S.prefs,
      cyc = (k, label) => {
        let v = ((p[k] || 0) + 1) % Options[k].length;
        while (!Mods.here(k, v)) v = (v + 1) % Options[k].length;
        (S.set({ [k]: v }), toast(`${label}: ${Options[k][v]}`));
      };
    if (e.key === "Enter") return (e.preventDefault(), X.typing(), !0);
    if (e.key === "?") return (Menu.open("Help"), !0);
    // (Option turns K into another letter on a Mac, so the key itself counts, not the letter)
    if (e.code === "KeyK" || e.key.toLowerCase() === "k") {
      let L = window.__plain || {},
        now = Math.max(0.3, S.re || 0);
      if (!L.on) {
        const r = SYNC.pin(now, e.altKey);
        toast(
          !r
            ? e.altKey
              ? "No line was set by hand"
              : "No line comes after this"
            : e.altKey
              ? `Back to where it was: ${r.line}`
              : `Starts here: ${r.line}`,
        );
        return !0;
      }
      let c = -1,
        all = {};
      L.t.forEach((v, i) => v <= now + 0.02 && (c = i));
      try {
        all = JSON.parse(localStorage.getItem("lyr_lines") || "{}");
      } catch {}
      if (e.altKey) (delete all[L.key], toast("Taps cleared"));
      else {
        // K = the next line starts now. Shift+K = the line already on screen starts now
        let i = Math.min(L.t.length - 1, e.shiftKey ? Math.max(0, c) : c + 1),
          m = (all[L.key] = all[L.key] || {});
        // an older tap that now sits on the wrong side is dropped
        Object.keys(m).forEach((q) => ((+q < i && m[q] >= now) || (+q > i && m[q] <= now)) && delete m[q]);
        m[i] = Math.round(now * 100) / 100;
        toast(`Line ${i + 1} of ${L.t.length} starts here. Saved.`);
      }
      try {
        localStorage.setItem("lyr_lines", JSON.stringify(all));
      } catch {}
      window.__retime && window.__retime();
      return !0;
    }
    if (e.key === "n" && X.song.on) return (X.song.next(), toast("Next part starts here. Saved."), !0);
    if (e.key === "g") return (Menu.open("Games"), !0);
    if (e.key === "v") return (cyc("viz", "Visualizer"), !0);
    if (e.key === "w") return (S.nextWay && toast(S.nextWay()), !0);
    if (e.key === "c") return (cyc("crowd", "Crowd"), !0);
    return !1;
  };

  let grunkShow = makeGrunk(root, S, X),
    videos = makeShows(root, S, X),
    modShow = ModShow.make(root, S, X);
  grunkShow.label = "Grunk";
  X.song = grunkShow;
  // ----- every frame
  let barNow = -1,
    jd = 0;
  X.tick = (t) => {
    T = t;
    let p = S.prefs,
      fx = S.Q.fx,
      chorus = !!S.chorus,
      sec = S.plan ? S.plan.section[T.idx] || 0 : 0,
      clear = !S.storyOn && !root.classList.contains("taken");
    Calm.tick(root, p);
    root.classList.contains("saying") !== !!sayEl && root.classList.toggle("saying", !!sayEl);
    listen();
    // run-up
    let left = plan() - T.re,
      span = Math.min(3.4, 240 / Math.max(70, T.bpm || 100)),
      want = p.drops !== 1 && fx && !Calm.on && T.playing && !chorus && left > 0 && left < span ? Math.pow(1 - left / span, 1.6) : 0;
    if (build > 0.55 && !want && T.playing && (chorus || left <= 0.02 || nextT === 1e9)) (X.drop(1), (build = 0));
    build = want > build ? ease(build, want, T.dt, 14) : ease(build, want, T.dt, 5);
    if (T.live && T.live.drop && T.live.drop !== jd) (jd && p.drops !== 1 && fx && X.drop(0.7), (jd = T.live.drop));
    punch *= Math.pow(0.012, T.dt);
    let kick = X.kick || 0;
    X.kick = kick * Math.pow(0.004, T.dt);
    X.sc = 1 + build * 0.12 + punch + kick;
    let sh = build * build * build * innerHeight * 0.006;
    ((X.jx = Math.sin(T.now * 0.09) * sh), (X.jy = Math.cos(T.now * 0.113) * sh));
    // letterbox closes in for the run-up and opens right out for the chorus
    X.bar = ease(
      X.bar,
      p.bars || X.inGame() || Arcade.d || (S.way && (Ways.list[S.way.k] || {}).full)
        ? 0
        : X.song.on
          ? 0.035
          : p.drops !== 1 && fx && chorus
            ? 0
            : 0.09 + build * 0.07,
      T.dt,
      chorus ? 7 : 4,
    );
    if (Math.abs(X.bar - barNow) > 0.0004) ((barNow = X.bar), root.style.setProperty("--bar", (X.bar * 100).toFixed(2) + "vh"));
    // layers
    let vk =
      p.viz === 1 || !fx || !clear || !Gfx.v.scene
        ? 0
        : p.viz > 1
          ? p.viz - 1
          : !S.landOn &&
              S.dress !== 3 &&
              T.live &&
              T.live.spec &&
              !root.classList.contains("light") &&
              !VizOwn.has(S.style) &&
              castHash(S.sKey + "viz" + sec) < 0.42 &&
              (chorus || (S.E || 0) > 0.7)
            ? castViz(sec)
            : 0;
    drawViz(X.song.on ? 0 : vk);
    drawCrowd(
      fx &&
        innerHeight > 320 &&
        Gfx.v.crowd &&
        (p.party === 2 ||
          p.crowd === 2 ||
          (X.song.on && X.song.crowd > 0 && p.crowd !== 1) ||
          (!p.crowd && clear && ((chorus && !S.stairs && !X.song.on) || S.ending))),
    );
    // when lines come fast, the last one gets out of the way fast too
    if (X._oi !== T.idx) {
      X._oi = T.idx;
      let a = S.lines[T.idx],
        b = S.lines[T.idx + 1],
        gap = a && b ? b.t - a.t : 3;
      root.style.setProperty("--out", Math.min(0.46, Math.max(0.15, gap * 0.28)).toFixed(2) + "s");
    }
    // a song with a show of its own
    let own = fx && S.meta && !p.songs && p.quality !== 3 && S.lines.length > 0 ? showOf(S.meta) : "";
    if (own !== (X.song.on ? X.song.id || "grunk" : "")) {
      X.song.stop();
      if (own)
        ((X.song = own === "grunk" ? grunkShow : own.startsWith("mod:") ? modShow : videos),
          X.song.load && X.song.load(own),
          X.song.start());
    }
    X.song.on && X.song.tick(t);
    let busy = build > 0.02 || bits.length || waves.length || streaks.length;
    let on = !!(busy || overlay);
    if (cv._on !== on) ((cv._on = on), (cv.style.visibility = on ? "" : "hidden"));
    if (busy || overlay) {
      cx = size(cv, Gfx.dots(1));
      overlay = busy;
      drawDrop(cx, innerWidth, innerHeight);
    }
    runQuiz(p.party === 1 && clear);
    X.fest.tick(t, p.party === 2 && !p.players);
    X.room.tick(t, p.party === 2 && !!p.players);
  };
  X.reset = () => {
    ((rep = { w: "", at: 0, n: 0 }), (trail = []), (build = 0), (bits = []), (S.slow = 1), (S.hold = 0));
  };
  X.dispose = () => {
    (sayT.forEach(clearTimeout), (window.__typing = !1), X.fest.off(), X.room.off(), X.song.stop());
  };
  return X;
};
