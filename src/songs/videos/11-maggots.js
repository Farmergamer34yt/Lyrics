// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// 11. MAGGOTS: a linocut horror chapbook. Black block, bone paper, one red ink. Graves, a TV, a feast, a crossroads, and the worms
Songs.maggots = () => {
  const K = "#0d0a09",
    B = "#efe4cc",
    R_ = "#c8141c",
    // gouge marks: short tapered cuts that follow a direction field
    gouge = (g, m, seed, col, fn, len = 6, wd = 0.5) => {
      g.fillStyle = col;
      for (let i = 0; i < m; i++) {
        let x = W * (r(seed + i) * 1.3 - 0.15),
          y = H * (r(seed + i + 4000) * 1.3 - 0.15),
          f = fn(x, y, i);
        if (!f) continue;
        let [a, k] = f,
          l = u * len * (0.5 + r(seed + i + 90)) * k,
          w = u * wd * (0.5 + r(seed + i + 70)) * k,
          c = Math.cos(a),
          s = Math.sin(a);
        (g.beginPath(),
          g.moveTo(x - c * l, y - s * l),
          g.quadraticCurveTo(x - s * w, y + c * w, x + c * l, y + s * l),
          g.quadraticCurveTo(x + s * w, y - c * w, x - c * l, y - s * l),
          g.fill());
      }
    },
    worm = (g, x, y, s, a, ph, col = B, m = 9) =>
      at(g, x, y, a, s, () => {
        // a fat little body made of rings that bunch up and stretch
        let P = [];
        for (let i = 0; i < m; i++)
          P.push([
            (i - m / 2) * 9 * (1 + 0.16 * Math.sin(ph * 5 - i * 0.7)),
            Math.sin(ph * 5 - i * 0.75) * 7 - Math.max(0, Math.sin(ph * 2.5 - i * 0.3)) * 5,
            8.4 - Math.abs(i - m * 0.52) * 0.7,
          ]);
        (P.forEach(([p, q, w]) => dot(g, p, q, w + 2.6, K)),
          P.forEach(([p, q, w]) => dot(g, p, q, w, col)),
          P.forEach(
            ([p, q, w], i) => i && (g.beginPath(), g.arc(p - 4, q, w * 0.86, -1, 1), (g.strokeStyle = K), (g.lineWidth = 1.5), g.stroke()),
          ));
        let h = P[m - 1];
        (dot(g, h[0] + 3, h[1] - 2, 1.8, K),
          dot(g, h[0] + 5.4, h[1] + 2, 1.3, K),
          trace(
            g,
            [
              [h[0] - 7, h[1] - 4],
              [h[0] - 1, h[1] - 5],
            ],
            "#fff",
            1.2,
          ));
      }),
    crawl = (g, y, m, s, sp = 1) => {
      for (let i = 0; i < m; i++) {
        let d_ = i % 2 ? 1 : -1,
          k = (r(i + 3) + sm * 0.016 * sp * (1 + r(i))) % 1;
        worm(
          g,
          W * (d_ > 0 ? k * 1.2 - 0.1 : 1.1 - k * 1.2),
          y + (r(i + 9) - 0.5) * u * 9,
          s * (0.8 + r(i) * 0.5) * u,
          d_ > 0 ? 0 : Math.PI,
          sm * 0.9 + i,
          i % 7 === 3 ? R_ : B,
        );
      }
    },
    print = (g) => {
      // ink never takes evenly
      (tile("lino", 256, (c, s) => {
        c.fillStyle = B;
        for (let i = 0; i < 420; i++) ((c.globalAlpha = r(i) * 0.5), c.fillRect(r(i + 1) * s, r(i + 2) * s, 1 + r(i + 3) * 2.4, 1));
        c.globalAlpha = 1;
      })(g, 0.35),
        0);
    },
    halo =
      (cx, cy, k = 1) =>
      (x, y) => [Math.atan2(y - cy, x - cx), k],
    skullCut = (g, x, y, s, jaw) =>
      at(g, x, y, 0, s, () => {
        (shape(g, "M-40 -4C-46 -44 -24 -60 0 -60C24 -60 46 -44 40 -4C38 6 32 8 30 16L28 28H-28L-30 16C-32 8 -38 6 -40 -4Z", B, K, 4),
          shape(g, "M-30 -14C-30 -28 -10 -30 -7 -16C-5 -2 -28 2 -30 -14ZM30 -14C30 -28 10 -30 7 -16C5 -2 28 2 30 -14ZM0 -2L7 12H-7Z", K));
        at(g, 0, jaw * 12, 0, 1, () => shape(g, "M-26 30H26L22 50C12 58 -12 58 -22 50Z", B, K, 4));
        for (let i = -3; i < 4; i++)
          (box(g, i * 7 - 2.8, 20, 5.6, 10, 1, B),
            trace(
              g,
              [
                [i * 7 + 3.4, 19],
                [i * 7 + 3.4, 31],
              ],
              K,
              1.4,
            ),
            trace(
              g,
              [
                [i * 7 + 3.4, 31 + jaw * 12],
                [i * 7 + 3.4, 41 + jaw * 12],
              ],
              K,
              1.4,
            ));
        for (let i = 0; i < 9; i++)
          trace(
            g,
            [
              [-30 + i * 3, -46 + i * 0.6 - (i % 2) * 4],
              [-34 + i * 2.4, -30 + i],
            ],
            K,
            1,
          );
      }),
    glare = (g, x, y, s, look) =>
      at(
        g,
        x,
        y,
        0,
        s,
        () => (
          shape(g, "M-20 0Q0 -17 20 0Q0 13 -20 0Z", B, K, 3),
          dot(g, look * 5, 0, 7.4, R_),
          g.beginPath(),
          g.ellipse(look * 5, 0, 1.8, 6.8, 0, 0, TAU),
          (g.fillStyle = K),
          g.fill()
        ),
      );
  const grave = (g, s) => {
    big(g, "gravebg", (o) => {
      (fillAll(o, K), dot(o, W * 0.74, H * 0.27, u * 24, B));
      gouge(
        o,
        1500,
        1,
        B,
        (x, y) => {
          let d0 = Math.hypot(x - W * 0.74, y - H * 0.27);
          return y < H * 0.62 && d0 > u * 27 && r(x) < 1.5 - d0 / (u * 80)
            ? [Math.atan2(y - H * 0.27, x - W * 0.74) + Math.PI / 2, Math.max(0.3, 1.2 - d0 / (u * 90))]
            : 0;
        },
        4,
        0.42,
      );
      [
        [-0.3, -0.3, 0.2],
        [0.3, 0.2, 0.26],
        [-0.2, 0.45, 0.16],
      ].forEach(([a, b, c]) => gouge2(o, W * 0.74 + a * u * 24, H * 0.27 + b * u * 24, c * u * 24));
    });
    // bare tree with a red bird count
    at(g, W * 0.12, H * 0.64, Math.sin(sm * 0.7) * 0.012, u * 0.72, () => {
      shape(
        g,
        "M-10 6C-4 -30 -10 -50 -2 -74C-14 -86 -30 -84 -44 -96C-28 -92 -14 -92 -2 -84C-4 -100 -16 -110 -16 -126C-8 -112 2 -106 4 -92C12 -104 28 -104 36 -120C34 -104 20 -96 8 -80C22 -80 36 -74 50 -80C38 -66 20 -70 8 -66C6 -40 10 -20 18 6Z",
        B,
      );
      shape(g, "M-2 2C0 -30 -4 -50 1 -70", null, K, 2.4);
    });
    (box(g, -W * 0.2, H * 0.62, W * 1.4, H * 0.7, 0, K),
      big(g, "soil", (o) => {
        (box(o, -W * 0.2, H * 0.62, W * 1.4, H * 0.7, 0, "#1a1311"),
          gouge(
            o,
            900,
            8000,
            B,
            (x, y) => (y > H * 0.64 ? [Math.sin(x / (u * 14)) * 0.4 + (y - H * 0.64) / (u * 60), 0.8 - (y - H * 0.64) / (u * 80)] : 0),
            3.4,
            0.3,
          ),
          trace(
            o,
            Array.from({ length: 60 }, (_, i) => [W * (i / 50 - 0.1), H * 0.63 + Math.sin(i * 0.9) * u * 0.8]),
            B,
            u * 0.8,
          ));
      }));
    ["R.I.P.", "HERE LIES", "SATISFIED", "TALKER"].forEach((t_, i) => {
      let x = W * [0.3, 0.46, 0.62, 0.86][i],
        s_ = u * [0.34, 0.28, 0.32, 0.4][i],
        h = Math.max(0, Math.sin(bt * Math.PI * 0.5 + i * 1.6)) * (s.id === "soil" ? 1 : 0);
      // on the beat something pushes a hand up from under each stone
      at(g, x + u * 9, H * 0.68 + (1 - h) * u * 14, Math.sin(bt + i) * 0.14, u * 0.16, () =>
        shape(
          g,
          "M-10 60L-12 6L-26 -14L-20 -18L-10 -6L-14 -36L-7 -37L-2 -8L0 -42L7 -42L7 -8L15 -34L21 -31L14 -2L26 -14L30 -8L14 14L12 60Z",
          B,
          K,
          5,
        ),
      );
      at(
        g,
        x,
        H * 0.68,
        (i - 1.5) * 0.05,
        s_,
        () => (
          shape(g, "M-34 8V-46C-34 -74 34 -74 34 -46V8Z", B, K, 5),
          shape(g, "M-27 6V-44C-27 -64 27 -64 27 -44V6", null, K, 2),
          txt(g, t_, 0, -30, 14, { fill: K, line: null, max: 48 }),
          [-14, -6].forEach((q, j) => box(g, -16 + j * 4, q, 32 - j * 8, 2.4, 0, R_))
        ),
      );
    });
    // skull buried in the soil, chewing in time
    (skullCut(g, W * 0.5, H * 0.87, u * 0.24, beat),
      [0.18, 0.8].forEach((x, i) => prop(g, "broken", W * x, H * 0.9, u * 13, i ? 0.4 : -0.5)));
    (crawl(g, H * 0.95, 9, 0.24), crawl(g, H * 0.78, 6, 0.17, 1.6), print(g));
  };
  function gouge2(o, x, y, R) {
    for (let i = 0; i < 12; i++)
      (o.beginPath(), o.arc(x, y, R * (0.3 + (i / 12) * 0.7), i, i + 1.6), (o.strokeStyle = K), (o.lineWidth = u * 0.4), o.stroke());
  }
  return {
    font: '"Creepster", "Chalkduster", fantasy',
    dark: K,
    paper: B,
    fps: 10,
    veil: K,
    st: {
      line: K,
      w: 3.6,
      halo: null,
      map: (c) =>
        c[0] !== "#"
          ? c
          : ((a) => (a[0] > a[1] * 1.7 && a[0] > a[2] * 1.5 ? R_ : lum(c) > 0.34 ? B : K))(
              [1, 3, 5].map((i) => parseInt(c.length < 5 ? c[(i + 1) / 2] + c[(i + 1) / 2] : c.slice(i, i + 2), 16)),
            ),
    },
    card: "paper",
    wipe: "ink",
    per: 16,
    secs: [
      { id: "intro", scene: "grave", at: 0, a: R_, b: B, veil: 0 },
      {
        id: "soil",
        scene: "grave",
        at: 9.4,
        on: /punk mother|^\W*yeah,? yeah/i,
        a: R_,
        b: B,
        veil: 0.22,
        drop: 1,
        bounce: 0.03,
      },
      {
        id: "tv",
        at: 48.6,
        on: /drunk and high/i,
        a: R_,
        b: B,
        who: "ALL TALK",
        tag: "LIVE FROM THE NET",
        icon: "tv",
        wipe: "blinds",
        veil: 0.24,
      },
      {
        id: "feast",
        at: 63.6,
        on: /who want war/i,
        a: "#e01820",
        b: B,
        who: "THE FEAST",
        tag: "TABLE FOR EVERYBODY",
        icon: "skull",
        wipe: "ink",
        veil: 0.24,
        logo: !1,
      },
      {
        id: "roads",
        at: 79.4,
        on: /nine .?til/i,
        a: R_,
        b: B,
        who: "THE CROSSROADS",
        tag: "FIVE MINUTES LEFT",
        icon: "clock",
        wipe: "tear",
        veil: 0.24,
        bounce: 0.01,
      },
      {
        id: "hunt",
        at: 94,
        on: /strappin|captain/i,
        a: "#e01820",
        b: B,
        who: "THE HUNT",
        tag: "BATTER UP",
        icon: "bow",
        wipe: "slash",
        veil: 0.24,
        drop: 1,
        bounce: 0.04,
      },
      { id: "swarm", at: 117.2, on: /scared of freaks/i, a: R_, b: B, logo: !0, veil: 0.24, drop: 1, bounce: 0.03 },
    ],
    words: [
      ["maggots", "logo"],
      ["bite breath", "chomp"],
      ["deagle weapon lethal", "bang"],
      ["gunsmoke", "smoke", "row"],
      ["block", "house", "row", { size: 22 }],
      ["daddy nest", "bird"],
      ["dead die", "graves"],
      ["break jaw", "jaw"],
      ["deaf", "megaphone", "pair"],
      ["knife chest", "slash"],
      ["drugs ketamine", "mushroom", "row"],
      ["threat", "skull", "stamp"],
      ["bread", "burger", "row", { size: 20 }],
      ["limb", "bone"],
      ["family", "candles"],
      ["diss dis", "arrow", "stamp"],
      ["alive", "hands"],
      ["net", "tv", "stamp", { size: 40 }],
      ["streets road", "arrow", "pair"],
      ["million top", "crown", "sit"],
      ["soul", "ghost", "pop", { size: 38 }],
      ["reptilian", "snake", "pair", { size: 44 }],
      ["war", "bomb", "row"],
      ["peace", "rose", "row"],
      ["feast", "chomp"],
      ["fly", "bat", "burst"],
      ["diamonds blind", "gem", "burst"],
      ["mama", "rose", "pop"],
      ["rot", "worms"],
      ["six nine five", "tallies"],
      ["trippin mind", "brain", "pop"],
      ["bow", "volley"],
      ["captain", "ship", "cross", { size: 38 }],
      ["bat", "homer"],
      ["mlb", "baseball", "toss", { m: 4 }],
      ["bag zipped", "zip"],
      ["hiccup", "hic"],
      ["weight", "barbell", "stamp", { size: 40 }],
      ["dealer car", "car", "cross"],
      ["cigarillos", "cigar", "row"],
      ["chinchilla", "bunny", "row"],
      ["freaks scared", "eyesd"],
      ["broke", "crackd"],
      ["real", "star", "pop"],
      ["bit", ""],
    ].filter((w) => w[1]),
    fx: {
      bird() {
        add(2, (g, k, q) => {
          for (let i = 0; i < 7; i++) {
            let f = Math.sin(q * 16 + i) * 14;
            at(g, W * (0.06 + i * 0.05 + q * 0.42), H * (0.5 - q * 0.22 - r(i) * 0.2), -0.2, u * 0.17, () =>
              shape(g, `M-30 ${-f}Q-14 -8 0 0Q14 -8 30 ${-f}Q16 2 6 6L0 14L-6 6Q-16 2 -30 ${-f}Z`, K, B, 3),
            );
          }
        });
      },
      chomp(el, b) {
        // jaws come from above and below and close on the line
        hit(0.14);
        add(1.5, (g, k, q) => {
          let e = q < 0.22 ? eIn(q / 0.22) : 1 - eOut(seg(q, 0.7, 1.4)),
            c = rect(el),
            gap = mix(H * 0.72, c.h * 0.42, e);
          [-1, 1].forEach((s) => {
            let p = [[-W * 0.1, c.y + s * (gap + H)]];
            for (let i = 0; i <= 22; i++) p.push([W * (i / 20 - 0.05), c.y + s * (gap + (i % 2 ? 0 : u * 13))]);
            (p.push([W * 1.1, c.y + s * (gap + H)]),
              poly(
                g,
                p.map(([x, y]) => [x, y + s * u * 1.6]),
                R_,
              ),
              poly(g, p, B, K, u * 1.1));
          });
        });
      },
      graves(el, b) {
        if (!ready("grv", 1.4)) return;
        hit(0.1);
        add(1.8, (g, k, q) => {
          for (let i = 0; i < 6; i++) {
            let p = eBack(seg(q, i * 0.06, 0.25 + i * 0.06)) * (1 - eIn(seg(q, 1.5, 1.8)));
            prop(g, i % 2 ? "cross" : "tomb", W * (0.08 + i * 0.168), H * (1.2 - p * 0.32), u * (24 + (i % 2) * 5), (i - 2.5) * 0.06);
          }
        });
      },
      jaw(el) {
        (hit(0.12),
          add(1.5, (g, k, q) =>
            skullCut(
              g,
              W * 0.82,
              H * 0.68,
              u * 0.62 * eBack(seg(q, 0, 0.18)) * (1 - eIn(seg(q, 1.25, 1.5))),
              Math.abs(Math.sin(q * 15)) * 1.6,
            ),
          ));
      },
      bone(el) {
        add(1.5, (g, k, q, it) =>
          [0, 1, 2, 3].forEach((i) =>
            at(
              g,
              W * (0.15 + i * 0.23),
              H * (1.1 - Math.sin(Math.min(1, q / 1.4) * Math.PI) * (0.5 + r(it.s + i) * 0.3)),
              q * (6 + i),
              u * 0.26,
              () => shape(g, "M-34 -8C-46 -18 -56 -2 -46 2C-56 8 -44 22 -34 10L34 8C44 20 56 8 46 2C56 -4 44 -20 34 -8Z", B, K, 5),
            ),
          ),
        );
      },
      candles() {
        add(2.4, (g, k, q) => {
          for (let i = 0; i < 7; i++) {
            let out = q > 1 + i * 0.14,
              x = W * (0.14 + i * 0.12),
              y = H * 0.97 + (1 - eOut(seg(q, 0, 0.3)) + eIn(seg(q, 2.1, 2.4))) * u * 40;
            (box(g, x - u * 2.4, y - u * (18 + (i % 3) * 6), u * 4.8, u * 34, 0, B),
              trace(
                g,
                [
                  [x, y - u * (18 + (i % 3) * 6)],
                  [x, y - u * (21 + (i % 3) * 6)],
                ],
                K,
                u * 0.6,
              ));
            out
              ? puff(g, x + Math.sin(q * 6 + i) * u * 2, y - u * (26 + (q - 1) * 14), u * 4, "239,228,204", "239,228,204", 0.4)
              : (soft(g, x, y - u * (25 + (i % 3) * 6), u * 12, "200,20,28", 0.7),
                at(g, x, y - u * (22 + (i % 3) * 6), Math.sin(q * 9 + i) * 0.1, u * 0.14, () =>
                  shape(g, "M-14 2C-22 -20 -6 -26 -4 -52C10 -40 24 -20 14 2Z", R_, B, 4),
                ));
          }
        });
      },
      hands() {
        add(1.8, (g, k, q, it) => {
          for (let i = 0; i < 9; i++) {
            let p = eBack(seg(q, r(it.s + i) * 0.3, 0.3 + r(it.s + i) * 0.3)) * (1 - eIn(seg(q, 1.4, 1.8)));
            at(g, W * (0.05 + i * 0.113), H * (1.2 - p * (0.3 + r(i) * 0.12)), Math.sin(q * 8 + i) * 0.16, u * 0.3, () =>
              shape(
                g,
                "M-10 90L-12 6L-26 -14L-20 -18L-10 -6L-14 -36L-7 -37L-2 -8L0 -42L7 -42L7 -8L15 -34L21 -31L14 -2L26 -14L30 -8L14 14L12 90Z",
                i % 3 === 1 ? R_ : B,
                K,
                5,
              ),
            );
          }
        });
      },
      worms() {
        add(3, (g, k, q, it) => {
          for (let i = 0; i < 14; i++)
            worm(
              g,
              W * (0.04 + i * 0.07),
              H * (-0.1 + eIn(seg(q, r(it.s + i) * 0.6, 1.4 + r(it.s + i))) * 1.3),
              u * 0.2,
              Math.PI / 2 + Math.sin(q * 3 + i) * 0.4,
              q * 2 + i,
              i % 5 === 2 ? R_ : B,
            );
        });
      },
      tallies(el, b, w) {
        let m = { six: 6, nine: 9, five: 5 }[w];
        (hit(0.06),
          add(1.8, (g, k, q) => {
            for (let i = 0; i < m; i++) {
              let j = i % 5,
                f = Math.floor(i / 5),
                p = eOut(seg(q, i * 0.05, i * 0.05 + 0.08)),
                x = W * 0.5 + (f - (m > 5 ? 0.5 : 0)) * u * 36 + (j - 2) * u * 6,
                y = free(u * 24).y,
                al = 1 - seg(k, 0.8, 1);
              p > 0 &&
                (j < 4
                  ? (trace(
                      g,
                      [
                        [x, y - u * 11],
                        [x + u, y - u * 11 + u * 22 * p],
                      ],
                      K,
                      u * 3,
                    ),
                    trace(
                      g,
                      [
                        [x, y - u * 11],
                        [x + u, y - u * 11 + u * 22 * p],
                      ],
                      rgba(R_, al),
                      u * 1.8,
                    ))
                  : (trace(
                      g,
                      [
                        [x - u * 28, y + u * 8],
                        [x - u * 28 + u * 28 * p, y + u * 8 - u * 16 * p],
                      ],
                      K,
                      u * 3,
                    ),
                    trace(
                      g,
                      [
                        [x - u * 28, y + u * 8],
                        [x - u * 28 + u * 28 * p, y + u * 8 - u * 16 * p],
                      ],
                      rgba(R_, al),
                      u * 1.8,
                    )));
            }
          }));
      },
      volley() {
        for (let i = 0; i < 6; i++)
          after(
            i * 60,
            () => (
              i % 2 || hit(0.05),
              add(1.5, (g, k, q) => {
                let e = eOut(seg(q, 0, 0.12)),
                  x = W * (0.12 + i * 0.155),
                  y = H * (0.2 + ((i * 0.37) % 0.6));
                at(
                  g,
                  x - (1 - e) * W,
                  y - (1 - e) * H * 0.2,
                  0.2 + Math.sin(q * 40) * 0.1 * Math.exp(-q * 6),
                  u * 0.3,
                  () => (
                    (g.globalAlpha = 1 - seg(k, 0.85, 1)),
                    trace(
                      g,
                      [
                        [-90, 0],
                        [0, 0],
                      ],
                      K,
                      9,
                    ),
                    trace(
                      g,
                      [
                        [-90, 0],
                        [0, 0],
                      ],
                      B,
                      4.4,
                    ),
                    poly(
                      g,
                      [
                        [6, 0],
                        [-16, -10],
                        [-10, 0],
                        [-16, 10],
                      ],
                      R_,
                      K,
                      4,
                    ),
                    poly(
                      g,
                      [
                        [-78, 0],
                        [-100, -14],
                        [-118, -14],
                        [-98, 0],
                        [-118, 14],
                        [-100, 14],
                      ],
                      R_,
                      K,
                      3,
                    )
                  ),
                );
              })
            ),
          );
      },
      homer(el, b) {
        // swing: the word leaves the park
        (hit(0.14),
          el.animate(
            [
              { transform: "none" },
              { transform: "none", offset: 0.12 },
              { transform: "translate(60vw,-60vh) rotate(900deg) scale(.2)", offset: 0.5, easing: "ease-out" },
              { transform: "translateY(-6em)", offset: 0.51 },
              { transform: "none" },
            ],
            { duration: 2000 },
          ));
        add(1, (g, k, q) => {
          let c = rect(el),
            a = mix(-2.2, 1.6, eOut(seg(q, 0, 0.26)));
          at(
            g,
            c.x - u * 34,
            c.y + u * 24,
            a,
            u * 0.62,
            () => ((g.globalAlpha = 1 - seg(k, 0.7, 1)), shape(g, "M-4 0L-7 -62C-8 -76 8 -76 7 -62L4 0C6 4 -6 4 -4 0Z", B, K, 4)),
          );
          q > 0.1 && q < 0.5 && burst(g, c.x, c.y, u * 8, u * 20 * (1 + q), 10, B, R_, u);
        });
      },
      zip(el) {
        add(1.8, (g, k, q) => {
          // a zip runs across and the bag shuts over the line
          let c = rect(el),
            p = eIO(seg(q, 0, 0.8)),
            o = 1 - seg(q, 1.5, 1.8),
            x = -W * 0.05 + p * W * 1.1,
            h = c.h * 0.8 * o;
          poly(
            g,
            [
              [-W * 0.1, c.y - h],
              [x, c.y - h],
              [x - u * 16, c.y],
              [x, c.y + h],
              [-W * 0.1, c.y + h],
            ],
            K,
            B,
            u * 0.8,
          );
          for (let i = 0; i * u * 3 < x - u * 16; i++) box(g, i * u * 3, c.y - u * (i % 2 ? 1.7 : 0.4), u * 1.5, u * 2.1 * o, 0, B);
          at(
            g,
            x - u * 15,
            c.y,
            0.3 + Math.sin(q * 30) * 0.2,
            u * 0.2 * o,
            () => (box(g, -14, -14, 28, 28, 6, R_), box(g, 10, -5, 40, 10, 5, B)),
          );
        });
      },
      hic(el) {
        [0, 220, 430].forEach((d_, i) =>
          after(
            d_,
            () => (
              hit(0.07),
              add(0.8, (g, k, q) =>
                txt(g, "HIC!", W * (0.24 + i * 0.27), H * 0.22 - eBack(seg(q, 0, 0.16)) * u * 5, u * 15, {
                  fill: i === 1 ? R_ : B,
                  line: K,
                  lw: 0.14,
                  rot: (i - 1) * 0.18,
                  al: 1 - seg(k, 0.7, 1),
                }),
              )
            ),
          ),
        );
      },
      eyesd() {
        if (!ready("eyd", 1.2)) return;
        add(2, (g, k, q, it) => {
          for (let i = 0; i < 16; i++) {
            let p = eOut(seg(q, r(it.s + i) * 0.5, 0.15 + r(it.s + i) * 0.5)) * (1 - seg(q, 1.75, 2));
            glare(
              g,
              W * ((i % 8) / 7.4 + 0.02),
              H * (i < 8 ? 0.12 + r(i) * 0.12 : 0.8 + r(i) * 0.12),
              [u * (0.16 + r(i + 4) * 0.12), u * (0.16 + r(i + 4) * 0.12) * p],
              Math.sin(q * 4 + i),
            );
          }
        });
      },
      crackd(el, b) {
        Fx.slash(el, b);
      },
    },
    scene: {
      grave,
      tv(g) {
        fillAll(g, K);
        // a wall of sets, all talking at once
        let L = [
          [0.17, 0.3, 0.36],
          [0.83, 0.28, 0.36],
          [0.15, 0.78, 0.34],
          [0.85, 0.78, 0.34],
          [0.5, 0.17, 0.26],
          [0.5, 0.52, 0.72],
        ];
        big(g, "tvcut", (o) => gouge(o, 1300, 200, "#5a4f44", halo(W / 2, H / 2), 5, 0.3));
        L.forEach(([x, y, s], i) =>
          at(g, W * x, H * y, (i % 2 ? 1 : -1) * 0.03 + (i === 5 ? 0 : Math.sin(bt * Math.PI * 0.5 + i) * 0.03), u * s, () => {
            (trace(
              g,
              [
                [-6, -46],
                [-34, -78],
              ],
              B,
              3,
            ),
              trace(
                g,
                [
                  [6, -46],
                  [30, -80],
                ],
                B,
                3,
              ),
              box(g, -72, -50, 144, 104, 12, B),
              box(g, -67, -45, 134, 94, 9, K),
              box(g, -62, -40, 98, 84, 14, B),
              [0, 1].forEach(
                (j) => (
                  dot(g, 51, -24 + j * 26, 8, B),
                  trace(
                    g,
                    [
                      [51, -24 + j * 26],
                      [51 + Math.cos(sm + j) * 7, -24 + j * 26 + Math.sin(sm + j) * 7],
                    ],
                    K,
                    2.6,
                  )
                ),
              ),
              [0, 1, 2].forEach((j) => box(g, 42, 24 + j * 6, 18, 2.4, 0, B)));
            (g.save(), g.beginPath(), g.roundRect(-58, -36, 90, 76, 11), g.clip(), box(g, -60, -40, 100, 84, 0, K));
            let ch = (Math.floor(bt / 4) + i) % 5;
            if (ch === 0) {
              // static
              for (let j = 0; j < 90; j++)
                box(
                  g,
                  -58 + r(j + Math.floor(t * 10) * 3) * 90,
                  -36 + r(j + 200 + Math.floor(t * 10) * 7) * 76,
                  3 + r(j) * 9,
                  2,
                  0,
                  r(j) > 0.8 ? R_ : B,
                );
            } else if (ch === 1) {
              // a mouth that will not stop
              let o = 6 + Math.abs(Math.sin(sm * 11 + i)) * 20;
              (box(g, -60, -40, 100, 84, 0, R_),
                g.beginPath(),
                g.ellipse(-13, 2, 33, o + 7, 0, 0, TAU),
                (g.fillStyle = B),
                g.fill(),
                g.beginPath(),
                g.ellipse(-13, 2, 27, o, 0, 0, TAU),
                (g.fillStyle = K),
                g.fill());
              for (let j = -3; j < 4; j++)
                (box(g, -13 + j * 7 - 3, 2 - o * 0.9, 6, 7, 1, B), box(g, -13 + j * 7 - 3, 2 + o * 0.9 - 7, 6, 7, 1, B));
            } else if (ch === 2) {
              // reptile eye
              let l = Math.sin(sm * 1.3 + i) * 11;
              (box(g, -60, -40, 100, 84, 0, K),
                shape(g, "M-56 2Q-13 -44 30 2Q-13 44 -56 2Z", B),
                dot(g, -13 + l, 2, 21, R_),
                g.beginPath(),
                g.ellipse(-13 + l, 2, 4 + beat * 3, 20, 0, 0, TAU),
                (g.fillStyle = K),
                g.fill());
              for (let j = 0; j < 14; j++)
                trace(
                  g,
                  [
                    [-13 + l + Math.cos(j * 0.45) * 9, 2 + Math.sin(j * 0.45) * 9],
                    [-13 + l + Math.cos(j * 0.45) * 19, 2 + Math.sin(j * 0.45) * 19],
                  ],
                  K,
                  1.1,
                );
            } else if (ch === 3)
              (box(g, -60, -40, 100, 84, 0, B),
                txt(g, "ALL CAP", -13, -4, 24, { fill: R_, line: K, lw: 0.08, rot: -0.1, max: 80 }),
                txt(g, "LIVE", -13, 24, 13, { fill: K, line: null }));
            else (box(g, -60, -40, 100, 84, 0, B), skullCut(g, -13, 4, 0.62, Math.abs(Math.sin(sm * 9))));
            for (let j = 0; j < 14; j++) box(g, -60, -38 + j * 6 + ((sm * 9) % 6), 100, 1.4, 0, "rgba(13,10,9,.55)");
            g.restore();
          }),
        );
        (crawl(g, H * 0.97, 6, 0.2), print(g));
      },
      feast(g) {
        big(
          g,
          "feastbg",
          (o) => (
            fillAll(o, "#8a0e14"),
            gouge(o, 1500, 500, K, halo(W / 2, H * 0.44), 7, 0.6),
            gouge(o, 500, 900, "#e02a30", halo(W / 2, H * 0.44), 5, 0.3)
          ),
        );
        let sw = Math.sin(sm * 1.1) * 0.07;
        // chandelier
        at(
          g,
          W / 2,
          -H * 0.1,
          sw,
          u,
          () => (
            box(g, -0.5, 0, 1, 24, 0, K),
            trace(
              g,
              [
                [-26, 24],
                [26, 24],
              ],
              K,
              2.4,
            ),
            trace(
              g,
              [
                [-26, 24],
                [0, 12],
                [26, 24],
              ],
              K,
              1,
            ),
            [-26, -13, 0, 13, 26].forEach(
              (x, i) => (
                box(g, x - 1.2, 15, 2.4, 9, 0, B),
                soft(g, x, 12, 9, "255,220,160", 0.6 + beat * 0.3),
                at(g, x, 15, 0, 0.09, () => shape(g, "M-14 2C-22 -20 -6 -26 -4 -52C10 -40 24 -20 14 2Z", B, K, 4))
              ),
            )
          ),
        );
        // guests with no faces, only eyes
        for (let i = 0; i < 7; i++) {
          let x = W * (0.07 + i * 0.143),
            y = H * 0.62 + Math.sin(bt * Math.PI * 0.5 + i) * u * 1.6;
          at(
            g,
            x,
            y,
            Math.sin(sm + i) * 0.03,
            u * 0.42,
            () => (
              shape(g, "M-34 70C-36 30 -30 10 -14 4C-26 -8 -26 -44 0 -46C26 -44 26 -8 14 4C30 10 36 30 34 70Z", K, B, 2.2),
              shape(g, "M-22 -40L-26 -62L-10 -50L0 -68L10 -50L26 -62L22 -40Z", i === 3 ? R_ : K, i === 3 ? K : B, 2.2)
            ),
          );
          [-1, 1].forEach((q) => glare(g, x + q * u * 4.4, y - u * 8, u * 0.15, Math.sin(sm * 0.8 + i)));
        }
        // the table
        (poly(
          g,
          [
            [W * 0.02, H * 0.78],
            [W * 0.98, H * 0.78],
            [W * 1.12, H * 1.2],
            [-W * 0.12, H * 1.2],
          ],
          B,
          K,
          u,
        ),
          poly(
            g,
            [
              [W * 0.02, H * 0.78],
              [W * 0.98, H * 0.78],
              [W, H * 0.81],
              [0, H * 0.81],
            ],
            R_,
          ));
        ["skull", "wine", "brain", "candle", "heart", "wine", "fries", "bottle"].forEach(
          (nm, i) =>
            nm !== "candle" &&
            prop(
              g,
              nm,
              W * (0.08 + i * 0.12),
              H * 0.87 - Math.abs(Math.sin(bt * Math.PI + i)) * u * 2.4,
              u * 20,
              Math.sin(bt * Math.PI + i) * 0.1,
            ),
        );
        for (let i = 0; i < 5; i++)
          worm(g, W * (0.12 + i * 0.19) + Math.sin(sm * 0.5 + i) * u * 4, H * 0.97, u * 0.2, i % 2 ? 0 : Math.PI, sm + i, i === 2 ? R_ : B);
        print(g);
      },
      roads(g) {
        big(
          g,
          "roadbg",
          (o) => (
            fillAll(o, B),
            gouge(o, 900, 1300, K, (x, y) => (y < H * 0.54 ? [0.04 * Math.sin(x / (u * 9)), 1.2 - y / H] : 0), 12, 0.35)
          ),
        );
        dot(g, W * 0.5, H * 0.46, u * 21, R_);
        for (let i = 0; i < 5; i++) box(g, W * 0.5 - u * 22, H * 0.46 + u * (1 + i * 3.4), u * 44, u * (0.5 + i * 0.4), 0, B);
        (box(g, -W * 0.2, H * 0.56, W * 1.4, H, 0, K),
          big(g, "field", (o) =>
            gouge(
              o,
              700,
              2100,
              B,
              (x, y) => (y > H * 0.58 ? [Math.atan2(y - H * 0.56, x - W * 0.5), 0.3 + (y - H * 0.56) / (H * 0.5)] : 0),
              4,
              0.3,
            ),
          ));
        // four roads. A rider on none of them
        ([
          [-0.72, 0.4],
          [0.32, 0.4],
        ].forEach(([a, b]) =>
          poly(
            g,
            [
              [W * 0.49, H * 0.56],
              [W * 0.51, H * 0.56],
              [W * (0.5 + a + b), H * 1.2],
              [W * (0.5 + a), H * 1.2],
            ],
            B,
            K,
            u * 0.6,
          ),
        ),
          [
            [-0.52, 0],
            [0.52, 0],
          ].forEach(([a]) =>
            [0.2, 0.42, 0.7].forEach((k) =>
              at(g, W * (0.5 + a * k), H * (0.56 + 0.64 * k), Math.atan2(0.64 * H, a * W), 1, () =>
                box(g, -u * 6 * k, -u * 0.8 * k, u * 12 * k, u * 1.6 * k, 0, R_),
              ),
            ),
          ));
        // signpost, clock running down five minutes
        at(g, W * 0.5, H * 0.92, Math.sin(sm * 0.8) * 0.012, u * 0.62, () => {
          (box(g, -4, -112, 8, 128, 0, K), box(g, -2.4, -111, 4.8, 128, 0, B));
          [
            ["OUT MY MIND", -1, -98],
            ["WAY DOWN", 1, -78],
            ["GO THERE", -1, -58],
            ["THAT MODE", 1, -38],
          ].forEach(([s, d_, y], i) =>
            at(
              g,
              0,
              y,
              d_ * 0.07 + Math.sin(sm * 1.4 + i) * 0.02,
              [d_, 1],
              () => (
                poly(
                  g,
                  [
                    [-10, -8],
                    [58, -8],
                    [70, 0],
                    [58, 8],
                    [-10, 8],
                  ],
                  i % 2 ? B : R_,
                  K,
                  3,
                ),
                at(g, 26, 0, 0, [d_, 1], () => txt(g, s, 0, 1, 11, { fill: i % 2 ? K : B, line: null, max: 58 }))
              ),
            ),
          );
        });
        let cd = Math.max(0, 300 - Math.floor(k0 * 300));
        (box(g, W * 0.76, H * 0.1, W * 0.2, u * 17, 0, K),
          box(g, W * 0.765, H * 0.11, W * 0.19, u * 15, 0, B),
          txt(g, Math.floor(cd / 60) + ":" + String(cd % 60).padStart(2, "0"), W * 0.86, H * 0.11 + u * 8, u * 14, {
            fill: beat > 0.5 ? R_ : K,
            line: null,
          }));
        for (let i = 0; i < 6; i++) {
          let f = Math.sin(sm * 10 + i) * 14;
          at(g, W * (((r(i) + sm * 0.03) % 1.2) - 0.1), H * (0.12 + r(i + 5) * 0.24), 0, u * 0.14, () =>
            shape(g, `M-30 ${-f}Q-14 -8 0 0Q14 -8 30 ${-f}Q16 2 6 6L0 14L-6 6Q-16 2 -30 ${-f}Z`, K),
          );
        }
        (crawl(g, H * 0.985, 7, 0.17), print(g));
      },
      hunt(g) {
        // trees rush past; everything in the wood is watching
        big(
          g,
          "huntbg",
          (o) => (
            fillAll(o, "#a01018"),
            dot(o, W * 0.5, H * 0.38, u * 30, B),
            gouge(
              o,
              1300,
              3100,
              K,
              (x, y) => (Math.hypot(x - W / 2, y - H * 0.38) > u * 32 ? [halo(W / 2, H * 0.38)(x, y)[0], 1] : 0),
              7,
              0.6,
            )
          ),
        );
        for (let l = 0; l < 3; l++)
          for (let i = 0; i < 7; i++) {
            let L = W * 1.5,
              x = (((((i * L) / 7 + r(i + l * 9) * u * 18 - sm * u * [12, 26, 52][l]) % L) + L) % L) - W * 0.25,
              w = u * [4, 7, 12][l] * (0.8 + r(i + l) * 0.5);
            (poly(
              g,
              [
                [x - w * 0.5, -H * 0.2],
                [x + w * 0.5, -H * 0.2],
                [x + w * 0.7, H * 0.7],
                [x + w * 1.4, H * 1.2],
                [x - w * 1.4, H * 1.2],
                [x - w * 0.6, H * 0.7],
              ],
              l === 2 ? K : ["#3a0a0c", "#1f0809"][l],
            ),
              l &&
                (poly(
                  g,
                  [
                    [x + w * 0.3, H * (0.2 + r(i) * 0.2)],
                    [x + w * 3, H * (0.05 + r(i) * 0.2)],
                    [x + w * 0.4, H * (0.26 + r(i) * 0.2)],
                  ],
                  l === 2 ? K : "#1f0809",
                ),
                l === 1 && [-1, 1].forEach((q) => glare(g, x + q * u * 3.4, H * (0.44 + r(i + 7) * 0.2), u * 0.11, Math.sin(sm + i)))));
          }
        box(g, -W * 0.2, H * 0.88, W * 1.4, H * 0.4, 0, K);
        // a hooded archer keeps pace, a batter keeps swinging
        let j = Math.abs(Math.sin(bt * Math.PI)) * u * 3;
        at(g, W * 0.2, H * 0.92 - j, 0.05, u * 0.56, () => {
          let d_ = (bt / 4) % 1,
            pull = d_ < 0.7 ? eIO(d_ / 0.7) * 16 : 0;
          (shape(g, "M-22 0L-26 -44C-26 -62 -14 -70 0 -70C14 -70 22 -60 22 -44L16 0L4 -16Z", K, B, 2.6),
            shape(g, "M-14 -66C-18 -94 14 -96 14 -72C10 -60 -8 -58 -14 -66Z", K, B, 2.6),
            glare(g, 5, -78, 0.3, 0.6),
            trace(
              g,
              [
                [10, -56],
                [44, -56],
              ],
              B,
              9,
            ),
            trace(
              g,
              [
                [10, -56],
                [44, -56],
              ],
              K,
              5,
            ),
            g.beginPath(),
            g.arc(26, -56, 36, -1.1, 1.1),
            (g.strokeStyle = B),
            (g.lineWidth = 5),
            g.stroke(),
            trace(
              g,
              [
                [42, -88],
                [38 - pull, -56],
                [42, -24],
              ],
              B,
              1.4,
            ),
            d_ < 0.72 &&
              (trace(
                g,
                [
                  [36 - pull, -56],
                  [78 - pull, -56],
                ],
                R_,
                3.4,
              ),
              poly(
                g,
                [
                  [86 - pull, -56],
                  [74 - pull, -61],
                  [74 - pull, -51],
                ],
                R_,
              )));
          if (d_ >= 0.72)
            at(
              g,
              60 + (d_ - 0.72) * 900,
              -56,
              0,
              1,
              () => (
                trace(
                  g,
                  [
                    [-42, 0],
                    [0, 0],
                  ],
                  R_,
                  3.4,
                ),
                poly(
                  g,
                  [
                    [8, 0],
                    [-4, -5],
                    [-4, 5],
                  ],
                  R_,
                )
              ),
            );
        });
        at(g, W * 0.82, H * 0.93 - (u * 3 - j), -0.03, u * 0.56, () => {
          let d_ = (bt / 4 + 0.35) % 1,
            a = d_ < 0.2 ? mix(-2.3, 1.2, eOut(d_ / 0.2)) : mix(1.2, -2.3, eIO(seg(d_, 0.35, 0.9)));
          (shape(g, "M-20 0L-24 -46C-22 -64 -10 -70 0 -70C14 -70 22 -60 22 -44L22 0L2 -18Z", B, K, 4),
            shape(g, "M-16 -74C-18 -100 18 -100 16 -74C10 -64 -10 -64 -16 -74Z", B, K, 4),
            shape(g, "M-18 -82C-16 -104 18 -104 18 -82L32 -80L30 -76H-18Z", R_, K, 3),
            at(g, 8, -52, a, 1, () => shape(g, "M-4 0L-7 -56C-8 -70 8 -70 7 -56L4 0C6 4 -6 4 -4 0Z", B, K, 4)));
          d_ < 0.4 && prop(g, "baseball", -20 - d_ * 700, -90 - d_ * 260, 22, d_ * 40);
        });
        (crawl(g, H * 0.97, 8, 0.2, 3), print(g));
      },
      swarm(g) {
        // the block is eaten through: they pour out of the title
        big(g, "swarmbg", (o) => (fillAll(o, K), gouge(o, 1700, 5100, B, halo(W / 2, H / 2), 6, 0.42), dot(o, W / 2, H / 2, u * 34, K)));
        for (let i = 0; i < 4; i++) hoop(g, W / 2, H / 2, u * (34 + ((i * 18 + bt * 4.5) % 72)), rgba(R_, 0.6), u * 1.6);
        let R = u * (32 + beat * 2);
        (dot(g, W / 2, H / 2, R, R_), dot(g, W / 2, H / 2, R * 0.92, K));
        for (let i = 0; i < 46; i++) {
          let k = (sm * 0.09 + r(i)) % 1,
            a = r(i + 6) * TAU + k * 1.4,
            d0 = Math.pow(k, 0.8) * W * 0.72;
          worm(g, W / 2 + Math.cos(a) * d0, H / 2 + Math.sin(a) * d0 * 0.8, u * (0.08 + k * 0.26), a, sm * 1.4 + i, i % 8 === 1 ? R_ : B);
        }
        (skullCut(g, W / 2, H * 0.5, u * 0.42 * (1 + beat * 0.05), beat * 1.2),
          [-1, 1].forEach((s) =>
            worm(
              g,
              W / 2 + s * u * 7.4 + Math.sin(sm * 2 + s) * u,
              H * 0.42 + Math.sin(sm * 3 + s) * u * 1.2,
              u * 0.12,
              s * 0.7 + Math.PI / 2,
              sm * 2 + s,
              R_,
              6,
            ),
          ),
          print(g));
      },
    },
    stat: () => [Math.round(9 + bt * 3.7), "maggots fed"],
    logo(g, q, d, out) {
      ((g.globalAlpha = 1 - out),
        fillAll(g, R_),
        rays(g, W / 2, H / 2, 70, u * 34, K, 0.85, 0, Math.floor(t * 10) * 5),
        (g.globalAlpha = 1 - out));
      let px = Math.min(u * 44, W * 0.2),
        s = 1.5 - 0.5 * eOut(seg(q, 0, 0.16));
      (txt(g, "MAGGOTS", W / 2 + u * 1.4, H * 0.52 + u * 2, px * s, { fill: K, line: K, lw: 0.2 }),
        txt(g, "MAGGOTS", W / 2, H * 0.52, px * s, { fill: B, line: K, lw: 0.09 }));
      // eaten from the inside
      g.font = `400 ${px}px ${F}`;
      let w = g.measureText("MAGGOTS").width;
      for (let i = 0; i < 13; i++) {
        let p = eOut(seg(q, 0.35 + i * 0.06, 0.6 + i * 0.06)),
          x = W / 2 + (i / 12 - 0.5) * w * 0.92,
          y = H * 0.52 + (r(i + 4) - 0.5) * px * 0.56;
        p > 0 &&
          (dot(g, x, y, px * 0.055 * p, K),
          worm(
            g,
            x + Math.cos(i * 2.2) * u * 6 * p,
            y + Math.sin(i * 2.2) * u * 6 * p,
            u * 0.13 * p,
            i * 2.2,
            q * 3 + i,
            i % 5 === 2 ? R_ : B,
            7,
          ));
      }
    },
  };
};
