// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// 10. PIECES: layers of cut paper with real shadows. A jigsaw couple, a paper Halloween, a heart mended with gold, a pop-up war
Songs.pieces = () => {
  const PLUM = "#2c1240",
    CRM = "#fff4e2",
    // everything is a sheet of paper: a soft shadow under it, a pale cut edge on top
    sheet = (g, fn, d_ = 1, al = 0.42) => {
      (g.save(),
        (g.shadowColor = `rgba(24,6,40,${al})`),
        (g.shadowBlur = u * 2.2 * d_),
        (g.shadowOffsetY = u * 1.1 * d_ * (g.getTransform().a || 1) ** 0),
        fn(g),
        g.restore());
    },
    hill = (g, y, amp, m, seed, col, sp = 0) => {
      let p = [[-W * 0.2, H * 1.3]];
      for (let i = 0; i <= 40; i++) {
        let x = i / 40;
        p.push([W * (x * 1.4 - 0.2), y + Math.sin(x * m + seed + sm * sp) * amp + Math.sin(x * m * 2.3 + seed * 2) * amp * 0.3]);
      }
      p.push([W * 1.2, H * 1.3]);
      (sheet(g, () => poly(g, p, col)), trace(g, p.slice(1, -1), "rgba(255,255,255,.35)", u * 0.3));
    },
    JIG = (a, b, c, d_) => {
      // a jigsaw piece 100 wide. Each side: 1 knob out, -1 knob in, 0 flat
      let sd = [
          [a, 0],
          [b, 90],
          [c, 180],
          [d_, 270],
        ],
        s = "M-50 -50";
      const T_ = {
          1: [
            [-10, 0],
            [-20, -8, -18, -26, 0, -26],
            [18, -26, 20, -8, 10, 0],
            [50, 0],
          ],
          "-1": [
            [-10, 0],
            [-20, 8, -18, 26, 0, 26],
            [18, 26, 20, 8, 10, 0],
            [50, 0],
          ],
        },
        rot = (x, y, q) => (q === 0 ? [x, y - 50] : q === 90 ? [50 - y, x] : q === 180 ? [-x, 50 - y] : [y - 50, -x]);
      sd.forEach(([k, q]) => {
        if (!k) return (s += "L" + rot(50, 0, q).join(" "));
        T_[k].forEach((p) => {
          let o = [];
          for (let i = 0; i < p.length; i += 2) o.push(rot(p[i], p[i + 1], q).join(" "));
          s += (p.length === 2 ? "L" : "C") + o.join(" ");
        });
      });
      return s + "Z";
    },
    PC = [JIG(0, 1, -1, 0), JIG(0, 0, 1, -1), JIG(1, -1, 0, 0), JIG(-1, 0, 0, 1)],
    piece = (g, x, y, s, a, i, col, face) =>
      at(g, x, y, a, s, () => {
        (sheet(g, () => shape(g, PC[i % 4], col), 1.3), shape(g, PC[i % 4], null, "rgba(255,255,255,.45)", 1.6), face && face());
      }),
    faceOn = (g, sad, look) => {
      // two eyes and a mouth: enough to feel sorry for a jigsaw piece
      let bl = Math.sin(sm * 0.9 + look) > 0.97 ? 0.1 : 1;
      [-15, 15].forEach((x) => at(g, x, -6, 0, [1, bl], () => (dot(g, 0, 0, 7, PLUM), dot(g, 2 + look * 2, -2, 2.4, "#fff"))));
      (g.beginPath(),
        sad ? g.arc(0, 24, 10, Math.PI * 1.15, Math.PI * 1.85) : g.arc(0, 6, 12, 0.35, Math.PI - 0.35),
        (g.strokeStyle = PLUM),
        (g.lineWidth = 4),
        (g.lineCap = "round"),
        g.stroke(),
        [-28, 28].forEach((x) => dot(g, x, 6, 5, "rgba(255,120,140,.5)")));
    },
    HEART = "M0 -14C-6 -40 -46 -40 -46 -8C-46 18 -14 34 0 48C14 34 46 18 46 -8C46 -40 6 -40 0 -14Z",
    cloud_ = (g, x, y, s, col) =>
      sheet(g, () =>
        at(g, x, y, 0, s, () =>
          shape(g, "M-46 16C-62 16 -62 -8 -44 -8C-44 -26 -20 -30 -12 -18C-4 -34 24 -30 24 -12C44 -18 56 14 36 16Z", col),
        ),
      );
  const land = (g, s) => {
    let end = s.id === "last" || s.id === "hook2",
      p = end ? ["#ffb38a", "#ff8fa8", "#e06aa8", "#a04a9a", "#5a2a7a"] : ["#bfe4f0", "#8fc4e0", "#6a9ad0", "#4a6ab8", "#33408f"];
    sky(g, end ? ["#ffe0a8", "#ffb08a"] : ["#fbe9d8", "#cfe6ee"]);
    let sy = H * (end ? 0.3 : 0.26);
    for (let i = 4; i >= 0; i--)
      sheet(
        g,
        () =>
          dot(
            g,
            W * 0.5,
            sy + H * 0.1,
            u * (14 + i * 9) * (1 + beat * 0.012 * (5 - i)),
            ["#fff6d8", "#ffe6a8", "#ffd47a", "#ffbf6a", "#ffa86a"][i],
          ),
        0.7,
        0.2,
      );
    (cloud_(g, W * (0.16 + Math.sin(sm * 0.13) * 0.03), H * 0.2, u * 0.26, CRM),
      cloud_(g, W * (0.85 - Math.sin(sm * 0.11) * 0.03), H * 0.15, u * 0.32, CRM),
      cloud_(g, W * (0.7 + Math.sin(sm * 0.17) * 0.04), H * 0.34, u * 0.18, "#ffffff"));
    (hill(g, H * 0.58, u * 5, 7, 1, p[0]), hill(g, H * 0.67, u * 4.4, 9, 3, p[1], 0.05), hill(g, H * 0.76, u * 4, 6, 5, p[2], -0.05));
    // trees on wires
    for (let i = 0; i < 9; i++) {
      let x = W * (0.03 + i * 0.118),
        y = H * (0.74 + (i % 3) * 0.02);
      sheet(
        g,
        () =>
          at(
            g,
            x,
            y,
            Math.sin(sm + i) * 0.03,
            u * (0.16 + r(i) * 0.08),
            () => (
              box(g, -3, -20, 6, 44, 0, p[4]),
              poly(
                g,
                [
                  [0, -92],
                  [26, -44],
                  [-26, -44],
                ],
                p[3],
              ),
              poly(
                g,
                [
                  [0, -70],
                  [32, -16],
                  [-32, -16],
                ],
                blend(p[3], "#ffffff", 0.12),
              )
            ),
          ),
        0.7,
      );
    }
    // the two pieces: they walk towards each other, don't fit, turn, and at the end they click
    let done = s.id === "last" ? seg(k0, 0.8, 0.86) : 0,
      c = (bt % 32) / 32,
      gap = done
        ? mix(14, 0, eIn(done))
        : c < 0.4
          ? mix(46, 9, eIO(c / 0.4))
          : c < 0.5
            ? 9 + Math.abs(Math.sin((c - 0.4) * 62)) * 5
            : mix(9, 46, eIO((c - 0.5) / 0.5)),
      hop = done ? 0 : Math.abs(Math.sin(bt * Math.PI * 0.5)) * u * 2.4,
      z = u * 0.4;
    (piece(g, W * 0.5 - z * 50 - gap * u, H * 0.72 - hop, z, (1 - done) * Math.sin(bt * Math.PI * 0.5) * 0.09, 0, "#ff7a8a", () =>
      faceOn(g, !done && c > 0.45, 1),
    ),
      piece(
        g,
        W * 0.5 + z * 50 + gap * u,
        H * 0.72 - (u * 2.4 - hop) * (1 - done),
        z,
        -(1 - done) * Math.sin(bt * Math.PI * 0.5) * 0.09 - (1 - done) * (c > 0.4 && c < 0.5 ? 0.25 : 0),
        1,
        "#4fb8d8",
        () => faceOn(g, !done && c > 0.45, -1),
      ));
    if (done === 1 && !mem.click)
      ((mem.click = 1),
        hit(0.24),
        (mem.clickAt = sm),
        after(60, () =>
          add(3, (g, k, q) => {
            for (let i = 0; i < 40; i++) {
              let a = r(i) * TAU,
                d0 = eOut(seg(q, 0, 1.6)) * u * (30 + r(i + 5) * 60);
              at(g, W * 0.5 + Math.cos(a) * d0, H * 0.66 + Math.sin(a) * d0 * 0.7 + q * q * u * 5, a + q * 3, u * 0.12, () =>
                shape(g, PC[i % 4], ["#ff7a8a", "#4fb8d8", "#ffd47a", "#8fd08a"][i % 4]),
              );
            }
          }),
        ));
    mem.click &&
      sm - mem.clickAt < 9 &&
      at(
        g,
        W * 0.5,
        H * 0.42 - u * 4 * eOut(seg(sm - mem.clickAt, 0, 1)),
        0,
        u * 0.3 * eBack(seg(sm - mem.clickAt, 0, 0.5)) * (1 + beat * 0.1),
        () => sheet(g, () => shape(g, HEART, "#ff4f6e")),
      );
    (hill(g, H * 0.9, u * 2.4, 8, 9, p[3], 0.04), hill(g, H * 0.97, u * 2, 12, 2, p[4], -0.05));
    // loose pieces drift down
    for (let i = 0; i < 9; i++) {
      let k = (sm * 0.07 * (0.7 + r(i)) + r(i + 9)) % 1;
      piece(
        g,
        W * (r(i + 20) + Math.sin(sm * 0.8 + i) * 0.03),
        H * (k * 1.4 - 0.2),
        u * (0.06 + r(i) * 0.06),
        sm * (r(i) - 0.5) * 2 + i,
        i,
        ["#ffd47a", "#ff7a8a", "#8fd08a", "#4fb8d8", "#c89af0"][i % 5],
      );
    }
  };
  return {
    font: '"Fredoka", "Arial Rounded MT Bold", sans-serif',
    dark: PLUM,
    paper: CRM,
    fps: 24,
    st: { line: "rgba(255,255,255,.5)", w: 0.9, shadow: ["rgba(30,8,50,.36)", 2.4, 4.4] },
    card: "paper",
    wipe: "puzzle",
    veil: "#2c1240",
    per: 16,
    secs: [
      { id: "intro", scene: "land", at: 0, a: "#e0506a", b: "#ffd47a", veil: 0 },
      { id: "hook", scene: "land", at: 12.2, on: /pieces/i, a: "#e0506a", b: "#ffe6a8", veil: 0.18, bounce: 0.018 },
      {
        id: "hallow",
        at: 39.4,
        on: /^\W*yeah,? yeah|whole thing on/i,
        a: "#f07a1f",
        b: "#c8ff8a",
        who: "WRONG BOX",
        tag: "SOME PIECES ARE FROM ANOTHER PUZZLE",
        icon: "pumpkin",
        veil: 0.2,
      },
      {
        id: "gold",
        at: 67.3,
        on: /taking drugs/i,
        a: "#c89018",
        b: "#ffe9a8",
        who: "HANDLE WITH CARE",
        tag: "MENDED WITH GOLD",
        icon: "bandaid",
        logo: !1,
        wipe: "fade",
        veil: 0.22,
        bounce: 0.006,
      },
      {
        id: "war",
        at: 93.4,
        on: /done this before|love is war/i,
        a: "#c8324a",
        b: "#ffd47a",
        who: "LOVE IS WAR",
        tag: "A POP-UP BOOK",
        icon: "bow",
        veil: 0.18,
        drop: 1,
        bounce: 0.03,
      },
      { id: "last", scene: "land", at: 105, on: /pieces/i, a: "#e0506a", b: "#ffe6a8", logo: !0, veil: 0.16, bounce: 0.02 },
    ],
    words: [
      ["pieces piece smash shapes", "scatter"],
      ["treasure", "map", "pop", { size: 34 }],
      ["enemies", "glove", "pair", { size: 42 }],
      ["friends", "snap"],
      ["summer", "sun", "pop", { size: 34 }],
      ["ate", "icecream", "pop"],
      ["novacane drugs", "mushroom", "row"],
      ["leather patch", "bandaid", "burst"],
      ["leveled brand new better", "star", "burst"],
      ["seen", "eyes", "pop"],
      ["empathy", "heart", "orbit"],
      ["tame", "vinyl", "pop"],
      ["fit fits", "snap"],
      ["puzzle", "jigsaw", "burst"],
      ["together", "snap"],
      ["halloween", "pumpkin", "row"],
      ["trick treat costume", "ghost", "row"],
      ["shrooms acid trip trippin", "mushroom", "row"],
      ["broke broken break", "crack"],
      ["heart", "heart", "stamp"],
      ["love", "heart", "burst"],
      ["war", "bomb", "row", { size: 20 }],
      ["fight", "glove", "pair", { size: 40 }],
      ["down", "tilt"],
      ["perfect", "ring", "pop"],
      ["wrong", "tilt"],
      ["mess", "scatter"],
      ["game", "die", "toss", { m: 3 }],
      ["pain hurt", "bandaid", "stamp"],
      ["cry tears", "tears"],
      ["home", "house", "pop"],
      ["alone", "moon", "pop"],
      ["mind", "brain", "pop"],
      ["glue stick", "bandaid", "row"],
      ["change", "coin", "toss"],
      ["fall fallin", "tilt"],
    ],
    fx: {
      scatter(el, b) {
        // the letters come apart, then remember where they go
        if (!ready("sca" + el.textContent, 0.6)) return;
        hit(0.06);
        el.querySelectorAll(".l").forEach((l, i) =>
          l.animate(
            [
              { transform: "none" },
              {
                transform: `translate(${(r(i + n) - 0.5) * 2.4}em, ${(r(i + n + 5) - 0.5) * 1.8}em) rotate(${(r(i + n + 9) - 0.5) * 160}deg)`,
                offset: 0.35,
                easing: "ease-in-out",
              },
              { transform: "none" },
            ],
            { duration: 1300, easing: "cubic-bezier(.2,.8,.3,1)" },
          ),
        );
        ready("scp", 1.6) &&
          add(
            1.9,
            (g, k, q, it) => {
              for (let i = 0; i < 12; i++) {
                let a = (i / 12) * TAU + r(it.s + i),
                  d0 = eOut(seg(q, 0, 0.9)) * u * (26 + r(it.s + i + 4) * 44);
                piece(
                  g,
                  b.x + Math.cos(a) * d0,
                  b.y + Math.sin(a) * d0 * 0.7 + q * q * u * 10,
                  u * 0.12 * (1 - eIn(seg(q, 1.4, 1.9))),
                  a + q * 3,
                  i,
                  ["#ffd47a", "#ff7a8a", "#8fd08a", "#4fb8d8", "#c89af0"][i % 5],
                );
              }
            },
            0,
          );
      },
      snap(el, b) {
        hit(0.09);
        add(1.5, (g, k, q) => {
          let e = eIn(seg(q, 0, 0.32)),
            y = free(u * 34).y,
            z = u * 0.2,
            o = eIn(seg(q, 1.2, 1.5));
          (piece(g, W / 2 - z * 50 - (1 - e) * W * 0.4, y - o * H, z, (1 - e) * -2, 0, "#ff7a8a"),
            piece(g, W / 2 + z * 50 + (1 - e) * W * 0.4, y - o * H, z, (1 - e) * 2, 1, "#4fb8d8"));
          q > 0.32 &&
            ((g.globalAlpha = 1 - seg(q, 0.32, 0.8)),
            fan(g, W / 2, y, 14, "#ffe6a8", 0, 0.8 * (1 - seg(q, 0.32, 0.8)), u * 26),
            (g.globalAlpha = 1));
        });
      },
      crack(el, b) {
        (hit(0.1),
          add(1.9, (g, k, q) => {
            let y = free(u * 34).y,
              s = u * 0.36 * eBack(seg(q, 0, 0.2)) * (1 - eIn(seg(q, 1.6, 1.9))),
              o = eOut(seg(q, 0.35, 0.7)) * 13;
            [-1, 1].forEach((sd) =>
              at(g, W / 2 + sd * o * u * 0.3, y + o * u * 0.12, sd * o * 0.02, s, () =>
                sheet(
                  g,
                  () => (
                    g.beginPath(),
                    sd < 0
                      ? [
                          [-70, -60],
                          [0, -60],
                          [-8, -20],
                          [9, -4],
                          [-9, 16],
                          [4, 34],
                          [0, 70],
                          [-70, 70],
                        ].forEach(([x, z], i) => g[i ? "lineTo" : "moveTo"](x, z))
                      : [
                          [70, -60],
                          [0, -60],
                          [-8, -20],
                          [9, -4],
                          [-9, 16],
                          [4, 34],
                          [0, 70],
                          [70, 70],
                        ].forEach(([x, z], i) => g[i ? "lineTo" : "moveTo"](x, z)),
                    g.closePath(),
                    g.clip(),
                    shape(g, HEART, "#ff4f6e")
                  ),
                ),
              ),
            );
          }));
      },
      tilt(el) {
        el.animate(
          [
            { transform: "none" },
            { transform: "rotate(19deg) translateY(.2em)", offset: 0.2, easing: "ease-in-out" },
            { transform: "rotate(9deg) translateY(.2em)", offset: 0.35 },
            { transform: "rotate(16deg) translateY(.2em)", offset: 0.7 },
            { transform: "none" },
          ],
          { duration: 1500, transformOrigin: "0 100%" },
        );
      },
      tears(el, b) {
        add(2, (g, k, q, it) => {
          let c = rect(el);
          for (let i = 0; i < 12; i++) {
            let p = seg(q, r(it.s + i) * 0.9, 1.1 + r(it.s + i) * 0.9);
            p > 0 &&
              p < 1 &&
              at(g, c.x + (r(it.s + i + 3) - 0.5) * c.w, c.y + p * p * H * 0.6, 0, u * 0.12, () =>
                sheet(g, () => shape(g, "M0 -30C12 -8 20 2 20 12A20 20 0 0 1 -20 12C-20 2 -12 -8 0 -30Z", "#5ac8f0"), 0.6),
              );
          }
        });
      },
    },
    scene: {
      land,
      hallow(g) {
        sky(g, ["#3a1a5a", "#7a2a7a", "#f07a3a"]);
        // rings of paper that shift colour, like looking down a well
        let cols = ["#f07a1f", "#7a3aa8", "#2a9a8a", "#e04a6a", "#f0b83a", "#4a2a7a"];
        for (let i = 7; i >= 0; i--) {
          let p = [];
          for (let j = 0; j < 40; j++) {
            let a = (j / 40) * TAU,
              R = u * (13 + i * 11.4 + ((sm * 4) % 11.4)) * (1 + 0.09 * Math.sin(a * 6 + sm * (i % 2 ? 1 : -1) + i));
            p.push([W * 0.5 + Math.cos(a) * R * 1.25, H * 0.38 + Math.sin(a) * R]);
          }
          let c = cols[(((i - Math.floor((sm * 4) / 11.4)) % 6) + 6) % 6];
          sheet(g, () => poly(g, p, c), 1.1, 0.35);
        }
        sheet(g, () => dot(g, W * 0.5, H * 0.38, u * 13, "#ffe9b8"));
        // a cat crosses the moon
        at(
          g,
          W * 0.5,
          H * 0.45,
          0,
          u * 0.16,
          () => (
            shape(
              g,
              "M-40 20C-44 -6 -20 -18 0 -16C14 -18 20 -34 22 -46L30 -36L40 -36L46 -46C52 -30 46 -14 36 -8L34 20H26L22 2L-22 4L-26 20H-34L-34 6Z",
              PLUM,
            ),
            trace(
              g,
              [
                [-38, 4],
                [-56, -14],
                [-50 + Math.sin(sm * 3) * 8, -38],
              ],
              PLUM,
              6,
            )
          ),
        );
        (hill(g, H * 0.78, u * 4, 8, 2, "#4a1f5a"),
          sheet(g, () =>
            at(g, W * 0.17, H * 0.79, 0, u * 0.6, () => {
              (poly(
                g,
                [
                  [-26, 2],
                  [-26, -34],
                  [-32, -34],
                  [-14, -56],
                  [0, -40],
                  [0, -62],
                  [-3, -62],
                  [10, -84],
                  [23, -62],
                  [20, -62],
                  [20, -30],
                  [30, -30],
                  [30, 2],
                ],
                PLUM,
              ),
                [
                  [-20, -28],
                  [-10, -28],
                  [6, -54],
                  [10, -22],
                  [20, -22],
                  [-14, -14],
                ].forEach(([x, y], i) => box(g, x, y, 6, 8, 1, Math.sin(sm * 5 + i * 7) > -0.4 ? "#ffd47a" : "#5a3a3a")),
                box(g, 2, -12, 9, 14, 0, "#f07a1f"));
            }),
          ));
        hill(g, H * 0.87, u * 3, 9, 6, "#35144a");
        [
          [0.36, 0.86, 22],
          [0.62, 0.88, 28],
          [0.83, 0.84, 24],
          [0.05, 0.93, 26],
          [0.95, 0.95, 28],
        ].forEach(
          ([x, y, s], i) => (
            soft(g, W * x, H * y, u * s * (0.8 + beat * 0.3), "255,190,80", 0.45),
            prop(g, "pumpkin", W * x, H * y - Math.abs(Math.sin(bt * Math.PI * 0.5 + i)) * u * 2, u * s, Math.sin(sm * 2 + i) * 0.06)
          ),
        );
        for (let i = 0; i < 6; i++) {
          let x = ((r(i) + sm * 0.05 * (1 + r(i + 3))) % 1.3) - 0.15,
            w = Math.sin(sm * 11 + i) * 14;
          sheet(
            g,
            () =>
              at(g, W * x, H * (0.12 + r(i + 7) * 0.34) + Math.sin(sm * 2 + i) * u * 3, 0, u * 0.13, () =>
                shape(
                  g,
                  `M0 -8L6 -18L8 -6C22 ${-20 - w} 40 ${-18 - w} 54 ${-6 - w}C44 -4 40 6 38 14C30 4 22 6 16 14C10 10 4 14 0 22C-4 14 -10 10 -16 14C-22 6 -30 4 -38 14C-40 6 -44 -4 -54 ${-6 - w}C-40 ${-18 - w} -22 ${-20 - w} -8 -6L-6 -18Z`,
                  PLUM,
                ),
              ),
            0.6,
          );
        }
        [0.28, 0.74].forEach((x, i) =>
          prop(
            g,
            "ghost",
            W * x + Math.sin(sm * 0.7 + i * 3) * u * 9,
            H * (0.6 + Math.sin(sm * 1.3 + i) * 0.04),
            u * 19,
            Math.sin(sm + i) * 0.1,
            { flip: i },
          ),
        );
        for (let i = 0; i < 6; i++)
          prop(g, "mushroom", W * (0.12 + i * 0.16), H * 0.985, u * (13 + (i % 2) * 5), Math.sin(bt * Math.PI * 0.5 + i) * 0.06);
      },
      gold(g) {
        // kintsugi: a paper heart in seven shards, joined with gold as the verse goes on
        (sky(g, ["#f4e4f0", "#e8c8dc", "#c89ac0"]),
          [0, 1, 2].forEach((i) =>
            hill(g, H * (0.74 + i * 0.1), u * 4, 7 + i, i * 2 + 1, ["#d8a8cc", "#b880b4", "#8a5a94"][i], 0.04 * (i - 1)),
          ));
        for (let i = 0; i < 7; i++)
          (trace(
            g,
            [
              [W * (0.06 + i * 0.147), -H * 0.2],
              [W * (0.06 + i * 0.147) + Math.sin(sm + i) * u, H * (0.1 + r(i) * 0.2)],
            ],
            "rgba(90,40,90,.35)",
            u * 0.2,
          ),
            at(g, W * (0.06 + i * 0.147) + Math.sin(sm + i) * u, H * (0.14 + r(i) * 0.2), Math.sin(sm + i) * 0.12, u * 0.13, () =>
              sheet(g, () =>
                i % 2
                  ? shape(g, HEART, ["#ff8a9a", "#ffd47a", "#8fb8e8"][i % 3])
                  : shape(g, PC[i % 4], ["#ff8a9a", "#ffd47a", "#8fb8e8"][i % 3]),
              ),
            ));
        let C_ = [0, 2],
          V = [
            [-60, -50],
            [-14, -60],
            [0, -16],
            [24, -60],
            [62, -44],
            [60, 10],
            [30, 40],
            [0, 66],
            [-34, 40],
            [-62, 8],
          ],
          k = seg(k0, 0.04, 0.8),
          z = u * 0.72;
        for (let i = 0; i < 10; i++) {
          let a = V[i],
            b = V[(i + 1) % 10],
            p = eIO(seg(k, i / 13, i / 13 + 0.28)),
            m = Math.atan2((a[1] + b[1]) / 2 - 2, (a[0] + b[0]) / 2),
            o = (1 - p) * 40;
          at(
            g,
            W * 0.5 + Math.cos(m) * o * u + Math.sin(sm + i) * (1 - p) * u * 2,
            H * 0.47 + Math.sin(m) * o * u * 0.7 + Math.cos(sm * 0.8 + i) * (1 - p) * u * 2,
            (1 - p) * (r(i) - 0.5) * 3,
            z * (1 + beat * 0.02 * p),
            () =>
              sheet(
                g,
                () => (
                  g.beginPath(),
                  g.moveTo(...C_),
                  g.lineTo(...a),
                  g.lineTo(...b),
                  g.closePath(),
                  g.clip(),
                  (g.shadowColor = "transparent"),
                  shape(g, HEART, i % 2 ? "#ff5a78" : "#f0486a")
                ),
              ),
          );
        }
        at(g, W * 0.5, H * 0.47, 0, z * (1 + beat * 0.02), () => {
          (g.save(), g.beginPath(), g.clip(new Path2D(HEART)));
          for (let i = 0; i < 10; i++) {
            let p = seg(k, i / 13 + 0.24, i / 13 + 0.34);
            if (!p) continue;
            let a = V[i],
              pts = [];
            for (let j = 0; j <= 7; j++)
              pts.push([
                mix(C_[0], a[0], (j / 7) * p) + (r(i * 9 + j) - 0.5) * 5 * (j % 7 ? 1 : 0),
                mix(C_[1], a[1], (j / 7) * p) + (r(i * 5 + j) - 0.5) * 5 * (j % 7 ? 1 : 0),
              ]);
            (trace(g, pts, "#8a5a08", 3.4), trace(g, pts, "#f0b82a", 2.6), trace(g, pts, "#fff0b0", 0.9));
          }
          g.restore();
        });
        // gold dust
        for (let i = 0; i < 34; i++) {
          let q = (sm * 0.1 + r(i)) % 1;
          ((g.globalAlpha = Math.sin(q * Math.PI)),
            dot(g, W * (0.28 + r(i + 4) * 0.44) + Math.sin(sm + i) * u * 3, H * (0.9 - q * 0.9), u * (0.25 + r(i) * 0.5), "#ffd45a"));
        }
        g.globalAlpha = 1;
      },
      war(g) {
        // a pop-up book: two castles, a tiny war fought with hearts
        (fillAll(g, "#c8a478"),
          sky(g, ["#ffe9c8", "#ffc8a0"], 0, H * 0.62),
          rays(g, W * 0.5, H * 0.6, 26, u * 10, "rgba(255,255,255,.35)", 1, 0, 3));
        let op = eBack(seg(q0, 0, 0.8));
        (sheet(g, () =>
          poly(
            g,
            [
              [W * 0.5, H * 0.62],
              [W * 1.06, H * 0.66],
              [W * 1.16, H * 1.1],
              [W * 0.5, H * 1.06],
            ],
            CRM,
          ),
        ),
          sheet(g, () =>
            poly(
              g,
              [
                [W * 0.5, H * 0.62],
                [-W * 0.06, H * 0.66],
                [-W * 0.16, H * 1.1],
                [W * 0.5, H * 1.06],
              ],
              "#f6e6cc",
            ),
          ),
          poly(
            g,
            [
              [W * 0.5, H * 0.62],
              [W * 0.54, H * 0.63],
              [W * 0.56, H * 1.08],
              [W * 0.5, H * 1.06],
            ],
            "rgba(90,40,30,.18)",
          ));
        [-1, 1].forEach((s) => {
          let c = s < 0 ? ["#ff7a8a", "#e0506a", "#a8304a"] : ["#6ac8e0", "#3a9ac0", "#1f6a90"];
          g.save();
          (g.translate(W * (0.5 + s * 0.31), H * 0.86), g.scale(s * u * 0.72, u * 0.72 * op));
          sheet(g, () => (box(g, -34, -56, 68, 56, 0, c[1]), [-34, -18, -2, 14].forEach((x) => box(g, x, -64, 10, 9, 0, c[1]))));
          sheet(
            g,
            () => (
              box(g, -46, -78, 20, 78, 0, c[0]),
              poly(
                g,
                [
                  [-50, -78],
                  [-36, -100],
                  [-22, -78],
                ],
                c[2],
              ),
              box(g, 24, -84, 20, 84, 0, c[0]),
              poly(
                g,
                [
                  [20, -84],
                  [34, -108],
                  [48, -84],
                ],
                c[2],
              )
            ),
          );
          (shape(g, "M-9 0V-20A9 9 0 0 1 9 -20V0Z", c[2]),
            [
              [-36, -56],
              [34, -62],
              [-14, -42],
              [14, -42],
            ].forEach(([x, y]) => box(g, x - 3, y, 6, 10, 3, "#ffe6a8")));
          [-36, 34].forEach(
            (x, i) => (
              box(g, x - 0.7, i ? -122 : -114, 1.4, 16, 0, PLUM),
              poly(
                g,
                [
                  [x, i ? -122 : -114],
                  [x - 16, (i ? -117 : -109) + Math.sin(sm * 7 + i) * 2],
                  [x, i ? -112 : -104],
                ],
                "#ffd47a",
              )
            ),
          );
          // a catapult, loaded with hearts
          let sh = (bt / 4 + (s < 0 ? 0 : 0.5)) % 1;
          at(
            g,
            -58,
            -4,
            0,
            1,
            () => (
              box(g, -16, -8, 32, 6, 1, "#8a5a3a"),
              dot(g, -10, 0, 5, "#5a3a2a"),
              dot(g, 10, 0, 5, "#5a3a2a"),
              at(
                g,
                2,
                -8,
                sh < 0.12 ? mix(0.9, -0.7, sh / 0.12) : mix(-0.7, 0.9, eIO(sh)),
                1,
                () => (box(g, -1.6, -34, 3.2, 34, 0, "#a87a4a"), sh > 0.5 && at(g, 0, -36, 0, 0.16, () => shape(g, HEART, c[2]))),
              )
            ),
          );
          g.restore();
          for (let i = 0; i < 3; i++) {
            let k = ((bt - (s < 0 ? 0 : 2) + i * 4) % 12) / 12;
            if (k < 0 || k > 0.62) continue;
            let f = k / 0.62,
              x = W * (0.5 + s * mix(0.2, -0.2, f)),
              y = H * 0.74 - Math.sin(f * Math.PI) * H * 0.42;
            f < 0.94
              ? sheet(g, () => at(g, x, y, f * 9 * -s, u * 0.13, () => shape(g, HEART, c[1])))
              : burst(g, x, H * 0.72, u * 5, u * 13, 9, "#ffe6a8", c[1], u * 0.6);
          }
          for (let i = 0; i < 5; i++)
            sheet(
              g,
              () =>
                at(
                  g,
                  W * (0.5 + s * (0.06 + i * 0.035)),
                  H * (0.93 + (i % 2) * 0.03) - Math.abs(Math.sin(bt * Math.PI + i)) * u * 1.6,
                  0,
                  [s * u * 0.15, u * 0.15],
                  () => (
                    box(g, -8, -34, 16, 26, 3, c[1]),
                    dot(g, 0, -42, 9, c[0]),
                    box(g, -7, -8, 5, 9, 0, c[2]),
                    box(g, 2, -8, 5, 9, 0, c[2]),
                    box(g, -20, -58, 2.4, 52, 0, PLUM),
                    poly(
                      g,
                      [
                        [-24, -56],
                        [-19, -68],
                        [-14, -56],
                      ],
                      "#ffd47a",
                    )
                  ),
                ),
              0.5,
            );
        });
        (cloud_(g, W * 0.5 + Math.sin(sm * 0.3) * u * 5, H * 0.14, u * 0.3, "#fff"),
          cloud_(g, W * 0.06, H * 0.3, u * 0.24, "#fff"),
          cloud_(g, W * 0.94, H * 0.28, u * 0.2, "#fff"));
      },
    },
    stat: () => ["100%", "in one piece"],
    logo(g, q, d, out) {
      ((g.globalAlpha = 1 - out), sky(g, ["#ffd8a8", "#ff9ab0"]), (g.globalAlpha = 1 - out));
      // six pieces, six letters, one of them always the wrong way round
      let cols = ["#ff7a8a", "#4fb8d8", "#ffd47a", "#8fd08a", "#c89af0", "#ff9a5a"],
        z = Math.min(u * 0.34, (W * 0.14) / 100);
      [..."PIECES"].forEach((c, i) => {
        let e = eBack(seg(q, i * 0.08, 0.32 + i * 0.08)),
          w = i === 3 ? 1 - eIO(seg(q, 0.95, 1.3)) : 0;
        piece(
          g,
          W * 0.5 + (i - 2.5) * z * 102,
          H * 0.5 - (1 - e) * H * (i % 2 ? 1 : -1),
          z,
          (1 - e) * 2 + w * Math.PI,
          i % 2 ? 3 : 0,
          cols[i],
          () => txt(g, c, 0, 4, 72, { fill: "#fff", line: "rgba(44,18,64,.5)", lw: 0.05 }),
        );
      });
    },
  };
};
