// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// 1. DON'T ACT SURPRISED: a pop-art comic. Surprise party, breakup page, class of heads, coast road, title fight, moon heist
Songs.surprised = () => {
  const INK = "#17102b",
    PAL = ["#ff3f8e", "#25c8ff", "#ffe135", "#8b5cff", "#3fdc8a", "#ff8a1f"],
    face = (g, x, y, R, m, look, col, i = 0) =>
      at(g, x, y, Math.sin(sm * 3 + i) * 0.05, R / 50, () => {
        (dot(g, 0, 0, 54, INK),
          dot(g, 0, 0, 49, col),
          g.beginPath(),
          g.arc(0, 0, 49, 0.3, 2.2),
          (g.strokeStyle = "rgba(0,0,0,.18)"),
          (g.lineWidth = 9),
          g.stroke());
        [-1, 1].forEach(
          (s) => (
            dot(g, s * 17, -13 - m * 5, 13 + m * 5, INK),
            dot(g, s * 17, -13 - m * 5, 10.5 + m * 5, "#fff"),
            dot(g, s * 17 + look * 5, -12 - m * 5, 4.6, INK),
            trace(
              g,
              [
                [s * 8, -32 - m * 15],
                [s * 27, -34 - m * 11],
              ],
              INK,
              5,
            )
          ),
        );
        ((g.fillStyle = INK),
          g.beginPath(),
          g.ellipse(0, 21 + m * 3, 9 + m * 4, 3 + m * 15, 0, 0, TAU),
          g.fill(),
          m > 0.3 && ((g.fillStyle = "#ff5a7a"), g.beginPath(), g.ellipse(0, 28 + m * 9, 7, 5 * m, 0, 0, TAU), g.fill()));
      }),
    bang_ = (g, x, y, s, rot, a, b) =>
      at(
        g,
        x,
        y,
        rot,
        s,
        () => (
          shape(g, "M-13 -50H15L8 16H-6Z", a, INK, 5),
          shape(g, "M-13 -50H15L8 16H-6Z", a),
          g.beginPath(),
          g.ellipse(1, 36, 12, 11, 0, 0, TAU),
          (g.strokeStyle = INK),
          (g.lineWidth = 5),
          g.stroke(),
          (g.fillStyle = b),
          g.fill()
        ),
      ),
    bubble = (g, x, y, w, h, s, tail, fill = "#fff", col = INK) => {
      let tip = [
        [x + tail * w * 0.16, y + h * 0.3],
        [x + tail * w * 0.36, y + h * 0.95],
        [x + tail * w * 0.34, y + h * 0.3],
      ];
      (poly(g, tip, fill, INK, u * 1.6),
        box(g, x - w / 2 - u * 0.8, y - h / 2 - u * 0.8, w + u * 1.6, h + u * 1.6, h * 0.42, INK),
        box(g, x - w / 2, y - h / 2, w, h, h * 0.4, fill),
        poly(g, tip, fill),
        txt(g, s, x, y + u * 0.3, h * 0.44, { fill: col, line: null, max: w * 0.84 }));
    },
    jack = (g, x, y, s) => {
      // a jack-in-the-box that jumps every other bar
      let p = (bt % 8) / 8,
        j = p < 0.5 ? eBack(Math.min(1, p * 7)) : 1 - eIn(seg(p, 0.5, 0.62)),
        h = 26 + j * 74 + Math.sin(sm * 9) * 3 * j;
      at(g, x, y, 0, s, () => {
        let pts = [];
        for (let i = 0; i <= 40; i++) pts.push([Math.sin(i * 1.05) * 15, -20 - (i / 40) * h]);
        (trace(g, pts, INK, 9), trace(g, pts, "#dfe6ee", 4.5));
        at(
          g,
          0,
          -24 - h,
          Math.sin(sm * 9) * 0.2 * j,
          1,
          () => (
            shape(g, "M-30 -20C-46 -60 -20 -52 -8 -34C0 -60 8 -60 14 -34C26 -56 46 -52 30 -18Z", "#25c8ff", INK, 5),
            shape(g, "M-30 -20C-46 -60 -20 -52 -8 -34C0 -60 8 -60 14 -34C26 -56 46 -52 30 -18Z", "#25c8ff"),
            dot(g, -39, -50, 6, "#ffe135"),
            dot(g, 38, -50, 6, "#ffe135"),
            face(g, 0, 0, 30, j, Math.sin(sm * 2), "#ffe9d0")
          ),
        );
        (box(g, -43, -30, 86, 74, 6, INK),
          box(g, -39, -26, 78, 66, 3, "#8b5cff"),
          box(g, -39, -26, 78, 12, 3, "#ffe135"),
          txt(g, "?", 0, 14, 44, { fill: "#ffe135", line: INK }),
          at(g, 41, 8, sm * 6, 1, () => (box(g, -3, -22, 6, 24, 3, INK), dot(g, 0, -22, 7, "#ff3f8e"))));
        at(g, -39, -28, -1.9 * j - 0.1, 1, () => box(g, 0, -8, 78, 9, 2, "#6a3fe0"));
      });
    };
  const party = (g) => {
    let c = Math.floor(bt / 8) % 3,
      [A, B] = [
        ["#ff3f8e", "#ff6aa8"],
        ["#25c8ff", "#5fd8ff"],
        ["#8b5cff", "#a583ff"],
      ][c];
    (fillAll(g, A), fan(g, W / 2, H * 0.55, 14, B, sm * 0.12));
    big(g, "partyDots" + c, (o) => dots(o, INK, u * 2, (x, y) => Math.max(0, Math.hypot(x / W - 0.5, y / H - 0.5) * 1.5 - 0.55), 0.28));
    // paper streamers from both corners
    for (let i = 0; i < 8; i++) {
      let s = i % 2 ? 1 : -1,
        p = [];
      for (let j = 0; j <= 22; j++)
        p.push([
          W / 2 + s * (W * 0.54 - j * u * (2.4 + r(i) * 2.6)),
          -u * 4 + j * u * (1.4 + r(i + 5) * 2.4) + Math.sin(j * 0.9 + sm * 3 + i) * u * 2.4,
        ]);
      (trace(g, p, INK, u * 1.9), trace(g, p, PAL[(i + 2) % 6], u * 1.2));
    }
    for (let i = 0; i < 7; i++) {
      let k = (sm * (0.05 + r(i) * 0.05) + r(i + 9)) % 1;
      prop(
        g,
        "balloon",
        W * (0.05 + r(i + 20) * 0.9) + Math.sin(sm + i) * u * 3,
        H * (1.15 - k * 1.4),
        u * (17 + r(i) * 10),
        Math.sin(sm * 1.4 + i) * 0.14,
      );
    }
    [
      [0.1, 0.36, -0.22],
      [0.9, 0.3, 0.2],
    ].forEach(([x, y, a], i) =>
      bang_(
        g,
        W * x,
        H * y,
        u * 0.4 * (1 + beat * 0.13),
        a + Math.sin(sm * 4 + i) * 0.06,
        i ? "#ffe135" : "#fff",
        i ? "#ff3f8e" : "#ffe135",
      ),
    );
    // everybody at the party, astonished on the beat
    for (let l = 0; l < 2; l++)
      for (let i = 0; i < 9; i++) {
        let x = W * (-0.04 + (i + l * 0.5) * 0.13),
          hop = Math.abs(Math.sin((bt + i * 0.5 + l) * Math.PI * 0.5)) * u * 4;
        face(
          g,
          x,
          H * (0.93 + l * 0.09) - hop,
          u * (9.5 + l * 2.5),
          Math.min(1, beat * 1.2 + 0.12),
          W / 2 > x ? 0.8 : -0.8,
          l ? PAL[(i * 2 + 1) % 6] : blend(PAL[(i * 2 + 4) % 6], INK, 0.22),
          i + l * 9,
        );
        i % 3 === l && prop(g, "partyhat", x + u, H * (0.93 + l * 0.09) - hop - u * (12 + l * 3), u * 12, 0.12);
      }
    jack(g, W * 0.15, H * 0.94, u * 0.34);
  };
  const heads = (g, dy, big_) => {
    let el = nowEl(),
      lx = el ? rect(el).x : W / 2;
    for (let i = 0; i < 8; i++) {
      let x = W * (0.06 + i * 0.125);
      face(
        g,
        x,
        H * dy + (i % 2) * u * 5,
        u * big_,
        0.25 + beat * 0.4,
        Math.max(-1, Math.min(1, (lx - x) / (W * 0.3))),
        PAL[(i * 5 + 1) % 6],
        i,
      );
    }
  };
  return {
    font: '"Bangers", Impact, sans-serif',
    dark: INK,
    paper: "#fff7e0",
    st: { line: INK, w: 4 },
    card: "band",
    wipe: "slash",
    secs: [
      { id: "party", at: 0, a: "#ff3f8e", b: "#ffe135", veil: 0.12, bounce: 0.02 },
      {
        id: "over",
        at: 14.1,
        on: /over it/i,
        a: "#25c8ff",
        b: "#ff7ab0",
        who: "TRUSTT",
        tag: "SO OVER IT (NOT REALLY)",
        icon: "broken",
        wipe: "tear",
        veil: 0.1,
      },
      {
        id: "best",
        at: 41.4,
        on: /best out/i,
        a: "#ffe135",
        b: "#ff3f8e",
        who: "BEST OUT",
        tag: "EVERY HEAD TURNS",
        icon: "trophy",
        wipe: "blinds",
        veil: 0.14,
        per: 8,
      },
      {
        id: "party2",
        scene: "party",
        at: 52.9,
        on: /surprised/i,
        a: "#ff3f8e",
        b: "#25c8ff",
        logo: !0,
        drop: 1,
        wipe: "iris",
        veil: 0.12,
        bounce: 0.03,
        per: 8,
      },
      {
        id: "cruise",
        at: 68.3,
        on: /drop top/i,
        a: "#ff8a1f",
        b: "#ffe135",
        who: "GRUNK",
        tag: "CERTIFIED FRY COOK",
        icon: "chef",
        wipe: "slash",
        veil: 0.14,
      },
      {
        id: "ring",
        at: 95.7,
        on: /with? the funk/i,
        a: "#8b5cff",
        b: "#ffe135",
        who: "ISSBROKIE",
        tag: "ABOVE THE NET",
        icon: "glove",
        wipe: "doors",
        veil: 0.22,
        drop: 0.7,
      },
      {
        id: "heist",
        at: 137.3,
        on: /yeah,? donna/i,
        a: "#4a6bff",
        b: "#ffe9a6",
        who: "DONNA 2",
        tag: "STEAL THE MOON",
        icon: "rocket",
        wipe: "iris",
        veil: 0.1,
        tint: "#b8c8ff",
      },
    ],
    words: [
      ["surprised surprise suprised", "gasp"],
      ["knew know known", "eyes", "pop", { size: 20, every: 3 }],
      ["over", "broken", "pop", { every: 5 }],
      ["month months", "month"],
      ["joke jokes", "haha"],
      ["best", "trophy", "pop"],
      ["wow", "wow"],
      ["spend", "cash"],
      ["cheat code", "cheat"],
      ["stupid dumb fool", "partyhat", "sit"],
      ["student", "aplus"],
      ["bros", "hand", "row", { size: 18 }],
      ["drop top", "car", "cross", { size: 30 }],
      ["heater", "blaster", "pop"],
      ["caca smell", "fly", "orbit", { m: 7, size: 8 }],
      ["fatha father daddy", "crown", "sit"],
      ["frycook fry cook", "fryer"],
      ["dolla dollar signs", "cash"],
      ["photon beam", "beam"],
      ["ice cream", "icecream", "rain", { m: 14, size: 14 }],
      ["knife spleen", "slash"],
      ["team", "fist", "pair"],
      ["heavy", "barbell", "stamp", { wc: "wfall" }],
      ["sick", "virus", "orbit"],
      ["sketti", "pasta", "big", { size: 70 }],
      ["funk", "vinyl", "pop", { size: 32 }],
      ["pressure", "bolt", "burst"],
      ["skunk", "smoke", "row", { size: 24 }],
      ["dunked", "basketball", "toss", { size: 24 }],
      ["trunk", "truck", "cross", { size: 36 }],
      ["punk", "glove", "stamp", { size: 40 }],
      ["dump", "burger", "stamp"],
      ["booth", "mic", "big", { size: 80 }],
      ["coupe", "coupe", "cross"],
      ["troops", "star", "row", { m: 11 }],
      ["groupie", "camera", "row", { m: 5 }],
      ["suit", "suit", "pop", { size: 32 }],
      ["group", "fist", "row", { m: 7 }],
      ["chatting", "megaphone", "pop"],
      ["vest chest", "hoodie", "pop", { size: 32 }],
      ["stress", "brain", "pop"],
      ["competition", "trophy", "row", { m: 7 }],
      ["blessed", "halo", "sit", { lift: 0.55 }],
      ["net", "basketball", "toss", { size: 24 }],
      ["check", "receipt", "stamp"],
      ["forget", "ghost", "pop"],
      ["cassette", "cassette", "rain", { size: 16, m: 12 }],
      ["donna", "logo", "", { every: 25 }],
      ["moon", "hook"],
      ["gru", "rocket", "cross", { y: 0.3, rot: 1.57 }],
      ["cool", "snow", "burst"],
      ["trustt", "vinyl", "pop"],
      ["grunk", "fries", "rain", { size: 15, m: 14 }],
      ["issbrokie", "coin", "rain", { size: 10, m: 26 }],
      ["shtep shteppi", "glove", "pair", { size: 38 }],
    ],
    fx: {
      gasp(el, b) {
        (hit(0.09), cls(el, "wjump", 1300));
        add(1.4, (g, k, q, it) => {
          for (let i = 0; i < 9; i++) {
            let a = (i / 9) * TAU + r(it.s + i) * 0.4,
              d = eOut(seg(q, 0, 0.5)) * u * (24 + r(it.s + i + 5) * 14);
            bang_(
              g,
              b.x + Math.cos(a) * d * 1.7,
              b.y + Math.sin(a) * d,
              u * 0.17 * eBack(seg(q, i * 0.02, i * 0.02 + 0.25)) * (1 - seg(k, 0.75, 1)),
              a + Math.PI / 2,
              PAL[(i + it.s) % 6],
              "#fff",
            );
          }
        });
        ready("poppers", 6) &&
          add(2.6, (g, k, q, it) => {
            // two confetti cannons
            for (let i = 0; i < 90; i++) {
              let s = i % 2 ? 1 : -1,
                v = 0.5 + r(it.s + i) * 0.8,
                x = (s > 0 ? 0 : W) + s * W * v * 0.75 * eOut(seg(q, 0, 1.6)),
                y = H * 1.02 - H * (0.75 + r(it.s + i + 7) * 0.7) * eOut(seg(q, 0, 0.9)) + q * q * u * (9 + r(i) * 8);
              at(g, x, y, q * 7 * (r(i + 3) - 0.5) + i, [1, Math.cos(q * 9 + i)], () =>
                box(g, -u * 0.9, -u * 0.55, u * 1.8, u * 1.1, 0, PAL[i % 6]),
              );
            }
          });
      },
      month() {
        add(2.6, (g, k, q, it) => {
          // a month of calendar pages blows past
          for (let i = 0; i < 31; i++) {
            let p = seg(q, i * 0.04, i * 0.04 + 1.2);
            if (!p || p === 1) continue;
            at(
              g,
              W * (1.1 - p * 1.25),
              H * (0.12 + r(it.s + i) * 0.76) + Math.sin(p * 9 + i) * u * 6,
              Math.sin(p * 8 + i) * 0.5,
              u * 0.15,
              () => (
                box(g, -34, -40, 68, 80, 4, INK),
                box(g, -30, -36, 60, 72, 2, "#fff"),
                box(g, -30, -36, 60, 18, 0, "#ff3f8e"),
                txt(g, String(i + 1), 0, 12, 42, { fill: INK, line: null })
              ),
            );
          }
        });
      },
      haha(el, b) {
        cls(el, "wshake", 1300);
        add(1.9, (g, k, q, it) => {
          for (let i = 0; i < 10; i++) {
            let p = seg(q, i * 0.09, i * 0.09 + 1);
            p &&
              p < 1 &&
              txt(
                g,
                "HA!",
                W * (0.08 + r(it.s + i) * 0.84),
                H * (0.95 - p * 0.35 - r(it.s + i + 4) * 0.5),
                u * (6 + r(it.s + i + 8) * 9) * eBack(Math.min(1, p * 3)),
                { fill: PAL[i % 6], line: INK, lw: 0.1, rot: (r(it.s + i + 2) - 0.5) * 0.8, al: 1 - seg(p, 0.7, 1) },
              );
          }
        });
      },
      wow(el, b) {
        hit(0.12);
        add(1.5, (g, k, q, it) => {
          let s = eBack(seg(q, 0, 0.22)) * (1 - seg(q, 1.2, 1.5)),
            y = free(u * 34).y;
          (burst(g, W / 2, y, u * 27 * s, 15, 0.7, "#ffe135", INK, u * 1.6, it.s, q * 0.4),
            txt(g, "WOW!", W / 2, y, u * 18 * s, { fill: "#ff3f8e", line: INK, lw: 0.08, rot: -0.12 }));
        });
      },
      cheat(el, b) {
        if (!ready("cheat", 4)) return;
        let y = free(u * 13).y,
          L = ["\u2191", "\u2191", "\u2193", "\u2193", "\u2190", "\u2192", "\u2190", "\u2192", "B", "A"];
        add(2.6, (g, k, q) =>
          L.forEach((c, i) => {
            let p = eBack(seg(q, i * 0.09, i * 0.09 + 0.16)) * (1 - seg(q, 2.3, 2.6)),
              x = W / 2 + (i - 4.5) * u * 13;
            p > 0 &&
              at(
                g,
                x,
                y,
                0,
                u * 0.11 * p,
                () => (
                  box(g, -46, -40, 92, 92, 14, INK),
                  box(g, -41, -46, 82, 82, 12, i > 7 ? "#ff3f8e" : "#fff"),
                  txt(g, c, 0, -4, 58, {
                    fill: i > 7 ? "#fff" : INK,
                    line: null,
                    font: i > 7 ? F : "Arial, sans-serif",
                    weight: 900,
                  })
                ),
              );
          }),
        );
      },
      aplus() {
        (hit(0.1),
          add(2.2, (g, k, q) => {
            let y = free(u * 36).y,
              z = 3 - 2 * eIn(seg(q, 0, 0.14));
            at(
              g,
              W * 0.76,
              y,
              0.14,
              (u / 3) * (1 - seg(q, 1.9, 2.2)),
              () => (
                box(g, -40, -52, 80, 104, 2, INK),
                box(g, -37, -49, 74, 98, 1, "#fff"),
                [-30, -18, -6, 6, 18, 30, 42].forEach((l) => box(g, -30, l, 60, 1.6, 0, "#a8c8ff")),
                at(
                  g,
                  4,
                  0,
                  -0.2,
                  z,
                  () => (
                    txt(g, "A+", 0, 0, 58, { fill: "#e8203a", line: null, al: seg(q, 0, 0.1) }),
                    (g.globalAlpha = seg(q, 0.12, 0.2)),
                    g.beginPath(),
                    g.ellipse(0, 2, 40, 32, 0, 0, TAU),
                    (g.strokeStyle = "#e8203a"),
                    (g.lineWidth = 4),
                    g.stroke()
                  ),
                )
              ),
            );
          }));
      },
      fryer(el, b) {
        (Do.sit("chef", b, { el, size: 1 }), ready("fryer", 5) && Do.rain("fries", b, { size: 15, m: 12 }));
      },
      hook(el, b) {
        // a grappling hook goes for the moon
        ((mem.heist = 1), hit(0.1));
        D.secs[G.sec].id === "heist" || Do.pop("moon", b, { size: 38 });
      },
    },
    scene: {
      party,
      over(g) {
        // the page split by a zigzag, two people texting
        (fillAll(g, "#25c8ff"), big(g, "overL", (o) => dots(o, "#0f8fd0", u * 2.1, (x, y) => 0.3 + 0.4 * (y / H), 0.8)));
        let z = [];
        for (let i = 0; i <= 12; i++) z.push([W * (0.5 + (i % 2 ? 0.05 : -0.05)) + W * 0.1 * (0.5 - i / 12), H * (-0.1 + i * 0.1)]);
        (g.save(),
          poly(
            g,
            z.concat([
              [W * 1.2, H * 1.2],
              [W * 1.2, -H * 0.2],
            ]),
            "#ff7ab0",
          ),
          g.clip(),
          big(g, "overR", (o) => dots(o, "#e0407e", u * 2.1, (x, y) => 0.7 - 0.45 * (y / H), 0.8)),
          g.restore(),
          trace(g, z, INK, u * 3),
          trace(g, z, "#fff", u * 1.5));
        face(g, W * 0.15, H * 0.8, u * 22, 0.15 + 0.4 * beat, 1, "#ffe9d0", 1);
        face(g, W * 0.86, H * 0.8, u * 22, 0.1 + 0.5 * Math.abs(Math.sin(bt * 0.4)), -1, "#ffd0b0", 4);
        let L = ["I'M OVER IT", "...", "OK MAYBE NOT", "WYD"],
          R_ = ["SEE U IN A MONTH", "...", "IT WAS A JOKE", "LOL"],
          i = Math.floor(bt / 8) % 4,
          p = (bt % 8) / 8;
        (bubble(g, W * 0.21, H * 0.2, W * 0.27 * eBack(seg(p, 0, 0.12)), u * 12 * eBack(seg(p, 0, 0.12)), L[i], -1),
          p > 0.4 &&
            bubble(g, W * 0.79, H * 0.22, W * 0.27 * eBack(seg(p, 0.4, 0.52)), u * 12 * eBack(seg(p, 0.4, 0.52)), R_[i], 1, "#ffe135"));
        // the calendar keeps losing days
        let day = 1 + (Math.floor(bt / 4) % 31),
          f = (bt % 4) / 4;
        at(g, W * 0.5, H * 0.86, 0, u * 0.3, () => {
          (box(g, -44, -44, 88, 92, 5, INK),
            box(g, -40, -40, 80, 84, 3, "#fff"),
            box(g, -40, -40, 80, 20, 3, "#ff3f8e"),
            txt(g, String(day), 0, 14, 50, { fill: INK, line: null }));
          f < 0.5 &&
            at(
              g,
              f * 120,
              -f * f * 260 + f * 220,
              f * 4,
              1,
              () => (
                (g.globalAlpha = 1 - f * 2),
                box(g, -40, -40, 80, 84, 3, "#fff"),
                box(g, -40, -40, 80, 20, 3, "#ff3f8e"),
                txt(g, String(day - 1 || 31), 0, 14, 50, { fill: INK, line: null })
              ),
            );
        });
      },
      best(g) {
        let f = Math.floor(bt / 4) % 2;
        (fillAll(g, f ? "#ffe135" : "#ffd21a"), fan(g, W / 2, H * 0.46, 18, f ? "#ffd21a" : "#ffe135", -sm * 0.2));
        big(g, "bestDots", (o) => dots(o, "#ff8a1f", u * 2.2, (x, y) => Math.max(0, y / H - 0.35) * 0.9, 0.7));
        // giant medal behind the words
        at(
          g,
          W / 2,
          H * 0.4,
          Math.sin(sm) * 0.05,
          u * 0.62 * (1 + beat * 0.05),
          () => (
            burst(g, 0, 0, 62, 20, 0.84, "#ff3f8e", INK, 4, 0, sm * 0.3),
            dot(g, 0, 0, 44, INK),
            dot(g, 0, 0, 41, "#fff"),
            txt(g, "#1", 0, 2, 56, { fill: "#ff3f8e", line: INK, lw: 0.05 })
          ),
        );
        heads(g, 0.86, 13);
      },
      cruise(g) {
        sky(g, ["#ff3f8e", "#ff8a1f", "#ffe135"], 0, H * 0.62);
        let cx = W * 0.62,
          hy = H * 0.6;
        (fan(g, cx, hy, 16, "rgba(255,255,255,.22)", sm * 0.06), dot(g, cx, hy, u * 27, INK), dot(g, cx, hy, u * 26, "#fff3b0"));
        big(g, "crDots", (o) => dots(o, "#c4205e", u * 2, (x, y) => Math.max(0, 0.75 - y / (H * 0.5)), 0.5));
        (box(g, -W * 0.2, hy, W * 1.4, H * 0.12, 0, "#25a8e8"), box(g, -W * 0.2, hy - u * 0.5, W * 1.4, u, 0, INK));
        for (let i = 0; i < 16; i++)
          box(
            g,
            ((r(i) * 1.4 + sm * 0.02 * (1 + r(i + 4))) % 1.4) * W - W * 0.2,
            hy + u * (1.6 + r(i + 8) * 8),
            u * (4 + r(i) * 9),
            u * 0.6,
            u * 0.3,
            "#d8f6ff",
          );
        (box(g, -W * 0.2, H * 0.71, W * 1.4, H * 0.5, 0, INK),
          box(g, -W * 0.2, H * 0.72, W * 1.4, H * 0.5, 0, "#e8c48a"),
          box(g, -W * 0.2, H * 0.775, W * 1.4, H * 0.5, 0, INK),
          box(g, -W * 0.2, H * 0.785, W * 1.4, H * 0.5, 0, "#4a3f6a"));
        let sp = sm * W * 0.34;
        for (let i = 0; i < 9; i++) box(g, W * 1.2 - ((sp + i * W * 0.17) % (W * 1.5)), H * 0.885, W * 0.08, u * 1.5, 0, "#ffe135");
        // things going by: palms, and one very important restaurant
        for (let i = 0; i < 5; i++) {
          let x = W * 1.35 - ((sp * 0.72 + i * W * 0.36) % (W * 1.8));
          i === 2
            ? at(
                g,
                x,
                H * 0.74,
                0,
                u * 0.44,
                () => (
                  box(g, -3, -40, 6, 42, 0, INK),
                  box(g, -52, -78, 104, 42, 6, INK),
                  box(g, -48, -74, 96, 34, 4, "#e8302e"),
                  txt(g, "GRUNK'S", 0, -64, 17, { line: null, fill: "#ffe135" }),
                  txt(g, "FRY SHACK", 0, -49, 12, { line: null }),
                  prop(g, "fries", 60, -86, 40, 0.2)
                ),
              )
            : prop(g, "palm", x, H * 0.54, u * 42, Math.sin(sm * 2 + i) * 0.03);
        }
        // the drop top
        let by = Math.abs(Math.sin(sm * 13)) * u * 0.5;
        at(g, W * 0.3, H * 0.84 - by, -0.01, u * 0.95, () => {
          [
            ["#ffd0b0", -6],
            ["#e8a878", 12],
          ].forEach(
            ([c, x], i) => (
              dot(g, x, -21 - beat * 1.4, 7.6, INK),
              dot(g, x, -21 - beat * 1.4, 6.4, c),
              box(g, x - 7, -25 - beat * 1.4, 15, 4, 1, INK),
              i ||
                shape(
                  g,
                  `M${x - 8} ${-26 - beat * 1.4}C${x - 6} -36 ${x + 8} -36 ${x + 8} ${-26 - beat * 1.4}L${x + 15} ${-25 - beat * 1.4}Z`,
                  "#8b5cff",
                  INK,
                  1.4,
                )
            ),
          );
          prop(g, "car", 0, 0, 100);
        });
        for (let i = 0; i < 5; i++)
          prop(
            g,
            "note",
            W * 0.24 - ((sm * 0.3 + i / 5) % 1) * W * 0.26,
            H * 0.62 - Math.sin(sm * 3 + i) * u * 5 - ((sm * 0.3 + i / 5) % 1) * u * 16,
            u * 7,
            Math.sin(sm * 4 + i) * 0.3,
            { al: 1 - ((sm * 0.3 + i / 5) % 1) },
          );
      },
      ring(g) {
        sky(g, ["#1a0f3a", "#3a1a78", "#8b3fd0"]);
        big(g, "ringDots", (o) => dots(o, "#0f0824", u * 2, (x, y) => Math.max(0, 0.95 - y / (H * 0.55)), 0.55));
        // a dark crowd with flashbulbs
        for (let l = 0; l < 3; l++)
          for (let i = 0; i < 26; i++)
            dot(
              g,
              W * (-0.06 + (i + (l % 2) / 2) * 0.045),
              H * (0.5 + l * 0.055) - Math.abs(Math.sin(bt * 1.57 + i + l)) * u * 1.4,
              u * 3.6,
              ["#1b1038", "#241447", "#2f1a5c"][l],
            );
        for (let i = 0; i < 7; i++) {
          let j = Math.floor(sm * 5 + r(i) * 9) * 13 + i,
            k = (sm * 5 + r(i) * 9) % 1;
          r(j) > 0.55 &&
            ((g.globalAlpha = 1 - k),
            at(g, W * r(j + 1), H * (0.46 + r(j + 2) * 0.14), 0, u * 0.5 * (1 - k * 0.5), () =>
              shape(g, "M0 -10Q1 -1 10 0Q1 1 0 10Q-1 1 -10 0Q-1 -1 0 -10Z", "#fff"),
            ),
            (g.globalAlpha = 1));
        }
        [-1, 1].forEach(
          (s, i) => (
            (g.globalAlpha = 0.2),
            poly(
              g,
              [
                [W / 2 + s * W * 0.34, -u * 9],
                [W / 2 + s * W * 0.3, -u * 9],
                [W / 2 + Math.sin(sm * 0.9 + i * 2) * W * 0.4 - W * 0.13, H * 0.9],
                [W / 2 + Math.sin(sm * 0.9 + i * 2) * W * 0.4 + W * 0.13, H * 0.9],
              ],
              i ? "#ffe135" : "#ff7ab0",
            ),
            (g.globalAlpha = 1)
          ),
        );
        // canvas, posts and ropes
        (poly(
          g,
          [
            [W * 0.08, H * 0.7],
            [W * 0.92, H * 0.7],
            [W * 1.14, H * 1.14],
            [-W * 0.14, H * 1.14],
          ],
          "#f4efff",
          INK,
          u,
        ),
          txt(g, "D2", W / 2, H * 0.88, u * 24, { fill: "rgba(139,92,255,.35)", line: null, sx: 2 }));
        [0, 1, 2].forEach((i) => {
          let y = H * (0.5 + i * 0.075),
            s = Math.sin(sm * 11) * u * 0.8 * beat,
            c = ["#ff3f8e", "#fff", "#25c8ff"][i];
          [
            [INK, 2.2],
            [c, 1.3],
          ].forEach(
            ([k, w]) => (
              g.beginPath(),
              g.moveTo(W * 0.08, y),
              g.quadraticCurveTo(W / 2, y + u * 1.6 + s, W * 0.92, y),
              (g.strokeStyle = k),
              (g.lineWidth = u * w),
              g.stroke()
            ),
          );
        });
        [0.08, 0.92].forEach(
          (x, i) => (
            box(g, W * x - u * 2.2, H * 0.44, u * 4.4, H * 0.34, u, INK),
            box(g, W * x - u * 1.6, H * 0.45, u * 3.2, H * 0.32, u * 0.6, i ? "#25c8ff" : "#ff3f8e")
          ),
        );
        // two gloves sparring on the beat
        let p = Math.max(0, 1 - (bt % 2) * 2.4),
          s = Math.floor(bt / 2) % 2 ? 1 : -1;
        (prop(g, "glove", W * 0.13 + (s > 0 ? p * u * 14 : 0), H * 0.8, u * 30, 0.5),
          prop(g, "glove", W * 0.87 - (s < 0 ? p * u * 14 : 0), H * 0.8, u * 30, -0.5, { flip: !0 }));
      },
      heist(g) {
        sky(g, ["#120a3a", "#2a1a78", "#4a3fc0"]);
        for (let i = 0; i < 80; i++)
          ((g.globalAlpha = 0.3 + 0.6 * Math.abs(Math.sin(sm * 1.4 + i))),
            at(g, W * (r(i) * 1.2 - 0.1), H * r(i + 90) * 0.85, 0, u * (0.05 + r(i + 40) * 0.09), () =>
              shape(g, "M0 -10Q1 -1 10 0Q1 1 0 10Q-1 1 -10 0Q-1 -1 0 -10Z", "#fff"),
            ));
        g.globalAlpha = 1;
        // the moon, a little smaller every line
        let k = eIO(seg(k0, 0.12, 0.92)),
          R = u * mix(38, 7, k),
          mx = mix(W * 0.5, W * 0.84, k),
          my = mix(H * 0.4, H * 0.2, k) + Math.sin(sm * 7) * u * 0.5 * (k > 0 && k < 1),
          rx = mix(W * 1.15, W * 0.93, seg(k0, 0, 0.12)) + k * W * 0.16,
          ry = mix(H * 0.5, H * 0.3, k) - k * u * 20;
        (glow(g, mx, my, R * 2.4, "#ffe9a6", 0.45), dot(g, mx, my, R + u * 0.9, INK), dot(g, mx, my, R, "#ffe9a6"));
        [
          [-0.36, -0.3, 0.2],
          [0.3, 0.1, 0.26],
          [-0.2, 0.42, 0.15],
          [0.12, -0.52, 0.12],
          [0.55, -0.32, 0.1],
        ].forEach(
          ([x, y, s]) => (
            dot(g, mx + x * R, my + y * R, s * R, "#e6c46a"),
            dot(g, mx + x * R + s * R * 0.16, my + y * R + s * R * 0.16, s * R * 0.8, "#f4d684")
          ),
        );
        // ropes round it, towed by a rocket
        if (k0 > 0.1) {
          [0, 1, 2].forEach(
            (i) => (
              g.beginPath(),
              g.ellipse(mx, my, R, R * (0.25 + i * 0.25), 0.5 - i * 0.5, 0, Math.PI),
              (g.strokeStyle = INK),
              (g.lineWidth = u * 0.9),
              g.stroke(),
              (g.strokeStyle = "#ffb11c"),
              (g.lineWidth = u * 0.5),
              g.stroke()
            ),
          );
          (trace(
            g,
            [
              [mx + R * 0.7, my],
              [(mx + rx) / 2, (my + ry) / 2 + u * 3 * Math.sin(sm * 9)],
              [rx, ry],
            ],
            INK,
            u,
          ),
            trace(
              g,
              [
                [mx + R * 0.7, my],
                [(mx + rx) / 2, (my + ry) / 2 + u * 3 * Math.sin(sm * 9)],
                [rx, ry],
              ],
              "#ffb11c",
              u * 0.5,
            ));
        }
        prop(g, "rocket", rx, ry + Math.sin(sm * 5) * u, u * 34, 1.1 + Math.sin(sm * 3) * 0.05);
        for (let i = 0; i < 9; i++) {
          let p = (sm * 1.4 + i / 9) % 1;
          puff(g, rx - u * (14 + p * 22), ry + u * (7 + p * 12), u * (2 + p * 7), "255,255,255", "255,190,120", 0.8 * (1 - p));
        }
        // sleeping town
        big(g, "town", (o) => {
          for (let i = 0; i < 26; i++) {
            let w = u * (8 + r(i) * 9),
              h = u * (9 + r(i + 30) * 20),
              x = -W * 0.12 + i * W * 0.05;
            (box(o, x, H * 0.97 - h, w, H, 0, INK),
              [0, 1, 2, 3].forEach(
                (j) =>
                  r(i * 4 + j) > 0.6 &&
                  box(o, x + u * (1.4 + (j % 2) * 3), H * 0.97 - h + u * (2 + Math.floor(j / 2) * 4), u * 1.6, u * 2.2, 0, "#ffe135"),
              ));
          }
        });
        k0 > 0.94 &&
          at(
            g,
            W * 0.5,
            H * 0.36,
            -0.06,
            eBack(seg(k0, 0.94, 0.965)),
            () => (
              box(g, -u * 26, -u * 8, u * 52, u * 16, 0, "#fff7e0"),
              txt(g, "I.O.U. ONE MOON", 0, 0, u * 8, { fill: INK, line: null })
            ),
          );
      },
    },
    front: {
      ring(g) {
        // the scoreboard
        let q = eOut(seg(q0, 1.8, 2.4)),
          y = u * 9 - (1 - q) * u * 20,
          hp = 1 - k0;
        (box(g, W * 0.5 - u * 9, y - u * 5, u * 18, u * 10, u, INK),
          txt(g, "ROUND", W / 2, y - u * 2.2, u * 3, { line: null, fill: "#ffe135" }),
          txt(g, String(Math.min(12, 1 + Math.floor(k0 * 12))), W / 2, y + u * 1.8, u * 5.6, { line: null }));
        [
          [-1, "SHTEP", 1, "#3fdc8a"],
          [1, "EVERYBODY ELSE", hp, hp < 0.35 ? "#ff3f5e" : "#ffe135"],
        ].forEach(([s, nm, v, c]) => {
          let w = W * 0.26,
            x = s < 0 ? W / 2 - u * 11 - w : W / 2 + u * 11;
          (box(g, x - u * 0.6, y - u * 3.4, w + u * 1.2, u * 4.4, 0, INK),
            box(g, s < 0 ? x + w * (1 - v) : x, y - u * 2.8, w * v, u * 3.2, 0, c),
            txt(g, nm, s < 0 ? x : x + w, y + u * 3.4, u * 3.6, { align: s < 0 ? "left" : "right", line: INK, lw: 0.1 }));
        });
      },
      heist(g) {
        let k = eIO(seg(k0, 0.12, 0.92));
        (mono(g, "MOON STOLEN", W * 0.5, H * 0.075, u * 2.2, "#fff", "center"),
          box(g, W * 0.38, H * 0.1, W * 0.24, u * 2.2, u, INK),
          box(g, W * 0.38 + u * 0.4, H * 0.1 + u * 0.4, Math.max(u * 1.4, (W * 0.24 - u * 0.8) * k), u * 1.4, u * 0.7, "#ffe135"),
          mono(g, Math.round(k * 100) + "%", W * 0.63, H * 0.1 + u * 1.1, u * 2.2, "#ffe135"));
      },
    },
    stat: () => [Math.round(k0 * 100) + "%", "moon stolen"],
    logo(g, q, d, out) {
      let f = Math.floor(t * 7) % 2;
      ((g.globalAlpha = 1 - out), fillAll(g, "#25c8ff"), fan(g, W / 2, H / 2, 16, "#5fd8ff", sm * 0.5, 1 - out), (g.globalAlpha = 1 - out));
      burst(g, W / 2, H / 2, Math.min(W * 0.4, u * 74) * eBack(seg(q, 0, 0.2)), 19, 0.76, "#ffe135", INK, u * 2.4, f * 40, q * 0.2);
      txt(g, "DON'T ACT", W / 2, H * 0.3, u * 19 * eBack(seg(q, 0.02, 0.2)), { rot: -0.08, line: INK, lw: 0.1 });
      let w = "SURPRISED!",
        px = Math.min(u * 38, W * 0.17);
      ((g.font = `400 ${px}px ${F}`),
        [...w].reduce(
          (x, c, i) => {
            let cw = g.measureText(c).width,
              p = eBack(seg(q, 0.12 + i * 0.03, 0.3 + i * 0.03)),
              y = H * 0.58 - Math.sin(Math.min(1, seg(q, 0.12 + i * 0.03, 0.6 + i * 0.03)) * Math.PI) * u * 9;
            p > 0 &&
              ([5, 4, 3, 2, 1].forEach((j) =>
                txt(g, c, x + cw / 2 + j * u * 0.5, y + j * u * 0.55, px * p, { fill: "#8a0f4a", line: INK, lw: 0.06 }),
              ),
              txt(g, c, x + cw / 2, y, px * p, { fill: "#ff3f8e", line: "#fff", lw: 0.035, rot: (i % 2 ? 1 : -1) * 0.05 }));
            return x + cw;
          },
          W / 2 - g.measureText(w).width / 2,
        ));
    },
  };
};
