// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Game: Cut the words. They fly up, hang in the air at the moment they are sung, and want to be cut in two
Arcade.put("cut", {
  n: "Cut the words",
  d: "Every word flies up and hangs in the air for a moment, right when it is sung. Slash it with the mouse, a finger, a stick or the arrow keys, and stay away from the bombs.",
  s: "Slash every word in the air when it is sung",
  goals: [
    ["Cut 60 words", (G) => G.cuts >= 60],
    ["Three at once", (G) => G.multiBest >= 3],
    ["25 cuts right on time", (G) => G.sharp >= 25],
    ["No bomb touched", (G) => G.final && G.whole && G.level > 0 && !G.bombs],
  ],
  swipe: !1,
  start(G) {
    Object.assign(G, {
      items: [],
      halves: [],
      drops: [],
      splats: [],
      blades: {},
      plan: [],
      made: 0,
      far: 0,
      multi_: [],
      bombs: 0,
      cuts: 0,
      multiBest: 0,
      sharp: 0,
      tip: "",
    });
    document.fonts && document.fonts.load('60px "Lilita One"', "Ag").catch(() => {});
    G.first = performance.now();
  },
  preview(G) {
    G.far = 1e9;
    G.u *= 1.9;
    this.launch(G, "word", 40.1, "love");
    this.launch(G, "word", 40.3, "night", { s: "night", key: 1 });
    let [a, b] = G.items;
    Object.assign(a, { xa: G.W * 0.3, ya: G.H * 0.45, vx: 0, rot: -0.12, vr: 0, t: 40 });
    Object.assign(b, { xa: G.W * 0.72, ya: G.H * 0.42, vx: 0, rot: 0.1, vr: 0, t: 40.02 });
    this.cut(G, a, -0.35, a.xa, a.ya);
    G.halves.forEach((h, i) => ((h.x += (i ? 3 : -3) * G.u), (h.y += (i ? 7 : -7) * G.u), (h.r += (i ? 1 : -1) * 0.12)));
    G.drops = G.drops.filter((d) => !d.tx);
    G.drops.forEach((d) => ((d.x += d.vx * 0.12), (d.y += d.vy * 0.12)));
  },
  up: [1.3, 1.12, 0.95], // seconds a word takes to its highest point
  gap: [0.62, 0.4, 0.25],
  // which words fly: not more of them than hands can follow, and the ones that matter first
  notes(G) {
    let gap = this.gap[G.level],
      big = (w) => w.s.length + (w.key ? 5 : 0) + (w.long ? 3 : 0),
      from = G.t + this.up[G.level] * G.pace + 0.15,
      out = [];
    G.words.forEach((w) => {
      if (w.t < from) return;
      let l = out[out.length - 1];
      if (!l || w.t - l.w.t >= gap) out.push({ w, t: w.t });
      else if (big(w) > big(l.w) + 2 && (out.length < 2 || w.t - out[out.length - 2].w.t >= gap)) out[out.length - 1] = { w, t: w.t };
    });
    G.plan = out;
    G.made = 0;
  },
  // something goes up so that it hangs in the air at second t
  launch(G, k, t, s, w) {
    let r = Arcade.rnd(G, t * 7.3 + (w ? w.s.length : 3)),
      up = this.up[G.level] * G.pace,
      last = G.items[G.items.length - 1],
      n = (G.count = (G.count || 0) + 1),
      // from side to side, never right on top of the one before
      x = 0.5 + (n % 2 ? 1 : -1) * (0.1 + r() * 0.25);
    if (last && Math.abs(last.xa / G.W - x) < 0.16 && Math.abs(last.t - t) < 0.7) x = clamp01(x + (x > 0.5 ? -0.3 : 0.3));
    let it = {
      k,
      s,
      w,
      t,
      up,
      n,
      xa: G.W * Math.min(0.86, Math.max(0.14, x)),
      ya: G.H * (0.24 + r() * 0.2),
      vx: (0.5 - x) * G.W * (0.1 + r() * 0.12),
      rot: (r() - 0.5) * 0.34,
      vr: (r() - 0.5) * 0.7,
      dir: ["left", "right", "up", "down"][Math.floor(r() * (G.level ? 4 : 2))],
      c: n % 3,
      // a word that is sung for a long time is hard: the first cut only cracks it
      hp: k === "word" && w && w.long && G.level ? 2 : 1,
      gift: k === "word" && w ? G.gift(t) : null,
    };
    it.g = (2 * (G.H * 1.14 - it.ya)) / (up * up);
    it.img = k === "word" ? Arcade.sprite(G, s, w && w.key ? "#ffc22e" : G.cols[it.c]) : null;
    G.items.push(it);
  },
  at(it, t) {
    let d = t - it.t;
    return { x: it.xa + it.vx * d, y: it.ya + (it.g / 2) * d * d, r: it.rot + it.vr * d };
  },
  cut(G, it, ang, px, py, how) {
    let p = this.at(it, G.t),
      off = Math.abs(G.t - it.t),
      late = off < 0.1 ? 3 : off < 0.24 ? 2 : 1;
    if (it.hp > 1 && !G.has("magnet")) {
      if (Arcade.now - (it.hitAt || 0) < 110) return;
      ((it.hp = 1), (it.hitAt = Arcade.now), (it.crack = ang));
      G.score += Math.round(40 * G.multi());
      G.rumble(0.3, 40);
      G.say("Once more", "#fff3e2");
      G.slash = { x: p.x, y: p.y, a: ang, l: it.img.width / it.img.q, at: performance.now() };
      return;
    }
    if (it.hitAt && Arcade.now - it.hitAt < 110) return;
    it.done = 1;
    if (it.k === "bomb") {
      G.lose(0.24);
      G.bombs++;
      G.combo = 0;
      G.say("Boom", "#ff7a5c");
      G.boom = { x: p.x, y: p.y, t: 0 };
      G.rumble(1, 320);
      return;
    }
    it.w && ((it.w.got = 1), (it.w.at = performance.now()));
    G.cuts++;
    late === 3 && G.sharp++;
    it.gift && G.give(it.gift);
    let rush = window.__lyr && window.__lyr.chorus ? 2 : 1,
      v = G.gain([0, 60, 100, 160][late] * (it.k === "note" ? 0.5 : 1) * (it.w && it.w.key ? 2 : 1) * rush, 0.022);
    G.rumble(0.35, 50);
    // more than one with the same stroke
    let now = performance.now();
    G.multi_ = G.multi_.filter((t) => now - t < 420).concat(now);
    G.multiBest = Math.max(G.multiBest, G.multi_.length);
    if (G.multi_.length > 2) {
      let plus = G.multi_.length * 100;
      G.score += plus;
      G.say(["", "", "", "Triple cut", "Four at once"][G.multi_.length] || G.multi_.length + " at once", "#ffe27a");
    }
    G.drops.push({
      tx: "+" + v,
      x: p.x,
      y: p.y - G.u * 7,
      vy: -G.u * 9,
      life: 0.9,
      col: late === 3 ? "#ffe27a" : "#fff3e2",
      big: late === 3,
    });
    let col = it.k === "note" ? "#ffe27a" : it.w && it.w.key ? "#ffc22e" : G.cols[it.c];
    // two halves, each with a bright edge where the blade went through
    let img = it.img || Arcade.noteArt(G),
      a = ang - p.r,
      cx = 0,
      cy = Math.max(-img.height * 0.12, Math.min(img.height * 0.12, (py - p.y) * 0.5));
    for (let s of [-1, 1]) {
      let c = document.createElement("canvas"),
        q = c.getContext("2d"),
        R = img.width + img.height;
      ((c.width = img.width), (c.height = img.height));
      q.translate(c.width / 2 + cx, c.height / 2 + cy * img.q);
      q.rotate(a);
      (q.beginPath(), q.rect(-R, s > 0 ? 0 : -R, R * 2, R), q.clip());
      q.save();
      (q.rotate(-a), q.drawImage(img, -c.width / 2 - cx, -c.height / 2 - cy * img.q));
      q.restore();
      ((q.globalCompositeOperation = "source-atop"),
        (q.fillStyle = "#fff"),
        q.fillRect(-R, s > 0 ? 0 : -img.q * G.u * 0.75, R * 2, img.q * G.u * 0.75));
      let nx = -Math.sin(ang) * s * -1,
        ny = Math.cos(ang) * s;
      G.halves.push({
        c,
        q: img.q,
        x: p.x,
        y: p.y,
        r: p.r,
        vx: it.vx * 0.5 + nx * -G.u * -20 * (0.8 + Math.random() * 0.5),
        vy: ny * G.u * 24 - G.u * 14,
        vr: s * (1 + Math.random() * 2.4),
        life: 1.5,
      });
    }
    for (let i = 0; i < (Gfx.v.game ? 13 : 6); i++) {
      let f = ang + (Math.random() < 0.5 ? 0 : Math.PI) + (Math.random() - 0.5) * 0.9,
        v2 = G.u * (18 + Math.random() * 70);
      G.drops.push({
        x: p.x + Math.cos(ang) * (Math.random() - 0.5) * img.width * 0.4,
        y: p.y,
        vx: Math.cos(f) * v2,
        vy: Math.sin(f) * v2 - G.u * 12,
        r: G.u * (0.35 + Math.random() * 0.95),
        life: 0.5 + Math.random() * 0.4,
        col,
      });
    }
    G.splats.push({
      x: p.x,
      y: p.y,
      r: G.u * (13 + Math.random() * 9),
      a: ang,
      s: Math.floor(Math.random() * 99),
      col,
      at: performance.now(),
    });
    G.splats.length > 9 && G.splats.shift();
    G.slash = { x: p.x, y: p.y, a: ang, l: img.width / img.q, at: performance.now() };
  },
  // does a stroke from a to b touch it?
  touch(G, it, ax, ay, bx, by) {
    let p = this.at(it, G.t),
      w = it.img ? it.img.width / it.img.q / 2 : G.u * 6,
      h = it.k === "bomb" ? G.u * 5.2 : it.img ? it.img.height / it.img.q / 2.6 : G.u * 6,
      c = Math.cos(-p.r),
      s = Math.sin(-p.r),
      f = (x, y) => [((x - p.x) * c - (y - p.y) * s) / (it.k === "bomb" ? G.u * 5.2 : w), ((x - p.x) * s + (y - p.y) * c) / h],
      A = f(ax, ay),
      B = f(bx, by),
      dx = B[0] - A[0],
      dy = B[1] - A[1],
      k = clamp01(-(A[0] * dx + A[1] * dy) / (dx * dx + dy * dy || 1));
    return Math.hypot(A[0] + dx * k, A[1] + dy * k) < 1;
  },
  stroke(G, id, ax, ay, bx, by, dt, touch) {
    let b = (G.blades[id] = G.blades[id] || []),
      now = performance.now(),
      len = Math.hypot(bx - ax, by - ay),
      fast = len / Math.max(4, dt) > (touch ? 0.12 : 0.55) * (G.H / 800);
    fast && b.push({ x: bx, y: by, t: now });
    if (!fast || len < G.u * 0.5) return;
    let a = Math.atan2(by - ay, bx - ax);
    G.items.forEach(
      (it) =>
        !it.done && G.t > it.t - it.up * 0.82 && this.touch(G, it, ax, ay, bx, by) && this.cut(G, it, a, (ax + bx) / 2, (ay + by) / 2),
    );
  },
  move(G, p, first) {
    if (first) return;
    this.stroke(G, p.id, p.px, p.py, p.x, p.y, p.dt, p.touch);
  },
  press(G, w) {
    if (!/left|right|up|down/.test(w)) return;
    let l = G.items
        .filter((i) => !i.done && i.k !== "bomb" && Math.abs(i.t - G.t) < 0.42)
        .sort((a, b) => Math.abs(a.t - G.t) - Math.abs(b.t - G.t)),
      it = l.find((i) => i.dir === w) || l[0];
    if (!it) return;
    let a = { left: Math.PI, right: 0, up: -Math.PI / 2, down: Math.PI / 2 }[w],
      p = this.at(it, G.t),
      R = G.u * 26;
    G.blades["k" + performance.now()] = [-1, -0.4, 0.2, 0.7, 1].map((k, i) => ({
      x: p.x + Math.cos(a) * R * k,
      y: p.y + Math.sin(a) * R * k + Math.sin((k + 1) * 1.57) * G.u * 2,
      t: performance.now() - 70 + i * 14,
    }));
    if (it.dir !== w) {
      G.combo > 5 && G.say("Other way", "#b9b2c8");
      G.combo = 0;
      return;
    }
    this.cut(G, it, a + (Math.random() - 0.5) * 0.24, p.x, p.y, "keys");
  },
  frame(G, g) {
    let { W, H: Hh, u, t, dt } = G,
      now = performance.now(),
      up = this.up[G.level] * G.pace,
      keys = G.dev === "keys" || (G.dev === "pad" && !G.stick.some((v) => v));
    // a little darker behind the words, so that they stand out on every picture
    let v = g.createRadialGradient(W / 2, Hh * 0.45, Hh * 0.1, W / 2, Hh * 0.5, W * 0.72);
    (v.addColorStop(0, "rgba(8,4,16,.42)"), v.addColorStop(1, "rgba(8,4,16,.86)"), (g.fillStyle = v), g.fillRect(0, 0, W, Hh));
    if (G.jump) G.items = G.items.filter((i) => i.done);
    // what flies next
    if (G.playing && !G.over) {
      while (G.made < G.plan.length && G.plan[G.made].t - up <= t) {
        let n = G.plan[G.made++];
        if (n.t - up < t - 0.4 || n.w.up) continue;
        n.w.up = 1;
        this.launch(G, "word", n.t, n.w.s, n.w);
        // now and then something that had better stay whole
        let nx = G.plan[G.made],
          r = Arcade.rnd(G, n.t * 3.1)();
        if (G.level && n.t > (G.bombAt || 0) && (!nx || nx.t - n.t > 0.36) && r < [0, 0.22, 0.34][G.level]) {
          G.bombAt = n.t + 4;
          this.launch(G, "bomb", n.t + 0.24);
        }
      }
      // nobody sings: the beat throws notes
      if (t + up > (G.far || 0)) {
        let a = Math.max(G.far || 0, t + up * 0.9),
          b = a + 0.5,
          busy = (x) => G.plan.some((n) => Math.abs(n.t - x) < 1.1) || G.words.some((w) => w.t < x + 0.7 && w.end > x - 0.7);
        G.key &&
          Arcade.beatsIn(a, b).forEach((q) => {
            if (busy(q.t) || (G.level < 2 && q.k % 2)) return;
            this.launch(G, "note", q.t);
            q.k % 8 === 0 && G.level && [0.09, 0.18].forEach((z) => this.launch(G, "note", q.t + z));
          });
        G.far = b;
      }
    }
    // paint on the wall
    G.splats.forEach((s) => {
      let k = (now - s.at) / 2600;
      if (k >= 1) return;
      g.globalAlpha = 0.42 * (1 - k) ** 1.4;
      g.fillStyle = s.col;
      Arcade.splat(g, s.x, s.y + k * u * 5, s.r * Math.min(1, 0.55 + k * 6), s.s, s.a);
    });
    G.splats = G.splats.filter((s) => now - s.at < 2600);
    g.globalAlpha = 1;
    // the ones in the air
    G.items.forEach((it) => {
      if (it.done) return;
      let p = this.at(it, t),
        d = it.t - t;
      if (G.has("magnet") && it.k !== "bomb" && d <= 0) return this.cut(G, it, -0.6 + (it.n % 3) * 0.5, p.x, p.y);
      if (d < -up * 0.98) {
        it.done = 1;
        if (it.k === "bomb") return;
        it.w && (it.w.got = -1);
        G.lose(it.k === "note" ? 0.02 : 0.075);
        return;
      }
      g.save();
      g.translate(p.x, p.y);
      if (it.k === "bomb") {
        Arcade.bomb(g, u * 5.4, t + it.n);
        return g.restore();
      }
      // the ring closes when the word is sung
      if (d > 0 && d < up * 0.8) {
        let k = d / (up * 0.8),
          w = (it.img ? it.img.width / it.img.q / 2 : u * 6) + u * 1.5,
          h = it.img ? it.img.height / it.img.q / 2.3 : u * 6;
        g.globalAlpha = (1 - k) * 0.8;
        ((g.strokeStyle = "#fff"), (g.lineWidth = u * 0.35));
        (g.beginPath(), g.roundRect(-w * (1 + k * 0.9), -h * (1 + k * 1.3), w * 2 * (1 + k * 0.9), h * 2 * (1 + k * 1.3), h), g.stroke());
        g.globalAlpha = 1;
      }
      g.rotate(p.r);
      let pop = 1 + 0.09 * Math.exp(-Math.abs(d) * 14),
        img = it.img || Arcade.noteArt(G);
      g.scale(pop / img.q, pop / img.q);
      g.drawImage(img, -img.width / 2, -img.height / 2);
      if (it.crack != null) {
        // the crack of the first cut
        g.rotate(it.crack - p.r);
        ((g.strokeStyle = "#fff"), (g.lineWidth = u * 0.5 * img.q), (g.lineJoin = "round"), g.beginPath());
        for (let i = 0; i < 9; i++) g[i ? "lineTo" : "moveTo"]((i / 8 - 0.5) * img.width * 0.9, (i % 2 ? 1 : -1) * u * 0.8 * img.q);
        g.stroke();
      }
      g.restore();
      if (it.gift) {
        let q = u * 9;
        g.drawImage(Arcade.giftArt(it.gift), p.x + (it.img ? it.img.width / it.img.q / 2 : 0) - q * 0.3, p.y - q * 0.9, q, q);
      }
      if (keys && it.k !== "bomb" && Math.abs(d) < up * 0.75) {
        // with keys: which way
        let r = u * 3,
          y = p.y - (it.img ? it.img.height / it.img.q / 2 : u * 6) - u * 3.4;
        g.save();
        g.translate(p.x, y);
        g.globalAlpha = Math.min(1, 2 - Math.abs(d) * 2);
        ((g.fillStyle = "#fff3e2"), g.beginPath(), g.arc(0, 0, r, 0, 6.2832), g.fill());
        g.rotate({ left: Math.PI, right: 0, up: -Math.PI / 2, down: Math.PI / 2 }[it.dir]);
        ((g.strokeStyle = "#17101f"), (g.lineWidth = u * 0.8), (g.lineCap = g.lineJoin = "round"));
        (g.beginPath(),
          g.moveTo(-r * 0.45, 0),
          g.lineTo(r * 0.45, 0),
          g.moveTo(r * 0.05, -r * 0.42),
          g.lineTo(r * 0.47, 0),
          g.lineTo(r * 0.05, r * 0.42),
          g.stroke());
        g.restore();
      }
    });
    G.items = G.items.filter((i) => !i.done || i.t > t - 0.2);
    // halves fall
    G.halves = G.halves.filter((h) => (h.life -= dt) > 0 && h.y < Hh * 1.3);
    G.halves.forEach((h) => {
      ((h.vy += u * 190 * dt), (h.x += h.vx * dt), (h.y += h.vy * dt), (h.r += h.vr * dt));
      g.save();
      (g.translate(h.x, h.y), g.rotate(h.r), g.scale(1 / h.q, 1 / h.q));
      g.globalAlpha = Math.min(1, h.life * 2.4);
      (g.drawImage(h.c, -h.c.width / 2, -h.c.height / 2), g.restore());
    });
    G.drops = G.drops.filter((d) => (d.life -= dt) > 0);
    G.drops.forEach((d) => {
      g.globalAlpha = Math.min(1, d.life * 3);
      if (d.tx) {
        d.y += d.vy * dt;
        g.font = `${u * (d.big ? 4.6 : 3.4)}px "Lilita One", system-ui, sans-serif`;
        ((g.textAlign = "center"), (g.lineWidth = u * 0.8), (g.strokeStyle = "rgba(10,5,18,.8)"), (g.lineJoin = "round"));
        (g.strokeText(d.tx, d.x, d.y), (g.fillStyle = d.col), g.fillText(d.tx, d.x, d.y));
        return;
      }
      ((d.vy += u * 150 * dt), (d.x += d.vx * dt), (d.y += d.vy * dt));
      ((g.fillStyle = d.col), g.beginPath(), g.arc(d.x, d.y, d.r * Math.min(1, d.life * 3), 0, 6.2832), g.fill());
    });
    g.globalAlpha = 1;
    // the sticks are blades, too
    if (G.dev === "pad")
      [0, 1].forEach((i) => {
        let sx = G.stick[i * 2],
          sy = G.stick[i * 2 + 1],
          was = (G.tips = G.tips || {})[i],
          x = W / 2 + sx * W * 0.46,
          y = Hh * 0.46 + sy * Hh * 0.42;
        if (!sx && !sy && !was) return;
        G.tips[i] = sx || sy ? { x, y } : null;
        was && this.stroke(G, "s" + i, was.x, was.y, x, y, dt * 1000, !0);
        ((g.globalAlpha = 0.8),
          (g.fillStyle = G.cols[i * 2]),
          g.beginPath(),
          g.arc(x, y, u * 1.4, 0, 6.2832),
          g.fill(),
          (g.globalAlpha = 1));
      });
    // blades
    for (let id in G.blades) {
      let b = (G.blades[id] = G.blades[id].filter((p) => now - p.t < 150));
      if (b.length < 2) {
        b.length || delete G.blades[id];
        continue;
      }
      for (let [w, col, al] of [
        [2.6, G.cols[0], 0.35],
        [1.1, "#fff", 0.95],
      ]) {
        ((g.globalAlpha = al), (g.fillStyle = col), g.beginPath());
        let L = [],
          R = [];
        b.forEach((p, i) => {
          let q = b[Math.min(b.length - 1, i + 1)],
            o = b[Math.max(0, i - 1)],
            a = Math.atan2(q.y - o.y, q.x - o.x) + 1.5708,
            r = u * w * (i / (b.length - 1)) * (1 - (now - p.t) / 190);
          (L.push([p.x + Math.cos(a) * r, p.y + Math.sin(a) * r]), R.unshift([p.x - Math.cos(a) * r, p.y - Math.sin(a) * r]));
        });
        L.concat(R).forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
        g.fill();
      }
      g.globalAlpha = 1;
    }
    // the light along a cut
    if (G.slash && now - G.slash.at < 160) {
      let k = (now - G.slash.at) / 160,
        l = (G.slash.l * 0.75 + u * 8) * (0.6 + k * 0.6);
      g.save();
      (g.translate(G.slash.x, G.slash.y), g.rotate(G.slash.a));
      ((g.globalAlpha = 1 - k), (g.fillStyle = "#fff"));
      (g.beginPath(),
        g.moveTo(-l, 0),
        g.quadraticCurveTo(0, -u * 1.3 * (1 - k), l, 0),
        g.quadraticCurveTo(0, u * 1.3 * (1 - k), -l, 0),
        g.fill());
      g.restore();
    }
    if (G.boom) {
      G.boom.t += dt;
      let k = G.boom.t / 0.6;
      k < 1 ? Arcade.blast(g, G.boom.x, G.boom.y, u * 24, k) : (G.boom = null);
    }
    Arcade.line(G, g, Hh * 0.925);
    G.tip =
      G.seen < 3 && now - G.first < 9000 && G.items.length
        ? keys
          ? "Arrow keys: cut the way the arrow points"
          : G.dev === "pad"
            ? "Flick a stick through the words"
            : G.dev === "touch"
              ? "Swipe through the words"
              : "Swing the mouse through the words"
        : "";
  },
  result: (G) => [
    ["Cut", G.cuts],
    ["Right on time", G.sharp],
  ],
});
