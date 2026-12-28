// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// 2. ONE PIECE: a black-and-white manga that prints itself, with one spot of red. Treasure hold, a page of panels, deck party, the map
Songs.onepiece = () => {
  const INK = "#14101a",
    PAPER = "#fffdf6",
    RED = "#e0202c",
    GREY = "#b8b2a8",
    tone_ = (c) => {
      if (c[0] !== "#") return c;
      let [a, b, d] = rgb(c);
      return a > 170 && b < 110 && d < 130 ? RED : lum(c) > 0.62 ? PAPER : lum(c) > 0.34 ? GREY : INK;
    },
    hatch = (g, x, y, w, h, gap, a, col = INK, lw = u * 0.16) => {
      (g.save(), g.beginPath(), g.rect(x, y, w, h), g.clip(), g.translate(x + w / 2, y + h / 2), g.rotate(a), g.beginPath());
      for (let i = -Math.hypot(w, h) / 2; i < Math.hypot(w, h) / 2; i += gap)
        (g.moveTo(-w - h, i + (r(i + Math.floor(t * 4)) - 0.5) * gap * 0.3), g.lineTo(w + h, i));
      ((g.strokeStyle = col), (g.lineWidth = lw), g.stroke(), g.restore());
    },
    wave = (g, y, a, sp, len, ph) => {
      // a hand-cut wave with a curling crest and foam fingers
      let L = u * len,
        x0 = -((((sm * sp * u) % L) + L) % L) - L;
      for (let x = x0 + ph * L; x < W + L; x += L)
        at(g, x, y + Math.sin(sm * 1.4 + x / L) * u, 0, u * a, () => {
          let d = "M-60 44C-40 40 -34 -8 -6 -26C12 -38 34 -34 40 -18C30 -24 20 -20 18 -10C22 14 44 32 70 38V60H-60Z";
          (shape(g, d, PAPER, INK, 3),
            shape(g, "M-34 30C-22 20 -18 -6 -4 -16M-16 34C-4 24 0 4 6 -4M6 36C10 28 12 20 14 14", null, INK, 1.8));
          [
            [42, -14, 4],
            [36, -6, 3],
            [48, -20, 2.4],
            [28, -4, 2.6],
          ].forEach(([p, q, R]) => (dot(g, p, q, R + 1.3, INK), dot(g, p, q, R, PAPER)));
        });
    },
    sail = (g, x, y, s, rock) =>
      at(g, x, y, rock, s, () => {
        shape(g, "M-70 0C-60 40 54 44 78 -8L92 -16L72 -10H-54L-80 -26Z", INK);
        hatchHull(g);
        [
          [-34, -104, 104],
          [16, -122, 122],
        ].forEach(([a, b, c]) => box(g, a, b, 5, c, 0, INK));
        let p = Math.sin(sm * 1.8) * 4;
        (shape(g, "M-66 -92H4C12 -68 12 -46 2 -26H-64C-52 -48 -54 -70 -66 -92Z", PAPER, INK, 3.4),
          shape(g, "M-12 -108H58C68 -78 66 -50 54 -22H-10C2 -50 2 -80 -12 -108Z", PAPER, INK, 3.4));
        // the crew's mark: a skull with a puzzle-piece hat
        (dot(g, 24, -60, 14, INK),
          box(g, 16, -52, 16, 11, 2, INK),
          dot(g, 18.6, -61, 3.6, PAPER),
          dot(g, 29.4, -61, 3.6, PAPER),
          at(g, 24, -78, 0, 0.26, () => shape(g, Jig, RED, INK, 8)));
        shape(g, `M18 -122L${52 + p} ${-132 + p}L${46 + p} -120L18 -112Z`, RED, INK, 2.4);
      }),
    Jig = "M-32 -32H-10C-18 -50 18 -50 10 -32H32V-10C50 -18 50 18 32 10V32H-32V10C-14 18 -14 -18 -32 -10Z",
    hatchHull = (g) => {
      for (let i = 0; i < 4; i++)
        trace(
          g,
          [
            [-58 + i * 4, 6 + i * 7],
            [60 - i * 8, 4 + i * 7],
          ],
          "rgba(255,253,246,.5)",
          1.4,
        );
    },
    pile = (g, x, y, w, h, seed) => {
      (g.beginPath(), g.moveTo(x - w, y));
      for (let i = 0; i <= 20; i++)
        g.lineTo(x - w + (i / 20) * w * 2, y - h * Math.pow(Math.sin((i / 20) * Math.PI), 0.8) - (r(seed + i) - 0.5) * u * 2);
      (g.lineTo(x + w, y), g.closePath(), (g.fillStyle = PAPER), g.fill(), (g.strokeStyle = INK), (g.lineWidth = u * 0.6), g.stroke());
      for (let i = 0; i < 46; i++) {
        let a = r(seed + i * 3) * 2 - 1,
          cy = y - h * Math.pow(Math.cos((a * Math.PI) / 2), 0.8) * (0.12 + r(seed + i * 5) * 0.86);
        at(
          g,
          x + a * w * 0.94,
          cy,
          (r(seed + i) - 0.5) * 0.7,
          u * 0.05,
          () => (
            g.beginPath(),
            g.ellipse(0, 0, 44, 24, 0, 0, TAU),
            (g.fillStyle = PAPER),
            g.fill(),
            (g.strokeStyle = INK),
            (g.lineWidth = 6),
            g.stroke(),
            g.beginPath(),
            g.ellipse(0, -2, 26, 13, 0, 0, TAU),
            (g.lineWidth = 3.4),
            g.stroke()
          ),
        );
      }
    },
    sfx = (g, s, x, y, px, rot, fill = INK) =>
      txt(g, s, x + (r(Math.floor(sm * 9)) - 0.5) * u * 0.6, y, px, {
        font: JP,
        weight: 900,
        fill,
        line: PAPER,
        lw: 0.07,
        rot,
      }),
    paper = (g) => (fillAll(g, PAPER), tile("mpaper", 256, speckle("#c9bfa8", 500))(g, 0.5));
  const stops = [
    // the eight stops on the last verse's map
    [0.14, 0.7, "strawhat"],
    [0.25, 0.4, "jigsaw"],
    [0.36, 0.64, "heart"],
    [0.46, 0.32, "planet"],
    [0.57, 0.66, "tv"],
    [0.67, 0.36, "pizza"],
    [0.77, 0.68, "pasta"],
    [0.88, 0.4, "chest"],
  ];
  return {
    font: '"Lilita One", Impact, sans-serif',
    dark: INK,
    paper: PAPER,
    fps: 9,
    st: { line: INK, w: 3.6, map: tone_ },
    card: "paper",
    wipe: "ink",
    veil: "#fffdf6",
    secs: [
      { id: "hold", at: 0, a: "#e0202c", b: "#fffdf6", veil: 0.35, tint: "#fff4d8" },
      {
        id: "page",
        at: 37,
        on: /silly dance/i,
        a: "#e0202c",
        b: "#fffdf6",
        who: "CHAPTER 2",
        tag: "FOUR ALBUMS IN THE VAULT",
        icon: "lock",
        wipe: "tear",
        veil: 0.4,
        tint: "#fff4d8",
      },
      {
        id: "deck",
        at: 62,
        on: /mink,? mink|another one/i,
        a: "#e0202c",
        b: "#fffdf6",
        who: "CHAPTER 3",
        tag: "TROUBLE ON DECK",
        icon: "anchor",
        wipe: "blinds",
        veil: 0.4,
        tint: "#fff4d8",
        per: 8,
      },
      {
        id: "map",
        at: 91,
        on: /luffy|duffy/i,
        a: "#e0202c",
        b: "#fffdf6",
        logo: !0,
        who: "CHAPTER 1140",
        tag: "EIGHT BARS, EIGHT ISLANDS",
        icon: "map",
        wipe: "iris",
        veil: 0.42,
        tint: "#fff0d0",
        cam: [
          [1.05, 1.08, 0, 0, 0],
          [1.1, 1.14, -0.03, 0, -0.01],
          [1.1, 1.06, 0.03, 0, 0.01],
        ],
      },
    ],
    words: [
      ["piece", "piece"],
      ["richest", "chest", "big", { size: 70 }],
      ["throw", "bill", "toss", { m: 5 }],
      ["slow", "turtle", "cross", { d: 3.6 }],
      ["fame", "camera", "row", { m: 6 }],
      ["rude", "hand", "stamp"],
      ["ramen", "pasta", "pop", { size: 32 }],
      ["fake", "mask", "stamp"],
      ["green", "flame", "pop"],
      ["color colour blue", "bill", "rain"],
      ["twice", "brain", "pair", { size: 24 }],
      ["quiet", "bed", "pop"],
      ["silly dance", "crowd"],
      ["mobbin", "fist", "row"],
      ["dealers", "die", "toss", { m: 3 }],
      ["broke", "moneybag", "stamp"],
      ["instagram", "camera", "pop"],
      ["one", "trophy", "pop", { every: 6 }],
      ["albums", "vinyl", "toss", { m: 4, size: 24 }],
      ["vault", "lock", "stamp", { size: 40 }],
      ["summer", "sun", "big", { size: 90, al: 0.5 }],
      ["khaled another", "key", "row"],
      ["mink", "coat", "pop", { size: 34 }],
      ["cats cat", "cat", "row"],
      ["range rover", "truck", "cross"],
      ["cougars", "cougar", "big", { size: 80 }],
      ["hoover old", "clock", "pop"],
      ["luffy duffy rocky", "strawhat", "sit", { size: 1.5, lift: 0.2 }],
      ["puzzle", "jigsaw", "rain", { size: 13 }],
      ["love kindness pity", "heart", "burst"],
      ["raw fees", "coin", "rain", { size: 10, m: 24 }],
      ["world", "planet", "pop", { size: 34 }],
      ["episodes episode", "tv", "row"],
      ["pizzas pizza", "pizza", "rain", { size: 15 }],
      ["fish", "maggot", "cross", { y: 0.9 }],
      ["rice cake", "pasta", "pop"],
      ["legend", "map", "pop", { size: 34 }],
    ],
    fx: {
      piece(el, b) {
        let i = (mem.pieces = (mem.pieces || 0) + 1) - 1;
        (hit(0.12), cls(el, "wred", 1800), (mem.pieceAt = sm));
        // the word gets a missing corner that flies in and clicks home
        add(1.6, (g, k, q) => {
          let c = rect(el),
            p = eBack(seg(q, 0, 0.35)),
            x = c.l + c.w + u * 5;
          at(
            g,
            x + (1 - p) * W * 0.5,
            c.y - (1 - p) * H * 0.4,
            (1 - p) * 5,
            (u / 7) * (1 - seg(q, 1.35, 1.6)),
            () => (shape(g, Jig, RED, INK, 6), txt(g, String(i + 1), 0, 2, 40, { fill: PAPER, line: null })),
          );
        });
        i % 4 === 3 && add(0.5, (g, k) => rays(g, W / 2, H / 2, 80, H * 0.42, INK, 0.85 * (1 - k), 0, i * 9), 0);
      },
    },
    scene: {
      hold(g) {
        paper(g);
        // timbers of the ship's belly, light falling through the hatch
        for (let i = 0; i < 9; i++)
          (trace(
            g,
            [
              [W * (i / 8), -u * 10],
              [W * (i / 8) + (i - 4) * u * 4, H * 1.1],
            ],
            INK,
            u * 1.1,
          ),
            hatch(g, W * (i / 8), 0, W * 0.035, H * 0.9, u * 0.9, 1.4));
        (poly(
          g,
          [
            [W * 0.36, -u * 12],
            [W * 0.64, -u * 12],
            [W * 0.9, H * 1.1],
            [W * 0.1, H * 1.1],
          ],
          "rgba(255,253,246,.94)",
        ),
          rays(g, W / 2, H * 0.42, 60, H * 0.52, INK, 0.5, 0, Math.floor(t * 3) * 7));
        big(g, "holdTone", (o) => dots(o, INK, u * 1.5, (x, y) => Math.max(0, Math.abs(x / W - 0.5) * 1.6 - 0.3), 0.55));
        (pile(g, W * 0.13, H * 1.02, W * 0.3, H * 0.42, 3),
          pile(g, W * 0.9, H * 1.02, W * 0.3, H * 0.5, 40),
          pile(g, W * 0.5, H * 1.06, W * 0.42, H * 0.26, 80));
        (prop(g, "chest", W * 0.17, H * 0.64, u * 34, -0.08),
          prop(g, "crown", W * 0.86, H * 0.5, u * 20, 0.2 + Math.sin(sm * 2) * 0.05),
          prop(g, "gem", W * 0.74, H * 0.74, u * 13, -0.2),
          prop(g, "katana", W * 0.94, H * 0.62, u * 40, 1.2));
        // coins drop in time
        for (let i = 0; i < 12; i++) {
          let p = (bt / 4 + r(i)) % 1;
          prop(g, "coin", W * (0.05 + r(i + Math.floor(bt / 4 + r(i)) * 7) * 0.9), H * (-0.1 + p * p * 1.1), u * 8, p * 9 + i);
        }
        // a lantern swinging from the beam
        let a = Math.sin(sm * 1.7) * 0.3;
        (g.save(),
          g.translate(W * 0.5, -u * 6),
          g.rotate(a),
          trace(
            g,
            [
              [0, 0],
              [0, u * 19],
            ],
            INK,
            u * 0.6,
          ),
          box(g, -u * 4, u * 19, u * 8, u * 11, u, INK),
          box(g, -u * 2.8, u * 20.6, u * 5.6, u * 8, u * 0.6, PAPER),
          at(g, 0, u * 25, 0, u * 0.07, () =>
            shape(g, "M0 40C-30 36 -30 4 -14 -10C-10 0 -2 -10 6 -40C16 -20 32 -8 30 12C28 32 16 40 0 40Z", RED),
          ),
          g.restore());
        sfx(g, "\u30b6\u30af", W * 0.08, H * 0.2, u * 11, -0.2);
      },
      page(g) {
        fillAll(g, INK);
        let P = (pts, fn) => {
            (poly(g, pts, PAPER), g.save(), poly(g, pts), g.clip(), fn(), g.restore());
          },
          j = Math.floor(bt / 8);
        // left: the ship in heavy weather
        P(
          [
            [-W * 0.1, -H * 0.1],
            [W * 0.5, -H * 0.1],
            [W * 0.42, H * 1.1],
            [-W * 0.1, H * 1.1],
          ],
          () => {
            paper(g);
            hatch(g, 0, 0, W * 0.52, H * 0.5, u * 1.3, -0.5);
            for (let i = 0; i < 5; i++)
              at(g, W * (0.04 + i * 0.11), H * (0.12 + r(i) * 0.12), 0, u * 0.26, () => prop(g, "cloud", 0, 0, 90));
            (sail(g, W * 0.24, H * 0.6 + Math.sin(sm * 1.6) * u * 3, u * 0.34, Math.sin(sm * 1.6 + 0.7) * 0.13),
              wave(g, H * 0.76, 0.24, 14, 32, 0),
              wave(g, H * 0.9, 0.33, -20, 44, 0.4),
              wave(g, H * 1.06, 0.4, 30, 54, 0.1));
            sfx(g, "\u30b6\u30d1\u30a1", W * 0.12, H * 0.34, u * 9, -0.3);
          },
        );
        // top right: a pair of eyes with ideas
        P(
          [
            [W * 0.52, -H * 0.1],
            [W * 1.1, -H * 0.1],
            [W * 1.1, H * 0.4],
            [W * 0.488, H * 0.5],
          ],
          () => {
            (paper(g), rays(g, W * 0.77, H * 0.2, 70, H * 0.24, INK, 0.9, 0, Math.floor(t * 4) * 11));
            [-1, 1].forEach((s) =>
              at(
                g,
                W * 0.77 + s * u * 17,
                H * 0.21,
                0,
                [s * u * 0.34, u * 0.34 * (bt % 8 < 0.3 ? 0.1 : 1)],
                () => (
                  shape(g, "M-34 6Q-6 -26 38 -14Q30 20 0 20Q-22 20 -34 6Z", PAPER, INK, 5),
                  dot(g, 4, 2, 13, INK),
                  dot(g, 8, -3, 4.5, PAPER),
                  shape(g, "M-40 -10L36 -38L42 -28L-34 -2Z", INK)
                ),
              ),
            );
            txt(g, "$", W * 0.77 + u * 17, H * 0.21, u * 7, { fill: PAPER, line: null });
          },
        );
        // bottom right: changes every couple of bars
        P(
          [
            [W * 0.486, H * 0.525],
            [W * 1.1, H * 0.42],
            [W * 1.1, H * 1.1],
            [W * 0.45, H * 1.1],
          ],
          () => {
            (paper(g), hatch(g, W * 0.44, H * 0.4, W * 0.6, H * 0.7, u * 1.8, 0.9 + j, "rgba(20,16,26,.35)"));
            let it = ["vinyl", "chest", "crown", "key"][j % 4],
              p = (bt % 8) / 8;
            (burst(g, W * 0.76, H * 0.74, u * 30, 17, 0.72, PAPER, INK, u, j * 7 + Math.floor(t * 3)),
              prop(g, it, W * 0.76, H * 0.74, u * 38 * eBack(Math.min(1, p * 8)), Math.sin(sm * 3) * 0.12),
              sfx(g, ["\u30c9\u30f3", "\u30ad\u30e9", "\u30d0\u30fc\u30f3", "\u30ab\u30c1"][j % 4], W * 0.93, H * 0.6, u * 11, 0.16, RED));
          },
        );
        [
          [
            [W * 0.51, -H * 0.12],
            [W * 0.43, H * 1.12],
          ],
          [
            [W * 0.487, H * 0.512],
            [W * 1.12, H * 0.408],
          ],
        ].forEach((L) => (trace(g, L, INK, u * 3), trace(g, L, PAPER, u * 1.5)));
      },
      deck(g) {
        paper(g);
        // night sky in screentone, a printed moon
        big(
          g,
          "deckSky",
          (o) => (
            dots(o, INK, u * 1.7, (x, y) => (Math.hypot(x - W * 0.5, y - H * 0.34) < u * 27 ? 0 : Math.max(0.12, 0.95 - y / (H * 0.8))), 1),
            hoop(o, W * 0.5, H * 0.34, u * 27, INK, u * 0.7)
          ),
        );
        // sails and rigging
        [0.13, 0.87].forEach((x, i) => {
          let s = i ? 1 : -1,
            p = Math.sin(sm * 1.5 + i) * u * 1.5;
          (box(g, W * x - u * 1.2, -u * 10, u * 2.4, H, 0, INK),
            g.beginPath(),
            g.moveTo(W * x - u * 22, -u * 6),
            g.lineTo(W * x + u * 22, -u * 6),
            g.quadraticCurveTo(W * x + u * 30 + p, H * 0.24, W * x + u * 20, H * 0.5),
            g.lineTo(W * x - u * 20, H * 0.5),
            g.quadraticCurveTo(W * x - u * 12 + p, H * 0.24, W * x - u * 22, -u * 6),
            (g.fillStyle = PAPER),
            g.fill(),
            (g.strokeStyle = INK),
            (g.lineWidth = u * 0.9),
            g.stroke());
          at(g, W * x + u * 3 + p * 0.5, H * 0.24, s * 0.05, u * 0.24, () => shape(g, Jig, i ? INK : RED, INK, 4));
          for (let q = 0; q < 3; q++)
            trace(
              g,
              [
                [W * x, H * (0.1 + q * 0.12)],
                [W * (i ? 1.05 : -0.05), H * 0.8],
              ],
              INK,
              u * 0.3,
            );
        });
        // lamps on a string
        let L = [];
        for (let i = 0; i <= 24; i++) L.push([(W * i) / 24, H * 0.1 + Math.sin((i / 24) * Math.PI) * u * 9]);
        (trace(g, L, INK, u * 0.4),
          L.forEach(
            ([x, y], i) =>
              i % 2 &&
              (dot(g, x, y + u * 1.6, u * 1.7, INK), dot(g, x, y + u * 1.6, u * 1.15, (i >> 1) % 3 === Math.floor(bt) % 3 ? RED : PAPER)),
          ));
        (poly(
          g,
          [
            [-W * 0.1, H * 0.78],
            [W * 1.1, H * 0.78],
            [W * 1.1, H * 1.2],
            [-W * 0.1, H * 1.2],
          ],
          PAPER,
          INK,
          u,
        ),
          [0, 1, 2, 3].forEach((i) =>
            trace(
              g,
              [
                [-W * 0.1, H * (0.83 + i * 0.07)],
                [W * 1.1, H * (0.83 + i * 0.07)],
              ],
              INK,
              u * 0.35,
            ),
          ));
        for (let i = 0; i < 6; i++)
          dancer(g, W * (0.1 + i * 0.16), H * (0.93 + (i % 2) * 0.05), u * 0.26, bt / 2 + i * 0.5, {
            top: i % 3 === 1 ? RED : i % 2 ? PAPER : INK,
            legs: i % 2 ? INK : PAPER,
            skin: PAPER,
            hat: i % 2 ? "" : INK,
            line: INK,
            move: ["jump", "jerk", "wave"][i % 3],
            shoe: INK,
          });
        // the cannon answers the beat
        let p = (bt % 8) / 8,
          kx = Math.max(0, 1 - p * 7) * u * 5;
        at(
          g,
          W * 0.05 - kx,
          H * 0.86,
          -0.25,
          u * 0.36,
          () => (
            shape(g, "M-40 -18L34 -13V13L-40 18C-52 14 -52 -14 -40 -18Z", INK),
            box(g, 30, -17, 9, 34, 2, INK),
            dot(g, -16, 20, 17, PAPER),
            hoop(g, -16, 20, 16, INK, 4)
          ),
        );
        p < 0.4 &&
          (burst(g, W * 0.17, H * 0.74, u * 16 * (1 - p * 2), 10, 0.5, PAPER, INK, u * 0.8, j_()),
          prop(g, "basketball", W * (0.17 + p * 2.6), H * (0.72 - p * 1.6 + p * p * 2), u * 7, p * 20));
      },
      map(g) {
        // the treasure map: each mention of the name reaches the next island
        fillAll(g, "#f1e6c8");
        big(g, "mapBase", (o) => {
          (tile("mapsp", 256, speckle("#b59a62", 700))(o, 0.6), hoop(o, W * 0.5, H * 0.5, W * 0.6, "rgba(110,80,40,.12)", u * 20));
          for (let i = 0; i < 9; i++)
            (trace(
              o,
              [
                [(W * i) / 8, -H * 0.1],
                [(W * i) / 8, H * 1.1],
              ],
              "rgba(20,16,26,.12)",
              u * 0.2,
            ),
              trace(
                o,
                [
                  [-W * 0.1, (H * i) / 8],
                  [W * 1.1, (H * i) / 8],
                ],
                "rgba(20,16,26,.12)",
                u * 0.2,
              ));
          for (let i = 0; i < 60; i++) {
            let x = r(i) * W * 1.1 - W * 0.05,
              y = r(i + 80) * H * 1.1 - H * 0.05;
            at(o, x, y, 0, u * 0.1, () => shape(o, "M-20 0Q-10 -10 0 0Q10 -10 20 0", null, "rgba(20,16,26,.4)", 2.4));
          }
          stops.forEach(([x, y], i) => {
            o.beginPath();
            for (let q = 0; q <= 26; q++) {
              let a = (q / 26) * TAU,
                R = u * (11 + r(i * 30 + (q % 26)) * 4.5);
              o[q ? "lineTo" : "moveTo"](W * x + Math.cos(a) * R * 1.12, H * y + u * 5 + Math.sin(a) * R * 0.62);
            }
            (o.closePath(), (o.fillStyle = PAPER), o.fill(), (o.strokeStyle = INK), (o.lineWidth = u * 0.5), o.stroke());
            for (let q = 0; q < 3; q++)
              (o.beginPath(),
                o.ellipse(W * x, H * y + u * 5, u * (15 + q * 1.8), u * (8.4 + q * 1.4), 0, 0, TAU),
                (o.strokeStyle = `rgba(20,16,26,${0.3 - q * 0.09})`),
                (o.lineWidth = u * 0.22),
                o.stroke());
          });
          at(
            o,
            W * 0.08,
            H * 0.17,
            0,
            u * 0.24,
            () => (
              hoop(o, 0, 0, 40, INK, 2.4),
              shape(o, "M0 -54L8 0L0 54L-8 0Z", INK),
              shape(o, "M-54 0L0 -8L54 0L0 8Z", PAPER, INK, 2),
              txt(o, "N", 0, -66, 22, { fill: RED, line: null })
            ),
          );
        });
        let got = Math.max(mem.pieces || 0, Math.floor(k0 * 8.2)),
          p = Math.min(1, (sm - (mem.pieceAt || 0)) / 0.9),
          path = [[-W * 0.06, H * 0.86]];
        stops.forEach(([x, y], i) => i < got && path.push([W * x, H * y + u * 5]));
        // the dotted route
        for (let i = 1; i < path.length; i++) {
          let [a, b] = path[i - 1],
            [c, d] = path[i],
            m = Math.round(Math.hypot(c - a, d - b) / (u * 3.4)),
            last = i === path.length - 1 ? eIO(p) : 1;
          for (let q = 1; q < m * last; q++)
            at(
              g,
              mix(a, c, q / m),
              mix(b, d, q / m) + Math.sin((q / m) * Math.PI) * u * 6 * (i % 2 ? 1 : -1),
              Math.atan2(d - b, c - a),
              1,
              () => box(g, -u * 1.05, -u * 0.35, u * 2.1, u * 0.7, u * 0.3, RED),
            );
        }
        stops.forEach(([x, y, nm], i) => {
          let on = i < got;
          prop(
            g,
            nm,
            W * x,
            H * y - (on && i === got - 1 ? Math.abs(Math.sin(sm * 5)) * u * 3 : 0),
            u * (on ? 19 : 13),
            Math.sin(sm * 1.5 + i) * 0.06,
            { al: on ? 1 : 0.35 },
          );
          on
            ? at(g, W * x + u * 8, H * y + u * 8, 0, u * 0.09, () => shape(g, "M-20 -20L20 20M20 -20L-20 20", null, RED, 11))
            : txt(g, "?", W * x, H * y + u, u * 9, { fill: INK, line: PAPER });
        });
        // our ship follows the dots
        let e = path[path.length - 1],
          f = path[Math.max(0, path.length - 2)];
        sail(g, mix(f[0], e[0], eIO(p)) - u * 7, mix(f[1], e[1], eIO(p)) + u * 5, u * 0.11, Math.sin(sm * 3) * 0.1);
        if (got >= 8) (rays(g, W * 0.88, H * 0.4, 40, u * 12, RED, 0.5, sm * 0.2, 5), prop(g, "chest", W * 0.88, H * 0.4, u * 26, 0));
      },
    },
    front: {
      hold: (g) => frame(g, "CHAPTER 1", "THE RICHEST IN THE CLUB"),
      page: (g) => frame(g, "CHAPTER 2", "FOUR ALBUMS IN THE VAULT"),
      deck: (g) => frame(g, "CHAPTER 3", "TROUBLE ON DECK"),
      map: (g) => frame(g, "CHAPTER 1140", `${Math.min(8, Math.max(mem.pieces || 0, Math.floor(k0 * 8.2)))} OF 8 PIECES`),
    },
    stat: () => [mem.pieces || 0, "pieces found"],
    logo(g, q, d, out) {
      let k = eIn(seg(q, 0, 0.16));
      ((g.globalAlpha = 1 - out),
        fillAll(g, PAPER),
        rays(g, W / 2, H / 2, 130, H * 0.46, INK, 1 - out, 0, Math.floor(t * 9) * 17),
        (g.globalAlpha = 1 - out));
      splat(g, W / 2, H / 2, u * 66, INK, 12, eOut(seg(q, 0.12, 0.3)));
      let px = Math.min(u * 48, W * 0.27);
      at(g, W / 2, H * 0.36, -0.05, 3 - 2 * k, () => txt(g, "ONE", 0, 0, px, { fill: PAPER, line: INK, lw: 0.05 }));
      at(
        g,
        W / 2,
        H * 0.72,
        0.03,
        3 - 2 * eIn(seg(q, 0.12, 0.3)),
        () => (
          txt(g, "PIECE", 0, 0, px, { fill: RED, line: PAPER, lw: 0.05, al: seg(q, 0.12, 0.2) }),
          txt(g, "PIECE", 0, 0, px, { fill: RED, line: null, al: seg(q, 0.12, 0.2) })
        ),
      );
      // the O is a coin, and one corner is still missing
      q > 0.3 && at(g, W * 0.84, H * 0.24, 0.3 + sm, u * 0.3 * eBack(seg(q, 0.3, 0.55)), () => shape(g, Jig, RED, PAPER, 6));
      q > 0.3 && sfx(g, "\u30c9\u30c9\u30f3!!", W * 0.14, H * 0.8, u * 14 * eBack(seg(q, 0.3, 0.5)), -0.2);
    },
  };
  function j_() {
    return Math.floor(bt / 8) * 5;
  }
  function frame(g, a, b) {
    // the white margin of a printed page, with its chapter line
    ((g.strokeStyle = PAPER),
      (g.lineWidth = u * 7),
      g.strokeRect(0, 0, W, H),
      (g.strokeStyle = INK),
      (g.lineWidth = u * 0.7),
      g.strokeRect(u * 3.5, u * 5.2, W - u * 7, H - u * 10.4));
    (txt(g, a + "  \u2022  " + b, W * 0.5, H - u * 4.4, u * 2.7, { fill: INK, line: PAPER, lw: 0.4 }),
      txt(g, String(98 + Math.floor(bt / 16)), W - u * 7, H - u * 4.4, u * 2.7, { fill: INK, line: PAPER, lw: 0.4 }));
  }
};
