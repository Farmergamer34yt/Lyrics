// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// What single words can set off, first set
var Stage = {
  nuke: {
    w: "nuke nukes nuclear atomic atom apocalypse armageddon radioactive doomsday warhead 핵폭탄 핵",
    d: 5.4,
    cls: "blast",
    dur: 3200,
    flash: 1,
    shake: 1,
    draw(g, t, e) {
      let { W, H, u, r } = e,
        cx = W / 2,
        gy = H * 0.86,
        rise = eOut(seg(t, 0.15, 2.6)),
        cap = gy - rise * H * 0.56,
        heat = 1 - seg(t, 0.8, 3.4);
      let sky = g.createRadialGradient(cx, gy, 0, cx, gy, W * 0.75);
      (sky.addColorStop(0, `rgba(255,150,60,${0.75 * (1 - seg(t, 1.5, 5))})`), sky.addColorStop(1, "rgba(60,8,0,0)"));
      ((g.fillStyle = sky), g.fillRect(0, 0, W, H));
      let sh = seg(t, 0.05, 1.8);
      g.globalAlpha = (1 - sh) * 0.9;
      (g.beginPath(),
        g.ellipse(cx, gy, W * 0.8 * eOut(sh), H * 0.13 * eOut(sh), 0, 0, TAU),
        (g.strokeStyle = "#fff0d0"),
        (g.lineWidth = u * 2.4 * (1 - sh) + 1),
        g.stroke());
      g.globalAlpha = 1;
      for (let i = 0; i < 46; i++) {
        let s = i % 2 ? 1 : -1,
          q = r(i);
        soft(
          g,
          cx + s * W * 0.46 * q * eOut(seg(t, 0.2, 2.4)),
          gy - r(i + 60) * u * 7 * rise,
          u * (8 + r(i + 90) * 7) * (0.4 + rise),
          "116,92,82",
          0.5,
        );
      }
      // stem, then the rolling cap from back to front; hot puffs fade over the smoke ones as it cools
      let billow = (x, y, sz, al, hot) => {
        puff(g, x, y, sz, "74,40,36", "214,128,84", al);
        puff(g, x, y, sz, "196,62,16", "255,226,130", al * clamp(heat * hot));
      };
      for (let i = 0; i < 34; i++) {
        let k = i / 33,
          wd = u * (3.5 + Math.pow(1 - k, 3) * 12 + k * k * 4);
        billow(
          cx + (r(i) - 0.5) * wd * 1.7 + Math.sin(t * 2.2 + i * 1.7) * u,
          gy + (cap - gy) * k,
          wd * (0.75 + r(i + 9) * 0.35),
          clamp(rise * 3 - k),
          1.1,
        );
      }
      let grow = 0.25 + 0.75 * eOut(seg(t, 0.2, 3)),
        lobes = [];
      for (let ring = 0; ring < 3; ring++)
        for (let i = 0; i < 15; i++) {
          let a = (i / 15) * TAU + t * (0.35 + ring * 0.12) + ring;
          lobes.push([
            Math.sin(a),
            cx + Math.cos(a) * u * (27 - ring * 7.5) * grow,
            cap - ring * u * 7 * grow + Math.sin(a) * u * (7 - ring * 1.5) * grow,
            u * (8.5 + r(i + ring * 30) * 4.5) * grow,
          ]);
        }
      lobes.sort((p, q) => p[0] - q[0]).forEach(([z, x, y, sz], i) => billow(x, y, sz, clamp(t * 4), 0.75 + r(i) * 0.6));
      [-3, 3, -1.2, 2, -2.1, 0.9, -0.2].forEach((q, i) =>
        billow(
          cx + (q + r(i + 210) * 0.5) * u * 6 * grow,
          cap - u * (19 - Math.abs(q) * 3.4 - i * 0.9) * grow,
          u * (10 + r(i + 200) * 4) * grow,
          clamp(t * 4),
          0.8 + r(i + 220) * 0.4,
        ),
      );
      g.globalCompositeOperation = "lighter";
      soft(g, cx, gy - u * 4, u * 90 * (1 - seg(t, 0, 1.5)), "255,244,210", 1 - seg(t, 0.1, 1.5));
      for (let i = 0; i < 40; i++) {
        let k = (t * (0.2 + r(i) * 0.25) + r(i + 5)) % 1;
        soft(g, r(i + 40) * W + Math.sin(t + i) * u * 3, H * (1 - k), u * 0.7, "255,170,70", seg(t, 1, 2) * (1 - k));
      }
      g.globalCompositeOperation = "source-over";
    },
  },
  explode: {
    w: "explode explodes exploding explosion explosions blast bomb bombs dynamite tnt grenade detonate blow-up 폭발 폭탄",
    d: 2.6,
    cls: "blast",
    dur: 2600,
    flash: 0.45,
    shake: 0.8,
    draw(g, t, e) {
      let { W, H, u, r } = e;
      blast(g, t, e.x, e.y, u * 32, e, 46);
      for (let i = 0; i < 3; i++)
        blast(g, t - 0.28 - i * 0.24, W * (0.15 + r(i + 700) * 0.7), H * (0.2 + r(i + 720) * 0.5), u * 20, e, 22, 800 + i * 90);
    },
  },
  tornado: {
    w: "tornado hurricane twister cyclone typhoon whirlwind 태풍",
    d: 4.6,
    cls: "orbit",
    dur: 1700,
    shake: 0.3,
    draw(g, t, e) {
      let { W, H, u, r } = e,
        cx = -W * 0.1 + W * 1.2 * seg(t, 0, 4.6),
        sway = (k) => Math.sin(t * 2.4 + k * 3) * u * 5 * (0.3 + k),
        wide = (k) => u * (3 + Math.pow(k, 1.5) * 40);
      for (let i = 0; i < 60; i++) {
        let k = 1 - i / 59,
          R = wide(k) * (1 + 0.06 * Math.sin(k * 40 - t * 16)),
          x = cx + sway(k),
          f = g.createLinearGradient(x - R, 0, x + R, 0);
        (f.addColorStop(0, "rgba(70,76,94,0)"),
          f.addColorStop(0.18, "rgba(70,76,94,.5)"),
          f.addColorStop(0.42, "rgba(196,204,220,.55)"),
          f.addColorStop(0.75, "rgba(66,70,88,.55)"),
          f.addColorStop(1, "rgba(50,54,70,0)"));
        (g.beginPath(), g.ellipse(x, H * (0.95 - k * 0.97), R, u * 1.6 + R * 0.12, 0, 0, TAU), (g.fillStyle = f), g.fill());
      }
      g.lineCap = "round";
      for (let i = 0; i < 90; i++) {
        let k = r(i),
          R = wide(k) * 0.96,
          a = r(i + 400) * Math.PI + ((t * (5 - k * 2)) % Math.PI),
          s0 = a % Math.PI;
        (g.beginPath(), g.ellipse(cx + sway(k), H * (0.95 - k * 0.97), R, u + R * 0.12, 0, s0, Math.min(Math.PI, s0 + 0.7)));
        ((g.strokeStyle = `rgba(228,234,246,${0.16 + 0.4 * Math.sin(s0)})`), (g.lineWidth = u * (0.25 + k * 0.45)), g.stroke());
      }
      for (let i = 0; i < 16; i++) {
        let a = r(i + 80) * TAU + t * 5,
          k = r(i + 90),
          R = u * (12 + k * 32);
        at(g, cx + Math.cos(a) * R, H * (0.9 - k * 0.8) + Math.sin(a) * R * 0.2, t * 6 + i, 1, () =>
          box(g, -u, -u * 0.6, u * 2, u * 1.2, 2, e.c[i % 3]),
        );
      }
      for (let i = 0; i < 26; i++) soft(g, cx + (r(i + 30) - 0.5) * u * 34, H * 0.94 - r(i + 31) * u * 5, u * 8, "150,140,130", 0.4);
    },
  },
  quake: {
    w: "earthquake quake quakes tremble trembling rumble rumbling shaking shook 지진",
    d: 2.8,
    cls: "quake",
    dur: 1800,
    shake: 1,
    draw(g, t, e) {
      let { W, H, u, r } = e,
        open = eOut(seg(t, 0.1, 0.9)) * (1 - seg(t, 2.2, 2.8)),
        top = [],
        bot = [];
      for (let i = 0; i <= 30; i++) {
        let x = (i / 30) * W,
          m = H * 0.84 + (r(i) - 0.5) * u * 9,
          o = open * u * (3 + r(i + 40) * 5) * Math.sin((i / 30) * Math.PI);
        (top.push([x, m - o]), bot.unshift([x, m + o]));
      }
      (g.beginPath(), top.concat(bot).forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))), g.closePath());
      let f = g.createLinearGradient(0, H * 0.76, 0, H * 0.94);
      (f.addColorStop(0, "#2a0600"), f.addColorStop(0.5, "#ff7a1f"), f.addColorStop(1, "#2a0600"), (g.fillStyle = f), g.fill());
      trace(g, top, "#0d0a10", u * 0.8);
      for (let i = 0; i < 40; i++) {
        let k = seg(t, r(i) * 0.6, r(i) * 0.6 + 1.5),
          x = r(i + 90) * W;
        k > 0 &&
          k < 1 &&
          at(g, x, H * 0.84 - Math.sin(k * Math.PI) * u * (10 + r(i + 7) * 32), k * 9, 1, () =>
            shape(g, "M-9 5L-5 -8L7 -7L10 6Z", "#4a4048", "#1a151c", 2),
          );
      }
    },
  },
  volcano: {
    w: "volcano volcanic lava magma erupt erupting eruption 화산",
    d: 4.2,
    shake: 0.5,
    flash: 0.15,
    draw(g, t, e) {
      let { W, H, u, r } = e,
        up = eOut(seg(t, 0, 0.7)),
        top = H * (1.05 - up * 0.42),
        cx = W / 2;
      for (let i = 0; i < 26; i++) {
        let k = (t * 0.35 + r(i)) % 1;
        soft(
          g,
          cx + (r(i + 9) - 0.5) * u * 14 * (1 + k * 4),
          top - k * H * 0.6,
          u * (6 + k * 16),
          "72,58,66",
          0.6 * (1 - k) * seg(t, 0.5, 1),
        );
      }
      g.globalCompositeOperation = "lighter";
      for (let i = 0; i < 110; i++) {
        let k = ((t - 0.5) * (0.6 + r(i) * 0.3) + r(i + 3)) % 1;
        if (t < 0.5) break;
        let vx = (r(i + 60) - 0.5) * W * 0.62;
        soft(
          g,
          cx + vx * k,
          top - (k * 3.1 - k * k * 3.3) * H * (0.35 + r(i + 80) * 0.45),
          u * (2.2 - k),
          r(i) > 0.5 ? "255,120,30" : "255,205,90",
          1 - k * 0.7,
        );
      }
      g.globalCompositeOperation = "source-over";
      (g.beginPath(),
        g.moveTo(cx - u * 11, top),
        g.quadraticCurveTo(cx - u * 26, H * 0.95, cx - W * 0.42, H * 1.05),
        g.lineTo(cx + W * 0.42, H * 1.05),
        g.quadraticCurveTo(cx + u * 26, H * 0.95, cx + u * 11, top),
        g.closePath());
      ((g.fillStyle = "#1d1420"), g.fill());
      for (let i = 0; i < 5; i++) {
        let x = cx + (i - 2) * u * 4,
          L = H * 0.42 * eOut(seg(t, 0.7 + i * 0.15, 2.6));
        trace(
          g,
          Array.from({ length: 9 }, (_, k) => [x + ((i - 2) * u * 0.9 * k + Math.sin(k + i) * u) * (L / (H * 0.42)), top + (L * k) / 8]),
          "#ff6a1f",
          u * 1.3,
        );
        trace(
          g,
          Array.from({ length: 9 }, (_, k) => [x + ((i - 2) * u * 0.9 * k + Math.sin(k + i) * u) * (L / (H * 0.42)), top + (L * k) / 8]),
          "#ffd76a",
          u * 0.5,
        );
      }
    },
  },
  bolts: {
    w: "electric electricity electrify voltage volt volts shock shocked shocking spark sparks static 전기 번쩍",
    d: 1.9,
    cls: "zap",
    dur: 1700,
    flash: 0.25,
    draw(g, t, e) {
      let { W, H, u, r } = e,
        s = Math.floor(t * 14) * 31;
      for (let i = 0; i < 6; i++) {
        if (r(s + i) < 0.4) continue;
        let a = (i / 6) * TAU + r(s + i + 5);
        bolt(g, zapLine(e.x, e.y, e.x + Math.cos(a) * W * 0.32, e.y + Math.sin(a) * H * 0.36, u * 8, r, s + i * 50), "#6fb8ff", u * 0.3);
      }
    },
  },
  storm: {
    w: "",
    d: 2,
    flash: 0.3,
    draw(g, t, e) {
      let { W, H, u, r } = e;
      [0, 0.45, 0.95].forEach((s, i) => {
        let k = t - s;
        if (k < 0 || k > 0.42 || (k > 0.12 && k < 0.18)) return;
        let x = W * (0.2 + r(i + 1) * 0.6),
          pts = zapLine(x, 0, x + (r(i + 4) - 0.5) * W * 0.3, H * 0.9, u * 15, r, i * 70, 16);
        bolt(g, pts, "#a9b8ff", u * 0.55 * (1 - k));
        for (let b = 4; b < 14; b += 4)
          bolt(
            g,
            zapLine(pts[b][0], pts[b][1], pts[b][0] + (r(b + i) - 0.5) * W * 0.3, pts[b][1] + H * 0.2, u * 8, r, b * 20 + i, 8),
            "#a9b8ff",
            u * 0.22,
          );
      });
    },
  },
  meteor: {
    w: "meteor meteors asteroid asteroids comet comets falling-star impact 유성",
    d: 3,
    shake: 0.7,
    draw(g, t, e) {
      let { W, H, u, r } = e;
      for (let i = 0; i < 7; i++) {
        let s = i * 0.17,
          k = seg(t, s, s + 0.7),
          tx = W * (0.12 + r(i) * 0.72),
          ty = H * (0.8 + r(i + 9) * 0.12),
          x = tx + W * 0.45 * (1 - k),
          y = ty - H * 1.0 * (1 - k),
          R = u * (1.6 + r(i + 20) * 2.4);
        if (k > 0 && k < 1) {
          g.globalCompositeOperation = "lighter";
          for (let q = 0; q < 22; q++)
            soft(g, x + q * u * 1.5, y - q * u * 2.8, R * 2.3 * (1 - q / 26), q < 5 ? "255,225,150" : "255,110,40", 0.6 * (1 - q / 22));
          g.globalCompositeOperation = "source-over";
          dot(g, x, y, R, "#3a2a28");
        }
        k >= 1 && blast(g, t - s - 0.7, tx, ty, u * 7, e, 12, 100 + i * 60);
      }
    },
  },
  laser: {
    w: "laser lasers lazer beam beams 레이저",
    d: 2.8,
    cls: "zap",
    dur: 1400,
    draw(g, t, e) {
      let { W, H, u, r } = e;
      g.globalCompositeOperation = "lighter";
      for (let i = 0; i < 12; i++) {
        let a = -Math.PI / 2 + Math.sin(t * (1.6 + r(i) * 2) + i) * 1.05,
          x = (i % 4) * W * 0.333,
          c = e.c[i % 3];
        ((g.globalAlpha = 0.25),
          trace(
            g,
            [
              [x, H],
              [x + Math.cos(a) * W * 1.3, H + Math.sin(a) * W * 1.3],
            ],
            c,
            u * 1.5,
          ));
        ((g.globalAlpha = 0.95),
          trace(
            g,
            [
              [x, H],
              [x + Math.cos(a) * W * 1.3, H + Math.sin(a) * W * 1.3],
            ],
            c,
            u * 0.3,
          ));
      }
      ((g.globalAlpha = 1), (g.globalCompositeOperation = "source-over"));
    },
  },
  hole: {
    w: "void abyss blackhole gravity vortex singularity nothingness wormhole 블랙홀",
    d: 4.2,
    cls: "suck",
    dur: 3200,
    draw(g, t, e) {
      let { W, H, u, r } = e,
        R = u * 17 * eBack(seg(t, 0, 0.8)) * (1 - eIn(seg(t, 3.6, 4.2))),
        x = W / 2,
        y = H / 2;
      soft(g, x, y, R * 4.4, "0,0,0", 0.85);
      g.globalCompositeOperation = "lighter";
      for (let i = 0; i < 420; i++) {
        let k = (r(i) + t * (0.16 + r(i + 7) * 0.12)) % 1,
          d = R * (1.05 + (1 - k) * 2.8),
          a = r(i + 500) * TAU + t * 1.5 + 7 / (0.4 + (1 - k) * 1.8),
          px = x + Math.cos(a) * d,
          py = y + Math.sin(a) * d * 0.4;
        soft(g, px, py, u * (0.5 + k * 1.1), k > 0.72 ? "255,240,200" : k > 0.4 ? "255,150,70" : "150,110,255", 0.25 + k * 0.6);
      }
      g.globalCompositeOperation = "source-over";
      (dot(g, x, y, R, "#000"), hoop(g, x, y, R * 1.03, "rgba(255,226,170,.95)", u * 0.5));
      g.globalAlpha = 0.4;
      (hoop(g, x, y, R * 1.12, "#ff9a4a", u * 1.1), (g.globalAlpha = 1));
    },
  },
  portal: {
    w: "portal portals teleport dimension dimensions multiverse another-world 차원",
    d: 3.6,
    cls: "warpw",
    dur: 2400,
    draw(g, t, e) {
      let { W, H, u, r } = e,
        o = eBack(seg(t, 0, 0.6)) * (1 - eIn(seg(t, 3, 3.6)));
      [
        [W * 0.12, "60,170,255"],
        [W * 0.88, "255,140,40"],
      ].forEach(([x, c], j) => {
        (g.save(),
          g.beginPath(),
          g.ellipse(x, H / 2, u * 11 * o, u * 27 * o, 0, 0, TAU),
          (g.fillStyle = "rgba(6,4,16,.92)"),
          g.fill(),
          g.restore());
        g.globalCompositeOperation = "lighter";
        for (let i = 0; i < 110; i++) {
          let a = (i / 110) * TAU + t * (j ? -3 : 3),
            k = 1 + Math.sin(a * 5 + t * 8) * 0.05 + r(i) * 0.12;
          soft(g, x + Math.cos(a) * u * 11 * o * k, H / 2 + Math.sin(a) * u * 27 * o * k, u * 2.1, c, 0.75);
        }
        for (let i = 0; i < 30; i++) {
          let k = (t * 0.8 + r(i + 20)) % 1,
            a = r(i + 60) * TAU - t;
          soft(g, x + Math.cos(a) * u * 11 * o * (1 - k), H / 2 + Math.sin(a) * u * 27 * o * (1 - k), u * 0.8, c, k);
        }
        g.globalCompositeOperation = "source-over";
      });
    },
  },
  slash: {
    w: "sword swords blade blades slash slice sliced cut cuts cutting ninja samurai katana sharp razor 칼",
    d: 1.8,
    front: 1,
    cls: "slice",
    dur: 1700,
    draw(g, t, e) {
      let { W, H, u, r } = e;
      [
        [0, 0.1, 0.2, 0.92, 0.75],
        [0.22, 0.88, 0.18, 0.14, 0.82],
        [0.44, 0.04, 0.52, 0.97, 0.45],
      ].forEach(([s, x0, y0, x1, y1], i) => {
        let k = eOut(seg(t, s, s + 0.16)),
          f = 1 - seg(t, s + 0.2, s + 0.75);
        if (k <= 0 || f <= 0) return;
        let ax = x0 * W,
          ay = y0 * H,
          bx = ax + (x1 * W - ax) * k,
          by = ay + (y1 * H - ay) * k,
          nx = -(by - ay),
          ny = bx - ax,
          L = Math.hypot(nx, ny) || 1,
          w = u * 1.7 * f;
        ((g.globalAlpha = f),
          (g.shadowColor = e.c[i % 3]),
          (g.shadowBlur = u * 3),
          g.beginPath(),
          g.moveTo(ax, ay),
          g.quadraticCurveTo((ax + bx) / 2 + (nx / L) * w, (ay + by) / 2 + (ny / L) * w, bx, by),
          g.quadraticCurveTo((ax + bx) / 2 - (nx / L) * w, (ay + by) / 2 - (ny / L) * w, ax, ay));
        ((g.fillStyle = "#fff"), g.fill(), (g.shadowBlur = 0), (g.globalAlpha = 1));
        for (let q = 0; q < 16; q++) {
          let z = r(q + i * 20),
            d = seg(t, s + 0.1, s + 0.8);
          soft(
            g,
            ax + (x1 * W - ax) * z + (r(q) - 0.5) * u * 30 * d,
            ay + (y1 * H - ay) * z + (r(q + 5) - 0.5) * u * 30 * d,
            u * 0.6,
            "255,240,210",
            1 - d,
          );
        }
      });
    },
  },
  bullets: {
    w: "gun guns bullet bullets trigger shooting shoot shots gunshot pistol gangster 총",
    d: 2.8,
    front: 1,
    cls: "quake",
    dur: 800,
    shake: 0.25,
    draw(g, t, e) {
      let { W, H, u, r } = e;
      for (let i = 0; i < 6; i++) {
        let s = i * 0.13,
          x = W * (0.1 + ((i * 0.37 + r(i) * 0.12) % 0.82)),
          y = H * (i % 2 ? 0.72 + r(i + 4) * 0.12 : 0.16 + r(i + 4) * 0.12);
        if (t < s) continue;
        cracks(g, eOut(seg(t, s, s + 0.07)), x, y, u * 9, e, i * 50, 9);
        (dot(g, x, y, u * 1.4, "#050507"), hoop(g, x, y, u * 1.5, "rgba(255,255,255,.8)", u * 0.3));
        soft(g, x, y, u * 11, "255,230,160", 1 - seg(t, s, s + 0.14));
      }
    },
  },
  glass: {
    w: "glass crystal fragile smash smashed crack cracked cracks crash crashed crashing 유리",
    d: 2.6,
    front: 1,
    shake: 0.5,
    cls: "quake",
    dur: 700,
    draw(g, t, e) {
      let { W, H, u, r } = e;
      if (t < 1.15) return cracks(g, eOut(seg(t, 0, 0.22)), W / 2, H * 0.42, W * 0.62, e, 7, 15);
      for (let i = 0; i < 80; i++) {
        let k = t - 1.15,
          x = r(i) * W,
          y = r(i + 100) * H + (r(i + 3) * 0.3 + 0.4) * H * 2.2 * k * k,
          z = u * (3 + r(i + 40) * 7);
        at(g, x + (x - W / 2) * k * 0.35, y, r(i) * 6 + k * (r(i + 6) - 0.5) * 8, [z / 10, (z / 10) * Math.cos(k * 5 + i)], () =>
          shape(
            g,
            ["M-10 8L0 -11L11 6Z", "M-8 -9L10 -5L4 10Z", "M-11 0L2 -9L9 9Z"][i % 3],
            "rgba(205,232,255,.34)",
            "rgba(255,255,255,.8)",
            0.8,
          ),
        );
      }
    },
  },
  dice: {
    w: "dice gamble gambling gambler bet bets betting luck lucky casino vegas jackpot chance 주사위 행운",
    d: 3.2,
    draw(g, t, e) {
      let { W, H, u, r } = e;
      for (let i = 0; i < 3; i++) {
        let k = seg(t, i * 0.12, 1.5 + i * 0.12),
          x = -W * 0.1 + (W * (0.3 + i * 0.22) + W * 0.1) * eOut(k),
          y = H * 0.82 - Math.abs(Math.sin(k * Math.PI * 3)) * H * 0.34 * (1 - k),
          n = k < 1 ? 1 + Math.floor(r(Math.floor(t * 12) + i * 9) * 6) : [6, 6, 6][i],
          s = u * 6.5;
        at(g, x, y, (1 - k) * -9 + [0.1, -0.12, 0.06][i], 1, () => {
          (box(g, -s + u, -s + u * 1.4, s * 2, s * 2, u * 2, "rgba(0,0,0,.35)"),
            box(g, -s, -s, s * 2, s * 2, u * 2, i === 1 ? e.c[0] : "#fff"));
          let P = {
            1: [[0, 0]],
            2: [
              [-1, -1],
              [1, 1],
            ],
            3: [
              [-1, -1],
              [0, 0],
              [1, 1],
            ],
            4: [
              [-1, -1],
              [1, 1],
              [-1, 1],
              [1, -1],
            ],
            5: [
              [-1, -1],
              [1, 1],
              [-1, 1],
              [1, -1],
              [0, 0],
            ],
            6: [
              [-1, -1],
              [1, 1],
              [-1, 1],
              [1, -1],
              [-1, 0],
              [1, 0],
            ],
          }[n];
          P.forEach(([a, b]) => dot(g, a * s * 0.52, b * s * 0.52, s * 0.17, i === 1 ? "#fff" : "#16161c"));
        });
      }
      t > 1.8 &&
        [...Array(26)].forEach((_, i) =>
          soft(g, W * (0.3 + r(i) * 0.44), H * 0.76 - (t - 1.8) * H * (0.2 + r(i + 5) * 0.3), u, "255,215,110", 1 - seg(t, 2, 3.1)),
        );
    },
  },
  cards: {
    w: "cards card poker ace joker queen king jack solitaire bluff 카드",
    d: 3.2,
    draw(g, t, e) {
      let { W, H, u } = e;
      ["A♠", "K♥", "Q♣", "J♦", "★"].forEach((c, i) => {
        let k = eBack(seg(t, i * 0.08, 0.7 + i * 0.08)),
          fl = seg(t, 2.4 + i * 0.05, 3.2),
          a = (i - 2) * 0.27 * k,
          flip = Math.cos(Math.PI * (1 - seg(t, 0.5 + i * 0.12, 0.95 + i * 0.12)));
        at(
          g,
          W / 2 + Math.sin(a) * u * 62 + (i - 2) * fl * W * 0.3,
          H * 1.42 - Math.cos(a) * u * 62 * k - fl * H * 0.5,
          a + fl * (i - 2) * 2,
          [flip || 0.01, 1],
          () => {
            (box(g, -u * 9 + u * 0.6, -u * 13 + u * 0.8, u * 18, u * 26, u * 1.6, "rgba(0,0,0,.35)"),
              box(g, -u * 9, -u * 13, u * 18, u * 26, u * 1.6, flip > 0 ? "#fdfcf7" : e.c[1]));
            if (flip <= 0) return box(g, -u * 7.6, -u * 11.6, u * 15.2, u * 23.2, u, "rgba(255,255,255,.22)");
            ((g.fillStyle = /[♥♦★]/.test(c) ? "#e0203f" : "#15151b"),
              (g.textAlign = "center"),
              (g.font = `900 ${u * 4}px Georgia, serif`),
              g.fillText(c, -u * 5.2, -u * 8.4),
              (g.font = `${u * 12}px Georgia, serif`),
              g.fillText(c.slice(-1), 0, u * 5));
          },
        );
      });
    },
  },
  hoops: {
    w: "basketball hoop hoops dunk dunking swish court lebron jordan kobe curry ballin baller 농구",
    d: 3.2,
    cls: "swell",
    dur: 1400,
    draw(g, t, e) {
      let { W, H, u } = e,
        hx = W * 0.86,
        hy = H * 0.34,
        up = eOut(seg(t, 0, 0.4)),
        k = seg(t, 0.45, 1.75);
      at(g, (1 - up) * W * 0.2, 0, 0, 1, () => {
        box(g, hx + u * 7, hy - u * 19, u * 2.4, u * 24, u, "rgba(255,255,255,.9)");
        trace(
          g,
          [
            [hx + u * 7, hy],
            [hx - u * 6.5, hy],
          ],
          "#ff5a1f",
          u * 0.9,
        );
      });
      let x, y;
      if (k < 1) {
        let seg3 = k * 2.6,
          i = Math.min(2, Math.floor(seg3)),
          f = Math.min(1, i === 2 ? (seg3 - 2) / 0.6 : seg3 - i);
        x = -u * 6 + (hx + u * 6) * k;
        y =
          i < 2
            ? H * 0.88 - Math.sin(f * Math.PI) * H * (0.42 - i * 0.05)
            : H * 0.88 - (1 - (1 - f) * (1 - f)) * (H * 0.88 - hy + u * 16) + f * f * f * u * 16;
      } else ((x = hx), (y = hy + (t - 1.75) * (t - 1.75) * H * 0.9 + (t - 1.75) * u * 26));
      at(g, x, y, t * 7, 1, () => {
        dot(g, 0, 0, u * 5, "#f07a24");
        (hoop(g, 0, 0, u * 5, "#3a1a08", u * 0.4),
          trace(
            g,
            [
              [-u * 5, 0],
              [u * 5, 0],
            ],
            "#3a1a08",
            u * 0.35,
          ),
          trace(
            g,
            [
              [0, -u * 5],
              [0, u * 5],
            ],
            "#3a1a08",
            u * 0.35,
          ));
        [-1, 1].forEach(
          (s) => (
            g.beginPath(),
            g.arc(s * u * 6.5, 0, u * 4.6, s > 0 ? Math.PI * 0.72 : -Math.PI * 0.28, s > 0 ? Math.PI * 1.28 : Math.PI * 0.28),
            g.stroke()
          ),
        );
      });
      let sw = t > 1.7 ? Math.exp(-(t - 1.7) * 3) * Math.sin((t - 1.7) * 18) * u * 2 : 0;
      up > 0.9 &&
        [-3, -2, -1, 0, 1, 2, 3].forEach(
          (i) => (
            trace(
              g,
              [
                [hx + i * u * 1.9, hy],
                [hx + (i + 1.5) * u * 1.2 + sw, hy + u * 8],
              ],
              "rgba(255,255,255,.85)",
              u * 0.25,
            ),
            trace(
              g,
              [
                [hx + i * u * 1.9, hy],
                [hx + (i - 1.5) * u * 1.2 + sw, hy + u * 8],
              ],
              "rgba(255,255,255,.85)",
              u * 0.25,
            )
          ),
        );
    },
  },
  clock: {
    w: "clock clocks tick tock ticking hour hours minute minutes hourglass countdown 시계",
    d: 3.2,
    draw(g, t, e) {
      let { W, H, u } = e,
        R = u * 34 * (0.85 + 0.15 * eBack(seg(t, 0, 0.6))),
        k = eOut(seg(t, 0.1, 2.8));
      at(g, W / 2, H / 2, 0, 1, () => {
        ((g.globalAlpha = 0.5), dot(g, 0, 0, R, "rgba(10,10,18,.75)"), hoop(g, 0, 0, R, e.c[0], u * 1.1), (g.globalAlpha = 0.9));
        for (let i = 0; i < 60; i++) {
          let a = (i / 60) * TAU,
            l = i % 5 ? 0.95 : 0.87;
          trace(
            g,
            [
              [Math.cos(a) * R * 0.98, Math.sin(a) * R * 0.98],
              [Math.cos(a) * R * l, Math.sin(a) * R * l],
            ],
            "#fff",
            i % 5 ? u * 0.2 : u * 0.6,
          );
        }
        [
          [k * TAU * 5, 0.82, 0.7, "#fff"],
          [k * TAU * 0.42 + 1, 0.55, 1.2, "#fff"],
          [t * TAU, 0.9, 0.3, e.c[0]],
        ].forEach(([a, l, w, c]) => {
          trace(
            g,
            [
              [0, 0],
              [Math.sin(a) * R * l, -Math.cos(a) * R * l],
            ],
            c,
            u * w,
          );
          for (let q = 1; q < 7; q++)
            ((g.globalAlpha = 0.12 * (1 - q / 7)),
              trace(
                g,
                [
                  [0, 0],
                  [Math.sin(a - q * 0.05) * R * l, -Math.cos(a - q * 0.05) * R * l],
                ],
                c,
                u * w,
              ));
          g.globalAlpha = 0.9;
        });
        (dot(g, 0, 0, u * 1.5, e.c[0]), (g.globalAlpha = 1));
      });
    },
  },
  target: {
    w: "target aim aiming locked sniper hunt hunting hunter scan scanner robot robots machine cyborg android 로봇 타겟",
    d: 2.8,
    front: 1,
    draw(g, t, e) {
      let { W, H, u, r } = e,
        k = eOut(seg(t, 0, 0.8)),
        x = W * 0.2 + (e.x - W * 0.2) * k + Math.sin(t * 5) * u * 3 * (1 - k),
        y = H * 0.25 + (e.y - H * 0.25) * k,
        R = u * (34 - 13 * k),
        on = t > 0.85,
        c = on ? "#ff3b4d" : "#5dffb0";
      at(g, x, y, t * 0.9, 1, () =>
        [0, 1, 2, 3].forEach(
          (i) => (
            g.beginPath(),
            g.arc(0, 0, R, (i * TAU) / 4 + 0.25, (i * TAU) / 4 + 1.3),
            (g.strokeStyle = c),
            (g.lineWidth = u * 0.95),
            g.stroke()
          ),
        ),
      );
      at(g, x, y, -t * 1.4, 1, () =>
        [0, 1, 2].forEach(
          (i) => (
            g.beginPath(),
            g.arc(0, 0, R * 1.25, (i * TAU) / 3, (i * TAU) / 3 + 0.7),
            (g.strokeStyle = c),
            (g.lineWidth = u * 0.3),
            g.stroke()
          ),
        ),
      );
      [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ].forEach(([a, b]) =>
        trace(
          g,
          [
            [x + a * R * 0.7, y + b * R * 0.7],
            [x + a * R * 1.5, y + b * R * 1.5],
          ],
          c,
          u * 0.35,
        ),
      );
      ((g.fillStyle = c), (g.font = `700 ${u * 2.2}px Menlo, monospace`), (g.textAlign = "left"));
      (Math.floor(t * 6) % 2 || !on) && g.fillText(on ? "TARGET LOCKED" : "SCANNING...", x + R * 1.35, y - R * 0.9);
      ((g.globalAlpha = 0.6),
        [0, 1, 2].forEach((i) =>
          g.fillText((r(Math.floor(t * 10) + i) * 1e6).toFixed(0).padStart(6, "0"), x + R * 1.35, y - R * 0.9 + (i + 1) * u * 2.8),
        ),
        (g.globalAlpha = 1));
      let sy = ((t * 0.7) % 1) * H;
      (((g.globalAlpha = 0.16), (g.fillStyle = c)), g.fillRect(0, sy, W, u * 0.5), (g.globalAlpha = 1));
    },
  },
  web: {
    w: "spider spiders web webs tangled trap trapped spiderman 거미",
    d: 3.6,
    draw(g, t, e) {
      let { W, H, u } = e,
        p = eOut(seg(t, 0, 1.1)),
        n = 9,
        L = u * 74;
      [
        [0, 0, 0],
        [W, 0, Math.PI / 2],
      ].forEach(([x, y, a0]) => {
        let A = (i) => a0 + (i / (n - 1)) * (Math.PI / 2);
        for (let i = 0; i < n; i++)
          trace(
            g,
            [
              [x, y],
              [x + Math.cos(A(i)) * L * p, y + Math.sin(A(i)) * L * p],
            ],
            "rgba(255,255,255,.5)",
            u * 0.17,
          );
        for (let q = 1; q < 9; q++) {
          if (p * 9 < q) break;
          g.beginPath();
          for (let i = 0; i < n; i++) {
            let R = (L * q) / 9,
              px = x + Math.cos(A(i)) * R,
              py = y + Math.sin(A(i)) * R;
            if (!i) g.moveTo(px, py);
            else {
              let m = (A(i) + A(i - 1)) / 2;
              g.quadraticCurveTo(x + Math.cos(m) * R * 0.88, y + Math.sin(m) * R * 0.88, px, py);
            }
          }
          ((g.strokeStyle = "rgba(255,255,255,.42)"), (g.lineWidth = u * 0.15), g.stroke());
        }
      });
      let sy = H * 0.3 * eBack(seg(t, 0.5, 1.5)) * (1 - seg(t, 3, 3.6)) + Math.sin(t * 3) * u,
        sx = W * 0.8 + Math.sin(t * 1.7) * u * 3;
      trace(
        g,
        [
          [W * 0.8, 0],
          [sx, sy],
        ],
        "rgba(255,255,255,.7)",
        u * 0.18,
      );
      at(g, sx, sy, Math.sin(t * 1.7) * 0.15, 1, () => {
        for (let i = 0; i < 8; i++) {
          let s = i < 4 ? -1 : 1,
            q = i % 4,
            w = Math.sin(t * 9 + i) * u * 0.5;
          trace(
            g,
            [
              [0, 0],
              [s * u * (4 + q * 0.4), (q - 2) * u * 2.3 + w],
              [s * u * (6.4 - q * 0.4), (q - 1) * u * 3 + w],
            ],
            "#0b0b10",
            u * 0.5,
          );
        }
        (dot(g, 0, u * 1.8, u * 3.3, "#0b0b10"),
          dot(g, 0, -u * 1.6, u * 2, "#17171f"),
          dot(g, -u * 0.7, -u * 2, u * 0.45, "#ff3b4d"),
          dot(g, u * 0.7, -u * 2, u * 0.45, "#ff3b4d"));
      });
    },
  },
  snake: {
    w: "snake snakes serpent venom venomous poison poisonous toxic viper python 뱀 독",
    d: 4,
    cls: "swell",
    dur: 2000,
    draw(g, t, e) {
      let { W, H, u } = e,
        hx = -W * 0.1 + W * 1.75 * seg(t, 0, 4),
        P = (x) => H * 0.82 + Math.sin(x / (u * 7) - t * 3) * u * 4.5;
      for (let i = 70; i >= 0; i--) {
        let x = hx - i * u * 1.25;
        dot(g, x, P(x) + u * 0.8, u * 2.9 * (1 - Math.pow(i / 72, 3)), "rgba(0,0,0,.25)");
      }
      for (let i = 70; i >= 0; i--) {
        let x = hx - i * u * 1.25;
        dot(g, x, P(x), u * 2.7 * (1 - Math.pow(i / 72, 3)), i % 8 < 3 ? "#143d1e" : "#43c463");
      }
      at(g, hx + u, P(hx), Math.cos(hx / (u * 7) - t * 3) * 0.5, 1, () => {
        Math.sin(t * 14) > 0 &&
          (trace(
            g,
            [
              [u * 3, 0],
              [u * 6.5, 0],
              [u * 8, -u],
            ],
            "#ff3b4d",
            u * 0.35,
          ),
          trace(
            g,
            [
              [u * 6.5, 0],
              [u * 8, u],
            ],
            "#ff3b4d",
            u * 0.35,
          ));
        (g.beginPath(),
          g.ellipse(0, 0, u * 4.2, u * 3, 0, 0, TAU),
          (g.fillStyle = "#43c463"),
          g.fill(),
          dot(g, u * 1.4, -u * 1.3, u * 0.9, "#ffe14a"),
          dot(g, u * 1.6, -u * 1.3, u * 0.38, "#111"));
      });
    },
  },
  shark: {
    w: "shark sharks jaws bait predator 상어",
    d: 4,
    front: 1,
    cls: "swell",
    dur: 2800,
    draw(g, t, e) {
      let { W, H, u } = e,
        up = eOut(seg(t, 0, 0.6)) * (1 - seg(t, 3.4, 4)),
        y0 = H * (1.05 - 0.23 * up),
        sea = (o, c, sp) => {
          (g.beginPath(), g.moveTo(0, H));
          for (let x = 0; x <= W + 20; x += 20) g.lineTo(x, y0 + o + Math.sin(x / (u * 9) + t * sp) * u * 1.3);
          (g.lineTo(W, H), (g.fillStyle = c), g.fill());
        },
        x = W * 1.1 - W * 1.25 * seg(t, 0.2, 3.8),
        jump = Math.sin(clamp((t - 1.5) / 1.2) * Math.PI);
      sea(-u * 1.5, "rgba(30,90,160,.55)", 2);
      jump > 0.02
        ? at(g, x, y0 + u * 14 - jump * u * 36, 0.6 - seg(t, 1.5, 2.7) * 1.3, [-u / 6, u / 6], () => {
            shape(g, "M-110 8C-70 -34 10 -44 78 -14L112 6C96 14 84 16 72 16L88 30C40 44 -40 38 -110 8Z", "#7e8ea6");
            shape(g, "M-60 24C0 36 60 34 88 30L72 16C40 24 -20 28 -60 24Z", "#eef2f7");
            shape(g, "M-14 -36L6 -80L30 -32Z M-104 8L-146 -30L-126 10L-146 44Z M10 26L-14 62L36 30Z", "#66758c");
            shape(g, "M74 16L112 6L88 30Z", "#7a1626");
            shape(g, "M80 14l4 6l4 -7l4 6l4 -8l4 6l4 -8Z M82 27l3 -6l4 5l3 -7l3 4Z", "#fff");
            (dot(g, 74, -8, 4, "#0b0d12"),
              trace(
                g,
                [
                  [36, -14],
                  [32, 10],
                ],
                "#5a677c",
                2.5,
              ),
              trace(
                g,
                [
                  [26, -14],
                  [22, 10],
                ],
                "#5a677c",
                2.5,
              ));
          })
        : at(g, x, y0 - u * 0.5, 0, [-1, 1], () =>
            shape(
              g,
              `M${-u * 6} ${u * 3}C${-u * 3} ${-u * 6} ${u * 1} ${-u * 11} ${u * 6} ${-u * 12}C${u * 4} ${-u * 6} ${u * 5} ${-u * 1} ${u * 7} ${u * 3}Z`,
              "#66758c",
            ),
          );
      sea(u, "rgba(18,60,120,.85)", 2.8);
    },
  },
  dragon: {
    w: "dragon dragons beast godzilla inferno hellfire hell devil demon demons satan 용 악마 지옥",
    d: 3.4,
    cls: "heatw",
    dur: 2600,
    draw(g, t, e) {
      let { W, H, u, r } = e,
        n = 330;
      g.globalCompositeOperation = "lighter";
      for (let i = 0; i < n; i++) {
        let k = (t * (0.7 + r(i) * 0.7) + r(i + 9)) % 1,
          x = r(i + 700) * W,
          h = H * (0.35 + 0.35 * Math.abs(Math.sin(x / (u * 21) + t))) * seg(t, 0, 0.6);
        soft(
          g,
          x + Math.sin(t * 4 + i) * u * 3 * k,
          H * 1.02 - k * h,
          u * (8.5 * (1 - k) + 1.5),
          k < 0.25 ? "255,214,110" : k < 0.55 ? "255,120,30" : "190,30,10",
          (1 - k) * 0.65,
        );
      }
      g.globalCompositeOperation = "source-over";
    },
  },
  wolf: {
    w: "wolf wolves howl howling werewolf 늑대",
    d: 4.2,
    draw(g, t, e) {
      let { W, H, u } = e,
        k = eOut(seg(t, 0, 1.4)),
        my = H * (1.1 - 0.66 * k),
        R = u * 29;
      (soft(g, W / 2, my, R * 2.4, "255,236,200", 0.4), dot(g, W / 2, my, R, "#fbf0d2"));
      [
        [-9, -8, 5],
        [7, 4, 7],
        [-4, 11, 4],
        [12, -10, 3],
      ].forEach(([x, y, s]) => dot(g, W / 2 + x * u, my + y * u, s * u, "rgba(200,180,140,.35)"));
      (g.beginPath(), g.moveTo(0, H), g.quadraticCurveTo(W / 2, H * (0.98 - 0.3 * k), W, H), (g.fillStyle = "#08070d"), g.fill());
      at(g, W / 2, H * (1.1 - 0.29 * k), 0, (u / 5.2) * k, () =>
        shape(
          g,
          "M-46 40C-44 10 -40 -14 -22 -30C-16 -38 -10 -44 -2 -52L-6 -66L6 -60L32 -84L30 -72L22 -62C24 -50 18 -42 12 -34C16 -14 14 10 16 40H4L0 14C-10 20 -20 22 -24 40ZM-46 40C-66 40 -76 28 -78 12C-66 26 -54 26 -44 20Z",
          "#08070d",
        ),
      );
      for (let i = 0; i < 3; i++) {
        let q = ((t - 1.2) * 0.7 + i / 3) % 1;
        t > 1.2 &&
          ((g.globalAlpha = 0.5 * (1 - q)),
          g.beginPath(),
          g.arc(W / 2 + u * 6.5, H * 0.61, u * (3 + q * 24), -1.25, -0.35),
          (g.strokeStyle = "#fff"),
          (g.lineWidth = u * 0.4),
          g.stroke(),
          (g.globalAlpha = 1));
      }
    },
  },
  paws: {
    w: "cat cats kitty kitten meow dog dogs puppy paw paws bark woof 고양이 강아지",
    d: 3.6,
    draw(g, t, e) {
      let { W, H, u } = e;
      for (let i = 0; i < 15; i++) {
        let s = i * 0.14,
          k = eBack(seg(t, s, s + 0.2)),
          x = W * (0.03 + i * 0.068),
          y = H * (0.82 - Math.sin(i * 0.45) * 0.07) + (i % 2 ? u * 3.4 : -u * 3.4);
        k > 0 &&
          at(g, x, y, Math.PI / 2 - Math.cos(i * 0.45) * 0.3, k * 0.055 * u, () => {
            g.globalAlpha = 0.95 - seg(t, s + 1.6, s + 2.4);
            shape(g, "M0 -6C18 -6 30 12 26 24C22 34 10 28 0 28C-10 28 -22 34 -26 24C-30 12 -18 -6 0 -6Z", e.c[i % 2]);
            [
              [-27, -12],
              [-10, -28],
              [10, -28],
              [27, -12],
            ].forEach(([a, b]) => dot(g, a, b, 9, e.c[i % 2]));
            g.globalAlpha = 1;
          });
      }
    },
  },
  steps: {
    w: "walk walking walked footsteps footstep footprints step steps wander wandering 발걸음 걸어",
    d: 3.4,
    draw(g, t, e) {
      let { W, H, u } = e;
      for (let i = 0; i < 13; i++) {
        let s = i * 0.17,
          k = seg(t, s, s + 0.12),
          x = W * (0.05 + i * 0.076),
          y = H * 0.83 + (i % 2 ? u * 3 : -u * 3);
        k > 0 &&
          at(g, x, y, Math.PI / 2, [(i % 2 ? 1 : -1) * 0.05 * u, 0.05 * u], () => {
            g.globalAlpha = k * 0.85 * (1 - seg(t, s + 1.4, s + 2.1));
            shape(
              g,
              "M-10 -44C8 -50 20 -34 18 -14C17 -2 12 4 10 10H-10C-14 -4 -26 -34 -10 -44Z M-10 18H10C14 34 8 44 0 44C-8 44 -14 34 -10 18Z",
              "#fff",
            );
            g.globalAlpha = 1;
          });
      }
    },
  },
  bees: {
    w: "bee bees buzz buzzing hive sting stung 꿀벌",
    d: 3.6,
    draw(g, t, e) {
      let { W, H, u, r } = e;
      for (let i = 0; i < 9; i++) {
        let q = (T) => [
            W * (0.5 + 0.46 * Math.sin(T * (0.9 + r(i) * 0.6) + i * 2.1)),
            H * (0.48 + 0.36 * Math.sin(T * (1.5 + r(i + 5) * 0.8) + i)),
          ],
          [x, y] = q(t),
          [x2] = q(t + 0.05);
        for (let k = 1; k < 12; k++) {
          let [a, b] = q(t - k * 0.06);
          dot(g, a, b, u * 0.18, "rgba(255,255,255,.45)");
        }
        at(g, x, y, 0, [(x2 > x ? 1 : -1) * u * 0.11, u * 0.11], () => {
          let f = Math.sin(t * 70 + i) * 0.5;
          (at(g, -2, -14, -0.4 + f, 1, () => shape(g, "M0 0C-16 -8 -14 -30 0 -30C14 -30 12 -8 0 0Z", "rgba(225,242,255,.8)")),
            at(g, 6, -14, 0.4 - f, 1, () => shape(g, "M0 0C-16 -8 -14 -30 0 -30C14 -30 12 -8 0 0Z", "rgba(225,242,255,.8)")));
          (g.beginPath(),
            g.ellipse(0, 0, 24, 16, 0, 0, TAU),
            (g.fillStyle = "#ffcf3a"),
            g.fill(),
            shape(g, "M-10 -14H-3V14H-10Z M4 -15H11V15H4Z", "#17130a"),
            dot(g, 18, -4, 3, "#111"),
            shape(g, "M-24 -3L-32 0L-24 3Z", "#17130a"));
        });
      }
    },
  },
  fish: {
    w: "fish fishes aquarium swim swimming reef dolphin mermaid 물고기",
    d: 4,
    cls: "swell",
    dur: 2600,
    draw(g, t, e) {
      let { W, H, u, r } = e;
      ((g.fillStyle = "rgba(20,90,170,.28)"), g.fillRect(0, 0, W, H));
      for (let i = 0; i < 24; i++) {
        let x = -W * 0.25 + W * 1.6 * seg(t, r(i) * 0.5, 3.4 + r(i) * 0.6),
          y = H * (0.12 + r(i + 9) * 0.76) + Math.sin(t * 2.4 + i) * u * 2,
          s = u * (0.07 + r(i + 3) * 0.09),
          f = Math.sin(t * 13 + i) * 0.35;
        at(g, x, y, Math.cos(t * 2.4 + i) * 0.12, s, () => {
          at(g, -26, 0, 0, [1, 1 - Math.abs(f)], () => shape(g, "M4 0L-24 -20L-16 0L-24 20Z", e.c[(i + 1) % 3]));
          shape(g, "M-30 0C-10 -26 24 -22 38 0C24 22 -10 26 -30 0Z", e.c[i % 3]);
          shape(g, "M4 -19C8 -8 8 8 4 19", null, "rgba(255,255,255,.6)", 4);
          (dot(g, 24, -5, 4.5, "#fff"), dot(g, 25, -5, 2.4, "#111"));
        });
      }
      for (let i = 0; i < 30; i++) {
        let k = (t * 0.4 + r(i + 50)) % 1;
        hoop(g, r(i + 70) * W + Math.sin(t * 3 + i) * u, H * (1 - k), u * (0.5 + r(i) * 1), "rgba(255,255,255,.6)", u * 0.15);
      }
    },
  },
  leaves: {
    w: "leaf leaves autumn october november forest woods tree trees 가을 단풍 낙엽 나무",
    d: 4.4,
    draw(g, t, e) {
      let { W, H, u, r } = e;
      for (let i = 0; i < 44; i++) {
        let k = t / 4.4 + r(i) * 0.5 - 0.15,
          x = r(i + 20) * W * 1.2 - W * 0.1 + Math.sin(t * 1.8 + i) * u * 7;
        k > -0.1 &&
          at(
            g,
            x,
            -u * 8 + k * H * 1.25,
            Math.sin(t * 2 + i) * 1.1 + i,
            [u * 0.075 * (0.7 + r(i + 4)), u * 0.075 * Math.cos(t * 2.4 + i)],
            () => (
              shape(
                g,
                "M0 34C-4 20 -30 16 -26 -4C-18 0 -14 -2 -14 -8C-12 -24 -4 -28 0 -40C4 -28 12 -24 14 -8C14 -2 18 0 26 -4C30 16 4 20 0 34Z",
                ["#ff8a2b", "#e2502a", "#ffc13d", "#b8461f"][i % 4],
              ),
              shape(g, "M0 46V-26", null, "rgba(70,20,0,.5)", 2)
            ),
          );
      }
    },
  },
  idea: {
    w: "idea ideas genius brain brains think thinking smart lightbulb realize 생각",
    d: 2.6,
    draw(g, t, e) {
      let { W, H, u } = e,
        k = eBack(seg(t, 0, 0.4)),
        on = t > 0.5 && !(t > 0.6 && t < 0.68),
        x = W / 2,
        y = H * 0.2;
      on &&
        (soft(g, x, y, u * 42, "255,226,120", 0.7),
        [...Array(12)].forEach((_, i) => {
          let a = (i / 12) * TAU + t * 0.5,
            l = u * (3 + Math.sin(t * 9 + i) * 1.2);
          trace(
            g,
            [
              [x + Math.cos(a) * u * 14, y + Math.sin(a) * u * 14],
              [x + Math.cos(a) * (u * 14 + l), y + Math.sin(a) * (u * 14 + l)],
            ],
            "#ffe27a",
            u * 0.7,
          );
        }));
      at(g, x, y, Math.sin(t * 9) * 0.12 * (1 - seg(t, 0, 1)), k * u * 0.11, () => {
        shape(
          g,
          "M-22 44C-24 24 -62 8 -62 -34C-62 -72 -34 -94 0 -94C34 -94 62 -72 62 -34C62 8 24 24 22 44Z",
          on ? "#fff0a8" : "rgba(210,220,235,.5)",
          "#fff",
          5,
        );
        shape(g, "M-14 42L-20 -18L-6 -4L6 -20L18 -4L20 -18L14 42", null, on ? "#ff9d1f" : "#889", 5);
        shape(g, "M-22 50H22V60H-22Z M-20 66H20V76H-20Z M-10 80H10V88H-10Z", "#aab2c0");
      });
    },
  },
  trophy: {
    w: "win winner winning winners wins champion champions trophy medal victory victorious legend legendary first-place 승리",
    d: 3.2,
    cls: "swell",
    dur: 1400,
    draw(g, t, e) {
      let { W, H, u, r } = e,
        k = eBack(seg(t, 0, 0.55));
      at(g, W / 2, H * 0.36, 0, 1, () => {
        g.globalAlpha = 0.35;
        for (let i = 0; i < 14; i++) {
          let a = (i / 14) * TAU + t * 0.4;
          (g.beginPath(),
            g.moveTo(0, 0),
            g.lineTo(Math.cos(a) * W, Math.sin(a) * W),
            g.lineTo(Math.cos(a + 0.16) * W, Math.sin(a + 0.16) * W),
            (g.fillStyle = "#ffd76a"),
            g.fill());
        }
        g.globalAlpha = 1;
      });
      at(g, W / 2, H * 0.36, Math.sin(t * 3) * 0.06, k * u * 0.19, () => {
        shape(g, "M-44 -70C-84 -72 -84 -14 -34 -8M44 -70C84 -72 84 -14 34 -8", null, "#d9a22a", 11);
        shape(g, "M-50 -84H50C50 -30 38 4 8 12V38H26V52H40V70H-40V52H-26V38H-8V12C-38 4 -50 -30 -50 -84Z", "#ffc93c");
        shape(g, "M-38 -76H-22C-22 -34 -18 -12 -8 0C-28 -8 -38 -34 -38 -76Z", "rgba(255,255,255,.55)");
        shape(g, "M0 -66L7 -48L26 -47L11 -35L16 -16L0 -27L-16 -16L-11 -35L-26 -47L-7 -48Z", "#fff7d6");
      });
      for (let i = 0; i < 90; i++) {
        let s = i % 2 ? 1 : -1,
          q = t - 0.3;
        q > 0 &&
          at(
            g,
            W / 2 + s * (W * 0.5 - q * W * (0.12 + r(i) * 0.4)),
            H * 0.95 - q * H * (0.9 + r(i + 9) * 0.6) + q * q * H * 0.48,
            t * 7 + i,
            1,
            () => (
              (g.fillStyle = ["#ff3b8d", "#ffd23f", "#2de2c8", "#7b5cff"][i % 4]),
              g.fillRect(-u * 0.7, -u * 0.35, u * 1.4, u * 0.7 * Math.cos(t * 9 + i))
            ),
          );
      }
    },
  },
  cheers: {
    w: "cheers toast wine beer whiskey vodka tequila drunk tipsy bottle bottles liquor drinks 건배 술 소주",
    d: 3,
    cls: "swell",
    dur: 1400,
    draw(g, t, e) {
      let { W, H, u, r } = e,
        k = eOut(seg(t, 0, 0.45)),
        hit = seg(t, 0.45, 0.6);
      [-1, 1].forEach((s) =>
        at(
          g,
          W / 2 + s * (u * 10.5 + (1 - k) * W * 0.5 + (hit ? Math.sin(hit * Math.PI) * u : 0)),
          H * 0.8,
          s * -0.24 + Math.sin(t * 2) * 0.03,
          [s * u * 0.13, u * 0.13],
          () => {
            shape(
              g,
              "M-34 -86H34L30 -20C28 6 10 12 4 14V62H26V72H-26V62H-4V14C-10 12 -28 6 -30 -20Z",
              "rgba(255,255,255,.28)",
              "rgba(255,255,255,.9)",
              3,
            );
            shape(g, "M-32 -58C-14 -66 14 -50 32 -58L30 -20C28 4 12 9 0 10C-12 9 -28 4 -30 -20Z", s > 0 ? "#ffcf5a" : "#c8204a");
          },
        ),
      );
      t > 0.5 &&
        [...Array(44)].forEach((_, i) => {
          let q = t - 0.5,
            a = -Math.PI / 2 + (r(i) - 0.5) * 2.2,
            v = u * (32 + r(i + 5) * 46);
          soft(
            g,
            W / 2 + Math.cos(a) * v * q,
            H * 0.68 + Math.sin(a) * v * q + q * q * u * 60,
            u * 1,
            i % 2 ? "255,214,110" : "255,120,150",
            1 - seg(q, 0.4, 1.6),
          );
        });
    },
  },
  cake: {
    w: "birthday cake candle candles birth 생일 케이크",
    d: 3.6,
    draw(g, t, e) {
      let { W, H, u, r } = e,
        k = eBack(seg(t, 0, 0.6));
      at(g, W / 2, H * 0.92, 0, [k * u * 0.17, k * u * 0.17], () => {
        (box(g, -92, -46, 184, 46, 6, "#ff9ec4"),
          box(g, -66, -88, 132, 44, 6, "#fff3e2"),
          shape(
            g,
            "M-92 -44Q-80 -20 -66 -44Q-52 -14 -38 -44Q-22 -22 -8 -44Q8 -12 24 -44Q38 -22 52 -44Q66 -16 78 -44Q86 -28 92 -44Z M-66 -86Q-54 -66 -42 -86Q-28 -62 -14 -86Q2 -66 16 -86Q30 -62 44 -86Q56 -70 66 -86Z",
            "#ff5c96",
          ));
        [-44, -22, 0, 22, 44].forEach((x, i) => {
          (box(g, x - 4, -116, 8, 30, 2, ["#7b5cff", "#2de2c8", "#ffd23f"][i % 3]),
            soft(g, x, -126, 24, "255,190,80", 0.7),
            at(g, x, -117, Math.sin(t * 11 + i) * 0.14, [1, 1 + Math.sin(t * 17 + i) * 0.16], () =>
              shape(g, "M0 0C-8 -6 -5 -14 0 -22C5 -14 8 -6 0 0Z", "#ffb02e"),
            ));
        });
      });
      for (let i = 0; i < 50; i++)
        at(
          g,
          r(i) * W,
          ((r(i + 9) + t * 0.26) % 1) * H,
          t * 3 + i,
          1,
          () => ((g.fillStyle = ["#ff3b8d", "#ffd23f", "#2de2c8", "#7b5cff"][i % 4]), g.fillRect(-u * 0.6, -u * 0.3, u * 1.2, u * 0.6)),
        );
    },
  },
  coffee: {
    w: "coffee espresso latte tea cafe caffeine mug 커피",
    d: 3.6,
    draw(g, t, e) {
      let { W, H, u } = e,
        k = eOut(seg(t, 0, 0.6)),
        y = H * (1.12 - 0.24 * k);
      for (let i = 0; i < 3; i++)
        for (let q = 0; q < 26; q++) {
          let f = q / 26;
          soft(
            g,
            W / 2 + (i - 1) * u * 5 + Math.sin(f * 7 - t * 3 + i) * u * (1 + f * 4),
            y - u * 12 - f * u * 46 * seg(t, 0.4, 1.6),
            u * (2 + f * 3.6),
            "255,255,255",
            0.2 * (1 - f),
          );
        }
      at(g, W / 2, y, 0, u * 0.17, () => {
        shape(g, "M58 -46C98 -52 98 12 48 10", null, "#fff", 12);
        shape(g, "M-62 -66H62C62 -10 54 36 28 42H-28C-54 36 -62 -10 -62 -66Z", "#fff");
        shape(g, "M34 -60H50C50 -10 44 24 28 34C38 4 36 -20 34 -60Z", "rgba(0,0,0,.1)");
        (g.beginPath(),
          g.ellipse(0, -66, 62, 11, 0, 0, TAU),
          (g.fillStyle = "#e9e4da"),
          g.fill(),
          g.beginPath(),
          g.ellipse(0, -65, 54, 8, 0, 0, TAU),
          (g.fillStyle = "#5a3018"),
          g.fill());
        at(g, 0, -8, 0, 0.62, () => shape(g, HEART, e.c[0]));
      });
    },
  },
  door: {
    w: "door doors unlock unlocked key keys gate gates open opening opened 열쇠 문을",
    d: 3.4,
    draw(g, t, e) {
      let { W, H, u, r } = e,
        o = eOut(seg(t, 0.5, 1.6)) * (1 - eIn(seg(t, 2.9, 3.4))),
        x = W / 2,
        h = u * 62,
        w = u * 34,
        y = H * 0.92;
      (g.beginPath(),
        g.moveTo(x - (w / 2) * o, y - h),
        g.lineTo(x + (w / 2) * o, y - h),
        g.lineTo(x + w * 2.6 * o, H * 1.1),
        g.lineTo(x - w * 2.6 * o, H * 1.1),
        (g.fillStyle = "rgba(255,240,190,.22)"),
        g.fill());
      (box(g, x - w / 2 - u * 2, y - h - u * 2, w + u * 4, h + u * 2, 4, "#2a1c14"),
        box(g, x - w / 2, y - h, w, h, 2, "#fff4cf"),
        soft(g, x, y - h / 2, u * 52 * o, "255,240,190", 0.8));
      [-1, 1].forEach((s) =>
        at(g, x + (s * w) / 2, y - h, 0, [s * (1 - o * 0.86), 1], () => {
          (box(g, -w / 2, 0, w / 2, h, 1, s > 0 ? "#6f4526" : "#7c4e2c"),
            box(g, -w / 2 + u * 2, u * 4, w / 2 - u * 4, h * 0.4, 2, "rgba(0,0,0,.2)"),
            box(g, -w / 2 + u * 2, h * 0.52, w / 2 - u * 4, h * 0.4, 2, "rgba(0,0,0,.2)"),
            dot(g, -w / 2 + u * 1.4, h * 0.49, u * 0.9, "#e9bd4a"));
        }),
      );
      for (let i = 0; i < 30; i++)
        soft(g, x + (r(i) - 0.5) * w * (1 + t), y - r(i + 8) * h - ((t * 10 + i) % 9) * u * 0.5, u * 0.6, "255,240,190", o * 0.8);
    },
  },
  magic: {
    w: "magic magical spell spells wizard sorcery enchanted enchant abracadabra wand mystic 마법",
    d: 3.2,
    cls: "swell",
    dur: 2000,
    draw(g, t, e) {
      let { W, H, u, r } = e,
        P = (T) => {
          let k = seg(T, 0, 2.1);
          return [W * (0.1 + 0.8 * k), H * (0.5 - Math.sin(k * TAU * 1.25) * 0.32)];
        };
      g.globalCompositeOperation = "lighter";
      for (let i = 0; i < 190; i++) {
        let b = (i / 190) * 2.1;
        if (b > t) break;
        let [x, y] = P(b),
          a = t - b,
          f = 1 - seg(a, 0.2, 1.1 + r(i) * 0.8);
        soft(
          g,
          x + (r(i) - 0.5) * u * 15 * a,
          y + (r(i + 7) - 0.5) * u * 10 * a + a * a * u * 9,
          u * (1.5 * f),
          ["255,225,130", "190,150,255", "130,220,255"][i % 3],
          f,
        );
      }
      g.globalCompositeOperation = "source-over";
      let [x, y] = P(t);
      t < 2.4 &&
        at(g, x, y, 0.75 + Math.sin(t * 7) * 0.2, u * 0.12, () => {
          shape(g, "M0 0L6 6L-54 108L-66 102Z", "#1a1420", "#fff", 1.5);
          shape(g, "M0 0L6 6L-4 24L-13 19Z", "#fff");
          shape(g, "M0 -28L6 -8L26 -6L10 7L16 27L0 15L-16 27L-10 7L-26 -6L-6 -8Z", "#ffe27a");
        });
    },
  },
  skull: {
    w: "dead death die dying died skull skulls skeleton bones bone grave graveyard zombie zombies reaper 해골 죽음",
    d: 2.9,
    draw(g, t, e) {
      let { W, H, u } = e,
        k = eBack(seg(t, 0, 0.45)),
        jaw = Math.abs(Math.sin(t * 11)) * 11 * seg(t, 0.4, 0.6) * (1 - seg(t, 2, 2.3));
      g.globalAlpha = 0.62;
      at(g, W / 2, H * 0.48, Math.sin(t * 5) * 0.06, k * u * 0.36, () => {
        shape(g, "M-34 44H34V62C24 72 -24 72 -34 62Z".replace(/44H/, "44H"), null);
        at(g, 0, jaw, 0, 1, () => {
          shape(g, "M-40 40C-38 72 -24 80 0 80C24 80 38 72 40 40L28 46H-28Z", "#ddd6c4");
          for (let i = -3; i < 4; i++) box(g, i * 8 - 3, 45, 6, 10, 2, "#fff");
        });
        shape(g, "M-70 -20C-70 -66 -38 -88 0 -88C38 -88 70 -66 70 -20C70 6 58 18 46 26V44H-46V26C-58 18 -70 6 -70 -20Z", "#f1ecdd");
        (dot(g, -28, -10, 19, "#141018"),
          dot(g, 28, -10, 19, "#141018"),
          dot(g, -28 + Math.sin(t * 2) * 6, -10, 5, "#ff3b4d"),
          dot(g, 28 + Math.sin(t * 2) * 6, -10, 5, "#ff3b4d"));
        shape(g, "M0 8L-9 26H9Z", "#141018");
        for (let i = -4; i < 5; i++)
          trace(
            g,
            [
              [i * 8, 34],
              [i * 8, 44],
            ],
            "#8d8674",
            2,
          );
      });
      g.globalAlpha = 1;
    },
  },
  eyes: {
    w: "eyes eye watching stare staring stares blink vision 눈빛 시선",
    d: 3.2,
    draw(g, t, e) {
      let { W, H, u } = e,
        bl = Math.min(
          eOut(seg(t, 0, 0.4)),
          t > 1.5 && t < 1.8 ? Math.abs(Math.cos(((t - 1.5) / 0.3) * Math.PI)) : 1,
          1 - eIn(seg(t, 2.8, 3.2)),
        ),
        lx = Math.sin(t * 2.3) * u * 5;
      [-1, 1].forEach((s) =>
        at(g, W / 2 + s * W * 0.2, H * 0.48, 0, 1, () => {
          let a = u * 21,
            b = u * 13 * bl + 0.1;
          g.save();
          (g.beginPath(),
            g.moveTo(-a, 0),
            g.quadraticCurveTo(0, -b * 2, a, 0),
            g.quadraticCurveTo(0, b * 2, -a, 0),
            g.closePath(),
            (g.globalAlpha = 0.8),
            (g.fillStyle = "#f7f5f0"),
            g.fill(),
            g.clip());
          let ir = g.createRadialGradient(lx, 0, u * 2, lx, 0, u * 9);
          (ir.addColorStop(0, e.c[1]), ir.addColorStop(0.75, e.c[0]), ir.addColorStop(1, "#141018"));
          (dot(g, lx, 0, u * 9, ir), dot(g, lx, 0, u * 4.2, "#08070c"), dot(g, lx - u * 2.6, -u * 2.8, u * 1.6, "#fff"));
          g.restore();
          (g.beginPath(),
            g.moveTo(-a, 0),
            g.quadraticCurveTo(0, -b * 2, a, 0),
            (g.strokeStyle = "#0b0910"),
            (g.lineWidth = u * 1.3),
            g.stroke());
          for (let i = -4; i < 5; i++) {
            let q = i / 5,
              y = -b * (1 - q * q);
            trace(
              g,
              [
                [q * a, y],
                [q * a * 1.22, y - u * 4.2 * bl],
              ],
              "#0b0910",
              u * 0.6,
            );
          }
        }),
      );
    },
  },
  smile: {
    w: "smile smiles smiling happy happiness laugh laughing laughter haha joy grin giggle 웃어 미소 행복",
    d: 2.6,
    cls: "swell",
    dur: 1400,
    draw(g, t, e) {
      let { W, H, u, r } = e;
      for (let i = 0; i < 9; i++) {
        let s = r(i) * 0.5,
          k = eBack(seg(t, s, s + 0.4)),
          x = W * (0.08 + ((i * 0.105) % 0.9)),
          y = H * (i % 2 ? 0.8 : 0.17) + Math.sin(t * 4 + i) * u * 1.6,
          R = u * (5 + r(i + 4) * 3.4);
        k > 0 &&
          at(g, x, y, Math.sin(t * 5 + i) * 0.25, (k * R) / 50, () => {
            (dot(g, 0, 0, 50, "#ffd43a"),
              soft(g, -14, -18, 30, "255,255,255", 0.5),
              dot(g, -17, -10, 6.5, "#3a2608"),
              dot(g, 17, -10, 6.5, "#3a2608"),
              shape(g, "M-28 8C-24 36 24 36 28 8Z", "#7a1f2a"),
              shape(g, "M-26 10H26L24 17H-24Z", "#fff"));
          });
      }
    },
  },
  rainbow: {
    w: "rainbow rainbows colors colorful colour colours prism spectrum 무지개",
    d: 3.6,
    cls: "rainbow",
    dur: 2200,
    draw(g, t, e) {
      let { W, H, u } = e,
        k = eOut(seg(t, 0, 1.3));
      ((g.globalAlpha = 0.72), (g.lineCap = "butt"));
      ["#ff3b4d", "#ff9a2e", "#ffe03a", "#3fdc6c", "#38a5ff", "#7b5cff", "#d45cff"].forEach(
        (c, i) => (
          g.beginPath(),
          g.arc(W / 2, H * 1.02, u * (88 - i * 5), Math.PI, Math.PI + Math.PI * k),
          (g.strokeStyle = c),
          (g.lineWidth = u * 5.1),
          g.stroke()
        ),
      );
      g.globalAlpha = 1;
      [0, W].forEach(
        (s, j) =>
          (j ? k > 0.95 : 1) &&
          [0, 1, 2, 3].forEach((i) => soft(g, W / 2 + (j ? 1 : -1) * u * 72 + (i - 1.5) * u * 9, H * 0.94, u * 12, "255,255,255", 0.85)),
      );
    },
  },
  sunrise: {
    w: "sunrise sunset dawn horizon dusk morning 아침 노을 새벽",
    d: 4.4,
    draw(g, t, e) {
      let { W, H, u } = e,
        k = eOut(seg(t, 0, 2.2)),
        y = H * (1.12 - 0.5 * k),
        sky = g.createLinearGradient(0, 0, 0, H);
      (sky.addColorStop(0, "rgba(90,40,120,0)"),
        sky.addColorStop(0.55, `rgba(255,110,90,${0.4 * k})`),
        sky.addColorStop(1, `rgba(255,190,90,${0.65 * k})`),
        (g.fillStyle = sky),
        g.fillRect(0, 0, W, H));
      at(g, W / 2, y, t * 0.12, 1, () => {
        g.globalAlpha = 0.18 * k;
        for (let i = 0; i < 18; i++) {
          let a = (i / 18) * TAU;
          (g.beginPath(),
            g.moveTo(0, 0),
            g.lineTo(Math.cos(a) * W, Math.sin(a) * W),
            g.lineTo(Math.cos(a + 0.15) * W, Math.sin(a + 0.15) * W),
            (g.fillStyle = "#fff1b0"),
            g.fill());
        }
        g.globalAlpha = 1;
      });
      (soft(g, W / 2, y, u * 48, "255,200,110", 0.8), dot(g, W / 2, y, u * 17, "#fff0b8"));
      ((g.fillStyle = "rgba(30,20,60,.72)"), g.fillRect(0, H * 0.82, W, H));
      for (let i = 0; i < 12; i++) {
        let w = u * (30 - i * 1.4) * (0.7 + 0.3 * Math.sin(t * 3 + i * 1.7));
        box(g, W / 2 - w / 2, H * (0.83 + i * 0.013), w, u * 0.5, u * 0.3, `rgba(255,214,130,${0.75 * k})`);
      }
    },
  },
  skyline: {
    w: "city cities downtown tokyo york seoul angeles london miami brooklyn skyline skyscraper streets 서울 도시",
    d: 4,
    draw(g, t, e) {
      let { W, H, u, r } = e,
        x = 0;
      for (let i = 0; x < W; i++) {
        let w = u * (6 + r(i) * 8),
          h = H * (0.16 + r(i + 40) * 0.34) * eBack(seg(t, r(i) * 0.4, 0.8 + r(i) * 0.4)) * (1 - eIn(seg(t, 3.5, 4)));
        ((g.fillStyle = i % 2 ? "#0d0f1c" : "#151831"),
          g.fillRect(x, H - h, w + 1, h),
          (g.fillStyle = e.c[i % 3]),
          g.fillRect(x, H - h, w, u * 0.4));
        for (let a = u; a < w - u; a += u * 2)
          for (let b = u * 2; b < h - u; b += u * 2.6) {
            let q = r(i * 97 + Math.floor(a * 3) + Math.floor(b));
            q > 0.5 &&
              Math.sin(t * 2 + q * 60) > -0.8 &&
              ((g.fillStyle = q > 0.85 ? e.c[0] : "#ffdf9a"), g.fillRect(x + a, H - h + b, u, u * 1.3));
          }
        x += w;
      }
    },
  },
  jail: {
    w: "prison jail cage caged chains chain chained prisoner cell handcuffs arrested 감옥",
    d: 3,
    front: 1,
    shake: 0.4,
    draw(g, t, e) {
      let { W, H, u } = e,
        d = (i) => {
          let k = seg(t, i * 0.025, 0.3 + i * 0.025),
            up = eIn(seg(t, 2.4, 3));
          return -H * (1 - (k < 1 ? k * k : 1)) - up * H;
        };
      for (let i = 0; i < 11; i++) {
        let x = ((i + 0.5) / 11) * W,
          y = d(i),
          f = g.createLinearGradient(x - u, 0, x + u, 0);
        (f.addColorStop(0, "#2b2e38"),
          f.addColorStop(0.4, "#9aa2b2"),
          f.addColorStop(1, "#23252e"),
          (g.fillStyle = f),
          g.fillRect(x - u * 0.9, y, u * 1.8, H));
      }
      [0.12, 0.86].forEach((p) => box(g, 0, d(10) + H * p, W, u * 2.4, 0, "#4a4f5e"));
    },
  },
  balloon: {
    w: "balloon balloons carnival circus fair 풍선",
    d: 4,
    draw(g, t, e) {
      let { W, H, u, r } = e;
      for (let i = 0; i < 17; i++) {
        let x = r(i) * W + Math.sin(t * 1.5 + i) * u * 3,
          y = H * (1.15 + r(i + 7) * 0.4) - (t / 4) * H * 1.7,
          s = u * (0.1 + r(i + 3) * 0.06);
        at(g, x, y, Math.sin(t * 1.5 + i) * 0.12, s, () => {
          (shape(g, "M0 46Q12 80 -4 110T4 170", null, "rgba(255,255,255,.6)", 2),
            shape(
              g,
              "M0 40C-44 14 -40 -48 0 -48C40 -48 44 14 0 40L6 48H-6Z",
              ["#ff3b6b", "#ffc93c", "#2de2c8", "#7b5cff", "#38a5ff"][i % 5],
            ),
            shape(g, "M-22 -10C-24 -26 -16 -36 -6 -38C-14 -30 -18 -22 -16 -10Z", "rgba(255,255,255,.6)"));
        });
      }
    },
  },
  puzzle: {
    w: "puzzle puzzles pieces piece solve maze riddle 퍼즐 조각",
    d: 3.2,
    draw(g, t, e) {
      let { W, H, u, r } = e,
        P = "M-30 -30H-9C-16 -46 16 -46 9 -30H30V-9C46 -16 46 16 30 9V30H9C16 14 -16 14 -9 30H-30V9C-14 16 -14 -16 -30 -9Z";
      for (let i = 0; i < 24; i++) {
        let c = i % 8,
          q = Math.floor(i / 8),
          k = eBack(seg(t, r(i) * 0.7, 0.75 + r(i) * 0.7)),
          f = eIn(seg(t, 2.5, 3.2)),
          a = r(i + 9) * TAU,
          s = u * 0.3,
          tx = W / 2 + (c - 3.5) * 60 * s,
          ty = H / 2 + (q - 1) * 60 * s;
        ((g.globalAlpha = 0.55 * Math.min(1, k)),
          at(g, tx + Math.cos(a) * W * 0.7 * (1 - k + f), ty + Math.sin(a) * W * 0.7 * (1 - k + f), (1 - k + f) * 5, s, () =>
            shape(g, P, e.c[(c + q) % 3], "rgba(0,0,0,.45)", 2),
          ),
          (g.globalAlpha = 1));
      }
    },
  },
  noise: {
    w: "noise signal broadcast disconnected offline glitching frequency antenna interference 신호 노이즈",
    d: 1.6,
    front: 1,
    cls: "zap",
    dur: 1300,
    draw(g, t, e) {
      let { W, H, u } = e;
      for (let i = 0; i < 420; i++) {
        let b = Math.random();
        ((g.fillStyle = `rgba(${b > 0.5 ? "255,255,255" : "0,0,0"},${0.12 + b * 0.25})`),
          g.fillRect(Math.random() * W, Math.random() * H, u * (1 + Math.random() * 13), u * 0.35));
      }
      for (let i = 0; i < 4; i++) {
        let y = Math.random() * H,
          h = u * (1 + Math.random() * 6);
        ((g.fillStyle = ["rgba(255,0,90,.22)", "rgba(0,230,255,.22)"][i % 2]), g.fillRect(0, y, W, h));
      }
    },
  },
  blood: {
    w: "blood bloody bleed bleeding bled vampire vampires bite wound wounds scar scars 피가 상처",
    d: 4,
    front: 1,
    draw(g, t, e) {
      let { W, H, u, r } = e,
        n = 42;
      ((g.globalAlpha = 0.92), g.beginPath(), g.moveTo(0, 0));
      for (let i = 0; i < n; i++) {
        let x = (i / n) * W,
          w = W / n,
          big = r(i) > 0.68,
          L = u * (3 + r(i + 9) * 6 + (big ? 20 * r(i + 30) + 9 : 0)) * eOut(seg(t, r(i) * 0.5, 2.6 + r(i)));
        (g.lineTo(x, u * 2 * seg(t, 0, 0.4)),
          g.bezierCurveTo(x + w * 0.2, u * 2, x + w * 0.05, L, x + w * 0.5, L),
          g.bezierCurveTo(x + w * 0.95, L, x + w * 0.8, u * 2, x + w, u * 2 * seg(t, 0, 0.4)));
      }
      (g.lineTo(W, 0), g.closePath());
      let f = g.createLinearGradient(0, 0, 0, H * 0.4);
      (f.addColorStop(0, "#5a0010"), f.addColorStop(1, "#d0122e"), (g.fillStyle = f), g.fill(), (g.globalAlpha = 1));
    },
  },
  cupid: {
    w: "arrow arrows cupid valentine valentines soulmate 큐피드",
    d: 2.9,
    draw(g, t, e) {
      let { W, H, u, r } = e,
        hit = seg(t, 0.55, 0.62),
        b = 1 + (hit ? Math.exp(-(t - 0.6) * 3) * Math.sin((t - 0.6) * 22) * 0.18 : Math.sin(t * 9) * 0.03),
        k = seg(t, 0.15, 0.6);
      ((g.globalAlpha = 0.75),
        at(
          g,
          W / 2,
          H * 0.47,
          0,
          eBack(seg(t, 0, 0.4)) * b * u * 0.72,
          () => (shape(g, HEART, "#ff3b6b"), shape(g, "M-26 -8C-26 -20 -18 -24 -12 -23", null, "rgba(255,255,255,.7)", 4)),
        ),
        (g.globalAlpha = 1));
      let x = -W * 0.2 + W * 0.7 * k;
      at(g, x, H * (0.62 - 0.15 * k), -0.2, u * 0.32, () => {
        (trace(
          g,
          [
            [-86, 0],
            [66, 0],
          ],
          "#ffd76a",
          4,
        ),
          shape(g, "M62 -9L88 0L62 9Z", "#fff"),
          shape(g, "M-86 0L-104 -13L-88 -13L-70 0L-88 13L-104 13Z", "#fff"));
      });
      hit &&
        [...Array(26)].forEach((_, i) => {
          let a = r(i) * TAU,
            q = eOut(seg(t, 0.6, 2)),
            d = u * 48 * r(i + 9) * q;
          ((g.globalAlpha = 1 - seg(t, 1.2, 2.4)),
            at(g, W / 2 + Math.cos(a) * d, H * 0.47 + Math.sin(a) * d - q * u * 6, 0, u * 0.055, () => shape(g, HEART, "#ff8fb0")),
            (g.globalAlpha = 1));
        });
    },
  },
  ring: {
    w: "wedding marry married marriage bride groom propose proposal engaged vows wife husband 결혼 반지",
    d: 3.2,
    draw(g, t, e) {
      let { W, H, u, r } = e,
        k = eBack(seg(t, 0, 0.6));
      g.globalAlpha = 0.9;
      at(g, W / 2, H * 0.52, 0, [k * u * 0.32 * (0.75 + 0.25 * Math.cos(t * 2)), k * u * 0.32], () => {
        (hoop(g, 0, 22, 52, "#d9a22a", 13),
          hoop(g, 0, 22, 54, "#ffe9a0", 4),
          shape(g, "M-34 -52L-18 -72H18L34 -52L0 -20Z", "#d6f4ff"),
          shape(g, "M-34 -52H34M-18 -72L-10 -52L0 -20L10 -52L18 -72M-10 -52L0 -72L10 -52", null, "#7fc4e8", 2));
      });
      g.globalAlpha = 1;
      for (let i = 0; i < 9; i++) {
        let q = (t * 1.1 + r(i)) % 1,
          x = W / 2 + (r(i + 4) - 0.5) * u * 40,
          y = H * 0.34 + (r(i + 8) - 0.5) * u * 24;
        at(g, x, y, q, Math.sin(q * Math.PI) * u * 0.14, () => shape(g, "M0 -26L4 -4L26 0L4 4L0 26L-4 4L-26 0L-4 -4Z", "#fff"));
      }
    },
  },
  flood: {
    w: "drown drowning drowned underwater sink sinking sank flood flooding submarine 물속",
    d: 4.4,
    front: 1,
    cls: "swell",
    dur: 3600,
    draw(g, t, e) {
      let { W, H, u, r } = e,
        y = H * (1.05 - 0.95 * eOut(seg(t, 0, 1.8)) + 1.0 * eIn(seg(t, 3.2, 4.4)));
      [
        ["rgba(40,140,220,.26)", 1.8, 0],
        ["rgba(16,80,170,.3)", 2.6, u * 2],
      ].forEach(([c, s, o]) => {
        (g.beginPath(), g.moveTo(0, H));
        for (let x = 0; x <= W + 24; x += 24) g.lineTo(x, y + o + Math.sin(x / (u * 11) + t * s) * u * 1.8);
        (g.lineTo(W, H), (g.fillStyle = c), g.fill());
      });
      for (let i = 0; i < 44; i++) {
        let k = (t * (0.25 + r(i) * 0.3) + r(i + 9)) % 1,
          by = H - k * (H - y);
        by > y + u * 3 &&
          hoop(g, r(i + 40) * W + Math.sin(t * 4 + i) * u, by, u * (0.5 + r(i + 3) * 1.5), "rgba(255,255,255,.65)", u * 0.18);
      }
    },
  },
  crowd: {
    w: "clap clapping crowd crowds concert audience applause hands everybody fans 박수 소리질러 손을",
    d: 3.8,
    front: 1,
    cls: "swell",
    dur: 1600,
    draw(g, t, e) {
      let { W, H, u, r } = e,
        up = eOut(seg(t, 0, 0.5)) * (1 - eIn(seg(t, 3.3, 3.8)));
      for (let i = 0; i < 34; i++) {
        let x = (i / 33) * W,
          h = u * (13 + r(i) * 15) * up,
          b = Math.abs(Math.sin(t * 6 + r(i + 5) * 1.5)) * u * 3;
        (dot(g, x, H - h * 0.32 - b * 0.4, u * 3.4, "#07060c"),
          at(g, x + u * 3.2, H - h - b, Math.sin(t * 3 + i) * 0.25, u * 0.075, () =>
            shape(
              g,
              "M-13 200L-11 24C-24 10 -28 -4 -26 -14L-17 -13L-13 0L-13 -34H-6L-4 -6L-2 -42H6L7 -6L11 -36H18L16 -2L21 -20L27 -17C25 4 20 16 13 24L15 200Z",
              "#07060c",
            ),
          ));
      }
    },
  },
  mic: {
    w: "mic microphone spotlight singer karaoke rapper freestyle encore perform 마이크 무대",
    d: 3.2,
    draw(g, t, e) {
      let { W, H, u } = e,
        k = eBack(seg(t, 0, 0.6));
      [-1, 1].forEach((s) => {
        let a = Math.PI / 2 + s * (0.28 + Math.sin(t * 1.6) * 0.12),
          x = W / 2 - s * W * -0.3;
        (g.beginPath(),
          g.moveTo(x, -u * 4),
          g.lineTo(x + Math.cos(a + 0.13) * H * 1.5, Math.sin(a + 0.13) * H * 1.5),
          g.lineTo(x + Math.cos(a - 0.13) * H * 1.5, Math.sin(a - 0.13) * H * 1.5),
          (g.fillStyle = "rgba(255,246,210,.32)"),
          g.fill());
      });
      at(g, W * 0.86, H * (1.2 - 0.52 * k), 0.28 + Math.sin(t * 5) * 0.05, u * 0.34, () => {
        (shape(g, "M-13 -18L-9 120H9L13 -18Z", "#23252e", "#5a6070", 2),
          box(g, -18, -26, 36, 12, 4, e.c[0]),
          dot(g, 0, -50, 28, "#aab2c0"));
        for (let i = -2; i < 3; i++)
          (trace(
            g,
            [
              [i * 10, -50 - Math.sqrt(784 - i * i * 100)],
              [i * 10, -50 + Math.sqrt(784 - i * i * 100)],
            ],
            "#5a6070",
            2,
          ),
            trace(
              g,
              [
                [-Math.sqrt(784 - i * i * 100), -50 + i * 10],
                [Math.sqrt(784 - i * i * 100), -50 + i * 10],
              ],
              "#5a6070",
              2,
            ));
      });
    },
  },
  flag: {
    w: "race raced racer finish checkered nascar formula drift drifting turbo nitro 레이스",
    d: 3,
    draw(g, t, e) {
      let { W, H, u } = e,
        a = eOut(seg(t, 0, 0.4)) * (1 - eIn(seg(t, 2.5, 3)));
      g.globalAlpha = 0.5 * a;
      let n = 24,
        m = 9,
        cw = W / n,
        ch = u * 7;
      for (let i = 0; i < n; i++)
        for (let j = 0; j < m; j++) {
          let y = H * 0.18 + j * ch + Math.sin(i * 0.45 - t * 7) * u * 3.4,
            sh = 0.72 + 0.28 * Math.cos(i * 0.45 - t * 7),
            v = Math.round(((i + j) % 2 ? 250 : 18) * sh);
          ((g.fillStyle = `rgb(${v},${v},${v})`), g.fillRect(i * cw, y, cw + 1, ch + 1));
        }
      g.globalAlpha = 1;
    },
  },
  bills: {
    w: "dollar dollars bucks bills bill paid pay paycheck payday broke bank wealth wealthy cheque treasure 돈이 돈을",
    d: 4,
    draw(g, t, e) {
      let { W, H, u, r } = e;
      for (let i = 0; i < 40; i++) {
        let k = t / 4 + r(i) * 0.55 - 0.2;
        k > -0.1 &&
          at(
            g,
            r(i + 20) * W + Math.sin(t * 2.2 + i) * u * 6,
            -u * 8 + k * H * 1.35,
            Math.sin(t * 2 + i) * 0.7,
            [u * 0.11, u * 0.11 * Math.cos(t * 3.4 + i)],
            () => {
              (box(g, -52, -24, 104, 48, 3, "#5fae6e"),
                box(g, -46, -18, 92, 36, 2, "#8fd49b"),
                dot(g, 0, 0, 14, "#5fae6e"),
                (g.fillStyle = "#e9ffe9"),
                (g.font = "900 22px Georgia"),
                (g.textAlign = "center"),
                g.fillText("$", 0, 8));
            },
          );
      }
    },
  },
  zzz: {
    w: "tired sleepy insomnia yawn nap asleep pillow bed bedtime exhausted 졸려 피곤 잠이",
    d: 3.6,
    cls: "hush",
    dur: 2500,
    draw(g, t, e) {
      let { W, H, u } = e;
      ((g.fillStyle = "rgba(6,8,30,.4)"), g.fillRect(0, 0, W, H), (g.textAlign = "center"));
      for (let i = 0; i < 9; i++) {
        let k = seg(t, i * 0.22, i * 0.22 + 2);
        k > 0 &&
          k < 1 &&
          ((g.globalAlpha = Math.sin(k * Math.PI)),
          at(
            g,
            W * 0.66 + Math.sin(k * 6 + i) * u * 5 + k * u * 24,
            H * 0.62 - k * H * 0.52,
            -0.2,
            1,
            () => (
              (g.font = `900 ${u * (4 + k * 10)}px -apple-system, system-ui, sans-serif`),
              (g.fillStyle = e.c[i % 3]),
              g.fillText("Z", 0, 0)
            ),
          ),
          (g.globalAlpha = 1));
      }
    },
  },
  fireflies: {
    w: "firefly fireflies lantern lanterns glowing twinkle twinkling 반딧불",
    d: 4.4,
    draw(g, t, e) {
      let { W, H, u, r } = e;
      g.globalCompositeOperation = "lighter";
      for (let i = 0; i < 64; i++) {
        let a = Math.pow(Math.max(0, Math.sin(t * (1.4 + r(i)) + i)), 2),
          x = W * (r(i + 8) + 0.05 * Math.sin(t * 0.9 + i)),
          y = H * (r(i + 30) + 0.06 * Math.cos(t * 0.7 + i * 2));
        (soft(g, x, y, u * 4.6, "255,214,90", a * 0.6), soft(g, x, y, u * 1, "255,252,220", a));
      }
      g.globalCompositeOperation = "source-over";
    },
  },
  dna: {
    w: "chemistry dna science scientist genetics molecule experiment formula-x evolution 화학",
    d: 3.8,
    draw(g, t, e) {
      let { W, H, u } = e,
        a = seg(t, 0, 0.9);
      for (let i = 0; i < 46; i++) {
        if (i / 46 > a) break;
        let x = (i / 45) * W,
          p = i * 0.36 + t * 3,
          y1 = H * 0.5 + Math.sin(p) * u * 21,
          y2 = H * 0.5 - Math.sin(p) * u * 21,
          z = Math.cos(p);
        ((g.globalAlpha = 0.55),
          trace(
            g,
            [
              [x, y1],
              [x, y2],
            ],
            "rgba(255,255,255,.35)",
            u * 0.35,
          ),
          dot(g, x, y1, u * (1.5 + z * 0.7), e.c[0]),
          dot(g, x, y2, u * (1.5 - z * 0.7), e.c[1]),
          (g.globalAlpha = 1));
      }
    },
  },
  planet: {
    w: "world earth planet planets globe saturn jupiter space astronaut cosmos cosmic solar 지구 세상 행성",
    d: 4.2,
    draw(g, t, e) {
      let { W, H, u, r } = e,
        k = eOut(seg(t, 0, 1)),
        R = u * 26 * k,
        x = W / 2,
        y = H * 0.5;
      for (let i = 0; i < 70; i++) dot(g, r(i) * W, r(i + 9) * H, u * 0.22 * (1 + Math.sin(t * 3 + i)), "#fff");
      let ell = (s, en) => {
        [
          [1.95, e.c[2], 2.2],
          [1.68, e.c[1], 3.4],
        ].forEach(
          ([m, c, w]) => (
            g.beginPath(),
            g.ellipse(x, y, R * m, R * 0.38 * m * 0.6, -0.32, s, en),
            (g.strokeStyle = c),
            (g.globalAlpha = 0.75),
            (g.lineWidth = u * w),
            (g.lineCap = "butt"),
            g.stroke(),
            (g.globalAlpha = 1)
          ),
        );
      };
      (soft(g, x, y, R * 1.6, "120,180,255", 0.4), ell(Math.PI, TAU));
      g.save();
      (g.beginPath(), g.arc(x, y, R, 0, TAU), g.clip(), (g.fillStyle = "#2468c9"), g.fillRect(x - R, y - R, R * 2, R * 2));
      for (let j = 0; j < 2; j++)
        at(g, x - R * 2.2 + ((t * 0.22 + j * 0.5) % 1) * R * 4.4, y, 0, R / 70, () =>
          shape(
            g,
            "M-40 -50C-10 -62 20 -48 10 -26C0 -12 -20 -18 -22 0C-24 16 -44 8 -50 -12Z M-6 6C14 0 26 14 18 34C10 56 0 58 -4 40Z M44 -34C70 -46 96 -30 90 -8C84 14 60 10 52 26C44 30 38 -10 44 -34Z",
            "#4fbf6a",
          ),
        );
      let s = g.createRadialGradient(x - R * 0.4, y - R * 0.4, R * 0.2, x, y, R);
      (s.addColorStop(0, "rgba(255,255,255,.3)"),
        s.addColorStop(0.5, "rgba(0,0,0,0)"),
        s.addColorStop(1, "rgba(0,0,20,.7)"),
        (g.fillStyle = s),
        g.fillRect(x - R, y - R, R * 2, R * 2));
      g.restore();
      ell(0, Math.PI);
    },
  },
  disco: {
    w: "disco discoball mirrorball nightclub club clubs dancefloor groovy funky boogie 디스코 클럽",
    d: 4.8,
    cls: "swell",
    dur: 1500,
    draw(g, t, e) {
      let { W, H, u, r, c } = e,
        drop = eBack(seg(t, 0, 0.8)) * (1 - eIn(seg(t, 4.2, 4.8))),
        x = W / 2,
        R = u * 15,
        y = -R * 1.3 + drop * u * 40,
        on = seg(t, 0.5, 1);
      g.globalCompositeOperation = "lighter";
      // spots of light sweeping round the room
      for (let i = 0; i < 74; i++) {
        let a = (r(i) + t * 0.05) * TAU,
          z = Math.cos(a),
          v = r(i + 100);
        if (z < -0.15) continue;
        let px = x + Math.sin(a) * W * 0.62,
          py = H * (0.04 + v * 0.92) + Math.cos(a) * u * 6;
        g.save();
        (g.translate(px, py), g.rotate(-0.35 * Math.sin(a)), g.scale(0.7 + z * 0.6, 0.6));
        soft(
          g,
          0,
          0,
          u * (3.4 + r(i + 30) * 2.4),
          ["255,255,255", "255,170,220", "160,210,255", "255,225,150"][i % 4],
          on * drop * (0.3 + 0.45 * Math.abs(Math.sin(t * 2 + i))),
        );
        g.restore();
      }
      for (let i = 0; i < 9; i++) {
        let a = (i / 9) * TAU + t * 0.5;
        g.globalAlpha = 0.11 * on * drop;
        (g.beginPath(),
          g.moveTo(x, y),
          g.lineTo(x + Math.cos(a) * W, y + Math.sin(a) * W),
          g.lineTo(x + Math.cos(a + 0.12) * W, y + Math.sin(a + 0.12) * W),
          g.closePath());
        ((g.fillStyle = c[i % 3]), g.fill());
      }
      ((g.globalAlpha = 1), (g.globalCompositeOperation = "source-over"));
      trace(
        g,
        [
          [x, 0],
          [x, y - R],
        ],
        "#8a90a0",
        u * 0.4,
      );
      box(g, x - u * 1.6, y - R - u * 1.4, u * 3.2, u * 2, u * 0.4, "#5a6070");
      g.save();
      (g.beginPath(), g.arc(x, y, R, 0, TAU), g.clip(), (g.fillStyle = "#141826"), g.fillRect(x - R, y - R, R * 2, R * 2));
      let rows = 13;
      for (let j = 0; j < rows; j++) {
        let la = ((j + 0.5) / rows - 0.5) * Math.PI,
          cr = Math.cos(la),
          n = Math.max(6, Math.round(26 * cr)),
          yy = y + Math.sin(la) * R;
        for (let i = 0; i < n; i++) {
          let lo = (((i / n + t * 0.07 + j * 0.013) % 1) - 0.5) * TAU;
          if (Math.abs(lo) > Math.PI / 2) continue;
          let xx = x + Math.sin(lo) * cr * R,
            w = ((TAU * R * cr) / n) * Math.cos(lo) * 0.86,
            h = ((Math.PI * R) / rows) * Math.max(0.35, cr) * 0.86,
            q = r(i * 7 + j * 31),
            li = 0.24 + 0.5 * Math.max(0, Math.cos(lo + 0.7) * Math.cos(la + 0.6)) + 0.5 * Math.pow(Math.abs(Math.sin(t * 3 + q * 20)), 10);
          g.globalAlpha = Math.min(1, li);
          ((g.fillStyle = q > 0.82 ? c[(i + j) % 3] : q > 0.45 ? "#dfe8ff" : "#93a3c8"), g.fillRect(xx - w / 2, yy - h / 2, w, h));
        }
      }
      g.restore();
      [
        [-0.45, -0.5, 1],
        [0.35, -0.15, 0.6],
        [-0.1, 0.45, 0.5],
      ].forEach(([a, b, s], i) => {
        let k = Math.pow(Math.abs(Math.sin(t * 2.3 + i * 2)), 4) * s * u * 7;
        ((g.globalAlpha = 0.9),
          trace(
            g,
            [
              [x + a * R - k, y + b * R],
              [x + a * R + k, y + b * R],
            ],
            "#fff",
            u * 0.22,
          ),
          trace(
            g,
            [
              [x + a * R, y + b * R - k],
              [x + a * R, y + b * R + k],
            ],
            "#fff",
            u * 0.22,
          ),
          (g.globalAlpha = 1));
      });
    },
  },
  hypno: {
    w: "hypnotize hypnotized hypnotic trance mesmerize mesmerized mesmerizing obsessed obsession addicted addiction addict 최면 중독",
    d: 3.8,
    cls: "orbit",
    dur: 1500,
    draw(g, t, e) {
      let { W, H, u, c } = e,
        k = eOut(seg(t, 0, 1)),
        R = Math.hypot(W, H) * 0.56 * k;
      g.save();
      (g.translate(W / 2, H / 2), g.rotate(-t * 1.5));
      for (let arm = 0; arm < 6; arm++) {
        let side = (off, s) => {
          for (let i = 0; i <= 44; i++) {
            let q = s > 0 ? i / 44 : 1 - i / 44,
              a = (arm / 6) * TAU + off + q * 5.2 + Math.sin(t * 1.2) * q * 0.5;
            g.lineTo(Math.cos(a) * R * q, Math.sin(a) * R * q);
          }
        };
        (g.beginPath(), side(0, 1), side(TAU / 12, -1), g.closePath());
        ((g.globalAlpha = 0.42), (g.fillStyle = c[arm % 3]), g.fill());
      }
      (g.restore(), (g.globalAlpha = 1));
      let v = g.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, u * 60);
      (v.addColorStop(0, "rgba(0,0,0,.55)"), v.addColorStop(1, "rgba(0,0,0,0)"), (g.fillStyle = v), g.fillRect(0, 0, W, H));
    },
  },
  hyper: {
    w: "hyperspace lightspeed warp warpspeed interstellar rocketship 광속",
    d: 3.4,
    cls: "zoom",
    dur: 900,
    draw(g, t, e) {
      let { W, H, u, r, c } = e,
        sp = 0.25 + eIn(seg(t, 0, 1.1)) * 2.2,
        D = Math.hypot(W, H) * 0.6;
      (((g.globalAlpha = 0.55 * seg(t, 0, 0.6)), (g.fillStyle = "#02030c")), g.fillRect(0, 0, W, H), (g.globalAlpha = 1));
      g.globalCompositeOperation = "lighter";
      soft(g, W / 2, H / 2, u * (26 + 16 * sp), "150,190,255", 0.45);
      for (let i = 0; i < 230; i++) {
        let a = r(i) * TAU,
          z = (r(i + 300) + t * (0.25 + r(i + 600) * 0.3) * sp) % 1,
          d = Math.pow(z, 2.4) * D,
          l = Math.pow(Math.max(0, z - 0.03 - 0.06 * sp), 2.4) * D;
        g.globalAlpha = Math.min(1, z * 1.5);
        trace(
          g,
          [
            [W / 2 + Math.cos(a) * l, H / 2 + Math.sin(a) * l],
            [W / 2 + Math.cos(a) * d, H / 2 + Math.sin(a) * d],
          ],
          i % 5 ? "#e6efff" : c[i % 3],
          u * (0.1 + z * 0.42),
        );
      }
      ((g.globalAlpha = 1), (g.globalCompositeOperation = "source-over"));
    },
  },
  steam: {
    w: "steam steamy sauna boiling boil",
    d: 3.8,
    cls: "heatw",
    dur: 2200,
    draw(g, t, e) {
      let { W, H, u, r } = e;
      for (let i = 0; i < 40; i++) {
        let k = seg(t, r(i) * 1.2, r(i) * 1.2 + 2.6);
        if (!k || k === 1) continue;
        let x = W * (0.02 + r(i + 40) * 0.96) + Math.sin(t * 1.5 + i) * u * 5;
        soft(
          g,
          x,
          H * 1.04 - eOut(k) * H * (0.18 + r(i + 90) * 0.42),
          u * (6 + k * 15),
          i % 3 ? "206,220,244" : "255,226,206",
          0.2 * Math.sin(k * Math.PI),
        );
      }
      for (let i = 0; i < 30; i++) {
        let k = (t * 0.7 + r(i + 200)) % 1;
        ((g.globalAlpha = 0.6 * (1 - k)), dot(g, r(i + 230) * W, H * (0.1 + r(i + 260) * 0.5) + k * k * u * 30, u * 0.4, "#cfe6ff"));
      }
      g.globalAlpha = 1;
    },
  },
  burnheart: {
    w: "",
    d: 4,
    cls: "heatw",
    dur: 2400,
    flash: 0.2,
    draw(g, t, e) {
      let { W, H, u, r } = e,
        k = eBack(seg(t, 0, 0.5)),
        b = 1 + Math.sin(t * 8) * 0.03,
        S = u * 0.86 * k * b,
        x = W / 2,
        y = H * 0.5;
      g.globalCompositeOperation = "lighter";
      soft(g, x, y, u * 62 * k, "255,90,20", 0.5);
      // flames climb off the outline of the heart
      for (let i = 0; i < 150; i++) {
        let q = (t * (0.9 + r(i) * 0.7) + r(i + 7)) % 1,
          a = r(i + 200) * TAU,
          hx = 16 * Math.pow(Math.sin(a), 3),
          hy = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a));
        soft(
          g,
          x + hx * S * 2.5 + Math.sin(t * 5 + i) * u * 1.4,
          y + hy * S * 2.4 - q * u * 24,
          u * (6.4 - q * 5) * k,
          q < 0.3 ? "255,210,90" : q < 0.65 ? "255,120,25" : "220,40,20",
          0.75 * (1 - q),
        );
      }
      g.globalCompositeOperation = "source-over";
      at(g, x, y, 0, S, () => (shape(g, HEART, "#c4122f"), shape(g, "M-26 -8C-26 -20 -18 -24 -12 -23", null, "rgba(255,220,180,.8)", 4)));
      g.globalCompositeOperation = "lighter";
      for (let i = 0; i < 46; i++) {
        let q = (t * (0.7 + r(i + 400) * 0.5) + r(i + 420)) % 1;
        soft(
          g,
          x + (r(i + 440) - 0.5) * u * 52 * (1 - q * 0.3),
          y + u * 26 - q * u * 62,
          u * (5 - q * 4),
          q < 0.4 ? "255,200,80" : "255,100,20",
          0.42 * (1 - q),
        );
      }
      g.globalCompositeOperation = "source-over";
    },
  },
  frostfire: {
    w: "",
    d: 4.2,
    cls: "zap",
    dur: 1500,
    flash: 0.25,
    shake: 0.35,
    draw(g, t, e) {
      let { W, H, u, r } = e,
        k = eOut(seg(t, 0, 0.7)),
        mid = W / 2 + Math.sin(t * 2.4) * u * 4;
      let L = g.createLinearGradient(0, 0, mid, 0),
        R = g.createLinearGradient(W, 0, mid, 0);
      (L.addColorStop(0, "rgba(120,210,255,.62)"),
        L.addColorStop(1, "rgba(60,120,255,.1)"),
        R.addColorStop(0, "rgba(255,90,10,.62)"),
        R.addColorStop(1, "rgba(255,40,0,.1)"));
      ((g.fillStyle = L), g.fillRect(0, 0, mid * k, H), (g.fillStyle = R), g.fillRect(W - (W - mid) * k, 0, W, H));
      // ice grows in from the left
      let arm = (x, y, a, len, w, dep) => {
        let x1 = x + Math.cos(a) * len,
          y1 = y + Math.sin(a) * len;
        trace(
          g,
          [
            [x, y],
            [x1, y1],
          ],
          "rgba(225,246,255,.85)",
          w,
        );
        dep &&
          [0.45, 0.72].forEach((q) =>
            [-1, 1].forEach((s) => arm(x + (x1 - x) * q, y + (y1 - y) * q, a + s * 1.02, len * 0.4 * (1.3 - q), w * 0.6, dep - 1)),
          );
      };
      for (let i = 0; i < 8; i++) {
        let gk = eOut(seg(t, i * 0.05, 0.9 + i * 0.07));
        arm(-u, H * (0.06 + i * 0.125), (r(i) - 0.5) * 0.6, u * (20 + r(i + 9) * 24) * gk, u * 0.5, 2);
      }
      for (let i = 0; i < 26; i++) {
        let q = (t * 0.22 + r(i + 50)) % 1;
        ((g.globalAlpha = 0.8), dot(g, r(i + 80) * mid * 0.95, q * H, u * (0.3 + r(i + 60) * 0.5), "#eaf8ff"));
      }
      g.globalAlpha = 1;
      g.globalCompositeOperation = "lighter";
      for (let i = 0; i < 110; i++) {
        let q = (t * (0.7 + r(i + 100) * 0.6) + r(i + 120)) % 1,
          sx = mid + u * 6 + r(i + 140) * (W - mid);
        soft(
          g,
          sx + Math.sin(t * 4 + i) * u * 2,
          H * 1.03 - q * H * (0.25 + ((sx - mid) / (W - mid)) * 0.55),
          u * (11 - q * 9) * k,
          q < 0.35 ? "255,205,80" : q < 0.7 ? "255,110,20" : "200,30,10",
          0.6 * (1 - q),
        );
      }
      // where they meet it crackles
      let s = Math.floor(t * 12) * 17;
      bolt(g, zapLine(mid, 0, mid, H, u * 7, r, s, 18), "#e9dcff", u * 0.35 * k);
      for (let i = 0; i < 16; i++)
        soft(g, mid + (r(s + i) - 0.5) * u * 9, r(s + i + 40) * H, u * 2.2, i % 2 ? "150,220,255" : "255,190,110", 0.8);
      g.globalCompositeOperation = "source-over";
    },
  },
  constel: {
    w: "constellation constellations zodiac starlight stargazing horoscope 별자리",
    d: 4.6,
    draw(g, t, e) {
      let { W, H, u, r } = e,
        n = 14,
        out = 1 - seg(t, 4, 4.6),
        P = Array.from({ length: n }, (_, i) => {
          let a = (i / n) * TAU + 0.001;
          return [
            W / 2 + 16 * Math.pow(Math.sin(a), 3) * u * 1.95 + (r(i) - 0.5) * u * 2.4,
            H * 0.47 -
              (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * u * 1.95 +
              (r(i + 20) - 0.5) * u * 2.4,
          ];
        }),
        head = seg(t, 0.2, 2.4) * n;
      (((g.globalAlpha = 0.35 * out), (g.fillStyle = "#050a24")), g.fillRect(0, 0, W, H), (g.globalAlpha = 1));
      for (let i = 0; i < 110; i++)
        ((g.globalAlpha = 0.25 + 0.6 * Math.abs(Math.sin(t * 1.6 + i))),
          dot(g, r(i + 50) * W, r(i + 170) * H, u * (0.1 + r(i + 90) * 0.18), "#fff"));
      g.globalAlpha = 1;
      let line = [];
      for (let i = 0; i <= Math.min(n, Math.floor(head)); i++) line.push(P[i % n]);
      if (head < n) {
        let a = P[Math.floor(head) % n],
          b = P[(Math.floor(head) + 1) % n],
          q = head % 1;
        line.push([a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q]);
      }
      let full = seg(t, 2.4, 2.9);
      if (full) {
        (g.beginPath(), P.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))), g.closePath());
        ((g.globalAlpha = full * (0.16 + 0.08 * Math.sin(t * 6))), (g.fillStyle = "#ff8fc0"), g.fill(), (g.globalAlpha = 1));
      }
      g.globalCompositeOperation = "lighter";
      (trace(g, line, "rgba(150,190,255,.25)", u * 1.4), trace(g, line, "rgba(225,236,255,.95)", u * 0.28));
      P.forEach(([x, y], i) => {
        let k = eBack(seg(head, i - 0.2, i + 0.7)) + (full ? 0.3 * Math.sin(t * 6 + i) : 0);
        if (k <= 0) return;
        soft(g, x, y, u * 4.4 * k, "170,205,255", 0.7);
        let q = u * 2.6 * k;
        (trace(
          g,
          [
            [x - q, y],
            [x + q, y],
          ],
          "#fff",
          u * 0.16,
        ),
          trace(
            g,
            [
              [x, y - q],
              [x, y + q],
            ],
            "#fff",
            u * 0.16,
          ),
          dot(g, x, y, u * 0.6 * k, "#fff"));
      });
      g.globalCompositeOperation = "source-over";
    },
  },
  doom: {
    w: "doom extinction annihilation endgame ragnarok 멸망",
    d: 4.6,
    cls: "blast",
    dur: 3600,
    shake: 0.5,
    draw(g, t, e) {
      let { W, H, u, r } = e,
        T = 1.5,
        x = W / 2,
        y = H / 2,
        R = u * 26;
      if (t < T) {
        let j = eIn(t / T) * u * 1.6;
        g.save();
        g.translate((r(Math.floor(t * 40)) - 0.5) * j, (r(Math.floor(t * 40) + 9) - 0.5) * j);
        Stage.planet.draw(g, 1 + t, e);
        g.globalCompositeOperation = "lighter";
        for (let i = 0; i < 9; i++) {
          let a = (i / 9) * TAU + r(i),
            q = seg(t, 0.2, T);
          bolt(g, zapLine(x, y, x + Math.cos(a) * R * q, y + Math.sin(a) * R * q, u * 6, r, i * 50, 8), "#ff7a1f", u * 0.4);
        }
        soft(g, x, y, R * 1.7 * eIn(t / T), "255,150,50", 0.8);
        (g.restore(), (g.globalCompositeOperation = "source-over"));
        return;
      }
      let q = t - T,
        k = eOut(seg(q, 0, 2.6));
      (blast(g, q, x, y, u * 46, e, 60),
        blast(g, q - 0.12, x - u * 20, y + u * 8, u * 24, e, 20, 300),
        blast(g, q - 0.22, x + u * 22, y - u * 10, u * 24, e, 20, 500));
      g.globalAlpha = 1 - seg(q, 1.8, 3);
      for (let i = 0; i < 34; i++) {
        let a = r(i + 600) * TAU,
          d = R * 0.3 + k * u * (24 + r(i + 640) * 78),
          s = u * (0.12 + r(i + 680) * 0.36) * (1 + k * 0.6);
        at(
          g,
          x + Math.cos(a) * d,
          y + Math.sin(a) * d * 0.8,
          q * (r(i + 700) - 0.5) * 6,
          s,
          () => (
            shape(g, "M-9 5L-7 -7L3 -10L10 -2L6 8Z", i % 3 ? "#2a63b8" : "#4fbf6a", "#0d1a33", 1),
            shape(g, "M-9 5L6 8L2 2Z", "#ff7a1f")
          ),
        );
      }
      g.globalAlpha = 1;
      let ring = seg(q, 0.05, 1.5);
      ring < 1 &&
        ((g.globalAlpha = (1 - ring) * 0.9),
        g.beginPath(),
        g.ellipse(x, y, W * 0.75 * eOut(ring), H * 0.2 * eOut(ring), -0.3, 0, TAU),
        (g.strokeStyle = "#ffe2b0"),
        (g.lineWidth = u * 2.6 * (1 - ring) + 1),
        g.stroke(),
        (g.globalAlpha = 1));
    },
  },
  goldrain: {
    w: "jewelry jewels gems platinum fortune loot 보석",
    d: 4.8,
    cls: "swell",
    dur: 1600,
    draw(g, t, e) {
      let { W, H, u, r } = e,
        pile = eOut(seg(t, 0.4, 3)) * (1 - eIn(seg(t, 4.2, 4.8)));
      soft(g, W / 2, H * 1.05, W * 0.55, "255,200,60", 0.35 * pile);
      let coin = (x, y, s, sp) => {
        let f = Math.cos(sp);
        at(
          g,
          x,
          y,
          0.2,
          [Math.max(0.12, Math.abs(f)) * s, s],
          () => (
            dot(g, 0, 0, 10, f > 0 ? "#ffcf3f" : "#d99a1a"),
            hoop(g, 0, 0, 7.4, "#a86f08", 1.4),
            shape(g, "M-1.4 -5H1.4V5H-1.4Z", "#a86f08")
          ),
        );
      };
      for (let i = 0; i < 64; i++) {
        let k = t / (1.5 + r(i) * 0.9) - r(i + 9) * 1.6;
        k > 0 && k < 1.2 && coin(r(i + 70) * W, -u * 6 + k * k * H * 1.1, u * (0.22 + r(i + 30) * 0.2), t * (5 + r(i) * 6) + i);
      }
      for (let j = 0; j < 3; j++)
        for (let i = 0; i < 40; i++) {
          let x = (i / 39) * W + (r(i + j * 50) - 0.5) * u * 4,
            hgt = u * (9 + 9 * Math.sin((i / 39) * Math.PI) - j * 5 + r(i + j * 90) * 3) * pile;
          coin(x, H + u * 4 - hgt, u * (0.36 + r(i + 40 + j) * 0.12), r(i + j * 13) * 1.2 - 0.6);
        }
      for (let i = 0; i < 12; i++) {
        let k = Math.pow(Math.abs(Math.sin(t * 2.2 + i * 1.7)), 6) * u * 3.4 * pile,
          x = r(i + 500) * W,
          y = H - u * (3 + r(i + 520) * 12) * pile;
        (trace(
          g,
          [
            [x - k, y],
            [x + k, y],
          ],
          "#fffbe0",
          u * 0.2,
        ),
          trace(
            g,
            [
              [x, y - k],
              [x, y + k],
            ],
            "#fffbe0",
            u * 0.2,
          ));
      }
    },
  },
  echo: {
    w: "echo echoes echoing voices reverb 메아리",
    d: 2.6,
    cls: "echo",
    dur: 2600,
    draw(g, t, e) {
      for (let i = 0; i < 5; i++) {
        let k = seg(t, i * 0.28, i * 0.28 + 1.3);
        k > 0 &&
          k < 1 &&
          ((g.globalAlpha = (1 - k) * 0.7),
          hoop(g, e.x, e.y, e.u * 66 * eOut(k), e.c[i % 3], e.u * 0.8 * (1 - k) + 1),
          (g.globalAlpha = 1));
      }
    },
  },
  mountain: {
    w: "mountain mountains climb climbing summit everest hill hills peak 산을 정상",
    d: 4,
    draw(g, t, e) {
      let { W, H, u, r } = e;
      [
        [0.3, 0.62, "#39466e"],
        [0.72, 0.7, "#2d3860"],
        [0.5, 0.9, "#212a4c"],
      ].forEach(([cx, h, c], i) => {
        let k = eOut(seg(t, i * 0.12, 0.9 + i * 0.12)) * (1 - eIn(seg(t, 3.5, 4))),
          px = W * cx,
          py = H - H * h * 0.8 * k,
          w = W * 0.36;
        (g.beginPath(), g.moveTo(px - w, H), g.lineTo(px, py), g.lineTo(px + w, H), (g.fillStyle = c), g.fill());
        let s = 0.26;
        (g.beginPath(),
          g.moveTo(px, py),
          g.lineTo(px + w * s, py + (H - py) * s),
          [0.5, 0, -0.45].forEach((q, j) => g.lineTo(px + w * s * q, py + (H - py) * s * (j === 1 ? 1.14 : 0.72))),
          g.lineTo(px - w * s, py + (H - py) * s),
          (g.fillStyle = "#eef4ff"),
          g.fill());
        if (i === 2) {
          let q = seg(t, 1, 2.6),
            fx = px - w * (1 - q) * 0.9,
            fy = H - (H - py) * (1 - (1 - q) * 0.9);
          at(
            g,
            fx,
            fy,
            0,
            u * 0.09,
            () => (
              trace(
                g,
                [
                  [0, 0],
                  [0, -70],
                ],
                "#fff",
                5,
              ),
              shape(g, `M0 -70Q24 ${-82 + Math.sin(t * 9) * 5} 46 -62Q24 ${-50 + Math.sin(t * 9) * 5} 0 -38Z`, e.c[0])
            ),
          );
        }
      });
    },
  },
  reel: {
    w: "headphones playlist album vinyl record records dj turntable remix speaker speakers volume bass 헤드폰 앨범",
    d: 3.4,
    cls: "swell",
    dur: 1600,
    draw(g, t, e) {
      let { W, H, u } = e;
      [-1, 1].forEach((s) =>
        at(g, W / 2 + s * W * 0.4 + s * (1 - eOut(seg(t, 0, 0.5))) * W * 0.2, H * 0.52, 0, 1 + Math.abs(Math.sin(t * 7)) * 0.05, () => {
          (box(g, -u * 11, -u * 27, u * 22, u * 54, u * 1.6, "#12131b"),
            [
              [-14, 6],
              [10, 9],
            ].forEach(
              ([y, R]) => (
                dot(g, 0, y * u, u * R, "#262935"),
                dot(g, 0, y * u, u * R * (0.72 + Math.abs(Math.sin(t * 7)) * 0.1), "#0b0c12"),
                dot(g, 0, y * u, u * R * 0.3, e.c[0])
              ),
            ));
          for (let i = 0; i < 3; i++) {
            let k = (t * 1.4 + i / 3) % 1;
            ((g.globalAlpha = 1 - k),
              g.beginPath(),
              g.arc(0, u * 10, u * (12 + k * 22), s > 0 ? 2.6 : -0.54, s > 0 ? 3.7 : 0.54),
              (g.strokeStyle = e.c[i]),
              (g.lineWidth = u * 0.6),
              g.stroke(),
              (g.globalAlpha = 1));
          }
        }),
      );
    },
  },
  hourglass: {
    w: "waiting wait patience patiently sand hourglasses 기다려",
    d: 3.2,
    draw(g, t, e) {
      let { W, H, u, r } = e,
        k = seg(t, 0.3, 2.6);
      g.globalAlpha = 0.75;
      at(g, W / 2, H / 2, eBack(seg(t, 0, 0.5)) * Math.PI + (t > 2.7 ? eIn(seg(t, 2.7, 3.2)) * 0.6 : 0), u * 0.42, () => {
        shape(
          g,
          "M-40 -66H40C40 -26 8 -12 8 0C8 12 40 26 40 66H-40C-40 26 -8 12 -8 0C-8 -12 -40 -26 -40 -66Z",
          "rgba(200,230,255,.18)",
          "#fff",
          3,
        );
        (box(g, -48, -76, 96, 10, 3, "#a8743a"), box(g, -48, 66, 96, 10, 3, "#a8743a"));
        g.save();
        (g.clip(new Path2D("M-38 -64H38C38 -26 7 -12 7 0C7 12 38 26 38 64H-38C-38 26 -7 12 -7 0C-7 -12 -38 -26 -38 -64Z")),
          (g.fillStyle = "#ffcf6a"),
          g.fillRect(-40, 14 + k * 44, 80, 60),
          g.beginPath(),
          g.moveTo(-34, -64),
          g.lineTo(34, -64),
          g.lineTo(0, -64 + 44 * k),
          g.fill(),
          g.fillRect(-1.4, -60, 2.8, 70));
        g.restore();
      });
      g.globalAlpha = 1;
    },
  },
};
