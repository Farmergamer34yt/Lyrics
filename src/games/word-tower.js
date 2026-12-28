// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Game: Word tower. Every word is a floor that swings in on a crane and hangs right above the tower when it is sung. Let go in time
Arcade.put("tower", {
  n: "Word tower",
  s: "Drop every word in time and build into the sky",
  d: "Every word swings in on a crane. Let go right when it is sung, and it lands flat. What sticks out breaks off. One button is enough: space, a click, a tap or a button of the controller.",
  goals: [
    ["Build 30 floors", (G) => G.floors >= 30],
    ["Build 60 floors", (G) => G.floors >= 60],
    ["5 perfect floors in a row", (G) => G.neatest >= 5],
    ["10 perfect floors in a row", (G) => G.neatest >= 10],
    ["Reach the stars", (G) => G.floors >= 75],
  ],
  swipe: !1,
  start(G) {
    Object.assign(G, {
      floors: 0,
      stack: [],
      falls: [],
      dust: [],
      plan: [],
      at: 0,
      cur: null,
      w: 1, // how wide the top is, compared with the first floor
      x: 0, // where its middle is, in the same measure
      cam: 0,
      neat: 0,
      neatest: 0,
      far: 0,
      shake: 0,
      lean: 0,
      side: 1,
    });
    document.fonts && document.fonts.load('60px "Lilita One"', "Ag").catch(() => {});
    G.first = performance.now();
  },
  preview(G) {
    let r = seeded(7);
    ["light", "the", "whole", "night"].forEach((s, i) => {
      G.stack.push({ s, x: (r() - 0.5) * 0.12, w: 0.92 - i * 0.05, c: i, n: i });
      G.floors++;
    });
    Object.assign(G, { cam: 0.4, x: 0, w: 0.8, u: G.u * 1.5, still: 1, cur: { s: "long", t: 40.16, from: 39.6, side: -1, c: 1, w: 0.76 } });
  },
  gap: [1.05, 0.74, 0.52],
  lead: [1.5, 1.15, 0.9],
  notes(G) {
    let gap = this.gap[G.level],
      out = [],
      from = G.t + 0.5;
    G.words.forEach((w) => {
      if (w.t < from || w.up) return;
      let l = out[out.length - 1];
      if (!l || w.t - l.t >= gap) out.push({ t: w.t, w });
      else if (w.s.length > l.w.s.length + 3 && (out.length < 2 || w.t - out[out.length - 2].t >= gap)) out[out.length - 1] = { t: w.t, w };
    });
    G.plan = out;
    G.at = 0;
    G.far = Math.max(G.t + 1, 0);
    G.cur && G.cur.w0 && (G.cur = null);
  },
  // the next floor: a word, or a floor full of music where nobody sings
  next(G) {
    let gap = this.gap[G.level];
    while (G.at < G.plan.length && G.plan[G.at].t < G.t + 0.35) G.at++;
    let p = G.plan[G.at],
      quiet = !p || p.t - G.t > 3.4;
    if (quiet && G.key) {
      let q = Arcade.beatsIn(G.t + 0.7, G.t + 3).find((b) => b.k % 2 === 0 && b.t - (G.last || 0) >= gap && (!p || p.t - b.t > gap));
      return q ? { t: q.t, s: "\u266a", note: 1 } : null;
    }
    if (!p || p.t - G.t > this.lead[G.level] * G.pace + 0.5) return null;
    G.at++;
    return { t: p.t, s: p.w.s, word: p.w, key: p.w.key };
  },
  where(G, c) {
    // from one side to the other, over the middle of the tower exactly when the word is sung
    let k = (G.t - c.from) / Math.max(0.2, c.t - c.from);
    return G.x + c.side * (1 - k) * 1.35;
  },
  press(G) {
    let c = G.cur;
    if (!c || G.t < c.from + 0.08) return;
    this.drop(G, c, this.where(G, c));
  },
  move(G, p, first) {
    first && this.press(G);
  },
  drop(G, c, x) {
    let off = x - G.x,
      ms = Math.abs(G.t - c.t),
      fine = Math.abs(off) < [0.1, 0.075, 0.055][G.level] || ms < [0.085, 0.065, 0.05][G.level],
      wide = Math.min(c.w, G.w),
      over = (c.w + G.w) / 2 - Math.abs(off);
    G.cur = null;
    G.last = c.t;
    if (!fine && over < 0.06) return this.miss(G, c, x);
    if (fine) {
      G.neat++;
      G.neatest = Math.max(G.neatest, G.neat);
      off = 0;
      // three in a row: the tower gets wider again
      if (G.neat >= 3) G.w = Math.min(1, G.w + 0.05 + (G.neat >= 6 ? 0.04 : 0));
      wide = G.neat >= 3 ? G.w : wide;
      G.neat % 5 === 0 && G.say(G.neat + " perfect floors", "#ffe27a");
    } else {
      G.neat = 0;
      let l = Math.max(x - c.w / 2, G.x - G.w / 2),
        r = Math.min(x + c.w / 2, G.x + G.w / 2),
        rest = c.w - (r - l);
      // what sticks out breaks off and falls
      G.falls.push({
        s: "",
        x: off > 0 ? r + rest / 2 : l - rest / 2,
        y: G.floors,
        w: rest,
        c: c.c,
        vx: Math.sign(off) * (0.4 + Math.random() * 0.5),
        vy: 0,
        r: 0,
        vr: Math.sign(off) * 2.4,
      });
      ((wide = r - l), (G.x = (l + r) / 2), (G.w = wide));
    }
    G.stack.push({ s: c.s, x: G.x, w: wide, c: c.c, n: G.floors, note: c.note, key: c.key, at: Arcade.now, fine });
    G.stack.length > 26 && G.stack.shift();
    G.floors++;
    G.lean += off * 0.5;
    c.word && ((c.word.got = 1), (c.word.at = Arcade.now));
    let rush = window.__lyr && window.__lyr.chorus ? 1.5 : 1,
      v = G.gain((fine ? 170 : 60 + 70 * Math.min(1, wide)) * (c.note ? 0.6 : 1) * (c.key ? 1.5 : 1) * rush, 0.03);
    c.gift && G.give(c.gift);
    G.drops_ = { text: "+" + v, at: Arcade.now, x: G.x, fine };
    G.rumble(fine ? 0.6 : 0.3, fine ? 90 : 50);
    for (let i = 0; i < (fine ? 14 : 7); i++)
      G.dust.push({
        x: G.x + (Math.random() - 0.5) * wide,
        y: G.floors - 1,
        vx: (Math.random() - 0.5) * 2.2,
        vy: Math.random() * 1.6,
        life: 0.5 + Math.random() * 0.3,
        col: fine ? "#ffe27a" : "#d8c6ff",
      });
    // too narrow to go on: a new platform, and it costs some energy
    if (G.w < 0.14) {
      G.stack.push({ s: "", x: G.x, w: 1, c: 0, n: G.floors, deck: 1, at: Arcade.now });
      ((G.w = 1), (G.neat = 0), G.lose(0.14), G.say("New platform", "#ffb27a"));
      G.floors++;
    }
  },
  miss(G, c, x) {
    c.word && (c.word.got = -1);
    ((G.neat = 0), G.lose(c.note ? 0.05 : 0.11));
    G.falls.push({ s: c.s, x, y: G.floors + 0.6, w: c.w, c: c.c, vx: c.side * -0.5, vy: 0, r: 0, vr: c.side * -1.2, note: c.note });
  },
  // how a floor looks: a slab with windows that are lit, and the word on it
  slab(G, g, x, y, w, h, f, glow) {
    let col = f.deck ? "#fff3e2" : f.key ? "#ffc22e" : G.cols[f.c % 3],
      u = G.u;
    ((g.fillStyle = "rgba(8,4,16,.55)"), g.fillRect(x - w / 2 + u * 0.5, y + u * 0.6, w, h));
    let l = g.createLinearGradient(0, y, 0, y + h);
    (l.addColorStop(0, Arcade.alpha(col, 1)), l.addColorStop(0.16, Arcade.alpha(col, 0.92)), l.addColorStop(1, Arcade.mixed(col, 0.62)));
    ((g.fillStyle = l), g.beginPath(), g.roundRect(x - w / 2, y, w, h, u * 0.7), g.fill());
    ((g.fillStyle = "rgba(255,255,255,.5)"), g.fillRect(x - w / 2 + u * 0.5, y + u * 0.25, Math.max(0, w - u), u * 0.4));
    if (glow > 0)
      ((g.globalAlpha = glow),
        (g.fillStyle = "#fff"),
        g.beginPath(),
        g.roundRect(x - w / 2, y, w, h, u * 0.7),
        g.fill(),
        (g.globalAlpha = 1));
    if (f.s && !f.note) {
      let img = Arcade.sprite(G, f.s, "#fff3e2", h * 0.62),
        iw = img.width / img.q,
        ih = img.height / img.q,
        k = Math.min(1, (w - u) / iw);
      k > 0.25 && g.drawImage(img, x - (iw * k) / 2, y + h / 2 - (ih * k) / 2, iw * k, ih * k);
    } else {
      // a floor of music: windows that move like an equalizer
      let n = Math.floor(w / (u * 2.6));
      g.fillStyle = "rgba(20,10,28,.75)";
      for (let i = 0; i < n; i++) {
        let e = f.deck ? 0.3 : 0.35 + 0.5 * Math.abs(Math.sin(G.t * 5 + i * 1.3 + f.n));
        g.fillRect(x - w / 2 + (i + 0.5) * (w / n) - u * 0.7, y + h * 0.84 - h * 0.62 * e, u * 1.4, h * 0.62 * e);
      }
    }
  },
  frame(G, g) {
    let { W, H: Hh, u, t, dt } = G,
      now = Arcade.now || performance.now(),
      unit = Math.min(W * 0.42, u * 62), // one is as wide as the first floor
      fh = u * 8.4,
      playing = G.playing && !G.over;
    if (G.jump) ((G.cur = null), (G.at = 0), G.words.forEach((w) => (w.up = 0)), this.notes(G));
    // ----- the sky changes on the way up
    let up = G.cam,
      sky = [
        ["#2a1245", "#7a2d62"],
        ["#152a5e", "#5b4aa8"],
        ["#0a1238", "#233a86"],
        ["#04040f", "#141033"],
      ],
      z = Math.min(2.999, up / 26),
      a = sky[Math.floor(z)],
      b = sky[Math.floor(z) + 1],
      m = z % 1,
      bg = g.createLinearGradient(0, 0, 0, Hh),
      two = (p, q) => {
        let [r1, g1, b1] = Arcade.rgb(p),
          [r2, g2, b2] = Arcade.rgb(q);
        return `rgba(${Math.round(r1 + (r2 - r1) * m)},${Math.round(g1 + (g2 - g1) * m)},${Math.round(b1 + (b2 - b1) * m)},.93)`;
      };
    (bg.addColorStop(0, two(a[0], b[0])), bg.addColorStop(1, two(a[1], b[1])), (g.fillStyle = bg), g.fillRect(0, 0, W, Hh));
    // stars, a moon, clouds, and the city that stays behind
    let far = Math.min(1, up / 40);
    for (let i = 0; i < 70; i++) {
      let r = Arcade.fixed(i);
      ((g.globalAlpha = (0.12 + far * 0.8) * (0.5 + 0.5 * Math.sin(t * 1.4 + i))), (g.fillStyle = "#fff"));
      g.fillRect(r[0] * W, (((r[1] * 1.4 + up * 0.012) % 1.4) - 0.2) * Hh, u * (0.2 + r[2] * 0.3), u * (0.2 + r[2] * 0.3));
    }
    g.globalAlpha = 1;
    let moon = Hh * (-0.3 + Math.min(0.55, up * 0.011));
    ((g.fillStyle = "#fff0cf"), g.beginPath(), g.arc(W * 0.83, moon, u * 8, 0, 6.2832), g.fill());
    ((g.fillStyle = "rgba(190,160,120,.35)"),
      g.beginPath(),
      g.arc(W * 0.83 - u * 2.4, moon - u * 1.5, u * 1.7, 0, 6.2832),
      g.arc(W * 0.83 + u * 2.6, moon + u * 2.4, u * 1.1, 0, 6.2832),
      g.fill());
    let ground = Hh * 0.86 + up * fh;
    if (ground < Hh * 1.7) {
      for (let k = 0; k < 2; k++) {
        g.fillStyle = k ? "#120822" : "#241038";
        let base = Hh * 0.86 + up * fh * (k ? 0.75 : 0.45);
        for (let i = 0; i < 24; i++) {
          let r = Arcade.fixed(i + 80 + k * 40),
            bw = W * (0.03 + r[0] * 0.05),
            bh = u * (k ? 9 + r[1] * 18 : 16 + r[1] * 26);
          g.fillRect((i / 23) * W - bw / 2, base - bh, bw, bh + Hh);
        }
      }
      ((g.fillStyle = "#0b0516"), g.fillRect(0, ground, W, Hh));
    }
    g.fillStyle = "#fff";
    for (let i = 0; i < 9; i++) {
      let r = Arcade.fixed(i + 200),
        y = ground - Hh * (0.75 + i * 0.32) * (0.9 + r[1] * 0.2),
        x = ((r[0] * 1.3 + t * 0.006 * (1 + r[2])) % 1.3) * W - W * 0.15;
      if (y < -u * 12 || y > Hh + u * 12) continue;
      g.globalAlpha = 0.16 + r[2] * 0.14;
      (g.beginPath(),
        g.ellipse(x, y, u * 15, u * 3.4, 0, 0, 6.2832),
        g.ellipse(x + u * 5, y - u * 2.4, u * 7, u * 3.6, 0, 0, 6.2832),
        g.ellipse(x - u * 6, y - u * 1.2, u * 6, u * 2.8, 0, 0, 6.2832),
        g.fill());
    }
    g.globalAlpha = 1;
    // ----- a new floor swings in
    if (playing && !G.cur) {
      let n = this.next(G);
      if (n) {
        G.side = -G.side;
        n.word && (n.word.up = 1);
        G.cur = Object.assign(n, {
          from: Math.max(t, n.t - this.lead[G.level] * G.pace),
          side: G.side,
          c: G.floors + (n.key ? 0 : 1),
          w: G.w,
          gift: G.gift(n.t),
        });
      }
    }
    let c = G.cur;
    if (c && playing) {
      if (G.has("magnet") && t >= c.t) (this.drop(G, c, G.x), (c = G.cur));
      else if (t > c.t + Math.max(0.3, (c.t - c.from) * 0.55)) {
        let gone = c;
        G.cur = c = null;
        this.miss(G, gone, this.where(G, gone));
      }
    }
    // ----- the tower
    G.cam += (Math.max(0, G.floors - 4.2) - G.cam) * Math.min(1, dt * 4);
    G.still && (G.cam = 0.4);
    G.lean *= Math.pow(0.2, dt);
    // (the middle of the picture follows the top a little)
    G.mid = (G.mid || 0) + (G.x - (G.mid || 0)) * Math.min(1, dt * 3);
    let X = (x, n = 0) => W / 2 + (x - G.mid) * unit + Math.sin(t * 1.3) * G.lean * n * u,
      Y = (n) => Hh * 0.86 - (n - G.cam) * fh;
    for (let f of G.stack) {
      let y = Y(f.n + 1);
      if (y > Hh + fh) continue;
      let k = f.at ? (now - f.at) / 260 : 9,
        drop = k < 1 ? -u * 2.2 * (1 - k) ** 2 : 0;
      this.slab(G, g, X(f.x, f.n - G.cam), y + drop, f.w * unit, fh * 0.96, f, k < 1 ? (1 - k) * (f.fine ? 0.8 : 0.3) : 0);
    }
    // what broke off
    G.falls = G.falls.filter((f) => f.y > G.cam - 6);
    G.falls.forEach((f) => {
      ((f.vy -= 26 * dt), (f.y += f.vy * dt), (f.x += f.vx * dt), (f.r += f.vr * dt));
      g.save();
      (g.translate(X(f.x), Y(f.y) - fh / 2), g.rotate(f.r));
      this.slab(G, g, 0, -fh / 2, Math.max(0.02, f.w) * unit, fh * 0.96, f, 0);
      g.restore();
    });
    // the crane: a rope, a hook, and the floor that hangs on it
    if (c) {
      let x = X(this.where(G, c)),
        y = Y(G.floors + 1) - fh * 0.62,
        d = c.t - t,
        near = Math.max(0, 1 - Math.abs(d) * 3.4);
      // where it should go
      ((g.globalAlpha = 0.14 + near * 0.3),
        (g.fillStyle = "#fff"),
        g.fillRect(X(G.x) - (G.w * unit) / 2, Y(G.floors) - fh, G.w * unit, fh),
        (g.globalAlpha = 1));
      ((g.strokeStyle = "rgba(255,243,226,.75)"), (g.lineWidth = u * 0.35));
      (g.beginPath(),
        g.moveTo(x, -u),
        g.lineTo(x, y - u * 5),
        g.moveTo(x, y - u * 5),
        g.lineTo(x - c.w * unit * 0.36, y),
        g.moveTo(x, y - u * 5),
        g.lineTo(x + c.w * unit * 0.36, y),
        g.stroke());
      ((g.fillStyle = "#ffd23f"), g.beginPath(), g.arc(x, y - u * 5, u * 0.9, 0, 6.2832), g.fill());
      this.slab(G, g, x, y, c.w * unit, fh * 0.96, c, near * 0.35);
      if (c.gift) {
        let s = u * 9;
        g.drawImage(Arcade.giftArt(c.gift), x + (c.w * unit) / 2 - s * 0.3, y - s * 0.6, s, s);
      }
    }
    // a small flag on top
    let fx = X(G.x, G.floors - G.cam),
      fy = Y(G.floors);
    if (G.floors && !G.cur) {
      ((g.strokeStyle = "#fff3e2"), (g.lineWidth = u * 0.3), g.beginPath(), g.moveTo(fx, fy), g.lineTo(fx, fy - u * 6), g.stroke());
      ((g.fillStyle = G.cols[0]),
        g.beginPath(),
        g.moveTo(fx, fy - u * 6),
        g.quadraticCurveTo(fx + u * 2.4, fy - u * (6.6 + Math.sin(t * 6) * 0.4), fx + u * 4.6, fy - u * 4.8),
        g.lineTo(fx, fy - u * 3.4),
        g.fill());
    }
    G.dust = G.dust.filter((d) => (d.life -= dt) > 0);
    G.dust.forEach((d) => {
      ((d.x += d.vx * dt), (d.y += d.vy * dt), (d.vy -= 3 * dt));
      ((g.globalAlpha = Math.min(1, d.life * 3)),
        (g.fillStyle = d.col),
        g.beginPath(),
        g.arc(X(d.x), Y(d.y), u * 0.6, 0, 6.2832),
        g.fill());
    });
    g.globalAlpha = 1;
    if (G.drops_ && now - G.drops_.at < 800) {
      let k = (now - G.drops_.at) / 800;
      ((g.globalAlpha = 1 - k * k),
        (g.font = `${u * (G.drops_.fine ? 5 : 3.6)}px "Lilita One", system-ui, sans-serif`),
        (g.textAlign = "center"),
        (g.textBaseline = "middle"),
        (g.lineJoin = "round"),
        (g.lineWidth = u * 0.9),
        (g.strokeStyle = "rgba(10,5,18,.8)"));
      let y = Y(G.floors) - u * (16 + k * 5);
      (g.strokeText(G.drops_.text, X(G.drops_.x) + unit * 0.62, y + fh * 2),
        (g.fillStyle = G.drops_.fine ? "#ffe27a" : "#fff3e2"),
        g.fillText(G.drops_.text, X(G.drops_.x) + unit * 0.62, y + fh * 2));
      g.globalAlpha = 1;
    }
    // how high it is
    if (!G.still) {
      let steps = u * 6;
      ((g.font = `700 ${u * 2.2}px system-ui, sans-serif`),
        (g.textAlign = "left"),
        (g.textBaseline = "middle"),
        (g.fillStyle = "rgba(255,243,226,.55)"));
      for (let n = Math.max(0, Math.floor(G.cam / 5) * 5); n < G.cam + 14; n += 5)
        (g.fillRect(0, Y(n), steps * 0.4, u * 0.25), g.fillText(n, steps * 0.55, Y(n)));
      // (the words of the line lie on a dark band, or they would mix with the words on the floors)
      let band = g.createLinearGradient(0, Hh * 0.88, 0, Hh * 0.93);
      (band.addColorStop(0, "rgba(11,5,22,0)"), band.addColorStop(1, "rgba(11,5,22,.9)"));
      ((g.globalAlpha = 1), (g.fillStyle = band), g.fillRect(0, Hh * 0.88, W, Hh * 0.12));
      Arcade.line(G, g, Hh * 0.955);
    }
    G.tip =
      G.seen < 3 && now - G.first < 14000 && c
        ? G.dev === "pad"
          ? "Press a button when the word is over the tower"
          : G.dev === "touch"
            ? "Tap when the word is over the tower"
            : "Space or a click when the word is over the tower"
        : "";
  },
  result: (G) => [
    ["Floors", G.floors],
    ["Perfect in a row", G.neatest],
  ],
});
