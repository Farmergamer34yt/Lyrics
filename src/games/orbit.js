// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Game: Orbit. A record turns in the middle, the words fly in from all sides, and a shield on its edge catches them when they are sung
Arcade.put("orbit", {
  n: "Orbit",
  s: "Turn the shield and catch the words from every side",
  d: "The words fly towards a spinning record. Turn the shield to where the next one arrives, and keep it there for long notes. Dark stones have to get past you. Mouse, finger, stick, or the arrow keys.",
  goals: [
    ["Catch 60 words", (G) => G.caught >= 60],
    ["Hold 4 long notes to the end", (G) => G.held >= 4],
    ["10 words right on the beat", (G) => G.onbeat >= 10],
    ["Let 8 stones pass", (G) => G.passed >= 8],
  ],
  swipe: !1,
  start(G) {
    Object.assign(G, {
      things: [],
      bits: [],
      ang: -1.5708,
      go: -1.5708,
      way: -1.5708,
      plan: [],
      at: 0,
      far: 0,
      caught: 0,
      onbeat: 0,
      held: 0,
      passed: 0,
      wave: null,
      flash: 0,
      spin: 0,
    });
    document.fonts && document.fonts.load('60px "Lilita One"', "Ag").catch(() => {});
    G.first = performance.now();
  },
  preview(G) {
    let w = (s, a, t, c, key) => ({ k: "word", s, a, t: 40 + t, c, w: { s, key } });
    Object.assign(G, { u: G.u * 1.45, still: 1, ang: -0.35, go: -0.35, beat: 0.6, spin: 1 });
    G.things = [w("moon", -0.35, 0.16, 0), w("river", 2.75, 0.5, 1), w("gold", 0.62, 0.72, 2, 1), { k: "stone", a: -2.5, t: 40.42 }];
  },
  see: [2.3, 1.85, 1.5],
  gap: [0.62, 0.4, 0.27],
  half: [0.6, 0.47, 0.37],
  turn: [2.3, 3.1, 4], // how far it may be to the next word, per second
  notes(G) {
    let gap = this.gap[G.level],
      out = [];
    G.words.forEach((w) => {
      if (w.t < G.t + 0.7 || w.up) return;
      let l = out[out.length - 1];
      if (!l || w.t - l.t >= gap) out.push({ t: w.t, w });
      else if (w.s.length > l.w.s.length + 3 && (out.length < 2 || w.t - out[out.length - 2].t >= gap)) out[out.length - 1] = { t: w.t, w };
    });
    G.plan = out;
    G.at = 0;
  },
  // where the next one comes from: never further than the shield can get to in time
  step(G, t) {
    let r = Arcade.rnd(G, t * 1.31),
      room = Math.min(2.4, Math.max(0.25, t - (G.lastT || t - 1)) * this.turn[G.level]);
    G.lastT = t;
    G.way += (r() < 0.5 ? -1 : 1) * (0.25 + r() * 0.75) * room;
    return G.way;
  },
  near: (a, b) => Math.abs(((((a - b) % 6.2832) + 9.4248) % 6.2832) - 3.1416),
  size(G) {
    let half = this.half[G.level] * (G.has("magnet") ? 2.2 : 1) * (G.fast ? 1.08 : 1);
    G.wide = (G.wide || half) + (half - (G.wide || half)) * 0.15;
    return G.wide;
  },
  press(G, w) {
    if (w !== "ok" && w !== "alt" && w !== "up" && w !== "down") return;
    // a push exactly when a word arrives
    if (G.wave && G.t - G.wave.t < 0.18) return;
    G.wave = { t: G.t, used: 0 };
  },
  move(G, p, first) {
    G.go = Math.atan2(p.y - G.H * 0.5, p.x - G.W / 2);
    first && !p.touch && this.press(G, "ok");
  },
  pop(G, x, y, col, n) {
    for (let i = 0; i < (Gfx.v.game ? n : n / 2); i++) {
      let a = Math.random() * 6.2832,
        v = G.u * (12 + Math.random() * 46);
      G.bits.push({
        x,
        y,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v,
        r: G.u * (0.3 + Math.random() * 0.7),
        life: 0.35 + Math.random() * 0.35,
        col: i % 4 ? col : "#fff",
      });
    }
  },
  frame(G, g) {
    let { W, H: Hh, u, t, dt } = G,
      now = Arcade.now || performance.now(),
      cx = W / 2,
      cy = Hh * 0.5,
      R = u * 17,
      D = this.see[G.level] * G.pace,
      [c0, c1, c2] = G.cols,
      half = this.size(G),
      playing = G.playing && !G.over,
      reach = Math.hypot(W, Hh) * 0.56,
      at = (o) => {
        // fast from far away, and calmer close to the ring, so that it can be read
        let k = (o.t - t) / D,
          d = k > 0 ? R + (reach - R) * (0.55 * k + 0.45 * k * k) : R + k * D * u * 60;
        return [cx + Math.cos(o.a) * d, cy + Math.sin(o.a) * d, d, k];
      };
    if (G.jump) ((G.things = []), (G.far = 0), G.words.forEach((w) => (w.up = 0)), this.notes(G));
    // ----- turning the shield
    if (playing) {
      let L = Arcade.hold.left || (G.dev === "pad" && Arcade.padHold && Arcade.padHold.left),
        Rr = Arcade.hold.right || (G.dev === "pad" && Arcade.padHold && Arcade.padHold.right);
      if (G.dev === "keys" || L || Rr) {
        let v = (Rr ? 1 : 0) - (L ? 1 : 0);
        G.vel = (G.vel || 0) + (v * [5.4, 6.4, 7.4][G.level] - (G.vel || 0)) * Math.min(1, dt * 18);
        G.go += G.vel * dt;
      } else if (G.dev === "pad") {
        let [x, y, x2, y2] = G.stick;
        Math.hypot(x, y) > 0.35 ? (G.go = Math.atan2(y, x)) : Math.hypot(x2, y2) > 0.35 && (G.go = Math.atan2(y2, x2));
      }
      let d = ((((G.go - G.ang) % 6.2832) + 9.4248) % 6.2832) - 3.1416;
      G.ang += d * Math.min(1, dt * 26);
      G.spin += dt * (1.6 + G.beat * 1.4);
    }
    // ----- what comes next
    if (playing) {
      while (G.at < G.plan.length && G.plan[G.at].t < t + D) {
        let p = G.plan[G.at++];
        if (p.t < t + 0.3 || p.w.up) continue;
        p.w.up = 1;
        let k = G.gift(p.t),
          a = this.step(G, p.t);
        G.things.push({
          k: "word",
          t: p.t,
          a,
          s: p.w.s,
          w: p.w,
          c: (G.count = (G.count || 0) + 1) % 3,
          gift: k,
          end: p.w.long && G.level ? Math.min(p.w.end, p.t + 2.4) : 0,
        });
        // on the other side a stone that wants to get past
        let r = Arcade.rnd(G, p.t * 2.7),
          nx = G.plan[G.at];
        if (G.level && r() < [0, 0.16, 0.26][G.level] && p.t > (G.stoneAt || 0) && (!nx || nx.t - p.t > 0.5)) {
          G.stoneAt = p.t + 2.4;
          G.things.push({ k: "stone", t: p.t + 0.22, a: a + 3.1416 + (r() - 0.5) });
        }
      }
      if (t + D > G.far) {
        let from = Math.max(G.far, t + D * 0.7),
          to = from + 0.5;
        G.key &&
          Arcade.beatsIn(from, to).forEach((q) => {
            if (G.words.some((w) => w.t < q.t + 0.9 && w.end > q.t - 0.9) || (G.level < 1 && q.k % 2)) return;
            // nobody sings: notes in a long curve
            G.way += 0.42 * (Math.floor(q.k / 8) % 2 ? -1 : 1) * [1.4, 1, 1][G.level];
            G.lastT = q.t;
            G.things.push({ k: "note", t: q.t, a: G.way });
          });
        G.far = to;
      }
    }
    // ----- the picture: dark around, light in the middle
    let v = g.createRadialGradient(cx, cy, R * 0.6, cx, cy, reach);
    (v.addColorStop(0, "rgba(10,5,20,.55)"),
      v.addColorStop(0.4, "rgba(10,5,20,.8)"),
      v.addColorStop(1, "rgba(6,3,12,.93)"),
      (g.fillStyle = v),
      g.fillRect(0, 0, W, Hh));
    g.lineWidth = u * 0.22;
    for (let i = 0; i < 6; i++) {
      let k = (((i / 6 - G.spin * 0.05) % 1) + 1) % 1,
        r = R + (reach - R) * k * k;
      ((g.globalAlpha = 0.2 * (1 - k)), (g.strokeStyle = i % 2 ? c0 : c1), g.beginPath(), g.arc(cx, cy, r, 0, 6.2832), g.stroke());
    }
    g.globalAlpha = 1;
    // lines that say where the next ones will arrive
    let soon = G.things.filter((o) => !o.gone && o.t > t - 0.05 && o.k !== "stone").sort((a, b) => a.t - b.t);
    soon.slice(0, 3).forEach((o, i) => {
      let k = (o.t - t) / D;
      ((g.globalAlpha = (1 - k) * [0.75, 0.34, 0.16][i]),
        (g.strokeStyle = o.k === "note" ? "#ffe27a" : o.w.key ? "#ffc22e" : G.cols[o.c]),
        (g.lineWidth = u * (i ? 0.5 : 1)));
      (g.beginPath(), g.arc(cx, cy, R + u * (2 + k * 7), o.a - 0.16, o.a + 0.16), g.stroke());
    });
    g.globalAlpha = 1;
    // ----- the record
    let pulse = 1 + G.beat * 0.025;
    g.save();
    (g.translate(cx, cy), g.scale(pulse, pulse), g.rotate(G.spin));
    ((g.fillStyle = "#0b0611"), g.beginPath(), g.arc(0, 0, R * 0.84, 0, 6.2832), g.fill());
    ((g.lineWidth = u * 0.16), (g.strokeStyle = "rgba(255,255,255,.09)"));
    for (let r = 0.4; r < 0.82; r += 0.07) (g.beginPath(), g.arc(0, 0, R * r, 0, 6.2832), g.stroke());
    let sh = g.createConicGradient ? g.createConicGradient(0.6, 0, 0) : null;
    if (sh) {
      [0, 0.12, 0.25, 0.5, 0.62, 0.75, 1].forEach((k, i) => sh.addColorStop(k, `rgba(255,255,255,${i % 3 === 1 ? 0.16 : 0})`));
      ((g.fillStyle = sh), g.beginPath(), g.arc(0, 0, R * 0.84, 0, 6.2832), g.fill());
    }
    ((g.fillStyle = c0), g.beginPath(), g.arc(0, 0, R * 0.32, 0, 6.2832), g.fill());
    ((g.fillStyle = c1), g.beginPath(), g.arc(0, 0, R * 0.32, 0, 3.1416), g.fill());
    ((g.fillStyle = "#fff3e2"), g.beginPath(), g.arc(0, 0, R * 0.045, 0, 6.2832), g.fill());
    g.restore();
    if (G.flash > 0)
      ((G.flash -= dt * 2.4),
        (g.globalAlpha = Math.max(0, G.flash) * 0.6),
        (g.fillStyle = "#ff3b4e"),
        g.beginPath(),
        g.arc(cx, cy, R * 0.84, 0, 6.2832),
        g.fill(),
        (g.globalAlpha = 1));
    // the push
    if (G.wave) {
      let k = (t - G.wave.t) / 0.4;
      k >= 0 && k < 1
        ? ((g.globalAlpha = (1 - k) * 0.7),
          (g.strokeStyle = "#fff"),
          (g.lineWidth = u * 0.7 * (1 - k)),
          g.beginPath(),
          g.arc(cx, cy, R + u * k * 10, G.ang - half * 1.2, G.ang + half * 1.2),
          g.stroke(),
          (g.globalAlpha = 1))
        : k >= 1 && (G.wave = null);
    }
    // ----- the shield
    let col = G.has("magnet") ? "#ff7ad1" : G.hot > t ? "#ffd34d" : "#fff3e2";
    ((g.lineCap = "round"),
      (g.strokeStyle = Arcade.alpha(G.has("magnet") ? "#ff7ad1" : c0, 0.35)),
      (g.lineWidth = u * 4.6),
      g.beginPath(),
      g.arc(cx, cy, R, G.ang - half, G.ang + half),
      g.stroke());
    ((g.strokeStyle = col), (g.lineWidth = u * 1.9), g.beginPath(), g.arc(cx, cy, R, G.ang - half, G.ang + half), g.stroke());
    ((g.strokeStyle = "rgba(255,243,226,.14)"), (g.lineWidth = u * 0.3), g.beginPath(), g.arc(cx, cy, R, 0, 6.2832), g.stroke());
    if (G.power.shield)
      ((g.strokeStyle = "#6fe3ff"),
        (g.globalAlpha = 0.6 + 0.3 * Math.sin(t * 6)),
        (g.lineWidth = u * 0.6),
        g.beginPath(),
        g.arc(cx, cy, R * 0.92, 0, 6.2832),
        g.stroke(),
        (g.globalAlpha = 1));
    // ----- the things that fly
    for (let i = G.things.length - 1; i >= 0; i--) {
      let o = G.things[i],
        [x, y, d, k] = at(o);
      if (o.gone && !o.hold) continue;
      if (o.hold) {
        // a long note: the shield stays, and it pays all the time
        let on = this.near(G.ang, o.a) < half + 0.12;
        if (t >= o.end || !on) {
          o.hold = 0;
          if (t >= o.end - 0.12) (G.held++, G.gain(80, 0.02), G.say("Held", "#7df0b0"));
          continue;
        }
        G.score += 260 * dt * G.multi();
        let l = ((o.end - t) / D) * (reach - R) * 0.7,
          f = g.createLinearGradient(
            cx + Math.cos(o.a) * R,
            cy + Math.sin(o.a) * R,
            cx + Math.cos(o.a) * (R + l),
            cy + Math.sin(o.a) * (R + l),
          );
        (f.addColorStop(0, "#fff"), f.addColorStop(1, Arcade.alpha(G.cols[o.c], 0)));
        ((g.strokeStyle = f),
          (g.lineWidth = u * (3.4 + Math.sin(t * 40) * 0.5)),
          g.beginPath(),
          g.moveTo(cx + Math.cos(o.a) * R, cy + Math.sin(o.a) * R),
          g.lineTo(cx + Math.cos(o.a) * (R + l), cy + Math.sin(o.a) * (R + l)),
          g.stroke());
        Math.random() < 0.5 && this.pop(G, cx + Math.cos(o.a) * R, cy + Math.sin(o.a) * R, G.cols[o.c], 2);
        continue;
      }
      if (k > 1.02) continue;
      let al = Math.min(1, (1.02 - k) * 5);
      g.globalAlpha = al;
      if (o.k === "word") {
        let c = o.w.key ? "#ffc22e" : G.cols[o.c],
          img = Arcade.sprite(G, o.s, c, Math.min(u * 7, (u * 34) / Math.max(3, o.s.length))),
          s = 0.72 + 0.28 * (1 - Math.max(0, k)),
          w = (img.width / img.q) * s,
          h = (img.height / img.q) * s,
          // (stands outside of the ring, whichever side it comes from)
          out = Math.abs(Math.cos(o.a)) * w * 0.42 + Math.abs(Math.sin(o.a)) * h * 0.4;
        if (o.end) {
          let l = ((o.end - o.t) / D) * (reach - R) * 0.7;
          ((g.strokeStyle = Arcade.alpha(c, 0.55)),
            (g.lineWidth = u * 2.6),
            g.beginPath(),
            g.moveTo(x, y),
            g.lineTo(x + Math.cos(o.a) * l, y + Math.sin(o.a) * l),
            g.stroke());
        }
        ((g.fillStyle = c), g.beginPath(), g.arc(x, y, u * 0.8, 0, 6.2832), g.fill());
        g.drawImage(img, x + Math.cos(o.a) * out - w / 2, y + Math.sin(o.a) * out - h / 2, w, h);
        if (o.gift) {
          let q = u * 8;
          g.drawImage(
            Arcade.giftArt(o.gift),
            x + Math.cos(o.a) * (out * 2 + q * 0.4) - q / 2,
            y + Math.sin(o.a) * (out * 2 + q * 0.4) - q / 2,
            q,
            q,
          );
        }
      } else if (o.k === "note") {
        let q = u * 6.4;
        g.drawImage(Arcade.noteArt(G), x + Math.cos(o.a) * q * 0.4 - q / 2, y + Math.sin(o.a) * q * 0.4 - q / 2, q, q);
      } else {
        g.save();
        (g.translate(x, y), g.rotate(t * 2 + o.t));
        ((g.fillStyle = "#1b1226"), (g.strokeStyle = "#ff5a3c"), (g.lineWidth = u * 0.45), g.beginPath());
        for (let j = 0; j < 9; j++) {
          let r = u * (3.3 + Arcade.fixed(j + 300)[0] * 1.5);
          g[j ? "lineTo" : "moveTo"](Math.cos((j / 9) * 6.2832) * r, Math.sin((j / 9) * 6.2832) * r);
        }
        (g.closePath(), g.fill(), g.stroke(), g.restore());
      }
      g.globalAlpha = 1;
      // ----- it arrives
      if (!playing || t < o.t) continue;
      let on = this.near(G.ang, o.a) < half + 0.1,
        px = cx + Math.cos(o.a) * R,
        py = cy + Math.sin(o.a) * R;
      if (o.k === "stone") {
        if (on && t - o.t < 0.12)
          ((o.gone = 1),
            G.lose(0.2),
            (G.flash = 1),
            G.rumble(1, 260),
            G.say("Not the stones", "#ff7a5c"),
            this.pop(G, px, py, "#ff7a5c", 16));
        else if (t - o.t > 0.12) ((o.gone = 1), G.passed++, G.gain(30, 0.004), this.pop(G, px, py, "#8d86a8", 6));
        continue;
      }
      if (on || G.has("magnet")) {
        o.gone = 1;
        let rush = window.__lyr && window.__lyr.chorus ? 1.5 : 1,
          beat = G.wave && !G.wave.used && Math.abs(G.wave.t - o.t) < [0.13, 0.1, 0.08][G.level],
          mid = this.near(G.ang, o.a) < half * 0.4;
        beat && ((G.wave.used = 1), G.onbeat++);
        let pts = G.gain(
          (o.k === "word" ? 100 : 35) * (o.k === "word" && o.w.key ? 1.5 : 1) * (beat ? 1.6 : mid ? 1.2 : 1) * rush,
          o.k === "word" ? 0.022 : 0.006,
        );
        if (o.k === "word") {
          ((o.w.got = 1), G.caught++, G.rumble(beat ? 0.6 : 0.25, 45));
          G.bits.push({
            tx: "+" + pts,
            x: px + Math.cos(o.a) * u * 8,
            y: py + Math.sin(o.a) * u * 8,
            vy: -u * 8,
            life: 0.7,
            col: beat ? "#ffe27a" : "#fff3e2",
          });
          o.gift && G.give(o.gift);
          if (o.end && o.end - t > 0.25) o.hold = 1;
        }
        this.pop(G, px, py, o.k === "word" ? (o.w.key ? "#ffc22e" : G.cols[o.c]) : "#ffe27a", o.k === "word" ? 11 : 5);
      } else if (t - o.t > 0.09) {
        o.gone = 1;
        o.k === "word" && ((o.w.got = -1), (G.flash = 0.7));
        G.lose(o.k === "word" ? 0.08 : 0.02);
      }
    }
    G.things = G.things.filter((o) => !o.gone || o.hold);
    // the push helps late, too
    G.bits = G.bits.filter((b) => (b.life -= dt) > 0);
    G.bits.forEach((b) => {
      g.globalAlpha = Math.min(1, b.life * 3);
      if (b.tx) {
        b.y += b.vy * dt;
        ((g.font = `${u * 3.4}px "Lilita One", system-ui, sans-serif`),
          (g.textAlign = "center"),
          (g.textBaseline = "middle"),
          (g.lineWidth = u * 0.8),
          (g.lineJoin = "round"),
          (g.strokeStyle = "rgba(10,5,18,.8)"));
        return (g.strokeText(b.tx, b.x, b.y), (g.fillStyle = b.col), g.fillText(b.tx, b.x, b.y));
      }
      ((b.x += b.vx * dt), (b.y += b.vy * dt), (b.vx *= 0.96), (b.vy *= 0.96));
      ((g.fillStyle = b.col), g.beginPath(), g.arc(b.x, b.y, b.r * Math.min(1, b.life * 3), 0, 6.2832), g.fill());
    });
    g.globalAlpha = 1;
    G.still || Arcade.line(G, g, Hh * 0.945);
    G.tip =
      G.seen < 3 && now - G.first < 12000 && G.things.length
        ? G.dev === "keys"
          ? "Hold left or right to turn the shield"
          : G.dev === "pad"
            ? "Point the stick to where the word comes from"
            : "Point to where the word comes from"
        : G.caught > 12 && G.onbeat < 1 && t % 20 < 6
          ? G.dev === "touch"
            ? ""
            : G.dev === "mouse"
              ? "Click right when a word arrives: more points"
              : "Space right when a word arrives: more points"
          : "";
  },
  result: (G) => [
    ["Words", G.caught],
    ["On the beat", G.onbeat],
  ],
});
