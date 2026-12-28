// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// 7. HOODED: ink and one red. Rooftops under a blood moon, a V12 in the rain, the kitchen, a hall of mirrors, the top
Songs.hooded = () => {
  const INK = "#060608",
    RED = "#e8112d",
    BONE = "#f2f0ea",
    G1 = "#1b1c21",
    G2 = "#3a3c44",
    rain = (g, m, a, sp, col = "rgba(255,255,255,.5)") => {
      (g.beginPath(), (g.strokeStyle = col), (g.lineWidth = u * 0.16));
      for (let i = 0; i < m; i++) {
        let k = (sm * sp * (1 + r(i) * 0.5) + r(i + 5)) % 1,
          x = W * (r(i + 9 + Math.floor(sm * sp + r(i + 5))) * 1.3 - 0.15) - k * a * H,
          y = H * (k * 1.3 - 0.15),
          l = u * (5 + r(i + 3) * 8);
        (g.moveTo(x, y), g.lineTo(x - l * a, y + l));
      }
      g.stroke();
    },
    // someone in a hoodie: rounded hood, dark face, two eyes that catch the light
    hoodie = (g, x, y, s, { eye = RED, rim = RED, arms = "pockets", col = "#0b0b0f", bob = 0, look = 0 } = {}) =>
      at(g, x, y, 0, s, () => {
        let b = Math.sin((bt + bob) * Math.PI) * 1.6;
        g.translate(0, b);
        let body = "M-46 74C-48 30 -46 -2 -34 -14C-22 -24 22 -24 34 -14C46 -2 48 30 46 74Z",
          hood = "M-25 -8C-33 -34 -26 -66 0 -68C26 -66 33 -34 25 -8C16 6 -16 6 -25 -8Z";
        (g.save(), g.translate(-2.4, -1.2), shape(g, body, rim), shape(g, hood, rim), g.restore());
        (shape(g, body, col),
          shape(g, hood, col),
          shape(g, "M-17 -12C-22 -34 -17 -54 0 -55C17 -54 22 -34 17 -12C10 -2 -10 -2 -17 -12Z", "#000"));
        [-1, 1].forEach((q) => {
          let ex = q * 7.4 + look * 3;
          (soft(g, ex, -30, 9, eye === RED ? "255,30,50" : "255,255,255", 0.75),
            shape(g, `M${ex - 5 * q} -33L${ex + 5 * q} -31L${ex + 3.6 * q} -27L${ex - 3.8 * q} -28Z`, eye === RED ? "#ff5a68" : "#fff"));
        });
        (trace(
          g,
          [
            [-6, 2],
            [-8, 24],
          ],
          "#8a8c96",
          1.5,
        ),
          trace(
            g,
            [
              [6, 2],
              [8, 22],
            ],
            "#8a8c96",
            1.5,
          ),
          shape(g, "M-24 42H24L31 66H-31Z", null, "#2c2d35", 1.6));
        if (arms === "crossed")
          (trace(
            g,
            [
              [-42, 18],
              [-20, 40],
              [22, 30],
            ],
            col,
            17,
          ),
            trace(
              g,
              [
                [42, 18],
                [20, 42],
                [-22, 30],
              ],
              "#17181e",
              16,
            ),
            trace(
              g,
              [
                [-42, 14],
                [-22, 32],
              ],
              rim,
              1.2,
            ));
        if (arms === "up")
          (trace(
            g,
            [
              [38, -4],
              [56, -34],
              [46, -72],
            ],
            col,
            16,
          ),
            dot(g, 45, -78, 9, "#1c1d24"),
            trace(
              g,
              [
                [46, -4],
                [64, -36],
                [54, -72],
              ],
              rim,
              1.2,
            ));
      }),
    moon = (g, x, y, R, al = 1) => {
      (glow(g, x, y, R * 2.4, RED, 0.35 * al), dot(g, x, y, R, RED));
      (g.save(),
        g.beginPath(),
        g.arc(x, y, R, 0, TAU),
        g.clip(),
        [
          [-0.3, -0.35, 0.24],
          [0.35, 0.1, 0.3],
          [-0.1, 0.5, 0.2],
          [0.2, -0.6, 0.12],
          [-0.6, 0.2, 0.13],
        ].forEach(([a, b, c]) => dot(g, x + a * R, y + b * R, c * R, "#b40a20")),
        g.restore());
    },
    towers = (g, y, seed, col, hmin, hmax, w0, sp, lit) => {
      let L = W * 1.6,
        x = 0;
      for (let i = 0; x < L; i++) {
        let w = u * (w0 + r(seed + i) * w0),
          h = u * (hmin + r(seed + i + 30) * hmax),
          X_ = ((((x - sm * sp * u) % L) + L) % L) - W * 0.3;
        (box(g, X_, y - h, w - u * 0.4, h + H, 0, col),
          i % 3 === 0 && box(g, X_ + w * 0.4, y - h - u * 7, u * 0.5, u * 7, 0, col),
          i % 4 === 1 &&
            (box(g, X_ + w * 0.2, y - h - u * 6, u * 7, u * 5, u * 0.4, col),
            poly(
              g,
              [
                [X_ + w * 0.2 - u * 0.6, y - h - u * 6],
                [X_ + w * 0.2 + u * 3.5, y - h - u * 9],
                [X_ + w * 0.2 + u * 7.6, y - h - u * 6],
              ],
              col,
            )));
        if (lit)
          for (let a = 0; a < Math.floor(w / (u * 3.2)) - 1; a++)
            for (let b = 0; b < Math.min(12, Math.floor(h / (u * 4)) - 1); b++)
              r(seed + i * 17 + a * 5 + b * 11) > 0.74 &&
                box(g, X_ + u * (1.6 + a * 3.2), y - h + u * (3 + b * 4), u * 1.5, u * 2, 0, r(i + a * b) > 0.8 ? RED : lit);
        x += w;
      }
    },
    grit = (g) => (tile("inkgrit", 256, speckle(["#fff", "#fff", INK], 700, 9))(g, 0.16), 0);
  const skyline = (g, s) => {
    let fin = s.id === "top";
    sky(g, fin ? ["#200308", "#7a0a18", "#e8112d"] : [INK, "#14141a", "#3a0a12"]);
    moon(g, W * (fin ? 0.5 : 0.7), H * (fin ? 0.42 : 0.34), u * (fin ? 46 : 30) * (1 + beat * 0.012));
    for (let i = 0; i < 5; i++) {
      let x = ((r(i) * 1.6 + sm * 0.012 * (1 + i * 0.3)) % 1.6) - 0.3;
      for (let j = 0; j < 4; j++)
        (g.beginPath(),
          g.ellipse(W * x + j * u * 9, H * (0.18 + i * 0.09) + (j % 2) * u, u * 12, u * 1.4, 0, 0, TAU),
          (g.fillStyle = "rgba(6,6,8,.7)"),
          g.fill());
    }
    for (let i = 0; i < 9; i++) {
      let x = ((r(i + 20) + sm * 0.03 * (1 + r(i))) % 1.3) - 0.15,
        f = Math.sin(sm * 13 + i) * 3;
      shapeAt(g, W * x, H * (0.14 + r(i + 40) * 0.3), u * 0.16, `M-16 ${-f}Q-8 -5 0 0Q8 -5 16 ${-f}Q8 -1 0 4Q-8 -1 -16 ${-f}Z`, INK);
    }
    (towers(g, H * 0.86, 3, fin ? "#3a060e" : "#1d1e25", 14, 34, 10, 0.5, fin ? "" : "#5a5d6a"),
      towers(g, H * 0.98, 60, INK, 8, 26, 14, 1.1, BONE));
    // the edge of the roof, and whoever is on it
    (box(g, -W * 0.2, H * 0.9, W * 1.4, H * 0.4, 0, "#000"), box(g, -W * 0.2, H * 0.9, W * 1.4, u * 0.7, 0, RED));
    if (fin)
      [
        [0.5, 0.74, 0.5, "crossed", 0],
        [0.27, 0.8, 0.42, "up", 0.6],
        [0.73, 0.8, 0.42, "crossed", 0.3],
      ].forEach(([x, y, z, a, b]) => hoodie(g, W * x, H * y, u * z, { arms: a, bob: b, look: Math.sin(sm + b * 5) }));
    else
      for (let i = 0; i < 7; i++)
        hoodie(g, W * (0.06 + i * 0.147), H * (0.86 + (i % 2) * 0.03), u * (0.27 + (i === 3 ? 0.1 : (i % 2) * 0.05)), {
          arms: ["crossed", "pockets", "up"][i % 3],
          bob: i * 0.4,
          look: Math.sin(sm * 0.7 + i),
          eye: i % 3 === 1 ? "#fff" : RED,
        });
    (rain(g, 90, 0.16, 1.5), grit(g));
  };
  function shapeAt(g, x, y, s, d, f) {
    at(g, x, y, 0, s, () => shape(g, d, f));
  }
  return {
    font: '"Knewave", "Marker Felt", cursive',
    dark: INK,
    fps: 24,
    veil: INK,
    st: {
      line: INK,
      w: 2.6,
      shadow: [RED, 4, 4],
      map: (c) =>
        c[0] !== "#" ? c : /^#(e|f)[0-9a-f]?[0-4]/i.test(c) && lum(c) < 0.5 ? RED : blend("#111216", "#ffffff", Math.min(1, lum(c) * 1.12)),
    },
    card: "blade",
    wipe: "slash",
    per: 16,
    cam: [
      [1.05, 1.14, 0, 0, 0.012],
      [1.18, 1.06, 0.04, 0.01, -0.02],
      [1.06, 1.2, -0.04, -0.01, 0.018],
    ],
    secs: [
      { id: "roof", scene: "skyline", at: 0, a: RED, b: BONE, veil: 0.24 },
      {
        id: "pack",
        at: 17.5,
        on: /tool kit|loot/i,
        a: RED,
        b: BONE,
        who: "CONCORDS",
        tag: "FIRST ONE IN",
        icon: "hoodie",
        veil: 0.22,
        drop: 1,
        bounce: 0.03,
      },
      {
        id: "v12",
        at: 45,
        on: /better move|v12/i,
        a: RED,
        b: "#ffffff",
        logo: !0,
        veil: 0.2,
        wipe: "blinds",
        per: 8,
        drop: 1,
        bounce: 0.03,
      },
      {
        id: "kitchen",
        at: 78,
        on: /chill the/i,
        a: "#ff3a2a",
        b: BONE,
        who: "FLANK",
        tag: "DON'T MAKE IT HOT",
        icon: "pot",
        veil: 0.24,
      },
      {
        id: "mirror",
        at: 116,
        on: /top five|no 7/i,
        a: "#ffffff",
        b: RED,
        who: "KHANTRAST",
        tag: "TOP FIVE",
        icon: "mirror",
        wipe: "blinds",
        veil: 0.2,
        drop: 1,
      },
      {
        id: "top",
        scene: "skyline",
        at: 146,
        on: /at the top/i,
        a: RED,
        b: BONE,
        who: "ALL THREE",
        tag: "AT THE TOP. THAT'S A GIVEN",
        icon: "crown",
        veil: 0.16,
        bounce: 0.03,
        wipe: "rise",
      },
    ],
    words: [
      ["drip", "drip"],
      ["bread", "burger", "rain", { size: 14 }],
      ["scared", "ghost", "orbit"],
      ["tool kit", "toolkit"],
      ["triple", "basketball", "toss", { m: 3, size: 26 }],
      ["chess", "knight", "pair", { size: 40 }],
      ["competition", "trophy", "stamp"],
      ["three", "count"],
      ["gang", "gang"],
      ["bed", "bed", "pop", { size: 36 }],
      ["loose", "coupe", "cross", { size: 34 }],
      ["news", "tv", "pair", { size: 38 }],
      ["overseas", "plane", "cross", { y: 0.24 }],
      ["shrooms", "mushroom", "row"],
      ["twin", "blaster", "pair", { size: 40 }],
      ["casper", "ghost", "big", { al: 0.5 }],
      ["pole", "stop", "pop"],
      ["club", "ball", "hang", { size: 34 }],
      ["chill", "snow", "rain", { size: 12 }],
      ["hot", "flame", "row"],
      ["deuce", "die", "toss", { m: 2 }],
      ["pot cookin", "pot", "pop", { size: 34 }],
      ["plug", "plug"],
      ["block", "ko"],
      ["lemon", "lemon", "rain", { size: 14 }],
      ["flop", "flop"],
      ["one two four five six seven", "count"],
      ["chain", "chain", "sit"],
      ["heaven", "wings", "big", { al: 0.6 }],
      ["perry buildin", "house", "pop"],
      ["ninja", "ninja"],
      ["crash", "boom"],
      ["red", "red"],
      ["sign", "stop", "stamp", { size: 36 }],
      ["reflection", "mirrored"],
      ["money", "bill", "rain", { size: 14 }],
      ["projection", "camera", "pop"],
      ["eat", "fries", "pop"],
      ["mission", "map", "pop"],
      ["ghost", "ghost", "orbit"],
      ["friday most", "calendar", "stamp"],
      ["narcissist", "mirrored"],
      ["link", "chain", "pop"],
      ["top", "crown", "sit"],
    ],
    fx: {
      drip(el, b) {
        // ink runs off the word
        add(2.4, (g, k, q, it) => {
          let c = rect(el);
          for (let i = 0; i < 12; i++) {
            let x = c.x + (r(it.s + i) - 0.5) * c.w * 0.94,
              l = u * (6 + r(it.s + i + 4) * 24) * eIO(seg(q, r(i) * 0.4, 1.5)),
              w = u * (0.6 + r(it.s + i + 8));
            ((g.globalAlpha = 1 - seg(q, 2, 2.4)),
              box(g, x - w / 2, c.y + c.h * 0.2, w, l, w / 2, RED),
              dot(g, x, c.y + c.h * 0.2 + l, w * 0.85, RED));
          }
        });
      },
      toolkit(el, b) {
        hit(0.1);
        add(2, (g, k, q) => {
          let y = H * 0.84 + (1 - eBack(seg(q, 0, 0.25)) + eIn(seg(q, 1.7, 2))) * u * 50;
          ["knife", "blaster", "star4", "key", "katana"].forEach((n_, i) =>
            prop(
              g,
              n_,
              W / 2 + (i - 2) * u * 14,
              y - u * 14 - eBack(seg(q, 0.2 + i * 0.07, 0.5 + i * 0.07)) * u * 11,
              u * 21,
              (i - 2) * 0.24,
            ),
          );
          (box(g, W / 2 - u * 36, y - u * 12, u * 72, u * 26, u * 2, INK),
            box(g, W / 2 - u * 35, y - u * 11, u * 70, u * 24, u * 1.6, RED),
            box(g, W / 2 - u * 35, y - u * 2, u * 70, u * 1.4, 0, INK),
            [-1, 1].forEach((s) => box(g, W / 2 + s * u * 20 - u * 3, y - u * 4, u * 6, u * 6, u * 0.6, BONE)));
        });
      },
      count(el, b, w) {
        // brushed numerals, fast enough to be a flurry
        let m = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7 }[w];
        (hit(0.07),
          add(
            0.8,
            (g, k, q, it) =>
              txt(g, m, W * (0.12 + ((m * 0.37) % 0.76)), H * (m % 2 ? 0.26 : 0.76), u * 54 * (1.5 - 0.5 * eOut(seg(q, 0, 0.12))), {
                fill: m % 2 ? RED : BONE,
                line: INK,
                lw: 0.08,
                rot: (r(m) - 0.5) * 0.5,
                al: 1 - seg(k, 0.6, 1),
              }),
            0,
          ));
      },
      gang() {
        hit(0.08);
        add(2.2, (g, k, q) => {
          for (let i = 0; i < 6; i++) {
            let p = eBack(seg(q, i * 0.05, 0.3 + i * 0.05)) * (1 - eIn(seg(q, 1.8, 2.2))),
              s = i % 2 ? 1 : -1;
            hoodie(g, W / 2 + s * W * (0.62 - p * (0.17 + (i >> 1) * 0.08)), H * (0.95 - (i >> 1) * 0.04), u * (0.6 - (i >> 1) * 0.09), {
              arms: "crossed",
              bob: i * 0.3,
              look: -s * 1.4,
            });
          }
        });
      },
      plug(el, b) {
        (cls(el, "wjump", 700), hit(0.08));
        add(1.6, (g, k, q) => {
          let e = eIO(seg(q, 0, 0.35)),
            y = free(u * 30).y,
            gap = (1 - e) * W * 0.5;
          (at(
            g,
            W / 2 - gap - u * 11,
            y,
            0,
            u * 0.24,
            () => (
              trace(
                g,
                [
                  [-300, 10],
                  [-120, -10],
                  [-34, 0],
                ],
                BONE,
                9,
              ),
              box(g, -36, -22, 50, 44, 8, INK),
              box(g, -33, -19, 44, 38, 6, BONE),
              [-9, 9].forEach((o) => box(g, 14, o - 3, 24, 6, 1, "#9aa"))
            ),
            0,
          ),
            at(
              g,
              W / 2 + gap + u * 9,
              y,
              0,
              u * 0.24,
              () => (
                trace(
                  g,
                  [
                    [300, -10],
                    [120, 10],
                    [34, 0],
                  ],
                  RED,
                  9,
                ),
                box(g, -14, -24, 50, 48, 8, INK),
                box(g, -11, -21, 44, 42, 6, RED)
              ),
            ));
          q > 0.35 && ((g.globalAlpha = 1 - seg(q, 0.35, 0.9)), burst(g, W / 2, y, u * 8, u * 24, 11, "#fff", RED, u), (g.globalAlpha = 1));
        });
      },
      flop(el) {
        (hit(0.06),
          el.animate(
            [
              { transform: "none" },
              { transform: "rotate(84deg) translateY(-.2em)", offset: 0.3, easing: "ease-in" },
              { transform: "rotate(78deg)", offset: 0.4 },
              { transform: "rotate(84deg)", offset: 0.8 },
              { transform: "none" },
            ],
            { duration: 1500 },
          ));
      },
      ninja(el, b) {
        Fx.slash(el, b);
        add(2, (g, k, q, it) => {
          // smoke, then a hooded shape that wasn't there
          let p = seg(q, 0.12, 0.3) * (1 - seg(q, 1.5, 1.7));
          p > 0 && hoodie(g, W * 0.8, H * 0.7, u * 0.62 * (0.7 + 0.3 * p), { eye: "#fff", arms: "up", look: -1 });
          [0, 1.5].forEach((t0) => {
            let z = seg(q, t0, t0 + 0.6);
            if (z > 0 && z < 1)
              for (let i = 0; i < 14; i++)
                puff(
                  g,
                  W * 0.8 + Math.cos(i * 2.4) * u * 26 * eOut(z),
                  H * 0.7 + Math.sin(i * 2.4) * u * 26 * eOut(z),
                  u * (9 + r(i) * 6),
                  "242,240,234",
                  "242,240,234",
                  (1 - z) * 0.9,
                );
          });
          for (let i = 0; i < 5; i++) prop(g, "star4", W * (q * 1.7 - i * 0.12), H * (0.2 + i * 0.15), u * 12, q * 26);
        });
      },
      mirrored(el, b) {
        (hit(0.08),
          add(
            1.6,
            (g, k, q) => {
              for (let i = 5; i > 0; i--)
                [-1, 1].forEach((s) =>
                  txt(g, el.textContent, b.x + s * i * u * 11 * eOut(seg(q, 0, 0.35)), b.y, b.h * 0.8 * (1 - i * 0.08), {
                    fill: i % 2 ? RED : BONE,
                    line: INK,
                    lw: 0.06,
                    al: (1 - seg(k, 0.7, 1)) * (0.7 - i * 0.11),
                    sx: s,
                  }),
                );
            },
            0,
          ));
      },
    },
    scene: {
      skyline,
      pack(g) {
        // walking straight at you through red light and rain
        (sky(g, ["#2a0308", RED, "#7a0612"]), rays(g, W / 2, H * 0.44, 46, u * 14, INK, 0.5, 0, 5 + Math.floor(t * 4) * 3));
        towers(g, H * 0.8, 90, "#3a0610", 22, 40, 13, 0, "");
        (box(g, -W * 0.2, H * 0.78, W * 1.4, H * 0.5, 0, INK), glow(g, W / 2, H * 0.84, W * 0.4, RED, 0.5));
        let L = [
            [-0.36, 0.9],
            [0.36, 0.9],
            [-0.21, 1.15],
            [0.21, 1.15],
            [0, 1.5],
          ],
          z = 1 + 0.12 * seg(k0, 0, 1);
        L.forEach(([x, s], i) => {
          let step = Math.abs(Math.sin((bt * 0.5 + i * 0.5) * Math.PI)) * u * 1.6;
          (at(
            g,
            W * (0.5 + x * z),
            H * 0.97,
            0,
            [u * 0.42 * s * z, -u * 0.12 * s * z],
            () => (
              (g.globalAlpha = 0.3),
              shape(g, "M-46 74C-48 30 -46 -2 -34 -14C-30 -60 30 -60 34 -14C46 -2 48 30 46 74Z", RED),
              (g.globalAlpha = 1)
            ),
          ),
            hoodie(g, W * (0.5 + x * z), H * (0.68 + s * 0.03) - step, u * 0.42 * s * z, {
              rim: i === 4 ? BONE : RED,
              bob: i * 0.5,
              eye: i === 4 ? "#fff" : RED,
              arms: i === 4 ? "pockets" : ["pockets", "crossed"][i % 2],
            }));
        });
        (rain(g, 130, 0.1, 2), grit(g));
      },
      v12(g) {
        fillAll(g, INK);
        // an avenue at 200. Lamps go past on the beat
        let hy = H * 0.46;
        (glow(g, W / 2, hy, u * 60, RED, 0.55), towers(g, hy + u, 130, "#17181d", 6, 26, 8, 0, "#6a6d78"));
        poly(
          g,
          [
            [W / 2 - u * 3, hy],
            [W / 2 + u * 3, hy],
            [W * 1.5, H * 1.2],
            [-W * 0.5, H * 1.2],
          ],
          G1,
        );
        for (let i = 0; i < 12; i++) {
          let p = Math.pow((i / 12 + bt / 4) % 1, 3),
            y = mix(hy, H * 1.2, p);
          (box(g, W / 2 - u * 1.6 * p * 2, y, u * 3.2 * p * 2 + 1, u * 12 * p + 1, 0, BONE),
            [-1, 1].forEach((s) => {
              let x = W / 2 + s * (u * 4 + p * W * 0.95),
                h = u * 90 * p;
              (trace(
                g,
                [
                  [x, y],
                  [x, y - h],
                  [x - s * h * 0.24, y - h * 1.06],
                ],
                "#50535e",
                u * 2.2 * p + 0.5,
              ),
                glow(g, x - s * h * 0.24, y - h * 1.04, u * 26 * p + 2, i % 2 ? "#ffffff" : RED, 0.9));
            }));
        }
        // red streaks
        for (let i = 0; i < 26; i++) {
          let a = r(i) * TAU,
            p = (sm * (0.8 + r(i + 4)) + r(i + 8)) % 1,
            d0 = Math.pow(p, 2) * W * 0.7,
            d1 = d0 * 1.35;
          Math.sin(a) > -0.5 &&
            trace(
              g,
              [
                [W / 2 + Math.cos(a) * d0, hy + Math.sin(a) * d0 * 0.6],
                [W / 2 + Math.cos(a) * d1, hy + Math.sin(a) * d1 * 0.6],
              ],
              rgba(i % 3 ? RED : BONE, p * 0.8),
              u * 0.7 * p,
            );
        }
        // the car from behind
        at(
          g,
          W / 2 + Math.sin(sm * 0.9) * u * 9,
          H * 0.84 + (r(Math.floor(sm * 22)) - 0.5) * u * 0.5,
          Math.cos(sm * 0.9) * 0.025,
          u * 0.62,
          () => {
            (glow(g, 0, 26, 74, RED, 0.5),
              shape(
                g,
                "M-58 26L-62 -4C-60 -14 -50 -18 -42 -20L-28 -40C-24 -44 24 -44 28 -40L42 -20C50 -18 60 -14 62 -4L58 26Z",
                "#0c0c10",
                BONE,
                1.4,
              ),
              shape(g, "M-34 -21L-24 -37H24L34 -21Z", "#2d2f38"),
              box(g, -66, -30, 132, 5, 2, "#0c0c10"),
              trace(
                g,
                [
                  [-66, -30],
                  [66, -30],
                ],
                BONE,
                1,
              ),
              trace(
                g,
                [
                  [-44, -25],
                  [-40, -12],
                ],
                "#0c0c10",
                4,
              ),
              trace(
                g,
                [
                  [44, -25],
                  [40, -12],
                ],
                "#0c0c10",
                4,
              ));
            [-1, 1].forEach(
              (s) => (
                box(g, s * 38 - 17, -8, 34, 8, 4, "#ff2a3e"),
                soft(g, s * 38, -4, 32 + beat * 14, "255,30,50", 0.9),
                box(g, s * 47 - 10, 20, 20, 18, 4, "#000")
              ),
            );
            (box(g, -14, 2, 28, 11, 2, BONE), txt(g, "V12", 0, 7.8, 10, { fill: INK, line: null }));
            [-20, -10, 10, 20].forEach(
              (x) => (
                dot(g, x, 23, 4, "#55575f"),
                beat > 0.5 &&
                  (soft(g, x, 23, 16, "255,140,60", beat),
                  poly(
                    g,
                    [
                      [x - 3, 23],
                      [x + 3, 23],
                      [x, 23 + 20 * beat],
                    ],
                    "#ffd9a0",
                  ))
              ),
            );
          },
        );
        // breaking news on the towers
        [
          [0.17, 0.2, -0.05],
          [0.84, 0.19, 0.05],
        ].forEach(([x, y, a], i) =>
          at(
            g,
            W * x,
            H * y,
            a,
            u * 0.3,
            () => (
              box(g, -62, -34, 124, 72, 3, "#000"),
              box(g, -58, -30, 116, 64, 1, G2),
              box(g, -58, 12, 116, 22, 0, RED),
              txt(g, "BREAKING", 0, 23, 17, { line: null }),
              hoodie(g, 0, -2, 0.42, { eye: "#fff" }),
              box(g, -58, 12, 116, 22, 0, RED),
              txt(g, ["BREAKING", "V12 LOOSE"][(i + Math.floor(sm)) % 2], 0, 24, 17, { line: null, max: 108 })
            ),
          ),
        );
        (rain(g, 80, 0.05, 2.4), grit(g));
      },
      kitchen(g) {
        // one lamp, one pot, too much steam
        (fillAll(g, "#0e0e12"),
          big(g, "ktiles", (o) => {
            for (let j = 0; j < 14; j++)
              for (let i = -2; i < 24; i++)
                box(o, i * u * 9 - W * 0.05, j * u * 9 - H * 0.12, u * 8.5, u * 8.5, 0, blend("#24252c", "#17181d", r(i * 5 + j * 11)));
            for (let i = 0; i < 6; i++) dot(o, W * r(i + 3), H * r(i + 6) * 0.6, u * (0.5 + r(i) * 1.6), RED);
          }));
        let sw = Math.sin(sm * 0.8) * 0.1,
          lx = W / 2 + Math.sin(sw) * u * 24;
        (trace(
          g,
          [
            [W / 2, -H * 0.2],
            [lx, H * 0.12],
          ],
          "#000",
          u * 0.6,
        ),
          (g.globalAlpha = 0.17 + beat * 0.05),
          poly(
            g,
            [
              [lx - u * 5, H * 0.14],
              [lx + u * 5, H * 0.14],
              [lx + W * 0.4, H * 1.1],
              [lx - W * 0.4, H * 1.1],
            ],
            "#fff",
          ),
          (g.globalAlpha = 1),
          at(
            g,
            lx,
            H * 0.13,
            -sw,
            u * 0.2,
            () => (shape(g, "M-40 14C-36 -16 -14 -24 0 -26C14 -24 36 -16 40 14Z", INK, BONE, 2), soft(g, 0, 16, 40, "255,250,230", 1)),
          ));
        // street outside, a sign over the counter
        (box(g, W * 0.045, H * 0.28, W * 0.18, H * 0.3, 0, INK),
          box(g, W * 0.055, H * 0.3, W * 0.16, H * 0.26, 0, "#2a0a10"),
          (g.save(),
          g.beginPath(),
          g.rect(W * 0.055, H * 0.3, W * 0.16, H * 0.26),
          g.clip(),
          dot(g, W * 0.16, H * 0.38, u * 7, RED),
          towers(g, H * 0.6, 200, INK, 4, 14, 5, 0.4, "#7a7d88"),
          rain(g, 60, 0.1, 1.6),
          g.restore()),
          box(g, W * 0.133, H * 0.28, u * 0.8, H * 0.3, 0, INK));
        let on = Math.sin(sm * 23) > -0.9;
        (box(g, W * 0.76, H * 0.26, W * 0.2, u * 17, u, INK),
          txt(g, "HOT", W * 0.86, H * 0.26 + u * 9, u * 13, { fill: on ? RED : "#4a0a14", line: null }),
          on && glow(g, W * 0.86, H * 0.35, u * 26, RED, 0.45));
        (box(g, -W * 0.2, H * 0.8, W * 1.4, H * 0.4, 0, INK), box(g, -W * 0.2, H * 0.8, W * 1.4, u * 1.4, 0, BONE));
        // stove, pot, steam that wants to be a skull
        for (let i = 0; i < 22; i++) {
          let k = (sm * 0.22 + i / 22) % 1;
          puff(
            g,
            W / 2 + Math.sin(i * 2.4 + sm + k * 4) * u * (6 + k * 26),
            H * 0.6 - k * H * 0.7,
            u * (6 + k * 17),
            "200,198,196",
            "242,240,234",
            Math.sin(k * Math.PI) * 0.3,
          );
        }
        (box(g, W / 2 - u * 34, H * 0.77, u * 68, u * 6, u, G2), box(g, W / 2 - u * 34, H * 0.77, u * 68, u * 1.2, u * 0.4, BONE));
        for (let i = 0; i < 9; i++)
          at(g, W / 2 + (i - 4) * u * 5, H * 0.77, 0, u * 0.12 * (0.8 + beat * 0.6 + n1(sm * 9 + i) * 0.4), () =>
            shape(g, "M-14 2C-22 -20 -6 -26 -4 -52C10 -40 24 -20 14 2Z", RED, INK, 2),
          );
        at(g, W / 2, H * 0.62, Math.sin(sm * 31) * 0.008 * (1 + beat), u * 0.36, () => {
          (box(g, -78, -26, 24, 14, 6, INK),
            box(g, 54, -26, 24, 14, 6, INK),
            shape(g, "M-62 -40H62V22C62 38 50 44 36 44H-36C-50 44 -62 38 -62 22Z", G2, INK, 6),
            shape(g, "M-54 -36H-34V38C-46 36 -54 32 -54 22Z", "#8a8d98"),
            (g.beginPath(),
            g.ellipse(0, -40, 62, 13, 0, 0, TAU),
            (g.fillStyle = INK),
            g.fill(),
            g.beginPath(),
            g.ellipse(0, -40, 55, 9.5, 0, 0, TAU),
            (g.fillStyle = RED),
            g.fill()));
          for (let i = 0; i < 6; i++) {
            let k = (sm * 1.4 + r(i)) % 1;
            hoop(g, (r(i + Math.floor(sm * 1.4 + r(i))) - 0.5) * 84, -41, k * 9, `rgba(255,220,220,${1 - k})`, 2);
          }
        });
        (prop(g, "cups", W * 0.16, H * 0.72, u * 18),
          prop(g, "knife", W * 0.86, H * 0.76, u * 24, 1.4),
          hoodie(g, W * 0.72, H * 0.66, u * 0.44, { arms: "crossed", look: -1.4 }));
        grit(g);
      },
      mirror(g) {
        // the same hood for ever, white room, red floor
        fillAll(g, BONE);
        let z = (bt / 8) % 1;
        for (let i = 0; i < 10; i++) {
          let k = Math.pow(0.68, i + 1 - z) * 1.7,
            w = W * 0.62 * k,
            h = H * 0.62 * k,
            a = Math.sin(sm * 0.4 + i * 0.5) * 0.05;
          g.save();
          (g.translate(W / 2 + Math.sin(sm * 0.5) * u * 5 * (1 - k), H * 0.47), g.rotate(a));
          (box(g, -w, -h, w * 2, h * 2, 0, (i + Math.floor(bt / 8)) % 2 ? INK : BONE),
            box(g, -w * 0.965, -h * 0.955, w * 1.93, h * 1.91, 0, (i + Math.floor(bt / 8)) % 2 ? BONE : INK));
          let inv = (i + Math.floor(bt / 8)) % 2;
          [-1, 1].forEach((s) =>
            hoodie(g, s * w * 0.72, h * 0.44, (h / 170) * 1.1, {
              look: -s * 1.6,
              eye: inv ? RED : "#fff",
              rim: inv ? RED : BONE,
              arms: "crossed",
              bob: i * 0.25,
            }),
          );
          g.restore();
        }
        // shards on the drop
        if (kick > 0.01 || k0 < 0.06) {
          let e = seg(k0, 0, 0.06);
          for (let i = 0; i < 16; i++) {
            let a = (i / 16) * TAU + r(i),
              d0 = u * (12 + e * 90);
            at(
              g,
              W / 2 + Math.cos(a) * d0,
              H / 2 + Math.sin(a) * d0,
              a + e * 4,
              u * (0.12 + r(i) * 0.12) * (1 - e),
              () => (
                poly(
                  g,
                  [
                    [-40, -14],
                    [30, -30],
                    [44, 20],
                    [-10, 34],
                  ],
                  INK,
                ),
                poly(
                  g,
                  [
                    [-34, -11],
                    [26, -25],
                    [38, 17],
                    [-9, 28],
                  ],
                  i % 3 ? "#fff" : RED,
                )
              ),
            );
          }
        }
        // the count on the wall
        txt(g, "5", W * 0.9, H * 0.82, u * 40, { fill: RED, line: INK, lw: 0.07, rot: 0.1 });
        txt(g, "TOP", W * 0.885, H * 0.6, u * 11, { fill: INK, line: BONE, lw: 0.1, rot: 0.1 });
        grit(g);
      },
    },
    stat: () => [12, "cylinders"],
    logo(g, q, d, out) {
      ((g.globalAlpha = 1 - out), fillAll(g, RED), (g.globalAlpha = 1 - out));
      // a hood the size of the screen, eyes open on the beat, brushed title across it
      hoodie(g, W / 2, H * 0.72, u * 1.5 * (1.12 - 0.12 * eOut(seg(q, 0, 0.5))), {
        rim: BONE,
        eye: q > 0.25 ? "#fff" : RED,
      });
      for (let i = 0; i < 3; i++)
        swipe(
          g,
          -W * 0.05,
          H * (0.62 + i * 0.1),
          W * 1.05,
          H * (0.5 + i * 0.1),
          u * 13,
          i === 1 ? BONE : INK,
          0,
          seg(q, 0.12 + i * 0.05, 0.3 + i * 0.05),
        );
      q > 0.2 &&
        txt(g, "HOODED", W / 2, H * 0.66, Math.min(u * 40, W * 0.21) * (1.3 - 0.3 * eOut(seg(q, 0.2, 0.34))), {
          fill: RED,
          line: INK,
          lw: 0.09,
          rot: -0.066,
        });
      rain(g, 120, 0.12, 2);
    },
  };
};
