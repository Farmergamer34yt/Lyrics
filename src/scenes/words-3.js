// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// What single words can set off, third set
Object.assign(Stage, {
  flashes: {
    w: "flash flashes flashing paparazzi fame famous celebrity celebrities glamour glam",
    d: 3,
    draw(g, t, e) {
      let { W, H, u, r } = e;
      many(26, (i) => {
        let t0 = r(i) * 2.4,
          k = seg(t, t0, t0 + 0.05) * (1 - seg(t, t0 + 0.05, t0 + 0.45));
        if (k <= 0) return;
        let x = W * ((i * 0.618 + r(1)) % 1),
          y = H * (0.08 + 0.84 * r(i + 30));
        glow(g, () => (soft(g, x, y, u * 26 * k, "235,242,255", 0.8 * k), sparkle(g, x, y, u * 13 * k), sparkle(g, x, y, u * 6 * k)));
      });
    },
  },
  spray: {
    w: "graffiti spray spraypaint paint painted painting tag tagged",
    d: 3.8,
    draw(g, t, e) {
      let { W, H, u, r, c } = e,
        k = seg(t, 0.2, 1.7);
      [
        [W * 0.5, H * 0.2, 0],
        [W * 0.5, H * 0.82, 1],
      ].forEach(([x0, y0, q]) => {
        let w = W * 0.62,
          n = Math.floor(170 * k);
        many(n, (i) => {
          let p = i / 170,
            x = x0 - w / 2 + w * (q ? 1 - p : p),
            y = y0 + Math.sin(p * 9 + q) * u * 3;
          soft(g, x + (r(i) - 0.5) * u * 5, y + (r(i + 200) - 0.5) * u * 5, u * (3 + r(i + 90) * 2.6), csv(c[q]), 0.5);
          i % 17 === 0 &&
            trace(
              g,
              [
                [x, y],
                [x, y + u * 13 * seg(t, 0.4 + p * 1.5, 3) * (0.4 + r(i + 5))],
              ],
              c[q],
              u * 0.6,
            );
        });
        if (k < 1)
          at(
            g,
            x0 - w / 2 + w * (q ? 1 - k : k) + u * 6,
            y0 + u * 6,
            -0.5,
            u * 0.13,
            () => (
              box(g, -22, -10, 44, 84, 6, steel(g, -22, 22)),
              box(g, -22, 12, 44, 40, 0, c[q]),
              box(g, -10, -26, 20, 16, 4, "#dfe4ec")
            ),
          );
      });
    },
  },
  chain: {
    w: "necklace pendant bling medallion iced icy cuban drip dripping",
    d: 3.4,
    draw(g, t, e) {
      let { W, H, u } = e,
        k = eBack(seg(t, 0, 0.7)) * (1 - eIn(seg(t, 2.9, 3.4))),
        s = Math.sin(t * 2.6) * 0.06;
      at(g, W / 2, -u * 4, s, 1, () => {
        let n = 34,
          w = W * 0.34,
          dp = H * 0.44 * k,
          P = (p) => [(p * 2 - 1) * w, (1 - Math.pow(Math.abs(p * 2 - 1), 2.2)) * dp];
        many(n, (i) => {
          let [x, y] = P(i / (n - 1)),
            [x2, y2] = P(Math.min(1, (i + 1) / (n - 1)));
          at(
            g,
            x,
            y,
            Math.atan2(y2 - y, x2 - x) + (i % 2) * 0.3,
            u * 0.1,
            () => (
              g.beginPath(),
              g.ellipse(0, 0, 22, i % 2 ? 9 : 14, 0, 0, TAU),
              (g.strokeStyle = gold(g, -22, 22)),
              (g.lineWidth = 8),
              g.stroke()
            ),
          );
        });
        at(g, 0, dp + u * 9, -s, u * 0.15, () => {
          (shape(
            g,
            "M-34 -26H34L52 -4L0 52L-52 -4Z",
            gradient(g, -50, -26, 50, 50, "#eafcff", "#8fdcff", "#ffffff", "#7cc4f5"),
            "#f2b72f",
            6,
          ),
            shape(g, "M-52 -4H52M-34 -26L-18 -4L0 52L18 -4L34 -26M-18 -4L0 -26L18 -4", null, "rgba(255,255,255,.85)", 2.4));
          many(4, (i) => sparkle(g, [-30, 28, -6, 14][i], [-18, -2, 24, -24][i], 15 * Math.max(0, Math.sin(t * 6 + i * 1.6))));
        });
      });
    },
  },
  driftcar: {
    w: "burnout skrt tires tire wheels rims racecar dashboard",
    d: 3.2,
    front: 1,
    draw(g, t, e) {
      let { W, H, u, r, c } = e,
        k = seg(t, 0.1, 2.5),
        x = -W * 0.2 + W * 1.5 * k,
        y = H * 0.87,
        a = -0.5 * Math.sin(k * 3.14);
      many(46, (i) => {
        let p = i / 46,
          q = t - 0.1 - p * 2.4;
        q > 0 &&
          puff(
            g,
            -W * 0.2 + W * 1.5 * p - u * 13,
            y + u * 2 - q * u * 4,
            u * (3 + q * 9),
            "210,212,222",
            "255,255,255",
            0.42 * (1 - seg(q, 0.2, 1.6)),
          );
      });
      trace(
        g,
        [
          [Math.max(0, x - W * 0.5), y + u * 4],
          [x - u * 8, y + u * 4],
        ],
        "rgba(10,10,14,.5)",
        u * 0.8,
      );
      at(g, x, y, a * 0.24, u * 0.21, () => {
        (shape(g, "M-92 14C-94 -4 -80 -10 -58 -13C-36 -34 -8 -38 14 -37C36 -35 48 -22 58 -13C80 -10 96 -4 97 8L94 16H-92Z", c[0]),
          shape(g, "M-46 -13C-30 -29 -12 -32 4 -32V-13ZM10 -32C28 -31 38 -22 47 -13H10Z", "#121826"),
          shape(g, "M-92 2H96L94 16H-92Z", "rgba(0,0,0,.3)"),
          shape(g, "M-96 -18L-70 -20L-72 -14L-94 -12Z", "#14151c"),
          dot(g, 94, 3, 4, "#fff6cf"),
          box(g, -96, 0, 6, 6, 1, "#ff3333"));
        [-54, 58].forEach(
          (wx) => (
            dot(g, wx, 16, 15, "#0c0c10"),
            at(g, wx, 16, t * 22, 1, () => many(5, (q) => at(g, 0, 0, (q / 5) * TAU, 1, () => box(g, -2, -11, 4, 11, 1, "#e6e9ef")))),
            hoop(g, wx, 16, 11, "#e6e9ef", 1.6)
          ),
        );
        glow(g, () => shape(g, "M98 2L230 -26V40L98 8Z", "rgba(255,240,190,.16)"));
      });
    },
  },
  gem: {
    w: "gem ruby emerald sapphire priceless flawless carat karat",
    d: 3.2,
    draw(g, t, e) {
      let { W, H, u, r } = e;
      many(9, (i) => {
        let k = blip(t - r(i) * 0.7, 2.5 - r(i) * 0.5),
          x = W * ((i * 0.618 + 0.1) % 1),
          y = H * (i % 2 ? 0.16 + 0.12 * r(i) : 0.76 + 0.14 * r(i));
        k > 0 &&
          at(g, x, y, Math.sin(t * 1.6 + i) * 0.2, u * (0.1 + 0.06 * r(i + 9)) * k, () => {
            let q = ["#bdf1ff", "#ffc7dd", "#c9ffd9", "#e2d2ff"][i % 4];
            (shape(g, "M-36 -26H36L56 0L0 56L-56 0Z", gradient(g, -50, -26, 40, 56, "#fff", q, "#fff", q)),
              shape(g, "M-56 0H56M-36 -26L-20 0L0 56L20 0L36 -26M-20 0L0 -26L20 0", null, "rgba(120,160,200,.6)", 2));
            sparkle(g, -18, -14, 26 * Math.max(0, Math.sin(t * 5 + i * 2)));
          });
      });
    },
  },
  dumbbell: {
    w: "gym workout muscle muscles stronger strength lift lifting heavy sweat",
    d: 3,
    shake: 0.25,
    draw(g, t, e) {
      let { W, H, u } = e,
        l = Math.abs(Math.sin(t * 3.1));
      at(g, W / 2, H * 0.88 - l * u * 8, Math.sin(t * 3.1) * 0.02, u * 0.24 * blip(t, 3), () => {
        box(g, -170, -5, 340, 10, 4, steel(g, -170, 170));
        [-1, 1].forEach((s) =>
          [
            [92, 40, 13],
            [108, 52, 14],
            [125, 52, 14],
            [141, 34, 11],
          ].forEach(([x, h, w], q) => box(g, s * x - w / 2, -h, w, h * 2, 5, q % 3 ? "#1b1d26" : "#e5383b")),
        );
      });
      l < 0.12 && t > 0.6 && many(10, (i) => soft(g, W * (0.3 + 0.04 * i), H * 0.95, u * 6, "220,220,230", 0.3));
    },
  },
  streetlamp: {
    w: "street hood block corner alley sidewalk pavement neighborhood ghetto barrio calle",
    d: 3.8,
    draw(g, t, e) {
      let { W, H, u, r } = e,
        f = t < 0.7 ? (Math.sin(t * 60) > 0 ? 1 : 0.2) : 1,
        k = seg(t, 0, 0.4) * (1 - seg(t, 3.3, 3.8));
      [
        [0.09, 1],
        [0.91, -1],
      ].forEach(([x, m]) => {
        let px = W * x,
          ty = H * 0.2;
        g.globalAlpha = 0.95 * k;
        (box(g, px - u * 0.7, ty, u * 1.4, H, 0, "#10111a"),
          trace(
            g,
            [
              [px, ty],
              [px + m * u * 4, ty - u * 4],
              [px + m * u * 11, ty - u * 4],
            ],
            "#10111a",
            u * 1.2,
          ),
          box(g, px + m * u * 11 - u * 3, ty - u * 5.4, u * 6, u * 2.2, u, "#191b27"));
        glow(g, () => {
          (g.beginPath(),
            g.moveTo(px + m * u * 11 - u * 2, ty - u * 3),
            g.lineTo(px + m * u * 11 - u * 24, H),
            g.lineTo(px + m * u * 11 + u * 24, H),
            g.lineTo(px + m * u * 11 + u * 2, ty - u * 3),
            g.closePath());
          ((g.fillStyle = gradient(g, 0, ty, 0, H, `rgba(255,226,150,${0.42 * f})`, "rgba(255,226,150,0)")),
            g.fill(),
            soft(g, px + m * u * 11, ty - u * 3, u * 11, "255,232,170", 0.9 * f));
        });
        many(5, (i) =>
          dot(
            g,
            px + m * u * 11 + Math.sin(t * (5 + i) + i) * u * (3 + i),
            ty + Math.cos(t * (4 + i) + i * 2) * u * 4,
            u * 0.28,
            "rgba(255,244,214,.9)",
          ),
        );
        g.globalAlpha = 1;
      });
    },
  },
  sneakers: {
    w: "sneakers sneaker kicks jays shoes shoe laces nikes zapatos",
    d: 3.2,
    draw(g, t, e) {
      pairOf(
        g,
        t,
        e,
        3.2,
        0.82,
        0.3,
        (q, i) => {
          let h = Math.max(0, Math.sin(q * 6 + i * 1.6)) * 14;
          at(
            g,
            0,
            -h,
            -h * 0.008,
            1,
            () => (
              shape(g, "M-46 16C-50 -4 -44 -30 -32 -34L-14 -32C-8 -20 4 -14 18 -8C36 -2 50 2 52 16Z", "#fff"),
              shape(g, "M-46 14H52C54 24 50 28 44 28H-40C-48 28 -48 20 -46 14Z", "#f1f1f4", "#c9ccd6", 2),
              shape(g, "M-45 2C-30 8 -6 10 6 4L24 -5C36 -1 49 4 52 14H-46Z", e.c[i]),
              shape(g, "M-32 -34L-14 -32L-18 -20C-26 -20 -34 -22 -40 -18Z", e.c[(i + 1) % 3]),
              many(4, (j) =>
                trace(
                  g,
                  [
                    [-10 + j * 7, -24 + j * 4.4],
                    [-1 + j * 7, -14 + j * 3.2],
                  ],
                  "#20222c",
                  2.4,
                ),
              )
            ),
          );
        },
        { flip: 1 },
      );
    },
  },
  petals: {
    w: "petals rosebud bouquet tulip tulips lily violets sunflower sunflowers daisy orchid",
    d: 4,
    draw(g, t, e) {
      downs(
        g,
        t,
        e,
        38,
        (i) =>
          shape(g, "M0 -9C9 -7 10 4 0 10C-10 4 -9 -7 0 -9Z", ["#d3124a", "#f0446f", "#a80d3a", "#ff7a97"][i % 4], "rgba(60,0,20,.25)", 0.6),
        { s: 4.4, v: 0.33, sway: 10 },
      );
      soft(g, e.W * 0.5, e.H, e.u * 60, "220,30,80", 0.18 * seg(t, 0, 0.6));
    },
  },
  candles: {
    w: "candlelight candle flicker flickering vela velas romance shrine",
    d: 4,
    draw(g, t, e) {
      let { W, H, u, r } = e,
        k = eOut(seg(t, 0, 0.7)) * (1 - seg(t, 3.4, 4));
      many(16, (i) => {
        let side = i < 8 ? 0 : 1,
          x = W * (side ? 0.98 - (i - 8) * 0.045 : 0.02 + i * 0.045),
          h = u * (9 + 17 * r(i)),
          y = H + u * 2 - h * k,
          f = 1 + 0.12 * Math.sin(t * 13 + i * 3) + 0.08 * Math.sin(t * 23 + i);
        box(g, x - u * 1.8, y, u * 3.6, h + u * 3, u * 0.6, gradient(g, x - u * 1.8, 0, x + u * 1.8, 0, "#d8c2a2", "#fff4e0", "#c9ae88"));
        trace(
          g,
          [
            [x, y],
            [x, y - u * 1.1],
          ],
          "#2a1c12",
          u * 0.25,
        );
        glow(g, () => soft(g, x, y - u * 3, u * 13 * f, "255,176,80", 0.5 * k));
        at(
          g,
          x + Math.sin(t * 9 + i) * u * 0.2,
          y - u * 0.8,
          0,
          (u * f) / 10,
          () => (
            shape(g, "M0 0C-13 -6 -10 -24 0 -42C10 -24 13 -6 0 0Z", "#ffb43c"),
            shape(g, "M0 -2C-6 -6 -5 -15 0 -25C5 -15 6 -6 0 -2Z", "#fff6d6")
          ),
        );
      });
    },
  },
  smokering: {
    w: "smoke smoking smoked cigarette cigarettes cigar blunt hookah vape fumes humo",
    d: 4,
    draw(g, t, e) {
      let { W, H, u, r } = e;
      many(5, (i) => {
        let q = t - i * 0.55,
          k = seg(q, 0, 2.6);
        if (q <= 0 || k >= 1) return;
        let x = W * (i % 2 ? 0.8 : 0.2) + (i % 2 ? -1 : 1) * W * 0.12 * k,
          y = H * (0.9 - 0.62 * k),
          R = u * (4 + 17 * eOut(k));
        many(22, (j) => {
          let a = (j / 22) * TAU;
          soft(g, x + Math.cos(a) * R, y + Math.sin(a) * R * 0.4, u * (2.6 + 4 * k), "214,218,232", 0.2 * (1 - k) * (0.7 + 0.3 * r(j + i)));
        });
      });
      many(26, (i) => {
        let k = (t * 0.25 + r(i)) % 1;
        soft(
          g,
          W * (0.04 + 0.92 * r(i + 30)) + Math.sin(t + i) * u * 6,
          H * (1.05 - k * 0.8),
          u * (9 + 12 * k),
          "190,196,214",
          0.11 * Math.sin(k * 3.14) * seg(t, 0, 0.6),
        );
      });
    },
  },
  wineglass: {
    w: "vino merlot chardonnay cocktail cocktails martini cabernet copa copas",
    d: 3.4,
    draw(g, t, e) {
      pairOf(
        g,
        t,
        e,
        3.4,
        0.76,
        0.27,
        (q, i) => {
          let s = Math.sin(q * 3 + i) * 5;
          (g.save(),
            g.beginPath(),
            g.moveTo(-27, -62),
            g.bezierCurveTo(-34, -20, -20, 4, 0, 6),
            g.bezierCurveTo(20, 4, 34, -20, 27, -62),
            g.closePath(),
            (g.fillStyle = "rgba(255,255,255,.14)"),
            g.fill(),
            g.clip());
          (g.beginPath(),
            g.moveTo(-40, -26 + s),
            g.quadraticCurveTo(0, -26 - s, 40, -26 + s * 0.4),
            g.lineTo(40, 20),
            g.lineTo(-40, 20),
            g.closePath(),
            (g.fillStyle = i ? "#f7d77a" : "#a3123f"),
            g.fill(),
            g.restore());
          (shape(g, "M-27 -62C-34 -20 -20 4 0 6C20 4 34 -20 27 -62", null, "rgba(255,255,255,.85)", 2.6),
            trace(
              g,
              [
                [0, 6],
                [0, 44],
              ],
              "rgba(255,255,255,.85)",
              3,
            ),
            shape(g, "M-20 46C-10 42 10 42 20 46", null, "rgba(255,255,255,.85)", 3.4),
            shape(g, "M-20 -52C-23 -30 -18 -14 -11 -6", null, "rgba(255,255,255,.55)", 4));
          i && many(6, (j) => dot(g, -10 + j * 4, -4 - ((q * 22 + j * 9) % 26), 1.3, "rgba(255,255,255,.9)"));
        },
        { x: 0.4 },
      );
    },
  },
  silk: {
    w: "silk satin sheets velvet robe lace seda smooth",
    d: 4,
    draw(g, t, e) {
      let { W, H, u, c } = e,
        k = eOut(seg(t, 0, 1)) * (1 - seg(t, 3.3, 4));
      [
        [0.1, 0],
        [0.88, 1],
      ].forEach(([yy, q]) => {
        many(9, (i) => {
          let p = [],
            f = i / 9;
          for (let x = 0; x <= W; x += 18)
            p.push([
              x,
              H * yy + (f - 0.5) * u * 24 * Math.sin((x / W) * 5 + t * 1.1 + q * 2 + f * 1.4) + Math.sin((x / W) * 3 + t * 0.9) * u * 5,
            ]);
          g.globalAlpha = 0.4 * k;
          trace(g, p, i % 3 === 1 ? "#fff" : c[q], u * (i % 3 === 1 ? 0.5 : 3.4));
          g.globalAlpha = 1;
        });
      });
    },
  },
  saxophone: {
    w: "sax saxophone jazz blues trumpet trombone horn horns brass saxofon trompeta",
    d: 3.8,
    draw(g, t, e) {
      let { c } = e;
      pairOf(
        g,
        t,
        e,
        3.8,
        0.62,
        0.36,
        (q, i) => {
          let f = gold(g, -40, 40);
          (shape(g, "M-34 -78C-24 -90 -14 -84 -10 -72L6 20C8 34 22 36 26 22C30 6 34 -6 48 -12", null, "#8a5a06", 22),
            shape(g, "M-34 -78C-24 -90 -14 -84 -10 -72L6 20C8 34 22 36 26 22C30 6 34 -6 48 -12", null, f, 17),
            shape(g, "M22 10C28 -10 28 -24 22 -36C38 -34 58 -26 66 -12C54 -10 40 0 34 14Z", f, "#8a5a06", 3),
            g.beginPath(),
            g.ellipse(45, -24, 25, 9, 0.52, 0, TAU),
            (g.fillStyle = "#6a4306"),
            g.fill());
          (trace(
            g,
            [
              [-34, -78],
              [-48, -74],
            ],
            "#15151c",
            9,
          ),
            many(6, (j) => dot(g, -6 + j * 2, -52 + j * 13, 5, "#fff2c0")));
          many(4, (j) => {
            let k = (q * 0.6 + j / 4) % 1;
            g.globalAlpha = Math.sin(k * 3.14);
            at(g, 60 + k * 26 + Math.sin(k * 6 + j) * 8, -36 - k * 54, 0.2, 1.9, () => shape(g, NOTE, c[j % 3]));
            g.globalAlpha = 1;
          });
        },
        { x: 0.37, flip: 1 },
      );
    },
  },
  pianokeys: {
    w: "piano keys keyboard chopin sonata melodia pianist",
    d: 3.8,
    draw(g, t, e) {
      let { W, H, u, r, c } = e,
        k = eOut(seg(t, 0, 0.6)) * (1 - eIn(seg(t, 3.2, 3.8))),
        n = 28,
        w = W / n,
        y0 = H - u * 21 * k;
      many(n, (i) => {
        let hit = Math.max(0, 1 - ((t * 2.1 + r(i) * 7) % 3.1) / 0.6),
          d = hit * u * 1.2;
        (box(g, i * w + 1, y0 + d, w - 2, u * 25, u * 0.7, hit > 0 ? c[i % 3] : gradient(g, 0, y0, 0, H, "#fff", "#d9dde6")),
          hit > 0.05 && glow(g, () => soft(g, (i + 0.5) * w, y0, u * 15 * hit, csv(c[i % 3]), 0.8 * hit)));
      });
      many(
        n,
        (i) =>
          [0, 1, 3, 4, 5].includes(i % 7) &&
          box(g, (i + 1) * w - w * 0.3, y0 - u * 0.4, w * 0.6, u * 13, u * 0.5, gradient(g, 0, y0, 0, y0 + u * 13, "#34363f", "#07070b")),
      );
    },
  },
  hats: {
    w: "hat hats cowboy cowboys cowgirl cowgirls fedora rodeo sombrero gentleman",
    d: 3.4,
    draw(g, t, e) {
      let { W, H, u, r } = e;
      many(9, (i) => {
        let q = t - r(i) * 0.6;
        if (q < 0) return;
        let x = W * ((i + 0.5) / 9),
          y = H * 1.06 - (u * (62 + 24 * r(i + 4)) * q * 1.9 - u * 62 * q * q * 0.92);
        at(g, x + (r(i + 7) - 0.5) * u * 16 * q, y, (r(i + 20) - 0.5) * 6 * q, u * 0.12, () => {
          let f = ["#8a5a2c", "#e8dcc0", "#2b2430", "#6b3f1e"][i % 4];
          (shape(
            g,
            "M-66 14C-40 4 -34 6 -26 6L-20 -34C-14 -46 -4 -34 0 -34C4 -34 14 -46 20 -34L26 6C34 6 40 4 66 14C46 34 -46 34 -66 14Z",
            f,
            "rgba(0,0,0,.35)",
            2.5,
          ),
            shape(g, "M-26 6L-24 -6C-10 2 10 2 24 -6L26 6C10 13 -10 13 -26 6Z", e.c[i % 3]));
        });
      });
    },
  },
  lasershow: {
    w: "rave raving festival edm techno hardstyle lightshow",
    d: 3.4,
    draw(g, t, e) {
      let { W, H, u, c } = e,
        k = seg(t, 0, 0.2) * (1 - seg(t, 2.9, 3.4));
      glow(g, () => {
        [
          [0, H, -0.8],
          [W, H, -2.34],
          [0, 0, 0.8],
          [W, 0, 2.34],
        ].forEach(([x, y, a], q) =>
          many(7, (i) => {
            let b = a + (i - 3) * 0.12 * (1 + 0.6 * Math.sin(t * 2.4 + q)) + Math.sin(t * 1.7 + q * 1.3) * 0.32,
              al = k * (0.35 + 0.65 * Math.abs(Math.sin(t * 5 + i + q)));
            g.globalAlpha = al * 0.35;
            trace(
              g,
              [
                [x, y],
                [x + Math.cos(b) * W * 1.3, y + Math.sin(b) * W * 1.3],
              ],
              c[(q + i) % 3],
              u * 1.6,
            );
            g.globalAlpha = al;
            trace(
              g,
              [
                [x, y],
                [x + Math.cos(b) * W * 1.3, y + Math.sin(b) * W * 1.3],
              ],
              c[(q + i) % 3],
              u * 0.3,
            );
          }),
        );
        g.globalAlpha = 1;
      });
    },
  },
  equalizer: {
    w: "rhythm treble amplifier decibel decibels soundwave soundwaves sound sounds ritmo",
    d: 3.4,
    draw(g, t, e) {
      let { W, H, u, c } = e,
        k = eOut(seg(t, 0, 0.4)) * (1 - seg(t, 2.9, 3.4)),
        n = 40,
        w = W / n;
      many(n, (i) => {
        let v = Math.abs(Math.sin(i * 0.7 + t * 6) * Math.sin(i * 0.23 - t * 3.1)) * (0.4 + 0.6 * Math.abs(Math.sin(t * 6.4))) * k,
          m = Math.floor(v * 11);
        many(m, (q) => {
          g.fillStyle = q > 8 ? "#ff4d5e" : q > 5 ? "#ffd23d" : c[i % 2 ? 1 : 0];
          g.globalAlpha = 0.9;
          (g.fillRect(i * w + 2, H - (q + 1) * u * 2.7, w - 4, u * 2), g.fillRect(i * w + 2, q * u * 2.7 * 0.6, w - 4, u * 1.2));
        });
      });
      g.globalAlpha = 1;
    },
  },
  glowsticks: {
    w: "glowstick glowsticks lightstick lightsticks neon fluorescent fan fandom",
    d: 3.6,
    draw(g, t, e) {
      let { W, H, u, r, c } = e,
        k = eOut(seg(t, 0, 0.5)) * (1 - seg(t, 3.1, 3.6));
      many(34, (i) => {
        let x = (W * (i + 0.5)) / 34,
          y = H + u * (3 + 6 * r(i)) - u * 10 * k,
          a = Math.sin(t * 5 + (i % 2) * 0.5 + r(i)) * 0.55,
          col = c[i % 3];
        at(
          g,
          x,
          y,
          a,
          u * 0.1,
          () => (
            trace(
              g,
              [
                [0, 40],
                [0, -30],
              ],
              "#0b0a14",
              16,
            ),
            box(g, -5, -46, 10, 22, 4, "#e9ecf5"),
            (g.lineCap = "round"),
            glow(
              g,
              () => (
                (g.globalAlpha = 0.35),
                trace(
                  g,
                  [
                    [0, -52],
                    [0, -112],
                  ],
                  col,
                  28,
                ),
                (g.globalAlpha = 1),
                trace(
                  g,
                  [
                    [0, -52],
                    [0, -112],
                  ],
                  col,
                  13,
                ),
                trace(
                  g,
                  [
                    [0, -56],
                    [0, -108],
                  ],
                  "#fff",
                  5,
                )
              ),
            )
          ),
        );
      });
    },
  },
  bassdrop: {
    w: "subwoofer woofer dubstep wobble basslines bassline 808s",
    d: 3,
    cls: "quake",
    dur: 1100,
    shake: 0.8,
    flash: 0.2,
    draw(g, t, e) {
      let { W, H, u, r, c } = e,
        cx = W / 2,
        cy = H / 2;
      glow(g, () =>
        many(5, (i) => {
          let k = seg(t, i * 0.24, 1.2 + i * 0.24);
          if (k <= 0 || k >= 1) return;
          g.beginPath();
          for (let a = 0; a <= 72; a++) {
            let q = (a / 72) * TAU,
              R = W * 0.62 * eOut(k) * (1 + 0.035 * Math.sin(q * 14 + t * 24) * (1 - k));
            g.lineTo(cx + Math.cos(q) * R, cy + Math.sin(q) * R * 0.62);
          }
          (g.closePath(),
            (g.strokeStyle = c[i % 3]),
            (g.globalAlpha = (1 - k) * 0.9),
            (g.lineWidth = u * (3.4 * (1 - k) + 0.4)),
            g.stroke(),
            (g.globalAlpha = 1));
        }),
      );
    },
  },
  glitchbox: {
    w: "error errors crash404 corrupted corrupt malfunction bug bugs hacked hacker hack virus",
    d: 2.6,
    cls: "glitch",
    dur: 1300,
    draw(g, t, e) {
      let { W, H, u, r, c } = e,
        q = Math.floor(t * 14);
      many(26, (i) => {
        let k = r(i * 7 + q);
        if (k < 0.45) return;
        g.globalAlpha = 0.75 * (1 - seg(t, 2, 2.6));
        let h = u * (0.6 + 5 * r(i + q * 3)),
          y = H * r(i * 3 + q),
          w = W * (0.04 + 0.34 * r(i + q));
        ((g.fillStyle = [c[0], c[1], "#ffffff", "#00f0ff", "#ff0055"][i % 5]), g.fillRect(W * r(i * 5 + q * 2) - w / 2, y, w, h));
      });
      g.globalAlpha = 1;
      [
        [0.13, 0.24],
        [0.8, 0.74],
        [0.72, 0.2],
      ].forEach(([x, y], i) => {
        let k = blip(t - 0.15 - i * 0.2, 2.1 - i * 0.2, 0.18, 0.12);
        k > 0 &&
          many(3, (d) =>
            at(
              g,
              W * x + d * u * 1.4,
              H * y + d * u * 1.4,
              0,
              u * 0.19 * k,
              () => (
                box(g, -62, -36, 124, 72, 3, "#dcdce4"),
                box(g, -59, -33, 118, 14, 0, d === 2 ? "#1a3fd6" : "#8b8fa3"),
                box(g, 46, -31, 11, 10, 1, "#dcdce4"),
                shape(g, "M-40 24L-26 -2L-12 24Z", "#ffce2e", "#4a3a00", 2),
                box(g, -27.4, 6, 3, 9, 0, "#4a3a00"),
                box(g, -2, 0, 50, 4, 0, "#5b5f70"),
                box(g, -2, 9, 36, 4, 0, "#5b5f70")
              ),
            ),
          );
      });
    },
  },
  cassette: {
    w: "cassette cassettes tape tapes mixtape walkman radio stereo",
    d: 3.6,
    draw(g, t, e) {
      let { c } = e;
      pairOf(
        g,
        t,
        e,
        3.6,
        0.74,
        0.27,
        (q, i) => {
          (box(g, -56, -36, 112, 72, 7, "#22232e"),
            box(g, -48, -29, 96, 46, 4, "#f2ead8"),
            box(g, -48, -18, 96, 7, 0, c[i]),
            box(g, -48, -10, 96, 5, 0, c[(i + 1) % 3]),
            box(g, -30, -8, 60, 21, 8, "#22232e"),
            shape(g, "M-34 36L-28 21H28L34 36Z", "#34364a"));
          [-19, 19].forEach((x) =>
            at(
              g,
              x,
              2.5,
              q * 3,
              1,
              () => (
                dot(g, 0, 0, 8.4, "#fff"),
                many(6, (j) => at(g, 0, 0, (j / 6) * TAU, 1, () => box(g, -1.3, -8, 2.6, 4, 0, "#22232e")))
              ),
            ),
          );
        },
        { gap: 0.18 },
      );
    },
  },
  // a small cat of this app's own runs through a game of blocks
  arcade: {
    w: "arcade nintendo pixel pixels joystick videogame retro",
    d: 3.8,
    draw(g, t, e) {
      let { W, H, u, c } = e,
        p = u * 0.92,
        k = Math.min(eOut(seg(t, 0, 0.35)), 1 - eIn(seg(t, 3.4, 3.8))),
        fl = H * 1.02 - k * u * 13,
        run = t * 9,
        hop = (t * 0.9) % 1,
        up = Math.sin(Math.min(1, hop / 0.62) * Math.PI) * u * 17;
      let body = ["...........#..#", "#..........####", "#..........#o#o", ".#..###########", "..############.", "...###########."],
        legs = [
          ["...##......##..", "..#..#....#..#."],
          ["....##....##...", "....#.#..#.#..."],
        ][up > 1 ? 0 : Math.floor(run) % 2];
      let put = (rows, x, y, m) =>
        rows.forEach((l, yy) =>
          [...l].forEach(
            (ch, xx) => m[ch] && ((g.fillStyle = m[ch]), g.fillRect(Math.round(x + xx * p), Math.round(y + yy * p), p + 0.6, p + 0.6)),
          ),
        );
      many(Math.ceil(W / (u * 8)) + 2, (i) => {
        let x = i * u * 8 - ((t * u * 42) % (u * 8));
        ((g.fillStyle = c[i % 2 ? 0 : 1]),
          g.fillRect(x, fl, u * 7.7, u * 16),
          (g.fillStyle = "rgba(255,255,255,.38)"),
          g.fillRect(x, fl, u * 7.7, u * 1.2),
          (g.fillStyle = "rgba(0,0,0,.28)"),
          g.fillRect(x + u * 6.6, fl, u * 1.1, u * 16));
      });
      many(5, (i) => {
        let x = W * (0.1 + i * 0.22) - ((t * u * 9) % (u * 8)),
          y = H * (0.1 + 0.08 * (i % 2)) - (1 - k) * u * 30;
        put(["..####....", ".########.", "##########"], x, y, { "#": "rgba(255,255,255,.75)" });
      });
      many(9, (i) => {
        let x = W * (1.05 - ((t * 0.16 + i * 0.135) % 1.2)),
          s = Math.abs(Math.cos(t * 5 + i));
        if (x < W * 0.47 && x > W * 0.4) return;
        at(g, x, fl - u * (13 + 9 * Math.sin(((i % 3) / 2) * Math.PI)), 0, [Math.max(0.15, s) * k, k], () =>
          put([".####.", "######", "##++##", "##++##", "######", ".####."], -3 * p, -3 * p, { "#": "#ffd23f", "+": "#fff3b0" }),
        );
      });
      put(body.concat(legs), W * 0.44, fl - 8 * p - up, { "#": "#fff4de", o: "#22202e" });
      ((g.fillStyle = "rgba(0,0,0,.3)"), g.fillRect(W * 0.44 + 2 * p, fl, 11 * p * (1 - up / (u * 34)), p * 0.8));
    },
  },
  palmtree: {
    w: "palm palms paradise tropical island islands california hawaii miami caribbean playa isla havana",
    d: 4,
    draw(g, t, e) {
      let { W, H, u } = e,
        k = eBack(seg(t, 0, 0.8)) * (1 - eIn(seg(t, 3.5, 4)));
      soft(g, W * 0.5, H * 1.02, u * 70, "255,150,90", 0.36 * k);
      [
        [0.07, 1, 1],
        [0.94, -1, 1.12],
      ].forEach(([x, m, s]) =>
        at(g, W * x, H * 1.02, 0, [m * u * 0.36 * s * k, u * 0.36 * s * k], () => {
          shape(g, "M-9 0C-4 -60 4 -110 26 -150L36 -146C16 -106 10 -56 9 0Z", "#17131f");
          many(8, (i) =>
            at(g, 31, -150, -2.75 + i * 0.46 + Math.sin(t * 1.3 + i) * 0.05, 1, () =>
              shape(g, "M0 0C24 -20 62 -18 86 12C62 0 56 2 50 10C44 0 38 0 32 8C26 -2 16 -2 0 0Z", "#17131f"),
            ),
          );
          [
            [24, -142],
            [36, -140],
            [31, -134],
          ].forEach(([a, b]) => dot(g, a, b, 6, "#3a2a22"));
        }),
      );
    },
  },
  amp: {
    w: "amp amps guitar guitars riff riffs feedback distortion loudest guitarra",
    d: 3.4,
    shake: 0.3,
    draw(g, t, e) {
      let { c } = e;
      pairOf(g, t, e, 3.4, 0.72, 0.36, (q, i, m) => {
        let b = Math.abs(Math.sin(q * 9)) * 2;
        (box(g, -44, -52, 88, 104, 5, "#15151a"),
          box(g, -44, -52, 88, 17, 5, "#d9b04a"),
          many(6, (j) => dot(g, -34 + j * 12, -43.5, 3.4, "#15151a")),
          box(g, -38, -31, 76, 77, 3, "#26262e"),
          hoop(g, 0, 8, 30 + b, "#3b3b46", 4),
          hoop(g, 0, 8, 20 + b, "#34343f", 3),
          dot(g, 0, 8, 9 + b, "#454552"));
        many(9, (j) =>
          trace(
            g,
            [
              [-38, -27 + j * 9],
              [38, -27 + j * 9],
            ],
            "rgba(255,255,255,.05)",
            1,
          ),
        );
        glow(g, () =>
          many(3, (j) => {
            let k = (q * 1.8 + j / 3) % 1;
            g.globalAlpha = 1 - k;
            (g.beginPath(), g.arc(0, 8, 40 + k * 60, m > 0 ? 2.5 : 2.5, 3.8), (g.strokeStyle = c[i]), (g.lineWidth = 4), g.stroke());
            g.globalAlpha = 1;
          }),
        );
      });
    },
  },
  guitarsolo: {
    w: "solo shred shredding hendrix gibson fender strings string strum strumming cuerdas",
    d: 3.6,
    draw(g, t, e) {
      let { W, H, u, c } = e,
        k = blip(t, 3.6);
      at(g, W * 0.84, H * 0.66, -0.62 + Math.sin(t * 6) * 0.05, u * 0.36 * k, () => {
        (shape(
          g,
          "M-42 -6C-52 -34 -34 -44 -18 -32C-8 -26 4 -22 14 -24L20 12C6 14 -4 20 -10 30C-24 50 -56 38 -50 14C-49 6 -40 4 -42 -6Z",
          c[0],
          "#120d18",
          3,
        ),
          shape(g, "M-30 -14C-20 -20 -6 -14 4 -12L6 6C-6 8 -14 16 -24 16C-34 12 -36 -6 -30 -14Z", "#fff"),
          box(g, 10, -9, 106, 9, 2, "#6b4322"),
          shape(g, "M116 -13L142 -20L146 -6L118 2Z", "#6b4322"),
          many(6, (j) => dot(g, 121 + j * 4, -15 - (j % 2) * 2, 1.8, "#e8ebf2")));
        many(4, (j) =>
          trace(
            g,
            Array.from({ length: 13 }, (_, x) => [-24 + x * 11.6, -8 + j * 2 + Math.sin(x * 2.2 + t * 40 + j) * 0.9]),
            "#f1f3f8",
            0.7,
          ),
        );
        [
          [-14, -8],
          [-4, -7],
        ].forEach(([a, b]) => box(g, a, b, 4, 11, 1.5, "#1b1b22"));
      });
      glow(g, () =>
        many(
          2,
          (i) =>
            Math.sin(t * 13 + i * 2) > 0.1 &&
            bolt(
              g,
              zapLine(
                W * 0.72,
                H * 0.72,
                W * (0.08 + i * 0.12),
                H * (0.1 + i * 0.75),
                u * 16,
                (n) => e.r(n + Math.floor(t * 13) * 11 + i * 70),
                i,
                12,
              ),
              c[i],
              u * 0.35,
            ),
        ),
      );
    },
  },
  sparks: {
    w: "ignite ignited welding grind grinding friction ember embers flare",
    d: 3,
    draw(g, t, e) {
      let { W, H } = e;
      glow(g, () =>
        [
          [0.08, -0.9],
          [0.92, -2.24],
          [0.5, -1.57],
        ].forEach(([x, a], q) =>
          bursts(
            g,
            t,
            e,
            70,
            (i) =>
              trace(
                g,
                [
                  [0, 0],
                  [16, 0],
                ],
                i % 3 ? "#ffc65a" : "#fff5d6",
                2.4,
              ),
            { x: W * x, y: H * 1.02, a0: a, fan: 0.9, v: 118, s: 2.6, life: 1.5, late: 1.3, fall: 46, turn: 3 },
          ),
        ),
      );
    },
  },
  drumkit: {
    w: "drum drums drummer drumming snare cymbal drumstick drumsticks beats tambor tambores bateria percussion",
    d: 3.6,
    draw(g, t, e) {
      let { W, H, u, c } = e,
        h = (q) => Math.pow(Math.max(0, Math.sin(t * 7 + q)), 6),
        tom = (x, y, w, hh, f, q) =>
          at(
            g,
            x,
            y + h(q) * 1.6,
            0,
            1,
            () => (
              box(g, -w / 2, 0, w, hh, 5, f),
              g.beginPath(),
              g.ellipse(0, 0, w / 2, w * 0.13, 0, 0, TAU),
              (g.fillStyle = "#f3f0e8"),
              g.fill(),
              (g.strokeStyle = "#cfd4dd"),
              (g.lineWidth = 3),
              g.stroke(),
              many(4, (j) =>
                trace(
                  g,
                  [
                    [-w / 2 + 6 + (j * (w - 12)) / 3, 6],
                    [-w / 2 + 6 + (j * (w - 12)) / 3, hh - 4],
                  ],
                  "rgba(255,255,255,.5)",
                  2,
                ),
              )
            ),
          );
      at(g, W / 2, H * 0.99, 0, u * 0.32 * blip(t, 3.6), () => {
        [
          [-92, -96, 0],
          [92, -102, 2],
        ].forEach(
          ([x, y, q]) => (
            trace(
              g,
              [
                [x, y],
                [x * 0.86, 0],
              ],
              "#8b929e",
              3,
            ),
            at(
              g,
              x,
              y,
              Math.sin(t * 17 + q) * 0.16 * (0.3 + h(q)),
              1,
              () => (g.beginPath(), g.ellipse(0, 0, 40, 6, 0, 0, TAU), (g.fillStyle = gold(g, -40, 40)), g.fill()),
            )
          ),
        );
        (tom(-32, -84, 46, 28, c[0], 0.4),
          tom(32, -84, 46, 28, c[0], 1.6),
          tom(-86, -46, 48, 24, "#e6e9ef", 2.6),
          tom(84, -48, 56, 44, c[0], 3.3));
        let b = 1 + h(1) * 0.05;
        (dot(g, 0, -26, 45 * b, c[0]),
          dot(g, 0, -26, 38 * b, "#f3f0e8"),
          hoop(g, 0, -26, 45, "#cfd4dd", 4),
          at(g, 0, -26, 0, 2.1, () => shape(g, STAR, c[1])));
        [
          [-1, 0.4],
          [1, 1.6],
        ].forEach(([s, q]) =>
          at(g, s * 62, -128, s * (-0.9 + h(q) * 0.62), 1, () =>
            trace(
              g,
              [
                [0, 0],
                [0, 50],
              ],
              "#e7c48f",
              5,
            ),
          ),
        );
      });
    },
  },
});
