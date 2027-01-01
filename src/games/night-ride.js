// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Game: Night ride. A road at night, three lanes, and the words of the song stand on it exactly where they are sung
Arcade.put("ride", {
  n: "Night ride",
  d: "Three lanes, a fast bike, and every word waits on the road right where it is sung. Ride through the words, hop over barriers, duck under beams. Arrow keys, a controller, the mouse or swipes.",
  s: "Ride a fast bike through the words, over ramps and under beams",
  goals: [
    ["Ride through 80 words", (G) => G.got >= 80],
    ["10 barriers", (G) => G.dares >= 10],
    ["5 close calls", (G) => G.close >= 5],
    ["Jump from 3 ramps", (G) => G.ramps >= 3],
    ["Never hit anything", (G) => G.final && G.whole && G.level > 0 && !G.crashes],
  ],
  zoom: 1.75,
  start(G) {
    Object.assign(G, {
      things: [],
      far: 0,
      lane: 1,
      x: 0,
      vx: 0,
      h: 0,
      vh: 0,
      duck: 0,
      path: 1,
      lastWord: -9,
      lastDare: -9,
      bits: [],
      tail: [],
      hurt: 0,
      bend: 0,
      got: 0,
      coins: 0,
      dares: 0,
      close: 0,
      ramps: 0,
      crashes: 0,
      fly: 1, // how high a jump goes: more from a ramp
      flash: 0,
    });
    document.fonts && document.fonts.load('60px "Lilita One"', "Ag").catch(() => {});
    G.first = performance.now();
  },
  preview(G) {
    let w = (s, t, l, c, key) => ({ k: "word", s, t: 40 + t, l, c, w: { s, key } });
    Object.assign(G, { first_: 0, far: 1e9, count: 0, bend: 0.5, beat: 0.6, words: [], x: -0.62, vx: 2, lane: 0, playing: !1 });
    G.things = [w("feel", 0.34, 1, 1), { k: "wall", t: 40.62, l: 2 }, w("the", 0.8, 1, 2), w("night", 1.35, 0, 0, 1)];
    G.tail = Array.from({ length: 26 }, (_, i) => [-0.62 + Math.min(0.62, i * 0.05), 0]);
  },
  see: [2.5, 2.05, 1.65], // seconds of road in sight
  gap: [0.6, 0.38, 0.26],
  notes(G) {
    // the words have moved: what is not in sight yet is laid out again
    let e = G.t + this.see[G.level] * G.pace;
    G.things = G.things.filter((o) => o.t < e);
    G.far = Math.min(G.far || 0, e);
  },
  // lays out the road from second a to second b
  lay(G, a, b) {
    let gap = this.gap[G.level],
      need = [0.62, 0.4, 0.3][G.level],
      dare = [0.25, 0.5, 0.78][G.level],
      put = (o) => G.things.push(o),
      walk = (r, t) => {
        // the line through the road: at most one lane to the side at a time
        if (r() < [0.45, 0.62, 0.74][G.level]) G.path = G.path === 1 ? (r() < 0.5 ? 0 : 2) : r() < 0.75 ? 1 : G.path;
        return G.path;
      };
    let W = G.words.filter((w) => w.t >= a && w.t < b && !w.laid);
    W.forEach((w, i) => {
      w.laid = 1;
      let nx = W[i + 1];
      if (w.t - G.lastWord < gap) return;
      if (nx && nx.t - w.t < gap && nx.s.length > w.s.length + 3 && nx.t - G.lastWord >= gap) return;
      let r = Arcade.rnd(G, w.t);
      put({ k: "word", t: w.t, l: w.t - G.lastWord < 0.34 && r() < 0.5 ? G.path : walk(r), w, s: w.s, c: G.count++ % 3 });
      // an extra lies in another lane: whoever wants it has to be quick
      let k = G.gift(w.t);
      k && put({ k: "gift", kind: k, t: w.t + 0.24, l: G.path === 1 ? (r() < 0.5 ? 0 : 2) : 1 });
      G.lastWord = w.t;
    });
    let near = (t) => {
        let m = 9;
        for (let o of G.things) if (o.k === "word") m = Math.min(m, Math.abs(o.t - t));
        for (let w of G.words) if (w.t > t && w.t < t + 2) m = Math.min(m, w.t - t);
        return m;
      },
      beats = Arcade.beatsIn(a, b);
    beats.forEach((q, i) => {
      let r = Arcade.rnd(G, q.t * 1.7),
        n = near(q.t),
        T = beats[i + 1] ? beats[i + 1].t - q.t : 0.5;
      if (q.t < G.first_ + 2.2) return;
      if (n > 1.5) {
        // nobody sings: notes on the road, two to a beat, and something to hop over at the end of every second bar
        if (q.k % 4 === 0) walk(r);
        if (q.k % 16 === 11 && q.t - G.lastDare > 1.4 && n > 3) {
          // a ramp, and an arc of notes in the air behind it
          put({ k: "ramp", t: q.t, l: G.path });
          for (let j = 1; j < 6; j++) put({ k: "note", t: q.t + j * 0.17, l: G.path, h: Math.sin((j / 6) * 3.1416) * 1.5 });
          G.lastDare = q.t + 1.1;
          return;
        }
        if (q.t < G.lastDare) return;
        if (q.k % 8 === 7 && q.t - G.lastDare > 1.4) {
          put({ k: r() < 0.6 ? "low" : "high", t: q.t, l: G.path });
          G.lastDare = q.t;
          return;
        }
        (put({ k: "note", t: q.t, l: G.path }), T > 0.38 && q.k % 8 !== 6 && put({ k: "note", t: q.t + T / 2, l: G.path }));
        return;
      }
      // a stack of loudspeakers in a lane that nobody needs right now
      let busy = new Set(
          G.things
            .filter((o) => Math.abs(o.t - q.t) < 0.5)
            .map((o) => o.l)
            .concat(G.path),
        ),
        side = [0, 1, 2].filter((l) => !busy.has(l));
      if (side.length && q.t - (G.lastWall || -9) > [2.4, 1.3, 0.8][G.level] && r() < dare) {
        G.lastWall = q.t;
        put({ k: "wall", t: q.t, l: side[Math.floor(r() * side.length)] });
      }
      if (n < need || q.t - G.lastDare < [2.4, 1.5, 0.95][G.level] || r() > dare) return;
      let last = G.things.filter((o) => o.k === "word" && o.t <= q.t).pop();
      G.lastDare = q.t;
      put({ k: r() < 0.6 ? "low" : "high", t: q.t, l: last ? last.l : G.path });
    });
    // notes in between, along the line, so that the next lane can be seen coming
    G.things.sort((x, y) => x.t - y.t);
  },
  press(G, w) {
    if (w === "left" || w === "right") G.lane = Math.min(2, Math.max(0, G.lane + (w === "left" ? -1 : 1)));
    else if (w === "up" || w === "ok") G.h <= 0.02 && !G.vh && ((G.vh = 1), (G.air = 0), (G.duck = 0), (G.fly = 1));
    else if (w === "down") (G.h > 0.05 && (G.air = Math.max(G.air, 0.46)), (G.duck = 0.62));
  },
  move(G, p, first) {
    if (p.touch) return;
    if (first) return this.press(G, "up");
    G.lane = Math.min(2, Math.max(0, Math.floor((p.x / G.W) * 3)));
  },
  frame(G, g) {
    let { W, H: Hh, u, t, dt } = G,
      D = this.see[G.level] * G.pace,
      now = performance.now(),
      yh = Hh * 0.35,
      yr = Hh * 0.87,
      lw = Math.min(W * 0.18, Hh * 0.29),
      K = 4.8,
      rush = !!(window.__lyr && window.__lyr.chorus),
      [c0, c1, c2] = G.cols;
    if (G.first_ == null) ((G.first_ = t), (G.far = t + 0.4), (G.count = 0));
    if (G.jump) ((G.things = []), (G.far = t + 0.8), G.words.forEach((w) => (w.laid = 0)), (G.lastWord = G.lastDare = -9));
    if (G.key) for (let n = 0; G.far < t + D + 0.6 && n < 12; n++) (this.lay(G, G.far, G.far + 0.5), (G.far += 0.5));
    // ----- the rider
    let to = G.lane - 1,
      vx = (to - G.x) * Math.min(1, dt * 13);
    if (G.playing) {
      ((G.x += vx), (G.vx += (vx / Math.max(dt, 0.001) - G.vx) * Math.min(1, dt * 12)));
      if (G.vh) {
        G.air += dt;
        let k = G.air / (G.fly > 1 ? 1.05 : 0.62);
        G.h = k >= 1 ? 0 : Math.sin(k * 3.1416) * G.fly;
        k >= 1 && ((G.vh = 0), this.dust(G, 8));
      }
      G.duck = Math.max(0, G.duck - dt);
      G.hurt = Math.max(0, G.hurt - dt);
    }
    G.flash *= Math.pow(0.02, dt);
    G.bend += (Math.sin(t * 0.21) * 0.6 + Math.sin(t * 0.083 + 2) * 0.5 - G.bend) * Math.min(1, dt * 0.8);
    let P = (l, z, h = 0) => {
      let s = 1 / (1 + K * z);
      return [W / 2 + l * lw * s + G.bend * W * 0.3 * Math.max(0, 1 - s) ** 2 - G.x * lw * 0.3 * s, yh + (yr - yh) * s - h * lw * s, s];
    };
    // ----- the world: sky from the show, a dark ground, a city at its edge
    let f = g.createLinearGradient(0, 0, 0, yh);
    (f.addColorStop(0, "rgba(8,4,18,.55)"), f.addColorStop(1, "rgba(8,4,18,.12)"), (g.fillStyle = f), g.fillRect(0, 0, W, yh));
    this.city(G, g, yh);
    f = g.createLinearGradient(0, yh, 0, Hh);
    (f.addColorStop(0, "#150b26"),
      f.addColorStop(0.25, "#0e071b"),
      f.addColorStop(1, "#06030c"),
      (g.fillStyle = f),
      g.fillRect(0, yh, W, Hh - yh));
    let hl = g.createLinearGradient(0, yh - u * 7, 0, yh + u * 5);
    (hl.addColorStop(0, Arcade.alpha(c0, 0)),
      hl.addColorStop(0.55, Arcade.alpha(c0, 0.5 + G.beat * 0.25)),
      hl.addColorStop(1, Arcade.alpha(c0, 0)),
      (g.fillStyle = hl),
      g.fillRect(0, yh - u * 7, W, u * 12));
    // the road
    let edge = (l, n = 30) => Array.from({ length: n + 1 }, (_, i) => P(l, (1 - i / n) ** 3.4 * 7 - 0.066)),
      strip = (a, b, col, al = 1) => {
        let A = edge(a),
          B = edge(b).reverse();
        ((g.globalAlpha = al), (g.fillStyle = col), g.beginPath());
        A.concat(B).forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
        (g.fill(), (g.globalAlpha = 1));
      };
    f = g.createLinearGradient(0, yh, 0, Hh);
    (f.addColorStop(0, "#241640"), f.addColorStop(0.35, "#191030"), f.addColorStop(1, "#120b22"));
    strip(-1.62, 1.62, f);
    strip(G.lane - 1.5, G.lane - 0.5, c1, 0.1 + G.beat * 0.05);
    for (let s of [-1, 1]) (strip(s * 1.56, s * 1.66, s < 0 ? c0 : c1), strip(s * 1.42, s * 1.86, s < 0 ? c0 : c1, 0.12 + G.beat * 0.12));
    // light runs over the ground with every beat
    Arcade.beatsIn(t - 0.4, t + D).forEach((q) => {
      let z = (q.t - t) / D;
      if (z < -0.06 || z > 1) return;
      let [, y, s] = P(0, z);
      ((g.globalAlpha = Math.min(1, (1 - z) * 2) * (q.k % 4 ? 0.1 : 0.26)),
        (g.fillStyle = q.k % 4 ? c1 : c0),
        g.fillRect(0, y, W, Math.max(0.7, u * 0.34 * s)));
    });
    g.globalAlpha = 1;
    // the marks between the lanes and the lamps at the side stand on the beat
    let Q = Arcade.beatsIn(t - 0.4, t + D),
      T = Q.length > 1 ? Q[1].t - Q[0].t : 0.5;
    Q.forEach((q) => {
      let z = (q.t - t) / D,
        z2 = z + (T * 0.45) / D;
      if (z2 < -0.066) return;
      z = Math.max(z, -0.066);
      for (let l of [-0.5, 0.5]) {
        let a = P(l - 0.022, z),
          b = P(l + 0.022, z),
          c = P(l + 0.022, z2),
          d = P(l - 0.022, z2);
        ((g.globalAlpha = Math.min(1, (1 - z) * 3) * 0.75),
          (g.fillStyle = "#fff3e2"),
          g.beginPath(),
          g.moveTo(a[0], a[1]),
          g.lineTo(b[0], b[1]),
          g.lineTo(c[0], c[1]),
          g.lineTo(d[0], d[1]),
          g.fill());
      }
    });
    g.globalAlpha = 1;
    for (let i = Q.length - 1; i >= 0; i--) {
      let q = Q[i],
        z = (q.t - t) / D;
      if (z < -0.055 || z > 1) continue;
      for (let s of [-1, 1]) this.lamp(g, P(s * 2.05, z), lw, s, q.k % 4 === 0 ? c2 : s < 0 ? c0 : c1, Math.min(1, (1 - z) * 4), G.beat, u);
    }
    // ----- what stands on the road, the farthest first; the rider in between
    let mine = !1,
      ride = () => {
        mine || this.rider(G, g, P(G.x, 0), lw, now);
        mine = !0;
      };
    for (let i = G.things.length - 1; i >= 0; i--) {
      let o = G.things[i],
        z = (o.t - t) / D;
      if (z > 1) continue;
      if (z <= 0.004) ride();
      if (z < -0.062 || (o.gone && o.k !== "low" && o.k !== "high" && o.k !== "wall")) continue;
      let p = P(o.l - 1, z),
        al = Math.min(1, (1 - z) * 4) * (z < 0 ? Math.max(0, 1 + z * 16) : 1);
      g.globalAlpha = al;
      this[o.k](G, g, p, lw, o, t, u);
      g.globalAlpha = 1;
    }
    ride();
    // ----- who touches what
    G.things.forEach((o) => {
      if (o.gone || !G.playing) return;
      let d = t - o.t,
        here = Math.abs(G.x - (o.l - 1)) < 0.52;
      if (o.k === "gift") {
        if (d > -0.05 && here) {
          let p = P(o.l - 1, 0, 0.75);
          ((o.gone = 1), G.give(o.kind), this.pop(G, p[0], p[1], Arcade.GIFT[o.kind][1], 14));
        } else if (d > 0.13) o.gone = 1;
        return;
      }
      if (o.k === "ramp") {
        if (d > 0) {
          o.gone = 1;
          here &&
            ((G.vh = 1),
            (G.air = 0),
            (G.duck = 0),
            (G.fly = 1.75),
            G.ramps++,
            G.gain(80, 0.01),
            G.say("Fly", "#7fe0ff"),
            G.rumble(0.6, 140));
        }
        return;
      }
      if (G.has("magnet") && (o.k === "word" || o.k === "note")) here = !0;
      if (o.k === "word" || o.k === "note") {
        if (d > -0.05 && here) {
          o.gone = 1;
          let v = G.gain(o.k === "word" ? 100 * (o.w.key ? 2 : 1) * (rush ? 2 : 1) : 25 * (rush ? 2 : 1), o.k === "word" ? 0.02 : 0.004),
            p = P(o.l - 1, 0, 0.75);
          o.k === "word" ? ((o.w.got = 1), G.got++, G.rumble(0.25, 40)) : G.coins++;
          this.pop(G, p[0], p[1], o.k === "word" ? (o.w.key ? "#ffc22e" : G.cols[o.c]) : "#ffe27a", o.k === "word" ? 12 : 5);
          G.bits.push({ tx: "+" + v, x: p[0], y: p[1] - lw * 0.85, vy: -u * 13, life: 0.7, col: "#fff3e2" });
        } else if (d > 0.13) ((o.gone = 1), o.k === "word" && ((o.w.got = -1), G.lose(0.06)));
      } else if (d > 0) {
        o.gone = 1;
        if (!here) {
          // out of the lane at the last moment
          if (o.k === "wall" && Math.abs(G.vx) > 0.9 && Math.abs(G.x - (o.l - 1)) < 1.05)
            (G.close++, G.gain(70, 0.01), G.say("Close call", "#7ff0c0"));
          return;
        }
        let ok = o.k === "low" ? G.h > 0.3 : o.k === "high" ? G.duck > 0 && G.h < 0.4 : !1;
        if (ok) {
          (G.gain(60, 0.01), G.dares++, G.say(o.k === "low" ? "Over it" : "Under it", "#7ff0c0"));
          return;
        }
        let safe = G.power.shield;
        G.lose(0.2);
        if (safe) return;
        (G.crashes++, (G.combo = 0), (G.hurt = 0.9), (G.flash = 1), G.rumble(1, 260), G.say("Ouch", "#ff7a5c"));
        let p = P(G.x, 0, 0.5);
        this.pop(G, p[0], p[1], "#ff7a5c", 16);
      }
    });
    G.things = G.things.filter((o) => o.t > t - 0.6);
    // bits and points
    G.bits = G.bits.filter((b) => (b.life -= dt) > 0);
    G.bits.forEach((b) => {
      g.globalAlpha = Math.min(1, b.life * 3);
      if (b.tx) {
        b.y += b.vy * dt;
        ((g.font = `${u * 3.6}px "Lilita One", system-ui, sans-serif`),
          (g.textAlign = "center"),
          (g.lineWidth = u * 0.8),
          (g.lineJoin = "round"),
          (g.strokeStyle = "rgba(10,5,18,.8)"));
        return (g.strokeText(b.tx, b.x, b.y), (g.fillStyle = b.col), g.fillText(b.tx, b.x, b.y));
      }
      ((b.vy += (b.g == null ? u * 150 : b.g) * dt), (b.x += b.vx * dt), (b.y += b.vy * dt));
      ((g.fillStyle = b.col), g.beginPath(), g.arc(b.x, b.y, b.r * Math.min(1, b.life * 3), 0, 6.2832), g.fill());
    });
    g.globalAlpha = 1;
    // speed at the edges when the chorus runs
    if (rush && G.playing) {
      ((g.strokeStyle = "#fff"), (g.lineWidth = u * 0.22), (g.globalAlpha = 0.28 + G.beat * 0.2), g.beginPath());
      for (let i = 0; i < 18; i++) {
        let a = i * 2.399 + Math.floor(t * 9) * 1.7,
          r0 = W * (0.42 + ((i * 7) % 10) * 0.02),
          r1 = r0 + W * 0.13;
        (g.moveTo(W / 2 + Math.cos(a) * r0, Hh * 0.45 + Math.sin(a) * r0 * 0.7),
          g.lineTo(W / 2 + Math.cos(a) * r1, Hh * 0.45 + Math.sin(a) * r1 * 0.7));
      }
      (g.stroke(), (g.globalAlpha = 1));
    }
    if (G.flash > 0.03) ((g.globalAlpha = G.flash * 0.3), (g.fillStyle = "#ff3b2e"), g.fillRect(0, 0, W, Hh), (g.globalAlpha = 1));
    Arcade.line(G, g, G.W < 760 ? 108 : Hh * 0.075, 3.6);
    let nx = G.things.find(
      (o) => !o.gone && (o.k === "low" || o.k === "high") && Math.abs(o.l - 1 - G.x) < 0.5 && o.t - t < 1.3 && o.t > t,
    );
    G.tip =
      G.dares < 2 && nx
        ? nx.k === "low"
          ? "Up: hop over it"
          : "Down: duck under it"
        : G.seen < 2 && now - G.first < 8000
          ? G.dev === "touch"
            ? Touch.tilt.on()
              ? "Lean the phone: change lanes"
              : "Swipe left and right: change lanes"
            : "Left and right: change lanes"
          : "";
  },
  dust(G, n) {
    for (let i = 0; i < n; i++)
      G.bits.push({
        x: G.W / 2 + G.x * 0.7 * Math.min(G.W * 0.18, G.H * 0.29) + (Math.random() - 0.5) * G.u * 14,
        y: G.H * 0.87,
        vx: (Math.random() - 0.5) * G.u * 60,
        vy: -Math.random() * G.u * 22,
        r: G.u * (0.4 + Math.random() * 0.8),
        life: 0.35 + Math.random() * 0.2,
        col: "#d8c6ff",
      });
  },
  pop(G, x, y, col, n) {
    for (let i = 0; i < (Gfx.v.game ? n : n / 2); i++) {
      let a = Math.random() * 6.2832,
        v = G.u * (20 + Math.random() * 60);
      G.bits.push({
        x,
        y,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v - G.u * 24,
        r: G.u * (0.35 + Math.random() * 0.8),
        life: 0.35 + Math.random() * 0.4,
        col: i % 4 ? col : "#fff",
      });
    }
  },
  // ----- drawings. p: where it stands, [x, y, how big]
  city(G, g, yh) {
    let u = G.u,
      key = Math.round(u * 100) + "";
    if (G.town_ !== key || !Arcade.town) {
      G.town_ = key;
      Arcade.town = [0, 1].map((n) => {
        let c = document.createElement("canvas"),
          q = c.getContext("2d"),
          h = u * [20, 13][n],
          w = Math.ceil(u * 260),
          r = seeded(n * 31 + 7);
        ((c.width = w), (c.height = Math.ceil(h)));
        for (let x = 0; x < w;) {
          let bw = u * (5 + r() * 9),
            bh = h * (0.28 + r() * 0.7) * (r() < 0.12 ? 1 : 0.85),
            y = h - bh;
          q.fillStyle = ["#1b1033", "#0f081e"][n];
          q.fillRect(x, y, bw, bh);
          if (r() < 0.35) q.fillRect(x + bw * 0.42, y - u * (1 + r() * 3), u * 0.35, u * 4);
          for (let a = y + u; a < h - u; a += u * 1.5)
            for (let b = x + u * 0.8; b < x + bw - u * 0.9; b += u * 1.35)
              if (r() < 0.3)
                ((q.fillStyle = r() < 0.16 ? "#7fe0ff" : "#ffd58a"),
                  (q.globalAlpha = 0.25 + r() * 0.5),
                  q.fillRect(b, a, u * 0.5, u * 0.65),
                  (q.globalAlpha = 1));
          x += bw + (r() < 0.2 ? u * r() * 4 : 0);
        }
        return c;
      });
    }
    Arcade.town.forEach((c, n) => {
      let x = -((((G.bend * u * [60, 100][n] + G.t * u * [0.5, 1.1][n]) % c.width) + c.width) % c.width);
      for (; x < G.W; x += c.width) g.drawImage(c, x, yh - c.height + u * 0.4);
    });
  },
  lamp(g, [x, y, s], lw, side, col, al, beat, u) {
    let h = lw * 1.65 * s,
      w = lw * 0.52 * s;
    if (h < 3) return;
    g.globalAlpha = al;
    ((g.strokeStyle = "#0a0614"), (g.lineWidth = Math.max(1, lw * 0.055 * s)), (g.lineCap = "round"));
    (g.beginPath(), g.moveTo(x, y), g.lineTo(x, y - h), g.quadraticCurveTo(x, y - h - w * 0.3, x - side * w, y - h - w * 0.25), g.stroke());
    ((g.globalCompositeOperation = "lighter"), (g.globalAlpha = al * (0.4 + beat * 0.45)));
    let r = lw * 0.62 * s,
      lx = x - side * w,
      ly = y - h - w * 0.2,
      l = g.createRadialGradient(lx, ly, 0, lx, ly, r);
    (l.addColorStop(0, "#fff"),
      l.addColorStop(0.18, col),
      l.addColorStop(1, Arcade.alpha(col, 0)),
      (g.fillStyle = l),
      g.fillRect(lx - r, ly - r, r * 2, r * 2));
    ((g.globalAlpha = al * (0.1 + beat * 0.1)),
      (g.fillStyle = col),
      g.beginPath(),
      g.ellipse(lx, y, r * 1.35, r * 0.3, 0, 0, 6.2832),
      g.fill());
    ((g.globalCompositeOperation = "source-over"), (g.globalAlpha = 1));
  },
  word(G, g, [x, y, s], lw, o, t, u) {
    let col = o.w.key ? "#ffc22e" : G.cols[o.c],
      img = Arcade.sprite(G, o.s, col, Math.min(lw * 0.62, (lw * 1.75) / Math.max(2.2, o.s.length * 0.56))),
      w = (img.width / img.q) * s,
      h = (img.height / img.q) * s,
      hov = lw * s * (0.62 + 0.04 * Math.sin(t * 5 + o.t * 9));
    // light on the road, then the letters in the air above it
    ((g.save(),
    (g.globalAlpha *= 0.55),
    (g.fillStyle = col),
    g.beginPath(),
    g.ellipse(x, y, lw * 0.44 * s, lw * 0.1 * s, 0, 0, 6.2832),
    g.fill()),
      g.restore());
    ((g.save(),
    (g.globalAlpha *= 0.16),
    (g.fillStyle = col),
    g.beginPath(),
    g.moveTo(x - lw * 0.4 * s, y),
    g.lineTo(x + lw * 0.4 * s, y),
    g.lineTo(x + w * 0.42, y - hov),
    g.lineTo(x - w * 0.42, y - hov),
    g.fill()),
      g.restore());
    g.drawImage(img, x - w / 2, y - hov - h / 2, w, h);
  },
  note(G, g, [x, y, s], lw, o, t) {
    let img = Arcade.noteArt(G),
      w = lw * 0.5 * s;
    if (o.h) y -= o.h * lw * 0.92 * s;
    let k = 0.9 + 0.1 * Math.sin(t * 7 + o.t * 5);
    ((g.save(),
    (g.globalAlpha *= 0.3),
    (g.fillStyle = "#ffc22e"),
    g.beginPath(),
    g.ellipse(x, y, w * 0.4, w * 0.1, 0, 0, 6.2832),
    g.fill()),
      g.restore());
    g.drawImage(img, x - (w * k) / 2, y - lw * 0.55 * s - (w * k) / 2, w * k, w * k);
  },
  gift(G, g, [x, y, s], lw, o, t) {
    let w = lw * 0.95 * s,
      up = lw * s * (0.6 + 0.05 * Math.sin(t * 5));
    g.drawImage(Arcade.giftArt(o.kind), x - w / 2, y - up - w / 2, w, w);
  },
  ramp(G, g, [x, y, s], lw, o, t) {
    // a wedge with arrows that run upwards
    let w = lw * 0.9 * s,
      h = lw * 0.42 * s,
      f = g.createLinearGradient(0, y - h, 0, y);
    (f.addColorStop(0, "#7fe0ff"), f.addColorStop(1, "#27508c"), (g.fillStyle = f));
    (g.beginPath(),
      g.moveTo(x - w / 2, y),
      g.lineTo(x - w * 0.4, y - h),
      g.lineTo(x + w * 0.4, y - h),
      g.lineTo(x + w / 2, y),
      g.closePath(),
      g.fill());
    ((g.strokeStyle = "#fff"), (g.lineWidth = Math.max(1, h * 0.12)), (g.lineCap = g.lineJoin = "round"));
    for (let i = 0; i < 2; i++) {
      let k = (t * 2.2 + i * 0.5) % 1,
        yy = y - h * (0.1 + k * 0.6);
      ((g.globalAlpha *= 0.99),
        g.beginPath(),
        g.moveTo(x - w * 0.16, yy),
        g.lineTo(x, yy - h * 0.26),
        g.lineTo(x + w * 0.16, yy),
        g.stroke());
    }
  },
  low(G, g, [x, y, s], lw, o, t) {
    // a barrier with stripes and two lamps
    let w = lw * 0.84 * s,
      h = lw * 0.2 * s,
      top = y - lw * 0.46 * s;
    ((g.fillStyle = "#1d1730"), g.fillRect(x - w * 0.42, top, w * 0.07, y - top), g.fillRect(x + w * 0.35, top, w * 0.07, y - top));
    g.save();
    (g.beginPath(), g.roundRect(x - w / 2, top, w, h, h * 0.2), g.clip());
    ((g.fillStyle = "#fff3e2"), g.fillRect(x - w / 2, top, w, h), (g.fillStyle = "#ff5a2e"));
    for (let i = -1; i < 7; i++) {
      let a = x - w / 2 + (i * w) / 6;
      (g.beginPath(), g.moveTo(a, top + h), g.lineTo(a + h, top), g.lineTo(a + h + w / 12, top), g.lineTo(a + w / 12, top + h), g.fill());
    }
    g.restore();
    let on = Math.sin(t * 12) > 0;
    [-1, 1].forEach(
      (d) => (
        (g.fillStyle = d > 0 === on ? "#ffd34d" : "#7a4a12"),
        g.beginPath(),
        g.arc(x + d * w * 0.4, top - h * 0.3, h * 0.32, 0, 6.2832),
        g.fill()
      ),
    );
  },
  high(G, g, [x, y, s], lw, o, t) {
    // a beam at the height of the head, between two posts
    let w = lw * 0.94 * s,
      top = y - lw * 1.28 * s,
      h = lw * 0.5 * s;
    ((g.fillStyle = "#2a2143"), g.fillRect(x - w / 2, top, w * 0.07, y - top), g.fillRect(x + w / 2 - w * 0.07, top, w * 0.07, y - top));
    let f = g.createLinearGradient(0, top, 0, top + h);
    (f.addColorStop(0, "#3a2d5e"),
      f.addColorStop(1, "#1c1433"),
      (g.fillStyle = f),
      g.beginPath(),
      g.roundRect(x - w / 2, top, w, h, h * 0.12),
      g.fill());
    ((g.strokeStyle = "#7fe0ff"), (g.lineWidth = Math.max(1, h * 0.07)), g.stroke());
    // arrows that point down
    ((g.lineWidth = h * 0.15), (g.lineCap = g.lineJoin = "round"));
    for (let i = -1; i < 2; i++) {
      let k = ((t * 1.8 + i * 0.2) % 1) * 0.16;
      ((g.strokeStyle = i ? "#7fe0ff" : "#fff"),
        g.beginPath(),
        g.moveTo(x + i * w * 0.27 - h * 0.2, top + h * (0.34 + k)),
        g.lineTo(x + i * w * 0.27, top + h * (0.56 + k)),
        g.lineTo(x + i * w * 0.27 + h * 0.2, top + h * (0.34 + k)),
        g.stroke());
    }
  },
  wall(G, g, [x, y, s], lw, o, t) {
    // a stack of loudspeakers, moving with the beat
    let w = lw * 0.86 * s,
      h = lw * 0.78 * s;
    for (let i = 0; i < 2; i++) {
      let top = y - h * (i + 1),
        f = g.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
      (f.addColorStop(0, "#332a49"),
        f.addColorStop(0.5, "#1f1831"),
        f.addColorStop(1, "#130d20"),
        (g.fillStyle = f),
        g.beginPath(),
        g.roundRect(x - w / 2, top, w, h * 0.97, w * 0.05),
        g.fill());
      ((g.strokeStyle = "rgba(255,255,255,.16)"), (g.lineWidth = Math.max(0.5, w * 0.012)), g.stroke());
      for (let [dx, dy, r] of [
        [0, 0.6, 0.34],
        [-0.27, 0.17, 0.11],
        [0.27, 0.17, 0.11],
      ]) {
        let R = w * r * (1 + G.beat * 0.07);
        ((g.fillStyle = "#0a0612"), g.beginPath(), g.arc(x + dx * w, top + dy * h, R, 0, 6.2832), g.fill());
        ((g.strokeStyle = G.cols[i ? 1 : 0]), (g.lineWidth = w * 0.022), g.stroke());
        ((g.fillStyle = "#3d3357"), g.beginPath(), g.arc(x + dx * w, top + dy * h, R * 0.4, 0, 6.2832), g.fill());
      }
    }
  },
  rider(G, g, [x, y], lw, now) {
    let k = lw / 134,
      up = G.h * lw * 0.92,
      low = G.duck > 0 && G.h < 0.4 ? Math.min(1, G.duck * 6) : 0,
      lean = Math.max(-0.42, Math.min(0.42, G.vx * 0.1)),
      wob = G.hurt > 0 ? Math.sin(now / 28) * 0.12 * G.hurt : 0,
      [c0, c1, c2] = G.cols;
    if (G.hurt > 0 && Math.floor(now / 70) % 2) g.globalAlpha = 0.45;
    // two ribbons of light that remember the way
    G.tail.unshift([G.x, up]);
    G.tail.length = Math.min(G.tail.length, 26);
    g.globalCompositeOperation = "lighter";
    for (let s of [-1, 1]) {
      g.beginPath();
      let n = G.tail.length;
      for (let pass = 0; pass < 2; pass++)
        for (let j = 0; j < n; j++) {
          let i = pass ? n - 1 - j : j,
            z = i / 25,
            sc = 1 + z * 1.5,
            wx = x + ((G.tail[i][0] - G.x) * lw + s * 15 * k) * sc + (pass ? 1 : -1) * (4.6 - z * 1.5) * k,
            wy = y - 21 * k + z * (G.H - y + 40 * k) - G.tail[i][1] * (1 - z);
          j || pass ? g.lineTo(wx, wy) : g.moveTo(wx, wy);
        }
      let f = g.createLinearGradient(0, y - 20 * k, 0, G.H);
      (f.addColorStop(0, Arcade.alpha(s < 0 ? c0 : c1, 0.9)),
        f.addColorStop(1, Arcade.alpha(s < 0 ? c0 : c1, 0)),
        (g.fillStyle = f),
        g.fill());
    }
    g.globalCompositeOperation = "source-over";
    // shadow
    g.save();
    ((g.globalAlpha *= 0.55 - G.h * 0.3),
      (g.fillStyle = "#000"),
      g.beginPath(),
      g.ellipse(x, y + 3 * k, (40 - G.h * 12) * k, (9 - G.h * 3) * k, 0, 0, 6.2832),
      g.fill());
    g.restore();
    g.save();
    g.translate(x, y - up);
    g.rotate(lean + wob);
    g.scale(k, k);
    let lit = (r, col, a, cx = 0, cy = 0) => {
      let l = g.createRadialGradient(cx, cy, 0, cx, cy, r);
      (l.addColorStop(0, Arcade.alpha(col, a)),
        l.addColorStop(1, Arcade.alpha(col, 0)),
        (g.fillStyle = l),
        g.fillRect(cx - r, cy - r, r * 2, r * 2));
    };
    // the back wheel
    ((g.fillStyle = "#07040d"), g.beginPath(), g.roundRect(-10, -44, 20, 46, 9), g.fill());
    ((g.strokeStyle = "#30264a"), (g.lineWidth = 1.6));
    for (let i = 0; i < 5; i++) {
      let yy = -42 + ((G.t * 160 + i * 9) % 44);
      (g.beginPath(), g.moveTo(-8, yy), g.lineTo(0, yy + 3), g.lineTo(8, yy), g.stroke());
    }
    // the frame, pipes, and a tail light as wide as a smile
    let body = g.createLinearGradient(0, -74, 0, -24);
    (body.addColorStop(0, "#4b3d74"), body.addColorStop(0.5, "#241a3f"), body.addColorStop(1, "#120b22"));
    ((g.fillStyle = body),
      g.beginPath(),
      g.moveTo(-27, -62),
      g.quadraticCurveTo(0, -78, 27, -62),
      g.lineTo(19, -36),
      g.quadraticCurveTo(0, -28, -19, -36),
      g.closePath(),
      g.fill());
    [-1, 1].forEach(
      (s) => (
        (g.fillStyle = "#8d86a8"),
        g.beginPath(),
        g.roundRect(s * 21 - 4.5, -38, 9, 22, 4),
        g.fill(),
        (g.fillStyle = "#1a1230"),
        g.beginPath(),
        g.ellipse(s * 21, -17, 4, 3, 0, 0, 6.2832),
        g.fill()
      ),
    );
    lit(44, c0, 0.55 + G.beat * 0.25, 0, -50);
    ((g.fillStyle = "#fff"),
      g.beginPath(),
      g.roundRect(-20, -53, 40, 5.5, 3),
      g.fill(),
      (g.strokeStyle = c0),
      (g.lineWidth = 2.4),
      g.stroke());
    // the rider: legs, jacket, arms on the bars, a helmet with ears
    let d = low * 26,
      sway = Math.sin(G.t * 6.3) * 1.2;
    [-1, 1].forEach(
      (s) => (
        (g.fillStyle = "#16102a"),
        g.beginPath(),
        g.moveTo(s * 8, -70),
        g.quadraticCurveTo(s * 35, -72, s * 31, -44),
        g.lineTo(s * 21, -36),
        g.quadraticCurveTo(s * 20, -56, s * 5, -60),
        g.closePath(),
        g.fill()
      ),
    );
    [-1, 1].forEach(
      (s) => (
        (g.strokeStyle = "#241a3f"),
        (g.lineWidth = 11),
        (g.lineCap = "round"),
        g.beginPath(),
        g.moveTo(s * 18, -108 + d),
        g.quadraticCurveTo(s * 40, -98 + d, s * 38, -80),
        g.stroke(),
        (g.fillStyle = "#0a0612"),
        g.beginPath(),
        g.arc(s * 38, -80, 6.4, 0, 6.2832),
        g.fill()
      ),
    );
    let jacket = g.createLinearGradient(-24, 0, 24, 0);
    (jacket.addColorStop(0, "#3b2e63"), jacket.addColorStop(0.5, "#2a1f4a"), jacket.addColorStop(1, "#1c1435"));
    ((g.fillStyle = jacket),
      g.beginPath(),
      g.moveTo(-14, -64),
      g.quadraticCurveTo(-25, -92 + d * 0.6, -23, -112 + d),
      g.quadraticCurveTo(0, -126 + d, 23, -112 + d),
      g.quadraticCurveTo(25, -92 + d * 0.6, 14, -64),
      g.quadraticCurveTo(0, -58, -14, -64),
      g.fill());
    ((g.strokeStyle = Arcade.alpha(c1, 0.85)), (g.lineWidth = 1.8), g.stroke());
    // a star on the back
    ((g.fillStyle = c2), g.beginPath());
    for (let i = 0; i < 10; i++) {
      let a = (i * 3.1416) / 5 - 1.5708,
        r = i % 2 ? 4.4 : 10;
      i ? g.lineTo(Math.cos(a) * r, -90 + d * 0.7 + Math.sin(a) * r) : g.moveTo(Math.cos(a) * r, -90 + d * 0.7 + Math.sin(a) * r);
    }
    (g.closePath(), g.fill());
    // the scarf
    ((g.strokeStyle = c0),
      (g.lineWidth = 7),
      (g.lineCap = "round"),
      g.beginPath(),
      g.moveTo(6, -116 + d),
      g.quadraticCurveTo(26 - lean * 40, -118 + d + Math.sin(G.t * 11) * 5, 44 - lean * 70, -108 + d + Math.sin(G.t * 11 + 1) * 8),
      g.stroke());
    g.save();
    (g.translate(sway - lean * 10, -132 + d), g.rotate(-lean * 0.5));
    ((g.fillStyle = "#e9e2ff"),
      [-1, 1].forEach((s) => (g.beginPath(), g.moveTo(s * 4, -13), g.lineTo(s * 17, -27), g.lineTo(s * 18, -6), g.closePath(), g.fill())));
    let hel = g.createRadialGradient(-6, -8, 2, 0, 0, 21);
    (hel.addColorStop(0, "#ffffff"),
      hel.addColorStop(0.55, "#d9d0f5"),
      hel.addColorStop(1, "#8f83b8"),
      (g.fillStyle = hel),
      g.beginPath(),
      g.arc(0, 0, 19, 0, 6.2832),
      g.fill());
    ((g.fillStyle = "#1c1435"), g.beginPath(), g.roundRect(-14, 4, 28, 9, 4), g.fill());
    ((g.fillStyle = c0), g.beginPath(), g.roundRect(-3, -18, 6, 24, 3), g.fill());
    (g.restore(), g.restore());
    g.globalAlpha = 1;
  },
  result: (G) => [
    ["Words", G.got],
    ["Tricks", G.dares + G.close + G.ramps],
  ],
});
