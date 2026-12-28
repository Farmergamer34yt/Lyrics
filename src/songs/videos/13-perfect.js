// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
const HV_ = '"Helvetica Neue", Helvetica, Arial, sans-serif';
// 13. PERFECTLY IMPERFECT: one glowing line that is never lifted from the page. It is a train, a bird, a heart, two people, and it wobbles
Songs.perfect = () => {
  const GOLD = "#ffd696",
    N = 260,
    // every drawing is one path that comes in from the left and leaves on the right
    LINE = {
      flat: "M-170 34C-130 30 -100 38 -60 34C-20 30 20 38 60 34C100 30 130 38 170 34",
      train:
        "M-170 38H-96C-96 20 -84 20 -78 28C-74 38 -88 42 -90 32C-90 24 -78 26 -76 38H-66V-6H-60C-60 -18 -30 -18 -30 -6H-24V14H-52V-2H-40V14M-40 14H-24V38H-14V-10H52V38H40C40 24 26 24 24 34C24 44 38 44 40 34M40 34C38 26 28 24 24 34H4C2 24 -10 26 -8 36C-4 44 4 40 4 34V6H-6V-4H12V8H20V-4H38V8H46V38H70C90 34 120 40 170 38".replace(
          /M(-?\d)/g,
          (m, d_, i) => (i ? "L" + d_ : m),
        ),
      wave: "M-170 36H-46C-44 10 -40 -4 -34 -14C-44 -18 -46 -36 -32 -38C-18 -38 -18 -18 -28 -14C-20 -10 -18 0 -16 6C-6 0 -2 -20 2 -36C6 -40 10 -36 8 -30C6 -12 0 10 -14 16C-14 24 -12 30 -10 36H60L62 14H84V36H92V10H86V4C86 -2 74 -2 74 4V10H60V36H170",
      bird: "M-170 24C-120 30 -80 20 -50 10C-60 -10 -50 -36 -20 -46C-26 -26 -18 -8 0 -4C14 -30 40 -46 66 -44C54 -34 44 -16 30 2C44 0 52 4 58 12L74 14L60 20C44 34 10 36 -14 26C-30 32 -46 34 -62 30L-50 22C-20 40 60 44 170 26",
      faces:
        "M-170 44C-120 44 -84 44 -66 38C-58 30 -56 22 -60 18C-40 20 -34 12 -36 6L-32 0L-36 -4L-30 -10C-24 -12 -24 -16 -30 -24C-36 -44 -60 -54 -80 -46C-60 -62 -30 -62 -14 -46C-4 -40 4 -40 14 -46C30 -62 60 -62 80 -46C60 -54 36 -44 30 -24C24 -16 24 -12 30 -10L36 -4L32 0L36 6C34 12 40 20 60 18C56 22 58 30 66 38C84 44 120 44 170 44",
      heart:
        "M-170 30C-110 34 -60 40 -20 44C-6 46 2 44 0 38C-10 22 -50 6 -50 -20C-50 -44 -14 -50 0 -24C14 -50 50 -44 50 -20C50 6 10 22 0 38C-4 46 20 46 40 42C90 34 130 30 170 32",
      house: "M-170 38H-50V-6H-60L0 -50L22 -34V-46H34V-25L60 -6H50V38H12V10C12 2 -8 2 -8 10V38H-34V20H-20V8H-36V20H-34V38H170",
      dress:
        "M-170 40H-30C-24 10 -12 0 -8 -8C-10 -18 -8 -24 -4 -26C-14 -30 -14 -46 0 -48C14 -46 14 -30 4 -26C14 -24 24 -34 34 -46C38 -48 40 -44 38 -40C30 -26 20 -16 10 -12C12 -4 26 12 32 40H-20C0 32 40 44 60 40H170",
      star: "M-170 26C-120 30 -80 24 -46 26L-20 10L-32 -18L-4 -8L14 -34L20 -4L50 -6L28 14L40 42L10 30L-14 48L-14 20C0 26 80 20 170 26",
      angel:
        "M-170 34C-130 34 -80 40 -30 40C-24 20 -16 10 -10 4C-40 20 -70 8 -84 -22C-74 -16 -66 -16 -58 -18C-68 -26 -72 -34 -72 -44C-50 -34 -20 -24 -6 -8C-16 -14 -14 -32 0 -32C14 -32 16 -14 6 -8C20 -24 50 -34 72 -44C72 -34 68 -26 58 -18C66 -16 74 -16 84 -22C70 8 40 20 10 4C16 10 24 20 30 40C80 40 130 34 170 34",
      loops:
        "M-170 20C-130 20 -110 -30 -84 -30C-58 -30 -58 16 -84 16C-110 16 -90 -36 -56 -36C-24 -36 -24 22 -54 22C-84 22 -56 -42 -18 -42C18 -42 20 28 -14 28C-46 28 -20 -46 22 -46C62 -46 64 34 26 34C-8 34 20 -40 62 -40C96 -40 96 24 66 24C40 24 60 -26 96 -26C124 -26 130 18 170 18",
      back: "M-170 38H-30C-32 10 -30 -2 -20 -10C-32 -16 -32 -36 -16 -38C0 -38 2 -18 -10 -12C2 -6 6 4 6 16L40 2L36 -6L70 -10L48 14L44 6L8 22L6 38H170",
      flame:
        "M-170 40C-110 40 -60 44 -30 40C-50 20 -44 -4 -26 -18C-26 -6 -20 0 -14 0C-20 -24 -6 -44 12 -54C8 -36 18 -26 26 -14C30 -18 32 -24 30 -30C50 -10 50 24 28 40C36 26 28 12 14 8C16 20 4 22 -2 14C-14 22 -14 34 -4 40C40 44 110 40 170 40",
      sit: "M-170 38H-50L-46 12H-20C-28 4 -26 -8 -14 -14C-28 -16 -30 -36 -14 -38C2 -38 2 -18 -8 -14C2 -8 6 2 2 12H22C32 14 30 26 28 38H40C34 38 32 38 28 38M28 38H170".replace(
        /M28 38/g,
        "L28 38",
      ),
      hold: "M-170 42H-52C-52 18 -46 0 -34 -8C-46 -14 -46 -34 -30 -36C-14 -36 -12 -16 -22 -10C-10 -8 0 -4 8 -6C4 -10 2 -26 16 -30C32 -30 34 -12 24 -6C38 0 42 20 44 42H20C20 26 18 14 14 8C2 14 -12 14 -20 8C-22 20 -22 32 -22 42H170",
      moon: "M-170 34C-120 38 -60 44 -10 40C-44 34 -54 -4 -34 -30C-22 -46 -2 -52 16 -48C-8 -38 -14 -10 0 8C10 22 30 26 44 18C36 34 16 44 -4 41C50 46 120 32 170 34",
      wine: "M-170 40H-20C-10 40 -4 36 -4 28V4C-22 0 -26 -16 -22 -44H22C26 -16 22 0 4 4V28C4 36 10 40 20 40H-10C30 40 40 40 60 40H170",
      hands:
        "M-170 10C-130 6 -100 4 -80 -2C-64 -10 -44 -16 -30 -14C-20 -12 -8 -8 -2 -4C2 0 -2 4 -8 2L-24 -2C-14 4 -6 8 -8 12C-14 16 -28 8 -34 8C-20 18 -30 24 -44 16C-20 40 20 40 44 14C30 22 20 16 34 6C28 6 14 14 8 10C6 6 14 2 24 -4L8 0C2 2 -2 -2 2 -6C8 -10 20 -14 30 -16C44 -18 64 -12 80 -4C100 2 130 4 170 8",
    },
    sample = (nm) => {
      mem.pts = mem.pts || {};
      if (mem.pts[nm]) return mem.pts[nm];
      // walk the curves by hand: asking the browser for 260 points along a path froze the picture for a moment
      let q = [],
        len = [0],
        X = 0,
        Y = 0,
        o = [];
      (LINE[nm].match(/[MLHVC][^MLHVC]*/g) || []).forEach((c) => {
        let v = (c.slice(1).match(/-?\d*\.?\d+/g) || []).map(Number),
          k = c[0],
          to = (x, y) => (q.push([(X = x), (Y = y)]), 0);
        if (k === "H") v.forEach((x) => to(x, Y));
        else if (k === "V") v.forEach((y) => to(X, y));
        else if (k !== "C") for (let i = 0; i + 1 < v.length; i += 2) to(v[i], v[i + 1]);
        else
          for (let i = 0; i + 5 < v.length; i += 6) {
            let [ax, ay] = [X, Y];
            for (let j = 1; j <= 24; j++) {
              let t = j / 24,
                m = 1 - t,
                B = (a, b, c, d) => m * m * m * a + 3 * m * m * t * b + 3 * m * t * t * c + t * t * t * d;
              to(B(ax, v[i], v[i + 2], v[i + 4]), B(ay, v[i + 1], v[i + 3], v[i + 5]));
            }
          }
      });
      for (let i = 1; i < q.length; i++) len[i] = len[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]);
      for (let i = 0, j = 1; i < N; i++) {
        let d = (i / (N - 1)) * len[len.length - 1];
        while (j < q.length - 1 && len[j] < d) j++;
        let f = clamp((d - len[j - 1]) / (len[j] - len[j - 1] || 1), 0, 1);
        o.push([mix(q[j - 1][0], q[j][0], f), mix(q[j - 1][1], q[j][1], f)]);
      }
      return (mem.pts[nm] = o);
    },
    // draw the line. head = how far it has got, wob = how unsteady the hand is
    ink = (g, P, col, w, head = 1, tail = 0) => {
      let a = Math.floor(tail * (P.length - 1)),
        b = Math.ceil(head * (P.length - 1)),
        S_ = P.slice(a, b + 1);
      if (S_.length < 2) return;
      (g.save(),
        (g.globalCompositeOperation = "lighter"),
        trace(g, S_, rgba(col, 0.1), w * 7),
        trace(g, S_, rgba(col, 0.2), w * 3.4),
        g.restore(),
        trace(g, S_, col, w),
        trace(g, S_, "rgba(255,255,255,.85)", w * 0.4));
      return S_[S_.length - 1];
    },
    line = (g, list, { x = W * 0.5, y = H * 0.5, s = u * 0.86, per = 8, col = GOLD, w = u * 0.62, wob = 1 } = {}) => {
      // morph from one drawing to the next
      let i = Math.floor(bt / per),
        f = eIO(seg((bt % per) / per, 0.62, 1)),
        A = sample(list[((i % list.length) + list.length) % list.length]),
        B = sample(list[(((i + 1) % list.length) + list.length) % list.length]),
        P = A.map(([p, q], j) => {
          let m = seg(f * 1.5 - (j / N) * 0.5, 0, 1),
            X_ = mix(p, B[j][0], m),
            Y_ = mix(q, B[j][1], m),
            // near the middle keep proportions, near the edges stretch out to the frame
            e = Math.max(0, (Math.abs(X_) - 90) / 80),
            xx = X_ * s + Math.sign(X_) * e * Math.max(0, W * 0.62 - 170 * s),
            z = wob * (n1(j * 0.13 + sm * 0.7) - 0.0 - 0.0) * u * 0.7;
          return [x + xx + z, y + Y_ * s + wob * n1(j * 0.11 + 40 + sm * 0.6) * u * 0.7];
        }),
        hd = ink(g, P, col, w, i === 0 && re < 14 ? eIO(seg(re, 0.6, 9)) : 1),
        // the pen: a light that runs along the line once per drawing
        k = (bt % per) / per,
        h = hd && re < 9.2 && i === 0 ? hd : P[Math.min(P.length - 1, Math.floor(k * P.length))];
      return (soft(g, h[0], h[1], u * (7 + beat * 5), "255,226,170", 0.95), dot(g, h[0], h[1], u * 0.9, "#fff"), P);
    },
    night = (g, a, b, c, m = 1) => {
      sky(g, [a, b, c]);
      big(g, "pstars", (o) => {
        for (let i = 0; i < 260; i++)
          ((o.globalAlpha = 0.2 + r(i + 7) * 0.7),
            dot(o, W * (r(i) * 1.24 - 0.12), H * (r(i + 300) * 1.1 - 0.12), u * (0.07 + r(i + 50) * 0.18), i % 6 ? "#fff" : GOLD));
        o.globalAlpha = 1;
      });
      // slow light, like breath on glass
      for (let i = 0; i < 4; i++)
        glow(
          g,
          W * (0.5 + 0.5 * Math.sin(sm * 0.07 * (i + 1) + i * 2)),
          H * (0.4 + 0.3 * Math.cos(sm * 0.06 * (i + 2) + i)),
          u * (50 + i * 12),
          ["#7a5aff", "#ff7ab0", "#4ac0ff", "#ffb06a"][i],
          0.13 * m,
        );
    },
    lake = (g, P, y, col = GOLD) => {
      // the drawing repeats, broken, in the water
      let l = g.createLinearGradient(0, y, 0, H * 1.1);
      (l.addColorStop(0, "rgba(10,8,34,.55)"),
        l.addColorStop(1, "rgba(6,4,22,.9)"),
        (g.fillStyle = l),
        g.fillRect(-W * 0.2, y, W * 1.4, H));
      (g.save(),
        g.beginPath(),
        g.rect(-W * 0.2, y, W * 1.4, H),
        g.clip(),
        (g.globalAlpha = 0.34),
        trace(
          g,
          P.map(([p, q], j) => [p + Math.sin(q * 0.09 + sm * 2 + j * 0.2) * u * 1.4, 2 * y - q]),
          col,
          u * 0.5,
        ),
        g.restore());
      for (let i = 0; i < 16; i++) {
        let yy = y + Math.pow(r(i), 1.6) * (H - y) * 1.1 + u,
          w = u * (6 + r(i + 4) * 30);
        box(g, W * ((((r(i + 8) + sm * 0.006 * (i % 2 ? 1 : -1)) % 1) + 1) % 1) - w / 2, yy, w, u * 0.18, 0, "rgba(255,236,200,.22)");
      }
    },
    moth = (g, m) => {
      for (let i = 0; i < m; i++) {
        let k = (sm * 0.03 * (1 + r(i)) + r(i + 9)) % 1;
        soft(
          g,
          W * (r(i + 20) + Math.sin(sm * 0.5 + i) * 0.04),
          H * (1.05 - k * 1.1),
          u * (0.5 + r(i) * 1.1),
          "255,220,160",
          Math.sin(k * Math.PI) * 0.8,
        );
      }
    };
  const love = (g, s) => {
    night(g, "#1a0a34", "#5a1f5a", "#e07a7a", 1.4);
    // two lines this time. They come from opposite sides, wind around each other and become two people
    let k = eIO(seg(k0, 0, 0.55)),
      A = sample("hold"),
      Y = H * 0.56;
    [-1, 1].forEach((sd) => {
      let P = [];
      for (let i = 0; i <= 150; i++) {
        let q = i / 150,
          x = W * (0.5 + sd * (0.62 - q * 1.24)),
          am = u * (8 + 13 * Math.sin(q * Math.PI)) * (1 - k * 0.5);
        P.push([x, Y + Math.sin(q * 15 + sm * 0.9 + (sd > 0 ? Math.PI : 0)) * am + n1(i * 0.1 + sm + sd * 9) * u]);
      }
      ink(g, P, sd > 0 ? "#ff9ab8" : "#9ad0ff", u * 0.5, 1);
    });
    k > 0.02 &&
      ink(
        g,
        A.map(([p, q], j) => [
          W * 0.5 + p * u * 0.92 + n1(j * 0.13 + sm * 0.7) * u * 0.8 * (2 - k),
          H * 0.5 + q * u * 0.92 + n1(j * 0.11 + 40 + sm * 0.6) * u * 0.8 * (2 - k),
        ]),
        GOLD,
        u * 0.7,
        k,
      );
    // hearts drawn in one go, none of them quite symmetrical
    for (let i = 0; i < 11; i++) {
      let q = (sm * 0.07 * (0.8 + r(i)) + r(i + 5)) % 1,
        z = u * (0.07 + r(i) * 0.09);
      at(
        g,
        W * (0.05 + r(i + 11) * 0.9) + Math.sin(sm * 0.8 + i) * u * 3,
        H * (1.05 - q * 1.15),
        Math.sin(sm + i) * 0.2,
        [z * (0.9 + r(i + 2) * 0.25), z],
        () => (
          (g.globalAlpha = Math.sin(q * Math.PI)),
          shape(
            g,
            "M4 50C-20 26 -52 8 -48 -20C-44 -44 -12 -46 0 -18C10 -48 46 -46 50 -18C52 10 24 30 0 46",
            null,
            rgba("#ff9ab8", 0.3),
            16,
          ),
          shape(g, "M4 50C-20 26 -52 8 -48 -20C-44 -44 -12 -46 0 -18C10 -48 46 -46 50 -18C52 10 24 30 0 46", null, "#ffd0dc", 4)
        ),
      );
    }
    ((g.globalAlpha = 1), soft(g, W * 0.5, H * 0.48, u * (34 + beat * 10), "255,190,160", 0.3 + beat * 0.2 + k * 0.2), moth(g, 40));
  };
  return {
    font: '"Caveat", "Bradley Hand", cursive',
    dark: "#140a2a",
    paper: "#fff6e4",
    fps: 30,
    veil: "#0a0620",
    st: { mode: "neon", map: () => GOLD, w: 1.9, body: "rgba(20,10,42,.3)", core: "#fff" },
    card: "neon",
    wipe: "fade",
    fade: "#fff0d0",
    per: 32,
    cam: [
      [1.03, 1.12, 0, 0, 0],
      [1.13, 1.05, 0.02, 0.01, 0.008],
      [1.05, 1.14, -0.02, 0, -0.008],
    ],
    secs: [
      { id: "station", at: 0, a: "#ffb06a", b: "#ffe2ae", veil: 0.12 },
      {
        id: "swing",
        at: 33.5,
        on: /put you up/i,
        a: "#ff8ab0",
        b: "#ffe2ae",
        who: "ONE LINE",
        tag: "never lifted from the page",
        icon: "heart",
        veil: 0.14,
      },
      {
        id: "circles",
        at: 83,
        on: /messin/i,
        a: "#8ab0ff",
        b: "#ffe2ae",
        who: "IN CIRCLES",
        tag: "around and around and around",
        icon: "vinyl",
        veil: 0.16,
      },
      { id: "burn", at: 100.4, on: /soul is burnin/i, a: "#ff7a4a", b: "#ffe2ae", logo: !0, veil: 0.14, bounce: 0.012 },
      { id: "love", at: 117, on: /^\W*ah, ah/i, a: "#ff8ab0", b: "#ffe2ae", veil: 0.14, bounce: 0.02, wipe: "iris" },
      { id: "outro", at: 153.6, on: /want me to go/i, a: "#ffb06a", b: "#ffe2ae", veil: 0.1, bounce: 0.003 },
    ],
    words: [
      ["go", "leave"],
      ["put up", "swing_up"],
      ["down", "swing_dn"],
      ["dress", "bow", "pop", { size: 30 }],
      ["us", "ringpair"],
      ["trust", "ring", "pop"],
      ["party", "partyhat", "sit"],
      ["lust", "rose", "pair"],
      ["find", "compass", "pop", { size: 30 }],
      ["ecstasy lime", "lemon", "rain", { size: 13 }],
      ["perfectly", "perfect"],
      ["imperfect", "wobble"],
      ["soul", "ghost", "pop", { size: 32 }],
      ["sorry", "rose", "row"],
      ["worried", "clock", "orbit"],
      ["angels", "wings", "big", { al: 0.75 }],
      ["hurry", "clock", "row"],
      ["mind", "brain", "pop"],
      ["round circles", "round"],
      ["understand", "lock", "pop"],
      ["alright", "sun", "pop"],
      ["stab back", "knife", "cross", { size: 26 }],
      ["burnin", "flame", "row"],
      ["turnin", "round"],
      ["hurts hurt", "bandaid", "stamp"],
      ["alone", "moon", "pop", { size: 32 }],
      ["love", "heartline"],
    ],
    fx: {
      leave(el, b) {
        // the word drifts off with the bird
        if (!ready("lv", 4)) return;
        add(3.4, (g, k, q) => {
          for (let i = 0; i < 5; i++) {
            let p = seg(q, i * 0.18, 2.6 + i * 0.18),
              f = Math.sin(q * 8 + i) * 14;
            p > 0 &&
              p < 1 &&
              at(
                g,
                b.x + p * W * 0.5 + i * u * 4,
                b.y - b.h * 0.4 - Math.sin(p * 1.5) * H * 0.42 - i * u * 2,
                -0.2,
                u * (0.2 - p * 0.1),
                () => (
                  (g.globalAlpha = 1 - p),
                  shape(g, `M-44 ${-f}C-28 ${-16 - f * 0.3} -10 -6 0 6C10 -6 28 ${-16 - f * 0.3} 44 ${-f}`, null, rgba(GOLD, 0.35), 14),
                  shape(g, `M-44 ${-f}C-28 ${-16 - f * 0.3} -10 -6 0 6C10 -6 28 ${-16 - f * 0.3} 44 ${-f}`, null, "#fff", 4.4)
                ),
              );
          }
        });
      },
      swing_up(el) {
        el.animate(
          [
            { transform: "none" },
            { transform: "translateY(-.6em) rotate(-5deg)", offset: 0.4, easing: "ease-in-out" },
            { transform: "none" },
          ],
          { duration: 1500, easing: "ease-in-out" },
        );
      },
      swing_dn(el) {
        el.animate(
          [
            { transform: "none" },
            { transform: "translateY(.6em) rotate(5deg)", offset: 0.4, easing: "ease-in-out" },
            { transform: "none" },
          ],
          { duration: 1500, easing: "ease-in-out" },
        );
      },
      ringpair(el, b) {
        add(2, (g, k, q) => {
          let y = free(u * 30).y,
            gp = mix(26, 7, eIO(seg(q, 0, 0.7))) * u,
            o = 1 - seg(k, 0.8, 1);
          ["#ff9ab8", "#9ad0ff"].forEach((c, i) =>
            [
              [2.6, 0.2],
              [0.8, 0.9],
            ].forEach(([w, a]) => hoop(g, W / 2 + (i ? 1 : -1) * gp, y, u * 11, rgba(c, a * o), u * w)),
          );
        });
      },
      perfect(el) {
        add(2, (g, k, q) => {
          // a careful circle round the word
          let c = rect(el),
            p = eIO(seg(q, 0, 0.8)),
            P = [];
          for (let i = 0; i <= 80; i++)
            P.push([c.x + Math.cos((i / 80) * TAU - 2.2) * c.w * 0.64, c.y + Math.sin((i / 80) * TAU - 2.2) * c.h * 0.7]);
          ((g.globalAlpha = 1 - seg(k, 0.8, 1)), ink(g, P, GOLD, u * 0.5, p), (g.globalAlpha = 1));
        });
      },
      wobble(el) {
        el.querySelectorAll(".l").forEach((l, i) =>
          l.animate(
            [
              { transform: "none" },
              { transform: `translateY(${(r(i + n) - 0.5) * 0.7}em) rotate(${(r(i + n + 3) - 0.5) * 50}deg)`, offset: 0.3 },
              {
                transform: `translateY(${(r(i + n + 7) - 0.5) * 0.3}em) rotate(${(r(i + n + 5) - 0.5) * 24}deg)`,
                offset: 0.8,
              },
              { transform: "none" },
            ],
            { duration: 1800, easing: "ease-in-out" },
          ),
        );
        add(2, (g, k, q) => {
          // the same circle, by a hand that shakes
          let c = rect(el),
            P = [];
          for (let i = 0; i <= 90; i++)
            P.push([
              c.x + Math.cos((i / 82) * TAU - 2.2) * (c.w * 0.66 + n1(i * 0.4) * u * 6),
              c.y + Math.sin((i / 82) * TAU - 2.2) * (c.h * 0.74 + n1(i * 0.37 + 9) * u * 6),
            ]);
          ((g.globalAlpha = 1 - seg(k, 0.8, 1)), ink(g, P, "#ff9ab8", u * 0.5, eIO(seg(q, 0, 0.9))), (g.globalAlpha = 1));
        });
      },
      round(el) {
        (el.animate([{ transform: "none" }, { transform: "rotate(360deg)" }], {
          duration: 1500,
          easing: "cubic-bezier(.4,0,.2,1)",
        }),
          add(
            2.2,
            (g, k, q) => {
              let c = rect(el),
                P = [];
              for (let i = 0; i <= 130; i++)
                P.push([c.x + Math.cos(i * 0.17 + q) * (u * 8 + i * u * 0.36), c.y + Math.sin(i * 0.17 + q) * (u * 5 + i * u * 0.22)]);
              ((g.globalAlpha = 1 - seg(k, 0.75, 1)), ink(g, P, "#9ad0ff", u * 0.45, eIO(seg(q, 0, 1.3))), (g.globalAlpha = 1));
            },
            0,
          ));
      },
      heartline(el, b) {
        if (!ready("hl", 1.6)) return;
        hit(0.04);
        add(2.4, (g, k, q) => {
          let c = rect(el),
            s = Math.max(c.w * 0.62, u * 22),
            P = sample("heart")
              .slice(70, 206)
              .map(([x, y], j) => [c.x + (x / 50) * s + n1(j * 0.2 + sm) * u * 0.8, c.y + ((y + 4) / 50) * s * 0.8]);
          ((g.globalAlpha = 1 - seg(k, 0.75, 1)),
            ink(g, P, "#ff9ab8", u * 0.6 * (1 + beat * 0.6), eIO(seg(q, 0, 0.9))),
            (g.globalAlpha = 1));
        });
      },
    },
    scene: {
      station(g) {
        night(g, "#0a0826", "#2a1a5a", "#8a4a8a");
        let P = line(g, ["flat", "train", "wave", "bird", "moon", "sit"], { y: H * 0.46, per: 8 });
        (lake(g, P, H * 0.84), moth(g, 26));
      },
      swing(g, s) {
        // up, then down, then up
        let y = H * (0.5 + 0.07 * Math.sin(bt * Math.PI * 0.25)),
          v = Math.floor(k0 * 3);
        night(
          g,
          ["#0f0a34", "#160a3a", "#1a0a30"][v] || "#1a0a30",
          ["#4a2a7a", "#7a2a7a", "#8a2a5a"][v] || "#8a2a5a",
          ["#e08a9a", "#ffa07a", "#ffb87a"][v] || "#ffb87a",
          1.2,
        );
        let P = line(g, ["dress", "heart", "faces", "wine", "star", "angel", "house", "hold"], { y, per: 8 });
        (lake(g, P, H * 0.88), moth(g, 30));
      },
      circles(g) {
        night(g, "#060a26", "#1a2a6a", "#5a5aa8");
        // rings that never quite close
        for (let i = 0; i < 13; i++) {
          let P = [],
            R = u * (9 + i * 7.5),
            a0 = sm * (0.5 - i * 0.03) * (i % 2 ? 1 : -1) + i;
          for (let j = 0; j <= 80; j++) {
            let a = a0 + (j / 80) * TAU * (0.72 + 0.22 * Math.sin(sm * 0.4 + i));
            P.push([
              W * 0.5 + Math.cos(a) * (R * 1.3 + n1(j * 0.12 + i * 9) * u * 2),
              H * 0.5 + Math.sin(a) * (R * 0.92 + n1(j * 0.12 + i * 9 + 50) * u * 2),
            ]);
          }
          ((g.globalAlpha = 0.75 - i * 0.045),
            trace(g, P, rgba(["#9ad0ff", GOLD, "#ff9ab8"][i % 3], 0.18), u * 1.9),
            trace(g, P, ["#9ad0ff", GOLD, "#ff9ab8"][i % 3], u * 0.36),
            dot(g, ...P[80], u * 0.8, "#fff"));
        }
        ((g.globalAlpha = 1), line(g, ["loops", "back", "faces", "loops"], { y: H * 0.5, per: 16, s: u * 0.8 }), moth(g, 20));
      },
      burn(g) {
        night(g, "#16061a", "#6a1a2a", "#ff8a4a", 1.5);
        // the line catches fire and still holds its shape
        let P = line(g, ["flame", "heart", "sit", "hold"], { y: H * 0.5, per: 8, col: "#ffb06a", wob: 2.2 });
        (g.save(), (g.globalCompositeOperation = "lighter"));
        for (let i = 0; i < 70; i++) {
          let j = Math.floor(r(i + 3) * N),
            k = (sm * (0.6 + r(i) * 0.7) + r(i + 9)) % 1,
            [x, y] = P[j];
          soft(
            g,
            x + Math.sin(k * 6 + i) * u * 2,
            y - k * u * 22,
            u * (3.4 - k * 2.6),
            k < 0.35 ? "255,226,140" : "255,110,50",
            (1 - k) * 0.85,
          );
        }
        (g.restore(), lake(g, P, H * 0.88, "#ffb06a"), moth(g, 60));
      },
      love,
      outro(g) {
        // morning. Credits for the whole record go up the right-hand side
        let k = seg(k0, 0, 1);
        night(g, blend("#0a0826", "#4a6ab0", k), blend("#2a1a5a", "#ffb0a0", k), blend("#8a4a8a", "#ffe6b0", k), 1 - k * 0.6);
        (glow(g, W * 0.3, H * (0.95 - k * 0.4), u * 70, "#fff0c0", 0.25 + k * 0.45),
          dot(g, W * 0.3, H * (1.02 - k * 0.42), u * 10, `rgba(255,248,224,${0.3 + k * 0.6})`));
        let P = line(g, ["sit", "hands", "train", "bird", "flat"], {
          x: W * 0.5,
          y: H * 0.6,
          per: 14,
          col: k > 0.6 ? "#fff4d8" : GOLD,
        });
        (lake(g, P, H * 0.9), moth(g, 24));
        for (let i = 0; i < 6; i++) {
          let f = Math.sin(sm * 5 + i) * 12;
          at(g, W * (0.12 + i * 0.05 + k * 0.3), H * (0.5 - k * 0.3 - r(i) * 0.14), -0.1, u * 0.1, () =>
            shape(g, `M-44 ${-f}C-28 ${-16 - f * 0.3} -10 -6 0 6C10 -6 28 ${-16 - f * 0.3} 44 ${-f}`, null, "#fff", 6),
          );
        }
      },
    },
    front: {
      outro(g) {
        let L = [
            ["DONNA 2", 2],
            ["Softwilly", 1.4],
            ["", 1],
            ...D2.map((d) => [d.name, 1.15]).reduce(
              (a, d, i) =>
                a.concat([d, [D2[i].cast.toLowerCase().replace(/(^|[\s&(.])([a-z\u00f8])/g, (m, a_, b) => a_ + b.toUpperCase()), 0.72]]),
              [],
            ),
            ["", 1],
            ["ETRNL Records, 2026", 0.9],
            ["", 1],
            ["thank you for listening", 1.3],
          ],
          tot = L.reduce((a, l) => a + l[1] * 7, 0) * u,
          y = H * 1.05 - seg(k0, 0.02, 0.97) * (tot + H * 0.62);
        (g.save(), g.beginPath(), g.rect(W * 0.62, H * 0.06, W * 0.38, H * 0.88), g.clip());
        L.forEach(([s, z]) => {
          y += z * u * 7;
          let e = Math.min(1, Math.max(0, Math.min((y - H * 0.08) / (u * 12), (H * 0.94 - y) / (u * 12))));
          e > 0 &&
            s &&
            txt(g, s, W * 0.945, y, u * 5 * z, {
              align: "right",
              fill: z < 0.8 ? "#ffe2ae" : "#fff",
              line: "rgba(20,10,42,.55)",
              lw: 0.12,
              al: e,
              max: W * 0.34,
            });
        });
        g.restore();
      },
    },
    stat: () => ["1", "unbroken line"],
    logo(g, q, d, out) {
      ((g.globalAlpha = 1 - out), night(g, "#16061a", "#5a1a4a", "#ff8a6a"), (g.globalAlpha = 1 - out));
      let px = Math.min(u * 34, W * 0.17),
        wr = (s, y, t0, wob) => {
          // written by hand, left to right
          g.font = `700 ${px}px ${F}`;
          let w = g.measureText(s).width,
            p = eIO(seg(q, t0, t0 + 0.6)),
            x = W / 2 - w / 2 + (wob ? u * 8 : -u * 8);
          (g.save(), g.beginPath(), g.rect(x - u * 4, y - px, w * p + u * 4, px * 2), g.clip());
          let cx = x;
          [...s].forEach((c, i) => {
            let cw = g.measureText(c).width,
              a = wob ? n1(i * 3.1 + 2) * 0.3 : 0,
              dy = wob ? n1(i * 2.3 + 8) * px * 0.2 : 0;
            (txt(g, c, cx + cw / 2, y + dy, px, {
              fill: "#fff",
              line: rgba(wob ? "#ff9ab8" : GOLD, 0.35),
              lw: 0.16,
              weight: 700,
              rot: a,
            }),
              txt(g, c, cx + cw / 2, y + dy, px, { fill: "#fff", line: null, weight: 700, rot: a }),
              (g.font = `700 ${px}px ${F}`),
              (cx += cw));
          });
          g.restore();
          p > 0 && p < 1 && (soft(g, x + w * p, y, u * 10, "255,226,170", 1), dot(g, x + w * p, y, u, "#fff"));
        };
      (wr("Perfectly", H * 0.4, 0.05, !1), wr("Imperfect", H * 0.64, 0.6, !0));
    },
  };
};
