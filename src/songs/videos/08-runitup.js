// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// 8. RUN IT UP: a runner on a chart that only goes up. City of lights, pants in the oven, a leather rollercoaster, chrome
Songs.runitup = () => {
  const NV = "#0b0a1e",
    ORG = "#ff6b1a",
    VIO = "#7a3cff",
    LIM = "#c8ff3a",
    CYN = "#29e0ff",
    num = (v) => String(Math.floor(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ","),
    tote = () => {
      // the counter: money made so far, climbing for the whole song
      let k = seg(re, 4, M.len);
      return 1e7 * Math.pow(k, 2.2) + (mem.extra || 0);
    },
    counter = (g, x, y, s) => {
      let v = "$" + num(tote()).padStart(3, "0"),
        w = v.length * s * 0.72 + s;
      (box(g, x - w / 2 - u, y - s * 0.86 - u, w + u * 2, s * 1.72 + u * 2, u * 1.4, NV),
        box(g, x - w / 2, y - s * 0.86, w, s * 1.72, u, "#17153a"));
      [...v].forEach((c, i) => {
        let X_ = x - w / 2 + s * 0.86 + i * s * 0.72;
        (txt(g, c, X_, y + s * 0.06, s * 1.14, { fill: LIM, line: null, max: s * 0.7 }),
          box(g, X_ - s * 0.36, y - s * 0.04, s * 0.72, s * 0.05, 0, "rgba(11,10,30,.5)"));
      });
    },
    sky2 = (g, a) => {
      sky(g, a);
      for (let i = 0; i < 60; i++)
        ((g.globalAlpha = 0.3 + 0.7 * Math.abs(Math.sin(sm * 1.4 + i))),
          dot(g, W * (r(i) * 1.2 - 0.1), H * r(i + 90) * 0.5, u * (0.15 + r(i) * 0.25), "#fff"));
      g.globalAlpha = 1;
    },
    skyline = (g, y, sp, col, lit, seed, hmin, hmax, w0) => {
      let L = W * 1.6,
        x = 0;
      for (let i = 0; x < L; i++) {
        let w = u * (w0 + r(seed + i) * w0),
          h = u * (hmin + r(seed + i + 40) * hmax),
          X_ = ((((x - sm * sp * u) % L) + L) % L) - W * 0.3,
          t3 = i % 4;
        (box(g, X_, y - h, w - u * 0.5, h + H, u * (t3 === 2 ? 3 : 0.4), col),
          t3 === 1 &&
            poly(
              g,
              [
                [X_, y - h],
                [X_ + (w - u * 0.5) / 2, y - h - u * 9],
                [X_ + w - u * 0.5, y - h],
              ],
              col,
            ),
          t3 === 0 && box(g, X_ + w * 0.45, y - h - u * 8, u * 0.5, u * 8, 0, col));
        for (let a = 0; a < Math.floor((w - u * 2) / (u * 2.6)); a++)
          for (let b = 0; b < Math.min(16, Math.floor(h / (u * 3.6)) - 1); b++)
            r(seed + i * 17 + a * 5 + b * 11) > 0.45 &&
              box(g, X_ + u * (1.2 + a * 2.6), y - h + u * (2.4 + b * 3.6), u * 1.5, u * 2, u * 0.2, lit[(i + a * b) % lit.length]);
        x += w;
      }
    };
  const run = (g, s) => {
    let v = { run: 0, city: 1, run2: 2, fin: 3 }[s.id] || 0,
      P = [
        ["#1a0f4a", "#7a2aa8", "#ff6b4a", "#ffc24a"],
        ["#070a2a", "#1a2a7a", "#5a3ad8", "#ff5fb0"],
        ["#0a2a3a", "#0f7a8a", "#5ae0b0", "#f0ff9a"],
        ["#3a0a4a", "#e0305a", "#ff8a1a", "#ffe23a"],
      ][v];
    (sky2(g, P), glow(g, W * 0.72, H * 0.3, u * 50, "#fff0a0", 0.35 + beat * 0.12), dot(g, W * 0.72, H * 0.3, u * 11, "#fff6c8"));
    (skyline(g, H * 0.82, 3, blend(P[1], NV, 0.35), ["rgba(255,240,160,.35)", "rgba(255,255,255,.18)"], 5, 12, 34, 9),
      skyline(g, H * 0.95, 8, blend(NV, P[1], 0.12), ["#ffe27a", CYN, "#ff7ac8", "#ffe27a"], 60, 8, 30, 12));
    // the chart under the runner's feet. One step a beat
    let sp = 26,
      off = bt * 13,
      hgt = (x) => {
        let i = Math.floor(x / sp),
          f = x / sp - i;
        return (i + eIO(seg(f, 0.72, 1))) * 9 + n1(i * 1.7) * 4;
      },
      cam0 = hgt(off + 60),
      Y = (px) => H * 0.86 - (hgt(off + px / u) - cam0) * u,
      pts = [];
    for (let x = -W * 0.15; x <= W * 1.15; x += u * 2) pts.push([x, Y(x)]);
    let l = g.createLinearGradient(0, H * 0.5, 0, H * 1.1);
    (l.addColorStop(0, rgba(LIM, 0.55)),
      l.addColorStop(1, rgba(LIM, 0.05)),
      poly(
        g,
        pts.concat([
          [W * 1.2, H * 1.3],
          [-W * 0.2, H * 1.3],
        ]),
        l,
      ),
      trace(g, pts, NV, u * 3),
      trace(g, pts, LIM, u * 1.7),
      trace(g, pts, "#fff", u * 0.4));
    for (let i = Math.ceil((off - 12) / sp); i * sp < off + (W * 1.1) / u; i++) {
      // gridlines, candles, coins on the steps
      let x = (i * sp - off) * u,
        y = Y(x);
      (box(g, x, y, u * 0.25, H, 0, "rgba(255,255,255,.22)"),
        box(g, x + u * 6, y + u * 8, u * 7, u * (12 + r(i) * 26), u * 0.6, i % 4 ? "rgba(11,10,30,.35)" : rgba(ORG, 0.75)));
      i % 2 === 0 &&
        x > W * 0.44 &&
        prop(g, "coin", x + u * 9, y - u * (9 + 2 * Math.sin(sm * 5 + i)), u * 9, 0, { flip: Math.sin(sm * 6 + i) < 0 });
    }
    let rx = W * (v === 3 ? 0.3 : 0.32),
      ry = Y(rx),
      jump = Math.sin(seg(((off + rx / u) / sp) % 1, 0.6, 1) * Math.PI) * u * 6;
    for (let i = 3; i > 0; i--)
      ((g.globalAlpha = 0.16),
        runner(g, rx - i * u * 6, Y(rx - i * u * 6) - jump * 0.7, u * 0.3, bt - i * 0.12, {
          top: [ORG, VIO, CYN][i - 1],
          legs: [ORG, VIO, CYN][i - 1],
          skin: [ORG, VIO, CYN][i - 1],
          line: [ORG, VIO, CYN][i - 1],
          shoe: [ORG, VIO, CYN][i - 1],
        }));
    ((g.globalAlpha = 1), runner(g, rx, ry - jump, u * 0.32, bt, { top: ORG, legs: "#1c1a4a", skin: "#e2ae7c", line: NV, shoe: LIM }));
    for (let i = 0; i < 12; i++) {
      let x = (1 - ((sm * (1.4 + r(i)) + r(i + 5)) % 1.3)) * W;
      trace(
        g,
        [
          [x, H * r(i + 7)],
          [x + u * (10 + r(i) * 16), H * r(i + 7)],
        ],
        "rgba(255,255,255,.35)",
        u * 0.3,
      );
    }
    if (v === 3)
      for (let i = 0; i < 5; i++) {
        // the counter tips over and the sky answers
        let k = (sm * 0.5 + i / 5) % 1,
          q = i + Math.floor(sm * 0.5 + i / 5) * 5,
          x = W * (0.12 + r(q) * 0.76),
          y = H * (0.1 + r(q + 3) * 0.36);
        for (let j = 0; j < 22; j++) {
          let a = (j / 22) * TAU,
            R = u * 26 * eOut(k);
          ((g.globalAlpha = 1 - k),
            trace(
              g,
              [
                [x + Math.cos(a) * R * 0.7, y + Math.sin(a) * R * 0.7 + k * k * u * 7],
                [x + Math.cos(a) * R, y + Math.sin(a) * R + k * k * u * 9],
              ],
              [LIM, "#fff", CYN, "#ff5fb0", "#ffe23a"][q % 5],
              u * 0.6,
            ));
        }
        g.globalAlpha = 1;
      }
  };
  return {
    font: '"Bungee", "Avenir Next Condensed", sans-serif',
    dark: NV,
    fps: 24,
    st: { line: NV, w: 3, shadow: [VIO, 4, 5] },
    card: "band",
    wipe: "slash",
    per: 16,
    secs: [
      { id: "run", scene: "run", at: 0, a: ORG, b: LIM, veil: 0.1 },
      {
        id: "city",
        at: 38,
        on: /city of the lights/i,
        a: "#ff3fa4",
        b: CYN,
        who: "CITY OF THE LIGHTS",
        tag: "ALIVE AFTER DARK",
        icon: "coupe",
        veil: 0.18,
      },
      {
        id: "run2",
        scene: "run",
        at: 60,
        on: /run it, run it/i,
        a: "#1f9a8a",
        b: "#f0ff9a",
        logo: !0,
        drop: 1,
        bounce: 0.03,
        veil: 0.1,
      },
      {
        id: "oven",
        at: 67,
        on: /oven/i,
        a: ORG,
        b: "#ffe23a",
        who: "KITCHEN'S HOT",
        tag: "PANTS AT 450 DEGREES",
        icon: "jeans",
        wipe: "doors",
        veil: 0.14,
      },
      {
        id: "coaster",
        at: 92,
        on: /head to toe|vip/i,
        a: "#e8323c",
        b: "#ffd98a",
        who: "KEEP ARMS INSIDE",
        tag: "THE LEATHER ROLLERCOASTER",
        icon: "ring",
        wipe: "slash",
        veil: 0.16,
        per: 8,
        drop: 1,
      },
      {
        id: "chrome",
        at: 112,
        on: /never leave the house/i,
        a: "#8fa8ff",
        b: "#ffffff",
        who: "MISSION FIT",
        tag: "CHROME ON EVERYTHING",
        icon: "chain",
        wipe: "blinds",
        veil: 0.16,
      },
      { id: "fin", scene: "run", at: 121, on: /run it up/i, a: ORG, b: "#ffe23a", veil: 0.08, drop: 1, bounce: 0.04 },
    ],
    words: [
      ["run", "tick"],
      ["up", "lift"],
      ["watch", "eyes", "pop", { size: 26 }],
      ["enough", "bill", "burst"],
      ["already", "tick"],
      ["ahead", "dash"],
      ["fact", "stamped"],
      ["line", "liner"],
      ["city", "coupe", "cross"],
      ["lights", "star", "burst"],
      ["substance", "smoke", "row", { size: 20 }],
      ["alive", "pulse"],
      ["behind", "dash"],
      ["back flip", "rewind"],
      ["oven", "ding"],
      ["iron", "bill", "row", { size: 18 }],
      ["pop lock drop", "poplock"],
      ["stop", "stop", "stamp"],
      ["hit", "bang"],
      ["duck", "duck", "row", { size: 22 }],
      ["mission", "map", "stamp", { size: 34 }],
      ["loaded locked", "lock", "stamp"],
      ["panda", "panda", "pair", { size: 44 }],
      ["kitchen stove", "pot", "pop", { size: 34 }],
      ["coke", "bottle", "burst", { m: 5 }],
      ["slow", "turtle", "cross", { size: 26 }],
      ["roll", "wheel", "row"],
      ["fit fitted", "coat", "pop"],
      ["vip", "star", "row"],
      ["mask", "mask", "pop", { size: 34 }],
      ["robe fashion", "coat", "stamp"],
      ["october", "shoe", "rain", { size: 16 }],
      ["leather", "horn", "pair"],
      ["rollercoaster", "loop"],
      ["ten", "bill", "burst", { m: 10 }],
      ["pants", "jeans", "stamp", { size: 38 }],
      ["house", "house", "row", { size: 20 }],
      ["chrome", "chain", "sit"],
    ],
    fx: {
      tick(el, b) {
        // every "run" adds to the counter
        mem.extra = (mem.extra || 0) + 777;
        mem.runs = (mem.runs || 0) + 1;
        let m = mem.runs;
        if (!ready("tick", 0.25)) return;
        add(0.9, (g, k, q) =>
          txt(g, "+$777", b.x + b.w * 0.3, b.y - b.h * 0.6 - eOut(k) * u * 12, u * 7, {
            fill: LIM,
            line: NV,
            lw: 0.2,
            al: 1 - seg(k, 0.6, 1),
          }),
        );
        m % 4 === 0 && Do.toss("bill", b, { m: 5, size: 14 });
      },
      lift(el, b) {
        (el.animate([{ transform: "none" }, { transform: "translateY(-.42em) scale(1.1)", offset: 0.3 }, { transform: "none" }], {
          duration: 600,
          easing: "ease-out",
        }),
          hit(0.05));
        if (!ready("lift", 1.2)) return;
        add(
          0.8,
          (g, k, q, it) => {
            for (let i = 0; i < 7; i++) {
              let x = W * (0.08 + i * 0.14),
                y = H * (1.1 - eOut(seg(q, i * 0.03, 0.7)) * (0.5 + r(it.s + i) * 0.6)),
                s = u * 6;
              poly(
                g,
                [
                  [x, y - s],
                  [x + s, y + s * 0.2],
                  [x + s * 0.4, y + s * 0.2],
                  [x + s * 0.4, y + s * 1.6],
                  [x - s * 0.4, y + s * 1.6],
                  [x - s * 0.4, y + s * 0.2],
                  [x - s, y + s * 0.2],
                ],
                rgba([LIM, "#fff", CYN][i % 3], 1 - k),
                NV,
                u * 0.6,
              );
            }
          },
          0,
        );
      },
      stamped(el, b) {
        hit(0.1);
        add(1.5, (g, k, q) =>
          at(
            g,
            W * 0.76,
            free(u * 26).y,
            -0.2,
            u * 0.3 * (2 - eIn(seg(q, 0, 0.12))),
            () => (
              (g.globalAlpha = 1 - seg(k, 0.8, 1)),
              box(g, -62, -26, 124, 52, 8, "#e8323c"),
              box(g, -57, -21, 114, 42, 5, "#fff"),
              txt(g, "FACT", 0, 2, 36, { fill: "#e8323c", line: null })
            ),
          ),
        );
      },
      liner(el) {
        add(
          1.4,
          (g, k, q) => {
            let c = rect(el),
              p = eOut(seg(q, 0, 0.3));
            [-0.62, 0.62].forEach(
              (y, i) => (
                trace(
                  g,
                  [
                    [W / 2 - W * 0.6 * p, c.y + c.h * y],
                    [W / 2 + W * 0.6 * p, c.y + c.h * y],
                  ],
                  NV,
                  u * 2.4,
                ),
                trace(
                  g,
                  [
                    [W / 2 - W * 0.6 * p, c.y + c.h * y],
                    [W / 2 + W * 0.6 * p, c.y + c.h * y],
                  ],
                  i ? CYN : LIM,
                  u * 1.2 * (1 - seg(k, 0.8, 1)) + 0.1,
                )
              ),
            );
          },
          0,
        );
      },
      pulse(el, b) {
        if (!ready("pulse", 1.5)) return;
        hit(0.06);
        add(1.8, (g, k, q) => {
          // a heartbeat across the whole frame
          let p = [];
          for (let x = 0; x <= 100; x++) {
            let f = ((x % 34) - 14) / 5,
              y = Math.abs(f) < 1 ? Math.sin(f * Math.PI) * (1 - Math.abs(f)) * -1.7 : 0;
            x / 100 < q / 1.1 && p.push([(W * x) / 100, H * 0.78 + y * u * 18]);
          }
          ((g.globalAlpha = 1 - seg(k, 0.7, 1)),
            trace(g, p, NV, u * 2.6),
            trace(g, p, "#ff3f6a", u * 1.3),
            p.length && dot(g, ...p[p.length - 1], u * 1.7, "#fff"));
        });
      },
      rewind(el) {
        (hit(0.06),
          cls(bk, "spin", 1),
          el.animate([{ transform: "none" }, { transform: "rotate(-360deg)" }], {
            duration: 700,
            easing: "cubic-bezier(.3,.8,.3,1)",
          }));
        if (!ready("rew", 1)) return;
        add(1.1, (g, k, q) => {
          for (let i = 0; i < 9; i++)
            box(g, 0, H * ((r(i + Math.floor(sm * 20)) * 1.1) % 1), W, u * (0.5 + r(i) * 1.6), 0, "rgba(255,255,255,.3)");
          [0, 1].forEach((i) =>
            poly(
              g,
              [
                [W * 0.5 + i * u * 12 - u * 12 - u * 6, H * 0.2],
                [W * 0.5 + i * u * 12 - u * 2, H * 0.2 - u * 7],
                [W * 0.5 + i * u * 12 - u * 2, H * 0.2 + u * 7],
              ],
              Math.floor(q * 9) % 2 ? "#fff" : LIM,
              NV,
              u,
            ),
          );
        });
      },
      ding(el, b) {
        ((mem.ding = sm), hit(0.1), Fx.ring(el, b));
      },
      poplock(el, b, w) {
        hit(0.08);
        let kf = {
          pop: [
            { transform: "none" },
            { transform: "scale(1.5)", offset: 0.15 },
            { transform: "none", offset: 0.4 },
            { transform: "none" },
          ],
          lock: [
            { transform: "none" },
            { transform: "rotate(16deg) skewX(-20deg)", offset: 0.1 },
            { transform: "rotate(16deg) skewX(-20deg)", offset: 0.7 },
            { transform: "none" },
          ],
          drop: [
            { transform: "none" },
            { transform: "translateY(1.1em)", offset: 0.25, easing: "ease-out" },
            { transform: "translateY(1em)", offset: 0.7 },
            { transform: "none" },
          ],
        }[w];
        el.animate(kf, { duration: 900, easing: "ease-in" });
        add(0.9, (g, k, q) => {
          for (let i = 0; i < 3; i++)
            dancer(
              g,
              W * (0.16 + i * 0.34),
              H * 0.97 + (w === "drop" ? Math.sin(k * Math.PI) * u * 14 : 0),
              u * 0.26,
              { pop: 0.5, lock: 1.5, drop: 2.5 }[w] + i + k * 0.3,
              { top: [ORG, VIO, LIM][i], legs: "#1c1a4a", line: NV, move: w === "pop" ? "jump" : "jerk" },
            );
        });
      },
      loop() {
        ((mem.fast = sm), hit(0.12), Fx.crowd(nowEl() || root, rect(nowEl())));
      },
    },
    scene: {
      run,
      city(g) {
        // driving the avenue at night, everything lit
        sky2(g, ["#05061f", "#151a5a", "#5a2a9a", "#ff4fa0"]);
        let hy = H * 0.5;
        (skyline(g, hy + u * 2, 0.6, "#121446", ["rgba(255,226,122,.6)", "rgba(41,224,255,.5)"], 160, 8, 26, 7),
          box(g, -W * 0.2, hy, W * 1.4, H, 0, "#0a0a22"));
        // light trails: white coming, red going
        for (let l = 0; l < 14; l++) {
          let s = l < 7 ? -1 : 1,
            a = 0.1 + (l % 7) * 0.16,
            p = [];
          for (let i = 0; i <= 14; i++) {
            let q = i / 14,
              y = mix(hy, H * 1.15, q * q);
            p.push([W / 2 + s * a * q * q * W * 1.1 + Math.sin(sm * 0.5 + q * 3) * u * 8 * (1 - q), y]);
          }
          (trace(g, p, rgba(s < 0 ? "#fff2c0" : "#ff2a4a", 0.16), u * 3), trace(g, p, rgba(s < 0 ? "#fff2c0" : "#ff3a5a", 0.75), u * 0.6));
          let k = (sm * (0.5 + r(l) * 0.5) + r(l + 4)) % 1,
            q = s < 0 ? k : 1 - k;
          soft(
            g,
            W / 2 + s * a * q * q * W * 1.1 + Math.sin(sm * 0.5 + q * 3) * u * 8 * (1 - q),
            mix(hy, H * 1.15, q * q),
            u * (1 + q * 6),
            s < 0 ? "255,246,210" : "255,60,90",
            1,
          );
        }
        // towers leaning over both sides with signs that take turns
        [-1, 1].forEach((s) => {
          for (let i = 0; i < 5; i++) {
            let q = ((i / 5 + sm * 0.05) % 1) ** 2.2,
              x = W / 2 + s * mix(u * 10, W * 0.66, q),
              w = u * 8 + q * u * 50,
              y0 = mix(hy, -H * 0.4, q),
              y1 = mix(hy, H * 1.05, q),
              c = ["#ff3fa4", CYN, LIM, ORG, "#b58aff"][(i + Math.floor(sm * 0.05 + i / 5) * 2) % 5];
            (box(g, s < 0 ? x - w : x, y0, w, y1 - y0, 0, blend("#1c1a5a", NV, q)),
              box(g, s < 0 ? x - u * 0.8 * (1 + q * 3) : x, y0, u * 0.8 * (1 + q * 3), y1 - y0, 0, rgba(c, 0.7)));
            let on = Math.floor(bt + i) % 3 !== 0,
              sx = x - s * u * 7 * q,
              sy = mix(hy - u * 4, H * 0.3, q);
            (box(g, sx - u * 8 * q, sy - u * 18 * q, u * 16 * q, u * 36 * q, u * 2 * q, NV), on && glow(g, sx, sy, u * 34 * q, c, 0.5));
            ["R", "U", "N"].forEach((ch, j) =>
              txt(g, ch, sx, sy + (j - 1) * u * 11 * q, u * 11 * q, { fill: on ? c : "#3a3866", line: null }),
            );
          }
        });
        glow(g, W / 2, hy, u * 40, "#ff7ac8", 0.7);
        at(
          g,
          W * 0.5 + Math.sin(sm * 0.7) * u * 7,
          H * 0.95,
          0,
          u * 0.5,
          () => (
            shape(
              g,
              "M-58 14L-62 -16C-60 -26 -48 -30 -40 -32L-28 -50C-24 -54 24 -54 28 -50L40 -32C48 -30 60 -26 62 -16L58 14Z",
              ORG,
              NV,
              5,
            ),
            shape(g, "M-32 -32L-23 -46H23L32 -32Z", "#1c1a5a", NV, 2.5),
            [-1, 1].forEach(
              (s) => (
                box(g, s * 42 - 14, -20, 28, 9, 4, "#ffe0e0"),
                soft(g, s * 42, -15, 28 + beat * 10, "255,50,80", 0.9),
                box(g, s * 44 - 9, 8, 18, 16, 4, NV)
              ),
            ),
            box(g, -20, -8, 40, 13, 3, LIM),
            txt(g, "RUN UP", 0, -1, 9, { fill: NV, line: null })
          ),
        );
      },
      oven(g) {
        // golden hour in a kitchen that has lost control
        big(g, "okit", (o) => {
          fillAll(o, "#ffb84a");
          for (let j = 0; j < 14; j++)
            for (let i = -2; i < 24; i++)
              (i + j) % 2 && box(o, i * u * 8.6 - W * 0.05, j * u * 8.6 - H * 0.12, u * 8.6, u * 8.6, 0, "#ff9e2e");
          (box(o, -W * 0.2, H * 0.06, W * 1.4, u * 21, 0, "#8a2a6a"), box(o, -W * 0.2, H * 0.06 + u * 21, W * 1.4, u * 2, 0, NV));
          for (let i = 0; i < 9; i++)
            (box(o, W * (-0.04 + i * 0.125) + u, H * 0.06 + u * 2, W * 0.125 - u * 2, u * 17, u, "#a83a80"),
              dot(o, W * (-0.04 + i * 0.125) + W * 0.105, H * 0.06 + u * 15, u, "#ffe27a"));
        });
        (box(g, -W * 0.2, H * 0.86, W * 1.4, H * 0.4, 0, "#5a1f6a"), box(g, -W * 0.2, H * 0.86, W * 1.4, u * 1.4, 0, NV));
        let op = seg(sm - (mem.ding || -9), 0, 0.3) * (1 - seg(sm - (mem.ding || -9), 3, 3.4)),
          sh = (r(Math.floor(sm * 24)) - 0.5) * u * (0.4 + beat * 0.6);
        at(g, W * 0.5 + sh, H * 0.9, 0, u * 0.68, () => {
          // the oven, with a pair of jeans turning in it
          (box(g, -60, -112, 120, 112, 7, NV), box(g, -56, -108, 112, 104, 5, "#e8ecf8"), box(g, -56, -108, 112, 20, 5, "#c0c8e0"));
          for (let i = 0; i < 4; i++)
            (dot(g, -40 + i * 17, -98, 6.4, NV),
              dot(g, -40 + i * 17, -98, 4.6, ORG),
              at(g, -40 + i * 17, -98, sm * 2 + i, 1, () => box(g, -1, -5, 2, 5, 0, "#fff")));
          (box(g, 26, -104, 27, 12, 2, NV), txt(g, Math.floor(sm * 2) % 2 ? "450" : "4:50", 39.5, -97.5, 9, { fill: LIM, line: null }));
          (box(g, -48, -82, 96, 70, 6, NV),
            g.save(),
            g.beginPath(),
            g.roundRect(-44, -78, 88, 62, 4),
            g.clip(),
            (g.fillStyle = "#ff7a1a"),
            g.fillRect(-44, -78, 88, 62),
            glow(g, 0, -20, 70, "#ffe23a", 0.9),
            prop(g, "jeans", 0, -46, 54, Math.sin(sm * 2) * 0.5));
          for (let i = 0; i < 4; i++) box(g, -44, -70 + i * 17, 88, 1.6, 0, "rgba(11,10,30,.5)");
          for (let i = 0; i < 8; i++)
            at(g, -40 + i * 11.5, -16, 0, 0.24 * (0.7 + 0.5 * n1(sm * 8 + i * 3)), () =>
              shape(g, "M-14 2C-22 -20 -6 -26 -4 -52C10 -40 24 -20 14 2Z", "#ffe23a", ORG, 4),
            );
          (g.restore(), box(g, -42, -88, 84, 4, 2, "#8f98b8"));
          op > 0 &&
            ((g.globalAlpha = op),
            poly(
              g,
              [
                [-48, -14],
                [48, -14],
                [60, 12],
                [-60, 12],
              ],
              "#c0c8e0",
              NV,
              4,
            ),
            (g.globalAlpha = 1));
        });
        for (let i = 0; i < 14; i++) {
          let k = (sm * 0.3 + i / 14) % 1;
          puff(
            g,
            W * 0.5 + (i % 2 ? 1 : -1) * u * (26 + k * 22) + Math.sin(sm + i) * u * 4,
            H * (0.4 - k * 0.5),
            u * (4 + k * 12),
            "255,238,214",
            "255,255,255",
            (1 - k) * 0.5,
          );
        }
        // the chefs
        [-1, 1].forEach(
          (s) => (
            prop(
              g,
              "panda",
              W / 2 + s * W * 0.34,
              H * 0.66 - Math.abs(Math.sin(bt * Math.PI * 0.5 + s)) * u * 3,
              u * 40,
              s * 0.06 * Math.sin(bt * Math.PI * 0.5),
              { flip: s > 0 },
            ),
            prop(g, "chef", W / 2 + s * W * 0.34, H * 0.43 - Math.abs(Math.sin(bt * Math.PI * 0.5 + s)) * u * 3.4, u * 24, s * 0.1)
          ),
        );
        // racks, ironed flat, coming off a conveyor
        box(g, -W * 0.1, H * 0.93, W * 1.2, u * 6, u * 3, "#2a2a4a");
        for (let i = 0; i < 12; i++)
          (dot(g, W * (i / 11), H * 0.93 + u * 3, u * 2, "#8f98b8"),
            prop(g, "bill", ((i / 12 + sm * 0.09) % 1) * W * 1.2 - W * 0.1, H * 0.92, u * 14, -0.03));
      },
      coaster(g) {
        // the track is quilted leather, the train is a couch
        (fillAll(g, "#3a0a14"), rays(g, W * 0.5, H * 0.4, 30, u * 10, "#5a1220", 1, 0, Math.floor(bt)));
        for (let i = 0; i < 5; i++) glow(g, W * r(i + 3), H * r(i + 8) * 0.6, u * 40, ["#ff8a3a", "#ff3a6a"][i % 2], 0.3);
        let f = sm - (mem.fast || -9) < 3 ? 1.9 : 1;
        mem.dist = (mem.dist || 0) + T.dt * u * 44 * f;
        let o = mem.dist / u,
          hy = (x) => H * 0.64 + (Math.sin(x * 0.021) * 17 + Math.sin(x * 0.047 + 1) * 8) * u * 1.05,
          Y = (px) => hy(o + px / u),
          top = [],
          low = [];
        for (let x = -W * 0.15; x <= W * 1.15; x += u * 2.4) (top.push([x, Y(x)]), low.unshift([x, Y(x) + u * 15]));
        // supports
        for (let i = Math.floor(o / 22); i * 22 < o + (W * 1.15) / u; i++) {
          let x = (i * 22 - o) * u;
          (trace(
            g,
            [
              [x, Y(x) + u * 12],
              [x - u * 8, H * 1.2],
            ],
            "#1f060c",
            u * 1.8,
          ),
            trace(
              g,
              [
                [x, Y(x) + u * 12],
                [x + u * 8, H * 1.2],
              ],
              "#1f060c",
              u * 1.8,
            ));
        }
        (poly(g, top.concat(low), "#c2283a", NV, u * 2.4), g.save(), poly(g, top.concat(low), "#c2283a"), g.clip());
        for (let i = Math.floor((o - 20) / 7.5); i * 7.5 < o + (W * 1.2) / u; i++) {
          let x = (i * 7.5 - o) * u;
          (trace(
            g,
            [
              [x, Y(x)],
              [x + u * 15, Y(x + u * 15) + u * 15],
            ],
            "#8a1424",
            u * 0.5,
          ),
            trace(
              g,
              [
                [x, Y(x)],
                [x - u * 15, Y(x - u * 15) + u * 15],
              ],
              "#8a1424",
              u * 0.5,
            ),
            dot(g, x + u * 3.7, Y(x + u * 3.7) + u * 7.4, u * 0.8, "#ffd98a"),
            dot(g, x, Y(x) + u * 11, u * 0.8, "#ffd98a"));
        }
        (g.restore(),
          trace(
            g,
            top.map(([x, y]) => [x, y - u * 1.6]),
            NV,
            u * 2.2,
          ),
          trace(
            g,
            top.map(([x, y]) => [x, y - u * 1.6]),
            "#ffd98a",
            u * 1.1,
          ));
        // the train
        for (let c = 2; c >= 0; c--) {
          let x = W * 0.56 - c * u * 34,
            a = Math.atan2(Y(x + u * 6) - Y(x - u * 6), u * 12);
          at(g, x, Y(x) - u * 3, a, u * 0.34, () => {
            (shape(
              g,
              "M-48 -4C-54 -30 -50 -54 -38 -56C-28 -56 -28 -36 -26 -28H34C46 -28 50 -18 50 -4Z",
              ["#7a3cff", ORG, "#e8323c"][c],
              NV,
              5,
            ),
              [-1, 1].forEach((s) => (dot(g, s * 28, 0, 9, NV), dot(g, s * 28, 0, 4.6, "#ffd98a"))));
            [-12, 16].forEach((q, i) => {
              let w = Math.sin(sm * 9 + c + i) * 7;
              (trace(
                g,
                [
                  [q, -26],
                  [q - 3, -52],
                ],
                NV,
                21,
              ),
                trace(
                  g,
                  [
                    [q, -26],
                    [q - 3, -52],
                  ],
                  ["#fff", LIM][i],
                  15,
                ),
                trace(
                  g,
                  [
                    [q - 4, -50],
                    [q - 20 + w, -80],
                  ],
                  NV,
                  12,
                ),
                trace(
                  g,
                  [
                    [q - 4, -50],
                    [q - 20 + w, -80],
                  ],
                  "#e2ae7c",
                  7,
                ),
                trace(
                  g,
                  [
                    [q, -50],
                    [q + 14 + w, -82],
                  ],
                  NV,
                  12,
                ),
                trace(
                  g,
                  [
                    [q, -50],
                    [q + 14 + w, -82],
                  ],
                  "#e2ae7c",
                  7,
                ),
                dot(g, q - 2, -66, 14, NV),
                dot(g, q - 2, -66, 10.6, ["#e2ae7c", "#a8714a"][i]),
                dot(g, q + 3, -62, 3.4, NV));
            });
          });
        }
        for (let i = 0; i < 16; i++) {
          let x = (1 - ((sm * (1.8 * f + r(i)) + r(i + 5)) % 1.3)) * W;
          trace(
            g,
            [
              [x, H * r(i + 7)],
              [x + u * (14 + r(i) * 24), H * r(i + 7)],
            ],
            "rgba(255,230,190,.4)",
            u * 0.35,
          );
        }
      },
      chrome(g) {
        // a kit laid out for a mission, all of it plated
        big(g, "chromeBg", (o) => {
          sky(o, ["#0f1230", "#2a3270", "#101330"]);
          for (let i = -4; i < 40; i++)
            trace(
              o,
              [
                [i * u * 8, -H * 0.2],
                [i * u * 8, H * 1.2],
              ],
              "rgba(140,170,255,.14)",
              u * 0.2,
            );
          for (let i = -4; i < 24; i++)
            trace(
              o,
              [
                [-W * 0.2, i * u * 8],
                [W * 1.2, i * u * 8],
              ],
              "rgba(140,170,255,.14)",
              u * 0.2,
            );
        });
        let old = st;
        mem.chr =
          mem.chr ||
          ((s) => (["#ffffff", "#8fa0c8", "#2a3358", "#e8f0ff", "#9ab0e0", "#ffffff"].forEach((c, i) => s.addColorStop(i / 5, c)), s))(
            g.createLinearGradient(-20, -50, 20, 50),
          );
        st = { line: NV, w: 2.6, hatch: () => mem.chr, shadow: [VIO, 3, 4] };
        ["chain", "ring", "shoe", "watch", "coat", "key", "mask", "cap", "belt", "crown"].forEach((nm, i) => {
          let ok = { watch: "clock", cap: "glove" }[nm] || nm,
            a = (i / 10) * TAU + sm * 0.12,
            x = W / 2 + Math.cos(a) * W * 0.38,
            y = H * 0.5 + Math.sin(a) * H * 0.36;
          (hoop(g, x, y, u * 12.5, "rgba(140,170,255,.5)", u * 0.3),
            prop(g, ok, x, y, u * 20 * (1 + (Math.floor(bt) % 10 === i ? 0.22 * beat + 0.08 : 0)), Math.sin(sm + i) * 0.14));
        });
        st = old;
        // a shine travels across the board
        let x = ((sm * 0.35) % 1.6) * W - W * 0.3;
        (g.save(),
          (g.globalCompositeOperation = "overlay"),
          poly(
            g,
            [
              [x, -H * 0.2],
              [x + u * 26, -H * 0.2],
              [x - u * 34, H * 1.2],
              [x - u * 60, H * 1.2],
            ],
            "rgba(255,255,255,.5)",
          ),
          g.restore());
        for (let i = 0; i < 9; i++) {
          let p = Math.abs(Math.sin(sm * 1.7 + i * 1.3)) ** 6,
            a = r(i) * TAU;
          at(g, W / 2 + Math.cos(a) * W * 0.38 + u * 5, H * 0.5 + Math.sin(a) * H * 0.36 - u * 5, 0, u * 0.24 * p, () =>
            shape(g, "M0 -40Q4 -4 40 0Q4 4 0 40Q-4 4 -40 0Q-4 -4 0 -40Z", "#fff"),
          );
        }
        txt(g, "NEVER WITHOUT A MISSION", W / 2, H * 0.9, u * 5, { fill: "#cfdcff", line: null });
      },
    },
    front: {
      run: (g) => counter(g, W * 0.8, H * 0.1, u * 6),
      run2: (g) => counter(g, W * 0.8, H * 0.1, u * 6),
      city: (g) => counter(g, W * 0.8, H * 0.1, u * 6),
      oven: (g) => counter(g, W * 0.8, H * 0.1, u * 6),
      coaster: (g) => counter(g, W * 0.8, H * 0.1, u * 6),
      chrome: (g) => counter(g, W * 0.8, H * 0.1, u * 6),
      fin: (g) => counter(g, W * 0.5, H * 0.13, u * (9 + beat)),
    },
    stat: () => ["$" + (tote() / 1e6).toFixed(1) + "M", "ran up"],
    logo(g, q, d, out) {
      ((g.globalAlpha = 1 - out),
        sky(g, ["#1a0f4a", "#e0305a", "#ffb81a"]),
        rays(g, W / 2, H * 0.6, 60, u * 30, "rgba(255,255,255,.25)", 1, 0, Math.floor(t * 12)),
        (g.globalAlpha = 1 - out));
      // three steps up, extruded
      ["RUN", "IT", "UP"].forEach((s, i) => {
        let p = eBack(seg(q, i * 0.16, i * 0.16 + 0.24)),
          x = W * [0.27, 0.54, 0.76][i],
          y = H * (0.68 - i * 0.18) + (1 - p) * H * 0.8,
          px = Math.min(u * 36, W * 0.2);
        for (let j = 12; j > 0; j--)
          txt(g, s, x + j * u * 0.55, y + j * u * 0.7, px, {
            fill: j > 10 ? NV : blend(VIO, NV, j / 16),
            line: j > 10 ? NV : null,
            lw: 0.1,
            al: 1 - out,
          });
        (txt(g, s, x, y, px, { fill: [LIM, "#fff", LIM][i], line: NV, lw: 0.07, al: 1 - out }),
          q > i * 0.16 + 0.2 && box(g, x - px * 0.9, y + px * 0.62, px * 1.9, u * 1.6, 0, "#fff"));
      });
      runner(g, W * mix(-0.1, 1.05, seg(q, 0.3, d)), H * mix(0.86, 0.3, seg(q, 0.3, d)), u * 0.3, q * 5, {
        top: ORG,
        legs: "#1c1a4a",
        skin: "#e2ae7c",
        line: NV,
        shoe: LIM,
      });
    },
  };
};
