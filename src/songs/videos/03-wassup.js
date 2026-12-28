// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// 3. WASSUP: a lost video game from 2003. Spy drone, night street with a hopping truck, the purple kingdom, abduction chart
Songs.wassup = () => {
  const BLK = "#10131f",
    CY = "#2ff0e0",
    MG = "#ff3fa4",
    sup = (g, x, y, s, str, col = "#fff", tail = 1) => {
      // a square speech bubble
      let w = s * (str.length * 0.62 + 1.1),
        h = s * 1.6;
      (box(g, x - w / 2 - u, y - h / 2 - u, w + u * 2, h + u * 2, 0, BLK),
        box(g, x + tail * w * 0.24 - u, y + h / 2, u * 4, u * 4.4, 0, BLK),
        box(g, x - w / 2, y - h / 2, w, h, 0, col),
        box(g, x + tail * w * 0.24, y + h / 2 - u, u * 2, u * 4, 0, col),
        txt(g, str, x, y + s * 0.04, s, { fill: BLK, line: null }));
    },
    stars = (g, m, top) => {
      for (let i = 0; i < m; i++)
        Math.sin(sm * 2 + i * 7) > -0.6 &&
          box(g, W * (r(i) * 1.2 - 0.1), H * r(i + 60) * top, u * 0.7, u * 0.7, 0, i % 5 ? "#8fa8e8" : "#fff");
    },
    city = (g, y, sp, col, lit, seed, hmin, hmax, w0) => {
      // a row of towers that scrolls by
      let L = W * 1.5,
        x = 0;
      for (let i = 0; x < L; i++) {
        let w = u * (w0 + Math.floor(r(seed + i) * 4) * 3),
          h = u * (hmin + r(seed + i + 40) * hmax),
          X_ = ((((x - sm * sp * u) % L) + L) % L) - W * 0.25;
        box(g, X_, y - h, w - u, h + H, 0, col);
        for (let a = 0; a < Math.floor((w - u * 3) / (u * 3)); a++)
          for (let b = 0; b < Math.floor(h / (u * 4)) - 1; b++)
            r(seed + i * 31 + a * 7 + b * 13 + Math.floor(sm / 4 + i) * 0.001) > 0.62 &&
              box(g, X_ + u * (2 + a * 3), y - h + u * (2.5 + b * 4), u * 1.6, u * 2, 0, lit[(i + a + b) % lit.length]);
        x += w;
      }
    },
    truck = (g, x, y, s) => {
      // hydraulics: front, back, both, on the beat
      let c = Math.floor(bt / 2) % 4,
        j = Math.abs(Math.sin((bt % 2) * Math.PI)) * (bt % 2 < 1 ? 1 : 0.3) * (sm - (mem.hop || -9) < 2 ? 2.6 : 1),
        fr = (c === 0 || c === 2 ? j : 0) * 14,
        bk_ = (c === 1 || c === 2 ? j : 0) * 14,
        a = Math.atan2(bk_ - fr, 90),
        hue = [CY, MG, "#ffe23a", "#8b5cff"][Math.floor(bt / 4) % 4];
      at(g, x, y, 0, s, () => {
        for (let i = 0; i < 4; i++) ((g.globalAlpha = 0.5 - i * 0.11), box(g, -66 - i * 7, 22 + i * 3, 132 + i * 14, 4, 0, hue));
        g.globalAlpha = 1;
        at(g, 0, -(fr + bk_) / 2, -a, 1, () => {
          (box(g, -64, -12, 128, 26, 0, BLK),
            box(g, -60, -9, 120, 18, 0, "#23283c"),
            box(g, -60, -9, 120, 4, 0, "#4a5278"),
            poly(
              g,
              [
                [-14, -12],
                [-8, -38],
                [28, -38],
                [40, -12],
              ],
              BLK,
            ),
            poly(
              g,
              [
                [-9, -13],
                [-5, -34],
                [8, -34],
                [8, -13],
              ],
              "#7fd8ff",
            ),
            poly(
              g,
              [
                [12, -13],
                [12, -34],
                [25, -34],
                [34, -13],
              ],
              "#7fd8ff",
            ),
            box(g, -60, 9, 120, 3, 0, hue),
            box(g, 56, -7, 8, 7, 0, "#fff6b0"),
            box(g, -64, -7, 5, 8, 0, "#ff3b4a"));
          (box(g, -58, -30, 38, 18, 0, "#33384f"),
            [-48, -30].forEach((q) => (dot(g, q, -21, 7 + beat * 1.6, BLK), dot(g, q, -21, 4 + beat, "#8f98b8"))));
        });
        [-40, 40].forEach(
          (q) => (
            dot(g, q, 16, 14, BLK),
            dot(g, q, 16, 8, "#dfe6ff"),
            at(g, q, 16, sm * 5, 1, () => (box(g, -8, -1.5, 16, 3, 0, "#7d86a8"), box(g, -1.5, -8, 3, 16, 0, "#7d86a8"))),
            dot(g, q, 16, 2.5, hue)
          ),
        );
        ((g.globalAlpha = 0.25),
          poly(
            g,
            [
              [62, -6],
              [180, -26],
              [180, 34],
              [62, 2],
            ],
            "#fff6b0",
          ),
          (g.globalAlpha = 1));
      });
    },
    zombie = (g, x, y, s, i) =>
      at(g, x, y - Math.abs(Math.sin(bt * 1.57 + i)) * u * 1.5, Math.sin(bt * 0.8 + i) * 0.1, s, () => {
        let l = Math.sin(bt * 1.57 + i) * 7;
        (box(g, -11 + l, -30, 9, 30, 0, "#3a2a5a"),
          box(g, 3 - l, -30, 9, 30, 0, "#3a2a5a"),
          box(g, -14, -66, 28, 38, 0, i % 2 ? "#5a3f8a" : "#8a3f7a"),
          box(g, 6, -62, 34, 8, 0, "#7ecf6a"),
          box(g, 4, -50, 34, 8, 0, "#7ecf6a"),
          box(g, -13, -94, 27, 27, 0, "#8fe07a"),
          box(g, -5, -84, 6, 6, 0, BLK),
          box(g, 6, -84, 6, 6, 0, "#ff3b4a"),
          box(g, -4, -74, 14, 3, 0, BLK),
          box(g, -13, -97, 20, 6, 0, "#2a4a2a"));
      }),
    ufo = (g, x, y, s, on) => {
      on &&
        ((g.globalAlpha = 0.45 + beat * 0.2),
        poly(
          g,
          [
            [x - s * 14, y + s * 8],
            [x + s * 14, y + s * 8],
            [x + s * 34, H * 0.86],
            [x - s * 34, H * 0.86],
          ],
          "#c8ff7a",
        ),
        (g.globalAlpha = 1));
      (box(g, x - s * 14, y - s * 16, s * 28, s * 14, 0, "#7fe8ff"),
        box(g, x - s * 6, y - s * 12, s * 12, s * 10, 0, "#7ecf6a"),
        box(g, x - s * 24, y - s * 4, s * 48, s * 6, 0, "#c9d0e8"),
        box(g, x - s * 36, y, s * 72, s * 8, 0, "#8f98b8"),
        box(g, x - s * 24, y + s * 8, s * 48, s * 4, 0, "#5a6288"));
      for (let i = 0; i < 5; i++)
        box(g, x - s * 28 + i * s * 13, y + s * 2, s * 4, s * 4, 0, (i + Math.floor(sm * 6)) % 3 ? "#ffe23a" : MG);
    };
  const block = (g, s) => {
    let v = Math.floor(bt / 32) % 3,
      P = [
        ["#141a4a", "#3a2a8a", "#ff5fa8"],
        ["#0f2a3a", "#1a6a7a", "#ffb84a"],
        ["#2a0f3a", "#7a1f6a", "#ff8a3f"],
      ][v];
    for (let i = 0; i < 12; i++)
      box(
        g,
        -W * 0.2,
        H * (i / 16),
        W * 1.4,
        H / 16 + 1,
        0,
        blend(P[Math.min(1, Math.floor(i / 6))], P[Math.min(2, Math.floor(i / 6) + 1)], (i % 6) / 6),
      );
    stars(g, 40, 0.4);
    (box(g, W * 0.72, H * 0.12, u * 16, u * 16, 0, "#ffe9a6"),
      box(g, W * 0.72 + u * 3, H * 0.12 + u * 4, u * 3, u * 3, 0, "#e0c070"),
      box(g, W * 0.72 + u * 9, H * 0.12 + u * 9, u * 4, u * 4, 0, "#e0c070"));
    (city(g, H * 0.7, 3, blend(P[0], P[1], 0.6), ["#5a4aa8", "#7a5ab8"], 3, 20, 34, 13),
      city(g, H * 0.72, 7, blend(P[0], BLK, 0.45), ["#ffd86a", "#ff9a5a", "#7fe8ff"], 90, 12, 26, 14));
    // the corner store and the phone box roll past
    let sp = sm * u * 16;
    for (let i = 0; i < 3; i++) {
      let x = W * 1.3 - ((sp + i * W * 0.62) % (W * 1.86));
      (box(g, x, H * 0.44, u * 48, H * 0.36, 0, ["#7a3f5a", "#3f5a7a", "#5a7a4a"][i]),
        box(g, x - u * 2, H * 0.42, u * 52, u * 4, 0, BLK),
        box(g, x + u * 3, H * 0.6, u * 24, H * 0.13, 0, "#ffe9a0"),
        box(g, x + u * 32, H * 0.59, u * 11, H * 0.21, 0, BLK),
        box(g, x + u * 33.5, H * 0.605, u * 8, H * 0.12, 0, "#7fd8ff"));
      for (let q = 0; q < 8; q++) box(g, x + q * u * 6, H * 0.53, u * 6, u * 5, 0, q % 2 ? "#fff" : MG);
      (box(g, x + u * 5, H * 0.45, u * 38, u * 7, 0, BLK),
        txt(g, ["WASSUP MART", "24 HR WASSUP", "WHAT'S UP DOC"][i], x + u * 24, H * 0.45 + u * 3.7, u * 5, {
          fill: [CY, "#ffe23a", "#8ff0a4"][i],
          line: null,
        }));
    }
    (box(g, -W * 0.2, H * 0.8, W * 1.4, u * 3, 0, "#8a90a8"), box(g, -W * 0.2, H * 0.83, W * 1.4, H * 0.4, 0, "#2a2d42"));
    for (let i = 0; i < 9; i++) box(g, W * 1.2 - ((sp * 2 + i * W * 0.17) % (W * 1.53)), H * 0.915, W * 0.08, u * 1.6, 0, "#ffe23a");
    truck(g, W * 0.46, H * 0.86, u * 0.42);
    // call and response from the windows
    let c = Math.floor(bt / 2),
      p = (bt % 2) / 2;
    [0, 1].forEach((d) => {
      let j = c - d,
        q = (p + d) / 2;
      j >= 0 &&
        sup(
          g,
          W * (0.14 + r(j * 3) * 0.72),
          H * (0.18 + r(j * 5 + 1) * 0.2) - q * u * 4,
          u * (5 + r(j) * 4) * (q < 0.12 ? 0.6 : 1),
          ["SUP", "WASSUP", "YO", "WASSUP!", "SUP??", "WASSUUUP"][j % 6],
          j % 2 ? "#fff" : ["#8ff0a4", "#ffe23a", "#7fe8ff"][j % 3],
          j % 2 ? 1 : -1,
        );
    });
  };
  return {
    font: '"Pixelify Sans", Menlo, monospace',
    dark: BLK,
    px: 200,
    fps: 12,
    phone: "flip",
    st: { line: BLK, w: 4 },
    card: "pixel",
    wipe: "pixels",
    per: 16,
    cam: [
      [1.04, 1.04, 0, 0, 0],
      [1.12, 1.12, -0.04, 0.02, 0],
      [1.04, 1.1, 0.02, 0, 0],
      [1.14, 1.14, 0.05, 0, 0],
    ],
    secs: [
      { id: "uav", at: 0, a: "#39ff88", b: "#d8ffe4", veil: 0.3, tint: "#7affa8" },
      {
        id: "street",
        at: 13,
        on: /do it,? what.?s up/i,
        a: MG,
        b: CY,
        logo: !0,
        who: "PLAYER 1",
        tag: "MISSION 1: CUT UP",
        icon: "truck",
        veil: 0.2,
        bounce: 0.025,
      },
      {
        id: "purple",
        at: 41,
        on: /addy|steamin/i,
        a: "#b46aff",
        b: "#ff9ae8",
        who: "THE PURPLE KINGDOM",
        tag: "TWO CUPS. NO MAP.",
        icon: "cups",
        veil: 0.26,
      },
      {
        id: "street2",
        scene: "street",
        at: 68,
        on: /do it,? what.?s up/i,
        a: CY,
        b: "#ffe23a",
        who: "CONTINUE?",
        tag: "MISSION 2: WASSUP AGAIN",
        icon: "flip",
        veil: 0.2,
        drop: 0.8,
        bounce: 0.025,
      },
      {
        id: "chart",
        at: 96,
        on: /back in black/i,
        a: "#c8ff5a",
        b: MG,
        who: "NO HITS",
        tag: "EXCEPT ONE. GUESS WHICH",
        icon: "ufo",
        veil: 0.24,
      },
      {
        id: "street3",
        scene: "street",
        at: 120,
        on: /do it,? what.?s up/i,
        a: "#ffe23a",
        b: MG,
        who: "FINAL LAP",
        tag: "TELL ME WHAT'S UP",
        icon: "trophy",
        veil: 0.2,
        drop: 1,
        bounce: 0.03,
      },
    ],
    words: [
      ["whatsup wassup sup up", "sup"],
      ["uav", "drone", "cross", { y: 0.24, size: 30 }],
      ["buck", "cash"],
      ["truck matchin", "hop"],
      ["luck", "die", "toss", { m: 3 }],
      ["cut", "slash"],
      ["fights", "glove", "pair"],
      ["bus", "truck", "cross", { size: 46 }],
      ["posted", "stop", "pop"],
      ["roll", "die", "toss", { m: 2, size: 22 }],
      ["name", "trophy", "pop"],
      ["done", "star", "burst"],
      ["scene", "camera", "row"],
      ["walk walkin", "shoe", "row"],
      ["geeked", "brain", "orbit"],
      ["pull", "coupe", "cross"],
      ["double", "cups", "pair", { size: 34 }],
      ["nasty", "virus", "burst"],
      ["cleanin", "star", "orbit"],
      ["crunk", "crowd"],
      ["forgiato", "wheel", "cross", { spin: 1, size: 32 }],
      ["crystal castles", "gem", "rain"],
      ["louis", "moneybag", "pop"],
      ["testin", "stop", "stamp"],
      ["steppin", "shoe", "stamp", { size: 44 }],
      ["walkie", "walkie", "pair", { size: 36 }],
      ["zombie", "zombie"],
      ["blood", "red"],
      ["black", "hoodie", "pop"],
      ["cent", "coin", "rain", { size: 9, m: 26 }],
      ["mad", "bomb", "pop"],
      ["hits", "vinyl", "row"],
      ["history repeats", "rewind"],
      ["legit", "bandaid", "stamp"],
      ["ets", "abduct"],
      ["guys", "alien", "row"],
      ["heat", "flame", "big"],
      ["schemin", "bomb", "pop"],
    ],
    fx: {
      hop(el) {
        // the truck in the street goes all the way up
        ((mem.hop = sm), hit(0.1), cls(el, "wjump", 1000));
      },
      sup(el, b) {
        // it gets longer every time somebody says it
        mem.sup = sm - (mem.supAt || -9) < 6 ? (mem.sup || 0) + 1 : 1;
        ((mem.supAt = sm), hit(0.08), cls(el, "wjump", 1000), (mem.sups = (mem.sups || 0) + 1));
        let m = Math.min(6, mem.sup),
          j = mem.sups,
          y = free(u * 20).y;
        add(
          1.5,
          (g, k, q) =>
            q < 1.4 &&
            sup(
              g,
              W * (0.26 + r(j * 7) * 0.48),
              y - (q < 0.1 ? u * 4 : 0),
              u * (8 + m * 0.7),
              "WASS" + "U".repeat(m) + "P",
              [CY, "#ffe23a", MG, "#8ff0a4"][j % 4],
              j % 2 ? 1 : -1,
            ),
        );
      },
      zombie() {
        add(3, (g, k, q) => [0, 1, 2, 3, 4].forEach((i) => zombie(g, -u * 14 + (q * 0.42 - i * 0.13) * W, H * 0.98, u * 0.42, i)));
      },
      rewind(el, b) {
        hit(0.1);
        add(1.6, (g, k, q) => {
          for (let i = 0; i < 9; i++)
            box(g, 0, ((i * 13 + Math.floor(q * 20) * 7) % 100) * u, W, u * (0.8 + (i % 3)), 0, "rgba(255,255,255,.35)");
          (txt(g, "\u25c0\u25c0 REW", W * 0.16, H * 0.16, u * 9, { fill: "#fff", line: BLK, lw: 0.12 }),
            txt(g, "PLAY", W * 0.86, H * 0.16, u * 6, { fill: "#fff", line: BLK, lw: 0.12, al: q % 0.4 < 0.2 ? 1 : 0 }));
        });
      },
      abduct(el, b) {
        hit(0.1);
        add(2.6, (g, k, q) => {
          let c = rect(el),
            y = u * 14 - (1 - eBack(seg(q, 0, 0.4)) + eIn(seg(q, 2.1, 2.6))) * u * 40;
          q > 0.4 &&
            q < 2.2 &&
            ((g.globalAlpha = 0.4),
            poly(
              g,
              [
                [c.x - u * 8, y],
                [c.x + u * 8, y],
                [c.x + c.w * 0.7, c.t + c.h],
                [c.x - c.w * 0.7, c.t + c.h],
              ],
              "#c8ff7a",
            ),
            (g.globalAlpha = 1));
          ufo(g, c.x, y, u * 0.6, !1);
        });
        el.animate([{ transform: "none" }, { transform: "translateY(-.5em) rotate(8deg) scale(.7)", offset: 0.6 }, { transform: "none" }], {
          duration: 2400,
          delay: 350,
          easing: "ease-in-out",
        });
      },
    },
    onWord: () => (mem.w = (mem.w || 0) + 1),
    scene: {
      uav(g) {
        // looking straight down through a thermal camera
        fillAll(g, "#0a2416");
        let sp = sm * u * 9,
          c = u * 30,
          L = Math.ceil(W / c) + 3;
        g.save();
        (g.translate(W / 2, H / 2), g.rotate(-0.24), g.translate(-W / 2, -H / 2));
        for (let j = -2; j < 7; j++)
          for (let i = -2; i < L; i++) {
            let gx = i - Math.floor(sp / c),
              x = i * c + (sp % c) - c,
              y = j * c,
              k = r(gx * 13 + j * 7),
              v = 0.24 + r(gx * 5 + j * 11) * 0.34;
            box(g, x + u * 4, y + u * 4, c - u * 8, c - u * 8, 0, blend("#0a2416", "#5affa0", v));
            k > 0.35 && box(g, x + u * 8, y + u * 7, c * 0.36, c * 0.3, 0, blend("#0a2416", "#5affa0", v + 0.16));
            k > 0.6 && box(g, x + u * 20, y + u * 18, u * 4, u * 4, 0, "#c8ffd8");
            // warm bodies walking the streets
            let m = (sm * 0.12 * (1 + k) + k) % 1;
            box(g, x + m * c, y + u * 1.2, u * 1.7, u * 1.7, 0, "#f4fff8");
            k > 0.5 && box(g, x + u * 1.2, y + (1 - m) * c, u * 1.7, u * 1.7, 0, "#f4fff8");
          }
        g.restore();
        // the target: one very hot truck
        let tx = W * 0.5 + Math.sin(sm * 0.7) * W * 0.16,
          ty = H * 0.62 + Math.cos(sm * 0.5) * H * 0.1;
        at(
          g,
          tx,
          ty,
          -0.24 + Math.cos(sm * 0.7) * 0.2,
          u * 0.12,
          () => (box(g, -60, -26, 120, 52, 0, "#ffffff"), box(g, -20, -20, 44, 40, 0, "#8affb8"), box(g, 50, -22, 10, 44, 0, "#d8ffe4")),
        );
        let z = u * (13 + beat * 2);
        [
          [-1, -1],
          [1, -1],
          [-1, 1],
          [1, 1],
        ].forEach(([a, b]) =>
          trace(
            g,
            [
              [tx + a * z, ty + b * z * 0.5],
              [tx + a * z, ty + b * z],
              [tx + a * z * 0.5, ty + b * z],
            ],
            "#fff",
            u * 0.9,
          ),
        );
        (trace(
          g,
          [
            [tx, ty - z * 1.5],
            [tx, -H * 0.1],
          ],
          "rgba(255,255,255,.4)",
          u * 0.5,
        ),
          trace(
            g,
            [
              [tx - z * 1.5, ty],
              [-W * 0.1, ty],
            ],
            "rgba(255,255,255,.4)",
            u * 0.5,
          ),
          trace(
            g,
            [
              [tx + z * 1.5, ty],
              [W * 1.1, ty],
            ],
            "rgba(255,255,255,.4)",
            u * 0.5,
          ));
        g.globalAlpha = 0.16;
        for (let y = 0; y < H; y += u * 2) g.fillRect(-W, y, W * 3, u);
        g.globalAlpha = 1;
      },
      street: block,
      purple(g) {
        for (let i = 0; i < 14; i++)
          box(g, -W * 0.2, (H * i) / 14, W * 1.4, H / 14 + 1, 0, blend("#1a0a3a", "#c83fb8", Math.pow(i / 14, 1.4)));
        stars(g, 30, 0.5);
        // a castle made of crystals and cups
        for (let i = 0; i < 7; i++) {
          let x = W * (0.12 + i * 0.13),
            h = u * (26 + r(i + 3) * 26 + (i === 3 ? 18 : 0)) + Math.sin(sm + i) * u,
            w = u * (9 + r(i) * 5),
            c = ["#6a4ae0", "#a06aff", "#e06ae8"][i % 3];
          (poly(
            g,
            [
              [x - w / 2, H * 0.78],
              [x - w / 2, H * 0.78 - h],
              [x, H * 0.78 - h - w],
              [x + w / 2, H * 0.78 - h],
              [x + w / 2, H * 0.78],
            ],
            c,
          ),
            poly(
              g,
              [
                [x, H * 0.78],
                [x, H * 0.78 - h - w],
                [x + w / 2, H * 0.78 - h],
                [x + w / 2, H * 0.78],
              ],
              blend(c, BLK, 0.3),
            ),
            box(g, x - u * 1.5, H * 0.78 - h * 0.6, u * 2, u * 4, 0, "#ffe9a6"));
        }
        // double cup in the middle, overflowing
        at(g, W * 0.5, H * 0.52, Math.sin(sm) * 0.03, 1, () => prop(g, "cups", 0, 0, u * 44));
        for (let i = 0; i < 9; i++) {
          let x = W * 0.5 + (i - 4) * u * 3.6,
            p = (sm * (0.3 + r(i) * 0.3) + r(i + 4)) % 1;
          box(g, x, H * 0.36 + p * H * 0.42, u * 2, u * (4 + p * 8), 0, i % 2 ? "#9a4bff" : "#c98aff");
        }
        // the river, in bands that slide against each other
        for (let j = 0; j < 9; j++) {
          let y = H * 0.76 + j * u * 3.4,
            o = Math.sin(sm * 1.6 + j * 0.8) * u * 6;
          box(g, -W * 0.2, y, W * 1.4, u * 3.6, 0, j % 2 ? "#7a2ae0" : "#9a4bff");
          for (let i = 0; i < 9; i++) box(g, ((i / 9) * 1.4 - 0.2) * W + o + (j % 2) * u * 9, y + u, u * 9, u * 1, 0, "#e0a8ff");
        }
        for (let i = 0; i < 4; i++) zombie(g, (((sm * 0.035 + i * 0.27) % 1.2) - 0.1) * W, H * 0.8, u * 0.26, i);
        // syrup dripping from the top of the screen
        for (let i = 0; i < 30; i++) {
          let h = u * (4 + r(i) * 9 + Math.max(0, Math.sin(sm * (0.5 + r(i + 8)) + i * 2)) * 10);
          (box(g, W * (i / 28 - 0.05), -H * 0.1, W / 28 + 1, H * 0.1 + h, 0, "#9a4bff"),
            box(g, W * (i / 28 - 0.05) + u, H * 0.02, u * 1.2, Math.max(0, h - u * 4), 0, "#d8b0ff"));
        }
      },
      chart(g) {
        for (let i = 0; i < 12; i++) box(g, -W * 0.2, (H * i) / 12, W * 1.4, H / 12 + 1, 0, blend("#050a1e", "#1f4a5a", i / 12));
        stars(g, 70, 0.8);
        (box(g, -W * 0.2, H * 0.84, W * 1.4, H * 0.4, 0, "#1a2f2a"),
          [0, 1, 2, 3, 4, 5].forEach((i) => box(g, W * (i * 0.2 - 0.06), H * 0.8 + (i % 2) * u * 2, W * 0.14, u * 8, 0, "#1a2f2a")));
        // people who are mad about it, going up
        for (let i = 0; i < 2; i++) {
          let x = W * (0.13 + i * 0.74) + Math.sin(sm * 0.7 + i * 3) * W * 0.03,
            p = (sm * 0.22 + i * 0.5) % 1;
          ufo(g, x, H * 0.2 + Math.sin(sm * 2 + i) * u * 2, u * 0.42, !0);
          p < 0.92 &&
            at(
              g,
              x,
              mix(H * 0.82, H * 0.27, p),
              Math.sin(p * 20) * 0.4,
              u * 0.14 * (1 - p * 0.4),
              () => (
                box(g, -14, -20, 28, 34, 0, ["#ff5a5a", "#5a8aff"][i]),
                box(g, -12, -46, 24, 24, 0, "#ffc89a"),
                box(g, -8, -40, 5, 3, 0, BLK),
                box(g, 4, -40, 5, 3, 0, BLK),
                box(g, -5, -30, 11, 5, 0, BLK),
                box(g, -26, -30, 12, 7, 0, "#ffc89a"),
                box(g, 14, -30, 12, 7, 0, "#ffc89a")
              ),
            );
        }
        // the hit chart nobody else is on
        let w = W * 0.42,
          x = W * 0.29,
          y = H * 0.1;
        (box(g, x - u, y - u, w + u * 2, H * 0.72 + u * 2, 0, "#c8ff5a"),
          box(g, x, y, w, H * 0.72, 0, "#0a1020"),
          txt(g, "HIT CHART", W * 0.5, y + u * 5, u * 7, { fill: "#c8ff5a", line: null }));
        for (let i = 0; i < 8; i++) {
          let yy = y + u * (12 + i * 7.2),
            me = i === 0;
          (me && Math.floor(sm * 3) % 2 && box(g, x + u, yy - u * 3, w - u * 2, u * 6, 0, "#3a5a1a"),
            txt(g, String(i + 1), x + u * 5, yy, u * 5, { fill: me ? "#ffe23a" : "#7a86a8", line: null }),
            txt(g, me ? "WASSUP" : i === Math.floor(bt / 4) % 8 ? "NO HITS" : "---", x + u * 11, yy, u * 5, {
              align: "left",
              fill: me ? "#fff" : "#7a86a8",
              line: null,
            }),
            txt(g, me ? "\u25b2" : "\u25bc", x + w - u * 5, yy, u * 4, {
              fill: me ? "#39ff88" : "#ff3b4a",
              line: null,
              font: "Arial, sans-serif",
            }));
        }
      },
    },
    front: {
      uav(g) {
        let c = "#d8ffe4";
        (txt(g, "UAV ONLINE", W * 0.5, H * 0.1, u * 6, {
          fill: Math.floor(sm * 2) % 2 ? "#fff" : "#39ff88",
          line: BLK,
          lw: 0.12,
        }),
          txt(g, "ALT " + (4200 + Math.round(Math.sin(sm) * 40)), W * 0.94, H * 0.16, u * 5, {
            align: "right",
            fill: c,
            line: BLK,
            lw: 0.12,
          }),
          txt(g, "HEAT 98%", W * 0.94, H * 0.24, u * 5, { align: "right", fill: c, line: BLK, lw: 0.12 }));
        // sweeping radar
        let x = W * 0.89,
          y = H * 0.78,
          R = u * 15,
          a = sm * 2.4;
        (dot(g, x, y, R + u, "#39ff88"),
          dot(g, x, y, R, "#06180e"),
          hoop(g, x, y, R * 0.6, "#1f6a40", u * 0.6),
          trace(
            g,
            [
              [x, y],
              [x + Math.cos(a) * R, y + Math.sin(a) * R],
            ],
            "#39ff88",
            u,
          ));
        for (let i = 0; i < 5; i++) {
          let b = r(i) * TAU,
            d = R * (0.3 + r(i + 5) * 0.6),
            l = 1 - ((((a - b) % TAU) + TAU) % TAU) / TAU;
          l > 0.35 && box(g, x + Math.cos(b) * d - u, y + Math.sin(b) * d - u, u * 2, u * 2, 0, l > 0.7 ? "#ff3b4a" : "#8a2030");
        }
      },
      street: (g) => hud(g),
      street2: (g) => hud(g),
      street3: (g) => hud(g),
      purple: (g) => hud(g),
      chart: (g) => hud(g),
    },
    stat: () => [mem.sups || 0, "wassups"],
    logo(g, q, d, out) {
      let e = Math.floor(q * 10),
        k = Math.min(1, q / 0.3);
      ((g.globalAlpha = 1 - out), fillAll(g, BLK));
      for (let j = 0; j < 9; j++)
        for (let i = 0; i < 16; i++) (i + j + e) % 2 && box(g, (W / 16) * i, (H / 9) * j, W / 16 + 1, H / 9 + 1, 0, "#1c2140");
      let s = "WASSUP",
        px = Math.min(u * 44, W * 0.21);
      g.font = `400 ${px}px ${F}`;
      let x = W / 2 - g.measureText(s).width / 2;
      [...s].forEach((c, i) => {
        let w = g.measureText(c).width,
          p = seg(q, i * 0.05, i * 0.05 + 0.16),
          y = H * 0.48 - (1 - p) * H * 0.8 + (p === 1 ? Math.round(Math.sin(q * 9 - i * 0.8) * 2) * u * 1.6 : 0);
        ([4, 3, 2, 1].forEach((z) =>
          txt(g, c, x + w / 2 + z * u, y + z * u, px, {
            fill: ["#8a1f5a", "#8a1f5a", "#1f7a7a", "#1f7a7a"][z - 1],
            line: null,
          }),
        ),
          txt(g, c, x + w / 2, y, px, { fill: [MG, CY, "#ffe23a", "#8ff0a4"][(i + e) % 4], line: "#fff", lw: 0.02 }));
        x += w;
      });
      k === 1 && Math.floor(q * 4) % 2 && txt(g, "PRESS START", W / 2, H * 0.82, u * 8, { fill: "#fff", line: null });
    },
  };
  function hud(g) {
    // score, lives and coins across the top
    let y = H * 0.09,
      o = { line: BLK, lw: 0.13 };
    (txt(g, String((mem.w || 0) * 150).padStart(6, "0"), W * 0.5, y, u * 6, { ...o }),
      txt(g, "x" + (mem.sups || 0), W * 0.94, y, u * 5.4, { ...o, align: "right", fill: "#ffe23a" }),
      prop(g, "coin", W * 0.845, y, u * 6));
    [0, 1, 2].forEach((i) =>
      prop(g, "heart", W * (0.055 + i * 0.045), H * 0.92, u * 6.4 * (1 + (i === Math.floor(bt) % 3 ? beat * 0.2 : 0))),
    );
    (box(g, W * 0.74, H * 0.9, W * 0.2 + u, u * 4, 0, BLK),
      box(g, W * 0.74 + u * 0.5, H * 0.9 + u * 0.7, W * 0.2 * k0, u * 2.6, 0, D.c[0]));
  }
};
