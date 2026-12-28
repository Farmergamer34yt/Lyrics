// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// What single words can set off, fourth set
Object.assign(Stage, {
  pyro: {
    w: "pyro flamethrower fireball fuego incendio burner blaze blazing",
    d: 3,
    cls: "heat",
    dur: 2200,
    draw(g, t, e) {
      let { W, H, u, r } = e;
      glow(g, () =>
        [0.07, 0.2, 0.8, 0.93].forEach((x, q) => {
          let p = Math.max(0, Math.sin((t - q * 0.08) * 5.4)) * (1 - seg(t, 2.5, 3));
          many(38, (i) => {
            let k = (t * 2.3 + r(i + q * 40)) % 1,
              y = H - k * H * 0.72 * p;
            at(g, W * x + (r(i) - 0.5) * u * 9 * k, y, 0, [0.7, 1.5], () =>
              soft(
                g,
                0,
                0,
                u * (3 + 8 * Math.sin(k * 3.14)) * p,
                k < 0.22 ? "255,236,180" : k < 0.6 ? "255,136,36" : "200,40,16",
                0.7 * (1 - k),
              ),
            );
          });
        }),
      );
    },
  },
  anvil: {
    w: "iron steel metal hammer hammers forge forged blacksmith anvil hierro acero",
    d: 3.2,
    shake: 0.3,
    draw(g, t, e) {
      let { W, H, u } = e,
        hit = (t * 1.5) % 1,
        sw = hit < 0.28 ? 1 - eIn(hit / 0.28) : eOut((hit - 0.28) / 0.72);
      at(g, W * 0.5, H * 0.97, 0, u * 0.3 * blip(t, 3.2), () => {
        (shape(
          g,
          "M-64 -58H40C58 -58 78 -52 90 -44C70 -38 54 -36 40 -30V-24C24 -20 18 -12 20 0H-28C-26 -14 -34 -22 -50 -26V-34H-64Z",
          gradient(g, 0, -58, 0, 0, "#7c8595", "#3b4150", "#23262f"),
        ),
          box(g, -64, -60, 106, 6, 2, "#c4cbd8"));
        at(g, -78, -96, -0.95 * sw + 0.12, 1, () => (box(g, -44, -5, 96, 10, 3, "#7a4c27"), box(g, 44, -22, 26, 44, 4, steel(g, 44, 70))));
        hit > 0.27 && hit < 0.42 && glow(g, () => soft(g, -14, -60, 46, "255,220,140", 0.9));
      });
      many(3, (n) => {
        let q = t - (n + 0.28) / 1.5;
        q > 0 &&
          q < 1.1 &&
          bursts(
            g,
            t,
            e,
            22,
            () =>
              trace(
                g,
                [
                  [0, 0],
                  [14, 0],
                ],
                "#ffd98a",
                2.2,
              ),
            { x: W * 0.485, y: H * 0.97 - u * 18, t0: (n + 0.28) / 1.5, v: 44, s: 2, life: 0.9, a0: -1.57, fan: 2.6 },
          );
      });
    },
  },
  ravens: {
    w: "raven ravens crow crows vulture vultures omen curse cursed cuervo bat bats",
    d: 3.8,
    draw(g, t, e) {
      let { W, H, u, r } = e;
      many(17, (i) => {
        let k = (t - r(i) * 1.1) * (0.36 + r(i + 5) * 0.2),
          m = i % 2 ? 1 : -1;
        if (k < 0 || k > 1.2) return;
        at(
          g,
          W / 2 - m * W * 0.62 + m * W * 1.28 * k,
          H * (0.08 + 0.7 * r(i + 20)) + Math.sin(k * 6 + i) * u * 6,
          m * 0.08,
          [m * u * (0.1 + 0.1 * r(i + 60)), u * (0.1 + 0.1 * r(i + 60))],
          () => {
            let f = Math.sin(t * 12 + i * 2);
            (shape(g, "M-34 2C-16 -8 6 -9 20 -4L36 0L20 5C4 11 -14 8 -26 6L-46 12Z", "#08070d"),
              at(g, 2, -2, 0, [1, f], () => shape(g, "M-14 0C-18 -26 -6 -46 18 -58C12 -42 16 -26 16 0Z", "#0d0b14")),
              dot(g, 22, -2, 1.8, "#ff3b30"));
          },
        );
      });
    },
  },
  rockhorns: {
    w: "rocknroll rockstar rockstars rebel rebels headbang mosh moshpit punks roquero",
    d: 3.2,
    draw(g, t, e) {
      let { W, H, u, r, c } = e;
      many(11, (i) => {
        let x = W * ((i + 0.5) / 11),
          k = eBack(seg(t, r(i) * 0.4, 0.55 + r(i) * 0.4)) * (1 - eIn(seg(t, 2.7, 3.2))),
          b = Math.abs(Math.sin(t * 6.5 + i * 0.4)) * u * 4;
        at(
          g,
          x,
          H + u * 4 - b - u * (3 + 5 * r(i + 4)) * k + (1 - k) * u * 34,
          Math.sin(t * 6.5 + i) * 0.1,
          u * (0.2 + 0.07 * r(i + 9)),
          () => {
            let f = ["#e8b48c", "#8d5a3b", "#c98a62", "#f1c8a4"][i % 4];
            (box(g, -15, -4, 30, 70, 8, c[i % 3]),
              box(g, -14, -16, 28, 24, 6, f),
              box(g, -22, -58, 44, 46, 13, f),
              box(g, -22, -100, 11, 52, 5.5, f),
              box(g, 11, -96, 11, 48, 5.5, f),
              box(g, -10, -60, 10, 22, 5, "rgba(0,0,0,.16)"),
              box(g, 1, -60, 10, 22, 5, "rgba(0,0,0,.16)"),
              at(g, -16, -26, 0.5, 1, () => box(g, -4, -20, 26, 11, 5.5, f)));
          },
        );
      });
    },
  },
  safetypins: {
    w: "anarchy riot pins badge badges leather mohawk patch patches",
    d: 3.2,
    draw(g, t, e) {
      let { c } = e;
      downs(
        g,
        t,
        e,
        20,
        (i) => {
          if (i % 2)
            return (
              g.beginPath(),
              g.moveTo(-10, -3),
              g.lineTo(8, -3),
              g.arc(9, 0, 3, -1.57, 1.57),
              g.lineTo(-10, 3),
              (g.strokeStyle = "#dfe4ec"),
              (g.lineWidth = 1.5),
              (g.lineCap = "round"),
              g.stroke(),
              box(g, -14, -4.6, 7, 9.2, 3, "#aeb6c4")
            );
          (dot(g, 0, 0, 9.5, "#15151b"),
            dot(g, 0, 0, 8.4, c[(i / 2) % 3]),
            i % 4 ? shape(g, "M-1 -6L4 -6L1 -1H5L-3 7L-1 1H-5Z", "#fff") : at(g, 0, 0, 0, 0.62, () => shape(g, STAR, "#fff")),
            shape(g, "M-6 -4C-4 -7 -1 -7.6 1 -7.4", null, "rgba(255,255,255,.7)", 1));
        },
        { s: 6.5, v: 0.5 },
      );
    },
  },
  boombox: {
    w: "boombox ghettoblaster funk mixtapes blasting hiphop breakdance",
    d: 3.6,
    draw(g, t, e) {
      let { W, H, u, c } = e;
      pairOf(g, t, e, 3.6, 0.78, 0.29, (q, i) => {
        let b = 1 + Math.abs(Math.sin(q * 7)) * 0.12;
        (shape(g, "M-46 -34V-52H46V-34", null, "#8b929e", 6),
          box(g, -66, -36, 132, 72, 8, "#23242e"),
          box(g, -62, -32, 124, 13, 3, "#b9c0cc"),
          many(9, (j) =>
            box(g, -56 + j * 8, -29 + (1 - Math.abs(Math.sin(q * 8 + j))) * 7, 5, 7 * Math.abs(Math.sin(q * 8 + j)) + 1, 0, c[j % 3]),
          ),
          box(g, 24, -29, 32, 7, 2, "#15161d"));
        [-39, 39].forEach((x) => (dot(g, x, 9, 22, "#3a3c4a"), dot(g, x, 9, 18 * b, "#14151b"), dot(g, x, 9, 8 * b, c[i])));
        (box(g, -14, -10, 28, 24, 3, "#d9dee7"),
          box(g, -10, -5, 20, 10, 2, "#23242e"),
          many(4, (j) => box(g, -14 + j * 7.4, 18, 6, 6, 1, "#aab2c0")));
      });
    },
  },
  polaroids: {
    w: "photograph photographs photos snapshot snapshots memories polaroid polaroids recuerdos fotos",
    d: 4.2,
    draw(g, t, e) {
      let { W, H, u, r, c } = e;
      [
        [0.1, 0.3],
        [0.89, 0.27],
        [0.13, 0.76],
        [0.87, 0.78],
        [0.3, 0.12],
        [0.7, 0.9],
      ].forEach(([x, y], i) => {
        let k = eOut(seg(t, i * 0.22, i * 0.22 + 0.5)) * (1 - seg(t, 3.7, 4.2)),
          dev = seg(t, i * 0.22 + 0.3, i * 0.22 + 1.8);
        k > 0 &&
          at(g, W * x, H * y, (r(i) - 0.5) * 0.6 + (1 - k) * 1.4, u * 0.26 * (1.9 - 0.9 * k), () => {
            g.globalAlpha = k;
            (box(g, -30, -34, 60, 72, 1.5, "rgba(0,0,0,.35)"),
              box(g, -32, -38, 60, 72, 1.5, "#fbf8f0"),
              box(g, -27, -33, 50, 48, 0, "#2b2b30"));
            g.globalAlpha = k * dev;
            (box(g, -27, -33, 50, 48, 0, gradient(g, 0, -33, 0, 15, c[i % 3], c[(i + 1) % 3])),
              i % 3 === 0
                ? (dot(g, -2, -12, 9, "#fff2c8"), shape(g, "M-27 6C-14 -4 2 8 23 -2V15H-27Z", "rgba(20,14,40,.7)"))
                : i % 3 === 1
                  ? at(g, -2, -8, 0, 0.42, () => shape(g, HEART, "#fff"))
                  : (shape(g, "M-27 15L-12 -14L0 4L8 -8L23 15Z", "rgba(20,14,40,.65)"), dot(g, 12, -22, 5, "#fff")));
            g.globalAlpha = 1;
          });
      });
    },
  },
  paperplane: {
    w: "airplane airplanes plane planes flight flights travel traveling journey wanderlust avion viaje",
    d: 4,
    draw(g, t, e) {
      let { W, H, u, c } = e;
      many(3, (i) => {
        let k = seg(t, i * 0.45, 2.9 + i * 0.45),
          P = (p) => [W * (-0.08 + 1.18 * p), H * (0.82 - 0.26 * i) - Math.sin(p * 3.14) * H * 0.34 + Math.sin(p * 9 + i) * u * 4],
          pts = [];
        if (k <= 0 || k >= 1) return;
        for (let p = Math.max(0, k - 0.34); p <= k; p += 0.01) pts.push(P(p));
        (g.setLineDash([u * 1.2, u * 1.4]), pts.length > 1 && trace(g, pts, "rgba(255,255,255,.55)", u * 0.3), g.setLineDash([]));
        let [x, y] = P(k),
          [x2, y2] = P(k + 0.01);
        at(
          g,
          x,
          y,
          Math.atan2(y2 - y, x2 - x),
          u * 0.17,
          () => (
            shape(g, "M46 0L-36 -30L-20 0Z", "#ffffff"),
            shape(g, "M46 0L-20 0L-30 20Z", "#c9d1e2"),
            shape(g, "M46 0L-36 30L-20 0Z", "#e9edf6"),
            shape(g, "M-26 -20L-10 -14", null, c[i], 5)
          ),
        );
      });
    },
  },
  bicycle: {
    w: "bicycle bike bikes cycling pedal bicicleta childhood playground skateboard",
    d: 4,
    draw(g, t, e) {
      let { W, H, u, c } = e,
        x = -W * 0.12 + W * 1.24 * seg(t, 0, 3.9),
        y = H * 0.89;
      trace(
        g,
        [
          [0, y + u * 6.6],
          [W, y + u * 6.6],
        ],
        "rgba(255,255,255,.35)",
        u * 0.3,
      );
      at(g, x, y, 0, u * 0.23, () => {
        let a = t * 6;
        [-30, 34].forEach(
          (wx) => (
            hoop(g, wx, 6, 21, "#14141a", 4),
            hoop(g, wx, 6, 21, "#e9ecf3", 1.4),
            at(g, wx, 6, a, 1, () =>
              many(8, (q) =>
                trace(
                  g,
                  [
                    [0, 0],
                    [Math.cos((q / 8) * TAU) * 20, Math.sin((q / 8) * TAU) * 20],
                  ],
                  "rgba(255,255,255,.7)",
                  0.9,
                ),
              ),
            )
          ),
        );
        (trace(
          g,
          [
            [-30, 6],
            [-14, -26],
            [22, -28],
            [2, 6],
            [-30, 6],
          ],
          c[0],
          4.4,
        ),
          trace(
            g,
            [
              [2, 6],
              [-18, -36],
            ],
            c[0],
            4.4,
          ),
          trace(
            g,
            [
              [34, 6],
              [20, -40],
            ],
            c[0],
            4.4,
          ),
          box(g, -28, -40, 19, 5, 2.5, "#2a1c16"),
          trace(
            g,
            [
              [20, -40],
              [30, -44],
            ],
            "#2a1c16",
            3.6,
          ));
        (trace(
          g,
          [
            [-16, -42],
            [2 + Math.cos(a) * 7, -14 + Math.sin(a) * 4],
            [2 + Math.cos(a) * 9, 4 + Math.sin(a) * 9],
          ],
          "#33415f",
          7,
        ),
          trace(
            g,
            [
              [-16, -44],
              [-4, -72],
            ],
            c[1],
            13,
          ),
          trace(
            g,
            [
              [-4, -70],
              [12, -56],
              [27, -46],
            ],
            "#e8b48c",
            5,
          ),
          dot(g, 1, -86, 9.4, "#e8b48c"),
          shape(g, "M-9 -87C-9 -100 8 -101 11 -89L18 -87H-8Z", c[2]),
          shape(g, "M-10 -70C-22 -74 -30 -66 -40 -70C-32 -58 -20 -58 -8 -64Z", c[2]));
      });
    },
  },
  kite: {
    w: "kite kites breeze brisk soaring spring meadow cometa viento",
    d: 4,
    draw(g, t, e) {
      let { W, H, u, c } = e;
      [
        [0.18, 0.2, 0],
        [0.82, 0.24, 1],
        [0.6, 0.12, 2],
      ].forEach(([x, y, i]) => {
        let k = eOut(seg(t, i * 0.25, 1 + i * 0.25)) * (1 - seg(t, 3.5, 4)),
          px = W * x + Math.sin(t * 1.4 + i) * u * 6,
          py = H * y + (1 - k) * u * 50 + Math.cos(t * 1.9 + i) * u * 3;
        g.globalAlpha = k;
        (g.beginPath(),
          g.moveTo(px, py + u * 6),
          g.quadraticCurveTo(px + Math.sin(t + i) * u * 14, H * 0.7, W * x - (i - 0.8) * u * 14, H * 1.02),
          (g.strokeStyle = "rgba(255,255,255,.55)"),
          (g.lineWidth = u * 0.18),
          g.stroke());
        at(g, px, py, 0.35 + Math.sin(t * 1.7 + i) * 0.16, u * 0.17, () => {
          (shape(g, "M0 -46L34 -6L0 54Z", c[i]),
            shape(g, "M0 -46L-34 -6L0 54Z", c[(i + 1) % 3]),
            trace(
              g,
              [
                [0, -46],
                [0, 54],
              ],
              "rgba(255,255,255,.8)",
              2,
            ),
            trace(
              g,
              [
                [-34, -6],
                [34, -6],
              ],
              "rgba(255,255,255,.8)",
              2,
            ));
          many(5, (q) =>
            at(g, Math.sin(t * 4 + q) * 9, 64 + q * 15, Math.sin(t * 5 + q) * 0.5, 1, () =>
              shape(g, "M0 0L-9 -6V6ZM0 0L9 -6V6Z", c[q % 3]),
            ),
          );
        });
        g.globalAlpha = 1;
      });
    },
  },
  boots: {
    w: "boots boot spurs stomp stomping hoedown honkytonk linedance botas",
    d: 3.4,
    draw(g, t, e) {
      pairOf(
        g,
        t,
        e,
        3.4,
        0.84,
        0.3,
        (q, i) => {
          let h = Math.abs(Math.sin(q * 5.6 + i * 1.57)) * 15;
          (h < 2.5 && many(4, (j) => soft(g, -30 + j * 20, 38, 13, "214,186,146", 0.5)),
            at(
              g,
              0,
              -h,
              -h * 0.012,
              1,
              () => (
                shape(
                  g,
                  "M-26 -56C-18 -50 -8 -50 0 -56C2 -30 0 -12 8 -4C22 2 42 4 48 20C50 28 48 32 44 32H-6L-10 24H-18L-20 34H-30C-32 16 -26 -2 -24 -18Z",
                  "#8a4f28",
                  "#4a2712",
                  3,
                ),
                shape(g, "M-18 -40C-10 -30 -8 -18 -14 -6M-8 -40C-16 -30 -18 -18 -12 -6", null, "#f0c98a", 2.4),
                shape(g, "M12 2C24 4 38 8 42 20", null, "#f0c98a", 2.2),
                trace(
                  g,
                  [
                    [-28, 14],
                    [-40, 14],
                  ],
                  "#dfe4ec",
                  3.4,
                ),
                at(g, -44, 14, q * 5, 0.72, () => shape(g, STAR, "#dfe4ec"))
              ),
            ));
        },
        { flip: 1 },
      );
    },
  },
  tumbleweed: {
    w: "dust dusty desert ghosttown nowhere prairie outlaw outlaws wasteland desierto polvo",
    d: 4,
    draw(g, t, e) {
      let { W, H, u, r } = e;
      many(26, (i) => {
        let k = (t * (0.3 + 0.4 * r(i)) + r(i + 40)) % 1;
        soft(g, W * (-0.1 + 1.2 * k), H * (0.86 + 0.13 * r(i + 80)), u * (5 + 9 * r(i + 3)), "216,178,130", 0.2 * Math.sin(k * 3.14));
      });
      many(3, (i) => {
        let k = seg(t, i * 0.7, 2.6 + i * 0.7);
        if (k <= 0 || k >= 1) return;
        let R = u * (7 - i * 1.4),
          b = Math.abs(Math.sin(k * 13 + i)) * u * 9;
        at(g, W * (-0.1 + 1.2 * k), H * 0.95 - R - b, k * 15, 1, () =>
          many(26, (q) => {
            let a = r(q + i * 30) * TAU,
              s = 0.55 + r(q + 90) * 0.45;
            (g.beginPath(),
              g.ellipse(0, 0, R * s, R * s * (0.35 + 0.6 * r(q + 50)), a, 0, 5.2),
              (g.strokeStyle = q % 3 ? "#9a6b3a" : "#c99a5c"),
              (g.lineWidth = u * 0.22),
              g.stroke());
          }),
        );
      });
    },
  },
  campfire: {
    w: "campfire bonfire camping tent marshmallow marshmallows firelight hoguera fogata",
    d: 4,
    draw(g, t, e) {
      let { W, H, u, r } = e;
      [0.12, 0.88].forEach((x, q) => {
        let k = blip(t - q * 0.12, 3.9),
          y = H * 0.94;
        glow(g, () => soft(g, W * x, y - u * 6, u * 36 * (1 + 0.06 * Math.sin(t * 13)), "255,140,50", 0.5 * k));
        at(g, W * x, y, 0, u * 0.24 * k, () => {
          [
            [-0.34, "#5a3620"],
            [0.34, "#6d4328"],
            [0, "#4a2b18"],
          ].forEach(([a, f], i) => at(g, 0, 0, a, 1, () => (box(g, -46, -7 + i * 3, 92, 13, 6, f), dot(g, 45, i * 3, 5.6, "#d9a873"))));
          many(4, (i) =>
            at(
              g,
              (i - 1.5) * 13,
              -4,
              Math.sin(t * 8 + i * 2) * 0.12,
              [1, 0.8 + 0.3 * Math.sin(t * 11 + i * 1.7)],
              () => (
                shape(g, "M0 0C-24 -10 -20 -44 0 -76C20 -44 24 -10 0 0Z", "#ff7a1f"),
                shape(g, "M0 0C-13 -8 -11 -28 0 -48C11 -28 13 -8 0 0Z", "#ffd24d")
              ),
            ),
          );
        });
        many(12, (i) => {
          let z = (t * 0.6 + r(i + q * 20)) % 1;
          dot(g, W * x + Math.sin(t * 3 + i) * u * 5, y - u * 12 - z * u * 46, u * 0.4 * (1 - z) * k, "#ffc86b");
        });
      });
    },
  },
  banjo: {
    w: "banjo fiddle bluegrass ukulele mandolin acoustic porch jamboree serenade serenata",
    d: 3.6,
    draw(g, t, e) {
      let { c } = e;
      pairOf(g, t, e, 3.6, 0.7, 0.32, (q, i) => {
        at(
          g,
          0,
          10,
          -0.75 + Math.sin(q * 9) * 0.03,
          1,
          () => (
            box(g, 14, -6, 96, 12, 3, "#5a3520"),
            shape(g, "M108 -8L134 -11V11L108 8Z", "#3a2114"),
            many(5, (j) => box(g, 28 + j * 16, -6, 1.8, 12, 0, "#e8d6b0")),
            dot(g, -10, 0, 33, "#c9862f"),
            dot(g, -10, 0, 27, "#fbf5e6"),
            hoop(g, -10, 0, 30, "#e7ebf2", 3),
            box(g, -24, -9, 5, 18, 1, "#5a3520"),
            many(4, (j) =>
              trace(
                g,
                Array.from({ length: 9 }, (_, x) => [-22 + x * 16, -4 + j * 2.6 + Math.sin(x * 2 + q * 46 + j) * 0.8]),
                "#8f8a80",
                0.7,
              ),
            )
          ),
        );
        many(3, (j) => {
          let k = (q * 0.62 + j / 3) % 1;
          g.globalAlpha = Math.sin(k * 3.14);
          at(g, 10 + j * 12, -40 - k * 50, 0.15, 1.9, () => shape(g, NOTE, c[j]));
          g.globalAlpha = 1;
        });
      });
    },
  },
  whiskeyjar: {
    w: "bourbon moonshine saloon barrel barrels rum gin ron barstool bartender",
    d: 3.4,
    draw(g, t, e) {
      pairOf(
        g,
        t,
        e,
        3.4,
        0.8,
        0.28,
        (q, i) => {
          let s = Math.sin(q * 3.4 + i) * 3;
          (g.save(),
            g.beginPath(),
            g.roundRect(-30, -34, 60, 74, 8),
            (g.fillStyle = "rgba(255,255,255,.16)"),
            g.fill(),
            g.clip(),
            g.beginPath(),
            g.moveTo(-40, -8 + s),
            g.quadraticCurveTo(0, -8 - s, 40, -8 + s),
            g.lineTo(40, 60),
            g.lineTo(-40, 60),
            g.closePath(),
            (g.fillStyle = "#c8731c"),
            g.fill());
          (at(g, -8, 2 + s * 0.4, 0.3, 1, () => box(g, -12, -12, 24, 24, 4, "rgba(255,255,255,.42)")),
            at(g, 13, 10 - s * 0.4, -0.4, 1, () => box(g, -10, -10, 20, 20, 4, "rgba(255,255,255,.34)")),
            g.restore());
          (g.beginPath(),
            g.roundRect(-30, -34, 60, 74, 8),
            (g.strokeStyle = "rgba(255,255,255,.85)"),
            (g.lineWidth = 3),
            g.stroke(),
            shape(g, "M-22 -26V30", null, "rgba(255,255,255,.5)", 4));
        },
        { x: 0.4 },
      );
    },
  },
  river: {
    w: "river rivers creek stream streams waterfall lake rio agua water",
    d: 4,
    draw(g, t, e) {
      let { W, H, u, r } = e,
        k = eOut(seg(t, 0, 0.9)) * (1 - seg(t, 3.4, 4));
      [
        ["#16507e", 17, 1],
        ["#2377a8", 11, 1.5],
        ["#4aa7cf", 5.5, 2.1],
      ].forEach(([f, h, s], q) => {
        let y = (x) => H - u * h * k + Math.sin((x / W) * 9 * s - t * 2.4) * u * 1.1;
        (g.beginPath(), g.moveTo(0, H));
        for (let x = 0; x <= W + 16; x += 16) g.lineTo(x, y(x));
        (g.lineTo(W, H), (g.globalAlpha = 0.72), (g.fillStyle = f), g.fill(), (g.globalAlpha = 1));
      });
      many(26, (i) => {
        let z = (t * 0.32 + r(i)) % 1;
        g.globalAlpha = 0.75 * k * Math.sin(z * 3.14);
        trace(
          g,
          [
            [W * z * 1.1 - u * 5, H - u * (2 + 13 * r(i + 30))],
            [W * z * 1.1, H - u * (2 + 13 * r(i + 30))],
          ],
          "#e6f7ff",
          u * 0.3,
        );
        g.globalAlpha = 1;
      });
      many(2, (i) => {
        let z = seg(t, 0.6 + i * 1.3, 1.6 + i * 1.3);
        z > 0 &&
          z < 1 &&
          at(
            g,
            W * (0.22 + 0.5 * i) + z * W * 0.13,
            H - u * 8 - Math.sin(z * 3.14) * u * 20,
            -0.9 + z * 1.9,
            u * 0.13,
            () => (
              shape(g, "M-34 0C-14 -20 16 -18 34 0C16 16 -14 16 -34 0Z", "#ff9f5a"),
              shape(g, "M-30 0L-52 -14V14Z", "#ff8140"),
              dot(g, 20, -4, 2.8, "#1b1b22")
            ),
          );
      });
    },
  },
  lantern: {
    w: "lamplight lamp lamps beacon guiding faro linterna",
    d: 4,
    draw(g, t, e) {
      let { W, H, u } = e;
      [
        [0.1, 0.34, 1],
        [0.24, 0.16, 0.75],
        [0.78, 0.18, 0.8],
        [0.91, 0.36, 1.05],
      ].forEach(([x, y, s], i) => {
        let k = eOut(seg(t, i * 0.13, 0.7 + i * 0.13)) * (1 - eIn(seg(t, 3.5, 4))),
          a = Math.sin(t * 1.8 + i) * 0.09;
        at(g, W * x, 0, a, 1, () => {
          let py = H * y * k;
          (trace(
            g,
            [
              [0, 0],
              [0, py - u * 8 * s],
            ],
            "rgba(20,16,22,.9)",
            u * 0.3,
          ),
            glow(g, () => soft(g, 0, py, u * 28 * s, "255,190,90", 0.62 * k)));
          at(
            g,
            0,
            py,
            0,
            u * 0.19 * s,
            () => (
              hoop(g, 0, -50, 9, "#2a2430", 4),
              shape(g, "M-20 -34L-10 -46H10L20 -34Z", "#2a2430"),
              box(g, -20, -34, 40, 56, 4, "rgba(255,214,130,.92)"),
              box(g, -24, 20, 48, 9, 3, "#2a2430"),
              [-19, 0, 19].forEach((q) => box(g, q - 1.6, -34, 3.2, 56, 0, "#2a2430")),
              at(g, 0, 14, 0, [0.5, 0.52 + 0.06 * Math.sin(t * 14 + i)], () =>
                shape(g, "M0 0C-13 -6 -10 -24 0 -42C10 -24 13 -6 0 0Z", "#ff8a1f"),
              )
            ),
          );
        });
      });
    },
  },
  signpost: {
    w: "sign signs direction directions crossroads detour camino caminos",
    d: 3.4,
    draw(g, t, e) {
      let { c } = e;
      pairOf(
        g,
        t,
        e,
        3.4,
        0.98,
        0.3,
        (q, i, m) => (
          box(g, -4, -118, 8, 122, 2, "#6b4322"),
          [
            [-104, 1, c[0]],
            [-80, -1, c[1]],
            [-56, 1, c[2]],
          ].forEach(([y, d, f], j) =>
            at(
              g,
              0,
              y,
              Math.sin(q * 5 + j) * 0.05 * Math.exp(-q),
              [d, 1],
              () => (
                shape(g, "M-14 -10H34L46 0L34 10H-14Z", f, "rgba(0,0,0,.35)", 2),
                trace(
                  g,
                  [
                    [-6, -2],
                    [28, -2],
                  ],
                  "rgba(255,255,255,.8)",
                  2.4,
                ),
                trace(
                  g,
                  [
                    [-6, 4],
                    [18, 4],
                  ],
                  "rgba(255,255,255,.55)",
                  2,
                )
              ),
            ),
          )
        ),
        { x: 0.4 },
      );
    },
  },
  rollerskates: {
    w: "rollerskate rollerskates skates skate skating rollin rolling patines patinar",
    d: 3.6,
    draw(g, t, e) {
      let { W, H, u, c } = e,
        k = seg(t, 0, 3.6);
      [0, 1].forEach((i) =>
        at(
          g,
          W * (i ? 1.12 - 1.24 * k : -0.12 + 1.24 * k),
          H * (i ? 0.9 : 0.94) - Math.abs(Math.sin(t * 3 + i)) * u * 3,
          0,
          [(i ? -1 : 1) * u * 0.24, u * 0.24],
          () => {
            (shape(g, "M-26 -58C-18 -54 -8 -54 0 -58C0 -36 2 -22 14 -16C30 -10 42 -8 44 6H-28C-30 -14 -26 -36 -26 -58Z", "#fff"),
              box(g, -28, -58, 28, 10, 4, c[i]),
              shape(g, "M-26 -10C-10 -4 24 -2 44 6H-28Z", c[i]),
              box(g, -30, 6, 76, 6, 2, "#aeb6c4"),
              box(g, 40, 6, 8, 12, 3, c[2]),
              many(4, (j) =>
                trace(
                  g,
                  [
                    [-6 + j * 5, -44 + j * 9],
                    [6 + j * 5, -40 + j * 8],
                  ],
                  c[(i + 1) % 3],
                  2.6,
                ),
              ));
            [-18, 0, 20, 36].forEach((x) =>
              at(
                g,
                x,
                20,
                t * 14,
                1,
                () => (dot(g, 0, 0, 8.4, c[(i + 1) % 3]), dot(g, 0, 0, 3.4, "#fff"), box(g, -1, -8, 2, 6, 0, "rgba(255,255,255,.7)")),
              ),
            );
            many(4, (j) =>
              trace(
                g,
                [
                  [-46 - j * 15, -40 + j * 18],
                  [-74 - j * 15, -40 + j * 18],
                ],
                "rgba(255,255,255,.4)",
                2.6,
              ),
            );
          },
        ),
      );
    },
  },
  maracas: {
    w: "maracas salsa mambo samba rumba cumbia conga carnaval bongo bongos merengue",
    d: 3.4,
    draw(g, t, e) {
      let { c } = e;
      pairOf(
        g,
        t,
        e,
        3.4,
        0.72,
        0.31,
        (q, i) =>
          [-1, 1].forEach((s, j) =>
            at(
              g,
              s * 17,
              26,
              s * 0.42 + Math.sin(q * 19 + j * 1.4) * 0.3,
              1,
              () => (
                box(g, -4, -14, 8, 58, 4, "#c98a4b"),
                at(
                  g,
                  0,
                  -40,
                  0,
                  [1, 1.25],
                  () => (
                    dot(g, 0, 0, 22, c[(i + j) % 3]),
                    (g.save(),
                    g.beginPath(),
                    g.arc(0, 0, 22, 0, TAU),
                    g.clip(),
                    box(g, -24, -5, 48, 10, 0, "#fff3d0"),
                    many(5, (z) => shape(g, `M${-22 + z * 10} -5l5 10l5 -10z`, c[(i + j + 1) % 3])),
                    g.restore()),
                    shape(g, "M-13 -10C-10 -16 -5 -18 0 -18", null, "rgba(255,255,255,.75)", 3)
                  ),
                )
              ),
            ),
          ),
        { x: 0.4 },
      );
    },
  },
  fireworks4: {
    w: "newyear celebration celebrate celebrating holiday fuegos festejo july fourth",
    d: 4,
    draw(g, t, e) {
      let { W, H, u, r, c } = e;
      glow(g, () =>
        many(8, (i) => {
          let t0 = i * 0.38 + r(i) * 0.15,
            x = W * (0.1 + 0.8 * ((i * 0.618 + r(3)) % 1)),
            y = H * (0.14 + 0.3 * r(i + 20)),
            up = seg(t, t0 - 0.35, t0),
            q = t - t0,
            col = [c[i % 3], "#ffe27a", "#8affd6"][i % 3];
          if (up > 0 && up < 1)
            trace(
              g,
              [
                [x, H - (H - y) * eOut(up) + u * 9],
                [x, H - (H - y) * eOut(up)],
              ],
              "#ffe9b8",
              u * 0.4,
            );
          if (q < 0 || q > 1.7) return;
          soft(g, x, y, u * 34 * (1 - seg(q, 0, 0.5)), csv(col), 0.7);
          many(44, (j) => {
            let a = (j / 44) * TAU,
              R = u * (j % 2 ? 25 : 17) * eOut(seg(q, 0, 1.1)),
              f = q * q * u * 5;
            g.globalAlpha = 1 - seg(q, 0.7, 1.7);
            trace(
              g,
              [
                [x + Math.cos(a) * R * 0.76, y + Math.sin(a) * R * 0.76 + f * 0.7],
                [x + Math.cos(a) * R, y + Math.sin(a) * R + f],
              ],
              j % 2 ? col : "#fff",
              u * 0.36,
            );
          });
          g.globalAlpha = 1;
        }),
      );
    },
  },
  fruit: {
    w: "fruit fruits mango mangoes banana bananas peach peaches lemon lemons orange oranges pineapple watermelon coconut coconuts apple apples grape grapes sandia limon fresa",
    d: 3.6,
    draw(g, t, e) {
      downs(
        g,
        t,
        e,
        24,
        (i) => {
          let q = i % 6;
          if (q === 0)
            (shape(g, "M-11 -3A11 11 0 0 0 11 -3Z", "#2f9e4f"),
              shape(g, "M-9.2 -3A9.2 9.2 0 0 0 9.2 -3Z", "#f7f3dc"),
              shape(g, "M-7.8 -3A7.8 7.8 0 0 0 7.8 -3Z", "#ff4d62"),
              many(4, (j) => dot(g, -4.5 + j * 3, -0.4 + (j % 2) * 2, 0.7, "#2a1418")));
          else if (q === 1)
            (dot(g, 0, 0, 9, "#ff9d2e"),
              many(8, (j) => at(g, 0, 0, (j / 8) * TAU, 1, () => shape(g, "M0 -1.4L-2.5 -7H2.5Z", "#ffc878"))),
              hoop(g, 0, 0, 8.4, "#ffe2b0", 1));
          else if (q === 2)
            (shape(g, "M-9 -5C-6 6 4 9 11 3C8 3 -1 2 -6 -7Z", "#ffd93b", "#c99a12", 0.6), box(g, -9.4, -8, 3, 3, 1, "#6b4a12"));
          else if (q === 3)
            (shape(g, "M0 -5C6 -10 12 -4 9 4C7 10 2 10 0 9C-2 10 -7 10 -9 4C-12 -4 -6 -10 0 -5Z", "#e5283f"),
              trace(
                g,
                [
                  [0, -5],
                  [1.4, -10],
                ],
                "#5a3520",
                1.2,
              ),
              shape(g, "M1 -8C4 -12 8 -11 9 -9C6 -7 3 -7 1 -8Z", "#4fae57"),
              shape(g, "M-6 -3C-7 0 -6 3 -5 4", null, "rgba(255,255,255,.7)", 1.3));
          else if (q === 4)
            (at(g, 0, 1, 0, [0.8, 1.05], () => dot(g, 0, 0, 9, "#f5a623")),
              many(
                3,
                (j) => (
                  trace(
                    g,
                    [
                      [-6, -4 + j * 5],
                      [6, 0 + j * 5],
                    ],
                    "#b9720f",
                    0.8,
                  ),
                  trace(
                    g,
                    [
                      [6, -4 + j * 5],
                      [-6, 0 + j * 5],
                    ],
                    "#b9720f",
                    0.8,
                  )
                ),
              ),
              many(5, (j) => at(g, 0, -7, -0.9 + j * 0.45, 1, () => shape(g, "M0 0L-1.8 -8L0 -10L1.8 -8Z", "#3f9b52"))));
          else
            (dot(g, 0, 1, 8.6, "#ff8f6b"),
              dot(g, 3, 0, 6.4, "rgba(255,120,120,.5)"),
              shape(g, "M0 -8C-2 -2 -2 4 0 9", null, "rgba(190,60,50,.5)", 0.9),
              shape(g, "M0 -8C3 -13 8 -12 9 -10C6 -7 3 -7 0 -8Z", "#4fae57"));
        },
        { s: 6.4, v: 0.46 },
      );
    },
  },
  confettigun: {
    w: "confetti congrats congratulations hooray hurray yay woohoo popper",
    d: 3.6,
    draw(g, t, e) {
      let { W, H, u, c } = e;
      [
        [0.06, -0.95, 1],
        [0.94, -2.19, -1],
      ].forEach(([x, a, m], i) => {
        bursts(
          g,
          t,
          e,
          90,
          (j) =>
            j % 3 === 0
              ? shape(g, "M-10 0C-6 -6 -2 6 2 0C6 -6 8 4 11 0", null, c[j % 3], 2.6)
              : box(g, -5, -2.6, 10, 5.2 * Math.abs(Math.cos(t * 9 + j)) + 0.8, 0.8, [c[0], c[1], c[2], "#fff", "#7dffb0"][j % 5]),
          { x: W * x, y: H * 0.96, t0: 0.22 + i * 0.12, a0: a, fan: 0.95, v: 122, s: 1.9, life: 3.1, fall: 13 },
        );
        at(
          g,
          W * x,
          H * 0.99,
          m * 0.62 - (t > 0.2 && t < 0.4 ? m * 0.12 : 0),
          u * 0.21 * blip(t, 3.4, 0.2),
          () => (
            shape(g, "M-16 -58L16 -58L7 16H-7Z", c[2]),
            shape(g, "M-13.6 -38L13.6 -38L11.4 -22H-11.4ZM-9.6 -6L9.6 -6L8 8H-8Z", "#fff"),
            g.beginPath(),
            g.ellipse(0, -58, 16, 5, 0, 0, TAU),
            (g.fillStyle = "#2a1c30"),
            g.fill()
          ),
        );
      });
    },
  },
  heartsign: {
    w: "adore adored adoring affection cuddle cuddles hug hugs hugging abrazo besos beso kissing smooch xoxo",
    d: 3.4,
    draw(g, t, e) {
      let { W, H, u } = e,
        b = 1 + 0.09 * Math.pow(Math.abs(Math.sin(t * 4)), 3),
        k = blip(t, 3.4);
      glow(g, () =>
        many(4, (i) => {
          let q = (t * 0.7 + i / 4) % 1;
          g.globalAlpha = (1 - q) * 0.55 * k;
          at(g, W / 2, H * 0.5, 0, u * (0.5 + 1.25 * q), () => shape(g, HEART, null, "#ff5c96", 2.2));
          g.globalAlpha = 1;
        }),
      );
      [
        [0.1, 0.3, 0.24, -0.3],
        [0.9, 0.3, 0.24, 0.3],
        [0.14, 0.76, 0.17, 0.2],
        [0.86, 0.78, 0.17, -0.2],
      ].forEach(([x, y, s, a], i) =>
        prop(
          g,
          t - i * 0.12,
          3.2,
          W * x,
          H * y,
          u * s * b,
          () => (
            glow(g, () => soft(g, 0, 0, 62, "255,60,130", 0.4)),
            shape(g, HEART, gradient(g, 0, -34, 0, 32, "#ff9cc4", "#ff3d7f", "#c4124f")),
            shape(g, "M-24 -20C-20 -27 -13 -28 -9 -24", null, "rgba(255,255,255,.85)", 5)
          ),
          { lean: a },
        ),
      );
    },
  },
  violin: {
    w: "violin violins cello orchestra symphony waltz ballet vals",
    d: 3.8,
    draw(g, t, e) {
      pairOf(
        g,
        t,
        e,
        3.8,
        0.66,
        0.33,
        (q) => {
          let b = Math.sin(q * 3.4) * 26;
          at(
            g,
            0,
            10,
            0.32,
            1,
            () => (
              box(g, -3.5, -106, 7, 66, 2, "#2a1710"),
              shape(g, "M0 -122C8 -122 10 -112 4 -106H-4C-10 -112 -6 -122 0 -122Z", "#7a3f1c"),
              shape(
                g,
                "M0 -46C22 -46 28 -34 24 -20C20 -12 20 -4 27 4C38 20 30 44 0 44C-30 44 -38 20 -27 4C-20 -4 -20 -12 -24 -20C-28 -34 -22 -46 0 -46Z",
                gradient(g, -30, 0, 30, 0, "#7a3510", "#c9652a", "#8a3f16"),
                "#4a1f0a",
                2.4,
              ),
              box(g, -4, 4, 8, 30, 2, "#1b100b"),
              box(g, -11, -6, 22, 4, 1, "#e8c890"),
              shape(g, "M-12 -14C-16 -8 -10 0 -14 8M12 -14C16 -8 10 0 14 8", null, "#1b100b", 2.2),
              many(4, (j) =>
                trace(
                  g,
                  [
                    [-3 + j * 2, -104],
                    [-3 + j * 2, 6],
                  ],
                  "#f1ead8",
                  0.6,
                ),
              ),
              at(
                g,
                b,
                -16,
                0.14,
                1,
                () => (
                  trace(
                    g,
                    [
                      [-66, 0],
                      [66, 0],
                    ],
                    "#5a3520",
                    2.4,
                  ),
                  trace(
                    g,
                    [
                      [-62, 4],
                      [64, 4],
                    ],
                    "#f6f0e2",
                    1.6,
                  )
                ),
              )
            ),
          );
        },
        { x: 0.39 },
      );
    },
  },
  featherquill: {
    w: "write writes writing wrote written poem poems poetry poet pen pencil words word story stories book books novel page pages chapter escribir libro",
    d: 4,
    draw(g, t, e) {
      let { W, H, u, c } = e,
        k = seg(t, 0.2, 2.9),
        al = 1 - seg(t, 3.4, 4),
        y0 = H * 0.86,
        P = (p) => [
          W * (0.1 + 0.8 * p),
          y0 + Math.sin(p * 46) * u * 2.4 * (0.4 + 0.6 * Math.abs(Math.sin(p * 7))) - Math.cos(p * 23) * u * 1.4,
        ],
        pts = [];
      for (let p = 0; p <= k; p += 0.004) pts.push(P(p));
      g.globalAlpha = al;
      pts.length > 1 && trace(g, pts, "rgba(255,255,255,.92)", u * 0.42);
      let [x, y] = P(k);
      k < 1 &&
        at(
          g,
          x,
          y,
          0.5 + Math.sin(t * 12) * 0.07,
          u * 0.2,
          () => (
            shape(g, "M0 0L3 -16C-10 -40 -4 -82 32 -112C36 -82 30 -44 8 -16Z", "#f7f9ff"),
            shape(g, "M4 -16C10 -46 20 -80 32 -112", null, c[0], 2.4),
            shape(g, "M0 0L3 -16L8 -15Z", "#d9a441")
          ),
        );
      g.globalAlpha = 1;
    },
  },
  curtain: {
    w: "curtain curtains theater theatre stage broadway drama showtime opera telon",
    d: 3.6,
    front: 1,
    draw(g, t, e) {
      let { W, H, u } = e,
        o = t < 0.7 ? 1 - eOut(seg(t, 0, 0.6)) * 0.72 : 0.28 + 0.62 * eOut(seg(t, 0.9, 2.1)),
        al = 1 - seg(t, 3.1, 3.6);
      g.globalAlpha = al;
      [-1, 1].forEach((m) => {
        let w = (W / 2) * (1 - o) + u * 9,
          n = 9;
        many(n, (i) => {
          let x0 = m < 0 ? (w / n) * i : W - (w / n) * (i + 1),
            sw = Math.sin(t * 2 + i) * u * 0.5;
          box(g, x0 + sw, 0, w / n + 2, H, 0, gradient(g, x0, 0, x0 + w / n, 0, "#5a0614", "#c2152f", "#7d0a1c"));
        });
        box(g, m < 0 ? 0 : W - w, H - u * 4, w, u * 1.4, 0, "#e9b949");
      });
      many(
        9,
        (i) => (
          g.beginPath(),
          g.ellipse((W / 8) * i, 0, W / 13, u * 13, 0, 0, Math.PI),
          (g.fillStyle = gradient(g, 0, 0, 0, u * 13, "#7d0a1c", "#c2152f")),
          g.fill(),
          (g.strokeStyle = "#e9b949"),
          (g.lineWidth = u * 0.7),
          g.stroke()
        ),
      );
      g.globalAlpha = 1;
    },
  },
  batonwave: {
    w: "conductor maestro overture crescendo harmony harmonies aria",
    d: 3.6,
    draw(g, t, e) {
      let { W, H, u, r, c } = e,
        P = (q) => [W * 0.5 + Math.sin(q * 2.6) * W * 0.36, H * 0.32 + Math.sin(q * 5.2) * H * 0.2],
        pts = [],
        al = 1 - seg(t, 3.1, 3.6);
      for (let q = Math.max(0, t - 0.85); q <= t; q += 0.02) pts.push(P(q));
      glow(g, () =>
        pts.forEach(
          (p, i) =>
            i &&
            ((g.globalAlpha = (i / pts.length) * al),
            trace(g, [pts[i - 1], p], "#ffe6a0", u * (0.3 + (1.6 * i) / pts.length)),
            i % 4 === 0 && sparkle(g, p[0] + (r(i) - 0.5) * u * 7, p[1] + (r(i + 9) - 0.5) * u * 7, u * 1.7 * (i / pts.length)),
            (g.globalAlpha = 1)),
        ),
      );
      let [x, y] = P(t);
      g.globalAlpha = al;
      (trace(
        g,
        [
          [x, y],
          [x + u * 9, y + u * 15],
        ],
        "#fff",
        u * 0.55,
      ),
        dot(g, x + u * 9, y + u * 15, u * 1.5, "#7a3f1c"),
        glow(g, () => soft(g, x, y, u * 7, csv(c[2]), 0.9)));
      g.globalAlpha = 1;
    },
  },
  teacup: {
    w: "teatime matcha cocoa chocolate brew cozy kettle te cafecito",
    d: 4,
    draw(g, t, e) {
      let { c } = e;
      pairOf(
        g,
        t,
        e,
        4,
        0.8,
        0.27,
        (q, i) => {
          many(3, (j) => {
            let p = [];
            for (let y = 0; y < 48; y += 4) p.push([-14 + j * 14 + Math.sin(y * 0.13 + q * 3 + j) * 5, -30 - y]);
            g.globalAlpha = 0.42 + 0.2 * Math.sin(q * 2 + j);
            trace(g, p, "#fff", 3.4);
            g.globalAlpha = 1;
          });
          (hoop(g, 34, -2, 13, "#f7efe2", 6),
            shape(g, "M-34 -24H34C34 8 22 26 0 26C-22 26 -34 8 -34 -24Z", "#f7efe2"),
            g.beginPath(),
            g.ellipse(0, -24, 34, 7, 0, 0, TAU),
            (g.fillStyle = i ? "#6b3f1e" : "#a8743a"),
            g.fill(),
            shape(g, "M-30 -4C-14 4 14 4 30 -4L28 6C14 12 -14 12 -28 6Z", c[i]),
            g.beginPath(),
            g.ellipse(0, 31, 46, 7, 0, 0, TAU),
            (g.fillStyle = "#fff9ee"),
            g.fill());
        },
        { rock: 0.02 },
      );
    },
  },
  catnap: {
    w: "catnap cozycat purr purring lazy lazily afternoon gato siesta",
    d: 4,
    draw(g, t, e) {
      let { W, H, u, c } = e,
        b = 1 + 0.03 * Math.sin(t * 2.2);
      [
        [0.13, 1, "#e0913f"],
        [0.88, -1, "#4b4a58"],
      ].forEach(([x, m, f], i) =>
        prop(
          g,
          t - i * 0.15,
          3.9,
          W * x,
          H * 0.92,
          [m * u * 0.27, u * 0.27 * b],
          () => {
            (shape(g, "M-50 26C-62 -10 -30 -30 8 -26C44 -24 60 0 54 26Z", f),
              shape(g, "M50 24C66 12 60 -8 44 -6", null, f, 11),
              dot(g, -34, 2, 21, f),
              shape(g, "M-52 -8L-52 -30L-38 -17ZM-18 -12L-14 -32L-30 -18Z", f),
              shape(g, "M-43 2C-41 5 -37 5 -35 2M-29 2C-27 5 -23 5 -21 2", null, "#1b1620", 2.2),
              shape(g, "M-34 8L-31 11L-28 8Z", "#ff9aa8"),
              trace(
                g,
                [
                  [-46, 10],
                  [-60, 8],
                ],
                "rgba(255,255,255,.7)",
                1.2,
              ),
              trace(
                g,
                [
                  [-46, 13],
                  [-60, 15],
                ],
                "rgba(255,255,255,.7)",
                1.2,
              ),
              shape(g, "M-2 -24C2 -14 0 -8 -4 -4M14 -25C18 -14 16 -8 12 -2M30 -20C34 -10 30 -4 26 2", null, "rgba(0,0,0,.18)", 5));
          },
          { rock: 0 },
        ),
      );
      many(6, (i) => {
        let k = (t * 0.32 + i / 6) % 1;
        g.globalAlpha = Math.sin(k * 3.14);
        ((g.font = `900 ${u * (3 + 4 * k)}px "Avenir Next", sans-serif`),
          (g.fillStyle = c[i % 3]),
          g.fillText("z", W * (i % 2 ? 0.92 : 0.17) + Math.sin(k * 6) * u * 3, H * (0.8 - 0.42 * k)));
        g.globalAlpha = 1;
      });
    },
  },
  windowrain: {
    w: "window windows raindrop raindrops drizzle puddle puddles umbrella umbrellas ventana lluvia",
    d: 4,
    draw(g, t, e) {
      let { W, H, u, r, c } = e,
        k = seg(t, 0, 0.6) * (1 - seg(t, 3.4, 4));
      g.globalAlpha = k;
      many(50, (i) => {
        let v = 0.05 + 0.22 * r(i + 9),
          y = ((r(i) + t * v) % 1.1) * H,
          x = W * ((i * 0.618 + r(4)) % 1) + Math.sin(y * 0.04 + i) * u * 0.8,
          s = u * (0.5 + 1.1 * r(i + 70));
        (trace(
          g,
          [
            [x, y - s * 9 * r(i + 30)],
            [x, y],
          ],
          "rgba(210,230,255,.2)",
          s * 0.7,
        ),
          at(
            g,
            x,
            y,
            0,
            [s / 10, (s / 10) * 1.35],
            () => (
              dot(g, 0, 0, 10, "rgba(200,225,255,.34)"),
              dot(g, -3, -3.4, 3, "rgba(255,255,255,.92)"),
              shape(g, "M-7 4C-3 9 3 9 7 4", null, "rgba(255,255,255,.55)", 1.6)
            ),
          ));
      });
      [
        [0.12, 0],
        [0.88, 1],
      ].forEach(([x, i]) =>
        at(
          g,
          W * x,
          H * 0.8 + Math.sin(t * 2 + i) * u,
          Math.sin(t * 1.4 + i) * 0.09,
          u * 0.27,
          () => (
            shape(
              g,
              "M0 -34C-34 -34 -50 -10 -52 4C-44 -4 -34 -4 -26 4C-18 -5 -8 -5 0 4C8 -5 18 -5 26 4C34 -4 44 -4 52 4C50 -10 34 -34 0 -34Z",
              c[i],
            ),
            shape(g, "M0 -34C-12 -26 -24 -10 -26 4C-18 -5 -8 -5 0 4C8 -5 18 -5 26 4C24 -10 12 -26 0 -34Z", "rgba(255,255,255,.22)"),
            trace(
              g,
              [
                [0, -40],
                [0, 40],
              ],
              "#e9edf5",
              3,
            ),
            g.beginPath(),
            g.arc(-7, 40, 7, 0, Math.PI),
            (g.strokeStyle = "#e9edf5"),
            (g.lineWidth = 3.4),
            g.stroke()
          ),
        ),
      );
      g.globalAlpha = 1;
    },
  },
  doves: {
    w: "dove doves bird birds freedom free peace paloma palomas libertad seagull seagulls sparrow swallow",
    d: 4,
    draw(g, t, e) {
      let { W, H, u, r } = e;
      many(12, (i) => {
        let k = seg(t, r(i) * 0.8, 3 + r(i)),
          m = i % 2 ? 1 : -1,
          x = W / 2 + m * (W * 0.08 + W * 0.56 * eOut(k) * (0.4 + r(i + 5))),
          y = H * (0.98 - 1.02 * k * (0.62 + 0.5 * r(i + 9))),
          f = Math.sin(t * 10 + i * 1.7);
        if (k <= 0 || k >= 1) return;
        at(
          g,
          x,
          y,
          m * -0.32,
          [m * u * (0.1 + 0.07 * r(i + 30)), u * (0.1 + 0.07 * r(i + 30))],
          () => (
            shape(g, "M4 -4C-2 -30 -18 -48 -44 -58C-34 -40 -34 -22 -22 -2Z", "#cfd9ee"),
            shape(g, "M-46 14C-24 4 -10 -8 16 -9C28 -12 38 -8 40 -2L48 2L38 5C30 16 8 20 -12 14L-46 24Z", "#ffffff"),
            at(g, 0, -2, 0, [1, f], () =>
              shape(g, "M-16 0C-14 -30 0 -54 26 -70C20 -48 24 -24 18 0Z", "#f1f5fd", "rgba(130,150,190,.4)", 1.6),
            ),
            dot(g, 32, -4, 1.9, "#1b1b22")
          ),
        );
      });
      downs(g, t - 0.6, e, 9, () => shape(g, "M0 -11C5 -5 5 5 0 11C-5 5 -5 -5 0 -11Z", "rgba(255,255,255,.9)"), {
        s: 3.4,
        v: 0.24,
        sway: 10,
      });
    },
  },
  choir: {
    w: "choir gospel hymn hymns amen hallelujah alleluia aleluya hosanna chorale",
    d: 3.8,
    draw(g, t, e) {
      let { W, H, u, r, c } = e,
        k = eOut(seg(t, 0, 0.7)) * (1 - seg(t, 3.3, 3.8));
      glow(g, () =>
        many(
          7,
          (i) => (
            (g.beginPath(), g.moveTo(W * 0.5, -u * 10), g.lineTo(W * (i / 6 - 0.06), H), g.lineTo(W * (i / 6 + 0.06), H), g.closePath()),
            (g.fillStyle = gradient(
              g,
              0,
              0,
              0,
              H,
              `rgba(255,236,170,${0.3 * k * (0.7 + 0.3 * Math.sin(t * 2 + i))})`,
              "rgba(255,236,170,0)",
            )),
            g.fill()
          ),
        ),
      );
      many(13, (i) =>
        at(g, (W * (i + 0.5)) / 13, H + u * (12 - 11 * k) + (i % 2 ? u * 2.4 : 0), Math.sin(t * 3.2 + (i % 2)) * 0.07, u * 0.2, () => {
          let f = ["#8d5a3b", "#e8b48c", "#6b4028", "#c98a62"][i % 4],
            o = 2.4 + 2.6 * Math.abs(Math.sin(t * 5 + i));
          (shape(g, "M-32 30C-30 -10 -20 -24 0 -24C20 -24 30 -10 32 30Z", c[i % 2]),
            shape(g, "M-9 -24L0 4L9 -24Z", "#fff6dc"),
            dot(g, 0, -40, 15, f),
            shape(g, "M-15 -42C-16 -62 16 -62 15 -42C8 -50 -8 -50 -15 -42Z", ["#1b1418", "#4a2a1a", "#17131a"][i % 3]),
            dot(g, -5, -41, 1.6, "#15101a"),
            dot(g, 5, -41, 1.6, "#15101a"),
            at(g, 0, -33, 0, [1, 1], () => (g.beginPath(), g.ellipse(0, 0, 3, o, 0, 0, TAU), (g.fillStyle = "#5a1a22"), g.fill())));
        }),
      );
    },
  },
  ornaments: {
    w: "ornament ornaments tinsel mistletoe carol carols noel eve navidad",
    d: 4,
    draw(g, t, e) {
      let { W, H, u, c } = e,
        k = eOut(seg(t, 0, 0.8)) * (1 - eIn(seg(t, 3.5, 4)));
      many(11, (i) =>
        at(g, (W * (i + 0.5)) / 11, 0, Math.sin(t * 2 + i * 1.3) * 0.08, 1, () => {
          let y = u * (10 + ((i * 7) % 5) * 5) * k,
            f = ["#e0263c", "#f0b429", "#1f8f55", "#e9edf5"][i % 4];
          trace(
            g,
            [
              [0, 0],
              [0, y],
            ],
            "rgba(255,236,180,.8)",
            u * 0.16,
          );
          at(
            g,
            0,
            y + u * 5,
            0,
            u * 0.1,
            () => (
              box(g, -8, -52, 16, 12, 2, "#d9a441"),
              dot(g, 0, 0, 42, f),
              dot(
                g,
                0,
                0,
                42,
                (() => {
                  let q = g.createRadialGradient(-14, -16, 2, 0, 0, 44);
                  (q.addColorStop(0, "rgba(255,255,255,.75)"),
                    q.addColorStop(0.35, "rgba(255,255,255,0)"),
                    q.addColorStop(1, "rgba(0,0,0,.35)"));
                  return q;
                })(),
              ),
              i % 2
                ? shape(g, "M-40 -6L-24 8L-8 -6L8 8L24 -6L40 8", null, "rgba(255,255,255,.8)", 4)
                : at(g, 0, 2, 0, 1.9, () => shape(g, STAR, "rgba(255,255,255,.85)"))
            ),
          );
        }),
      );
      downs(g, t, e, 22, () => soft(g, 0, 0, 5, "255,255,255", 0.9), { s: 3, v: 0.26 });
      c;
    },
  },
  snowman: {
    w: "snowman snowmen frosty snowball snowballs sled mittens",
    d: 4,
    draw(g, t, e) {
      let { c } = e;
      pairOf(
        g,
        t,
        e,
        4,
        0.94,
        0.25,
        (q, i) => (
          dot(g, 0, -22, 40, "#f4f8ff"),
          dot(g, 0, -78, 28, "#f9fbff"),
          dot(g, 0, -116, 21, "#ffffff"),
          trace(
            g,
            [
              [-26, -82],
              [-56, -104 + Math.sin(q * 6) * 9],
              [-64, -118 + Math.sin(q * 6) * 12],
            ],
            "#5a3a22",
            4,
          ),
          trace(
            g,
            [
              [26, -82],
              [56, -100],
              [66, -98],
            ],
            "#5a3a22",
            4,
          ),
          dot(g, -7, -120, 2.8, "#15161d"),
          dot(g, 8, -120, 2.8, "#15161d"),
          shape(g, "M1 -114L26 -108L1 -108Z", "#ff8a2e"),
          many(5, (j) => dot(g, -8 + j * 4, -103 + Math.abs(j - 2) * -1.6, 1.4, "#15161d")),
          many(3, (j) => dot(g, 0, -90 + j * 14, 3, "#15161d")),
          box(g, -24, -140, 48, 6, 2, "#1b1c26"),
          box(g, -16, -166, 32, 28, 2, "#1b1c26"),
          box(g, -16, -146, 32, 6, 0, c[i]),
          shape(g, "M-24 -100C-10 -92 12 -92 24 -100L26 -90C12 -84 -12 -84 -24 -90Z", c[i]),
          shape(g, "M10 -92L22 -60L10 -58L4 -90Z", c[i])
        ),
        { rock: 0.025 },
      );
      downs(g, t, e, 26, () => soft(g, 0, 0, 5, "255,255,255", 0.95), { s: 3, v: 0.26 });
    },
  },
  candycane: {
    w: "peppermint gingerbread cookie cookies eggnog stocking stockings",
    d: 3.8,
    draw(g, t, e) {
      downs(
        g,
        t,
        e,
        20,
        (i) => {
          if (i % 2) {
            (g.beginPath(),
              g.moveTo(3, 12),
              g.lineTo(3, -5),
              g.arc(-2, -5, 5, 0, Math.PI, true),
              (g.lineCap = "round"),
              (g.strokeStyle = "#fff"),
              (g.lineWidth = 4),
              g.stroke(),
              g.setLineDash([2.6, 3.2]),
              (g.lineCap = "butt"),
              (g.strokeStyle = "#e0263c"),
              g.stroke(),
              g.setLineDash([]));
          } else
            (shape(
              g,
              "M0 -13C5 -13 7 -8 5 -5H11C14 -5 14 0 11 0H5L8 9C9 13 4 14 2 11L0 7L-2 11C-4 14 -9 13 -8 9L-5 0H-11C-14 0 -14 -5 -11 -5H-5C-7 -8 -5 -13 0 -13Z",
              "#b8702e",
            ),
              dot(g, -2, -8.6, 0.9, "#fff"),
              dot(g, 2, -8.6, 0.9, "#fff"),
              dot(g, 0, -2, 1, "#e0263c"),
              dot(g, 0, 2.6, 1, "#2a9d5c"),
              shape(g, "M-10 -2.4H-7M7 -2.4H10", null, "#fff", 0.9));
        },
        { s: 6.4, v: 0.42 },
      );
    },
  },
  balloondog: {
    w: "clown clowns poodle playtime toys toy juguete juguetes payaso",
    d: 3.8,
    draw(g, t, e) {
      let { W, H, u, c } = e;
      [
        [0.12, 1],
        [0.88, -1],
      ].forEach(([x, m], i) =>
        prop(g, t - i * 0.12, 3.8, W * x, H * 0.84 - Math.abs(Math.sin(t * 4 + i)) * u * 4, [m * u * 0.24, u * 0.24], () => {
          let B = (x0, y0, x1, y1, w) => (
            trace(
              g,
              [
                [x0, y0],
                [x1, y1],
              ],
              c[i],
              w,
            ),
            trace(
              g,
              [
                [x0 + (x1 - x0) * 0.25 - 2, y0 + (y1 - y0) * 0.25 - w * 0.22],
                [x0 + (x1 - x0) * 0.6 - 2, y0 + (y1 - y0) * 0.6 - w * 0.22],
              ],
              "rgba(255,255,255,.7)",
              w * 0.17,
            )
          );
          (B(-28, 10, -36, 38, 15),
            B(-20, 10, -18, 38, 15),
            B(26, 8, 22, 38, 15),
            B(34, 8, 42, 36, 15),
            B(-24, 0, 26, -2, 24),
            B(32, -10, 40, -30, 14),
            B(38, -40, 30, -62, 13),
            B(48, -40, 54, -60, 13),
            B(50, -34, 72, -30, 16),
            B(-34, -8, -50, -30, 10),
            dot(g, -53, -35, 4.6, c[i]));
        }),
      );
      ups(
        g,
        t,
        e,
        9,
        (i) => (
          at(g, 0, 0, 0, [1, 1.2], () => dot(g, 0, 0, 9, c[i % 3])),
          shape(g, "M-2 11L2 11L0 8Z", c[i % 3]),
          trace(
            g,
            [
              [0, 11],
              [2, 20],
              [-1, 30],
            ],
            "rgba(255,255,255,.6)",
            0.6,
          ),
          shape(g, "M-5 -5C-4 -8 -2 -9 0 -9", null, "rgba(255,255,255,.8)", 1.4)
        ),
        { s: 6, v: 0.34 },
      );
    },
  },
  blocks: {
    w: "alphabet abc blocks numbers counting school homework teacher escuela classroom",
    d: 3.8,
    draw(g, t, e) {
      let { W, H, u, r, c } = e;
      many(14, (i) => {
        let q = t - i * 0.07,
          side = i % 2 ? 1 : 0,
          col = Math.floor(i / 2) % 3,
          row = Math.floor(i / 6),
          k = Math.min(1, q / 0.45),
          y1 = H - u * (6.4 + row * 11.6),
          y = k < 1 ? -u * 14 + (y1 + u * 14) * k * k : y1 - Math.abs(Math.sin((q - 0.45) * 9)) * u * 4 * Math.exp(-(q - 0.45) * 5);
        if (q < 0) return;
        at(
          g,
          side ? W * 0.98 - u * (6 + col * 11.8 + row * 3) : W * 0.02 + u * (6 + col * 11.8 + row * 3),
          y + eIn(seg(t, 3.3, 3.8)) * u * 60,
          (r(i) - 0.5) * 0.09,
          u * 0.112,
          () => (
            box(g, -50, -50, 100, 100, 8, c[i % 3]),
            box(g, -40, -40, 80, 80, 5, "#fff6e2"),
            (g.font = '900 66px "Avenir Next", "Arial Black", sans-serif'),
            (g.textAlign = "center"),
            (g.fillStyle = c[i % 3]),
            g.fillText("ABC123XYZ♪★+=?"[i], 0, 24)
          ),
        );
      });
    },
  },
  heartbeat: {
    w: "heartbeat heartbeats pulse pulses alive ekg veins vein latido latidos adrenaline",
    d: 3.4,
    draw(g, t, e) {
      let { W, H, u } = e,
        k = (t * 0.62) % 1,
        y0 = H * 0.8,
        y = (x) => {
          let q = ((x / W) * 4) % 1;
          return (
            y0 +
            u *
              (q < 0.38
                ? 0
                : q < 0.43
                  ? -5 * Math.sin(((q - 0.38) / 0.05) * 3.14)
                  : q < 0.5
                    ? 0
                    : q < 0.53
                      ? 5 * ((q - 0.5) / 0.03)
                      : q < 0.57
                        ? 5 - 27 * ((q - 0.53) / 0.04)
                        : q < 0.62
                          ? -22 + 31 * ((q - 0.57) / 0.05)
                          : q < 0.65
                            ? 9 - 9 * ((q - 0.62) / 0.03)
                            : 0)
          );
        },
        al = 1 - seg(t, 2.9, 3.4);
      glow(g, () => {
        for (let x = 0; x < W; x += 6) {
          let d = (k - x / W + 1) % 1;
          g.globalAlpha = al * Math.max(0.06, 1 - d * 1.6);
          trace(
            g,
            [
              [x, y(x)],
              [x + 7, y(x + 7)],
            ],
            "#ff4d6d",
            u * 0.75,
          );
        }
        g.globalAlpha = al;
        soft(g, k * W, y(k * W), u * 5, "255,160,180", 1);
        g.globalAlpha = 1;
      });
      [0.09, 0.91].forEach((x) =>
        at(
          g,
          W * x,
          H * 0.28,
          0,
          u * 0.24 * blip(t, 3.4) * (1 + 0.16 * Math.pow(Math.abs(Math.sin(t * 3.9)), 8)),
          () => (
            glow(g, () => soft(g, 0, 0, 60, "255,40,90", 0.45)),
            shape(g, HEART, gradient(g, 0, -34, 0, 32, "#ff8fa8", "#f0234f", "#a50b34"))
          ),
        ),
      );
    },
  },
  mask: {
    w: "mask masks masquerade disguise pretend pretending fake facade mascara",
    d: 3.4,
    draw(g, t, e) {
      let { c } = e;
      pairOf(
        g,
        t,
        e,
        3.4,
        0.36,
        0.3,
        (q, i) => (
          shape(
            g,
            "M-46 -34C-20 -22 20 -22 46 -34C48 6 28 46 0 48C-28 46 -48 6 -46 -34Z",
            i ? "#1b1a26" : "#f8f3e6",
            i ? "#e9b949" : "#c9a24a",
            3,
          ),
          shape(
            g,
            "M-30 -10C-22 -18 -12 -16 -8 -6C-16 -2 -26 -2 -30 -10ZM30 -10C22 -18 12 -16 8 -6C16 -2 26 -2 30 -10Z",
            i ? c[0] : "#1b1a26",
          ),
          i
            ? shape(g, "M-20 30C-10 18 10 18 20 30C10 24 -10 24 -20 30Z", c[0])
            : shape(g, "M-22 14C-10 32 10 32 22 14C12 22 -12 22 -22 14Z", "#c2152f"),
          shape(
            g,
            "M-46 -34C-62 -58 -56 -74 -44 -88C-40 -66 -34 -56 -26 -36ZM46 -34C62 -58 56 -74 44 -88C40 -66 34 -56 26 -36Z",
            c[i ? 1 : 0],
          ),
          i || dot(g, -16, 8, 3.4, "#6fb7ff")
        ),
        { rock: 0.1 },
      );
    },
  },
  lipstick: {
    w: "lips lipstick makeup mouth labios perfume tongue",
    d: 3.4,
    draw(g, t, e) {
      let { W, H, u, r } = e;
      many(9, (i) => {
        let k = seg(t, i * 0.2, i * 0.2 + 0.16),
          x = W * ((i * 0.618 + 0.07) % 1),
          y = H * (i % 2 ? 0.14 + 0.14 * r(i) : 0.76 + 0.16 * r(i));
        k > 0 &&
          at(g, x, y, (r(i + 4) - 0.5) * 0.9, u * 0.15 * (1.7 - 0.7 * k), () => {
            g.globalAlpha = k * 0.95 * (1 - seg(t, 2.9, 3.4));
            (shape(
              g,
              "M-46 0C-30 -16 -16 -26 -8 -22C-4 -20 -2 -18 0 -16C2 -18 4 -20 8 -22C16 -26 30 -16 46 0C30 -4 14 -5 0 -3C-14 -5 -30 -4 -46 0Z",
              "#e01648",
            ),
              shape(g, "M-46 0C-30 3 -14 2 0 3C14 2 30 3 46 0C32 18 16 27 0 27C-16 27 -32 18 -46 0Z", "#f0305f"),
              many(6, (j) =>
                trace(
                  g,
                  [
                    [-26 + j * 10, 6],
                    [-24 + j * 9.6, 20],
                  ],
                  "rgba(120,0,40,.35)",
                  1.6,
                ),
              ),
              shape(g, "M-16 17C-6 21 6 21 14 17", null, "rgba(255,255,255,.55)", 2.4));
            g.globalAlpha = 1;
          });
      });
    },
  },
  shades: {
    w: "sunglasses shades cool coolest swag swagger attitude gafas lentes",
    d: 3.2,
    draw(g, t, e) {
      let { W, H, u, c } = e,
        y = Math.max(H * 0.17, Math.min(H * 0.42, e.y - u * 16)),
        k = eBack(seg(t, 0, 0.55));
      at(g, W / 2, y - (1 - k) * u * 60, (1 - k) * -0.5 + Math.sin(t * 2) * 0.02, u * 0.36 * (1 - eIn(seg(t, 2.8, 3.2))), () => {
        [-1, 1].forEach(
          (m) => (
            g.save(),
            g.scale(m, 1),
            shape(
              g,
              "M6 -16H68C74 -16 74 -4 70 6C66 20 52 26 38 26C22 26 10 16 6 -4Z",
              gradient(g, 0, -16, 0, 26, "#0e0e16", c[m > 0 ? 0 : 1]),
              "#07070c",
              4,
            ),
            g.restore()
          ),
        );
        trace(
          g,
          [
            [-8, -12],
            [8, -12],
          ],
          "#07070c",
          6,
        );
        let s = ((t * 0.9) % 1.6) * 170 - 90;
        (g.save(),
          g.beginPath(),
          [-1, 1].forEach((m) => g.ellipse(m * 38, 4, 31, 20, 0, 0, TAU)),
          g.clip(),
          (g.globalAlpha = 0.6),
          shape(g, "M0 0", null),
          g.beginPath(),
          g.moveTo(s, -30),
          g.lineTo(s + 16, -30),
          g.lineTo(s - 4, 36),
          g.lineTo(s - 20, 36),
          (g.fillStyle = "#fff"),
          g.fill(),
          g.restore());
        sparkle(g, 62, -14, 17 * Math.max(0, Math.sin(t * 4)));
      });
    },
  },
  icecream: {
    w: "icecream sundae popsicle dessert vanilla helado soda milkshake donut donuts cupcake",
    d: 3.6,
    draw(g, t, e) {
      let { c } = e;
      pairOf(g, t, e, 3.6, 0.8, 0.27, (q, i) => {
        (shape(g, "M-26 -8L0 64L26 -8Z", "#e2a558", "#b97a34", 2.4),
          g.save(),
          g.beginPath(),
          g.moveTo(-26, -8),
          g.lineTo(0, 64),
          g.lineTo(26, -8),
          g.clip(),
          many(
            7,
            (j) => (
              trace(
                g,
                [
                  [-40 + j * 12, -8],
                  [-10 + j * 12, 64],
                ],
                "rgba(150,90,30,.5)",
                1.6,
              ),
              trace(
                g,
                [
                  [40 - j * 12, -8],
                  [10 - j * 12, 64],
                ],
                "rgba(150,90,30,.5)",
                1.6,
              )
            ),
          ),
          g.restore());
        (dot(g, -15, -24, 20, c[i]),
          dot(g, 15, -24, 20, c[(i + 1) % 3]),
          dot(g, 0, -48, 21, "#fff4de"),
          shape(g, "M-34 -14C-30 -2 -22 -10 -16 -6C-10 4 -2 -6 4 -5C10 2 18 -8 24 -6C30 -2 34 -10 34 -16Z", c[i]));
        (dot(g, 2, -72, 7.6, "#e0263c"),
          shape(g, "M3 -78C6 -90 14 -92 18 -92", null, "#4a7a35", 2),
          many(7, (j) => at(g, -13 + j * 4.4, -50 + ((j * 7) % 11), j, 1, () => box(g, -3, -1, 6, 2, 1, c[j % 3]))),
          dot(g, -7, -56, 4, "rgba(255,255,255,.8)"));
      });
    },
  },
  anchor: {
    w: "anchor anchors sailor sailors captain ship ships sail sails sailing pirate pirates harbor marinero barco",
    d: 3.8,
    draw(g, t, e) {
      let { W, H, u, c } = e;
      pairOf(
        g,
        t,
        e,
        3.8,
        0.66,
        0.3,
        (q) =>
          at(
            g,
            0,
            -60,
            Math.sin(q * 1.7) * 0.12,
            1,
            () => (
              hoop(g, 0, 0, 10, "#d7dde8", 6),
              box(g, -5, 9, 10, 88, 2, steel(g, -6, 6)),
              box(g, -28, 24, 56, 9, 4, "#aeb6c4"),
              shape(
                g,
                "M-50 62C-44 98 -20 110 0 112C20 110 44 98 50 62L38 72C32 88 18 96 5 98V90H-5V98C-18 96 -32 88 -38 72Z",
                steel(g, -50, 50),
              ),
              shape(g, "M0 -8C24 10 -26 36 4 56C30 72 -20 84 2 104", null, "#d9b988", 5)
            ),
          ),
        { rock: 0 },
      );
      let k = eOut(seg(t, 0, 0.9)) * (1 - seg(t, 3.2, 3.8)),
        p = [];
      for (let x = 0; x <= W + 12; x += 12) p.push([x, H - u * 6 * k + Math.sin(x * 0.02 + t * 3) * u * 1.4]);
      (g.beginPath(),
        g.moveTo(0, H),
        p.forEach((q) => g.lineTo(q[0], q[1])),
        g.lineTo(W, H),
        (g.globalAlpha = 0.7),
        (g.fillStyle = c[1]),
        g.fill(),
        (g.globalAlpha = 1),
        trace(g, p, "#fff", u * 0.5));
    },
  },
  telescope: {
    w: "infinity infinite endless eternity eternal forevermore destiny fate infinito eterno destino",
    d: 3.8,
    draw(g, t, e) {
      let { W, H, u, c } = e,
        cx = W / 2,
        cy = H / 2,
        k = seg(t, 0, 1.3),
        al = 1 - seg(t, 3.2, 3.8),
        P = (q) => {
          let s = Math.sin(q),
            d = 1 + s * s;
          return [cx + (Math.cos(q) / d) * W * 0.42, cy + ((s * Math.cos(q)) / d) * W * 0.36];
        };
      glow(g, () => {
        many(150, (i) => {
          let q = (i / 150) * TAU * k;
          g.globalAlpha = al * 0.55;
          trace(g, [P(q), P(q + (TAU * k) / 150)], c[Math.floor((i / 150) * 3 + t) % 3], u * 1.5);
        });
        many(5, (j) =>
          many(16, (i) => {
            let q = t * 2.1 + (j * TAU) / 5 - i * 0.035,
              [x, y] = P(q);
            g.globalAlpha = al * k * (1 - i / 16);
            dot(g, x, y, u * (1.5 - i * 0.07), "#fff");
          }),
        );
        g.globalAlpha = 1;
      });
    },
  },
  chess: {
    w: "chess checkmate pawn pawns rook bishop knight knights strategy opponent rival rivals jaque",
    d: 3.6,
    draw(g, t, e) {
      let { W, H, u } = e,
        k = eOut(seg(t, 0, 0.6)) * (1 - seg(t, 3.1, 3.6)),
        n = 12,
        w = W / n;
      g.globalAlpha = 0.88 * k;
      many(2, (row) =>
        many(n + 4, (i) => {
          let y0 = H - u * (14 - row * 7),
            y1 = y0 + u * 7,
            x = (q, y) => W / 2 + (q - (n + 4) / 2) * w * (0.8 + ((y - H * 0.8) / H) * 1.1);
          (g.beginPath(),
            g.moveTo(x(i, y0), y0),
            g.lineTo(x(i + 1, y0), y0),
            g.lineTo(x(i + 1, y1), y1),
            g.lineTo(x(i, y1), y1),
            (g.fillStyle = (i + row) % 2 ? "#ece4d2" : "#2a2430"),
            g.fill());
        }),
      );
      g.globalAlpha = 1;
      [
        [0.12, "#f2ead8", 0],
        [0.3, "#2b2532", 1],
        [0.7, "#f2ead8", 1],
        [0.88, "#2b2532", 2],
      ].forEach(([x, f, q], i) =>
        prop(
          g,
          t - i * 0.12,
          3.5,
          W * x,
          H - u * 9,
          u * 0.22,
          () => (
            shape(
              g,
              q === 0
                ? "M-22 0C-20 -14 -12 -20 -10 -50C-24 -62 -14 -84 0 -86C14 -84 24 -62 10 -50C12 -20 20 -14 22 0Z"
                : q === 1
                  ? "M-20 0C-18 -14 -12 -20 -10 -34C-20 -40 -14 -58 0 -58C14 -58 20 -40 10 -34C12 -20 18 -14 20 0Z"
                  : "M-22 0C-20 -14 -16 -22 -4 -40C-16 -36 -26 -40 -30 -46C-26 -58 -10 -76 -4 -92C4 -86 6 -82 6 -82C24 -74 30 -40 22 0Z",
              f,
              "rgba(0,0,0,.5)",
              2.4,
            ),
            q === 0 && (box(g, -2.6, -102, 5.2, 18, 1, f), box(g, -8, -97, 16, 5, 1, f)),
            q === 2 && dot(g, -6, -62, 2.6, "#d9d2c4")
          ),
        ),
      );
    },
  },
});
