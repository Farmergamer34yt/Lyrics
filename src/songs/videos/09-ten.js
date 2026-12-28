// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// 9. 10: a Swiss poster that got up and danced. Cut paper bars, a falling figure, numbers that count to ten all song long
Songs.ten = () => {
  const HV = '"Helvetica Neue", Helvetica, Arial, sans-serif',
    BLK = "#14110f",
    CRM = "#f4ecd8",
    RED = "#e8321f",
    ORG = "#f58a1f",
    BLU = "#1d5fd0",
    YEL = "#f7c51e",
    GRN = "#12805c",
    // hand-cut bar: four corners that are never quite square
    bar = (g, x, y, w, h, col, seed = 1, k = 1) => {
      let j = (i) => (r(seed * 7 + i) - 0.5) * u * 2.2;
      poly(
        g,
        [
          [x + j(1), y + j(2)],
          [x + w * k + j(3), y + j(4)],
          [x + w * k + j(5), y + h + j(6)],
          [x + j(7), y + h + j(8)],
        ],
        col,
      );
    },
    big_ = (g, s, x, y, px, o = {}) => txt(g, s, x, y, px, { font: HV, weight: 900, line: null, ...o }),
    // the cut-paper man. pose picks the limbs
    man = (g, x, y, s, a, pose = 0, col = BLK) =>
      at(g, x, y, a, s, () => {
        let P = [
          "M-9 -44L8 -46L14 -12L40 -34L46 -28L20 0L16 22L38 48L30 54L4 30L-14 58L-24 54L-10 20L-14 -4L-42 6L-46 -2L-14 -20Z",
          "M-8 -45L9 -44L13 -14L34 6L30 14L12 2L14 24L22 60L12 62L0 30L-16 58L-26 52L-12 20L-14 -6L-30 16L-38 12L-20 -20Z",
          "M-9 -44L8 -46L16 -18L46 -44L52 -38L22 -4L12 20L34 34L42 58L34 60L24 42L-2 26L-34 40L-38 32L-12 14L-14 -8L-36 -36L-30 -42L-10 -22Z",
        ][pose % 3];
        (shape(g, P, col),
          poly(
            g,
            [
              [-9, -68],
              [6, -70],
              [11, -54],
              [2, -47],
              [-9, -51],
            ],
            col,
          ));
      }),
    paper = (g, c) => (fillAll(g, c), tile("tenp", 256, speckle([BLK, "#fff", BLK], 900, 3))(g, 0.09));
  const count = (g, s) => {
    let v = { ten1: 0, ten2: 1, ten3: 2, ten4: 3 }[s.id] || 0,
      i = Math.floor(bt),
      m = (((i % 10) + 10) % 10) + 1,
      C = [
        [RED, CRM, BLK],
        [BLU, YEL, CRM],
        [YEL, BLK, RED],
        [CRM, RED, BLU],
      ][(v + (v === 3 ? Math.floor(i / 10) : 0)) % 4],
      p = eOut(Math.min(1, (bt % 1) * 3.4));
    paper(g, C[0]);
    // each number has its own layout, like ten posters in a row
    let L = [
        [0.3, 0.52, 118, 0],
        [0.7, 0.5, 112, 0],
        [0.32, 0.46, 116, -0.12],
        [0.68, 0.54, 116, 0],
        [0.5, 0.5, 134, 0],
        [0.28, 0.56, 112, 0.1],
        [0.72, 0.5, 118, 0],
        [0.36, 0.5, 116, 0],
        [0.64, 0.5, 120, -0.1],
        [0.5, 0.52, 128, 0],
      ][m - 1],
      dir = m % 4;
    // bars push in from one side
    for (let q = 0; q < m; q++) {
      let k = eOut(seg(bt % 1, q * 0.025, 0.24 + q * 0.025)),
        t_ = 100 / m;
      if (dir === 0) bar(g, W * 0.5 + W * (1 - k), H * ((q * t_) / 100) + u, W * 0.6, u * (t_ - 2.4), q % 2 ? C[2] : C[1], q + m);
      else if (dir === 1)
        bar(g, -W * 0.1 - W * (1 - k), H * ((q * t_) / 100) + u, W * (0.18 + r(q + m) * 0.3), u * (t_ - 2.4), q % 3 ? C[2] : C[1], q + m);
      else if (dir === 2)
        bar(g, W * (0.52 + (q * 0.5) / m), -H * 0.1 - H * (1 - k), W * (0.38 / m), H * (0.3 + r(q + m) * 0.8), q % 2 ? C[1] : C[2], q + m);
      else {
        let a = (q / m) * TAU + bt * 0.02;
        poly(
          g,
          [
            [W * 0.5, H * 0.5],
            [W * 0.5 + Math.cos(a) * W * k, H * 0.5 + Math.sin(a) * W * k],
            [W * 0.5 + Math.cos(a + 0.17) * W * k, H * 0.5 + Math.sin(a + 0.17) * W * k],
          ],
          q % 2 ? C[1] : C[2],
        );
      }
    }
    let x = W * L[0],
      col = dir === 0 || dir === 3 ? C[2] : C[1];
    (big_(g, String(m), x + u * 2, H * L[1] + u * 2, u * L[2] * (1.12 - 0.12 * p), { fill: C[0], rot: L[3] }),
      big_(g, String(m), x, H * L[1], u * L[2] * (1.12 - 0.12 * p), { fill: col === C[0] ? C[1] : col, rot: L[3] }));
    // small type set hard on the grid
    let sy = H * 0.9,
      sx = W * 0.055;
    (big_(g, "Softwilly", sx, sy - u * 5, u * 3.6, { align: "left", fill: C[2], weight: 700 }),
      big_(g, "DONNA 2, no. 9", sx, sy - u, u * 3.6, { align: "left", fill: C[2], weight: 700 }),
      big_(g, String(m).padStart(2, "0") + " / 10", W * 0.945, sy - u, u * 3.6, {
        align: "right",
        fill: C[2],
        weight: 700,
      }));
    man(g, W * (((m * 0.37) % 0.8) + 0.1), H * (0.24 + ((m * 0.29) % 0.5)), u * 0.24, bt * 0.35 + m, m, C[2] === C[0] ? C[1] : C[2]);
  };
  const ink = { ten1: CRM, ten2: YEL, ten3: RED, ten4: BLU, fall: RED, flow: YEL, door: ORG, solo: RED };
  return {
    font: HV,
    dark: BLK,
    paper: CRM,
    fps: 24,
    st: {
      line: null,
      w: 0,
      map: (c) => (c[0] !== "#" ? c : lum(c) > 0.72 ? CRM : lum(c) < 0.24 ? BLK : null) || blend(c, "#c8a060", 0.12),
    },
    card: "block",
    wipe: "blinds",
    per: 10,
    wide: 0.72,
    cam: [
      [1.04, 1.1, 0, 0, 0],
      [1.1, 1.04, 0.015, 0, 0.012],
      [1.05, 1.12, -0.015, 0, -0.012],
    ],
    secs: [
      { id: "ten1", scene: "count", at: 0, a: RED, b: CRM, veil: 0 },
      {
        id: "fall",
        at: 28,
        on: /fallin/i,
        a: ORG,
        b: CRM,
        who: "THE FALL",
        tag: "in love, from a height",
        icon: "heart",
        veil: 0.06,
        wipe: "iris",
        per: 20,
      },
      {
        id: "flow",
        at: 47,
        on: /cash flow/i,
        a: GRN,
        b: YEL,
        who: "CASH FLOW",
        tag: "fig. 7: it goes up and to the right",
        icon: "bill",
        veil: 0.06,
      },
      {
        id: "ten2",
        scene: "count",
        at: 58,
        on: /don.?t need no/i,
        a: BLU,
        b: YEL,
        logo: !0,
        veil: 0,
        drop: 1,
        bounce: 0.02,
      },
      {
        id: "door",
        at: 72,
        on: /just a taste/i,
        a: BLU,
        b: ORG,
        who: "DOORS UP",
        tag: "coupe, two doors, both open",
        icon: "coupe",
        veil: 0.08,
      },
      {
        id: "solo",
        at: 92,
        on: /all alone/i,
        a: BLK,
        b: CRM,
        who: "ONE",
        tag: "all alone",
        icon: "moon",
        veil: 0.1,
        wipe: "iris",
        bounce: 0.004,
        per: 20,
      },
      { id: "ten3", scene: "count", at: 101, on: /don.?t need no/i, a: "#c8920a", b: BLK, veil: 0, drop: 1, bounce: 0.02 },
      { id: "ten4", scene: "count", at: 120, on: /pretty baby/i, a: RED, b: BLU, veil: 0, bounce: 0.03 },
    ],
    words: [
      ["friends", "people"],
      ["supplier", "package", "row", { size: 18 }],
      ["best", "score"],
      ["borrow", "nobills"],
      ["can", "check"],
      ["baby pretty", "heart", "row", { size: 15, every: 2 }],
      ["harder", "harder"],
      ["fallin", "drop"],
      ["man", "tumble"],
      ["loud", "megaphone", "pair"],
      ["ears", "bunny", "pop", { size: 30 }],
      ["bunny", "bunny", "row", { size: 20 }],
      ["bag", "moneybag", "stamp", { size: 38 }],
      ["funny", "mask", "row"],
      ["grown", "grow"],
      ["year", "calendar", "stamp"],
      ["act", "mask", "pair"],
      ["love", "heart", "pop", { size: 36 }],
      ["dumpin", "bang"],
      ["flow", "bill", "burst"],
      ["shots", "bang"],
      ["ammo", "ammo"],
      ["run", "dash"],
      ["night", "moon", "stamp"],
      ["taste", "icecream", "pop"],
      ["floor", "bill", "rain", { size: 16 }],
      ["sure", "check"],
      ["boy", "balloon", "burst", { m: 4 }],
      ["bentley coupe", "coupe", "cross", { size: 34 }],
      ["door", "doors"],
      ["party", "partyhat", "sit"],
      ["noise", "speaker", "pair", { size: 44 }],
      ["show off", "trophy", "pop"],
      ["alone", "alone"],
      ["soul", "ghost", "pop", { al: 0.8, size: 40 }],
      ["price", "receipt", "stamp"],
    ],
    onSec(s) {
      let c = ink[s.id] || RED;
      (root.style.setProperty("--now", c), root.style.setProperty("--nowt", lum(c) > 0.55 ? BLK : "#fff"));
    },
    fx: {
      score(el, b) {
        // three judges. It is always a ten
        if (!ready("score", 2.4)) return;
        hit(0.07);
        add(2, (g, k, q) => {
          [0.2, 0.5, 0.8].forEach((x, i) => {
            let p = eBack(seg(q, i * 0.1, i * 0.1 + 0.25)) * (1 - eIn(seg(q, 1.7, 2)));
            at(
              g,
              W * x,
              H * (1.24 - p * 0.42),
              (i - 1) * 0.1,
              u * 0.3,
              () => (
                box(g, -4, 0, 8, 90, 0, BLK),
                poly(
                  g,
                  [
                    [-41, -38],
                    [39, -42],
                    [42, 34],
                    [-38, 38],
                  ],
                  BLK,
                ),
                poly(
                  g,
                  [
                    [-37, -34],
                    [35, -37],
                    [38, 30],
                    [-34, 34],
                  ],
                  [CRM, YEL, CRM][i],
                ),
                big_(g, "10", 0, 0, 58, { fill: [RED, BLK, BLU][i] })
              ),
            );
          });
        });
      },
      people(el) {
        if (!ready("ppl", 2.4)) return;
        // a crowd, and then nobody
        add(1.9, (g, k, q) => {
          for (let i = 0; i < 9; i++) {
            let out = eIn(seg(q, 0.7 + i * 0.07, 1.1 + i * 0.07));
            man(
              g,
              W * (0.06 + i * 0.11),
              H * (0.86 + out * 0.4) + (1 - eOut(seg(q, i * 0.03, 0.3 + i * 0.03))) * H * 0.4,
              u * 0.3,
              out * 2 * (i % 2 ? 1 : -1),
              i,
              i === 4 ? RED : BLK,
            );
          }
        });
      },
      nobills(el, b) {
        if (!ready("nob", 2)) return;
        Do.pop("bill", b, { size: 32 });
        add(1.5, (g, k, q) => {
          let y = free(u * 32).y;
          q > 0.3 && bar(g, W / 2 - u * 24, y - u * 2, u * 48, u * 4, RED, 3, eOut(seg(q, 0.3, 0.42)) * (1 - seg(q, 1.3, 1.5)));
        });
      },
      check(el, b) {
        if (!ready("chk", 1.2)) return;
        add(1, (g, k, q) => {
          let c = rect(el),
            p = eOut(seg(q, 0, 0.22)),
            a = [c.x - u * 8, c.y - c.h * 0.9],
            m = [c.x - u * 2, c.y - c.h * 0.9 + u * 7],
            e = [c.x + u * 11, c.y - c.h * 0.9 - u * 10];
          ((g.globalAlpha = 1 - seg(k, 0.75, 1)),
            trace(
              g,
              p < 0.4
                ? [a, [mix(a[0], m[0], p / 0.4), mix(a[1], m[1], p / 0.4)]]
                : [a, m, [mix(m[0], e[0], (p - 0.4) / 0.6), mix(m[1], e[1], (p - 0.4) / 0.6)]],
              YEL,
              u * 3.4,
            ));
        });
      },
      harder(el, b) {
        (hit(0.13), Fx.shake(el));
        add(
          0.6,
          (g, k, q) => {
            for (let i = 0; i < 12; i++) {
              let a = (i / 12) * TAU + 0.2,
                d0 = u * 22 + eOut(k) * u * 50;
              poly(
                g,
                [
                  [b.x + Math.cos(a) * d0, b.y + Math.sin(a) * d0 * 0.7],
                  [b.x + Math.cos(a + 0.09) * (d0 + u * 26), b.y + Math.sin(a + 0.09) * (d0 + u * 26) * 0.7],
                  [b.x + Math.cos(a - 0.09) * (d0 + u * 26), b.y + Math.sin(a - 0.09) * (d0 + u * 26) * 0.7],
                ],
                [BLK, CRM, RED][i % 3],
              );
            }
          },
          0,
        );
      },
      drop(el) {
        el.animate(
          [
            { transform: "none" },
            { transform: "translateY(.1em) rotate(4deg)", offset: 0.2 },
            { transform: "translateY(2.4em) rotate(38deg)", offset: 0.6, easing: "ease-in" },
            { transform: "translateY(-3em)", offset: 0.61 },
            { transform: "none", easing: "ease-out" },
          ],
          { duration: 1500 },
        );
        for (let i = 0; i < 4; i++)
          after(i * 110, () =>
            add(1.3, (g, k, q, it) =>
              man(g, W * (0.12 + i * 0.25), H * (-0.2 + 1.5 * eIn(k)), u * 0.32, q * (i % 2 ? 4 : -4), i, [BLK, CRM, RED, CRM][i]),
            ),
          );
      },
      tumble() {
        ready("tum", 1) &&
          add(1.4, (g, k, q) => man(g, W * (1.1 - k * 1.3), H * (0.3 + 0.5 * k * k), u * 0.4, -q * 6, Math.floor(q * 6), CRM));
      },
      grow(el, b) {
        // a bar chart that gets out of hand
        add(
          1.8,
          (g, k, q) => {
            for (let i = 0; i < 10; i++)
              bar(
                g,
                W * (0.05 + i * 0.092),
                H * 1.05 - u * (4 + i * i * 0.85) * eBack(seg(q, i * 0.05, i * 0.05 + 0.3)) * (1 - eIn(seg(q, 1.5, 1.8))),
                W * 0.07,
                H * 1.2,
                i === 9 ? RED : i % 2 ? BLK : CRM,
                i + 2,
              );
          },
          0,
        );
      },
      ammo(el, b) {
        hit(0.07);
        add(1.7, (g, k, q) => {
          // ten rounds, knocked over one by one
          for (let i = 0; i < 10; i++) {
            let p = seg(q, 0.25 + i * 0.09, 0.5 + i * 0.09);
            at(
              g,
              W * (0.09 + i * 0.091),
              H * 0.93 + p * p * u * 30,
              p * 2.4,
              u * 0.24 * eBack(seg(q, i * 0.02, 0.2 + i * 0.02)),
              () => (
                box(g, -9, -14, 18, 46, 0, YEL),
                shape(g, "M-9 -14C-9 -34 -3 -44 0 -48C3 -44 9 -34 9 -14Z", RED),
                box(g, -11, 28, 22, 6, 0, BLK)
              ),
            );
          }
        });
      },
      doors(el) {
        ((mem.doors = sm),
          hit(0.08),
          el.animate(
            [
              { transform: "perspective(600px)" },
              { transform: "perspective(600px) rotateY(80deg)", offset: 0.35 },
              { transform: "perspective(600px)" },
            ],
            { duration: 1100 },
          ));
      },
      alone(el) {
        add(
          2.2,
          (g, k, q) => {
            let c = rect(el),
              e = eOut(seg(q, 0, 0.4)) * (1 - seg(q, 1.8, 2.2)),
              R = mix(W, Math.max(c.w * 0.75, u * 22), e);
            (g.save(),
              g.beginPath(),
              g.rect(-W * 0.2, -H * 0.2, W * 1.4, H * 1.4),
              g.arc(c.x, c.y, R, 0, TAU, !0),
              (g.fillStyle = `rgba(20,17,15,${0.86 * e})`),
              g.fill("evenodd"),
              g.restore());
          },
          0,
        );
      },
    },
    scene: {
      count,
      fall(g) {
        paper(g, ORG);
        // the spiral, turning
        for (let l = 0; l < 2; l++) {
          g.beginPath();
          for (let i = 0; i <= 190; i++) {
            let a = i * 0.19 + l * Math.PI,
              d0 = Math.pow(i / 190, 1.35) * W * 0.78,
              c = sm * -0.9;
            g[i ? "lineTo" : "moveTo"](W * 0.5 + Math.cos(a + c) * d0, H * 0.5 + Math.sin(a + c) * d0 * 0.78);
          }
          ((g.strokeStyle = l ? RED : BLK), (g.lineWidth = u * 3.2), g.stroke());
        }
        dot(g, W * 0.5, H * 0.5, u * 5 * (1 + beat * 0.4), CRM);
        // falling, and getting smaller, and falling
        for (let i = 0; i < 5; i++) {
          let k = (sm * 0.13 + i / 5) % 1,
            a = k * 9 + i * 1.3,
            d0 = (1 - k) * W * 0.5;
          man(
            g,
            W * 0.5 + Math.cos(a) * d0,
            H * 0.5 + Math.sin(a) * d0 * 0.72,
            u * (0.62 * (1 - k) + 0.04),
            a * 1.3,
            i,
            [CRM, BLK, CRM, RED, CRM][i],
          );
        }
        [
          [0.04, 0.12, 0.2],
          [0.8, 0.9, 0.24],
          [0.06, 0.88, 0.15],
        ].forEach(([x, y, w], i) => bar(g, W * x, H * y - u * 3, W * w, u * 5, [BLK, BLK, RED][i], i + 4));
        big_(g, "10 m", W * 0.92, H * 0.12, u * 7, { align: "right", fill: BLK });
        big_(g, Math.max(0, 10 - ((sm * 1.4) % 10)).toFixed(1), W * 0.92, H * 0.2, u * 7, { align: "right", fill: CRM });
      },
      flow(g) {
        paper(g, GRN);
        // cash flow as a diagram: ribbons that split, bend and pour
        let R = (y0, y1, w, col, i) => {
          let p = [],
            q = [];
          for (let x = 0; x <= 24; x++) {
            let k = x / 24,
              y = mix(y0, y1, eIO(seg(k, 0.25, 0.75))) + Math.sin(k * 9 - sm * 3 + i) * 0.012;
            (p.push([W * (-0.1 + k * 1.2), H * y - (u * w) / 2]), q.unshift([W * (-0.1 + k * 1.2), H * y + (u * w) / 2]));
          }
          poly(g, p.concat(q), col);
          for (let j = 0; j < 7; j++) {
            let k = (j / 7 + sm * 0.11 + i * 0.07) % 1,
              y = mix(y0, y1, eIO(seg(k, 0.25, 0.75))) + Math.sin(k * 9 - sm * 3 + i) * 0.012;
            prop(g, i % 2 ? "coin" : "bill", W * (-0.1 + k * 1.2), H * y, u * w * 1.02, 0);
          }
        };
        (R(0.3, 0.1, 13, YEL, 0), R(0.44, 0.42, 16, BLK, 1), R(0.6, 0.72, 13, CRM, 2), R(0.72, 0.94, 11, RED, 3));
        // all night: a clock with ten hours
        let a = sm * 1.6;
        (dot(g, W * 0.86, H * 0.74, u * 17, BLK), dot(g, W * 0.86, H * 0.74, u * 14.6, CRM));
        for (let i = 0; i < 10; i++) at(g, W * 0.86, H * 0.74, (i / 10) * TAU, u, () => box(g, -0.6, -13.4, 1.2, 3.4, 0, BLK));
        (at(g, W * 0.86, H * 0.74, a, u, () => box(g, -0.7, -11, 1.4, 12, 0, BLK)),
          at(g, W * 0.86, H * 0.74, a / 10, u, () => box(g, -1, -7.4, 2, 9, 0, RED)),
          dot(g, W * 0.86, H * 0.74, u * 1.6, BLK));
        for (let i = 0; i < 4; i++)
          man(
            g,
            (((i / 4 + sm * 0.12) % 1) * 1.3 - 0.15) * W,
            H * 0.86 - Math.abs(Math.sin(bt * Math.PI + i)) * u * 5,
            u * 0.3,
            0.16,
            Math.floor(bt * 2 + i) % 3,
            i % 2 ? BLK : CRM,
          );
      },
      door(g) {
        paper(g, "#1d3f9a");
        for (let i = 0; i < 9; i++)
          bar(
            g,
            W * (-0.1 + i * 0.135),
            H * (0.1 + r(i + 4) * 0.28),
            W * 0.115,
            H,
            i % 3 === 1 ? "#f0a83a" : i % 2 ? "#17327c" : "#2a55c0",
            i + 1,
          );
        for (let i = 0; i < 40; i++)
          r(i + Math.floor(bt / 2)) > 0.4 &&
            bar(g, W * (-0.06 + (i % 10) * 0.115), H * (0.32 + Math.floor(i / 10) * 0.1), u * 3.4, u * 4.4, CRM, i);
        (bar(g, -W * 0.1, H * 0.78, W * 1.2, H * 0.4, BLK, 7), bar(g, -W * 0.1, H * 0.89, W * 1.2, u * 1.8, YEL, 8));
        // a coupe cut out of three sheets. Doors go up
        let o = 0.5 - 0.5 * Math.cos(Math.min(1, ((bt % 16) / 16) * 1.6) * TAU),
          up = Math.max(o, seg(sm - (mem.doors || -9), 0, 0.4) * (1 - seg(sm - (mem.doors || -9), 2.4, 2.9)));
        at(g, W * 0.5, H * 0.8 - Math.abs(Math.sin(bt * Math.PI)) * u * 0.8, 0, u * 0.98, () => {
          (shape(g, "M-68 4L-70 -10L-60 -20L-34 -23L-14 -40L18 -41L40 -24L62 -18L70 -6L68 5Z", RED),
            poly(
              g,
              [
                [-29, -23],
                [-12, -37],
                [1, -38],
                [2, -22],
              ],
              BLK,
            ),
            poly(
              g,
              [
                [6, -22],
                [5, -38],
                [17, -38],
                [34, -23],
              ],
              BLK,
            ),
            poly(
              g,
              [
                [60, -14],
                [70, -8],
                [61, -7],
              ],
              CRM,
            ),
            poly(
              g,
              [
                [-70, -11],
                [-62, -14],
                [-62, -7],
              ],
              ORG,
            ),
            box(g, -70, -4, 140, 3, 0, BLK));
          at(g, -20, -22, 1.05 * up, 1, () => (shape(g, "M0 0L24 0L26 22L4 24Z", up > 0.06 ? ORG : RED), box(g, 5, 7, 6, 1.6, 0, BLK)));
          up > 0.1 &&
            (poly(
              g,
              [
                [-20, -21],
                [4, -21],
                [6, 0],
                [-16, 2],
              ],
              BLK,
            ),
            poly(
              g,
              [
                [-12, -14],
                [0, -14],
                [1, 0],
                [-14, 0],
              ],
              "#7a1a10",
            ),
            at(g, -20, -22, -1.15 * up, 1, () => (shape(g, "M0 0L24 0L26 22L4 24Z", ORG), box(g, 5, 7, 6, 1.6, 0, BLK))));
          [-42, 42].forEach(
            (x) => (
              dot(g, x, 4, 13, BLK),
              dot(g, x, 4, 6.4, CRM),
              at(g, x, 4, sm * 3, 1, () => (box(g, -6, -1, 12, 2, 0, BLK), box(g, -1, -6, 2, 12, 0, BLK)))
            ),
          );
        });
        // racks that never made it to the pocket
        for (let i = 0; i < 9; i++) {
          let k = Math.min(1, ((bt / 8 + r(i)) % 1) * 2);
          prop(g, "bill", W * (0.06 + i * 0.11), H * mix(0.56, 0.93, eIn(k)), u * 13, (1 - k) * 4 + r(i) - 0.5);
        }
        [0.12, 0.88].forEach((x, i) =>
          man(g, W * x, H * 0.7, u * 0.44, Math.sin(bt * Math.PI + i) * 0.2, Math.floor(bt) + i, i ? CRM : ORG),
        );
      },
      solo(g) {
        paper(g, BLK);
        // one light, one person, a very large room
        let sw = Math.sin(sm * 0.5) * W * 0.02;
        (poly(
          g,
          [
            [W * 0.5 - u * 3, -H * 0.1],
            [W * 0.5 + u * 3, -H * 0.1],
            [W * 0.5 + sw + u * 34, H * 0.84],
            [W * 0.5 + sw - u * 34, H * 0.84],
          ],
          "#3a332c",
        ),
          g.beginPath(),
          g.ellipse(W * 0.5 + sw, H * 0.84, u * 34, u * 7, 0, 0, TAU),
          (g.fillStyle = CRM),
          g.fill());
        (poly(
          g,
          [
            [W * 0.5 + sw - u * 2, H * 0.85],
            [W * 0.5 + sw + u * 4, H * 0.86],
            [W * 0.5 + sw + u * 25, H * 0.9],
            [W * 0.5 + sw + u * 18, H * 0.92],
          ],
          BLK,
        ),
          man(g, W * 0.5 + sw, H * 0.74, u * 0.19, Math.sin(sm) * 0.05, 1, RED));
        big_(g, "1", W * 0.14, H * 0.58, u * 104, { fill: "#2a2420" });
        big_(g, "0", W * 0.86, H * 0.58, u * 104, { fill: "#2a2420" });
        // his soul leaves for a moment
        let k = (sm * 0.16) % 1;
        man(
          g,
          W * 0.5 + sw + Math.sin(k * 9) * u * 6,
          H * (0.7 - k * 0.8),
          u * (0.19 + k * 0.2),
          k * 1.4,
          2,
          rgba(CRM, Math.sin(k * Math.PI) * 0.35),
        );
      },
    },
    stat: () => ["10", "out of 10"],
    logo(g, q, d, out) {
      let n_ = Math.min(10, 1 + Math.floor(seg(q, 0, 0.75) * 9.99)),
        C = [
          [RED, CRM],
          [BLK, YEL],
          [BLU, CRM],
          [YEL, BLK],
          [GRN, CRM],
        ][n_ % 5];
      ((g.globalAlpha = 1 - out), fillAll(g, n_ === 10 ? RED : C[0]), (g.globalAlpha = 1 - out));
      if (n_ < 10) return big_(g, String(n_), W / 2, H * 0.53, u * 118, { fill: C[1] });
      let e = eBack(seg(q, 0.75, 1.05));
      for (let i = 0; i < 10; i++)
        bar(g, -W * 0.05 + (i % 2 ? 1 : -1) * W * (1 - e), H * (i / 10) + u * 0.8, W * 1.1, u * 8.2, i % 2 ? "#d02414" : RED, i + 3);
      // the 1 is a bar, the 0 is a hole somebody falls through
      (bar(g, W * 0.5 - u * 48, H * 0.12 - (1 - e) * H, u * 24, H * 0.76, CRM, 11),
        bar(g, W * 0.5 - u * 58, H * 0.14 - (1 - e) * H, u * 16, u * 14, CRM, 12),
        dot(g, W * 0.5 + u * 24, H * 0.5, u * 38 * e, CRM),
        dot(g, W * 0.5 + u * 24, H * 0.5, u * 19 * e, BLK));
      let f = (q - 1.05) / (d - 1.05);
      f > 0 &&
        (g.save(),
        g.beginPath(),
        g.arc(W * 0.5 + u * 24, H * 0.5, u * 19, 0, TAU),
        g.clip(),
        man(g, W * 0.5 + u * 24, H * (0.28 + f * 0.5), u * 0.3, f * 5, Math.floor(f * 9), ORG),
        g.restore());
    },
  };
};
