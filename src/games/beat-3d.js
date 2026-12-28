// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Hit the beat in three dimensions: notes that are real bodies, roads that bend, and a world at both sides of the road
// Everything is worked out here and drawn on the same flat canvas as the rest, so it needs no 3D graphics of the computer
// ----- bodies: a list of faces, each with its corners (x to the right, y up, z towards you, about one unit large) and a color
var Solid = {
  // 0: the color of the lane, 1: nearly white, 2: dark, or a color of its own
  box(w, h, d, c = 0, x = 0, y = 0, z = 0) {
    const p = (a, b, e) => [x + a * w, y + b * h, z + e * d];
    return [
      [p(-1, -1, 1), p(1, -1, 1), p(1, 1, 1), p(-1, 1, 1)],
      [p(1, -1, -1), p(-1, -1, -1), p(-1, 1, -1), p(1, 1, -1)],
      [p(1, -1, 1), p(1, -1, -1), p(1, 1, -1), p(1, 1, 1)],
      [p(-1, -1, -1), p(-1, -1, 1), p(-1, 1, 1), p(-1, 1, -1)],
      [p(-1, 1, 1), p(1, 1, 1), p(1, 1, -1), p(-1, 1, -1)],
      [p(-1, -1, -1), p(1, -1, -1), p(1, -1, 1), p(-1, -1, 1)],
    ].map((q) => ({ p: q, c }));
  },
  // a body that is turned on a lathe: [radius, height] from the top to the bottom. round: soft light across the faces
  turned(line, n = 12, c = 0, x = 0, y = 0, z = 0, round = !0) {
    const out = [],
      at = (r, h, i) => [x + r * Math.cos((i / n) * 6.2832), y + h, z + r * Math.sin((i / n) * 6.2832)];
    for (let j = 0; j < line.length - 1; j++)
      for (let i = 0; i < n; i++) {
        const [r1, h1, k] = line[j],
          [r2, h2] = line[j + 1],
          m = ((i + 0.5) / n) * 6.2832,
          l = Math.hypot(h1 - h2, r2 - r1) || 1,
          p = [];
        p.push(at(r1, h1, i));
        r1 > 1e-4 && p.push(at(r1, h1, i + 1));
        r2 > 1e-4 && p.push(at(r2, h2, i + 1));
        p.push(at(r2, h2, i));
        out.push({ p, c: k == null ? c : k, n: [((h1 - h2) / l) * Math.cos(m), (r2 - r1) / l, ((h1 - h2) / l) * Math.sin(m)], round });
      }
    return out;
  },
  ball(r, c = 0, x = 0, y = 0, z = 0, n = 12, m = 8, sy = 1, sz = 1) {
    const line = [...Array(m + 1)].map((_, j) => [r * Math.sin((j / m) * Math.PI), r * sy * Math.cos((j / m) * Math.PI)]);
    line[0][0] = line[m][0] = 0;
    return Solid.turned(line, n, c, x, y, z).map((f) => (sz === 1 || f.p.forEach((q) => (q[2] = z + (q[2] - z) * sz)), f));
  },
  // a flat outline with a thickness, its rim a little smaller than its middle
  slab(line, d, c = 0, rim = 0.86) {
    const n = line.length,
      f = line.map(([x, y]) => [x * rim, y * rim, d]),
      b = line.map(([x, y]) => [x * rim, y * rim, -d]),
      out = [];
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n,
        [x1, y1] = line[i],
        [x2, y2] = line[j],
        l = Math.hypot(x2 - x1, y2 - y1) || 1,
        nx = (y2 - y1) / l,
        ny = -(x2 - x1) / l;
      out.push({ p: [f[i], [x1, y1, 0], [x2, y2, 0], f[j]], c, n: [nx * 0.8, ny * 0.8, 0.6] });
      out.push({ p: [b[j], [x2, y2, 0], [x1, y1, 0], b[i]], c, n: [nx * 0.8, ny * 0.8, -0.6] });
    }
    out.push({ p: f, c, n: [0, 0, 1] }, { p: b.slice().reverse(), c, n: [0, 0, -1] });
    return out;
  },
  spot(x, y, z, r, c, ax = 2, n = 10) {
    // a round mark on a side: ax is the axis that it looks along
    const p = [...Array(n)].map((_, i) => {
        const a = (i / n) * 6.2832,
          u = r * Math.cos(a),
          v = r * Math.sin(a);
        return ax === 2 ? [x + u, y + v, z] : ax === 0 ? [x, y + u, z + v] : [x + u, y, z + v];
      }),
      s = Math.sign([x, y, z][ax]) || 1;
    return { p, c, n: [ax === 0 ? s : 0, ax === 1 ? s : 0, ax === 2 ? s : 0], top: 1 };
  },
  star: (n, a, b, turn = 0) =>
    [...Array(n * 2)]
      .map((_, i) => {
        const w = Math.PI / 2 - (i * Math.PI) / n + turn,
          r = i % 2 ? b : a;
        return [Math.cos(w) * r, Math.sin(w) * r];
      })
      .reverse(),
  heart: () =>
    [...Array(26)].map((_, i) => {
      const t = Math.PI - (i / 26) * 6.2832;
      return [
        0.062 * 16 * Math.sin(-t) ** 3 * -1,
        0.062 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) + 0.1,
      ];
    }),
  // the bodies the notes can have. turn: after how much of a full turn they look the same again
  LIST: [
    ["Cubes", 0.25, () => Solid.box(0.72, 0.72, 0.72)],
    [
      "Dice",
      0.25,
      () => {
        const s = 0.72,
          e = s + 0.002,
          k = 0.36,
          out = Solid.box(s, s, s),
          dot = (a, b, ax, v) => out.push(Solid.spot(ax === 0 ? v : a, ax === 1 ? v : ax === 0 ? a : b, ax === 2 ? v : b, 0.13, 1, ax));
        for (const v of [e, -e]) {
          [
            [0, 0],
            [k, k],
            [-k, -k],
            [k, -k],
            [-k, k],
          ].forEach(([a, b]) => dot(a, b, 2, v));
          [
            [0, 0],
            [k, k],
            [-k, -k],
            [k, -k],
            [-k, k],
          ].forEach(([a, b]) => dot(a, b, 0, v));
          dot(0, 0, 1, v);
        }
        return out;
      },
    ],
    [
      "Cut gems",
      0.125,
      () =>
        Solid.turned(
          [
            [0, 0.52],
            [0.56, 0.52, 1],
            [0.98, 0.18],
            [0, -0.92],
          ],
          8,
          0,
          0,
          0.12,
          0,
          !1,
        ),
    ],
    [
      "Crystals",
      1 / 6,
      () =>
        Solid.turned(
          [
            [0, 1.08],
            [0.5, 0.42],
            [0.5, -0.42],
            [0, -1.08],
          ],
          6,
          0,
          0,
          0,
          0,
          !1,
        ),
    ],
    [
      "Pyramids",
      0.25,
      () =>
        Solid.turned(
          [
            [0, 0.95],
            [1.02, -0.6],
            [0, -0.6],
          ],
          4,
          0,
          0,
          0,
          0,
          !1,
        ),
    ],
    ["Balls", 0.5, () => Solid.ball(0.88, 0, 0, 0, 0, 16, 10).map((f, i) => ((f.c = [0, 1][((i % 16) >> 2) & 1] ? 1 : 0), f))],
    [
      "Donuts",
      0.2,
      () => {
        const out = [],
          N = 15,
          M = 8,
          at = (i, j, r = 0.4) => {
            const a = (i / N) * 6.2832,
              b = (j / M) * 6.2832;
            return [(0.62 + r * Math.cos(b)) * Math.cos(a), r * 0.92 * Math.sin(b), (0.62 + r * Math.cos(b)) * Math.sin(a)];
          };
        for (let i = 0; i < N; i++)
          for (let j = 0; j < M; j++) {
            const a = ((i + 0.5) / N) * 6.2832,
              b = ((j + 0.5) / M) * 6.2832;
            out.push({
              p: [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)],
              c: j < 4 ? 0 : "#d9a05e",
              n: [Math.cos(b) * Math.cos(a), Math.sin(b), Math.cos(b) * Math.sin(a)],
              round: !0,
            });
          }
        // sprinkles
        for (let i = 0; i < 20; i++) {
          const a = i * 2.39996,
            r = 0.62 + (((i * 7) % 5) - 2) * 0.085,
            y = 0.92 * Math.sqrt(0.16 - (r - 0.62) ** 2) + 0.012,
            s = 0.065,
            w = i * 1.7;
          out.push({
            p: [
              [-1, -0.35],
              [1, -0.35],
              [1, 0.35],
              [-1, 0.35],
            ].map(([u, v]) => [
              r * Math.cos(a) + s * (u * Math.cos(w) - v * Math.sin(w)),
              y,
              r * Math.sin(a) + s * (u * Math.sin(w) + v * Math.cos(w)),
            ]),
            c: ["#ffffff", "#fff08a", "#8fe3ff"][i % 3],
            n: [0, 1, 0],
            top: 1,
          });
        }
        return out;
      },
    ],
    ["Stars", 0.5, () => Solid.slab(Solid.star(5, 1.08, 0.5), 0.3, 0, 0.66)],
    ["Hearts", 0.5, () => Solid.slab(Solid.heart(), 0.32, 0, 0.72)],
    [
      "Drums",
      0.125,
      () =>
        Solid.turned(
          [
            [0, 0.56],
            [0.84, 0.56, 1],
            [0.9, 0.56, "#d9dbe6"],
            [0.9, 0.36],
            [0.84, 0.36],
            [0.84, -0.4, "#d9dbe6"],
            [0.9, -0.4, "#d9dbe6"],
            [0.9, -0.6],
            [0, -0.6],
          ].map((q, i) => (i === 0 ? [q[0], q[1], 1] : q)),
          16,
        ),
    ],
    [
      "Coins",
      0.5,
      () => {
        const r = [...Array(18)].map((_, i) => [Math.cos((i / 18) * -6.2832) * 0.96, Math.sin((i / 18) * -6.2832) * 0.96]).reverse(),
          out = Solid.slab(r, 0.14, 0, 0.9),
          s = Solid.star(5, 0.56, 0.25);
        out.push({ p: s.map(([x, y]) => [x, y, 0.15]), c: 1, n: [0, 0, 1], top: 1 });
        out.push({ p: s.map(([x, y]) => [-x, y, -0.15]), c: 1, n: [0, 0, -1], top: 1 });
        return out;
      },
    ],
    [
      "Rockets",
      1 / 3,
      () => {
        const out = Solid.turned(
          [
            [0, 1.16],
            [0.24, 0.84],
            [0.4, 0.42, 1],
            [0.44, 0, 1],
            [0.36, -0.52, 2],
            [0.26, -0.7, 2],
            [0, -0.7, 2],
          ],
          12,
        );
        for (let i = 0; i < 3; i++) {
          const a = (i / 3) * 6.2832 + 0.5,
            q = (r, h) => [r * Math.cos(a), h, r * Math.sin(a)],
            p = [q(0.38, -0.05), q(0.84, -0.72), q(0.78, -0.98), q(0.34, -0.56)];
          out.push({ p, c: 0, n: [-Math.sin(a), 0, Math.cos(a)] }, { p: p.slice().reverse(), c: 0, n: [Math.sin(a), 0, -Math.cos(a)] });
        }
        const w = Solid.spot(0, 0.3, 0.43, 0.17, "#8fe3ff");
        out.push(w);
        return out;
      },
    ],
    [
      "Rubber ducks",
      1,
      () => [
        ...Solid.ball(0.78, 0, 0, -0.34, -0.08, 14, 8, 0.72, 1.12),
        ...Solid.ball(0.5, 0, 0, 0.46, 0.3, 12, 8),
        ...Solid.ball(0.26, "#ff9a2e", 0, 0.38, 0.8, 8, 4, 0.36, 1.1),
        ...Solid.ball(0.24, 0, 0, -0.08, -0.84, 8, 4, 1, 1),
        ...[-1, 1].map((s) => ({ p: Solid.spot(s * 0.21, 0.6, 0.76, 0.075, 0, 2, 8).p, c: "#16121f", n: [s * 0.3, 0.2, 0.9], top: 1 })),
      ],
    ],
    [
      "Cats",
      1,
      () => {
        const out = Solid.ball(0.84, 0, 0, -0.08, 0, 16, 10, 0.86, 0.86);
        for (const s of [-1, 1]) {
          const q = [
              [s * 0.18, 0.56, 0.16],
              [s * 0.74, 0.34, 0.16],
              [s * 0.62, 1.06, 0.06],
            ],
            b = q.map(([x, y, z]) => [x, y - 0.03, z - 0.24]);
          out.push({ p: q, c: 0, n: [0, 0.2, 1] }, { p: b, c: 0, n: [0, 0.2, -1] });
          out.push({ p: [q[1], q[2], b[2], b[1]], c: 0, n: [s, 0.2, 0] }, { p: [q[0], q[2], b[2], b[0]], c: 0, n: [-s, 0.4, 0] });
          out.push({
            p: q.map(([x, y, z], i) => [x + (s * 0.51 - x) * 0.42, y + (0.62 - y) * 0.42, z + 0.03 + (i === 2 ? 0 : 0.02)]),
            c: "#ffb3c8",
            n: [0, 0.2, 1],
            top: 1,
          });
          out.push({ p: Solid.spot(s * 0.32, 0.02, 0.72, 0.1, 0, 2, 8).p, c: "#16121f", n: [s * 0.35, 0.1, 0.9], top: 1 });
        }
        out.push({ p: Solid.spot(0, -0.2, 0.78, 0.07, 0, 2, 6).p, c: "#ff7a9c", n: [0, 0, 1], top: 1 });
        return out;
      },
    ],
    [
      "Planets",
      0.125,
      () => {
        const out = Solid.ball(0.62, 0, 0, 0, 0, 16, 9).map((f, i) => (((i / 16) | 0) % 3 === 1 && (f.c = 1), f)),
          N = 24,
          q = (r, i) => {
            const a = (i / N) * 6.2832;
            return [r * Math.cos(a), 0, r * Math.sin(a)];
          };
        for (let i = 0; i < N; i++) {
          const p = [q(0.82, i), q(1.2, i), q(1.2, i + 1), q(0.82, i + 1)];
          out.push({ p, c: 1, n: [0, 1, 0] }, { p: p.slice().reverse(), c: 1, n: [0, -1, 0] });
        }
        return out;
      },
    ],
    [
      "Speakers",
      0.5,
      () => {
        const out = Solid.box(0.62, 0.94, 0.56);
        for (const s of [1, -1])
          [
            [0, -0.28, 0.46, 2],
            [0, -0.28, 0.34, 1],
            [0, -0.28, 0.14, 2],
            [0, 0.52, 0.26, 2],
            [0, 0.52, 0.12, 1],
          ].forEach(([x, y, r, c], i) => out.push(Object.assign(Solid.spot(x, y, s * (0.565 + i * 0.002), r, c, 2, 14), { top: 1 + i })));
        return out;
      },
    ],
  ],
  meshes: [],
  mesh: (i) => Solid.meshes[i] || (Solid.meshes[i] = Solid.LIST[i][2]()),
  FRAMES: 20,
  SIZE: 128,
  // one body from one side. kind: "od" it glows, "off" it was missed
  picture(i, k, col, kind) {
    const M = Solid.mesh(i),
      c = document.createElement("canvas"),
      R = Solid.SIZE,
      g = c.getContext("2d"),
      a = (k / Solid.FRAMES) * 6.2832 * Solid.LIST[i][1],
      ca = Math.cos(a),
      sa = Math.sin(a),
      // seen a little from above
      ct = 0.89,
      st = 0.456,
      turn = ([x, y, z]) => {
        const X = x * ca + z * sa,
          Z = z * ca - x * sa;
        return [X, y * ct - Z * st, y * st + Z * ct];
      },
      u = R * 0.37,
      rgb = (h) => [1, 3, 5].map((j) => parseInt(h.slice(j, j + 2), 16)),
      base = rgb(col),
      of = (v) =>
        v === 0
          ? base
          : v === 1
            ? base.map((q) => Math.round(q * 0.16 + 214))
            : v === 2
              ? base.map((q) => Math.round(q * 0.22 + 14))
              : rgb(v);
    c.width = c.height = R;
    g.lineJoin = "round";
    const F = [];
    for (const f of M) {
      const p = f.p.map(turn);
      let n = f.n;
      if (!n) {
        const [A, B, C] = f.p,
          e = [B[0] - A[0], B[1] - A[1], B[2] - A[2]],
          d = [C[0] - A[0], C[1] - A[1], C[2] - A[2]];
        n = f.n = [e[1] * d[2] - e[2] * d[1], e[2] * d[0] - e[0] * d[2], e[0] * d[1] - e[1] * d[0]];
        const l = Math.hypot(...n) || 1;
        f.n = n = n.map((v) => v / l);
      }
      const N = turn(n);
      if (N[2] < 0.01) continue;
      F.push({ p, N, z: p.reduce((s, q) => s + q[2], 0) / p.length + (f.top ? 0.12 + f.top * 0.01 : 0), c: f.c, top: f.top });
    }
    F.sort((p, q) => p.z - q.z);
    const way = (p) => (
      g.beginPath(),
      p.forEach(([x, y], j) => (j ? g.lineTo(R / 2 + x * u, R / 2 - y * u) : g.moveTo(R / 2 + x * u, R / 2 - y * u))),
      g.closePath()
    );
    // a light rim around all of it, so it stands out on every road
    g.strokeStyle = kind === "off" ? "#7c7c8a" : kind === "od" ? "#ffffff" : "rgba(255,255,255,.92)";
    g.lineWidth = kind === "od" ? 11 : 7;
    kind === "od" && ((g.shadowColor = col), (g.shadowBlur = 16));
    F.forEach((f) => (way(f.p), g.stroke()));
    g.shadowBlur = 0;
    F.forEach((f) => {
      const [x, y, z] = f.N,
        d = Math.max(0, x * -0.42 + y * 0.74 + z * 0.52),
        s = Math.max(0, x * -0.24 + y * 0.43 + z * 0.87) ** 22 * 0.6,
        k_ = kind === "off" ? 0.42 : 0.56 + 0.58 * d,
        q = of(f.c),
        v = kind === "off" ? [120, 120, 134] : q;
      g.fillStyle = g.strokeStyle = `rgb(${v.map((w) => Math.round(Math.min(255, w * k_ + 255 * s))).join(",")})`;
      way(f.p);
      g.fill();
      g.lineWidth = 0.8;
      f.top || g.stroke();
    });
    return c;
  },
  sheets: new Map(),
  // the picture for a color and a turn (0 to 1), made when it is needed for the first time
  get(i, turn, col, kind = "") {
    const key = i + col + kind;
    let s = Solid.sheets.get(key);
    if (!s) {
      Solid.sheets.size > 40 && Solid.sheets.clear();
      Solid.sheets.set(key, (s = []));
    }
    const k = Math.floor(((((turn / Solid.LIST[i][1]) % 1) + 1) % 1) * Solid.FRAMES) % Solid.FRAMES;
    return s[k] || (s[k] = Solid.picture(i, k, col, kind));
  },
};

// ----- where the road goes: how far it moves to the side (in halves of its width), up (in parts of its length), and how it leans.
// z: 0 at the pads, 1 at the far end. At the pads nothing ever moves, so the timing reads the same on every road
Fest.PATHS = [
  null,
  (z, t) => [0.95 * z ** 1.7 * Math.sin(t / 4300), 0, 0], // long bends
  (z, t) => [0.62 * z ** 1.3 * Math.sin(t / 2300 - z * 4.6), 0, 0], // hairpins
  (z, t) => [0, 0.075 * z * Math.sin(t / 2100 - z * 3.6), 0], // hills
  (z, t) => [0.7 * z ** 1.6 * Math.sin(t / 3700), 0.07 * z * Math.sin(t / 1900 - z * 3.4), 0.34 * z ** 1.3 * Math.sin(t / 3700 + 0.5)], // roller coaster
  (z, t) => [0.12 * z * Math.sin(t / 2600), 0, 0.62 * z ** 1.3 * Math.sin(t / 2600)], // corkscrew
  (z, t) => [0.3 * z ** 1.4 * Math.sin(t / 5200 + 1), 0.035 * z * Math.sin(t / 2700), 0.12 * z * Math.sin(t / 4100)], // floating
];
// where you look from: how strongly it runs into the distance (times), where it would end (part of the height), how far the end is to the side
Fest.VIEWS = [
  { k: 1, v: 0.1, x: 0 },
  { k: 1.75, v: 0.25, x: 0 }, // low
  { k: 0.5, v: -0.08, x: 0 }, // from above
  { k: 1, v: 0.12, x: 0.72 }, // from the left
  { k: 1, v: 0.12, x: -0.72 }, // from the right
  { k: 1.1, v: 0.12, x: 0, move: (t) => 0.62 * Math.sin(t / 5200) }, // drifting
];

// ----- the world at both sides of the road. Every one draws what stands at one beat of the song.
// p: { g, k (the beat), s, e (how large things are at its near and its far side), at(l, h, s) (a spot: lanes from the middle, height in lanes),
//      quad(a, b, c, d, color), line(points, color, width), hue, half, beat, t, rnd(i), a (how clear) }
Fest.STAGES = {
  // a box with its front, the side that looks at the road, and its top
  box(p, side, l, w, h, col, front, y = 0) {
    const a = side * l,
      b = side * (l + w),
      { at, s, e, quad } = p;
    quad(at(a, y, s), at(a, y, e), at(a, y + h, e), at(a, y + h, s), front || col[1]);
    quad(at(a, y + h, s), at(b, y + h, s), at(b, y + h, e), at(a, y + h, e), col[2]);
    quad(at(a, y, s), at(b, y, s), at(b, y + h, s), at(a, y + h, s), col[0]);
  },
  list: [
    null,
    {
      n: "City",
      each: 1,
      long: 0.78,
      draw(p) {
        for (const side of [-1, 1]) {
          const i = p.k * 2 + (side > 0 ? 1 : 0),
            h = 1.5 + p.rnd(i) * 3.4,
            l = p.half + 0.7 + p.rnd(i + 7) * 0.5,
            w = 1.1 + p.rnd(i + 3) * 0.7,
            c = p.hue[Math.abs(i) % p.hue.length];
          Fest.STAGES.box(p, side, l, w, h, ["#120d26", "#1b1437", "#2a2050"]);
          if (p.fine && p.s > 0.16) {
            // lit windows, floor by floor, on the front and along the road
            const { g } = p;
            g.setLineDash([p.u * p.s * 0.13, p.u * p.s * 0.1]);
            for (let y = 0.35, j = 0; y < h - 0.2; y += 0.42, j++) {
              g.lineDashOffset = Math.floor(p.rnd(i * 5 + j) * 6) * p.u * p.s * 0.06;
              p.line(
                [p.at(side * (l + 0.12), y, p.s), p.at(side * (l + w - 0.1), y, p.s)],
                p.rnd(i + j * 3) > 0.35 ? "#ffd98a" : c,
                p.u * p.s * 0.15,
                0.85,
              );
            }
            g.setLineDash([]);
          }
          p.line([p.at(side * l, h, p.s), p.at(side * (l + w), h, p.s)], c, p.u * p.s * (0.05 + p.beat * 0.05), 1);
          p.line([p.at(side * l, h, p.s), p.at(side * l, h, p.e)], c, p.u * p.s * 0.04, 0.8);
        }
      },
    },
    {
      n: "Pillars of light",
      each: 1,
      long: 0.16,
      draw(p) {
        for (const side of [-1, 1]) {
          const c = p.hue[(((p.k + (side > 0 ? 2 : 0)) % p.hue.length) + p.hue.length) % p.hue.length],
            l = side * (p.half + 0.85),
            on = ((p.k % 4) + 4) % 4 === 0 ? 1 : 0.62,
            h = 3.6 * on;
          p.line([p.at(l, 0, p.s), p.at(l, h, p.s)], c, p.u * p.s * (0.42 + p.beat * 0.22), 0.24);
          p.line([p.at(l, 0, p.s), p.at(l, h, p.s)], c, p.u * p.s * 0.16, 0.95);
          p.line([p.at(l, 0, p.s), p.at(l, h, p.s)], "#ffffff", p.u * p.s * 0.05, 0.9);
        }
      },
    },
    {
      n: "Arches",
      each: 2,
      long: 0.2,
      over: 1,
      draw(p) {
        const c = p.hue[(((p.k / 2) % p.hue.length) + p.hue.length) % p.hue.length],
          l = p.half + 0.55,
          w = [...Array(13)].map((_, i) => {
            const a = Math.PI - (i / 12) * Math.PI;
            return p.at(Math.cos(a) * l, p.cam * (0.5 + Math.sin(a) * 0.72), p.s);
          }),
          all = [p.at(-l, 0, p.s), ...w, p.at(l, 0, p.s)];
        p.line(all, c, p.u * p.s * (0.34 + p.beat * 0.2), 0.25);
        p.line(all, c, p.u * p.s * 0.13, 1);
        p.line(all, "#ffffff", p.u * p.s * 0.04, 0.9);
      },
    },
    {
      n: "Tunnel",
      each: 1,
      long: 1,
      over: 1,
      draw(p) {
        const l = p.half + 0.5,
          q = [
            [-l, 0],
            [-l - 0.9, p.cam * 0.55],
            [-l * 0.55, p.cam * 1.2],
            [l * 0.55, p.cam * 1.2],
            [l + 0.9, p.cam * 0.55],
            [l, 0],
          ],
          c = p.hue[((p.k % p.hue.length) + p.hue.length) % p.hue.length];
        for (let i = 0; i < 5; i++) {
          const [a, b] = [q[i], q[i + 1]];
          p.quad(p.at(...a, p.s), p.at(...b, p.s), p.at(...b, p.e), p.at(...a, p.e), (p.k + i) & 1 ? "#1a1136" : "#110b26", 0.72);
          p.line([p.at(...a, p.s), p.at(...a, p.e)], c, p.u * p.s * 0.03, 0.55);
        }
        const ring = q.map((v) => p.at(...v, p.s)),
          bar = ((p.k % 4) + 4) % 4 === 0;
        p.line(ring, c, p.u * p.s * (bar ? 0.3 + p.beat * 0.22 : 0.14), bar ? 0.3 : 0.18);
        p.line(ring, c, p.u * p.s * (bar ? 0.12 : 0.05), 1);
      },
    },
    {
      n: "Speaker towers",
      each: 2,
      long: 0.5,
      draw(p) {
        for (const side of [-1, 1]) {
          const l = p.half + 0.75,
            c = p.hue[(((p.k / 2 + (side > 0 ? 2 : 0)) % p.hue.length) + p.hue.length) % p.hue.length];
          Fest.STAGES.box(p, side, l, 1.25, 2.9, ["#1c1826", "#120f1b", "#322b40"]);
          for (const [y, r] of [
            [0.68, 0.5],
            [1.78, 0.5],
            [2.52, 0.24],
          ]) {
            const [x, v] = p.at(side * (l + 0.625), y, p.s),
              R = p.u * p.s * r;
            p.disc(x, v, R, "#07060c");
            p.disc(x, v, R * (0.66 + p.beat * 0.16), "#3a3350");
            p.disc(x, v, R * (0.26 + p.beat * 0.12), c);
          }
          p.line([p.at(side * l, 2.9, p.s), p.at(side * (l + 1.25), 2.9, p.s)], c, p.u * p.s * 0.06, 1);
        }
      },
    },
    {
      n: "Crystals",
      each: 1,
      long: 0.5,
      draw(p) {
        for (const side of [-1, 1])
          for (let j = 0; j < 2; j++) {
            const i = p.k * 4 + j * 2 + (side > 0 ? 1 : 0),
              l = p.half + 0.75 + j * 1.05 + p.rnd(i) * 0.4,
              h = (0.9 + p.rnd(i + 5) * 2) * (j ? 1.25 : 0.8),
              w = 0.3 + p.rnd(i + 2) * 0.2,
              c = p.hue[Math.abs(i) % p.hue.length],
              top = p.at(side * (l + 0.18), h, p.s),
              a = p.at(side * l - w, 0.35, p.s),
              m = p.at(side * l + 0.06, 0.22, p.s),
              b = p.at(side * l + w, 0.4, p.s),
              f = p.at(side * l, 0, p.s);
            p.quad(top, a, f, m, p.shade(c, 0.62), 0.92);
            p.quad(top, m, f, b, p.shade(c, 0.34), 0.92);
            p.line([top, m, f], "#ffffff", p.u * p.s * 0.025, 0.5 + p.beat * 0.5);
          }
      },
    },
    {
      n: "Dancing blocks",
      each: 1,
      long: 0.8,
      draw(p) {
        for (const side of [-1, 1])
          for (let j = 1; j >= 0; j--) {
            const i = p.k * 3 + j,
              c = p.hue[(((p.k + j) % p.hue.length) + p.hue.length) % p.hue.length],
              h = 0.35 + (0.5 + 1.9 * p.rnd(i + 11)) * (0.3 + 0.7 * p.beat) * (j ? 1.3 : 0.8);
            Fest.STAGES.box(p, side, p.half + 0.65 + j * 1.05, 0.92, h, [p.shade(c, 0.5), p.shade(c, 0.32), c]);
          }
      },
    },
    {
      n: "Forest",
      each: 1,
      long: 0.4,
      draw(p) {
        for (const side of [-1, 1]) {
          const i = p.k * 2 + (side > 0 ? 1 : 0),
            l = side * (p.half + 1 + p.rnd(i) * 1.1),
            h = 1.6 + p.rnd(i + 4) * 1.5,
            sway = Math.sin(p.t / 900 + i) * 0.05,
            g1 = p.rnd(i + 9) > 0.5 ? "#1f6b4a" : "#2b7f3f";
          p.line([p.at(l, 0, p.s), p.at(l, 0.6, p.s)], "#4a2c1a", p.u * p.s * 0.2, 1);
          for (let j = 0; j < 3; j++) {
            const y = 0.42 + (j * (h - 0.4)) / 3.4,
              w = 0.78 - j * 0.2,
              top = p.at(l + sway * (j + 1), y + (h - 0.4) / 2.1, p.s);
            p.quad(top, p.at(l - w, y, p.s), p.at(l + 0.1, y - 0.1, p.s), top, p.shade(g1, 0.95 + j * 0.12));
            p.quad(top, p.at(l + 0.1, y - 0.1, p.s), p.at(l + w, y, p.s), top, p.shade(g1, 0.6 + j * 0.08));
          }
          // a firefly
          const [x, y] = p.at(l - side * 0.7, 0.8 + Math.sin(p.t / 700 + i * 2) * 0.4, p.s);
          p.disc(x, y, p.u * p.s * (0.05 + p.beat * 0.04), "#ffe98a");
        }
      },
    },
    {
      n: "Outer space",
      each: 1,
      long: 0.3,
      draw(p) {
        for (const side of [-1, 1]) {
          const i = p.k * 2 + (side > 0 ? 1 : 0),
            big = p.rnd(i + 1) > 0.72,
            c = p.hue[Math.abs(i) % p.hue.length],
            r = p.u * p.s * (big ? 1.7 : 0.55 + p.rnd(i + 2) * 0.5),
            [x, y] = p.at(side * (p.half + 1.5 + p.rnd(i) * 1.6), 0.6 + p.rnd(i + 6) * 2.4 + Math.sin(p.t / 1300 + i) * 0.12, p.s);
          p.body(big ? 14 : 3, p.t / 5200 + p.rnd(i + 3), big ? c : p.rnd(i + 8) > 0.5 ? "#8d86a8" : c, x, y, r);
        }
      },
    },
    {
      n: "Candy canes",
      each: 1,
      long: 0.2,
      draw(p) {
        for (const side of [-1, 1]) {
          const l = side * (p.half + 0.9),
            q = [p.at(l, 0, p.s), p.at(l, 1.9, p.s)],
            c = p.hue[(((p.k + (side > 0 ? 1 : 0)) % p.hue.length) + p.hue.length) % p.hue.length];
          for (let i = 1; i < 8; i++)
            q.push(p.at(l - side * 0.42 * (1 - Math.cos((i / 7) * Math.PI)), 1.9 + 0.44 * Math.sin((i / 7) * Math.PI), p.s));
          p.line(q, "#ffffff", p.u * p.s * 0.24, 1);
          p.g.setLineDash([p.u * p.s * 0.16, p.u * p.s * 0.16]);
          p.line(q, c, p.u * p.s * 0.24, 1);
          p.g.setLineDash([]);
        }
      },
    },
  ],
};
