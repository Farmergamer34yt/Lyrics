// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// 6. PARTYY: everything is bent out of neon tube. Departures, the party inside a head, the VIP room, two hands, sunrise on the roof
Songs.partyy = () => {
  const NIGHT = "#07040f",
    bright = (c) => (c[0] !== "#" ? c : lum(c) < 0.25 ? "#5a6bff" : blend(c, "#ffffff", lum(c) > 0.8 ? 0 : 0.12)),
    tube = (g, d, col, w = 2, al = 1) => {
      // path data drawn as a lit glass tube
      let a = g.globalAlpha * al;
      [
        [5, 0.12],
        [2.6, 0.3],
        [1, 1],
      ].forEach(([m, k]) => ((g.globalAlpha = a * k), shape(g, d, null, col, w * m)));
      ((g.globalAlpha = a * 0.9), shape(g, d, null, "#fff", w * 0.34), (g.globalAlpha = a));
    },
    wire = (g, pts, col, w, al = 1) => {
      let a = g.globalAlpha * al;
      [
        [5, 0.1],
        [2.4, 0.28],
        [1, 1],
      ].forEach(([m, k]) => ((g.globalAlpha = a * k), trace(g, pts, col, w * m)));
      ((g.globalAlpha = a * 0.9), trace(g, pts, "#fff", w * 0.34), (g.globalAlpha = a));
    },
    C5 = ["#ff2f9a", "#2fe0ff", "#ffe23a", "#9a4bff", "#3fff9a"],
    floor = (g, y, col) => {
      for (let i = -12; i <= 12; i++)
        trace(
          g,
          [
            [W / 2 + i * u * 5, y],
            [W / 2 + i * u * 32, H * 1.2],
          ],
          rgba(col, 0.35),
          u * 0.2,
        );
      for (let i = 0; i < 9; i++)
        trace(
          g,
          [
            [-W * 0.2, y + Math.pow((i + (bt % 1)) / 9, 2.2) * (H * 1.2 - y)],
            [W * 1.2, y + Math.pow((i + (bt % 1)) / 9, 2.2) * (H * 1.2 - y)],
          ],
          rgba(col, 0.35),
          u * 0.2,
        );
    },
    stick = (g, x, y, s, i, col) => {
      // a neon sign of somebody dancing, switching between three poses
      let p = Math.floor(bt + i) % 3;
      at(g, x, y, 0, s, () =>
        tube(
          g,
          [
            "M-16 0L-8 -34L0 -58L10 -32L20 0M0 -58L2 -96M2 -92L-20 -110L-14 -136M2 -92L26 -80L38 -102",
            "M-22 -4L-14 -34L0 -56L8 -28L10 0M0 -56L-4 -94M-4 -90L-30 -78L-40 -100M-4 -90L18 -110L16 -136",
            "M-10 0L-14 -30L0 -58L16 -36L30 -10M0 -58L0 -96M0 -92L-22 -112L-34 -134M0 -92L22 -112L34 -134",
          ][p],
          col,
          5,
        ),
      );
      at(g, x + [2, -4, 0][p] * s, y - 112 * s, 0, s, () => tube(g, "M-12 0A12 12 0 1 0 12 0A12 12 0 1 0 -12 0Z", col, 5));
    },
    sign = (g, s, x, y, px, col, on = 1) => (
      txt(g, s, x, y, px, { fill: null, line: rgba(col, 0.28 * on), lw: 0.1 }),
      txt(g, s, x, y, px, { fill: null, line: rgba(col, 0.5 * on), lw: 0.045 }),
      txt(g, s, x, y, px, { fill: on ? "#fff" : "#4a4460", line: null })
    );
  const head = (g, s) => {
    fillAll(g, NIGHT);
    let two = s.id === "head2",
      A = two ? "#2fe0ff" : "#ff2f9a",
      B = two ? "#ffe23a" : "#9a4bff";
    // sound rings leave the head for ever
    for (let i = 0; i < 7; i++) {
      let p = ((bt / 4 + i) % 7) / 7;
      ((g.globalAlpha = 1 - p), hoop(g, W * 0.5, H * 0.4, u * (14 + p * 90), i % 2 ? A : B, u * (0.4 + p)));
    }
    ((g.globalAlpha = 1), glow(g, W * 0.5, H * 0.4, u * 60, A, 0.2 + beat * 0.14));
    at(g, W * 0.5, H * 0.56, 0, u * 0.94, () => {
      // a profile looking right, with the top of the skull hinged open
      shape(
        g,
        "M-34 60C-32 44 -34 30 -40 14C-46 -2 -46 -16 -42 -26L30 -26C34 -20 34 -14 38 -6C42 0 46 6 44 9C42 11 38 11 38 14C38 17 40 18 39 21C38 23 37 23 37 25C37 28 38 32 33 34C28 36 20 34 16 36C12 40 12 50 14 60Z",
        "#0f0a20",
      );
      tube(
        g,
        "M-34 60C-32 44 -34 30 -40 14C-46 -2 -46 -16 -42 -26M30 -26C34 -20 34 -14 38 -6C42 0 46 6 44 9C42 11 38 11 38 14C38 17 40 18 39 21C38 23 37 23 37 25C37 28 38 32 33 34C28 36 20 34 16 36C12 40 12 50 14 60",
        A,
        1.5,
      );
      (tube(g, "M20 -4C24 -7 29 -7 32 -4M22 0C25 2 29 2 31 0", A, 1.1), tube(g, "M-10 2C-18 -4 -20 14 -12 16C-6 18 -8 8 -12 9", A, 1.1));
      let o = 0.5 + 0.22 * Math.sin(bt * Math.PI * 0.5) + kick;
      at(g, -42, -27, -o, 1, () => tube(g, "M0 0C-2 -30 20 -50 44 -48C62 -46 74 -28 72 0Z", B, 1.5));
      // the party going on in there
      (g.save(), g.beginPath(), g.rect(-60, -110, 130, 84), g.clip());
      for (let i = 0; i < 6; i++)
        ((g.globalAlpha = 0.3),
          poly(
            g,
            [
              [-6, -26],
              [
                -6 + Math.cos(-0.5 - i * 0.42 + Math.sin(sm + i) * 0.2) * 120,
                -26 + Math.sin(-0.5 - i * 0.42 + Math.sin(sm + i) * 0.2) * 120,
              ],
              [
                -6 + Math.cos(-0.42 - i * 0.42 + Math.sin(sm + i) * 0.2) * 120,
                -26 + Math.sin(-0.42 - i * 0.42 + Math.sin(sm + i) * 0.2) * 120,
              ],
            ],
            C5[i % 5],
          ));
      g.globalAlpha = 1;
      for (let i = 0; i < 5; i++) stick(g, -32 + i * 14, -27 - Math.abs(Math.sin(bt * Math.PI * 0.5 + i)) * 4, 0.15, i, C5[i]);
      (g.restore(), tube(g, "M-42 -26H30", "#fff", 1));
    });
    for (let i = 0; i < 12; i++) {
      let k = (sm * 0.22 + r(i)) % 1,
        a = -Math.PI * (0.14 + r(i + 3) * 0.72);
      prop(
        g,
        i % 3 ? "note" : "star",
        W * 0.5 + Math.cos(a) * k * W * 0.55,
        H * 0.3 + Math.sin(a) * k * H * 0.5,
        u * (5 + k * 9),
        Math.sin(sm * 2 + i) * 0.4,
        { al: 1 - k },
      );
    }
    floor(g, H * 0.86, B);
  };
  return {
    font: '"Tilt Neon", "Avenir Next", sans-serif',
    dark: NIGHT,
    fps: 24,
    st: { mode: "neon", map: bright, w: 2.4, core: "#fff", body: "rgba(7,4,15,.72)" },
    card: "neon",
    wipe: "iris",
    veil: "#07040f",
    per: 16,
    secs: [
      { id: "jet", at: 0, a: "#2fe0ff", b: "#ffe23a", veil: 0.45 },
      {
        id: "head",
        at: 33,
        on: /out of my head/i,
        a: "#ff2f9a",
        b: "#c9a0ff",
        logo: !0,
        veil: 0.4,
        drop: 1,
        bounce: 0.025,
      },
      {
        id: "vip",
        at: 65.8,
        on: /savior|weezy/i,
        a: "#ffb03a",
        b: "#ff2f9a",
        who: "VIP ROOM",
        tag: "ALL GAS, NO BRAKES",
        icon: "key",
        wipe: "doors",
        veil: 0.42,
      },
      {
        id: "hands",
        at: 101,
        on: /just can.?t/i,
        a: "#8fd8ff",
        b: "#ffb0dc",
        who: "TAKE MY HAND",
        tag: "HEAVEN CAN",
        icon: "hand",
        wipe: "fade",
        veil: 0.34,
        bounce: 0.004,
        per: 32,
      },
      {
        id: "head2",
        scene: "head",
        at: 115.7,
        on: /out of my head/i,
        a: "#2fe0ff",
        b: "#ffe23a",
        veil: 0.4,
        drop: 1,
        bounce: 0.03,
      },
      {
        id: "roof",
        at: 148.6,
        on: /beg for more/i,
        a: "#ff7a3a",
        b: "#ffe23a",
        who: "6 A.M.",
        tag: "STILL GOING",
        icon: "sun",
        wipe: "rise",
        veil: 0.4,
      },
    ],
    words: [
      ["entertained", "ball", "hang", { size: 34 }],
      ["ball", "basketball", "toss", { size: 24 }],
      ["mj", "shoe", "pop", { size: 34 }],
      ["club", "ball", "hang", { size: 34 }],
      ["dj", "vinyl", "pair", { size: 40 }],
      ["replay", "vinyl", "pop", { wc: "wspin" }],
      ["bass", "speaker", "pair", { size: 50 }],
      ["summer", "palm", "pair", { size: 46 }],
      ["fever", "flame", "row"],
      ["road", "coupe", "cross"],
      ["pizza", "pizza", "rain", { size: 16 }],
      ["pole", "ladder", "pop", { size: 40 }],
      ["bali", "palm", "row", { size: 26 }],
      ["visa", "visa"],
      ["thousand heads", "crowd"],
      ["game", "pad", "pop", { size: 32 }],
      ["caesar", "crown", "sit"],
      ["head", "escape"],
      ["stop", "nostop"],
      ["sick", "virus", "orbit"],
      ["savior", "wings", "big", { al: 0.7 }],
      ["lifesaver", "lifesaver"],
      ["supe", "bolt", "burst"],
      ["hustle", "moneybag", "row"],
      ["morn morning", "sun", "pop", { size: 32 }],
      ["gas brakes", "gas"],
      ["vip", "star", "row"],
      ["floor", "wshake"],
      ["one two three four five", "tally"],
      ["missed", "ring"],
      ["pissed", "bomb", "pop"],
      ["wild", "crowd"],
      ["world", "planet", "pop", { size: 34 }],
      ["hell", "flame", "row", { size: 24 }],
      ["heaven", "wings", "big", { al: 0.7 }],
      ["brave", "heart", "pop", { size: 34 }],
      ["chance", "die", "toss", { m: 3, size: 18 }],
      ["hand", "hand", "pair", { size: 44 }],
      ["shut", "lock", "stamp"],
      ["lets", "rocket", "cross", { y: 0.5, rot: 1.57 }],
    ].filter((w) => w[1] !== "wshake"),
    fx: {
      nostop(el, b) {
        // the stop sign breaks. The music can't stop
        (hit(0.08), (mem.loops = (mem.loops || 0) + 1));
        let m = mem.loops;
        if (m % 2) return Do.stamp("stop", b, { size: 28 });
        add(1.5, (g, k, q) => {
          let R = u * 15 * eBack(seg(q, 0, 0.25)) * (1 - seg(q, 1.2, 1.5)),
            y = free(u * 34).y,
            a = q * 5;
          for (let s = 0; s < 2; s++)
            (g.beginPath(),
              g.arc(W / 2, y, R, a + s * Math.PI, a + s * Math.PI + 2.4),
              (g.strokeStyle = C5[m % 5]),
              (g.lineWidth = u * 1.6),
              g.stroke(),
              poly(
                g,
                [0, 1, 2].map((j) => [
                  W / 2 + Math.cos(a + s * Math.PI + 2.4) * R + Math.cos(a + s * Math.PI + 2.4 + 1.57 + j * 2.09) * u * 3.4,
                  y + Math.sin(a + s * Math.PI + 2.4) * R + Math.sin(a + s * Math.PI + 2.4 + 1.57 + j * 2.09) * u * 3.4,
                ]),
                C5[m % 5],
              ));
          sign(g, "\u00d7" + m * 8, W / 2, y, u * 9, C5[m % 5]);
        });
      },
      escape(el, b) {
        (hit(0.09),
          add(
            1.5,
            (g, k, q, it) => {
              for (let i = 0; i < 20; i++) {
                let a = (i / 20) * TAU,
                  d0 = u * 16 + eOut(seg(q, 0, 0.9)) * u * 60;
                wire(
                  g,
                  [
                    [b.x + Math.cos(a) * d0, b.y + Math.sin(a) * d0 * 0.7],
                    [b.x + Math.cos(a) * (d0 + u * 14), b.y + Math.sin(a) * (d0 + u * 14) * 0.7],
                  ],
                  C5[i % 5],
                  u * 0.5,
                  1 - k,
                );
              }
            },
            0,
          ));
      },
      visa() {
        // passport stamps
        ["BALI", "LISBOA", "ROMA", "PARTYY"].forEach((s, i) =>
          after(
            i * 170,
            () => (
              hit(0.06),
              add(2 - i * 0.15, (g, k, q) =>
                at(
                  g,
                  W * [0.17, 0.8, 0.24, 0.82][i],
                  H * [0.26, 0.24, 0.8, 0.78][i],
                  [-0.3, 0.2, 0.16, -0.18][i],
                  (2.4 - 1.4 * eIn(seg(q, 0, 0.12))) * u * 0.14,
                  () => (
                    (g.globalAlpha = 1 - seg(k, 0.8, 1)),
                    i % 2
                      ? tube(g, "M-70 -36H70V36H-70ZM-62 -28H62V28H-62Z", C5[i], 3)
                      : tube(g, "M-56 0A56 56 0 1 0 56 0A56 56 0 1 0 -56 0ZM-46 0A46 46 0 1 0 46 0A46 46 0 1 0 -46 0Z", C5[i], 3),
                    sign(g, s, 0, 0, i === 3 ? 34 : 28, C5[i])
                  ),
                ),
              )
            ),
          ),
        );
      },
      lifesaver(el) {
        add(2.4, (g, k, q) => {
          let c = rect(el),
            p = eBack(seg(q, 0, 0.45)),
            y = c.y - (1 - p) * H * 0.7;
          for (let i = 0; i < 8; i++)
            (g.beginPath(),
              g.ellipse(c.x, y, c.w * 0.68, c.h * 0.95, Math.sin(q * 3) * 0.04, (i / 8) * TAU + q * 0.6, ((i + 1) / 8) * TAU + q * 0.6),
              (g.strokeStyle = i % 2 ? "#ff3b5a" : "#ffffff"),
              (g.lineWidth = u * 3.4),
              (g.globalAlpha = 1 - seg(q, 2.1, 2.4)),
              g.stroke());
        });
      },
      gas() {
        ((mem.gas = 1), hit(0.12), Fx.dash(nowEl() || root, rect(nowEl())));
      },
      tally(el, b, w) {
        // counted on a wall, five at a time
        let i = "one two three four five".split(" ").indexOf(w);
        (hit(0.05),
          add(1.6, (g, k, q) => {
            let p = eOut(seg(q, 0, 0.12)),
              x = W / 2 + (i - 2) * u * 9,
              y = free(u * 24).y;
            i < 4
              ? wire(
                  g,
                  [
                    [x, y - u * 11],
                    [x + u, y - u * 11 + u * 22 * p],
                  ],
                  "#ffe23a",
                  u * 1.1,
                  1 - seg(k, 0.8, 1),
                )
              : wire(
                  g,
                  [
                    [W / 2 + u * 14, y - u * 8],
                    [W / 2 + u * 14 - u * 38 * p, y - u * 8 + u * 16 * p],
                  ],
                  "#ff2f9a",
                  u * 1.3,
                  1 - seg(k, 0.8, 1),
                );
          }));
      },
    },
    scene: {
      head,
      jet(g) {
        fillAll(g, NIGHT);
        // a glass globe with flight paths, and the runway underneath
        let cx = W * 0.5,
          cy = H * 0.44,
          R = u * 36;
        glow(g, cx, cy, R * 2, "#2f6aff", 0.35);
        for (let i = 0; i < 9; i++) {
          let a = ((i / 9) * Math.PI + sm * 0.25) % Math.PI;
          (g.beginPath(),
            g.ellipse(cx, cy, Math.abs(Math.cos(a)) * R, R, 0, 0, TAU),
            (g.strokeStyle = rgba("#2fe0ff", 0.25 + 0.5 * Math.abs(Math.sin(a)))),
            (g.lineWidth = u * 0.3),
            g.stroke());
        }
        for (let i = -3; i <= 3; i++)
          (g.beginPath(),
            g.ellipse(cx, cy + Math.sin(i * 0.42) * R, Math.cos(i * 0.42) * R, Math.cos(i * 0.42) * R * 0.14, 0, 0, TAU),
            (g.strokeStyle = rgba("#2fe0ff", 0.4)),
            (g.lineWidth = u * 0.3),
            g.stroke());
        hoop(g, cx, cy, R, "#2fe0ff", u * 0.7);
        for (let i = 0; i < 5; i++) {
          let k = (sm * 0.16 + i / 5) % 1,
            a0 = r(i + Math.floor(sm * 0.16 + i / 5) * 5) * TAU,
            a1 = a0 + 1.4 + r(i + 3),
            P = (q) => [
              cx + Math.cos(mix(a0, a1, q)) * R * (1 + Math.sin(q * Math.PI) * 0.3),
              cy + Math.sin(mix(a0, a1, q)) * R * (1 + Math.sin(q * Math.PI) * 0.3),
            ],
            p = [];
          for (let q = 0; q <= 20; q++) p.push(P((q / 20) * k));
          wire(g, p, C5[i], u * 0.45, 1 - seg(k, 0.85, 1));
          let [x, y] = P(k),
            [x2, y2] = P(k + 0.02);
          prop(g, "plane", x, y, u * 10, Math.atan2(y2 - y, x2 - x) + 0.1, { al: 1 - seg(k, 0.85, 1) });
        }
        floor(g, H * 0.84, "#ffe23a");
        for (let i = 0; i < 14; i++) {
          let p = Math.pow((i / 14 + sm * 0.25) % 1, 2.4);
          [-1, 1].forEach((s) =>
            soft(
              g,
              W / 2 + s * mix(u * 5, u * 90, p),
              mix(H * 0.84, H * 1.15, p),
              u * (0.8 + p * 5),
              i % 2 ? "255,226,58" : "47,224,255",
              0.9,
            ),
          );
        }
        // departures
        let L = ["LISBOA", "BALI", "ROMA", "PARIS", "TOKYO", "DONNA 2"],
          j = Math.floor(bt / 8);
        [0, 1].forEach((sd) => {
          let x = sd ? W * 0.84 : W * 0.16;
          (box(g, x - u * 21, H * 0.2, u * 42, u * 38, u, "rgba(10,6,24,.86)"),
            wire(
              g,
              [
                [x - u * 21, H * 0.2],
                [x + u * 21, H * 0.2],
              ],
              "#ffe23a",
              u * 0.5,
            ));
          for (let i = 0; i < 5; i++) {
            let s = L[(i + j + sd * 3) % 6],
              f = (bt % 8) / 8;
            [...s.padEnd(7)].forEach((c, q) => {
              let ch = f < 0.12 + q * 0.02 ? "ABCDEFGHJKLMNPRSTUVXYZ"[Math.floor(r(q + i * 9 + Math.floor(sm * 24)) * 22)] : c;
              (box(g, x + (q - 3.5) * u * 5.4, H * 0.2 + u * (3 + i * 6.8), u * 5, u * 5.8, u * 0.5, "#1a1430"),
                ch.trim() &&
                  txt(g, ch, x + (q - 3) * u * 5.4 - u * 0.2, H * 0.2 + u * (6 + i * 6.8), u * 4.4, {
                    fill: i === 2 ? "#ff2f9a" : "#ffe23a",
                    line: null,
                  }));
            });
          }
        });
      },
      vip(g) {
        fillAll(g, "#0d0410");
        (glow(g, W * 0.5, H * 0.3, u * 80, "#ff6a1a", 0.3),
          glow(g, W * 0.1, H * 0.6, u * 50, "#ff2f9a", 0.25),
          glow(g, W * 0.9, H * 0.6, u * 50, "#9a4bff", 0.25));
        // a wall of speakers either side, pumping
        [-1, 1].forEach((s) => {
          for (let j = 0; j < 3; j++) {
            let x = W / 2 + s * W * 0.41,
              y = H * (0.16 + j * 0.3),
              k = 1 + beat * 0.13 * (j === 1 ? 1.4 : 1);
            (box(g, x - u * 15, y - u * 14, u * 30, u * 28, u * 2, "#140a20"),
              at(g, x, y, 0, u * 0.14, () => tube(g, "M-106 -98H106V98H-106Z", s > 0 ? "#9a4bff" : "#ff2f9a", 3.4)),
              [11, 7.6, 3.4].forEach(
                (R, i) => (
                  hoop(g, x, y, u * R * k, i === 1 ? "#ffb03a" : s > 0 ? "#9a4bff" : "#ff2f9a", u * 0.55),
                  soft(g, x, y, u * R * k, "255,120,60", 0.16 * beat)
                ),
              ));
          }
        });
        sign(g, "V.I.P.", W * 0.5, H * 0.2, u * 17, "#ffb03a", Math.sin(sm * 31) > -0.96 ? 1 : 0.2);
        at(g, W * 0.5, H * 0.2, 0, u * 0.3, () => tube(g, "M-84 -38H84C96 -38 96 38 84 38H-84C-96 38 -96 -38 -84 -38Z", "#ff2f9a", 2));
        // rope and posts, a carpet, and people who are on the list
        poly(
          g,
          [
            [W * 0.42, H * 0.66],
            [W * 0.58, H * 0.66],
            [W * 0.84, H * 1.2],
            [W * 0.16, H * 1.2],
          ],
          "rgba(200,20,60,.32)",
        );
        for (let i = 0; i < 5; i++) stick(g, W * (0.3 + i * 0.1), H * 0.82, u * 0.19, i * 2, C5[i]);
        [-1, 1].forEach((s) => {
          let P = [0, 1, 2].map((i) => [W / 2 + s * W * (0.1 + i * 0.11), H * (0.72 + i * 0.13), 0.7 + i * 0.35]);
          (P.forEach(
            ([x, y, z]) => (
              wire(
                g,
                [
                  [x, y],
                  [x, y - u * 17 * z],
                ],
                "#ffb03a",
                u * 0.6 * z,
              ),
              dot(g, x, y - u * 18 * z, u * 1.5 * z, "#ffe0a0")
            ),
          ),
            [0, 1].forEach(
              (i) => (
                g.beginPath(),
                g.moveTo(P[i][0], P[i][1] - u * 16 * P[i][2]),
                g.quadraticCurveTo((P[i][0] + P[i + 1][0]) / 2, P[i + 1][1] - u * 3, P[i + 1][0], P[i + 1][1] - u * 16 * P[i + 1][2]),
                (g.strokeStyle = "#ff2f5a"),
                (g.lineWidth = u * 1.3),
                g.stroke()
              ),
            ));
        });
      },
      hands(g) {
        sky(g, ["#120a34", "#3a2a7a", "#c86ab0", "#ffc8d8"]);
        // one side burns, the other shines
        (glow(g, 0, H * 0.7, W * 0.5, "#ff3a2a", 0.4), glow(g, W, H * 0.24, W * 0.55, "#d8f0ff", 0.55));
        for (let i = 0; i < 26; i++)
          soft(
            g,
            W * (((r(i) * 1.4 + sm * 0.008 * (1 + r(i + 4))) % 1.4) - 0.2),
            H * (0.74 + r(i + 9) * 0.34),
            u * (14 + r(i + 3) * 18),
            i % 3 ? "255,214,232" : "214,190,255",
            0.5,
          );
        for (let i = 0; i < 50; i++)
          ((g.globalAlpha = 0.3 + 0.6 * Math.abs(Math.sin(sm + i))),
            dot(g, W * r(i + 20), H * r(i + 60) * 0.6, u * (0.12 + r(i) * 0.2), "#fff"));
        g.globalAlpha = 1;
        let gap = u * mix(26, 1.5, eIO(seg(k0, 0, 0.85))) + Math.sin(sm * 1.4) * u * 0.8,
          hd =
            "M-120 -6L-58 -10C-46 -20 -34 -24 -22 -20C-10 -18 6 -14 20 -12C28 -11 28 -4 20 -3L2 -2M20 -8C30 -6 34 -4 40 -2C44 1 40 6 34 4L6 4M34 4C36 10 28 12 22 10L2 10M22 11C22 16 14 18 8 15L-14 14C-30 20 -44 20 -56 14L-120 18";
        (at(g, W * 0.5 - gap / 2 - u * 21, H * 0.5, 0.06, u * 0.52, () => tube(g, hd, "#ff7a5a", 2)),
          at(g, W * 0.5 + gap / 2 + u * 21, H * 0.46, 0.06, [-u * 0.52, u * 0.52], () => tube(g, hd, "#8fe0ff", 2)));
        let s = 1 - seg(k0, 0, 0.85);
        (soft(g, W * 0.5, H * 0.48, u * (8 + (1 - s) * 22 + beat * 4), "255,255,255", 0.9 - s * 0.6),
          bolt(
            g,
            zapLine(W * 0.5 - gap / 2, H * 0.49, W * 0.5 + gap / 2, H * 0.475, u * 3, r, Math.floor(sm * 14) * 7, 8),
            "#ffe9ff",
            u * 0.4,
          ));
      },
      roof(g) {
        let k = eOut(seg(k0, 0, 0.9));
        sky(g, [blend("#0a0620", "#5a2a7a", k), blend("#2a0f4a", "#ff6a6a", k), blend("#5a1f5a", "#ffc86a", k)]);
        let sy = H * mix(0.86, 0.46, k);
        (glow(g, W * 0.5, sy, u * 70, "#ffb03a", 0.5), dot(g, W * 0.5, sy, u * 21, "#1a0a20"));
        // a neon sun in slices
        (g.save(), g.beginPath(), g.arc(W * 0.5, sy, u * 21, 0, TAU), g.clip());
        for (let i = 0; i < 12; i++) box(g, 0, sy - u * 21 + i * u * 3.6, W, u * (3.3 - i * 0.2), 0, blend("#ffe23a", "#ff2f7a", i / 11));
        (g.restore(), hoop(g, W * 0.5, sy, u * 21, "#fff", u * 0.4));
        let p = [[-W * 0.2, H * 0.74]];
        for (let i = 0; i < 24; i++) {
          let x = W * (-0.2 + i * 0.06),
            h = u * (4 + r(i + 5) * 22);
          p.push([x, H * 0.74 - h], [x + W * 0.05, H * 0.74 - h], [x + W * 0.05, H * 0.74 - u * 3], [x + W * 0.06, H * 0.74 - u * 3]);
        }
        (poly(
          g,
          p.concat([
            [W * 1.3, H * 1.3],
            [-W * 0.2, H * 1.3],
          ]),
          "#0f0720",
        ),
          wire(g, p, "#ff2f9a", u * 0.35));
        (box(g, -W * 0.2, H * 0.85, W * 1.4, H * 0.4, 0, "#07040f"),
          wire(
            g,
            [
              [-W * 0.1, H * 0.85],
              [W * 1.1, H * 0.85],
            ],
            "#2fe0ff",
            u * 0.5,
          ));
        for (let i = 0; i < 8; i++) stick(g, W * (0.07 + i * 0.123), H * 0.96, u * (0.21 + (i % 2) * 0.05), i, C5[i % 5]);
        for (let i = 0; i < 18; i++)
          (wire(
            g,
            [
              [W * (i / 17), H * 0.07 + Math.sin((i / 17) * Math.PI * 3) ** 2 * u * 4],
              [W * ((i + 1) / 17), H * 0.07 + Math.sin(((i + 1) / 17) * Math.PI * 3) ** 2 * u * 4],
            ],
            "#5a4a8a",
            u * 0.15,
          ),
            soft(
              g,
              W * (i / 17),
              H * 0.09 + Math.sin((i / 17) * Math.PI * 3) ** 2 * u * 4,
              u * (2.4 + ((i + Math.floor(bt)) % 3 ? 0 : 2)),
              ["255,226,58", "255,47,154", "47,224,255"][i % 3],
              0.9,
            ));
      },
    },
    front: {
      vip(g) {
        // the needle only goes one way
        let x = W * 0.5,
          y = H * 0.99,
          R = u * 19,
          v = Math.min(1, 0.35 + k0 * 0.55 + (mem.gas ? 0.2 : 0) + beat * 0.05),
          a = Math.PI + v * Math.PI;
        (g.beginPath(), g.arc(x, y, R + u * 2, Math.PI, TAU), (g.fillStyle = "rgba(7,4,15,.86)"), g.fill());
        for (let i = 0; i <= 12; i++) {
          let b = Math.PI + (i / 12) * Math.PI;
          wire(
            g,
            [
              [x + Math.cos(b) * R, y + Math.sin(b) * R],
              [x + Math.cos(b) * R * 0.86, y + Math.sin(b) * R * 0.86],
            ],
            i > 8 ? "#ff2f5a" : "#ffb03a",
            u * 0.4,
          );
        }
        (wire(
          g,
          [
            [x, y],
            [x + Math.cos(a) * R * 0.8, y + Math.sin(a) * R * 0.8],
          ],
          "#ff2f5a",
          u * 0.7,
        ),
          sign(g, Math.round(v * 200) + "", x, y - u * 6, u * 5.4, "#ffb03a"));
      },
    },
    stat: () => [mem.loops || 0, "can't-stops"],
    logo(g, q, d, out) {
      ((g.globalAlpha = 1 - out), fillAll(g, NIGHT), (g.globalAlpha = 1 - out));
      // a tunnel of signs, the front one flickers on
      for (let i = 7; i > 0; i--) {
        let s = ((i + q * 1.2) % 7) / 7;
        txt(g, "PARTYY", W / 2, H / 2, u * (40 + s * 90), {
          fill: null,
          line: rgba(C5[i % 5], 0.7 * (1 - s) * (1 - out)),
          lw: 0.012,
        });
      }
      let on = q < 0.1 || (q > 0.17 && q < 0.22) ? 0 : 1,
        px = Math.min(u * 40, W * 0.21);
      (glow(g, W / 2, H / 2, W * 0.45, "#ff2f9a", 0.5 * on),
        sign(g, "PARTYY", W / 2, H * 0.48, px, "#ff2f9a", on),
        at(g, W / 2, H * 0.48, 0, u * 0.5, () => on && tube(g, "M-100 36H100M-84 42H84", "#2fe0ff", 1.6)));
    },
  };
};
