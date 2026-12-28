// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// 12. FRAUD: printed like money, investigated like a crime. A banknote, a lie detector, a confession, snakes, the red-string board, bad copies
Songs.fraud = () => {
  const GR = "#0f3b2c",
    G2 = "#2f6b4f",
    PAP = "#e9efd9",
    RED = "#c8182a",
    INK = "#10231b",
    TY = '"American Typewriter", "Courier New", Courier, monospace',
    // guilloche: the lace that is hard to forge. One long curve per ring
    lace = (g, cx, cy, R, m, amp, turns, ph, col, w = 0.12, sy = 1) => {
      g.beginPath();
      let N = Math.min(900, m * 14);
      for (let i = 0; i <= N; i++) {
        let a = (i / N) * TAU * turns,
          d0 = R * (1 + amp * Math.sin((a * m) / turns + ph)) * (1 + amp * 0.35 * Math.cos((a * m * 2.5) / turns - ph));
        g[i ? "lineTo" : "moveTo"](cx + Math.cos(a) * d0, cy + Math.sin(a) * d0 * sy);
      }
      ((g.strokeStyle = col), (g.lineWidth = Math.max(0.6, u * w)), g.stroke());
    },
    waves = (g, y, h, m, amp, freq, ph, col, w = 0.1) => {
      g.beginPath();
      for (let j = 0; j < m; j++)
        for (let i = 0; i <= 90; i++) {
          let x = W * (-0.15 + (i / 90) * 1.3),
            yy = y + (j / m) * h + Math.sin((i / 90) * freq + ph + j * 0.32) * amp * (0.4 + Math.sin(j * 0.4 + ph) * 0.6);
          g[i ? "lineTo" : "moveTo"](x, yy);
        }
      ((g.strokeStyle = col), (g.lineWidth = Math.max(0.5, u * w)), g.stroke());
    },
    paper = (g, c = PAP) => (fillAll(g, c), tile("notep", 256, speckle([GR, RED, "#3a6ab8"], 260, 4))(g, 0.2)),
    stamp = (g, s, x, y, px, rot, col = RED, al = 0.9) =>
      at(g, x, y, rot, 1, () => {
        g.font = `700 ${px}px ${TY}`;
        let w = g.measureText(s).width + px * 0.8;
        ((g.globalAlpha = al),
          (g.strokeStyle = col),
          (g.lineWidth = px * 0.1),
          g.strokeRect(-w / 2, -px * 0.75, w, px * 1.5),
          (g.lineWidth = px * 0.035),
          g.strokeRect(-w / 2 + px * 0.13, -px * 0.62, w - px * 0.26, px * 1.24),
          txt(g, s, 0, px * 0.04, px, { fill: col, line: null, font: TY }),
          (g.globalAlpha = 1));
      }),
    // a face made only of lines, the way portraits are engraved. shade = 0..1 thickness at (x,y)
    engrave = (g, x, y, s, liar) => {
      let k = Math.floor(sm * 1.4);
      at(g, x, y, 0, s, () => {
        (g.save(),
          shape(
            g,
            "M-30 -30C-32 -62 32 -62 30 -30C32 -6 24 20 8 32L10 42C30 46 46 52 50 74H-50C-46 52 -30 46 -10 42L-8 32C-24 20 -32 -6 -30 -30Z",
            "#dfe8cf",
          ),
          g.beginPath(),
          g.clip(
            new Path2D(
              "M-30 -30C-32 -62 32 -62 30 -30C32 -6 24 20 8 32L10 42C30 46 46 52 50 74H-50C-46 52 -30 46 -10 42L-8 32C-24 20 -32 -6 -30 -30Z",
            ),
          ));
        g.fillStyle = GR;
        for (let j = 0; j < 66; j++) {
          let yy = -62 + j * 2.1;
          g.beginPath();
          let top = [],
            bot = [];
          for (let i = 0; i <= 30; i++) {
            let xx = -50 + (i / 30) * 100,
              d0 = Math.abs(xx) / 30,
              sh = yy > 34 ? 0.5 + (0.5 * Math.abs(xx)) / 50 : Math.min(1, d0 * d0 * 0.8 + (xx > 0 ? 0.28 : 0.05) + (yy > 14 ? 0.2 : 0)),
              c = yy + Math.sqrt(Math.max(0, 1 - Math.min(1, d0) ** 2)) * 5;
            (top.push([xx, c - sh * 0.95]), bot.unshift([xx, c + sh * 0.95]));
          }
          top.concat(bot).forEach(([p, q], i) => g[i ? "lineTo" : "moveTo"](p, q));
          (g.closePath(), g.fill());
        }
        g.restore();
        // hair, suit, tie; eyes slide sideways when it lies
        (shape(g, "M-32 -26C-40 -74 40 -76 33 -26C30 -38 26 -46 14 -48C0 -44 -16 -44 -22 -48C-28 -42 -30 -36 -32 -26Z", GR),
          shape(g, "M-50 74C-46 54 -28 48 -12 44L0 62L12 44C28 48 46 54 50 74Z", GR),
          shape(g, "M-12 44L0 62L12 44L6 40H-6Z", "#fff"),
          shape(g, "M-4 60H4L6 74H-6Z", RED));
        let l = Math.sin(sm * 1.7) * 5;
        [-12, 12].forEach(
          (e) => (
            shape(g, `M${e - 9} -16Q${e} -25 ${e + 9} -16Q${e} -10 ${e - 9} -16Z`, "#fff", GR, 1.6),
            dot(g, e + l, -16.4, 3.6, GR),
            trace(
              g,
              [
                [e - 9, -28 - (e < 0 ? 2 : 0)],
                [e + 9, -27],
              ],
              GR,
              2.6,
            )
          ),
        );
        // the nose grows
        let nz = liar * 46;
        (shape(g, `M-3 -14L-6 2L${-2 + 0} 6L${6 + nz} ${3 - nz * 0.06}L${6 + nz} ${-1 - nz * 0.06}L3 -4Z`, "#dfe8cf", GR, 1.6),
          trace(
            g,
            [
              [-9, 16],
              [0, 18.5],
              [10, 15 - Math.sin(sm * 9) * 2],
            ],
            GR,
            2.6,
          ));
      });
    },
    str = (g, a, b, sag = 4) => {
      // red string with a shadow
      let p = [];
      for (let i = 0; i <= 12; i++) p.push([mix(a[0], b[0], i / 12), mix(a[1], b[1], i / 12) + Math.sin((i / 12) * Math.PI) * u * sag]);
      (trace(
        g,
        p.map(([x, y]) => [x + u * 0.6, y + u]),
        "rgba(0,0,0,.35)",
        u * 0.6,
      ),
        trace(g, p, RED, u * 0.55));
    };
  const note = (g, s) => {
    let v = s.id === "back" ? 1 : 0;
    paper(g, v ? "#efe0d2" : PAP);
    let A = v ? "#7a1f2a" : GR,
      C = v ? "#b8606a" : G2;
    big(g, "notelace" + v, (o) => {
      waves(o, -H * 0.05, H * 1.1, 34, u * 2.4, 22, 0, rgba(C, 0.34), 0.12);
      for (let i = 0; i < 5; i++)
        [0.16, 0.84].forEach((x) => lace(o, W * x, H * 0.5, u * (8 + i * 6.5), 24 + i * 6, 0.12, 5, i, rgba(A, 0.6), 0.14));
    });
    // the living part: rosettes that turn on the beat
    [0.16, 0.84].forEach((x, q) => {
      for (let i = 0; i < 3; i++)
        lace(
          g,
          W * x,
          H * 0.5,
          u * (14 + i * 9) * (1 + beat * 0.03),
          18 + i * 8,
          0.16,
          5,
          (q ? -1 : 1) * (sm * 0.5 + i),
          rgba([RED, A, "#b8860b"][i], 0.7),
          0.16,
        );
    });
    (box(g, W * 0.05, H * 0.1, W * 0.9, u, 0, A),
      box(g, W * 0.05, H * 0.9, W * 0.9, u, 0, A),
      box(g, W * 0.05, H * 0.1, u, H * 0.8, 0, A),
      box(g, W * 0.95 - u, H * 0.1, u, H * 0.81, 0, A));
    [
      [0.1, 0.19],
      [0.9, 0.19],
      [0.1, 0.81],
      [0.9, 0.81],
    ].forEach(
      ([x, y], i) => (
        dot(g, W * x, H * y, u * 8, A),
        lace(g, W * x, H * y, u * 6.6, 16, 0.12, 3, sm * 0.6 + i, PAP, 0.14),
        txt(g, v ? "0" : "13", W * x, H * y + u * 0.4, u * 8, { fill: PAP, line: null, font: TY })
      ),
    );
    (txt(g, v ? "NOT LEGAL TENDER" : "THE BANK OF DONNA", W * 0.5, H * 0.18, u * 7, { fill: A, line: null, font: TY }),
      txt(g, "SERIES 2026   SW " + String(40807019 + Math.floor(bt)).padStart(8, "0") + " F", W * 0.5, H * 0.85, u * 4.2, {
        fill: RED,
        line: null,
        font: TY,
      }));
    // portrait in an oval
    (g.beginPath(),
      g.ellipse(W * 0.5, H * 0.52, u * 26, u * 32, 0, 0, TAU),
      (g.fillStyle = v ? "#f6eadd" : "#f4f7e8"),
      g.fill(),
      (g.strokeStyle = A),
      (g.lineWidth = u * 1.2),
      g.stroke());
    for (let i = 0; i < 2; i++) lace(g, W * 0.5, H * 0.52, u * (29 + i * 2.4), 46, 0.03, 1, i + sm * 0.3, A, 0.18, 1.2);
    (g.save(),
      g.beginPath(),
      g.ellipse(W * 0.5, H * 0.52, u * 25.6, u * 31.6, 0, 0, TAU),
      g.clip(),
      engrave(g, W * 0.5, H * 0.53, u * 0.46, v ? 0.5 + 0.5 * Math.sin(bt * 0.785) : 0.25 * beat),
      g.restore());
    v && engrave(g, W * 0.5, H * 0.53, 0.0001, 0);
    // it flickers: under the lamp it is obviously fake
    let uv = Math.max(0, Math.sin(bt * 0.196 - 1)) ** 6;
    uv > 0.05 &&
      ((g.globalAlpha = uv * 0.86),
      fillAll(g, "#1a0f5a"),
      (g.globalAlpha = uv),
      txt(g, v ? "FAKE" : "REAL?", W * 0.5, H * 0.54, u * 50, { fill: "#8a7aff", line: null, rot: -0.12 }),
      waves(g, 0, H, 14, u * 3, 14, sm, "rgba(120,255,220,.5)", 0.2),
      (g.globalAlpha = 1));
  };
  return {
    font: TY,
    dark: INK,
    paper: "#f3f0dc",
    fps: 20,
    veil: "#06140e",
    st: {
      line: INK,
      w: 2.2,
      halo: ["#f3f0dc", 7],
      map: (c) =>
        c[0] !== "#"
          ? c
          : ((a) => (a[0] > a[1] * 1.7 && a[0] > a[2] * 1.4 ? RED : blend(GR, "#f3f6e4", Math.min(1, lum(c) * 1.1))))(
              [1, 3, 5].map((i) => parseInt(c.length < 5 ? c[(i + 1) / 2] + c[(i + 1) / 2] : c.slice(i, i + 2), 16)),
            ),
      hatch: (g) => {
        if (mem.hat) return mem.hat;
        let c = document.createElement("canvas");
        ((c.width = 8), (c.height = 8));
        let x = c.getContext("2d");
        ((x.strokeStyle = "rgba(15,59,44,.5)"), (x.lineWidth = 1.5), x.beginPath());
        for (let i = -8; i < 16; i += 4) (x.moveTo(i, 8), x.lineTo(i + 8, 0));
        return (x.stroke(), (mem.hat = g.createPattern(c, "repeat")));
      },
    },
    card: "paper",
    wipe: "rise",
    per: 16,
    secs: [
      { id: "note", at: 0, a: GR, b: "#ffe9a8", veil: 0.1 },
      {
        id: "lie",
        at: 17,
        on: /through the phone/i,
        a: "#1f6a4a",
        b: "#ffd76a",
        who: "EXHIBIT A",
        tag: "THE LIE DETECTOR",
        icon: "phone",
        wipe: "tear",
        veil: 0.12,
      },
      {
        id: "sin",
        at: 38,
        on: /know you lie|kneel/i,
        a: RED,
        b: "#ffe0a0",
        who: "EXHIBIT B",
        tag: "THE CONFESSION",
        icon: "wine",
        wipe: "fade",
        veil: 0.18,
        bounce: 0.006,
      },
      {
        id: "snakes",
        at: 56,
        on: /cannot .*with you|taught you the game/i,
        a: "#0f5a3a",
        b: "#ffd76a",
        who: "EXHIBIT C",
        tag: "THE SNAKES IN THE GANG",
        icon: "snake",
        wipe: "ink",
        veil: 0.14,
        drop: 1,
        bounce: 0.03,
      },
      {
        id: "board",
        at: 78,
        on: /taking my distance|virus/i,
        a: RED,
        b: "#ffe9a8",
        who: "EXHIBIT D",
        tag: "IT ALL CONNECTS",
        icon: "map",
        veil: 0.12,
      },
      {
        id: "copy",
        at: 101,
        on: /copy the style|too many of you/i,
        a: "#3a5a8a",
        b: "#ffd76a",
        who: "EXHIBIT E",
        tag: "A COPY OF A COPY",
        icon: "print",
        wipe: "blinds",
        veil: 0.12,
      },
      {
        id: "back",
        scene: "note",
        at: 122,
        on: /steppin.? outside/i,
        a: "#7a1f2a",
        b: "#ffe9a8",
        logo: !0,
        veil: 0.12,
        drop: 1,
        bounce: 0.025,
      },
    ],
    words: [
      ["fraud", "logo"],
      ["steppin outside", "shoe", "row", { size: 18 }],
      ["trippin", "mushroom", "row"],
      ["unlimited", "count8"],
      ["fried", "fries", "burst"],
      ["lye", "bottle", "pop"],
      ["mama", "house", "stamp"],
      ["cry", "drops"],
      ["guy", "badge"],
      ["mouth spray", "megaphone", "pair"],
      ["spin", "vinyl", "pop", { wc: "wspin" }],
      ["lie", "nose"],
      ["kneel bow", "cross", "pop"],
      ["wine drink", "wine", "row"],
      ["right", "verdict"],
      ["high", "balloon", "burst"],
      ["fine", "stamped"],
      ["fly", "plane", "cross", { y: 0.24 }],
      ["rules", "receipt", "stamp"],
      ["legit", "verdict"],
      ["pissed mad", "bomb", "pop"],
      ["bulletproof", "dents"],
      ["game", "pad", "pop"],
      ["snake snakes", "snake", "pair", { size: 46 }],
      ["looney tunes", "that"],
      ["goofy", "shoe", "toss", { m: 5, size: 24 }],
      ["bank", "moneybag", "row"],
      ["dust", "dustoff"],
      ["work", "suit", "pop"],
      ["distance", "apart"],
      ["virus", "virus", "burst"],
      ["business", "suit", "stamp"],
      ["ignore", "ghosted"],
      ["aim", "scope"],
      ["dolly", "mask", "pop"],
      ["clip", "bullet", "rain", { size: 12 }],
      ["heavy", "barbell", "stamp", { size: 40 }],
      ["recognize", "redact"],
      ["sick", "virus", "orbit"],
      ["dollars gualas", "bill", "rain", { size: 16 }],
      ["honest", "halo", "sit"],
      ["myself", "mirror", "pop", { size: 34 }],
      ["wrist", "clock", "pop"],
      ["proof", "camera", "stamp"],
      ["crew", "copies"],
      ["copy style", "copies"],
      ["groove", "vinyl", "row"],
      ["net", "tv", "pop"],
      ["fame", "star", "burst"],
      ["pressure", "gauge"],
      ["strange", "alien", "pop"],
      ["name", "redact"],
    ].filter((w) => w[1]),
    fx: {
      count8() {
        add(1.6, (g, k, q) =>
          txt(g, "\u221e", W / 2, free(u * 40).y, u * 52 * eBack(seg(q, 0, 0.2)), {
            fill: "#ffd76a",
            line: INK,
            lw: 0.05,
            font: HV_,
            al: 1 - seg(k, 0.8, 1),
            rot: q * 0.3,
          }),
        );
      },
      drops(el) {
        add(1.8, (g, k, q, it) => {
          let c = rect(el);
          for (let i = 0; i < 12; i++) {
            let p = seg(q, r(it.s + i) * 0.7, 0.9 + r(it.s + i) * 0.8);
            p > 0 &&
              p < 1 &&
              at(g, c.x + (r(it.s + i + 3) - 0.5) * c.w, c.y + p * p * H * 0.6, 0, u * 0.13, () =>
                shape(g, "M0 -30C12 -8 20 2 20 12A20 20 0 0 1 -20 12C-20 2 -12 -8 0 -30Z", "#dfe8cf", GR, 5),
              );
          }
        });
      },
      badge(el, b) {
        hit(0.07);
        add(1.8, (g, k, q) => {
          let y = free(u * 34).y - (1 - eBack(seg(q, 0, 0.3)) + eIn(seg(q, 1.5, 1.8))) * u * 70;
          (trace(
            g,
            [
              [W * 0.78 - u * 6, -H * 0.1],
              [W * 0.78, y - u * 14],
            ],
            RED,
            u * 1.4,
          ),
            at(
              g,
              W * 0.78,
              y,
              Math.sin(q * 5) * 0.12 * Math.exp(-q),
              u * 0.3,
              () => (
                box(g, -46, -52, 92, 104, 6, INK),
                box(g, -42, -48, 84, 96, 4, "#f3f0dc"),
                box(g, -42, -48, 84, 20, 4, RED),
                txt(g, "VISITOR", 0, -37, 13, { line: null, font: TY }),
                engrave(g, 0, 4, 0.42, 0),
                txt(g, "\u201cTHE GUY\u201d", 0, 41, 11, { fill: INK, line: null, font: TY })
              ),
            ));
        });
      },
      nose(el) {
        (hit(0.08), (mem.lie = sm), (mem.lies = (mem.lies || 0) + 1));
        add(1.5, (g, k, q) => {
          let p = eBack(seg(q, 0, 0.18));
          stamp(g, "LIE", W * 0.8, free(u * 30).y, u * 15 * (2 - p), -0.18, RED, p * (1 - seg(k, 0.8, 1)));
        });
      },
      verdict(el, b) {
        (hit(0.1),
          add(1.5, (g, k, q) =>
            stamp(g, "VOID", W * 0.22, free(u * 30).y, u * 14 * (2 - eIn(seg(q, 0, 0.12))), 0.16, RED, 1 - seg(k, 0.8, 1)),
          ));
      },
      stamped(el) {
        (hit(0.1),
          add(1.4, (g, k, q) =>
            stamp(g, "FINE", W * 0.78, free(u * 30).y, u * 14 * (2 - eIn(seg(q, 0, 0.12))), -0.12, GR, 1 - seg(k, 0.8, 1)),
          ));
      },
      dents(el, b) {
        for (let i = 0; i < 6; i++)
          after(
            i * 80,
            () => (
              hit(0.05),
              add(1.2, (g, k, q) => {
                // flattened against the glass
                let x = W * (0.12 + ((i * 0.31) % 0.8)),
                  y = H * (0.16 + ((i * 0.47) % 0.7));
                ((g.globalAlpha = 1 - seg(k, 0.6, 1)),
                  burst(g, x, y, u * 3, u * 10 * eOut(seg(q, 0, 0.1)), 9, "rgba(255,255,255,.8)", GR, u * 0.4),
                  dot(g, x, y + q * q * u * 40, u * 1.8, "#b8860b"),
                  (g.globalAlpha = 1));
              })
            ),
          );
      },
      that(el) {
        add(
          1.6,
          (g, k, q) => {
            // cartoon rings, closing in
            let c = rect(el),
              R = mix(W * 0.8, Math.max(u * 24, c.w * 0.7), eOut(seg(q, 0, 0.4))) + eIn(seg(q, 1.2, 1.6)) * W;
            for (let i = 5; i >= 0; i--) hoop(g, c.x, c.y, R + i * u * 9, ["#c8182a", "#e8862a", "#ffd76a"][i % 3], u * 8.6);
          },
          0,
        );
      },
      dustoff(el) {
        let c = rect(el);
        (el.animate(
          [
            { opacity: 1 },
            { opacity: 0, filter: "blur(12px)", transform: "translateX(.5em)", offset: 0.4 },
            { opacity: 0, offset: 0.7 },
            { opacity: 1 },
          ],
          { duration: 1500 },
        ),
          add(1.5, (g, k, q, it) => {
            for (let i = 0; i < 90; i++) {
              let p = seg(q, r(it.s + i) * 0.3, 1.5);
              ((g.globalAlpha = 1 - p),
                box(
                  g,
                  c.x + (r(it.s + i + 200) - 0.5) * c.w + p * p * u * 50 * r(i + 3),
                  c.y + (r(it.s + i + 400) - 0.5) * c.h * 0.6 - p * u * 14 * r(i + 8),
                  u * 0.9,
                  u * 0.9,
                  0,
                  i % 3 ? "#f3f0dc" : G2,
                ));
            }
            g.globalAlpha = 1;
          }));
      },
      apart(el) {
        let c = nowEl();
        (el.animate([{ letterSpacing: "0em" }, { letterSpacing: ".34em", offset: 0.4 }, { letterSpacing: "0em" }], {
          duration: 1400,
          easing: "ease-in-out",
        }),
          Do.pair("arrow", rect(el), { size: 24 }));
      },
      ghosted(el) {
        el.animate(
          [
            { opacity: 1 },
            { opacity: 0.12, filter: "blur(3px)", offset: 0.3 },
            { opacity: 0.12, filter: "blur(3px)", offset: 0.7 },
            { opacity: 1 },
          ],
          { duration: 1500 },
        );
      },
      scope(el, b) {
        hit(0.06);
        add(1.8, (g, k, q) => {
          let c = rect(el),
            e = eOut(seg(q, 0, 0.4)),
            x = mix(W * 0.1, c.x, e) + Math.sin(q * 7) * u * 1.4,
            y = mix(H * 0.1, c.y, e) + Math.cos(q * 6) * u * 1.4,
            o = 1 - seg(q, 1.5, 1.8);
          ((g.globalAlpha = o),
            hoop(g, x, y, u * 18, RED, u * 0.9),
            hoop(g, x, y, u * 9, RED, u * 0.4),
            [0, 1, 2, 3].forEach((i) =>
              trace(
                g,
                [
                  [x + Math.cos(i * 1.571) * u * 5, y + Math.sin(i * 1.571) * u * 5],
                  [x + Math.cos(i * 1.571) * u * 25, y + Math.sin(i * 1.571) * u * 25],
                ],
                RED,
                u * 0.6,
              ),
            ),
            dot(g, x, y, u * 0.9, RED),
            (g.globalAlpha = 1));
        });
      },
      redact(el) {
        add(1.5, (g, k, q) => {
          let c = rect(el),
            p = eOut(seg(q, 0, 0.18)),
            o = eIn(seg(q, 1.1, 1.5));
          box(g, c.x - c.w * 0.56 + c.w * 1.12 * o, c.y - c.h * 0.42, c.w * 1.12 * (p - o), c.h * 0.84, 0, "#0a0f0c");
        });
      },
      copies(el, b) {
        ((mem.scan = sm), hit(0.05));
        add(
          1.6,
          (g, k, q) => {
            // every copy comes out paler
            for (let i = 6; i > 0; i--) {
              let e = eOut(seg(q, i * 0.05, 0.3 + i * 0.05));
              txt(g, el.textContent, b.x + i * u * 3.4 * e, b.y + i * u * 5.4 * e, b.h * 0.72, {
                fill: INK,
                line: null,
                font: TY,
                al: (0.72 - i * 0.1) * (1 - seg(k, 0.75, 1)),
              });
            }
          },
          0,
        );
      },
      gauge(el) {
        (Fx.shake(el),
          add(1.8, (g, k, q) => {
            let x = W * 0.8,
              y = H * 0.84 + (1 - eBack(seg(q, 0, 0.25)) + eIn(seg(q, 1.5, 1.8))) * u * 50,
              a = Math.PI * (1 + Math.min(0.98, 0.1 + q * 0.6)) + Math.sin(q * 40) * 0.05;
            (dot(g, x, y, u * 17, INK), dot(g, x, y, u * 15.4, "#f3f0dc"));
            for (let i = 0; i <= 10; i++)
              trace(
                g,
                [
                  [x + Math.cos(Math.PI * (1 + i / 10)) * u * 13, y + Math.sin(Math.PI * (1 + i / 10)) * u * 13],
                  [x + Math.cos(Math.PI * (1 + i / 10)) * u * 10.6, y + Math.sin(Math.PI * (1 + i / 10)) * u * 10.6],
                ],
                i > 7 ? RED : INK,
                u * 0.6,
              );
            (trace(
              g,
              [
                [x, y],
                [x + Math.cos(a) * u * 12, y + Math.sin(a) * u * 12],
              ],
              RED,
              u,
            ),
              dot(g, x, y, u * 1.8, INK),
              txt(g, "PSI", x, y + u * 7, u * 4.4, { fill: INK, line: null, font: TY }));
            q > 0.9 &&
              [0, 1, 2].forEach((i) =>
                puff(
                  g,
                  x + (i - 1) * u * 8,
                  y - u * (17 + (q - 0.9) * 22),
                  u * (3 + (q - 0.9) * 9),
                  "240,244,230",
                  "255,255,255",
                  0.7 * (1 - seg(q, 1.3, 1.8)),
                ),
              );
          }));
      },
    },
    scene: {
      note,
      lie(g) {
        // a strip chart that knows
        (fillAll(g, "#cfe0c0"),
          big(g, "chart", (o) => {
            for (let i = -10; i < 90; i++)
              (trace(
                o,
                [
                  [i * u * 2.6, -H * 0.2],
                  [i * u * 2.6, H * 1.2],
                ],
                i % 5 ? "rgba(47,107,79,.2)" : "rgba(47,107,79,.5)",
                u * 0.14,
              ),
                trace(
                  o,
                  [
                    [-W * 0.2, i * u * 2.6],
                    [W * 1.2, i * u * 2.6],
                  ],
                  i % 5 ? "rgba(47,107,79,.2)" : "rgba(47,107,79,.5)",
                  u * 0.14,
                ));
          }));
        let hot = Math.max(0, 1 - (sm - (mem.lie || -9)) / 2.4),
          pen = W * 0.74;
        [
          ["BREATH", 0.2, 1.4, 3],
          ["PULSE", 0.45, 6, 5],
          ["SWEAT", 0.7, 0.7, 4],
        ].forEach(([s, y, f, a], j) => {
          let p = [],
            Y = (x) => {
              let q = sm - (pen - x) / (u * 26),
                spk = Math.max(0, 1 - Math.abs(((q * 0.41 + j * 0.13) % 1) - 0.5) * 9),
                l = Math.max(0, 1 - Math.abs(q - (mem.lie || -9)) / 1.4);
              return (
                H * y +
                (Math.sin(q * f * 2) + 0.4 * Math.sin(q * f * 5.3) + (r(Math.floor(q * 30) + j * 99) - 0.5) * (1 + spk * 5 + l * 12)) *
                  u *
                  a *
                  0.55
              );
            };
          for (let x = -W * 0.1; x < pen; x += u * 0.9) p.push([x, Y(x)]);
          (trace(g, p, j === 1 ? RED : INK, u * 0.55),
            trace(
              g,
              [
                [pen, Y(pen)],
                [W * 0.9, H * (0.36 + j * 0.12)],
              ],
              "#5a6a60",
              u * 1.2,
            ),
            dot(g, pen, Y(pen), u * 1.1, INK),
            txt(g, s, W * 0.06, H * y - u * 9, u * 3.8, { fill: INK, line: null, align: "left", font: TY }));
        });
        // the machine and the phone it is wired to
        (box(g, W * 0.86, H * 0.2, W * 0.3, H * 0.62, u * 2, INK),
          box(g, W * 0.87, H * 0.22, W * 0.28, H * 0.58, u * 1.4, "#3a5a4a"),
          dot(g, W * 0.915, H * 0.31, u * 4, hot > 0.1 || beat > 0.8 ? "#ff3a3a" : "#5a1a1a"),
          hot > 0.1 && glow(g, W * 0.915, H * 0.31, u * 26, "#ff3a3a", hot),
          txt(g, hot > 0.1 ? "LIE" : "HMM", W * 0.918, H * 0.42, u * 5, {
            fill: hot > 0.1 ? "#ff8a8a" : "#c8e8c0",
            line: null,
            font: TY,
          }),
          [0, 1, 2].forEach((i) =>
            at(g, W * 0.915, H * (0.52 + i * 0.09), sm + i, u, () => (dot(g, 0, 0, 2.8, INK), box(g, -0.5, -2.6, 1, 2.6, 0, "#f3f0dc"))),
          ));
        at(g, W * 0.24, H * 0.88, -0.12 + Math.sin(sm * 40) * 0.02 * (Math.floor(bt / 2) % 4 === 0 ? 1 : 0), u * 0.6, () =>
          prop(g, "phone", 0, 0, 58, 0),
        );
        (g.beginPath(),
          g.moveTo(W * 0.3, H * 0.9),
          g.bezierCurveTo(W * 0.5, H * 1.05, W * 0.6, H * 0.8, W * 0.88, H * 0.8),
          (g.strokeStyle = INK),
          (g.lineWidth = u * 1.2),
          g.stroke());
        for (let i = 0; i < 5; i++)
          prop(g, "bill", ((r(i) + sm * 0.05) % 1.2) * W - W * 0.1, H * (0.96 + (i % 2) * 0.03), u * 15, 0.04 * (i - 2));
      },
      sin(g) {
        // stained glass, engraved light, a cup that is offered
        (sky(g, ["#0a1a14", "#12382a", "#1f4a38"]),
          big(g, "pews", (o) => waves(o, 0, H, 60, u * 0.8, 9, 0, "rgba(233,239,217,.09)", 0.16)));
        let cx = W * 0.5,
          cy = H * 0.36,
          R = u * 29;
        for (let i = 0; i < 9; i++)
          ((g.globalAlpha = 0.08 + 0.05 * Math.sin(sm + i)),
            poly(
              g,
              [
                [cx, cy],
                [cx + Math.cos(0.5 + i * 0.27) * W, cy + Math.sin(0.5 + i * 0.27) * W],
                [cx + Math.cos(0.62 + i * 0.27) * W, cy + Math.sin(0.62 + i * 0.27) * W],
              ],
              ["#ffd76a", "#ff8a8a", "#8ae0c0"][i % 3],
            ));
        g.globalAlpha = 1;
        dot(g, cx, cy, R * 1.08, INK);
        for (let j = 0; j < 3; j++)
          for (let i = 0; i < 12; i++) {
            let a = (i / 12) * TAU + (j % 2 ? 0.26 : 0) + sm * 0.04 * (j - 1),
              r0 = R * [0.18, 0.46, 0.76][j],
              r1 = R * [0.43, 0.73, 1][j],
              on = 0.5 + 0.5 * Math.sin(bt * 0.785 + i * 1.7 + j * 2);
            poly(
              g,
              [
                [cx + Math.cos(a - 0.22) * r0, cy + Math.sin(a - 0.22) * r0],
                [cx + Math.cos(a - 0.24) * r1, cy + Math.sin(a - 0.24) * r1],
                [cx + Math.cos(a) * r1 * 1.03, cy + Math.sin(a) * r1 * 1.03],
                [cx + Math.cos(a + 0.24) * r1, cy + Math.sin(a + 0.24) * r1],
                [cx + Math.cos(a + 0.22) * r0, cy + Math.sin(a + 0.22) * r0],
              ],
              blend([RED, "#1f7a5a", "#e0a82a", "#2a5a9a"][(i + j * 2) % 4], "#ffffff", on * 0.35),
            );
          }
        (dot(g, cx, cy, R * 0.16, "#ffe9a8"), soft(g, cx, cy, u * 50, "255,220,140", 0.35 + beat * 0.15));
        // columns and candles
        [0.04, 0.2, 0.8, 0.96].forEach(
          (x) => (
            box(g, W * x - u * 5, -H * 0.2, u * 10, H * 1.4, 0, "#0c1f17"),
            [-3, -1, 1, 3].forEach((q) => box(g, W * x + q * u - u * 0.2, -H * 0.2, u * 0.4, H * 1.4, 0, "rgba(233,239,217,.3)"))
          ),
        );
        // someone kneels
        at(g, W * 0.3, H * 0.95, 0, u * 0.62, () => {
          let b = eIO(seg(k0, 0.05, 0.4)) * 0.5 + Math.sin(sm) * 0.02;
          (shape(g, "M-34 0C-36 -14 -20 -18 -4 -18L20 -16C26 -10 26 0 20 0Z", INK, "#e9efd9", 1.6),
            at(
              g,
              -6,
              -16,
              b,
              1,
              () => (
                shape(g, "M-16 2C-22 -30 -12 -50 4 -50C16 -48 18 -22 12 2Z", INK, "#e9efd9", 1.6),
                dot(g, 7, -60, 12.6, "#e9efd9"),
                dot(g, 7, -60, 11, INK),
                trace(
                  g,
                  [
                    [6, -40],
                    [26, -34],
                    [32, -48],
                  ],
                  "#e9efd9",
                  8,
                ),
                trace(
                  g,
                  [
                    [6, -40],
                    [26, -34],
                    [32, -48],
                  ],
                  INK,
                  5.4,
                )
              ),
            ));
        });
        // and the wine, poured by nobody
        let y = H * 0.74 + Math.sin(sm * 1.2) * u * 2;
        (soft(g, W * 0.68, y, u * 26, "255,215,120", 0.5),
          prop(g, "wine", W * 0.68, y, u * 36, Math.sin(sm * 0.9) * 0.08),
          prop(g, "halo", W * 0.68, y - u * 21, u * 26, 0));
        for (let i = 0; i < 7; i++)
          (box(g, W * (0.08 + i * 0.14) - u, H * 0.97, u * 2, u * 8, 0, PAP),
            soft(g, W * (0.08 + i * 0.14), H * 0.955, u * (6 + beat * 3), "255,210,110", 0.9));
      },
      snakes(g) {
        // the lace on the note was scales all along
        (fillAll(g, "#0c2e21"),
          big(g, "scales", (o) => {
            for (let j = -2; j < 26; j++)
              for (let i = -2; i < 34; i++) {
                let x = i * u * 6 + (j % 2) * u * 3,
                  y = j * u * 4.4;
                (poly(
                  o,
                  [
                    [x, y - u * 4],
                    [x + u * 2.8, y],
                    [x, y + u * 4],
                    [x - u * 2.8, y],
                  ],
                  blend("#0f3b2c", "#1f5a44", r(i * 3 + j * 7)),
                ),
                  trace(
                    o,
                    [
                      [x, y - u * 4],
                      [x + u * 2.8, y],
                    ],
                    "rgba(233,239,217,.12)",
                    u * 0.2,
                  ));
              }
          }));
        for (let q = 0; q < 4; q++) {
          // each snake is one banknote ribbon sliding through itself
          let P = [],
            y0 = H * [0.16, 0.42, 0.68, 0.94][q],
            d_ = q % 2 ? -1 : 1,
            L = W * 0.95,
            h0 = (((sm * u * (11 + q * 2)) / W + q * 0.31) % 2) * W;
          for (let i = 0; i <= 54; i++) {
            let x = h0 - (i / 54) * L;
            P.push([d_ > 0 ? x : W - x, y0 + Math.sin(x / (u * 15) + q) * u * 6]);
          }
          (trace(g, P, INK, u * 9.6), trace(g, P, ["#cfe0c0", "#ffd76a", "#cfe0c0", "#e88a8a"][q], u * 7.8));
          for (let i = 2; i < 52; i += 3) {
            let [x, y] = P[i],
              a = Math.atan2(P[i - 1][1] - P[i + 1][1], P[i - 1][0] - P[i + 1][0]);
            at(g, x, y, a, u, () => (shape(g, "M-2.6 0L0 -2.8L2.6 0L0 2.8Z", null, GR, 0.5), i % 2 && dot(g, 0, 0, 0.7, RED)));
          }
          let [hx, hy] = P[0],
            a = Math.atan2(P[0][1] - P[2][1], P[0][0] - P[2][0]),
            op = beat * 0.5;
          at(g, hx, hy, a, u * 0.2, () => {
            let c = ["#cfe0c0", "#ffd76a", "#cfe0c0", "#e88a8a"][q];
            (Math.sin(sm * 5 + q) > 0 &&
              (trace(
                g,
                [
                  [34, 0],
                  [58, 0],
                ],
                RED,
                4,
              ),
              trace(
                g,
                [
                  [58, 0],
                  [70, -8],
                ],
                RED,
                3,
              ),
              trace(
                g,
                [
                  [58, 0],
                  [70, 8],
                ],
                RED,
                3,
              )),
              at(g, 0, 0, op, 1, () => shape(g, "M-20 4H34C40 14 20 26 -4 24C-14 22 -20 14 -20 4Z", c, INK, 5)),
              at(
                g,
                0,
                0,
                -op,
                1,
                () => (
                  shape(g, "M-20 -2C-22 -18 -8 -28 6 -26C24 -24 42 -10 36 0H-20Z", c, INK, 5),
                  dot(g, 10, -14, 5.4, RED),
                  box(g, 9, -18, 2, 8, 1, INK)
                ),
              ));
          });
        }
        // three-card monte
        for (let i = 0; i < 3; i++) {
          let p = (bt / 2) % 1,
            sw = Math.floor(bt / 2) % 3,
            a = sw,
            b = (sw + 1) % 3,
            x = i === a ? mix(a, b, eIO(p)) : i === b ? mix(b, a, eIO(p)) : i,
            z = i === a ? Math.sin(p * Math.PI) : i === b ? -Math.sin(p * Math.PI) : 0;
          at(
            g,
            W * (0.3 + x * 0.2),
            H * 0.84 - z * u * 7,
            z * 0.2,
            u * 0.3 * (1 + z * 0.12),
            () => (
              box(g, -32, -44, 64, 88, 6, INK),
              box(g, -29, -41, 58, 82, 4, "#f3f0dc"),
              box(g, -24, -36, 48, 72, 3, RED),
              g.beginPath(),
              g.clip,
              txt(g, "?", 0, 4, 44, { fill: "#f3f0dc", line: null, font: TY })
            ),
          );
        }
      },
      board(g) {
        // cork, photos, string. The detective has not slept
        big(g, "cork", (o) => {
          fillAll(o, "#b88a55");
          for (let i = 0; i < 2600; i++)
            box(
              o,
              W * (r(i) * 1.3 - 0.15),
              H * (r(i + 3000) * 1.3 - 0.15),
              u * (0.2 + r(i + 7) * 0.7),
              u * (0.2 + r(i + 8) * 0.5),
              0,
              ["#9a6e3e", "#d0a26a", "#7a5228"][i % 3],
            );
          (box(o, -W * 0.2, -H * 0.2, W * 1.4, H * 0.24, 0, "#4a2f18"), box(o, -W * 0.2, H * 0.97, W * 1.4, H * 0.24, 0, "#4a2f18"));
        });
        let P = [
            [0.13, 0.42, -0.08, "phone", "CALLS: 42"],
            [0.32, 0.22, 0.05, "snake", "HIS GANG"],
            [0.52, 0.17, -0.03, "mask", "WHO?"],
            [0.72, 0.24, 0.07, "bill", "FAKE"],
            [0.9, 0.36, -0.06, "coupe", "RENTED"],
            [0.15, 0.78, 0.06, "receipt", "UNPAID"],
            [0.37, 0.83, -0.05, "clock", "11:13"],
            [0.63, 0.83, 0.04, "shoe", "SIZE 13"],
            [0.87, 0.77, -0.07, "house", "MAMA'S"],
          ],
          on = Math.floor(bt / 2) % P.length;
        P.forEach(([x, y, a, nm, s], i) =>
          at(
            g,
            W * x,
            H * y,
            a + Math.sin(sm * 0.8 + i) * 0.012,
            u * 0.3 * (on === i ? 1.08 : 1),
            () => (
              box(g, -38, -40, 80, 92, 2, "rgba(0,0,0,.35)"),
              box(g, -42, -46, 84, 94, 2, "#f7f4e6"),
              box(g, -36, -40, 72, 64, 0, on === i ? "#ffd76a" : "#cfe0c0"),
              prop(g, nm, 0, -8, 52),
              txt(g, s, 0, 36, 13, { fill: INK, line: null, font: TY, max: 74 })
            ),
          ),
        );
        let L = [
            [0, 1],
            [1, 2],
            [2, 3],
            [3, 4],
            [4, 8],
            [8, 7],
            [7, 6],
            [6, 5],
            [5, 0],
            [1, 6],
            [3, 7],
            [2, 5],
          ],
          k = seg(k0, 0, 0.75) * L.length;
        L.forEach(([a, b], i) => {
          let p = Math.min(1, k - i);
          if (p <= 0) return;
          let A = [W * P[a][0], H * P[a][1] - u * 13],
            B_ = [W * P[b][0], H * P[b][1] - u * 13];
          str(g, A, [mix(A[0], B_[0], p), mix(A[1], B_[1], p)], 3 + Math.sin(sm + i) * 0.4);
        });
        P.forEach(
          ([x, y]) => (
            dot(g, W * x + u * 0.4, H * y - u * 12.4, u * 1.5, "rgba(0,0,0,.4)"),
            dot(g, W * x, H * y - u * 13, u * 1.6, RED),
            dot(g, W * x - u * 0.5, H * y - u * 13.5, u * 0.5, "#fff")
          ),
        );
        // the middle: everything points at one empty frame
        at(
          g,
          W * 0.5,
          H * 0.52,
          Math.sin(sm) * 0.01,
          u * 0.34,
          () => (
            box(g, -56, -50, 112, 104, 2, "#f7f4e6"),
            box(g, -50, -44, 100, 78, 0, INK),
            engrave(g, 0, 2, 0.6, 0.5 + 0.5 * Math.sin(sm * 1.2))
          ),
        );
        stamp(g, "SUSPECT", W * 0.5, H * 0.66, u * 6, -0.1);
        // torch beam
        let bx = W * (0.5 + 0.36 * Math.sin(sm * 0.7)),
          by = H * (0.5 + 0.28 * Math.sin(sm * 0.93 + 1)),
          l = g.createRadialGradient(bx, by, u * 8, bx, by, u * 62);
        (l.addColorStop(0, "rgba(10,14,10,0)"),
          l.addColorStop(1, "rgba(10,14,10,.62)"),
          (g.fillStyle = l),
          g.fillRect(-W * 0.2, -H * 0.2, W * 1.4, H * 1.4));
      },
      copy(g) {
        // the machine spits out the same person, worse every time
        (fillAll(g, "#dfe3dc"), big(g, "copbg", (o) => waves(o, 0, H, 40, u * 1.4, 26, 1, "rgba(47,107,79,.28)", 0.14)));
        for (let i = 0; i < 12; i++) {
          let k = (i / 12 + sm * 0.045) % 1,
            n_ = Math.floor(k * 12),
            x = W * (k * 1.3 - 0.15),
            y = H * (0.36 + Math.sin(k * 7) * 0.05);
          at(g, x, y, Math.sin(i * 3) * 0.06, u * 0.33, () => {
            (box(g, -46, -58, 96, 124, 0, "rgba(0,0,0,.2)"), box(g, -50, -62, 100, 124, 0, "#fff"));
            ((g.globalAlpha = 1 - k * 0.72), engrave(g, 0, -8 + k * 6, 0.8, k), (g.globalAlpha = 1));
            // toner streaks add up
            for (let j = 0; j < n_; j++) box(g, -50 + r(i + j * 5) * 100, -62, 1 + r(j) * 3, 124, 0, "rgba(16,35,27,.22)");
            txt(g, "COPY " + (n_ + 1), 0, 54, 9, { fill: RED, line: null, font: TY });
          });
        }
        let sc = (bt / 4) % 1;
        (box(g, W * 0.18, H * 0.68, W * 0.64, H * 0.4, u * 2, INK),
          box(g, W * 0.19, H * 0.7, W * 0.62, H * 0.4, u * 1.6, "#8a9a90"),
          box(g, W * 0.24, H * 0.73, W * 0.36, H * 0.12, u, INK),
          box(g, W * 0.245, H * 0.737, W * 0.35, H * 0.106, u * 0.6, "#cfe8dc"));
        let sx = W * (0.25 + 0.34 * (sc < 0.5 ? sc * 2 : 2 - sc * 2));
        (box(g, sx - u, H * 0.737, u * 2, H * 0.106, 0, "#fff"),
          soft(g, sx, H * 0.79, u * 24, "200,255,230", 1),
          txt(g, String(Math.floor(bt) % 1000).padStart(3, "0"), W * 0.71, H * 0.79, u * 11, {
            fill: RED,
            line: INK,
            lw: 0.1,
            font: TY,
          }),
          [0, 1, 2, 3].forEach((i) => dot(g, W * (0.65 + i * 0.04), H * 0.9, u * 1.8, i === Math.floor(bt) % 4 ? "#ffd76a" : "#3a4a42")));
        stamp(g, "ORIGINAL", W * 0.5, H * 0.94, u * 6, 0, GR, 0.7);
      },
    },
    stat: () => [mem.lies || 0, "lies caught"],
    logo(g, q, d, out) {
      ((g.globalAlpha = 1 - out), paper(g), waves(g, 0, H, 26, u * 3, 20, q * 2, rgba(G2, 0.5), 0.16));
      for (let i = 0; i < 5; i++)
        lace(
          g,
          W / 2,
          H / 2,
          u * (14 + i * 10) * eOut(seg(q, 0, 0.6)),
          20 + i * 8,
          0.14,
          5,
          q * (i % 2 ? 1.4 : -1.4) + i,
          rgba([GR, RED, "#b8860b"][i % 3], 0.8),
          0.2,
        );
      // slammed on with a rubber stamp, twice, because the first one was crooked
      (q > 0.2 &&
        stamp(
          g,
          "FRAUD",
          W / 2 + u * 3,
          H / 2 + u * 3,
          Math.min(u * 40, W * 0.2) * (2 - eIn(seg(q, 0.2, 0.32))),
          -0.02,
          rgba(RED, 0.4),
          1 - out,
        ),
        q > 0.5 && stamp(g, "FRAUD", W / 2, H / 2, Math.min(u * 40, W * 0.2) * (2 - eIn(seg(q, 0.5, 0.62))), -0.13, RED, 1 - out));
    },
  };
};
