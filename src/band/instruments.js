// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Every instrument, drawn and played
// ---------- the instruments, each with somebody who plays it ----------
// play(e) gets e = { t seconds, n beat number, ph phase in the beat, b beat pulse, lv how loud, a, c two colors, sp spectrum, v variant }
var Instruments = (() => {
  let { limb, poly, joints, TAU } = Figures,
    rr = (c, x, y, w, h, r) => (
      c.moveTo(x + r, y),
      c.arcTo(x + w, y, x + w, y + h, r),
      c.arcTo(x + w, y + h, x, y + h, r),
      c.arcTo(x, y + h, x, y, r),
      c.arcTo(x, y, x + w, y, r),
      c.closePath()
    ),
    box = (c, f, x, y, w, h, r = 0.004) => ((c.fillStyle = f), c.beginPath(), rr(c, x, y, w, h, Math.min(r, w / 2, h / 2)), c.fill()),
    line = (c, s, w, pts) => (
      (c.strokeStyle = s),
      (c.lineWidth = w),
      c.beginPath(),
      pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))),
      c.stroke()
    ),
    dot = (c, f, x, y, r, r2 = r, a = 0) => ((c.fillStyle = f), c.beginPath(), c.ellipse(x, y, r, r2, a, 0, TAU), c.fill()),
    grad = (c, x0, y0, x1, y1, l) => {
      let g = c.createLinearGradient(x0, y0, x1, y1);
      l.forEach((k, i) => g.addColorStop(i / (l.length - 1), k));
      return g;
    },
    GOLD = ["#6d4708", "#ffe7a0", "#d3972a", "#fff1bd", "#8a5c10"],
    CHROME = ["#5b6270", "#f4f7fb", "#a9b1bf", "#ffffff", "#6a7280"],
    WOOD = ["#3d1a08", "#a9581f", "#7a3812", "#c97a35", "#4a200a"],
    SPRUCE = ["#a4692a", "#e9b766", "#d2964a", "#f0c885", "#9a5f24"],
    stand = (e, k = 1) => [
      [-0.075 * k, 0],
      [0.08 * k, 0],
    ],
    hipOf = (e, x = 0) => [x + Math.sin((e.n + e.ph) * Math.PI) * 0.016, -0.516 + 0.014 * e.b],
    sway = (e, k = 0.035) => Math.sin((e.n + e.ph) * Math.PI) * k,
    // sound that leaves a bell
    waves = (c, e, x, y, a, r = 0.07) => {
      if (e.lv < 0.25 || e.lite) return;
      c.save();
      c.lineCap = "round";
      for (let i = 0; i < 3; i++) {
        let q = (e.t * 1.6 + i / 3) % 1;
        c.globalAlpha = (1 - q) * 0.6 * Math.min(1, e.lv);
        c.strokeStyle = i % 2 ? e.c : e.a;
        c.lineWidth = 0.007 * (1 - q * 0.5);
        c.beginPath();
        c.arc(x, y, r * 0.5 + q * r * 1.8, a - 0.5, a + 0.5);
        c.stroke();
      }
      c.restore();
    },
    // keys that light up with the sound; the row is seen from above and the front
    keysRow = (c, e, x, y, w, h, n, off = 0) => {
      let kw = w / n;
      for (let i = 0; i < n; i++) {
        let on = (e.sp[(i * 5 + off + 3) % e.sp.length] || 0) > 0.62 - 0.12 * e.b && (i * 7 + e.n) % 3 !== 1;
        box(c, on ? e.a : "#f3efe6", x + i * kw + kw * 0.06, y + (on ? h * 0.06 : 0), kw * 0.88, h, kw * 0.2);
      }
      for (let i = 0; i < n - 1; i++)
        if ([1, 1, 0, 1, 1, 1, 0][i % 7])
          box(
            c,
            (e.sp[(i * 3 + off) % e.sp.length] || 0) > 0.72 ? e.c : "#15121b",
            x + i * kw + kw * 0.68,
            y,
            kw * 0.62,
            h * 0.58,
            kw * 0.12,
          );
    },
    typing = (e, x, y, d, k = 0) => [
      x + Math.sin((e.n + e.ph) * Math.PI * 0.5 + k) * d,
      y - Math.max(0, Math.sin((e.n + e.ph) * TAU + k * 2)) * 0.028,
    ],
    guitarBody = (c, x, y, s, kind, e) => {
      c.save();
      c.translate(x, y);
      c.scale(s, s);
      c.beginPath();
      if (kind === "electric" || kind === "bass") {
        c.moveTo(0.055, -0.06);
        c.bezierCurveTo(0.02, -0.052, 0.0, -0.03, -0.035, -0.055);
        c.bezierCurveTo(-0.075, -0.1, -0.11, -0.092, -0.1, -0.068);
        c.bezierCurveTo(-0.085, -0.045, -0.075, -0.03, -0.075, -0.012);
        c.lineTo(-0.075, 0.012);
        c.bezierCurveTo(-0.08, 0.03, -0.095, 0.05, -0.088, 0.066);
        c.bezierCurveTo(-0.075, 0.085, -0.045, 0.06, -0.03, 0.052);
        c.bezierCurveTo(0.0, 0.04, 0.02, 0.062, 0.055, 0.075);
        c.bezierCurveTo(0.12, 0.09, 0.135, 0.02, 0.13, -0.005);
        c.bezierCurveTo(0.125, -0.06, 0.09, -0.075, 0.055, -0.06);
      } else if (kind === "banjo") c.arc(0.03, 0, 0.085, 0, TAU);
      else {
        c.moveTo(-0.085, 0);
        c.bezierCurveTo(-0.09, -0.075, -0.02, -0.075, 0.0, -0.052);
        c.bezierCurveTo(0.03, -0.045, 0.045, -0.1, 0.1, -0.09);
        c.bezierCurveTo(0.165, -0.07, 0.165, 0.07, 0.1, 0.09);
        c.bezierCurveTo(0.045, 0.1, 0.03, 0.045, 0.0, 0.052);
        c.bezierCurveTo(-0.02, 0.075, -0.09, 0.075, -0.085, 0);
      }
      c.closePath();
      c.fillStyle =
        kind === "electric" || kind === "bass"
          ? grad(c, 0, -0.09, 0, 0.09, [e.a, e.a, "#1a0a16"])
          : kind === "banjo"
            ? "#f1e9d8"
            : grad(c, 0, -0.1, 0.05, 0.1, SPRUCE);
      c.fill();
      c.lineWidth = kind === "banjo" ? 0.014 : 0.006;
      c.strokeStyle = kind === "banjo" ? "#b5bcc8" : kind === "acoustic" ? "#4a200a" : "rgba(255,255,255,.55)";
      c.stroke();
      if (kind === "acoustic") (dot(c, "#241006", 0.005, 0, 0.026), box(c, "#3a1a0a", 0.085, -0.03, 0.014, 0.06, 0.003));
      if (kind === "electric")
        (box(c, "#efe9dd", -0.045, -0.026, 0.012, 0.052, 0.003),
          box(c, "#efe9dd", 0.0, -0.026, 0.012, 0.052, 0.003),
          box(c, "#c9ced6", 0.045, -0.024, 0.016, 0.048, 0.003),
          dot(c, "#111", 0.085, 0.04, 0.008),
          dot(c, "#111", 0.065, 0.052, 0.008));
      if (kind === "bass")
        (box(c, "#111", -0.02, -0.024, 0.03, 0.048, 0.004),
          box(c, "#c9ced6", 0.055, -0.024, 0.02, 0.048, 0.003),
          dot(c, "#111", 0.09, 0.045, 0.009));
      c.restore();
    },
    // neck, strings that shake, head. L = length of the neck
    guitarNeck = (c, e, L, n, w, light) => {
      box(c, light ? "#5a2c12" : "#2a150c", -0.06 - L, -w / 2, L + 0.02, w, 0.002);
      for (let i = 1; i < 9; i++) box(c, "rgba(235,230,215,.7)", -0.07 - L + (L * (1 - Math.pow(0.86, i))) / 0.75, -w / 2, 0.0022, w, 0);
      box(c, light ? "#3d1a08" : e.a, -0.115 - L, -w * 0.8, 0.06, w * 1.6, 0.008);
      for (let i = 0; i < n; i++) dot(c, "#e8ecf2", -0.1 - L + (i % 3) * 0.018, i < n / 2 ? -w * 0.95 : w * 0.95, 0.0052);
      c.strokeStyle = "rgba(255,255,255,.85)";
      c.lineWidth = 0.0016;
      for (let i = 0; i < n; i++) {
        let y = -w * 0.36 + (w * 0.72 * i) / (n - 1),
          q = e.lite ? 0 : Math.sin(e.t * (46 + i * 9)) * 0.004 * Math.min(1, e.lv * 1.4);
        c.beginPath();
        c.moveTo(-0.06 - L, y);
        c.quadraticCurveTo(-L * 0.3, y + q, 0.055, y);
        c.stroke();
      }
    },
    guitarist =
      (kind, L, n, w, tilt, s = 1) =>
      (e) => {
        let hip = [0.012 + Math.sin((e.n + e.ph) * Math.PI) * 0.014, (kind === "electric" ? -0.5 : -0.514) + 0.014 * e.b],
          lean = sway(e, 0.03) - (kind === "electric" ? e.lv * 0.12 : 0.02),
          j = joints(hip, lean),
          px = j.sx + 0.03,
          py = hip[1] - (kind === "electric" || kind === "bass" ? 0.04 : 0.09),
          a = tilt - e.lv * 0.1 + Math.sin(e.t * 1.3) * 0.02,
          fret = 0.1 + L * (0.45 + 0.35 * Math.abs(Math.sin(Math.floor((e.n + e.v * 3) / 4) * 2.4))),
          str = Math.sin((e.n + e.ph) * TAU * (kind === "bass" ? 1 : 2)) * 0.03 * Math.min(1, 0.3 + e.lv);
        return {
          pose: {
            hip,
            lean,
            feet:
              kind === "electric"
                ? [
                    [-0.13, 0],
                    [0.12, 0],
                  ]
                : stand(e),
            head: [0, 0.01 * e.b],
            tilt: sway(e, 0.12),
            hands: [
              [px + Math.cos(a) * -fret, py + Math.sin(a) * -fret + 0.012],
              [px + 0.035 * Math.cos(a), py + 0.02 + str],
            ],
            el: [-1, 1],
            far: 2,
          },
          wear: kind === "acoustic" || kind === "banjo" ? "suit" : "coat",
          mid: (c) => {
            c.save();
            line(c, "#2a1a14", 0.009, [
              [j.sx - 0.07, j.sy + 0.01],
              [px + 0.07, py - 0.02],
            ]);
            c.translate(px, py);
            c.rotate(a);
            guitarBody(c, 0, 0, s, kind, e);
            guitarNeck(c, e, L, n, w, kind === "acoustic" || kind === "banjo");
            c.restore();
          },
        };
      },
    sitting = (e, x) => ({
      hip: [x, -0.33 + 0.006 * e.b],
      feet: [
        [x + 0.17, 0],
        [x + 0.2, 0],
      ],
      kn: [-1, -1],
      toe: [1, 1],
    }),
    stool = (c, x) => (
      box(c, "#17121d", x - 0.07, -0.315, 0.14, 0.035, 0.012),
      line(c, "#3a3444", 0.012, [
        [x - 0.05, -0.29],
        [x - 0.06, 0],
      ]),
      line(c, "#3a3444", 0.012, [
        [x + 0.05, -0.29],
        [x + 0.06, 0],
      ])
    );

  return {
    trumpet: {
      w: 0.5,
      play: (e) => {
        let hip = hipOf(e, -0.03),
          lean = -0.04 - e.lv * 0.14 + sway(e, 0.02),
          j = joints(hip, lean, [0.008, 0]),
          mx = j.hx + 0.055,
          my = j.hy + 0.026,
          a = -0.05 - e.lv * 0.32,
          at = (x, y) => [mx + Math.cos(a) * x - Math.sin(a) * y, my + Math.sin(a) * x + Math.cos(a) * y];
        return {
          pose: { hip, lean, head: [0.008, 0], feet: stand(e), hands: [at(0.1, 0.05), at(0.125, 0.06)], el: [1, 1], far: 0 },
          mid: (c) => {
            c.save();
            c.translate(mx, my);
            c.rotate(a);
            let g = grad(c, 0, -0.02, 0, 0.05, GOLD);
            c.lineCap = "round";
            c.strokeStyle = g;
            c.lineWidth = 0.013;
            c.beginPath();
            rr(c, 0.065, 0.002, 0.13, 0.046, 0.022);
            c.stroke();
            line(c, g, 0.012, [
              [0, 0],
              [0.24, 0],
            ]);
            c.fillStyle = grad(c, 0, -0.05, 0, 0.05, GOLD);
            c.beginPath();
            c.moveTo(0.2, -0.007);
            c.bezierCurveTo(0.28, -0.009, 0.305, -0.018, 0.325, -0.052);
            c.lineTo(0.325, 0.052);
            c.bezierCurveTo(0.305, 0.018, 0.28, 0.009, 0.2, 0.007);
            c.fill();
            dot(c, "#7a4f0c", 0.325, 0, 0.01, 0.052);
            for (let i = 0; i < 3; i++) {
              let d = ((e.n * 5 + i * 3 + e.v) % 4 < 2 ? 0.012 : 0) * Math.min(1, e.lv * 2);
              box(c, grad(c, 0.1, 0, 0.12, 0, CHROME), 0.103 + i * 0.022, -0.006, 0.015, 0.06, 0.004);
              box(c, "#fff6d8", 0.106 + i * 0.022, -0.03 + d, 0.009, 0.024 - d, 0.002);
            }
            waves(c, e, 0.33, 0, 0);
            c.restore();
          },
        };
      },
    },
    trombone: {
      w: 0.66,
      play: (e) => {
        let hip = hipOf(e, -0.06),
          lean = -0.05 - e.lv * 0.1 + sway(e, 0.02),
          j = joints(hip, lean, [0.006, 0]),
          mx = j.hx + 0.055,
          my = j.hy + 0.028,
          a = 0.02 - e.lv * 0.26,
          pos = [0.02, 0.09, 0.15, 0.05, 0.19, 0.11, 0.0][(e.n * 3 + e.v) % 7],
          was = [0.02, 0.09, 0.15, 0.05, 0.19, 0.11, 0.0][((e.n - 1) * 3 + e.v + 70) % 7],
          L = 0.27 + was + (pos - was) * Math.min(1, e.ph * 5),
          at = (x, y) => [mx + Math.cos(a) * x - Math.sin(a) * y, my + Math.sin(a) * x + Math.cos(a) * y];
        return {
          pose: {
            hip,
            lean,
            head: [0.006, 0],
            feet: stand(e),
            hands: [at(0.035, 0.03), at(0.04 + (L - 0.25) * 0.9, 0.05)],
            el: [1, 1],
            far: 0,
          },
          mid: (c) => {
            c.save();
            c.translate(mx, my);
            c.rotate(a);
            c.lineCap = "round";
            let g = grad(c, 0, -0.06, 0, 0.06, GOLD);
            // slide
            line(c, grad(c, 0, 0, 0, 0.03, CHROME), 0.011, [
              [0, 0],
              [L, 0],
            ]);
            c.strokeStyle = grad(c, 0, 0, 0, 0.05, CHROME);
            c.lineWidth = 0.011;
            c.beginPath();
            c.moveTo(0.02, 0.045);
            c.lineTo(L, 0.045);
            c.arc(L, 0.0225, 0.0225, Math.PI / 2, -Math.PI / 2, true);
            c.stroke();
            // the bell comes back over the shoulder
            c.strokeStyle = g;
            c.lineWidth = 0.015;
            c.beginPath();
            c.moveTo(0.02, 0.045);
            c.lineTo(-0.11, 0.045);
            c.arc(-0.11, -0.005, 0.05, Math.PI / 2, -Math.PI / 2);
            c.lineTo(0.14, -0.055);
            c.stroke();
            c.fillStyle = grad(c, 0, -0.13, 0, 0.02, GOLD);
            c.beginPath();
            c.moveTo(0.08, -0.063);
            c.bezierCurveTo(0.17, -0.068, 0.21, -0.08, 0.235, -0.128);
            c.lineTo(0.235, 0.018);
            c.bezierCurveTo(0.21, -0.03, 0.17, -0.042, 0.08, -0.047);
            c.fill();
            dot(c, "#7a4f0c", 0.235, -0.055, 0.013, 0.073);
            waves(c, e, 0.24, -0.055, 0, 0.09);
            c.restore();
          },
        };
      },
    },
    sax: {
      w: 0.46,
      play: (e) => {
        let hip = hipOf(e, -0.03),
          lean = 0.03 - e.lv * 0.22 + sway(e, 0.05),
          j = joints(hip, lean, [0.012, 0.004]),
          mx = j.hx + 0.056,
          my = j.hy + 0.03,
          a = 0.12 - e.lv * 0.3 + sway(e, 0.05),
          at = (x, y) => [mx + Math.cos(a) * x - Math.sin(a) * y, my + Math.sin(a) * x + Math.cos(a) * y];
        return {
          pose: {
            hip,
            lean,
            head: [0.012, 0.004],
            feet: [
              [-0.08, 0],
              [0.1, 0],
            ],
            hands: [at(0.052, 0.13), at(0.072, 0.235)],
            el: [1, 1],
            far: 0,
          },
          wear: "suit",
          mid: (c) => {
            c.save();
            c.translate(mx, my);
            c.rotate(a);
            c.lineCap = "round";
            line(c, "#111", 0.016, [
              [-0.004, 0.003],
              [0.02, -0.004],
            ]);
            c.strokeStyle = grad(c, 0, 0, 0.06, 0.02, GOLD);
            c.lineWidth = 0.014;
            c.beginPath();
            c.moveTo(0.018, -0.003);
            c.quadraticCurveTo(0.05, -0.014, 0.052, 0.03);
            c.stroke();
            c.fillStyle = grad(c, 0.03, 0, 0.17, 0, GOLD);
            c.beginPath();
            c.moveTo(0.044, 0.025);
            c.lineTo(0.06, 0.024);
            c.lineTo(0.092, 0.27);
            c.bezierCurveTo(0.1, 0.305, 0.13, 0.3, 0.134, 0.27);
            c.lineTo(0.14, 0.2);
            c.bezierCurveTo(0.142, 0.165, 0.13, 0.15, 0.118, 0.135);
            c.lineTo(0.226, 0.135);
            c.bezierCurveTo(0.206, 0.155, 0.196, 0.18, 0.193, 0.21);
            c.lineTo(0.184, 0.3);
            c.bezierCurveTo(0.17, 0.368, 0.075, 0.372, 0.064, 0.3);
            c.closePath();
            c.fill();
            dot(c, "#7a4f0c", 0.172, 0.135, 0.054, 0.013);
            for (let i = 0; i < 6; i++) {
              let on = (e.n * 3 + i * 5 + Math.floor(e.ph * 2)) % 4 < 2 && e.lv > 0.2;
              dot(c, on ? "#fff" : "#f7e6b0", 0.056 + i * 0.0047, 0.07 + i * 0.034, 0.0105);
              dot(c, "#8a5c10", 0.056 + i * 0.0047, 0.07 + i * 0.034, 0.005);
            }
            waves(c, e, 0.172, 0.13, -Math.PI / 2, 0.08);
            c.restore();
          },
        };
      },
    },
    winds: {
      w: 0.5,
      play: (e) => {
        let clar = e.v % 2 === 1,
          hip = hipOf(e, clar ? -0.02 : -0.08),
          lean = sway(e, 0.05),
          j = joints(hip, lean, [0.004, 0]),
          mx = j.hx + (clar ? 0.052 : 0.03),
          my = j.hy + 0.032,
          a = clar ? 1.12 - e.lv * 0.3 : 0.05 + sway(e, 0.07),
          at = (x, y) => [mx + Math.cos(a) * x - Math.sin(a) * y, my + Math.sin(a) * x + Math.cos(a) * y];
        return {
          pose: {
            hip,
            lean,
            head: [0.004, 0],
            tilt: clar ? 0 : 0.1,
            feet: stand(e, 0.8),
            hands: clar ? [at(0.11, 0.004), at(0.2, 0.004)] : [at(0.12, 0.012), at(0.24, 0.012)],
            el: [1, 1],
            far: 0,
          },
          mid: (c) => {
            c.save();
            c.translate(mx, my);
            c.rotate(a);
            if (clar) {
              box(c, "#0d0d12", 0, -0.008, 0.3, 0.016, 0.006);
              poly((c.beginPath(), c), [
                [0.29, -0.008],
                [0.335, -0.024],
                [0.335, 0.024],
                [0.29, 0.008],
              ]);
              c.fillStyle = "#0d0d12";
              c.fill();
              [0.06, 0.15, 0.24, 0.3].forEach((x) => box(c, "#d5dbe4", x, -0.0095, 0.007, 0.019, 0.001));
            } else {
              box(c, grad(c, 0, -0.008, 0, 0.008, CHROME), -0.055, -0.0075, 0.42, 0.015, 0.007);
              box(c, "#e9edf3", -0.004, -0.011, 0.028, 0.02, 0.006);
            }
            for (let i = 0; i < 7; i++)
              dot(c, (e.n * 3 + i + Math.floor(e.ph * 4)) % 3 ? "#8b93a1" : "#fff", (clar ? 0.08 : 0.11) + i * 0.028, -0.002, 0.0066);
            waves(c, e, clar ? 0.34 : 0.0, clar ? 0 : -0.02, clar ? 0 : -1.2, 0.05);
            c.restore();
          },
        };
      },
    },
    violin: {
      w: 0.44,
      play: (e) => {
        let hip = hipOf(e, -0.03),
          lean = 0.02 + sway(e, 0.06),
          j = joints(hip, lean, [0.012, 0.004]),
          px = j.sx + 0.065,
          py = j.sy - 0.022,
          a = -0.12 - e.lv * 0.12,
          q = Math.sin((e.n + e.ph) * Math.PI * (e.lv > 0.6 ? 2 : 1)),
          at = (x, y) => [px + Math.cos(a) * x - Math.sin(a) * y, py + Math.sin(a) * x + Math.cos(a) * y],
          ba = a + 1.9,
          bx = at(0.09, -0.02),
          hand = [bx[0] + Math.cos(ba) * (0.14 + q * 0.075), bx[1] + Math.sin(ba) * (0.14 + q * 0.075)];
        return {
          pose: { hip, lean, head: [0.012, 0.004], tilt: 0.16, feet: stand(e, 0.8), hands: [at(0.235, 0.02), hand], el: [-1, -1], far: 0 },
          wear: e.v % 2 ? "skirt" : "coat",
          mid: (c) => {
            c.save();
            c.translate(px, py);
            c.rotate(a);
            c.fillStyle = grad(c, 0, -0.04, 0, 0.04, WOOD);
            c.beginPath();
            c.moveTo(0, 0);
            c.bezierCurveTo(0, -0.05, 0.05, -0.044, 0.062, -0.026);
            c.bezierCurveTo(0.075, -0.024, 0.08, -0.024, 0.09, -0.028);
            c.bezierCurveTo(0.115, -0.042, 0.15, -0.03, 0.148, 0);
            c.bezierCurveTo(0.15, 0.03, 0.115, 0.042, 0.09, 0.028);
            c.bezierCurveTo(0.08, 0.024, 0.075, 0.024, 0.062, 0.026);
            c.bezierCurveTo(0.05, 0.044, 0, 0.05, 0, 0);
            c.fill();
            box(c, "#160b06", 0.1, -0.007, 0.15, 0.013, 0.002);
            dot(c, "#4a200a", 0.258, -0.004, 0.012);
            line(c, "#e9d9b0", 0.003, [
              [0.02, 0],
              [0.25, -0.004],
            ]);
            c.restore();
            // the bow lies across the strings
            c.save();
            c.translate(hand[0], hand[1]);
            c.rotate(ba + Math.PI);
            line(c, "#5a2c12", 0.007, [
              [-0.03, -0.012],
              [0.32, -0.006],
            ]);
            line(c, "#f3ecd6", 0.004, [
              [-0.02, 0.004],
              [0.32, 0.002],
            ]);
            c.restore();
          },
        };
      },
    },
    cello: {
      w: 0.5,
      play: (e) => {
        let s = sitting(e, -0.05),
          lean = 0.06 + sway(e, 0.05),
          j = joints(s.hip, lean),
          q = Math.sin((e.n + e.ph) * Math.PI * 0.5) * 0.09;
        return {
          under: (c) => stool(c, -0.07),
          pose: {
            hip: s.hip,
            lean,
            feet: [
              [-0.13, 0],
              [0.24, 0],
            ],
            kn: [1, -1],
            toe: [-1, 1],
            tilt: sway(e, 0.12),
            hands: [
              [0.045, -0.62 + 0.03 * Math.sin(e.n * 2.1)],
              [0.2 + q, -0.27],
            ],
            el: [1, 1],
            far: 1,
          },
          wear: "suit",
          mid: (c) => bigFiddle(c, e, 0.085, -0.045, 0.95, q),
        };
      },
    },
    bass: {
      w: 0.5,
      play: (e) =>
        e.v % 2
          ? (() => {
              let hip = hipOf(e, -0.09),
                lean = 0.07 + sway(e, 0.05),
                pl = Math.max(0, Math.sin((e.n + e.ph) * TAU)) * 0.03;
              return {
                pose: {
                  hip,
                  lean,
                  feet: [
                    [-0.17, 0],
                    [0.0, 0],
                  ],
                  tilt: sway(e, 0.12),
                  hands: [
                    [0.06, -0.86 + 0.05 * Math.abs(Math.sin(Math.floor(e.n / 2) * 1.7))],
                    [0.11 + pl, -0.44 + pl * 0.4],
                  ],
                  el: [-1, 1],
                  far: 1,
                },
                wear: "suit",
                mid: (c) => bigFiddle(c, e, 0.1, -0.03, 1.36, null),
              };
            })()
          : guitarist("bass", 0.36, 4, 0.024, 0.24, 1.05)(e),
    },
    acoustic: { w: 0.52, play: guitarist("acoustic", 0.24, 6, 0.026, 0.2, 1.12) },
    electric: { w: 0.56, play: guitarist("electric", 0.29, 6, 0.024, 0.32, 1.12) },
    banjo: { w: 0.52, play: guitarist("banjo", 0.28, 5, 0.022, 0.26, 1) },
    piano: {
      w: 1.0,
      play: (e) => {
        let s = sitting(e, -0.27),
          lean = 0.12 + sway(e, 0.04) + e.lv * 0.05;
        return {
          under: (c) => {
            // the lid stands open behind the strings
            c.fillStyle = grad(c, 0, -0.95, 0.3, -0.4, ["#3d3d4c", "#12121a", "#08080c"]);
            c.beginPath();
            c.moveTo(0.02, -0.47);
            c.lineTo(0.1, -0.86);
            c.bezierCurveTo(0.24, -0.98, 0.33, -0.8, 0.47, -0.74);
            c.lineTo(0.5, -0.47);
            c.fill();
            c.lineWidth = 0.004;
            c.strokeStyle = "rgba(255,255,255,.35)";
            c.stroke();
            line(c, "#c9a85b", 0.007, [
              [0.34, -0.47],
              [0.3, -0.83],
            ]);
            stool(c, -0.3);
          },
          pose: {
            hip: s.hip,
            lean,
            feet: [
              [-0.09, 0],
              [-0.03, 0],
            ],
            kn: [-1, -1],
            toe: [1, 1],
            tilt: sway(e, 0.1),
            hands: [typing(e, -0.035, -0.505, 0.03), typing(e, -0.005, -0.51, 0.045, 1.6)],
            el: [1, 1],
            far: 0,
          },
          wear: "suit",
          mid: (c) => {
            for (let [x, w] of [
              [0.05, 0.03],
              [0.43, 0.03],
            ])
              (box(c, "#0a0a0f", x, -0.36, w, 0.35, 0.006), dot(c, "#c9a85b", x + w / 2, -0.008, 0.013));
            line(c, "#c9a85b", 0.008, [
              [0.16, -0.36],
              [0.15, -0.03],
            ]);
            c.fillStyle = grad(c, 0, -0.5, 0, -0.34, ["#4a4a5a", "#14141c", "#050508"]);
            c.beginPath();
            c.moveTo(-0.075, -0.475);
            c.lineTo(0.5, -0.475);
            c.bezierCurveTo(0.53, -0.44, 0.525, -0.38, 0.48, -0.355);
            c.lineTo(0.0, -0.345);
            c.lineTo(-0.02, -0.41);
            c.lineTo(-0.075, -0.42);
            c.closePath();
            c.fill();
            c.strokeStyle = "rgba(255,255,255,.4)";
            c.lineWidth = 0.004;
            c.stroke();
            // the keys, and what the hammers do
            keysRow(c, e, -0.082, -0.492, 0.13, 0.02, 12);
            for (let i = 0; i < 14; i++) {
              let v = Math.min(1, (e.sp[(i + 2) % e.sp.length] || 0) * 1.1);
              box(c, i % 2 ? e.a : e.c, 0.09 + i * 0.027, -0.478 - v * 0.12, 0.01, v * 0.12, 0.004);
            }
            box(c, "#1d1d27", 0.045, -0.49, 0.455, 0.014, 0.003);
            c.fillStyle = "#1d1d27";
            c.beginPath();
            poly(c, [
              [0.035, -0.488],
              [0.06, -0.62],
              [0.066, -0.62],
              [0.055, -0.488],
            ]);
            c.fill();
          },
        };
      },
    },
    organ: {
      w: 0.96,
      play: (e) => {
        let hip = [-0.02, -0.4 + 0.006 * e.b],
          lean = sway(e, 0.05);
        return {
          under: (c) => {
            // pipes, tall in the middle
            for (let i = 0; i < 13; i++) {
              let h = 0.62 + 0.42 * Math.cos(((i - 6) / 6) * 1.35),
                v = e.sp[(i * 2 + 1) % e.sp.length] || 0,
                x = -0.42 + i * 0.065;
              box(c, grad(c, x, 0, x + 0.05, 0, CHROME), x, -0.2 - h, 0.05, h, 0.012);
              box(c, "#15131c", x + 0.012, -0.4, 0.026, 0.02, 0.004);
              c.globalAlpha = Math.min(0.85, v);
              box(c, i % 2 ? e.a : e.c, x, -0.2 - h, 0.05, h, 0.012);
              c.globalAlpha = 1;
            }
          },
          pose: {
            hip,
            lean,
            feet: [
              [-0.08, 0],
              [0.05, 0],
            ],
            tilt: sway(e, 0.12),
            hands: [typing(e, -0.15, -0.55, 0.05), typing(e, 0.13, -0.585, 0.05, 1.4)],
            el: [1, -1],
          },
          wear: "suit",
          over: (c) => {
            box(c, grad(c, 0, -0.55, 0, 0, WOOD), -0.33, -0.5, 0.66, 0.5, 0.02);
            box(c, "#1a0c06", -0.3, -0.3, 0.6, 0.27, 0.01);
            for (let i = 0; i < 9; i++) box(c, "#3a1a0a", -0.28 + i * 0.066, -0.28, 0.03, 0.23, 0.004);
            box(c, "#2a1208", -0.35, -0.565, 0.7, 0.09, 0.012);
            keysRow(c, e, -0.31, -0.555, 0.62, 0.032, 24);
            keysRow(c, e, -0.31, -0.51, 0.62, 0.032, 24, 7);
          },
        };
      },
    },
    keys: {
      w: 0.72,
      play: (e) => ({
        pose: {
          hip: hipOf(e),
          lean: sway(e, 0.05),
          feet: stand(e),
          tilt: sway(e, 0.12),
          hands: [typing(e, -0.14, -0.575, 0.05), typing(e, 0.13, -0.575, 0.06, 1.5)],
          el: [1, -1],
        },
        wear: "coat",
        over: (c) => {
          line(c, "#8d95a3", 0.014, [
            [-0.22, 0],
            [0.2, -0.5],
          ]);
          line(c, "#8d95a3", 0.014, [
            [0.22, 0],
            [-0.2, -0.5],
          ]);
          box(c, grad(c, 0, -0.6, 0, -0.45, [e.a, "#2a1020"]), -0.33, -0.57, 0.66, 0.11, 0.018);
          keysRow(c, e, -0.3, -0.555, 0.6, 0.062, 22);
          box(c, "rgba(255,255,255,.5)", -0.31, -0.478, 0.62, 0.004, 0);
        },
      }),
    },
    synth: {
      w: 0.74,
      play: (e) => ({
        pose: {
          hip: hipOf(e),
          lean: sway(e, 0.06),
          feet: stand(e),
          tilt: sway(e, 0.14),
          hands: [typing(e, -0.16, -0.6, 0.05), e.n % 8 > 5 ? [0.17, -0.78 + 0.02 * Math.sin(e.t * 9)] : typing(e, 0.14, -0.6, 0.06, 1.5)],
          el: [1, -1],
        },
        wear: "coat",
        over: (c) => {
          line(c, "#5f6675", 0.013, [
            [-0.26, 0],
            [-0.24, -0.62],
          ]);
          line(c, "#5f6675", 0.013, [
            [0.26, 0],
            [0.24, -0.62],
          ]);
          line(c, "#5f6675", 0.013, [
            [-0.32, 0],
            [-0.2, 0],
          ]);
          line(c, "#5f6675", 0.013, [
            [0.32, 0],
            [0.2, 0],
          ]);
          box(c, "#15151d", -0.34, -0.44, 0.68, 0.1, 0.012);
          keysRow(c, e, -0.32, -0.425, 0.64, 0.055, 24, 4);
          box(c, "#1d1d28", -0.31, -0.64, 0.62, 0.135, 0.012);
          keysRow(c, e, -0.29, -0.565, 0.58, 0.05, 20);
          for (let i = 0; i < 6; i++) {
            let x = -0.27 + i * 0.042,
              q = -2.2 + (e.sp[(i * 3 + 2) % e.sp.length] || 0) * 4.4;
            dot(c, "#3a3a4a", x, -0.605, 0.014);
            line(c, i % 2 ? e.a : e.c, 0.005, [
              [x, -0.605],
              [x + Math.sin(q) * 0.013, -0.605 - Math.cos(q) * 0.013],
            ]);
          }
          box(c, "#04140c", 0.02, -0.63, 0.25, 0.048, 0.006);
          c.strokeStyle = e.a;
          c.lineWidth = 0.004;
          c.beginPath();
          for (let i = 0; i <= 30; i++) {
            let y = -0.606 + Math.sin(i * 0.55 + e.t * 7) * 0.015 * (0.25 + (e.sp[i % e.sp.length] || 0));
            i ? c.lineTo(0.025 + i * 0.008, y) : c.moveTo(0.025, y);
          }
          c.stroke();
        },
      }),
    },
    harp: {
      w: 0.6,
      play: (e) => {
        let s = sitting(e, -0.13),
          q = Math.sin((e.n + e.ph) * Math.PI);
        return {
          under: (c) => stool(c, -0.15),
          pose: {
            hip: s.hip,
            lean: 0.1,
            feet: [
              [0.02, 0],
              [0.08, 0],
            ],
            kn: [-1, -1],
            toe: [1, 1],
            hands: [
              [0.12 + q * 0.03, -0.56],
              [0.08 - q * 0.03, -0.66],
            ],
            el: [1, 1],
            far: 0,
          },
          wear: "robe",
          mid: (c) => {
            c.lineCap = "round";
            for (let i = 0; i < 15; i++) {
              let x = 0.055 + i * 0.0165,
                y0 = -0.83 + 0.05 * Math.sin(i * 0.42 + 0.4) - i * 0.006,
                y1 = -0.72 + i * 0.043,
                v = e.sp[(i + 1) % e.sp.length] || 0;
              c.strokeStyle = v > 0.6 ? e.a : "rgba(255,244,214,.6)";
              c.lineWidth = v > 0.6 ? 0.005 : 0.0022;
              c.beginPath();
              c.moveTo(x, y0);
              c.quadraticCurveTo(x + (e.lite ? 0 : Math.sin(e.t * 40 + i) * 0.005 * v), (y0 + y1) / 2, x, Math.min(-0.06, y1));
              c.stroke();
            }
            c.strokeStyle = grad(c, 0, -0.9, 0.3, 0, GOLD);
            c.lineWidth = 0.028;
            c.beginPath();
            c.moveTo(0.035, -0.75);
            c.lineTo(0.27, -0.05);
            c.stroke();
            c.lineWidth = 0.022;
            c.beginPath();
            c.moveTo(0.035, -0.76);
            c.bezierCurveTo(0.08, -0.93, 0.18, -0.76, 0.31, -0.93);
            c.stroke();
            c.lineWidth = 0.02;
            c.beginPath();
            c.moveTo(0.31, -0.93);
            c.lineTo(0.3, -0.03);
            c.stroke();
            box(c, grad(c, 0, -0.05, 0, 0, GOLD), 0.21, -0.035, 0.13, 0.035, 0.01);
          },
        };
      },
    },
    mallets: {
      w: 0.8,
      play: (e) => {
        let h = (k) => Math.max(0, Math.cos((e.ph + k) * TAU)) * 0.07,
          x1 = -0.2 + 0.12 * Math.abs(Math.sin(e.n * 1.9)),
          x2 = 0.03 + 0.18 * Math.abs(Math.sin(e.n * 2.7 + 1));
        return {
          pose: {
            hip: hipOf(e),
            lean: 0.02 + sway(e, 0.04),
            feet: stand(e),
            hands: [
              [x1 + 0.03, -0.61 - h(0)],
              [x2 + 0.04, -0.61 - h(0.5)],
            ],
            el: [1, -1],
          },
          wear: "suit",
          over: (c, j) => {
            for (let i = 0; i < 16; i++) {
              let x = -0.35 + i * 0.045,
                v = e.sp[(i + 4) % e.sp.length] || 0,
                hit = Math.abs(x + 0.02 - x1) < 0.03 || Math.abs(x + 0.02 - x2) < 0.03;
              box(c, grad(c, x, 0, x + 0.036, 0, CHROME), x + 0.004, -0.47, 0.028, 0.36 - i * 0.015, 0.008);
              box(
                c,
                hit && e.b > 0.3 ? "#fff" : v > 0.6 ? e.a : i % 2 ? "#c9ced8" : "#aeb5c2",
                x,
                -0.525 + i * 0.0008,
                0.036,
                0.055 - i * 0.001,
                0.005,
              );
            }
            box(c, "#1a1722", -0.38, -0.475, 0.76, 0.02, 0.006);
            line(c, "#6a7280", 0.014, [
              [-0.37, -0.5],
              [-0.37, -0.02],
            ]);
            line(c, "#6a7280", 0.014, [
              [0.37, -0.5],
              [0.37, -0.02],
            ]);
            dot(c, "#222", -0.37, -0.012, 0.014);
            dot(c, "#222", 0.37, -0.012, 0.014);
            j.hands.forEach(([x, y], i) => {
              let tx = i ? x2 : x1,
                ty = -0.54 - h(i ? 0.5 : 0) * 1.3;
              line(c, "#d9b98a", 0.007, [
                [x, y],
                [tx - 0.03, ty],
              ]);
              dot(c, i ? e.c : e.a, tx - 0.03, ty, 0.018);
            });
          },
        };
      },
    },
    accordion: {
      w: 0.5,
      play: (e) => {
        let hip = hipOf(e),
          q = 0.5 + 0.5 * Math.sin((e.n + e.ph) * Math.PI * 0.5),
          w = 0.1 + q * 0.12,
          y = hip[1] - 0.27;
        return {
          pose: {
            hip,
            lean: sway(e, 0.05),
            feet: stand(e),
            tilt: sway(e, 0.15),
            hands: [
              [-w / 2 - 0.085, y + 0.1],
              [w / 2 + 0.07, y + 0.09],
            ],
            el: [1, -1],
            far: 2,
          },
          wear: "suit",
          mid: (c) => {
            c.save();
            c.translate(-0.01, y);
            for (let i = 0; i < 8; i++) {
              let x0 = -w / 2 + (w * i) / 8;
              box(c, i % 2 ? "#1a0d18" : e.a, x0, 0.005 + (i % 2) * 0.006, w / 8 + 0.002, 0.2 - (i % 2) * 0.012, 0.002);
            }
            box(c, grad(c, -0.2, 0, -0.1, 0, ["#7a0f22", "#d6344c", "#5a0816"]), -w / 2 - 0.075, -0.005, 0.077, 0.215, 0.012);
            box(c, grad(c, 0.1, 0, 0.2, 0, ["#7a0f22", "#d6344c", "#5a0816"]), w / 2, -0.005, 0.07, 0.215, 0.012);
            for (let i = 0; i < 9; i++)
              (dot(c, "#fff3e2", -w / 2 - 0.052, 0.018 + i * 0.022, 0.005), dot(c, "#fff3e2", -w / 2 - 0.032, 0.018 + i * 0.022, 0.005));
            for (let i = 0; i < 10; i++)
              box(
                c,
                (e.sp[(i * 2 + 3) % e.sp.length] || 0) > 0.62 ? e.a : "#fffaf0",
                w / 2 + 0.044,
                0.004 + i * 0.0205,
                0.03,
                0.018,
                0.003,
              );
            c.restore();
          },
        };
      },
    },
    harmonica: {
      w: 0.34,
      play: (e) => {
        let hip = hipOf(e),
          lean = 0.04 + e.lv * 0.1 + sway(e, 0.05),
          j = joints(hip, lean, [0.01, 0.006]),
          w = Math.sin(e.t * 14) * 0.006 * e.lv;
        return {
          pose: {
            hip,
            lean,
            head: [0.01, 0.006],
            feet: stand(e),
            hands: [
              [j.hx + 0.045, j.hy + 0.052],
              [j.hx + 0.086 + w, j.hy + 0.036],
            ],
            el: [1, 1],
            far: 0,
          },
          wear: "suit",
          hair: "hat",
          mid: (c) => (
            box(c, grad(c, 0, j.hy, 0, j.hy + 0.05, CHROME), j.hx + 0.04, j.hy + 0.018, 0.075, 0.026, 0.006),
            waves(c, e, j.hx + 0.12, j.hy + 0.03, 0, 0.05)
          ),
        };
      },
    },
    drums: {
      w: 0.96,
      play: (e) => {
        let h1 = Math.max(0, Math.cos(e.ph * TAU * 2)) * 0.1,
          snare = e.n % 2 === 1,
          h2 = snare ? Math.max(0, 1 - e.ph * 5) : 0,
          up = snare ? (e.ph > 0.6 ? (e.ph - 0.6) * 2 : 0) : 0.4 + 0.6 * Math.min(1, e.ph * 2),
          tilt = (k) => Math.sin(e.t * 13 + k) * 0.09 * e.b;
        return {
          under: (c) => {
            for (let [x, y, k] of [
              [-0.31, -0.74, 0],
              [0.32, -0.78, 1],
            ]) {
              line(c, "#6a7280", 0.01, [
                [x, y],
                [x * 1.05, 0],
              ]);
              c.save();
              c.translate(x, y);
              c.rotate((x < 0 ? 0.18 : -0.18) + tilt(k * 2));
              dot(c, grad(c, -0.13, 0, 0.13, 0, GOLD), 0, 0, 0.135, 0.02);
              dot(c, "#8a5c10", 0, -0.004, 0.02, 0.008);
              c.restore();
            }
          },
          pose: {
            hip: [0, -0.4 + 0.012 * e.b],
            lean: sway(e, 0.05),
            tilt: sway(e, 0.16),
            feet: [
              [-0.13, 0],
              [0.13, 0],
            ],
            hands: [
              [-0.2 + h2 * 0.03, -0.62 - up * 0.12],
              [0.2, -0.67 - h1],
            ],
            el: [-1, 1], // (elbows hang down, the hands go up to the cymbals)
          },
          wear: "tee",
          over: (c, j) => {
            // hi-hat and floor tom
            line(c, "#6a7280", 0.01, [
              [0.36, -0.5],
              [0.37, 0],
            ]);
            dot(c, grad(c, 0.26, 0, 0.46, 0, GOLD), 0.36, -0.5 - 0.012 * (1 - e.b), 0.1, 0.014, 0.04 + tilt(1) * 0.4);
            dot(c, "#a87a1e", 0.36, -0.488, 0.1, 0.012);
            let drum = (x, y, w, h, f, lit) => (
              box(c, grad(c, x - w, 0, x + w, 0, ["#12060f", f, "#fff", f, "#12060f"]), x - w, y, 2 * w, h, 0.012),
              dot(c, lit ? "#fff" : "#e9e4da", x, y, w, w * 0.24),
              box(c, "#c9ced8", x - w - 0.004, y + 0.008, 2 * w + 0.008, 0.01, 0.003)
            );
            drum(-0.13, -0.56, 0.085, 0.13, e.c, e.lv > 0.7 && e.n % 8 === 7);
            drum(0.1, -0.56, 0.085, 0.13, e.c, 0);
            drum(-0.31, -0.42, 0.1, 0.09, "#c9ced8", h2 > 0.4);
            // kick
            let k = 1 + (snare ? 0 : e.b * 0.05);
            c.save();
            c.translate(0, -0.21);
            c.scale(k, k);
            dot(c, e.a, 0, 0, 0.215);
            dot(c, "#0f0a14", 0, 0, 0.19);
            c.globalAlpha = 0.25 + (snare ? 0 : e.b * 0.6);
            dot(c, e.a, 0, 0, 0.17);
            c.globalAlpha = 1;
            dot(c, "#0f0a14", 0, 0, 0.12);
            c.restore();
            line(c, "#e9d3a4", 0.01, [j.hands[0], [-0.3 + h2 * 0.02, -0.5 - up * 0.22]]);
            line(c, "#e9d3a4", 0.01, [j.hands[1], [0.33, -0.55 - h1 * 1.5]]);
          },
        };
      },
    },
    percussion: {
      w: 0.66,
      play: (e) => {
        let h = (k) => Math.max(0, Math.cos((e.ph * 2 + k) * TAU)) * 0.09;
        return {
          pose: {
            hip: hipOf(e),
            lean: 0.03 + sway(e, 0.06),
            tilt: sway(e, 0.16),
            feet: stand(e, 1.2),
            hands: [
              [-0.13, -0.55 - h(0)],
              [0.13, -0.55 - h(0.5)],
            ],
            el: [1, -1],
          },
          wear: "tee",
          over: (c) => {
            for (let [x, w, f] of [
              [-0.15, 0.088, e.a],
              [0.13, 0.098, e.c],
            ]) {
              c.fillStyle = grad(c, x - w, 0, x + w, 0, ["#12060f", f, "#ffffffaa", f, "#12060f"]);
              c.beginPath();
              c.moveTo(x - w, -0.52);
              c.bezierCurveTo(x - w * 1.35, -0.34, x - w * 0.8, -0.16, x - w * 0.66, -0.08);
              c.lineTo(x + w * 0.66, -0.08);
              c.bezierCurveTo(x + w * 0.8, -0.16, x + w * 1.35, -0.34, x + w, -0.52);
              c.fill();
              dot(c, "#efe6d2", x, -0.52, w, w * 0.25);
              box(c, "#c9ced8", x - w * 1.05, -0.5, w * 2.1, 0.012, 0.004);
              line(c, "#6a7280", 0.012, [
                [x - w * 0.5, -0.08],
                [x - w * 0.9, 0],
              ]);
              line(c, "#6a7280", 0.012, [
                [x + w * 0.5, -0.08],
                [x + w * 0.9, 0],
              ]);
            }
          },
        };
      },
    },
    choir: {
      w: 0.8,
      n: 3,
      play: (e) => ({
        pose: {
          hip: hipOf(e),
          lean: sway(e, 0.07),
          feet: stand(e, 0.7),
          head: [0, -0.004 * e.lv],
          hands:
            e.lv > 0.7 && e.n % 4 < 2
              ? [
                  [-0.2, -0.95],
                  [0.2, -0.95],
                ]
              : [
                  [-0.05, -0.62],
                  [0.05, -0.62],
                ],
          el: [1, -1],
        },
        wear: "robe",
        mid: (c, j) =>
          e.lv > 0.7 && e.n % 4 < 2
            ? 0
            : (box(c, "#1a0d18", j.sx - 0.075, -0.68, 0.15, 0.09, 0.005),
              box(c, "#fff3e2", j.sx - 0.066, -0.674, 0.062, 0.076, 0.002),
              box(c, "#fff3e2", j.sx + 0.004, -0.674, 0.062, 0.076, 0.002)),
      }),
    },
    decks: {
      w: 0.92,
      play: (e) => {
        let up = e.lv > 0.62 && e.n % 8 > 3;
        return {
          pose: {
            hip: hipOf(e),
            lean: sway(e, 0.05),
            tilt: sway(e, 0.16),
            feet: stand(e),
            hands: [[-0.22 + 0.03 * Math.sin(e.t * 9) * e.lv, -0.555], up ? [0.17, -1.02 - 0.03 * e.b] : [0.1, -0.56]],
            el: [1, up ? 1 : -1],
          },
          wear: "coat",
          hair: "cap",
          mid: (c, j) => (
            line(c, "#111", 0.014, [
              [j.hx - 0.058, j.hy - 0.02],
              [j.hx - 0.05, j.hy - 0.066],
              [j.hx + 0.05, j.hy - 0.066],
              [j.hx + 0.058, j.hy - 0.02],
            ]),
            dot(c, e.a, j.hx - 0.06, j.hy, 0.018, 0.026),
            dot(c, e.a, j.hx + 0.06, j.hy, 0.018, 0.026)
          ),
          over: (c) => {
            box(c, grad(c, 0, -0.52, 0, 0, ["#262633", "#0d0d14"]), -0.44, -0.5, 0.88, 0.5, 0.014);
            for (let i = 0; i < 16; i++) {
              let v = e.sp[i % e.sp.length] || 0,
                h = 0.05 + v * 0.3;
              box(c, i % 2 ? e.a : e.c, -0.4 + i * 0.05, -0.06 - h, 0.036, h, 0.004);
            }
            box(c, "#3a3a4a", -0.46, -0.545, 0.92, 0.05, 0.01);
            for (let x of [-0.27, 0.27]) {
              dot(c, "#0a0a0e", x, -0.545, 0.13, 0.034);
              dot(c, e.a, x, -0.546, 0.045, 0.012);
              let a = e.t * 4 * (x < 0 ? 1 : 1.2);
              line(c, "rgba(255,255,255,.8)", 0.004, [
                [x + Math.cos(a) * 0.05, -0.546 + Math.sin(a) * 0.013],
                [x + Math.cos(a) * 0.12, -0.546 + Math.sin(a) * 0.031],
              ]);
            }
            for (let i = 0; i < 4; i++)
              for (let q = 0; q < 2; q++)
                box(c, (i * 3 + q * 5 + e.n) % 4 === 0 ? e.c : "#6a6a7c", -0.052 + i * 0.028, -0.565 + q * 0.018, 0.02, 0.012, 0.003);
          },
        };
      },
    },
  };
  // a cello, or a double bass when it is bigger: body, neck, strings and, if there is one, the bow
  function bigFiddle(c, e, x, y, s, q) {
    c.save();
    c.translate(x, y);
    c.rotate(-0.09);
    c.scale(s, s);
    line(c, "#c9ced8", 0.007, [
      [0, 0],
      [0, 0.045 / s + 0.0],
    ]);
    c.fillStyle = grad(c, -0.12, 0, 0.12, 0, WOOD);
    c.beginPath();
    c.moveTo(0, -0.005);
    c.bezierCurveTo(-0.16, 0, -0.15, -0.15, -0.075, -0.175);
    c.bezierCurveTo(-0.06, -0.19, -0.06, -0.21, -0.075, -0.225);
    c.bezierCurveTo(-0.125, -0.27, -0.1, -0.36, 0, -0.36);
    c.bezierCurveTo(0.1, -0.36, 0.125, -0.27, 0.075, -0.225);
    c.bezierCurveTo(0.06, -0.21, 0.06, -0.19, 0.075, -0.175);
    c.bezierCurveTo(0.15, -0.15, 0.16, 0, 0, -0.005);
    c.fill();
    c.strokeStyle = "#2a1006";
    c.lineWidth = 0.005;
    c.stroke();
    c.lineCap = "round";
    line(c, "#1a0a04", 0.006, [
      [-0.045, -0.165],
      [-0.036, -0.225],
    ]);
    line(c, "#1a0a04", 0.006, [
      [0.045, -0.165],
      [0.036, -0.225],
    ]);
    box(c, "#160b06", -0.014, -0.66, 0.028, 0.44, 0.004);
    box(c, "#e0b070", -0.032, -0.185, 0.064, 0.009, 0.002);
    dot(c, "#3d1a08", 0, -0.69, 0.022, 0.034);
    for (let i = 0; i < 4; i++) {
      let sx = -0.009 + i * 0.006,
        v = e.lite ? 0 : Math.sin(e.t * (30 + i * 8)) * 0.006 * Math.min(1, e.lv * 1.3) * (i === e.n % 4 ? 1 : 0.25);
      c.strokeStyle = "rgba(255,248,230,.85)";
      c.lineWidth = 0.0024;
      c.beginPath();
      c.moveTo(sx, -0.655);
      c.quadraticCurveTo(sx + v, -0.4, sx * 2.2, -0.075);
      c.stroke();
    }
    c.restore();
    if (q != null) {
      c.save();
      c.translate(0.2 + q, -0.27);
      c.rotate(-0.13);
      line(c, "#5a2c12", 0.009, [
        [0.03, -0.012],
        [-0.4, -0.006],
      ]);
      line(c, "#f3ecd6", 0.005, [
        [0.02, 0.004],
        [-0.4, 0.002],
      ]);
      c.restore();
    }
  }
})();
