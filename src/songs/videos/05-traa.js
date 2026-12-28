// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// 5. TRAA: a 1978 airbrushed album sleeve. Mirror-ball moon, a moving truck in orbit, a piano on the horizon, polo on Saturn's rings
Songs.traa = () => {
  const PLUM = "#2a0b34",
    chrome = (g, y0, y1) => {
      let l = g.createLinearGradient(0, y0, 0, y1);
      [
        ["#ffffff", 0],
        ["#ffd9ec", 0.3],
        ["#a05a9a", 0.48],
        ["#3a0f4a", 0.52],
        ["#ff9a7a", 0.62],
        ["#ffe9b8", 1],
      ].forEach(([c, k]) => l.addColorStop(k, c));
      return l;
    },
    space = (g, a = "#12051f", b = "#4a1a6a", c = "#c04a8a") => {
      sky(g, [a, b, c]);
      big(g, "stars" + a, (o) => {
        for (let i = 0; i < 9; i++)
          glow(o, W * (r(i) * 1.2 - 0.1), H * r(i + 9), u * (30 + r(i + 4) * 40), ["#ff6ab0", "#6a4aff", "#ffb06a"][i % 3], 0.2);
        for (let i = 0; i < 220; i++)
          ((o.globalAlpha = 0.3 + r(i + 7) * 0.7),
            dot(o, W * (r(i) * 1.24 - 0.12), H * (r(i + 300) * 1.24 - 0.12), u * (0.08 + r(i + 50) * 0.22), "#fff"));
        o.globalAlpha = 1;
      });
      for (let i = 0; i < 9; i++) flare(g, W * r(i + 70), H * r(i + 90) * 0.8, u * (2 + 3 * Math.abs(Math.sin(sm * 0.9 + i * 2))), 0.7);
    },
    flare = (g, x, y, s, al = 1) => {
      // the star-filter sparkle on every record sleeve of the decade
      (g.save(), (g.globalAlpha = al), (g.globalCompositeOperation = "lighter"));
      at(g, x, y, 0.2, s / 10, () => shape(g, "M0 -22Q.7 -.7 12 0Q.7 .7 0 22Q-.7 .7 -12 0Q-.7 -.7 0 -22Z", "#fff"));
      (soft(g, x, y, s * 1.3, "255,190,230", 0.7 * al), g.restore());
    },
    orb = (g, x, y, R, a, b, ring, tilt = -0.3) => {
      let draw = (from, to) =>
        ring &&
        (g.beginPath(),
        g.ellipse(x, y, R * 1.9, R * 0.42, tilt, from, to),
        (g.strokeStyle = ring),
        (g.lineWidth = R * 0.2),
        (g.globalAlpha = 0.85),
        g.stroke(),
        (g.globalAlpha = 1));
      draw(Math.PI, TAU);
      let l = g.createRadialGradient(x - R * 0.4, y - R * 0.45, R * 0.1, x, y, R * 1.05);
      (l.addColorStop(0, "#fff"), l.addColorStop(0.25, a), l.addColorStop(1, b), dot(g, x, y, R, l), draw(0, Math.PI));
    },
    mirror = (g, x, y, R, spin) => {
      // a ball of little mirrors. Each tile catches the light in turn
      (soft(g, x, y, R * 2.2, "255,150,210", 0.45), dot(g, x, y, R, "#3a1a4a"));
      for (let j = -7; j < 8; j++) {
        let la = (j / 8) * 1.45,
          yy = y + Math.sin(la) * R,
          rr = Math.cos(la) * R,
          m = Math.max(6, Math.round(24 * Math.cos(la)));
        for (let i = 0; i < m; i++) {
          let a = ((i / m) * TAU + spin) % TAU,
            z = Math.cos(a);
          if (z < 0.05) continue;
          let w = ((rr * Math.PI) / m) * z * 1.7,
            h = R * 0.155 * Math.cos(la * 0.8),
            b = Math.pow(0.5 + 0.5 * Math.sin(i * 2.3 + j * 1.7 + spin * 3), 2);
          box(
            g,
            x + Math.sin(a) * rr - w / 2,
            yy - h / 2,
            w,
            h,
            R * 0.012,
            b > 0.7 ? "#fff" : blend(blend("#7a3a8a", "#ffb0d8", b), "#ffe0b0", Math.max(0, -Math.sin(la)) * 0.7),
          );
        }
      }
    },
    couple = (g, x, y, s) => {
      // two people slow dancing, cut from the sunset
      let a = Math.sin(bt * 0.785) * 5,
        c = "#1c0626";
      at(g, x, y, Math.sin(bt * 0.785) * 0.045, s, () => {
        g.lineCap = "round";
        (trace(
          g,
          [
            [-10, 0],
            [-9 + a * 0.4, -50],
            [-9 + a, -98],
          ],
          c,
          13,
        ),
          trace(
            g,
            [
              [-22, 0],
              [-14 + a * 0.4, -50],
              [-9 + a, -98],
            ],
            c,
            13,
          ),
          dot(g, -10 + a, -122, 13, c),
          trace(
            g,
            [
              [-9 + a, -98],
              [8 + a, -86],
              [20 + a, -72],
            ],
            c,
            8,
          ));
        (shape(g, "M4 0C2 -30 10 -50 12 -70L10 -98H26L28 -70C32 -48 46 -26 50 -2Q28 6 4 0Z", c),
          dot(g, 17 + a, -114, 11.5, c),
          shape(g, "M10 -122C24 -134 36 -122 32 -100L26 -94Z", c),
          trace(
            g,
            [
              [17, -94],
              [0 + a, -100],
              [-12 + a, -102],
            ],
            c,
            7,
          ));
        (trace(
          g,
          [
            [-23 + a, -127],
            [-20 + a, -108],
          ],
          "#ffb48a",
          1.6,
        ),
          trace(
            g,
            [
              [33, -114],
              [30, -90],
              [44, -40],
            ],
            "#ffb48a",
            1.6,
          ));
      });
    },
    vu = (g) => {
      // hi-fi meters along the bottom
      [0.5 - 0.11, 0.5 + 0.11].forEach((x, i) => {
        let w = u * 28,
          h = u * 11,
          X_ = W * x - w / 2,
          y = H * 0.94 - h,
          a = -0.95 + 1.6 * Math.min(1, beat * 0.75 + 0.18 + 0.12 * n1(sm * 7 + i * 9));
        (box(g, X_ - u, y - u, w + u * 2, h + u * 2, u * 1.4, "#2a1a14"),
          box(g, X_, y, w, h, u * 0.8, "#ffe0a0"),
          glow(g, X_ + w / 2, y + h, u * 14, "#ff9a3a", 0.5));
        for (let q = 0; q <= 10; q++) {
          let b = -0.95 + q * 0.19;
          trace(
            g,
            [
              [X_ + w / 2 + Math.sin(b) * u * 12.5, y + h * 1.25 - Math.cos(b) * u * 11],
              [X_ + w / 2 + Math.sin(b) * u * 14, y + h * 1.25 - Math.cos(b) * u * 12.4],
            ],
            q > 7 ? "#d8202e" : "#3a2010",
            u * 0.35,
          );
        }
        (g.save(),
          g.beginPath(),
          g.rect(X_, y, w, h),
          g.clip(),
          trace(
            g,
            [
              [X_ + w / 2, y + h * 1.25],
              [X_ + w / 2 + Math.sin(a) * u * 14, y + h * 1.25 - Math.cos(a) * u * 12.6],
            ],
            "#1a0a08",
            u * 0.4,
          ),
          g.restore());
      });
    };
  const lounge = (g, s) => {
    let end = s.id === "last",
      rise = s.id === "intro" ? eOut(seg(re, 0.5, 12)) : 1;
    sky(g, end ? ["#1a0838", "#8a2a7a", "#ff7a6a", "#ffd89a"] : ["#2a0b44", "#c0387a", "#ff8a5a", "#ffe0a0"], 0, H * 0.72);
    let hy = H * 0.66,
      by = mix(H * 1.05, H * 0.34, rise);
    // stripes of light like a printed sunset
    for (let i = 0; i < 8; i++)
      box(
        g,
        -W * 0.2,
        hy - u * (2 + i * 4.4),
        W * 1.4,
        u * (2.6 - i * 0.28),
        0,
        `rgba(255,${120 + i * 14},${110 + i * 8},${0.3 - i * 0.03})`,
      );
    (g.save(),
      g.beginPath(),
      g.rect(-W * 0.2, -H * 0.2, W * 1.4, hy + H * 0.2),
      g.clip(),
      mirror(g, W * 0.5, by, u * 27 * (1 + beat * 0.015), sm * 0.35),
      g.restore());
    // lights from the ball swim over everything
    g.globalCompositeOperation = "lighter";
    for (let i = 0; i < 46; i++) {
      let a = r(i) * TAU + sm * (0.1 + r(i + 5) * 0.06),
        d = W * (0.14 + r(i + 9) * 0.6);
      at(
        g,
        W * 0.5 + Math.cos(a) * d,
        H * 0.4 + Math.sin(a) * d * 0.55,
        a,
        1,
        () => (
          (g.globalAlpha = 0.16 + 0.16 * Math.sin(sm * 2 + i)),
          g.beginPath(),
          g.ellipse(0, 0, u * (1.6 + r(i) * 2), u * (0.9 + r(i) * 0.9), 0, 0, TAU),
          (g.fillStyle = ["#ffd0ea", "#ffe9b0", "#c8b0ff"][i % 3]),
          g.fill()
        ),
      );
    }
    ((g.globalAlpha = 1), (g.globalCompositeOperation = "source-over"));
    // hills, then a lit dance floor running to the horizon
    (ridge(g, hy + u * 2, u * 9, 5, 3, "#7a2468"), ridge(g, hy + u * 3, u * 6, 8, 40, "#4a1450"));
    box(g, -W * 0.2, hy + u * 1.4, W * 1.4, H * 0.7, 0, "#1c0626");
    let N = 9;
    for (let j = 0; j < 7; j++) {
      let a = Math.pow(j / 7, 1.8),
        b = Math.pow((j + 1) / 7, 1.8),
        y0 = mix(hy + u * 1.4, H * 1.16, a),
        y1 = mix(hy + u * 1.4, H * 1.16, b),
        w0 = mix(0.09, 0.24, a) * W,
        w1 = mix(0.09, 0.24, b) * W;
      for (let i = -N; i < N; i++) {
        let on = r(i * 7 + j * 31 + Math.floor(bt) * 3) > 0.62;
        poly(
          g,
          [
            [W / 2 + i * w0 + u * 0.2, y0],
            [W / 2 + (i + 1) * w0 - u * 0.2, y0],
            [W / 2 + (i + 1) * w1 - u * 0.4, y1 - u * 0.4],
            [W / 2 + i * w1 + u * 0.4, y1 - u * 0.4],
          ],
          on ? blend(["#ff5aa8", "#ffb04a", "#8a5aff"][(((i + j) % 3) + 3) % 3], "#1c0626", 0.55 - beat * 0.5) : "#3a1248",
        );
      }
    }
    (couple(g, W * 0.24, H * 0.9, u * 0.3), couple(g, W * 0.79, H * 0.93, u * 0.33));
    [
      [0.03, 1],
      [0.97, -1],
    ].forEach(([x, d]) =>
      prop(g, "palm", W * x, H * 0.5, u * 84, d * 0.08 + Math.sin(sm * 0.9) * 0.02, {
        style: { map: () => "#1c0626" },
        flip: d < 0,
      }),
    );
    (flare(g, W * 0.5 - u * 13, by - u * 13, u * (5 + beat * 4)), flare(g, W * 0.5 + u * 16, by + u * 4, u * 3.4));
  };
  return {
    font: '"Righteous", "Avenir Next", sans-serif',
    dark: PLUM,
    fps: 30,
    st: {
      line: PLUM,
      w: 1.6,
      hatch: (g) =>
        mem.sheen
          ? mem.sheen
          : ((mem.sheen = g.createLinearGradient(0, -50, 0, 50)),
            mem.sheen.addColorStop(0, "rgba(255,255,255,.95)"),
            mem.sheen.addColorStop(0.45, "rgba(255,170,210,.25)"),
            mem.sheen.addColorStop(1, "rgba(60,0,70,.85)"),
            mem.sheen),
    },
    card: "neon",
    wipe: "fade",
    fade: "#ffd9b8",
    per: 32,
    cam: [
      [1.04, 1.14, 0, 0, 0],
      [1.16, 1.06, 0.03, 0.02, 0.012],
      [1.06, 1.16, -0.03, 0, -0.012],
    ],
    secs: [
      { id: "intro", scene: "lounge", at: 0, a: "#ff6ab0", b: "#ffd89a", veil: 0 },
      { id: "hook", scene: "lounge", at: 16.7, on: /body on me/i, a: "#ff6ab0", b: "#ffd89a", veil: 0.22 },
      {
        id: "haul",
        at: 32.4,
        on: /crouton/i,
        a: "#ff8a3a",
        b: "#8ff0ff",
        who: "J\u00d8JO",
        tag: "SPACE MOVERS SINCE 1978",
        icon: "ufo",
        veil: 0.18,
      },
      {
        id: "luna",
        at: 48.1,
        on: /luna/i,
        a: "#ffe0a0",
        b: "#ff8ac8",
        who: "THE LUNA",
        tag: "KEYS TO THE MOON",
        icon: "moon",
        veil: 0.16,
      },
      {
        id: "polo",
        at: 66.2,
        on: /polo|horse/i,
        a: "#8a7aff",
        b: "#ffd89a",
        who: "SATURN OPEN",
        tag: "POLO ON THE RINGS",
        icon: "horse",
        veil: 0.16,
      },
      { id: "last", scene: "lounge", at: 73.7, on: /body on me/i, a: "#ff6ab0", b: "#ffe9b8", logo: !0, veil: 0.2 },
    ],
    words: [
      ["ooh oooh", "ripple"],
      ["baby", "heart", "orbit", { m: 6, size: 9 }],
      ["trippin", "mushroom", "row"],
      ["mine", "ring", "pop"],
      ["lovin", "heart", "burst"],
      ["swim", "duck", "cross"],
      ["green", "bill", "burst"],
      ["dope", "star", "burst"],
      ["put", "vinyl", "pop", { every: 6 }],
      ["warship", "ship", "cross", { size: 40 }],
      ["pluton pluto", "planet", "pop", { size: 34 }],
      ["war", "bomb", "row"],
      ["cool", "snow", "burst"],
      ["spaceship uhaul", "ufo", "cross", { y: 0.3, size: 34 }],
      ["gown air", "gowns"],
      ["proactive", "star", "orbit"],
      ["keys", "key", "rain"],
      ["hear ears", "megaphone", "pair"],
      ["drummers", "drums"],
      ["bass", "speaker", "pair", { size: 44 }],
      ["scene", "camera", "row"],
      ["shit", "", ""],
      ["alist", "star", "row"],
      ["rock", "star4", "orbit"],
      ["pen", "arrow", "pop"],
      ["stop", "stop", "stamp"],
      ["horse polo", "horse", "cross", { size: 36, hop: 1 }],
      ["pollo", "chicken", "row", { size: 18 }],
      ["taste", "burger", "pop"],
      ["froyo buds", "icecream", "rain", { size: 15 }],
    ].filter((w) => w[1]),
    fx: {
      ripple(el, b) {
        if (!ready("rip", 2)) return;
        add(
          2.4,
          (g, k, q) => {
            g.globalCompositeOperation = "lighter";
            for (let i = 0; i < 5; i++) {
              let p = seg(q, i * 0.16, i * 0.16 + 1.7);
              p &&
                ((g.globalAlpha = (1 - p) * 0.7),
                g.beginPath(),
                g.ellipse(b.x, b.y, p * W * 0.6, p * H * 0.42, 0, 0, TAU),
                (g.strokeStyle = ["#ff6ab0", "#ffb04a", "#8a7aff"][i % 3]),
                (g.lineWidth = u * 1.6 * (1 - p) + 1),
                g.stroke());
            }
            g.globalCompositeOperation = "source-over";
          },
          0,
        );
      },
      gowns() {
        add(3.4, (g, k, q, it) => {
          // empty evening gowns drift upward like jellyfish
          for (let i = 0; i < 6; i++) {
            let p = q / 3.4 - r(it.s + i) * 0.25,
              s = Math.sin(q * 3 + i) * 6;
            at(
              g,
              W * (0.1 + i * 0.16),
              H * (1.15 - p * 1.5),
              Math.sin(q * 1.4 + i) * 0.2,
              u * 0.3,
              () => (
                shape(
                  g,
                  "M-10 -50C-6 -44 6 -44 10 -50L14 -20C30 6 40 30 44 52Q30 42 20 54Q8 42 0 56Q-10 42 -20 54Q-32 42 -44 52C-40 30 -30 6 -14 -20Z",
                  ["#5a1a7a", "#8a1f5a", "#2a1a6a"][i % 3],
                  "#ffb8e0",
                  1.6,
                ),
                trace(
                  g,
                  [
                    [-6, -16],
                    [-16 + s, 44],
                  ],
                  "rgba(255,200,240,.6)",
                  1.6,
                ),
                trace(
                  g,
                  [
                    [6, -16],
                    [16 + s, 44],
                  ],
                  "rgba(255,200,240,.6)",
                  1.6,
                )
              ),
            );
          }
        });
      },
      drums(el, b) {
        hit(0.1);
        add(2, (g, k, q) => {
          let y = H * 0.86 + (1 - eBack(seg(q, 0, 0.3)) + eIn(seg(q, 1.7, 2))) * u * 50;
          [
            [-24, 0, 13],
            [-8, -5, 9],
            [8, -5, 9],
            [24, 0, 13],
          ].forEach(
            ([x, dy, R], i) => (
              orb(
                g,
                W / 2 + x * u,
                y + dy * u,
                R * u * (1 + (Math.floor(q * 8) % 4 === i ? 0.1 : 0)),
                ["#ffb04a", "#8a7aff", "#ff6ab0", "#8ff0ff"][i],
                PLUM,
              ),
              (g.beginPath(),
              g.ellipse(W / 2 + x * u, y + (dy - R * 0.55) * u, R * u * 0.84, R * u * 0.3, 0, 0, TAU),
              (g.fillStyle = "#fff3e0"),
              g.fill())
            ),
          );
          [-1, 1].forEach((s) =>
            trace(
              g,
              [
                [W / 2 + s * u * 34, y - u * 24],
                [W / 2 + s * u * (16 - 6 * Math.sin(q * 25)), y - u * (8 + 7 * Math.abs(Math.sin(q * 25 + s)))],
              ],
              "#ffe0b0",
              u * 1.2,
            ),
          );
        });
      },
    },
    scene: {
      lounge,
      haul(g) {
        space(g);
        (orb(g, W * 0.84, H * 0.24, u * 17, "#ffb06a", "#7a1f4a", "#ffe0b0"), orb(g, W * 0.1, H * 0.8, u * 30, "#b09aff", "#2a0f5a"));
        for (let i = 0; i < 16; i++) {
          let k = (sm * (0.1 + r(i) * 0.14) + r(i + 9)) % 1.2,
            s = u * (2 + r(i + 3) * 5);
          at(
            g,
            W * (1.15 - k * 1.2),
            H * (0.06 + r(i + 20) * 0.88),
            sm * (r(i) - 0.5) * 3 + i,
            s / 10,
            () => (shape(g, "M-12 -4L-6 -12L5 -11L12 -3L9 8L-2 12L-11 7Z", "#8a5a7a"), shape(g, "M-6 -12L5 -11L12 -3L2 -4Z", "#ffc8a8")),
          );
        }
        // the moving truck, in orbit, doing fine
        let y = H * 0.7 + Math.sin(sm * 1.6) * u * 2;
        at(g, W * 0.46, y, -0.07 + Math.sin(sm * 1.1) * 0.02, u * 0.62, () => {
          for (let i = 0; i < 6; i++)
            soft(g, -92 - i * 11 - r(Math.floor(sm * 20) + i) * 6, 6, 15 - i * 1.6, i < 2 ? "255,240,200" : "255,120,60", 0.8 - i * 0.12);
          let l = g.createLinearGradient(0, -34, 0, 24);
          (l.addColorStop(0, "#fff"),
            l.addColorStop(0.5, "#ffe9d8"),
            l.addColorStop(1, "#b07a9a"),
            box(g, -86, -36, 116, 58, 5, PLUM),
            box(g, -83, -33, 110, 52, 3, l),
            poly(
              g,
              [
                [-83, 4],
                [27, -10],
                [27, 2],
                [-83, 16],
              ],
              "#ff7a2a",
            ),
            txt(g, "TRAA-HAUL", -28, -16, 19, { fill: "#d8481a", line: null }),
            txt(g, "MOVING? WE'RE COOL", -28, 12, 7.4, { fill: "#fff", line: null }));
          (shape(g, "M32 -26H50C64 -24 74 -8 80 6L82 22H32Z", "#ff7a2a", PLUM, 3),
            shape(g, "M40 -19H50C58 -17 64 -8 68 0H40Z", "#8ff0ff", PLUM, 2),
            shape(g, "M34 -30L18 -52H30L48 -28Z", "#ffe0b0", PLUM, 2.4),
            shape(g, "M-84 -34L-104 -58H-84L-62 -36Z", "#ffe0b0", PLUM, 2.4));
          [-54, 52].forEach(
            (x) => (
              g.beginPath(),
              g.ellipse(x, 26, 17, 6, 0, 0, TAU),
              (g.fillStyle = "#8ff0ff"),
              g.fill(),
              soft(g, x, 34, 24, "140,240,255", 0.4 + beat * 0.5)
            ),
          );
          (dot(g, 79, 12, 4, "#fff"), flare(g, 80, 12, 9 + beat * 8, 0.9));
        });
        for (let i = 0; i < 3; i++)
          prop(
            g,
            "package",
            W * (0.1 - i * 0.05) + Math.sin(sm + i) * u * 3 + u * 9,
            H * (0.44 + i * 0.13) + Math.cos(sm * 0.8 + i) * u * 4,
            u * 11,
            sm * 0.5 + i,
          );
      },
      luna(g) {
        space(g, "#0a0424", "#3a1a6a", "#a0407a");
        // the moon comes up behind a keyboard as wide as the world
        (orb(g, W * 0.5, H * 0.42, u * 36, "#fff0c0", "#b05a7a"),
          [
            [-0.4, -0.2, 0.16],
            [0.3, 0.2, 0.22],
            [-0.1, 0.5, 0.12],
            [0.35, -0.45, 0.1],
          ].forEach(
            ([x, y, s]) => (
              g.beginPath(),
              g.arc(W * 0.5 + x * u * 36, H * 0.42 + y * u * 36, s * u * 36, 0, TAU),
              (g.fillStyle = "rgba(140,70,110,.28)"),
              g.fill()
            ),
          ));
        let cx = W / 2,
          cy = H * 2.5,
          R0 = H * 1.84,
          R1 = H * 1.42,
          m = 34,
          A = 0.86,
          key = (i, a, b, r0, r1, col, dn_) => {
            g.beginPath();
            (g.arc(cx, cy, r0 - dn_, -Math.PI / 2 + a, -Math.PI / 2 + b),
              g.arc(cx, cy, r1, -Math.PI / 2 + b, -Math.PI / 2 + a, !0),
              g.closePath(),
              (g.fillStyle = col),
              g.fill());
          },
          hitK = (i) => Math.max(0, 1 - ((bt + r(i * 3) * 8) % 8) * 1.4) * (r(i + 5) > 0.4 ? 1 : 0);
        key(0, -A * 1.1, A * 1.1, R0 + u * 1.4, R0 - u, PLUM, 0);
        for (let i = 0; i < m; i++) {
          let a = -A + (i / m) * A * 2,
            b = a + (A * 2) / m,
            h = hitK(i);
          (key(i, a + 0.0012, b - 0.0012, R0, R1, blend("#fff4e4", ["#ff6ab0", "#ffb04a", "#8a7aff"][i % 3], h), h * u * 1.6),
            h > 0.3 && soft(g, cx + Math.sin((a + b) / 2) * R0, cy - Math.cos((a + b) / 2) * R0, u * 11 * h, "255,170,220", h));
        }
        for (let i = 0; i < m; i++)
          [2, 6].includes(i % 7) || key(i, -A + ((i + 0.68) / m) * A * 2, -A + ((i + 1.32) / m) * A * 2, R0, R0 - u * 21, PLUM, 0);
        // notes float off the keys
        for (let i = 0; i < 9; i++) {
          let k = (sm * 0.16 + r(i)) % 1;
          prop(
            g,
            "note",
            W * (0.08 + r(i + 4) * 0.84) + Math.sin(sm * 2 + i) * u * 3,
            H * (0.74 - k * 0.8),
            u * (8 + r(i) * 6),
            Math.sin(sm + i) * 0.3,
            { al: Math.sin(k * Math.PI) },
          );
        }
      },
      polo(g) {
        space(g, "#0c0428", "#4a1f7a", "#ff7a8a");
        let cx = W * 0.5,
          cy = H * 0.5,
          R = u * 30;
        g.save();
        (g.translate(cx, cy), g.rotate(-0.12), g.translate(-cx, -cy));
        let ring = (a, b) =>
          [
            [2.7, "#ffe0b0", 5],
            [2.35, "#ff9ac8", 7],
            [1.95, "#b09aff", 6],
            [1.62, "#ffc88a", 3],
          ].forEach(
            ([m, c, w]) => (
              g.beginPath(),
              g.ellipse(cx, cy + u * 14, R * m, R * m * 0.26, 0, a, b),
              (g.strokeStyle = c),
              (g.lineWidth = u * w),
              (g.globalAlpha = 0.85),
              g.stroke(),
              (g.globalAlpha = 1)
            ),
          );
        (ring(Math.PI, TAU),
          orb(g, cx, cy, R, "#ffb87a", "#8a2a5a"),
          [0.3, 0.05, -0.25].forEach(
            (y) => (
              g.beginPath(),
              g.ellipse(cx, cy + y * R, R * Math.sqrt(1 - y * y) * 0.98, R * 0.05, 0, 0, TAU),
              (g.fillStyle = "rgba(120,30,80,.2)"),
              g.fill()
            ),
          ),
          ring(0, Math.PI));
        // riders gallop round the rings on the beat
        for (let i = 0; i < 3; i++) {
          let a = Math.PI * (0.12 + ((sm * 0.09 + i / 3) % 1) * 0.76),
            x = cx - Math.cos(a) * R * 2.35,
            y = cy + u * 14 + Math.sin(a) * R * 2.35 * 0.26,
            h = Math.abs(Math.sin(bt * Math.PI + i)) * u * 3,
            s = u * (0.24 + Math.sin(a) * 0.12),
            l = Math.sin(bt * Math.PI + i) * 14,
            c = ["#fff0dc", "#ffb8d8", "#c8b8ff"][i];
          at(g, x, y - h, Math.sin(bt * Math.PI + i) * 0.08, s, () => {
            [
              [-26, l],
              [-18, -l],
              [22, l],
              [30, -l],
            ].forEach(([p, q]) =>
              trace(
                g,
                [
                  [p, -34],
                  [p + q * 0.5, -16],
                  [p + q, 0],
                ],
                c,
                7,
              ),
            );
            (shape(
              g,
              "M-38 -52C-44 -30 38 -28 38 -48C46 -60 50 -74 52 -84L66 -78L70 -86L56 -102C40 -100 30 -76 18 -62C0 -66 -28 -66 -38 -52Z",
              c,
              PLUM,
              2.4,
            ),
              shape(g, "M-36 -54C-54 -52 -58 -34 -52 -20", null, "#ff9a5a", 7),
              shape(g, "M50 -100C36 -92 28 -76 20 -62", null, "#ff9a5a", 6));
            (trace(
              g,
              [
                [4, -62],
                [2, -92],
              ],
              PLUM,
              15,
            ),
              trace(
                g,
                [
                  [4, -64],
                  [12, -44],
                ],
                PLUM,
                9,
              ),
              dot(g, 4, -106, 10, "#ffd0a8"),
              shape(g, "M-8 -108C-8 -124 16 -124 16 -108Z", "#ff6ab0", PLUM, 1.6));
            let sw = Math.sin(bt * Math.PI * 0.5 + i) * 1.1;
            at(
              g,
              6,
              -88,
              sw + 1.2,
              1,
              () => (
                trace(
                  g,
                  [
                    [0, 0],
                    [0, 62],
                  ],
                  "#ffe0a0",
                  3,
                ),
                box(g, -11, 60, 22, 7, 3, "#d8481a")
              ),
            );
          });
        }
        let bx = (sm * 0.16) % 1;
        flare(
          g,
          cx - Math.cos(Math.PI * (0.1 + bx * 0.8)) * R * 2.5,
          cy + u * 14 + Math.sin(Math.PI * (0.1 + bx * 0.8)) * R * 0.65 - Math.abs(Math.sin(bx * 19)) * u * 10,
          u * 6,
        );
        g.restore();
      },
    },
    front: { hook: vu, last: vu, luna: vu },
    stat: () => ["78", "revolutions"],
    logo(g, q, d, out) {
      let k = eOut(seg(q, 0, 0.5));
      ((g.globalAlpha = 1 - out), sky(g, ["#1a0838", "#8a2a7a", "#ff8a5a"]), (g.globalAlpha = 1 - out));
      // the lettering is drawn five times, like the lines on a record sleeve
      let px = Math.min(u * 62, W * 0.34),
        cols = ["#ffe9b8", "#ffb04a", "#ff7a5a", "#ff4f9a", "#a04aff"];
      for (let i = 9; i >= 0; i--)
        txt(g, "Traa", W / 2, H * 0.5 + i * u * 2.2 * k, px, {
          fill: null,
          line: cols[i % 5],
          lw: 0.02 + (i ? 0 : 0.02),
          al: (1 - out) * (1 - i * 0.07),
        });
      let l = chrome(g, H * 0.5 - px * 0.4, H * 0.5 + px * 0.36);
      (txt(g, "Traa", W / 2, H * 0.5, px, { fill: l, line: PLUM, lw: 0.025 }), txt(g, "Traa", W / 2, H * 0.5, px, { fill: l, line: null }));
      g.font = `400 ${px}px ${F}`;
      let w = g.measureText("Traa").width / 2;
      (flare(g, W / 2 - w * 0.86, H * 0.5 - px * 0.32, u * 12 * Math.sin(Math.min(1, q / 1) * Math.PI)),
        flare(g, W / 2 + w * (q / d - 0.2), H * 0.5 - px * 0.05, u * 9 * Math.sin((q / d) * Math.PI)));
    },
  };
};
