// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// 4. JERKK: a photocopied street zine. Stickers, denim, marker pen, subway cars, everybody jerking
Songs.jerkk = () => {
  const BLK = "#101010",
    PAP = "#ece7da",
    LIME = "#b9ff2c",
    RED = "#ff2a2a",
    DEN = "#33558f",
    xerox = (g, al = 0.5) => (
      g.save(),
      g.translate(r(Math.floor(t * 6)) * u * 9, 0),
      tile("xer", 256, speckle([BLK, BLK, "#fff"], 1300, 5))(g, al),
      g.restore()
    ),
    tag = (g, s, x, y, px, col, rot = 0, k = 1) => {
      // sprayed letters: soft halo, solid core, drips
      (g.save(), g.translate(x, y), g.rotate(rot));
      g.font = `400 ${px}px ${F}`;
      let w = g.measureText(s).width;
      if (k < 1) (g.beginPath(), g.rect(-w * 0.6, -px, w * 1.2 * k, px * 2), g.clip());
      (txt(g, s, 0, 0, px, { fill: null, line: rgba(BLK, 0.9), lw: 0.13 }),
        txt(g, s, 0, 0, px, { fill: col, line: "#fff", lw: 0.045 }),
        txt(g, s, 0, 0, px, { fill: col, line: null }));
      for (let i = 0; i < 6; i++)
        box(
          g,
          (r(i + s.length) - 0.5) * w * 0.9,
          px * 0.16,
          px * 0.025,
          px * (0.2 + r(i + 9) * 0.34) * Math.min(1, k * 1.4),
          px * 0.02,
          col,
        );
      g.restore();
    },
    tape = (g, x, y, w, a, col = "rgba(255,240,170,.8)") => at(g, x, y, a, 1, () => box(g, -w / 2, -u * 1.7, w, u * 3.4, 0, col)),
    cut = (g, x, y, w, h, a, fill, fn) =>
      at(g, x, y, a, 1, () => {
        let e = [];
        for (let i = 0; i < 28; i++) {
          let p = i / 7,
            s = Math.floor(p),
            f = p % 1,
            j = (r(i + w) - 0.5) * u * 1.3;
          e.push(
            s === 0
              ? [-w / 2 + w * f, -h / 2 + j]
              : s === 1
                ? [w / 2 + j, -h / 2 + h * f]
                : s === 2
                  ? [w / 2 - w * f, h / 2 + j]
                  : [-w / 2 + j, h / 2 - h * f],
          );
        }
        (poly(
          g,
          e.map(([p, q]) => [p + u, q + u * 1.3]),
          "rgba(0,0,0,.4)",
        ),
          poly(g, e, "#fff"),
          g.save(),
          poly(
            g,
            e.map(([p, q]) => [p * 0.965, q * 0.95]),
            fill,
          ),
          g.clip(),
          fn && fn(w, h),
          g.restore());
      }),
    crew = (g, y, s, m, moves) => {
      for (let i = 0; i < m; i++) {
        let x = W * ((i + 0.5) / m),
          o = {
            top: [LIME, "#fff", RED, BLK, "#ffd21f"][i % 5],
            legs: [DEN, "#6f8fc8", "#22355c"][i % 3],
            skin: ["#ffd9ba", "#a8714a", "#f0b98c", "#6b432c", "#e0a070"][(i * 3) % 5],
            hat: i % 2 ? RED : "",
            hood: i % 3 === 2,
            line: BLK,
            shoe: "#fff",
            move: moves[i % moves.length],
          };
        (dancer(g, x, y, s, bt / 2 + i * 0.5, { ...o, line: "#fff", lw: 9, face: !1 }), dancer(g, x, y, s, bt / 2 + i * 0.5, o));
      }
    },
    denim = (g, k) => {
      // woven close up, with a pocket full of trouble
      big(g, "denim", (o) => {
        (fillAll(o, DEN), (o.lineWidth = Math.max(1, u * 0.22)));
        for (let i = -W; i < W * 2.2; i += u * 0.75)
          (o.beginPath(),
            o.moveTo(i, -H * 0.2),
            o.lineTo(i - H * 0.9, H * 1.3),
            (o.strokeStyle = `rgba(255,255,255,${0.05 + r(i) * 0.1})`),
            o.stroke());
        for (let i = -H * 0.2; i < H * 1.2; i += u * 0.9)
          (o.beginPath(),
            o.moveTo(-W * 0.2, i),
            o.lineTo(W * 1.2, i),
            (o.strokeStyle = `rgba(8,16,40,${0.08 + r(i + 5) * 0.12})`),
            o.stroke());
        for (let i = 0; i < 5; i++) glow(o, W * r(i), H * r(i + 5), u * 40, "#a8c4f0", 0.22);
        // side seam with orange thread
        [0.075, 0.1, 0.9, 0.925].forEach((x) => {
          (o.setLineDash([u * 2, u * 1.2]),
            trace(
              o,
              [
                [W * x, -H * 0.2],
                [W * x + u * 3, H * 1.2],
              ],
              "#f0a040",
              u * 0.55,
            ),
            o.setLineDash([]));
        });
      });
    },
    phone = (g, x, y, s, a, on) =>
      at(g, x, y, a + (on ? Math.sin(sm * 60) * 0.02 : 0), s, () => {
        (box(g, -34, -64, 68, 134, 13, "#fff"),
          box(g, -30, -60, 60, 126, 10, BLK),
          box(g, -26, -54, 52, 112, 6, on ? LIME : "#2c3140"),
          txt(g, on ? "42 MISSED" : "SILENT", 0, -22, 13, { fill: on ? BLK : "#fff", line: null, max: 46 }),
          prop(g, on ? "megaphone" : "bed", 0, 14, 34));
      });
  const subway = (g, s) => {
    let v = s.id === "back" ? 1 : 0;
    fillAll(g, v ? "#d9e2dc" : PAP);
    big(g, "tiles" + v, (o) => {
      for (let j = 0; j < 16; j++)
        for (let i = -2; i < 22; i++)
          box(
            o,
            i * u * 11 + (j % 2) * u * 5.5 - W * 0.05,
            j * u * 5.4 - H * 0.12,
            u * 10.5,
            u * 4.9,
            u * 0.4,
            r(i * 7 + j * 13) > 0.94 ? "#b8b2a2" : "#fbf9f2",
          );
      (box(o, -W * 0.2, H * 0.1, W * 1.4, u * 9, 0, v ? RED : LIME), box(o, -W * 0.2, H * 0.1 + u * 9.6, W * 1.4, u * 1.2, 0, BLK));
    });
    for (let i = 0; i < 4; i++)
      (box(g, W * (0.14 + i * 0.27) - u * 15, H * 0.115, u * 30, u * 6, 0, BLK),
        txt(g, ["JERKK ST", "DONNA AV", "JERKK ST", "BAGGY SQ"][i], W * (0.14 + i * 0.27), H * 0.115 + u * 3.2, u * 4.8, {
          line: null,
        }));
    // the train, covered in pieces, arrives and leaves with the bars
    let p = (bt % 32) / 32,
      x = p < 0.16 ? W * 1.4 * (1 - eOut(p / 0.16)) : p > 0.84 ? -W * 2.6 * eIn((p - 0.84) / 0.16) : 0,
      sh = p < 0.16 || p > 0.84 ? (r(Math.floor(sm * 30)) - 0.5) * u * 0.6 : 0;
    for (let c = 0; c < 2; c++) {
      let X_ = x + c * W * 1.24 - W * 0.12,
        y = H * 0.27 + sh;
      (box(g, X_, y, W * 1.2, H * 0.47, u * 3, BLK),
        box(g, X_ + u, y + u, W * 1.2 - u * 2, H * 0.47 - u * 2, u * 2.4, "#c9ced6"),
        box(g, X_ + u, y + H * 0.33, W * 1.2 - u * 2, u * 3, 0, v ? LIME : RED));
      for (let i = 0; i < 6; i++) {
        let wx = X_ + W * (0.05 + i * 0.19);
        if (i % 3 === 1)
          (box(g, wx, y + u * 5, u * 21, H * 0.42, u, BLK),
            [0, 1].forEach(
              (q) => (
                box(g, wx + u + q * u * 10, y + u * 6, u * 9, H * 0.4, u * 0.6, "#aeb5c0"),
                box(g, wx + u * 2 + q * u * 10, y + u * 8, u * 7, u * 15, u, LIME)
              ),
            ));
        else
          (box(g, wx, y + u * 6, W * 0.13, u * 15, u * 1.5, BLK),
            box(g, wx + u * 0.8, y + u * 6.8, W * 0.13 - u * 1.6, u * 13.4, u, "#fff7b8"),
            [0, 1].forEach(
              (q) => (
                dot(g, wx + u * (7 + q * 10), y + u * 15, u * 3.4, BLK),
                box(g, wx + u * (3 + q * 10), y + u * 18, u * 8, u * 3, 0, BLK)
              ),
            ));
      }
      tag(g, ["JERKK", "DONNA 2"][c], X_ + W * 0.35, y + H * 0.31, u * 24, v ? RED : "#ff5ac8", -0.05);
      tag(g, "ETRNL", X_ + W * 0.87, y + H * 0.33, u * 18, v ? "#35c8ff" : LIME, 0.05);
    }
    (box(g, -W * 0.2, H * 0.78, W * 1.4, H * 0.5, 0, "#54585e"), box(g, -W * 0.2, H * 0.78, W * 1.4, u * 2.6, 0, "#ffd21f"));
    for (let i = 0; i < 40; i++) dot(g, W * (i / 36 - 0.05), H * 0.78 + u * 1.3, u * 0.5, "#c89a00");
    crew(g, H * 0.99, u * 0.27, 6, v ? ["jerk", "jump"] : ["jerk", "wave", "jerk"]);
    xerox(g, 0.35);
  };
  return {
    font: '"Sedgwick Ave Display", "Marker Felt", cursive',
    dark: BLK,
    paper: "#fff",
    fps: 10,
    phone: "flip",
    st: { line: BLK, w: 3.4, halo: ["#fff", 15] },
    card: "paper",
    wipe: "tear",
    per: 16,
    secs: [
      { id: "station", scene: "intro", at: 0, a: RED, b: LIME, veil: 0 },
      {
        id: "platform",
        scene: "subway",
        at: 6.1,
        on: /want the smoke/i,
        a: RED,
        b: LIME,
        veil: 0.12,
        drop: 1,
        bounce: 0.02,
      },
      {
        id: "denim",
        at: 28.5,
        on: /rico/i,
        a: "#ff8a1f",
        b: "#ffd21f",
        who: "BAGGY JEANS",
        tag: "NO SUITS, NO CLASS",
        icon: "jeans",
        veil: 0.2,
        per: 8,
      },
      { id: "back", scene: "subway", at: 40.3, on: /want the smoke/i, a: LIME, b: RED, logo: !0, veil: 0.12, bounce: 0.02 },
      {
        id: "copier",
        at: 62.4,
        on: /belt/i,
        a: "#ff5ac8",
        b: LIME,
        who: "DO NOT DISTURB",
        tag: "COPIES 10 CENTS EACH",
        icon: "bee",
        wipe: "blinds",
        veil: 0.2,
      },
      {
        id: "racks",
        at: 86,
        on: /want the smoke/i,
        a: "#35c8ff",
        b: "#ffd21f",
        who: "TEES ONLY",
        tag: "THE SUITS STAY ON THE RACK",
        icon: "tee",
        wipe: "slash",
        veil: 0.16,
      },
      { id: "wall", at: 109, on: /want the smoke/i, a: RED, b: LIME, veil: 0.12, wipe: "tear", drop: 1, bounce: 0.03 },
    ],
    words: [
      ["smoke", "cloud"],
      ["discussion talkin", "megaphone", "pair"],
      ["catch", "hand", "pair"],
      ["dust", "cloud"],
      ["brother kin", "fist", "pair"],
      ["trust", "lock", "stamp"],
      ["beat", "glove", "stamp", { size: 40 }],
      ["baggy jeans", "jeans", "row", { size: 24, m: 7 }],
      ["suits suit ties", "nosuit"],
      ["class", "calendar", "stamp"],
      ["mad", "bomb", "pop"],
      ["rap raps", "mic", "pop"],
      ["spinnin", "vinyl", "pop", { size: 34, wc: "wspin" }],
      ["rico femi", "star", "pop"],
      ["cinco ocho", "bill", "toss", { m: 5 }],
      ["mink coat", "coat", "stamp", { size: 40 }],
      ["silent ringtone", "hush"],
      ["belt", "belt", "stamp", { size: 40 }],
      ["kiss", "lips"],
      ["cell dnd", "hush"],
      ["head", "strawhat", "sit"],
      ["motion", "shoe", "cross"],
      ["chandon", "bottle", "toss", { size: 28 }],
      ["siamese", "cats"],
      ["reversed", "mirror"],
      ["knees", "bandaid", "stamp"],
      ["bees", "bees"],
      ["rocks", "gem", "rain"],
      ["blow", "bolt", "burst"],
      ["repercussions", "bomb", "stamp"],
      ["rushed", "dash"],
      ["sticks", "bat", "pair", { size: 44, rot: 0.4 }],
      ["rollers", "wheel", "row"],
      ["stuntin", "shine"],
      ["tint", "coupe", "cross"],
      ["huntin", "hunt"],
      ["dumpin", "bang"],
      ["tees", "tee", "rain", { size: 20, m: 12 }],
      ["slides", "shoe", "row"],
    ],
    fx: {
      cloud(el, b) {
        hit(0.09);
        add(1.7, (g, k, q, it) => {
          // a cut-out dust cloud with fists in it
          let R = u * 24 * eBack(seg(q, 0, 0.25)) * (1 - seg(q, 1.35, 1.7)),
            y = free(u * 34).y;
          for (let l = 0; l < 2; l++)
            for (let i = 0; i < 9; i++)
              dot(
                g,
                b.x + Math.cos((i / 9) * TAU + q * 3) * R * 0.95,
                y + Math.sin((i / 9) * TAU + q * 3) * R * 0.5,
                R * (0.42 + r(it.s + i) * 0.16) + (l ? 0 : u * 1.4),
                l ? PAP : BLK,
              );
          [0, 1, 2, 3].forEach((i) =>
            prop(
              g,
              ["fist", "shoe", "star", "glove"][i],
              b.x + Math.cos(i * 1.6 + q * 7) * R * 1.05,
              y + Math.sin(i * 1.6 + q * 7) * R * 0.6,
              R * 0.5,
              q * 9 + i,
            ),
          );
        });
      },
      nosuit() {
        hit(0.08);
        add(2, (g, k, q) => {
          let y = free(u * 34).y,
            s = eBack(seg(q, 0, 0.25)) * (1 - seg(q, 1.75, 2));
          (prop(g, "suit", W * 0.76, y, u * 34 * s, 0.1),
            q > 0.35 &&
              (swipe(g, W * 0.76 - u * 19, y - u * 17, W * 0.76 + u * 19, y + u * 17, u * 5, RED, 0, seg(q, 0.35, 0.45)),
              swipe(g, W * 0.76 + u * 19, y - u * 17, W * 0.76 - u * 19, y + u * 17, u * 5, RED, 0, seg(q, 0.48, 0.58))));
        });
      },
      hush(el) {
        if (!ready("hush", 3)) return;
        add(2.2, (g, k, q) =>
          [-1, 1].forEach((s) =>
            phone(g, W / 2 + s * W * 0.39, H * 0.7 + (1 - eBack(seg(q, 0, 0.35)) + eIn(seg(q, 1.8, 2.2))) * H * 0.7, u * 0.4, s * 0.14, !1),
          ),
        );
      },
      lips(el, b) {
        add(1.8, (g, k, q, it) => {
          for (let i = 0; i < 5; i++) {
            let p = eBack(seg(q, i * 0.1, i * 0.1 + 0.14));
            p > 0 &&
              at(
                g,
                W * (0.1 + r(it.s + i) * 0.8),
                H * (0.14 + r(it.s + i + 5) * 0.72),
                (r(it.s + i + 9) - 0.5) * 1.2,
                u * 0.16 * p * (1 - seg(q, 1.5, 1.8)),
                () =>
                  shape(
                    g,
                    "M-46 0C-30 -22 -12 -26 0 -14C12 -26 30 -22 46 0C28 26 -28 26 -46 0ZM-34 1C-18 -4 18 -4 34 1C18 8 -18 8 -34 1Z",
                    "#ff2a6a",
                    "#fff",
                    5,
                  ),
              );
          }
        });
      },
      cats() {
        add(2.4, (g, k, q) => {
          let e = eBack(seg(q, 0, 0.35)) * (1 - eIn(seg(q, 2, 2.4)));
          [-1, 1].forEach((s) =>
            prop(g, "cat", W / 2 + s * W * (0.62 - e * 0.27), H * 0.74, u * 36, s * 0.1 + Math.sin(q * 6) * 0.05 * s, {
              flip: s > 0,
            }),
          );
        });
      },
      mirror(el, b) {
        (hit(0.08),
          el.animate(
            [
              { transform: "none" },
              { transform: "scaleX(-1)", offset: 0.12 },
              { transform: "scaleX(-1)", offset: 0.7 },
              { transform: "none" },
            ],
            { duration: 1700 },
          ));
        Do.pair("arrow", b, { size: 26 });
      },
      bees() {
        add(3, (g, k, q, it) => {
          for (let i = 0; i < 16; i++) {
            let p = q * (0.5 + r(it.s + i) * 0.35) - r(it.s + i + 5) * 0.4;
            prop(
              g,
              "bee",
              W * (p * 1.3 - 0.1),
              H * (0.12 + r(it.s + i + 9) * 0.76) + Math.sin(q * 9 + i) * u * 5,
              u * (8 + r(i) * 7),
              Math.sin(q * 11 + i) * 0.3,
            );
          }
        });
      },
      hunt(el) {
        hit(0.08);
        add(1.8, (g, k, q) => {
          let c = rect(el),
            e = eOut(seg(q, 0, 0.35)),
            R = mix(H * 0.9, Math.max(c.h, u * 16), e),
            o = 1 - seg(q, 1.5, 1.8);
          ((g.globalAlpha = o), hoop(g, c.x, c.y, R, "#fff", u * 2.6), hoop(g, c.x, c.y, R, BLK, u * 1.3));
          [0, 1, 2, 3].forEach((i) =>
            trace(
              g,
              [
                [c.x + Math.cos(i * 1.571) * R * 0.7, c.y + Math.sin(i * 1.571) * R * 0.7],
                [c.x + Math.cos(i * 1.571) * R * 1.3, c.y + Math.sin(i * 1.571) * R * 1.3],
              ],
              RED,
              u * 1.1,
            ),
          );
          g.globalAlpha = 1;
        });
      },
    },
    scene: {
      subway,
      intro(g) {
        // an empty zine page that gets collaged before the first word
        (fillAll(g, PAP), big(g, "zineLines", (o) => dots(o, "#cfc8b4", u * 1.6, () => 0.35)));
        let L = [
          [0.2, 0.3, 40, 40, -0.12, LIME, "cassette"],
          [0.8, 0.28, 38, 44, 0.1, RED, "jeans"],
          [0.27, 0.78, 46, 34, 0.08, "#35c8ff", "flip"],
          [0.76, 0.76, 44, 38, -0.09, "#ff5ac8", "shoe"],
          [0.5, 0.5, 54, 40, 0.03, "#ffd21f", "ball"],
        ];
        L.forEach(([x, y, w, h, a, c, nm], i) => {
          let p = eBack(seg(re, 0.3 + i * 0.7, 0.55 + i * 0.7));
          re > 0.3 + i * 0.7 &&
            (g.save(),
            g.translate(W * x, H * y),
            g.scale(2 - p, 2 - p),
            cut(
              g,
              0,
              0,
              u * w,
              u * h,
              a,
              c,
              () => (rays(g, 0, 0, 30, u * 16, "rgba(0,0,0,.18)", 1, 0, i * 7), prop(g, nm, 0, 0, u * 30, Math.sin(sm * 3 + i) * 0.08)),
            ),
            tape(g, -u * w * 0.34, -u * h * 0.44, u * 12, a - 0.7),
            g.restore());
        });
        xerox(g, 0.45);
      },
      denim(g) {
        denim(g);
        // the pocket, and what's coming out of it
        let up = (i) => eBack(Math.min(1, ((bt + i * 4) % 8) / 1.2)) * (1 - eIn(seg((bt + i * 4) % 8, 6.6, 8)));
        [
          [0.26, -0.14, 0],
          [0.74, 0.12, 1],
        ].forEach(([x, a, i]) => phone(g, W * x, H * 0.86 - up(i) * H * 0.36, u * 0.5, a, Math.floor(bt / 8) % 2 === i));
        (g.save(),
          g.beginPath(),
          g.moveTo(W * 0.08, H * 0.62),
          g.lineTo(W * 0.92, H * 0.62),
          g.lineTo(W * 0.92, H * 1.2),
          g.lineTo(W * 0.08, H * 1.2),
          g.closePath(),
          g.clip(),
          denim(g),
          g.restore());
        g.setLineDash([u * 2, u * 1.2]);
        [
          [0, 0.62],
          [u * 1.8, 0.62],
        ].forEach(([o]) =>
          trace(
            g,
            [
              [W * 0.08 + o, H * 1.2],
              [W * 0.08 + o, H * 0.62 + o],
              [W * 0.92 - o, H * 0.62 + o],
              [W * 0.92 - o, H * 1.2],
            ],
            "#f0a040",
            u * 0.7,
          ),
        );
        (g.beginPath(),
          g.moveTo(W * 0.1, H * 0.8),
          g.quadraticCurveTo(W * 0.36, H * 1.02, W * 0.5, H * 0.78),
          g.quadraticCurveTo(W * 0.64, H * 1.02, W * 0.9, H * 0.8),
          (g.strokeStyle = "#f0a040"),
          (g.lineWidth = u * 1.1),
          g.stroke(),
          g.setLineDash([]));
        // patches sewn on
        (cut(g, W * 0.5, H * 0.9, u * 34, u * 13, -0.03, RED, () => txt(g, "JERKK CO.", 0, 0, u * 8, { line: null })),
          prop(g, "star", W * 0.16, H * 0.9, u * 15, sm * 0.4),
          prop(g, "die", W * 0.86, H * 0.88, u * 14, 0.2));
        [
          [0.12, 0.66],
          [0.88, 0.66],
        ].forEach(([x, y]) => (dot(g, W * x, H * y, u * 1.8, "#7a4a14"), dot(g, W * x - u * 0.2, H * y - u * 0.2, u * 1.4, "#e09a3a")));
        // number 85, off a jersey
        (cut(g, W * 0.14, H * 0.24, u * 32, u * 36, -0.12, "#fff", () => txt(g, "85", 0, u, u * 26, { fill: RED, line: BLK, lw: 0.05 })),
          cut(g, W * 0.87, H * 0.22, u * 34, u * 26, 0.1, LIME, () => prop(g, "coat", 0, u * 2, u * 24, 0)),
          tape(g, W * 0.87, H * 0.1, u * 14, 0.2));
        xerox(g, 0.25);
      },
      copier(g) {
        // a collage on the glass, scanned over and over
        (fillAll(g, "#f4f1e8"),
          big(g, "grid", (o) => {
            for (let i = -4; i < 50; i++)
              (trace(
                o,
                [
                  [i * u * 5, -H * 0.2],
                  [i * u * 5, H * 1.2],
                ],
                "#a8c8e8",
                u * 0.16,
              ),
                trace(
                  o,
                  [
                    [-W * 0.2, i * u * 5],
                    [W * 1.2, i * u * 5],
                  ],
                  "#a8c8e8",
                  u * 0.16,
                ));
            trace(
              o,
              [
                [W * 0.07, -H * 0.2],
                [W * 0.07, H * 1.2],
              ],
              "#ff8a8a",
              u * 0.3,
            );
          }));
        let j = Math.floor(bt / 8);
        [
          [0.17, 0.3, 44, 50, -0.1, "#ff5ac8", "cat"],
          [0.83, 0.3, 44, 50, 0.1, "#ff5ac8", "cat"],
          [0.15, 0.8, 40, 32, 0.07, LIME, "bee"],
          [0.85, 0.8, 42, 32, -0.08, "#ffd21f", "lock"],
          [0.5, 0.86, 50, 24, 0.02, "#35c8ff", "bottle"],
        ].forEach(
          ([x, y, w, h, a, c, nm], i) => (
            cut(
              g,
              W * x + (r(j + i) - 0.5) * u * 2,
              H * y,
              u * w,
              u * h,
              a + (r(j * 3 + i) - 0.5) * 0.1,
              c,
              () => (dots_(g, i), prop(g, nm, 0, 0, u * 27, Math.sin(sm * 4 + i) * 0.1, { flip: i === 1 })),
            ),
            tape(g, W * x, H * y - u * h * 0.48, u * 11, a + 0.1)
          ),
        );
        // doodles in ballpoint
        ["\u2716 \u2716 \u2716", "DND", "2 + 2 = JERKK", "kiss + tell"].forEach((s, i) =>
          txt(g, s, W * [0.38, 0.62, 0.4, 0.63][i], H * [0.12, 0.13, 0.7, 0.68][i], u * 6, {
            fill: ["#1f3fb8", RED][i % 2],
            line: null,
            rot: (i - 1.5) * 0.07,
          }),
        );
        let p = (bt % 16) / 8,
          x = W * (p < 1 ? mix(-0.1, 1.1, eIO(p)) : mix(1.1, -0.1, eIO(p - 1))),
          l = g.createLinearGradient(x - u * 34, 0, x + u * 34, 0);
        (l.addColorStop(0, "rgba(220,255,240,0)"),
          l.addColorStop(0.5, "rgba(240,255,250,.95)"),
          l.addColorStop(1, "rgba(220,255,240,0)"),
          (g.fillStyle = l),
          g.fillRect(x - u * 34, -H * 0.2, u * 68, H * 1.4),
          box(g, x - u * 0.6, -H * 0.2, u * 1.2, H * 1.4, 0, "#8affd0"));
        xerox(g, 0.55);
      },
      racks(g) {
        // two rails of clothes. One side is getting rejected
        (fillAll(g, "#ffd21f"),
          fan(g, W / 2, H * 0.5, 18, "#ffe05a", sm * 0.1),
          big(g, "rackDots", (o) => dots(o, "#e8a800", u * 2, (x, y) => Math.max(0, y / H - 0.4), 0.8)));
        [
          [0.1, "suit", 1],
          [0.6, "tee", -1],
        ].forEach(([y, nm, dir], l) => {
          (box(g, -W * 0.2, H * y, W * 1.4, u * 1.8, 0, BLK), box(g, -W * 0.2, H * y + u * 0.3, W * 1.4, u * 0.7, 0, "#fff"));
          for (let i = 0; i < 9; i++) {
            let L = W * 1.5,
              x = (((((i * L) / 9 + sm * dir * u * 11) % L) + L) % L) - W * 0.25,
              a = Math.sin(sm * 3 + i) * 0.07;
            (trace(
              g,
              [
                [x, H * y + u],
                [x, H * y + u * 4],
              ],
              BLK,
              u * 0.8,
            ),
              at(g, x, H * y + u * 4, a, 1, () => {
                prop(g, nm, 0, u * 14, u * 29);
                if (l === 0)
                  (swipe(g, -u * 11, u * 3, u * 11, u * 26, u * 3.4, RED), swipe(g, u * 11, u * 3, -u * 11, u * 26, u * 3.4, RED));
                else
                  txt(g, ["OK", "YES", "2", "JK"][i % 4], 0, u * 16, u * 7, {
                    fill: [RED, BLK, "#1f6fe8", "#0a9a3a"][i % 4],
                    line: null,
                    rot: -0.1,
                  });
              }));
          }
        });
        crew(g, H * 1.02, u * 0.24, 5, ["jerk", "jump"]);
        xerox(g, 0.3);
      },
      wall(g) {
        // the title goes up on the wall, letter by letter, while the last hook plays
        big(g, "bricks", (o) => {
          fillAll(o, "#6a2a22");
          for (let j = -3; j < 22; j++)
            for (let i = -2; i < 20; i++)
              box(o, i * u * 12 + (j % 2) * u * 6, j * u * 5.6, u * 11.4, u * 5, u * 0.3, blend("#a8483a", "#7a3026", r(i * 3 + j * 17)));
        });
        let k = seg(k0, 0, 0.86),
          s = "JERKK",
          px = Math.min(u * 60, W * 0.31);
        g.font = `400 ${px}px ${F}`;
        let w = g.measureText(s).width,
          x = W / 2 - w / 2;
        [...s].forEach((c, i) => {
          let cw = g.measureText(c).width,
            p = seg(k, i / 5, (i + 1) / 5);
          (g.save(), (g.font = `400 ${px}px ${F}`));
          txt(g, c, x + cw / 2, H * 0.42, px, { fill: null, line: "rgba(255,255,255,.35)", lw: 0.012 });
          p > 0 && tag(g, c, x + cw / 2, H * 0.42, px, [LIME, "#ff5ac8", "#35c8ff", "#ffd21f", RED][i], 0, p);
          g.restore();
          if (p > 0 && p < 1) {
            // the can, still spraying
            let cx = x + cw * p,
              cy = H * 0.42 + Math.sin(sm * 14) * px * 0.3;
            (glow(g, cx, cy, u * 12, [LIME, "#ff5ac8", "#35c8ff", "#ffd21f", RED][i], 0.7),
              at(
                g,
                cx + u * 9,
                cy + u * 12,
                -0.4,
                u * 0.3,
                () => (
                  box(g, -13, -20, 26, 56, 5, "#fff"),
                  box(g, -10, -17, 20, 50, 3, [LIME, "#ff5ac8", "#35c8ff", "#ffd21f", RED][i]),
                  box(g, -6, -30, 12, 12, 2, BLK),
                  box(g, -10, 0, 20, 14, 0, "#fff")
                ),
              ));
          }
          x += cw;
        });
        (box(g, -W * 0.2, H * 0.9, W * 1.4, H * 0.3, 0, "#3a3d44"),
          box(g, -W * 0.2, H * 0.9, W * 1.4, u, 0, BLK),
          crew(g, H * 1.0, u * 0.25, 7, ["jerk", "jump", "wave", "jerk"]));
        xerox(g, 0.3);
      },
    },
    stat: () => [Math.round(bt), "beats jerked"],
    logo(g, q, d, out) {
      ((g.globalAlpha = 1 - out),
        fillAll(g, LIME),
        rays(g, W / 2, H / 2, 90, H * 0.42, BLK, 0.9 * (1 - out), 0, Math.floor(t * 10) * 7),
        (g.globalAlpha = 1 - out));
      let s = "JERKK",
        cols = [RED, "#fff", "#35c8ff", "#ff5ac8", "#ffd21f"];
      // five torn squares, like a ransom note that dances
      [...s].forEach((c, i) => {
        let p = eBack(seg(q, i * 0.07, i * 0.07 + 0.2)),
          b = Math.floor(q * 5.6 + i) % 2 ? 1 : -1;
        p > 0 &&
          (g.save(),
          g.translate(W * (0.14 + i * 0.18), H * 0.5 + (i % 2 ? 1 : -1) * u * 4 + b * u * 2),
          g.scale(p, p),
          cut(g, 0, 0, Math.min(u * 38, W * 0.2), u * 52, b * 0.08, cols[i], () =>
            txt(g, c, 0, 0, u * 44, { fill: i === 1 ? RED : BLK, line: null }),
          ),
          g.restore());
      });
      tape(g, W * 0.24, H * 0.24, u * 18, -0.5);
      tape(g, W * 0.78, H * 0.76, u * 18, -0.4);
    },
  };
  function dots_(g, i) {
    ((g.fillStyle = "rgba(0,0,0,.2)"), g.beginPath());
    for (let y = -12; y < 12; y++)
      for (let x = -14; x < 14; x++)
        (g.moveTo(x * u * 2 + (y % 2) * u, y * u * 2),
          g.arc(x * u * 2 + (y % 2) * u, y * u * 2, u * 0.12 * (4 + ((y + i * 3) % 5)), 0, TAU));
    g.fill();
  }
};
