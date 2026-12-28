// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// What single words can set off, second set
Object.assign(Stage, {
  hearts4: {
    w: "",
    d: 3.4,
    draw(g, t, e) {
      glow(g, () => ups(g, t, e, 10, () => soft(g, 0, 0, 16, "255,60,130", 0.35), { s: 9 }));
      ups(
        g,
        t,
        e,
        26,
        (i) => {
          let s = 0.24 + 0.02 * Math.sin(t * 6 + i);
          g.scale(s, s);
          shape(g, HEART, gradient(g, 0, -34, 0, 32, "#ff9cc4", "#ff3d7f", "#c4124f"));
          shape(g, "M-24 -20C-20 -27 -13 -28 -9 -24", null, "rgba(255,255,255,.85)", 5);
        },
        { s: 7, turn: 0.25 },
      );
    },
  },
  stars4: {
    w: "",
    d: 3.6,
    draw(g, t, e) {
      let { W, H, u, r } = e;
      many(60, (i) => {
        let k = seg(t, r(i) * 1.2, r(i) * 1.2 + 0.5) * (0.45 + 0.55 * Math.sin(t * (2 + r(i + 5) * 4) + i));
        sparkle(g, W * r(i + 80), H * 0.75 * r(i + 140), u * (0.7 + r(i + 200) * 2.4) * Math.max(0, k), i % 4 ? "#fff6d8" : "#ffe07a");
      });
      many(3, (i) => {
        let k = seg(t, 0.5 + i * 0.75, 1.3 + i * 0.75),
          x = W * (0.2 + 0.28 * i) + W * 0.34 * k,
          y = H * (0.1 + 0.08 * i) + H * 0.26 * k;
        k > 0 &&
          k < 1 &&
          ((g.globalAlpha = Math.sin(k * 3.14)),
          trace(
            g,
            [
              [x - W * 0.13, y - H * 0.1],
              [x, y],
            ],
            gradient(g, x - W * 0.13, y - H * 0.1, x, y, "rgba(255,255,255,0)", "#fff"),
            u * 0.5,
          ),
          sparkle(g, x, y, u * 2.4),
          (g.globalAlpha = 1));
      });
    },
  },
  notes4: {
    w: "",
    d: 3.8,
    draw(g, t, e) {
      let { W, H, u, c } = e,
        k = eOut(seg(t, 0, 1.1)),
        yy = (x) => H * 0.68 + Math.sin(x / (W * 0.16) + t * 1.5) * u * 7 - (x / W) * u * 16;
      g.globalAlpha = 0.75;
      many(5, (l) => {
        let p = [];
        for (let x = 0; x <= W * k; x += 14) p.push([x, yy(x) + (l - 2) * u * 2.3]);
        p.length > 1 && trace(g, p, "rgba(255,255,255,.55)", u * 0.22);
      });
      g.globalAlpha = 1;
      many(13, (i) => {
        let x = W * ((i / 13 + t * 0.09) % 1);
        if (x > W * k) return;
        at(
          g,
          x,
          yy(x) + (((i * 7) % 5) - 2) * u * 1.7,
          Math.sin(t * 3 + i) * 0.16,
          u * 0.5,
          () => (soft(g, 0, 0, 15, csv(c[i % 3]), 0.5), shape(g, NOTE, c[i % 3], "rgba(255,255,255,.9)", 0.7)),
        );
      });
    },
  },
  snow4: {
    w: "",
    d: 4.2,
    draw(g, t, e) {
      let { W, H, u } = e,
        fr = eOut(seg(t, 0, 1.6)) * (1 - seg(t, 3.4, 4.2));
      [
        [0, 0],
        [W, 0],
        [0, H],
        [W, H],
      ].forEach(([x, y]) => soft(g, x, y, u * 52, "214,238,255", 0.42 * fr));
      downs(
        g,
        t,
        e,
        46,
        (i) => {
          if (i % 3) return soft(g, 0, 0, 5, "255,255,255", 0.95);
          ((g.strokeStyle = "#f3fbff"), (g.lineWidth = 0.9), (g.lineCap = "round"), g.beginPath());
          many(6, (k) => {
            let a = (k / 6) * TAU,
              c = Math.cos(a),
              s = Math.sin(a),
              p = (d, o) => [c * d - s * o, s * d + c * o];
            (g.moveTo(0, 0),
              g.lineTo(c * 9, s * 9),
              g.moveTo(...p(5, 0)),
              g.lineTo(...p(7.6, 2.6)),
              g.moveTo(...p(5, 0)),
              g.lineTo(...p(7.6, -2.6)));
          });
          g.stroke();
        },
        { v: 0.3, s: 4, sway: 7, turn: 0.3 },
      );
    },
  },
  flames4: {
    w: "",
    d: 3.2,
    cls: "heat",
    dur: 2600,
    draw(g, t, e) {
      let { W, H, u, r } = e,
        k = eOut(seg(t, 0, 0.5)) * (1 - seg(t, 2.6, 3.2));
      glow(g, () => {
        many(120, (i) => {
          let q = (t * (0.9 + r(i) * 0.9) + r(i + 9)) % 1,
            x = W * ((i * 0.618034 + r(3)) % 1) + Math.sin(t * 5 + i) * u * 2,
            h = (18 + 20 * r(i + 30)) * u * k;
          at(g, x, H * 0.99 - q * h, 0, [0.5, 1.5], () =>
            soft(g, 0, 0, u * (11 - q * 8.5) * k, q < 0.24 ? "255,206,96" : q < 0.6 ? "255,112,26" : "190,34,16", 0.6 * (1 - q)),
          );
        });
      });
      many(30, (i) => {
        let q = (t * 0.55 * (0.6 + r(i)) + r(i + 3)) % 1;
        dot(g, W * r(i + 40) + Math.sin(t * 3 + i) * u * 4, H - q * H * 0.75, u * 0.42 * (1 - q) * k, "#ffd98a");
      });
    },
  },
  rain4: {
    w: "",
    d: 3.8,
    cls: "blue",
    dur: 3200,
    draw(g, t, e) {
      let { W, H, u, r } = e,
        k = seg(t, 0, 0.5);
      g.globalAlpha = k;
      g.lineCap = "round";
      many(90, (i) => {
        let q = (t * (1.3 + r(i) * 0.7) + r(i + 9)) % 1,
          x = W * r(i + 60) * 1.1 - q * u * 5,
          y = q * H;
        trace(
          g,
          [
            [x, y],
            [x + u * 0.55, y - u * (5 + r(i) * 5)],
          ],
          `rgba(190,215,255,${0.24 + r(i + 4) * 0.42})`,
          u * 0.2,
        );
      });
      many(16, (i) => {
        let q = (t * 1.3 + r(i + 200)) % 1;
        (g.beginPath(),
          g.ellipse(W * r(i + 240 + Math.floor(t * 1.3 + r(i + 200))), H * (0.86 + 0.1 * r(i + 280)), u * 5 * q, u * 1.3 * q, 0, 0, TAU),
          (g.strokeStyle = `rgba(210,230,255,${0.75 * (1 - q)})`),
          (g.lineWidth = u * 0.24),
          g.stroke());
      });
      g.globalAlpha = 1;
    },
  },
  dancers4: {
    w: "",
    d: 3.8,
    cls: "dance",
    dur: 3200,
    draw(g, t, e) {
      let { W, H, u, c } = e;
      [0.09, 0.22, 0.78, 0.91].forEach((x, i) => {
        let k = eOut(seg(t, i * 0.1, 0.5 + i * 0.1)) * (1 - seg(t, 3.3, 3.8)),
          b = Math.sin(t * 7 + i * 1.7),
          a = Math.cos(t * 3.5 + i * 2);
        soft(g, W * x, H * 0.97, u * 17, csv(c[i % 3]), 0.5 * k);
        at(g, W * x, H * 0.99 + (1 - k) * u * 50, 0, u * 0.46 * (i % 2 ? 1 : 1.12), () => {
          let col = "#0b0914",
            hip = b * 4,
            L = (p, w) => trace(g, p, col, w);
          (L(
            [
              [hip - 3, -40],
              [-9 + b * 3, -20],
              [-11 - a * 5, 0],
            ],
            7,
          ),
            L(
              [
                [hip + 3, -40],
                [11 - b * 3, -21],
                [12 + a * 4, 0],
              ],
              7,
            ),
            L(
              [
                [hip, -42],
                [-hip * 0.8, -70],
              ],
              13,
            ),
            L(
              [
                [-hip * 0.8 - 5, -70],
                [-19, -84 + b * 11],
                [-13 - a * 8, -103 + b * 13],
              ],
              5.5,
            ),
            L(
              [
                [-hip * 0.8 + 5, -70],
                [18, -78 - b * 11],
                [21 + a * 8, -99 - b * 11],
              ],
              5.5,
            ),
            dot(g, -hip, -84, 8.4, col));
          i % 2 && shape(g, "M-8 -86C-20 -82 -18 -66 -14 -62C-12 -70 -8 -74 -4 -76Z", col);
        });
      });
    },
  },
  updraft: {
    w: "",
    d: 2.8,
    draw(g, t, e) {
      let { W, H, u, r, c } = e;
      glow(g, () =>
        many(34, (i) => {
          let q = (t - r(i) * 1.3) * 0.75;
          if (q < 0 || q > 1.1) return;
          let x = W * r(i + 80),
            y = H * (1.1 - eOut(q) * 1.25),
            h = u * (14 + 26 * r(i + 30));
          trace(
            g,
            [
              [x, y + h],
              [x, y],
            ],
            gradient(g, x, y + h, x, y, "rgba(255,255,255,0)", i % 3 ? c[i % 3] : "#fff"),
            u * (0.3 + r(i + 4) * 0.7),
          );
          dot(g, x, y, u * 0.6, "#fff");
        }),
      );
    },
  },
  sunburst: {
    w: "sunburst sunbeam sunbeams radiance radiant rays halo sol soleil sonne",
    d: 3.4,
    draw(g, t, e) {
      let { W, H, u, x, y } = e,
        k = eOut(seg(t, 0, 0.9)) * (1 - seg(t, 2.7, 3.4)),
        cx = x || W / 2,
        cy = y || H / 2;
      glow(g, () => {
        at(g, cx, cy, t * 0.12, 1, () =>
          many(18, (i) => {
            let a = (i / 18) * TAU,
              w = i % 2 ? 0.05 : 0.09,
              R = W * 0.9 * k;
            (g.beginPath(),
              g.moveTo(0, 0),
              g.lineTo(Math.cos(a - w) * R, Math.sin(a - w) * R),
              g.lineTo(Math.cos(a + w) * R, Math.sin(a + w) * R),
              g.closePath());
            let f = g.createRadialGradient(0, 0, 0, 0, 0, R || 1);
            (f.addColorStop(0, "rgba(255,226,140,.42)"), f.addColorStop(1, "rgba(255,200,90,0)"), (g.fillStyle = f), g.fill());
          }),
        );
        soft(g, cx, cy, u * 46 * k, "255,220,130", 0.7);
      });
    },
  },
  dream4: {
    w: "",
    d: 4.2,
    cls: "dream",
    dur: 3400,
    draw(g, t, e) {
      let { W, H, u, r } = e,
        k = eOut(seg(t, 0, 1)) * (1 - seg(t, 3.5, 4.2));
      soft(g, W * 0.8, H * 0.24, u * 40, "255,240,200", 0.35 * k);
      g.globalAlpha = k;
      at(g, W * 0.8, H * 0.24 + (1 - k) * u * 10, -0.3 + Math.sin(t) * 0.03, u * 0.2, () =>
        shape(g, "M30 -50A58 58 0 1 0 50 34A46 46 0 1 1 30 -50Z", gradient(g, 0, -60, 0, 60, "#fffbe6", "#ffe19a")),
      );
      [
        [0.12, 0.86, 1.25, 1],
        [0.44, 0.96, 1.6, -1],
        [0.82, 0.88, 1.35, 1],
      ].forEach(([x, y, s, d], i) =>
        at(g, W * x + d * Math.sin(t * 0.5 + i) * u * 5, H * y + (1 - k) * u * 18, 0, u * 0.16 * s, () =>
          ["#b9b2e6", "#efebff"].forEach(
            (f, q) => (
              (g.fillStyle = f),
              many(
                6,
                (j) => (g.beginPath(), g.arc(-130 + j * 52, -10 + (j % 2 ? -30 : 0) + (q ? 0 : 14), 46 + (j % 3) * 12, 0, TAU), g.fill()),
              )
            ),
          ),
        ),
      );
      g.globalAlpha = 1;
      ups(g, t, e, 16, (i) => soft(g, 0, 0, 7, i % 2 ? "255,236,190" : "200,190,255", 0.85), { s: 3, v: 0.25 });
    },
  },
  bells4: {
    w: "",
    d: 3.6,
    draw(g, t, e) {
      let { W, H, u } = e;
      [-1, 1].forEach((d, i) => {
        let s = Math.sin(t * 5.2 + i * 0.6) * 0.42 * Math.exp(-t * 0.22),
          k = eOut(seg(t, 0, 0.55)) * (1 - eIn(seg(t, 3.1, 3.6)));
        at(g, W / 2 + d * W * 0.36, H * 0.02 - (1 - k) * u * 60, s, u * 0.42, () => {
          (trace(
            g,
            [
              [0, -20],
              [0, 8],
            ],
            "#6a4a1a",
            5,
          ),
            at(g, 0, 62, -s * 1.5, 1, () => dot(g, 0, 22, 9, "#8a5f16")));
          shape(
            g,
            "M0 4C26 4 32 26 34 46C35 60 44 66 48 74H-48C-44 66 -35 60 -34 46C-32 26 -26 4 0 4Z",
            gradient(g, -48, 0, 48, 0, "#a8740a", "#ffe9a8", "#f2b72f", "#9a6806"),
          );
          (shape(g, "M-50 72H50V80H-50Z", "#d79a1c"), shape(g, "M-20 20C-24 34 -24 46 -28 58", null, "rgba(255,255,255,.7)", 5));
        });
        many(3, (q) => {
          let w = (t * 1.1 + q / 3 + i * 0.2) % 1;
          g.globalAlpha = (1 - w) * 0.55 * k;
          (g.beginPath(),
            g.arc(W / 2 + d * W * 0.36, H * 0.3, u * (14 + 24 * w), 0.5, 2.6),
            (g.strokeStyle = "#ffe7a6"),
            (g.lineWidth = u * 0.5),
            g.stroke());
          g.globalAlpha = 1;
        });
      });
    },
  },
  gifts4: {
    w: "surprise surprises unwrap unwrapping package",
    d: 3.6,
    draw(g, t, e) {
      let { W, H, u, c } = e,
        o = eBack(seg(t, 0.75, 1.15)),
        k = blip(t, 3.6),
        sh = t < 0.75 ? Math.sin(t * 46) * 0.05 * seg(t, 0.3, 0.7) : 0;
      [
        [W * 0.14, 0.9],
        [W * 0.86, 1],
      ].forEach(([x, s], i) => {
        let y = H * 0.93;
        t > 0.78 &&
          (glow(g, () => soft(g, x, y - u * 24, u * 34 * o, "255,232,160", 0.55 * k)),
          bursts(g, t, e, 34, (j) => (j % 2 ? shape(g, STAR, "#ffe07a") : box(g, -6, -3, 12, 6, 1, c[j % 3])), {
            x,
            y: y - u * 20,
            t0: 0.78,
            a0: -1.57,
            fan: 1.5,
            v: 74,
            s: 2.2,
            life: 2.3,
          }));
        at(g, x, y, sh, u * 0.4 * s * k, () => {
          (box(g, -36, -56, 72, 56, 5, gradient(g, -36, 0, 36, 0, c[i], "#fff", c[i])),
            box(g, -36, -56, 72, 56, 5, c[i]),
            box(g, -8, -56, 16, 56, 0, "#fff3d0"));
          at(
            g,
            0,
            -56 - o * 34,
            o * 0.5 * (i ? 1 : -1),
            1,
            () => (
              box(g, -42, -16, 84, 17, 5, c[(i + 1) % 3]),
              box(g, -8, -16, 16, 17, 0, "#fff3d0"),
              shape(g, "M0 -16C-26 -44 -38 -22 0 -16C26 -44 38 -22 0 -16Z", "#fff3d0", "#e4c98a", 2.4)
            ),
          );
        });
      });
    },
  },
  bloom4: {
    w: "",
    d: 4.2,
    draw(g, t, e) {
      let { W, H, u, r, c } = e;
      many(18, (i) => {
        let k = eOut(seg(t, r(i) * 0.9, r(i) * 0.9 + 1)) * (1 - seg(t, 3.6, 4.2)),
          x = W * ((i + 0.5) / 18) + (r(i + 7) - 0.5) * u * 8,
          h = u * (12 + 20 * r(i + 20) + (Math.abs(i - 8.5) > 5 ? 12 : 0)) * k,
          sw = Math.sin(t * 1.3 + i) * u * 1.4;
        (g.beginPath(),
          g.moveTo(x, H * 1.01),
          g.quadraticCurveTo(x + sw, H - h * 0.5, x + sw * 1.6, H - h),
          (g.strokeStyle = "#3f7d45"),
          (g.lineWidth = u * 0.75),
          g.stroke());
        at(g, x + sw * 0.8, H - h * 0.45, -0.5, (u * k) / 10, () => shape(g, "M0 0C14 -20 36 -20 46 -8C30 6 12 8 0 0Z", "#4f9a56"));
        at(g, x + sw * 1.6, H - h, sw * 0.02 + t * 0.12, (u * k * (0.7 + r(i + 30) * 0.7)) / 10, () => {
          let f = [c[i % 3], "#ff9fc0", "#fff1f5", "#ffd15c"][i % 4];
          many(i % 2 ? 6 : 9, (q) =>
            at(g, 0, 0, (q / (i % 2 ? 6 : 9)) * TAU, 1, () =>
              shape(
                g,
                i % 2 ? "M0 0C-22 -20 -18 -48 0 -52C18 -48 22 -20 0 0Z" : "M0 0C-12 -20 -11 -46 0 -54C11 -46 12 -20 0 0Z",
                f,
                "rgba(120,20,60,.22)",
                2,
              ),
            ),
          );
          (dot(g, 0, 0, 14, "#ffcf4d"), dot(g, -3, -3, 7, "#ffe9a0"));
        });
      });
      downs(g, t, e, 14, (i) => shape(g, "M0 -9C7 -5 6 5 0 9C-6 5 -7 -5 0 -9Z", ["#ffb7cc", "#ffe0ea", "#ff96b6"][i % 3]), {
        s: 3,
        v: 0.32,
        sway: 9,
      });
    },
  },
  butterflies: {
    w: "",
    d: 4,
    draw(g, t, e) {
      let { W, H, u, r, c } = e;
      many(11, (i) => {
        let k = seg(t, r(i) * 0.9, 3.7),
          a = r(i + 7) * TAU,
          x = e.x + (W * (0.1 + 0.8 * r(i + 20)) - e.x) * eOut(k) + Math.sin(t * 2.2 + i * 2) * u * 6,
          y = e.y + (H * (0.1 + 0.75 * r(i + 40)) - e.y) * eOut(k) - Math.abs(Math.sin(t * 3 + i)) * u * 4,
          f = Math.abs(Math.sin(t * 11 + a)) * 0.85 + 0.15;
        if (k <= 0) return;
        let col = [c[i % 3], "#7ec8ff", "#ffb347"][i % 3];
        at(g, x, y, Math.sin(t * 1.4 + a) * 0.5, u * (0.1 + 0.08 * r(i + 60)) * Math.min(1, k * 7), () => {
          [-1, 1].forEach((s) =>
            at(
              g,
              0,
              0,
              0,
              [s * f, 1],
              () => (
                shape(g, "M0 -4C16 -46 60 -52 60 -22C60 0 26 8 0 2Z", col, "#1a1020", 4),
                shape(g, "M0 2C24 6 44 22 36 38C26 50 6 30 0 8Z", col, "#1a1020", 4),
                dot(g, 42, -26, 7, "rgba(255,255,255,.75)"),
                dot(g, 24, 24, 4.5, "rgba(255,255,255,.75)")
              ),
            ),
          );
          (trace(
            g,
            [
              [0, -14],
              [0, 18],
            ],
            "#1a1020",
            6,
          ),
            trace(
              g,
              [
                [0, -14],
                [-8, -28],
              ],
              "#1a1020",
              2,
            ),
            trace(
              g,
              [
                [0, -14],
                [8, -28],
              ],
              "#1a1020",
              2,
            ));
        });
      });
    },
  },
  bigwave: {
    w: "",
    d: 4,
    front: 1,
    cls: "swell",
    dur: 2800,
    draw(g, t, e) {
      let { W, H, u, r } = e,
        k = eOut(seg(t, 0, 1.2)) * (1 - eIn(seg(t, 2.9, 4)));
      [
        ["#0a3f86", "#052046", 0.31, 0.9, 0.7, 0.72],
        ["#1488c4", "#0b3f7c", 0.22, 1.25, -1, 0.82],
        ["#5fd6e6", "#1269a6", 0.125, 1.6, 1.3, 0.92],
      ].forEach(([top, deep, h, f, s, o], q) => {
        let y = (x) =>
            H * (1 - h * k) + Math.sin((x / W) * 6 * f + t * 1.6 * s) * u * 3.2 + Math.sin((x / W) * 13 * f - t * 2.2 * s) * u * 1.2,
          p = [],
          l = g.createLinearGradient(0, H * (1 - h * k) - u * 4, 0, H);
        (l.addColorStop(0, top), l.addColorStop(1, deep));
        for (let x = 0; x <= W + 14; x += 14) p.push([x, y(x)]);
        (g.beginPath(), g.moveTo(0, H));
        p.forEach(([x, v]) => g.lineTo(x, v));
        (g.lineTo(W, H), (g.globalAlpha = o), (g.fillStyle = l), g.fill(), (g.globalAlpha = 1));
        // foam on the crest and light in the water below it
        trace(g, p, "rgba(236,252,255,.86)", u * (0.7 - q * 0.1));
        trace(
          g,
          p.map(([x, v]) => [x, v + u * 1.5]),
          "rgba(236,252,255,.2)",
          u * 0.8,
        );
        many(16, (i) => {
          let x = W * r(i + q * 20);
          dot(g, x, y(x) - u * (0.6 + 3 * Math.abs(Math.sin(t * 3 + i))), u * 0.42 * r(i + 3), "#eafcff");
        });
        many(9, (i) => {
          let x = W * ((r(i + q * 31) + t * 0.02 * s + 1) % 1),
            w = u * (3 + 7 * r(i + 7));
          g.globalAlpha = 0.22 * k * (0.5 + 0.5 * Math.sin(t * 3 + i * 1.7));
          g.fillStyle = "#e6fbff";
          g.fillRect(x - w / 2, y(x) + u * (4 + 9 * r(i + 50)), w, u * 0.34);
          g.globalAlpha = 1;
        });
      });
    },
  },
  crown4: {
    w: "",
    d: 3.4,
    draw(g, t, e) {
      let { W, H, u, r } = e,
        x = Math.max(u * 26, Math.min(W - u * 26, e.x)),
        y0 = Math.max(H * 0.2, e.y - u * 17),
        k = eBack(seg(t, 0, 0.7)),
        y = y0 - (1 - k) * u * 60;
      glow(g, () => soft(g, x, y, u * 34, "255,210,90", 0.5 * seg(t, 0.4, 1) * (1 - seg(t, 2.8, 3.4))));
      at(g, x, y, Math.sin(t * 2) * 0.03, u * 0.24, () => {
        let f = gradient(g, -60, 0, 60, 0, "#b67a08", "#ffe9a0", "#ffc531", "#fff2c0", "#b67a08");
        (shape(g, "M-58 34L-70 -34L-32 -4L0 -52L32 -4L70 -34L58 34Z", f, "#8a5a06", 3),
          box(g, -60, 32, 120, 16, 4, f),
          many(5, (i) => dot(g, -44 + i * 22, 40, 5, ["#ff3b6b", "#3bb8ff", "#ff3b6b", "#4dd88a", "#ff3b6b"][i])));
        [
          [-70, -36],
          [0, -54],
          [70, -36],
        ].forEach(([a, b], i) => (dot(g, a, b, 8, "#ff3b6b"), dot(g, a - 2, b - 3, 3, "#fff")));
      });
      many(12, (i) =>
        sparkle(
          g,
          x + (r(i) - 0.5) * u * 48,
          y + (r(i + 9) - 0.5) * u * 32,
          u * 2.6 * Math.max(0, Math.sin(t * 5 + i * 1.7)) * seg(t, 0.5, 0.9),
          "#fff4c4",
        ),
      );
    },
  },
  ghosts4: {
    w: "",
    d: 4,
    cls: "dream",
    dur: 3000,
    draw(g, t, e) {
      ups(
        g,
        t,
        e,
        8,
        (i, k) => {
          g.globalAlpha = 0.86 * Math.min(1, (1.05 - k) * 3);
          let w = Math.sin(t * 5 + i) * 1.2;
          soft(g, 0, 0, 16, "190,210,255", 0.35);
          g.globalAlpha = 0.86 * Math.min(1, (1.05 - k) * 3);
          (g.beginPath(), g.moveTo(-8, 10 + w), g.bezierCurveTo(-9, -4, -8, -12, 0, -12), g.bezierCurveTo(8, -12, 9, -4, 8, 10 - w));
          many(4, (q) => g.quadraticCurveTo(8 - q * 4 - 2, 5 + (q % 2 ? w : -w), 4 - q * 4, 10 + (q % 2 ? -w : w)));
          (g.closePath(), (g.fillStyle = gradient(g, 0, -12, 0, 11, "#ffffff", "#b9c8f0")), g.fill());
          (at(g, -2.8, -4, 0, [1, 1.4], () => dot(g, 0, 0, 1.4, "#1b1a2c")),
            at(g, 2.8, -4, 0, [1, 1.4], () => dot(g, 0, 0, 1.4, "#1b1a2c")),
            at(g, 0, 1, 0, [1, 1.5], () => dot(g, 0, 0, 1.5, "#1b1a2c")),
            (g.globalAlpha = 1));
        },
        { s: 11, sway: 9, turn: 0.18, v: 0.33 },
      );
    },
  },
  candy4: {
    w: "",
    d: 3.6,
    draw(g, t, e) {
      let { c } = e;
      downs(
        g,
        t,
        e,
        30,
        (i) => {
          let f = [c[i % 3], "#ff5f8f", "#58d3c0", "#ffc23d"][i % 4];
          if (i % 3 === 0) {
            (trace(
              g,
              [
                [0, 3],
                [0, 17],
              ],
              "#fff4e6",
              1.6,
            ),
              dot(g, 0, -4, 8.4, f));
            (g.beginPath(), (g.lineWidth = 1.9), (g.strokeStyle = "rgba(255,255,255,.88)"));
            for (let a = 0; a < 13; a += 0.3) g.lineTo(Math.cos(a) * a * 0.6, -4 + Math.sin(a) * a * 0.6);
            g.stroke();
          } else {
            (shape(g, "M-6 0L-13 -6L-12 6Z M6 0L13 -6L12 6Z", f),
              dot(g, 0, 0, 6.6, f),
              shape(g, "M-4 -5C-1 -2 -1 2 -4 5M1 -6.4C4 -2 4 2 1 6.4", null, "rgba(255,255,255,.88)", 1.8),
              dot(g, -2.4, -3, 1.3, "#fff"));
          }
        },
        { s: 6 },
      );
    },
  },
  wings4: {
    w: "",
    d: 3.8,
    draw(g, t, e) {
      let { W, H, u, r } = e,
        x = W / 2,
        y = H * 0.52,
        k = eOut(seg(t, 0, 1)) * (1 - seg(t, 3.2, 3.8)),
        f = 1 + Math.sin(t * 2.4) * 0.05;
      glow(g, () => soft(g, x, y, u * 66, "255,246,214", 0.3 * k));
      [-1, 1].forEach((s) =>
        at(g, x + s * u * 26, y, 0, [s * u * 0.13 * f * (0.3 + 0.7 * k), u * 0.13], () => {
          g.globalAlpha = 0.9 * k;
          [
            [13, 270, -0.98, 0.1],
            [10, 190, -0.8, 0.13],
            [7, 116, -0.55, 0.17],
          ].forEach(([n, L, a0, da], row) =>
            many(n, (i) =>
              at(g, row * 6, row * 14 - 20, a0 + i * da, 1, () =>
                shape(
                  g,
                  `M0 -9C${L * 0.4} -${17 - row * 2} ${L * 0.85} -${14 - row * 2} ${L - i * 9} 3C${L * 0.8} 12 ${L * 0.4} 13 0 9Z`,
                  row === 0 ? "#dfe7f7" : row === 1 ? "#eef3fc" : "#ffffff",
                  "rgba(130,150,190,.32)",
                  2,
                ),
              ),
            ),
          );
          g.globalAlpha = 1;
        }),
      );
      downs(
        g,
        t,
        e,
        12,
        () => (
          shape(g, "M0 -11C5 -5 5 5 0 11C-5 5 -5 -5 0 -11Z", "rgba(255,255,255,.92)"),
          trace(
            g,
            [
              [0, -10],
              [0, 14],
            ],
            "rgba(160,176,210,.8)",
            0.7,
          )
        ),
        { s: 4, v: 0.24, sway: 10 },
      );
    },
  },
  bubbles4: {
    w: "",
    d: 3.8,
    draw(g, t, e) {
      ups(
        g,
        t,
        e,
        30,
        (i) => {
          let f = g.createRadialGradient(-3, -3, 1, 0, 0, 10);
          (f.addColorStop(0, "rgba(255,255,255,.1)"),
            f.addColorStop(0.72, "rgba(190,230,255,.12)"),
            f.addColorStop(0.93, ["rgba(255,170,220,.6)", "rgba(150,230,255,.65)", "rgba(210,190,255,.6)"][i % 3]),
            f.addColorStop(1, "rgba(255,255,255,.1)"));
          (dot(g, 0, 0, 10, f),
            shape(g, "M-7 -3C-6 -6 -4 -7.4 -1.6 -8", null, "rgba(255,255,255,.95)", 1.3),
            dot(g, 5, 5.4, 0.9, "rgba(255,255,255,.8)"));
        },
        { s: 9, v: 0.4 },
      );
    },
  },
  phonebuzz: {
    w: "",
    d: 3,
    draw(g, t, e) {
      let { W, H, u, c } = e,
        b = Math.sin(t * 60) * 0.06 * (Math.sin(t * 6.5) > -0.2 ? 1 : 0);
      [
        [0.1, 0.62],
        [0.9, 0.55],
      ].forEach(([x, y], i) => {
        many(
          3,
          (q) => (
            (g.globalAlpha = Math.max(0, Math.sin(t * 6.5 - q * 0.7)) * 0.8),
            [-1, 1].forEach(
              (s) => (
                g.beginPath(),
                g.arc(W * x, H * y, u * (13 + q * 4), s > 0 ? -0.5 : 3.14 - 0.5, s > 0 ? 0.5 : 3.64),
                (g.strokeStyle = c[i]),
                (g.lineWidth = u * 0.7),
                g.stroke()
              ),
            ),
            (g.globalAlpha = 1)
          ),
        );
        prop(
          g,
          t,
          3,
          W * x,
          H * y,
          u * 0.24,
          () => (
            box(g, -26, -48, 52, 96, 10, "#12131c"),
            box(g, -22, -43, 44, 86, 7, gradient(g, 0, -43, 0, 43, c[i], c[(i + 1) % 3])),
            box(g, -7, -40, 14, 4, 2, "#12131c"),
            dot(g, 0, -14, 10, "rgba(255,255,255,.9)"),
            dot(g, -10, 28, 7, "#ff4d5e"),
            dot(g, 10, 28, 7, "#3ddc84")
          ),
          { lean: b, rock: 0 },
        );
      });
    },
  },
  codefall: {
    w: "",
    d: 3.6,
    cls: "glitch",
    dur: 700,
    draw(g, t, e) {
      let { W, H, u, r } = e,
        s = u * 2.6,
        k = seg(t, 0, 0.4),
        ch = "01{}<>=+*;/$#&";
      g.font = `700 ${s}px Menlo, monospace`;
      for (let i = 0; i * s * 1.25 < W; i++) {
        let mid = Math.abs((i * s * 1.25) / W - 0.5) < 0.28,
          y = ((t * (0.5 + r(i) * 0.7) + r(i + 50)) % 1.4) * H;
        many(13, (q) => {
          let a = (1 - q / 13) * (mid ? 0.22 : 0.8) * k;
          ((g.fillStyle = q ? `rgba(70,255,150,${a})` : `rgba(230,255,240,${a})`),
            g.fillText(ch[Math.floor(r(i * 13 + q + Math.floor(t * 9)) * ch.length)], i * s * 1.25, y - q * s * 1.1));
        });
      }
    },
  },
  letters4: {
    w: "envelope envelopes postcard stamp mailbox carta cartas",
    d: 3.8,
    draw(g, t, e) {
      ups(
        g,
        t,
        e,
        13,
        (i) => {
          let o = Math.max(0, Math.sin(t * 2 + i));
          (box(g, -11, -7, 22, 15, 1.4, "#fdf6e6"),
            at(g, 0, 0, 0, 1, () => box(g, -8, -9 - o * 6, 16, 13, 0.8, "#ffffff")),
            many(3, (q) =>
              trace(
                g,
                [
                  [-6, -6 - o * 6 + q * 2.6],
                  [5 - q * 2, -6 - o * 6 + q * 2.6],
                ],
                "#c7bca6",
                0.7,
              ),
            ));
          (shape(g, "M-11 -7L0 2.4L11 -7V8H-11Z", "#f3e7cf", "#d9c7a2", 0.5), at(g, 0, 2, 0, 0.09, () => shape(g, HEART, "#e8365f")));
        },
        { s: 11, v: 0.34, turn: 0.35, sway: 7 },
      );
    },
  },
  papers4: {
    w: "headline headlines newspaper newspapers gossip scandal",
    d: 3.2,
    draw(g, t, e) {
      let { W, H, u } = e;
      [
        [0.16, 0.3, 0],
        [0.84, 0.36, 0.25],
        [0.2, 0.78, 0.5],
        [0.82, 0.8, 0.7],
      ].forEach(([x, y, d], i) => {
        let k = eOut(seg(t, d, d + 0.55));
        k > 0 &&
          at(g, W * x, H * y, (1 - k) * 9 + (i % 2 ? 0.16 : -0.14), u * 0.3 * (0.2 + 0.8 * k) * (1 - eIn(seg(t, 2.7, 3.2))), () => {
            (box(g, -30, -38, 60, 78, 1, "#efe8d8"), box(g, -26, -34, 52, 9, 0, "#1b1a1c"), box(g, -26, -21, 26, 24, 0, "#8d8678"));
            many(
              7,
              (q) => (
                box(g, 3, -21 + q * 3.6, 23, 1.6, 0, "#a49c8c"),
                box(g, -26, 7 + q * 4, 24, 1.6, 0, "#a49c8c"),
                box(g, 3, 7 + q * 4, 23 - (q % 3) * 4, 1.6, 0, "#a49c8c")
              ),
            );
          });
      });
    },
  },
  levelup: {
    w: "levels upgrade upgraded boss player quest gamer",
    d: 2.8,
    draw(g, t, e) {
      let { W, H, u, c } = e,
        p = u * 1.3,
        k = seg(t, 0, 0.3),
        px = (x, y, f) => ((g.fillStyle = f), g.fillRect(Math.round(x / p) * p, Math.round(y / p) * p, p, p));
      many(3, (q) => {
        let R = u * 60 * eOut(seg(t, q * 0.18, 1 + q * 0.18)),
          al = 1 - seg(t, 0.5 + q * 0.18, 1.2 + q * 0.18);
        if (al <= 0) return;
        g.globalAlpha = al;
        many(64, (i) => px(e.x + Math.cos((i / 64) * TAU) * R, e.y + Math.sin((i / 64) * TAU) * R * 0.75, c[q]));
        g.globalAlpha = 1;
      });
      [0.1, 0.9].forEach((x, i) => {
        let h = Math.floor(eOut(seg(t, 0.15, 1)) * 12);
        many(12, (q) => q < h && many(4, (j) => px(W * x + (j - 1.5) * p, H * 0.86 - q * p * 1.6, q > 8 ? "#ffe14d" : c[i])));
        t < 2.5 &&
          many(5, (q) =>
            many(
              5 - q,
              (j) => (
                px(W * x - j * p, H * 0.86 - 13 * p * 1.6 - (4 - q) * -p - ((t * 40) % 6), "#fff"),
                px(W * x + j * p, H * 0.86 - 13 * p * 1.6 - (4 - q) * -p - ((t * 40) % 6), "#fff")
              ),
            ),
          );
      });
      g.globalAlpha = 1 * k;
    },
  },
  clapper: {
    w: "scene scenes director script screenplay oscar oscars",
    d: 2.8,
    draw(g, t, e) {
      let { W, H, u } = e,
        o = t < 0.7 ? eOut(seg(t, 0.15, 0.5)) * 0.5 : 0.5 * (1 - seg(t, 0.7, 0.78));
      [
        [0.13, 0.72],
        [0.87, 0.72],
      ].forEach(([x, y], i) =>
        prop(
          g,
          t,
          2.8,
          W * x,
          H * y,
          u * 0.27,
          () => {
            box(g, -46, -20, 92, 62, 4, "#1d1e27");
            (many(3, (q) =>
              trace(
                g,
                [
                  [-40, -4 + q * 13],
                  [40, -4 + q * 13],
                ],
                "rgba(255,255,255,.35)",
                1.4,
              ),
            ),
              box(g, -46, -20, 92, 13, 0, "#f3f3f5"),
              many(5, (q) => shape(g, `M${-44 + q * 20} -20h9l-8 13h-9z`, "#1d1e27")));
            at(
              g,
              -46,
              -21,
              -o,
              1,
              () => (box(g, 0, -15, 92, 14, 3, "#f3f3f5"), many(5, (q) => shape(g, `M${2 + q * 20} -15h9l8 14h-9z`, "#1d1e27"))),
            );
          },
          { rock: 0.02, lean: i ? 0.1 : -0.1 },
        ),
      );
      t > 0.7 &&
        bursts(g, t, e, 18, () => sparkle(g, 0, 0, 9, "#fff2b8"), {
          x: W * 0.13,
          y: H * 0.64,
          t0: 0.72,
          v: 30,
          life: 0.9,
          s: 2.6,
          fall: 6,
        });
    },
  },
});
