// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// The people on stage
// ---------- people on the stage: players and dancers, drawn from a handful of joints ----------
// One unit is the height of a person, 0,0 is the floor between the feet, y goes up as it gets smaller.
var Figures = (() => {
  let P2 = Math.PI / 2,
    TAU = Math.PI * 2,
    // where the elbow or the knee goes when hand and shoulder are known
    ik = (ax, ay, bx, by, l1, l2, bend) => {
      let dx = bx - ax,
        dy = by - ay,
        d = Math.min(l1 + l2 - 1e-4, Math.max(Math.abs(l1 - l2) + 1e-4, Math.hypot(dx, dy) || 1e-4)),
        a = Math.atan2(dy, dx),
        k = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)))) * bend;
      return [ax + Math.cos(a + k) * l1, ay + Math.sin(a + k) * l1, ax + Math.cos(a) * d, ay + Math.sin(a) * d];
    },
    limb = (p, ax, ay, bx, by, ra, rb) => {
      let a = Math.atan2(by - ay, bx - ax);
      p.moveTo(ax + Math.cos(a + P2) * ra, ay + Math.sin(a + P2) * ra);
      p.arc(ax, ay, ra, a + P2, a + 3 * P2);
      p.arc(bx, by, rb, a - P2, a + P2);
      p.closePath();
    },
    poly = (p, l) => {
      l.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y)));
      p.closePath();
    },
    mixc = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k)),
    css = (c, o = 1) => (o === 1 ? `rgb(${c[0]},${c[1]},${c[2]})` : `rgba(${c[0]},${c[1]},${c[2]},${o})`),
    // hair and hats, seen from the front or a little from the side
    HAIR = {
      short: (p, x, y, r) => (
        p.moveTo(x - r * 1.05, y + r * 0.1),
        p.arc(x, y - r * 0.12, r * 1.12, Math.PI * 0.96, Math.PI * 2.04),
        p.lineTo(x + r * 0.7, y - r * 0.35),
        p.lineTo(x - r * 0.6, y - r * 0.5),
        p.closePath()
      ),
      messy: (p, x, y, r) =>
        poly(
          p,
          [
            [-1.1, 0.2],
            [-1.25, -0.5],
            [-0.95, -0.75],
            [-0.8, -1.25],
            [-0.35, -1.05],
            [0.05, -1.42],
            [0.35, -1.08],
            [0.85, -1.2],
            [0.92, -0.72],
            [1.28, -0.4],
            [1.08, 0.2],
            [0.7, -0.45],
            [-0.5, -0.55],
          ].map(([a, b]) => [x + a * r, y + b * r]),
        ),
      bob: (p, x, y, r) => (
        p.moveTo(x - r * 1.1, y + r * 1.15),
        p.bezierCurveTo(x - r * 1.6, y - r * 1.7, x + r * 1.6, y - r * 1.7, x + r * 1.1, y + r * 1.15),
        p.lineTo(x + r * 0.7, y + r * 0.9),
        p.lineTo(x + r * 0.72, y - r * 0.3),
        p.lineTo(x - r * 0.72, y - r * 0.3),
        p.lineTo(x - r * 0.7, y + r * 0.9),
        p.closePath()
      ),
      long: (p, x, y, r, w = 0) => (
        p.moveTo(x - r * 1.05, y),
        p.bezierCurveTo(x - r * 1.5, y - r * 1.75, x + r * 1.5, y - r * 1.75, x + r * 1.05, y),
        p.bezierCurveTo(x + r * 1.5, y + r * 1.6, x + r * (1.1 + w), y + r * 2.6, x + r * (0.9 + w * 1.6), y + r * 3.5),
        p.lineTo(x + r * (0.35 + w * 1.4), y + r * 3),
        p.lineTo(x + r * 0.7, y + r * 0.6),
        p.lineTo(x + r * 0.7, y - r * 0.3),
        p.lineTo(x - r * 0.72, y - r * 0.3),
        p.lineTo(x - r * 0.7, y + r * 0.6),
        p.lineTo(x - r * (0.35 - w * 1.4), y + r * 3),
        p.lineTo(x - r * (0.9 - w * 1.6), y + r * 3.5),
        p.bezierCurveTo(x - r * (1.1 - w), y + r * 2.6, x - r * 1.5, y + r * 1.6, x - r * 1.05, y),
        p.closePath()
      ),
      tail: (p, x, y, r, w = 0) => (
        HAIR.short(p, x, y, r),
        p.moveTo(x - r * 0.35, y - r * 1.05),
        p.bezierCurveTo(x - r * 1.9, y - r * 1.9, x - r * (2.1 - w), y + r * 0.9, x - r * (1.5 - w * 2.6), y + r * 2.9),
        p.bezierCurveTo(x - r * (1.2 - w), y + r * 1.2, x - r * 1.2, y - r * 0.4, x - r * 0.1, y - r * 0.9),
        p.closePath()
      ),
      buns: (p, x, y, r) => (
        HAIR.short(p, x, y, r),
        p.moveTo(x - r * 0.35, y - r * 1.25),
        p.arc(x - r * 0.85, y - r * 1.25, r * 0.5, 0, TAU),
        p.moveTo(x + r * 1.35, y - r * 1.25),
        p.arc(x + r * 0.85, y - r * 1.25, r * 0.5, 0, TAU)
      ),
      bun: (p, x, y, r) => (HAIR.short(p, x, y, r), p.moveTo(x + r * 0.5, y - r * 1.4), p.arc(x, y - r * 1.4, r * 0.5, 0, TAU)),
      hat: (p, x, y, r) => (
        p.moveTo(x - r * 1.75, y - r * 0.42),
        p.quadraticCurveTo(x, y - r * 0.95, x + r * 1.75, y - r * 0.42),
        p.quadraticCurveTo(x, y - r * 0.1, x - r * 1.75, y - r * 0.42),
        p.moveTo(x - r * 0.98, y - r * 0.5),
        p.lineTo(x - r * 0.85, y - r * 1.5),
        p.quadraticCurveTo(x, y - r * 1.25, x + r * 0.85, y - r * 1.5),
        p.lineTo(x + r * 0.98, y - r * 0.5),
        p.closePath()
      ),
      cap: (p, x, y, r) => (
        p.moveTo(x - r * 1.08, y - r * 0.25),
        p.arc(x, y - r * 0.25, r * 1.08, Math.PI, TAU),
        p.lineTo(x + r * 1.9, y - r * 0.12),
        p.lineTo(x + r * 1.05, y + r * 0.02),
        p.closePath()
      ),
      bald: () => {},
    },
    // the figure. o: x,y floor point in pixels, s height in pixels, flip, ink, rim [a,b], hair, wear, lite (one pass only)
    // pose: hip [x,y], lean, head [x,y] (from the neck), hands [[x,y],[x,y]], feet [[x,y],[x,y]], el/kn = which way elbows and knees go
    man = (c, o, pose, mid) => {
      let hip = pose.hip || [0, -0.5],
        lean = pose.lean || 0,
        tw = pose.tw == null ? 1 : pose.tw,
        sx = hip[0] + Math.sin(lean) * 0.31,
        sy = hip[1] - Math.cos(lean) * 0.31,
        hd = pose.head || [0, 0],
        nx = sx + Math.sin(lean) * 0.03,
        ny = sy - 0.03,
        hx = nx + Math.sin(lean) * 0.075 + hd[0],
        hy = ny - 0.082 + hd[1],
        r = o.big || 0.062,
        back = new Path2D(),
        front = new Path2D(),
        hair = new Path2D(),
        top = new Path2D(),
        el = pose.el || [1, -1],
        kn = pose.kn || [1, -1],
        slim = o.slim ? 0.86 : 1,
        shw = 0.083 * tw,
        wear = o.wear || "suit",
        leg = wear === "wide" ? [0.052, 0.045, 0.047] : wear === "short" || wear === "skirt" ? [0.05, 0.034, 0.026] : [0.052, 0.038, 0.032],
        far = pose.far == null ? 0 : pose.far,
        ends = [];
      pose.feet &&
        pose.feet.forEach(([fx, fy], i) => {
          let q = i ? 1 : -1,
            k = ik(hip[0] + q * 0.045 * tw, hip[1] + 0.01, fx, fy - 0.03, 0.241, 0.236, kn[i]);
          limb(back, hip[0] + q * 0.045 * tw, hip[1] + 0.01, k[0], k[1], leg[0], leg[1]);
          limb(back, k[0], k[1], k[2], k[3], leg[1], leg[2]);
          limb(back, k[2], k[3] + 0.008, k[2] + (pose.toe ? pose.toe[i] : q) * 0.045, k[3] + 0.014, 0.024, 0.017);
        });
      // chest and hips
      let nxx = Math.cos(lean),
        nyy = Math.sin(lean),
        hw = wear === "suit" || wear === "wide" ? 0.066 : 0.057;
      poly(top, [
        [sx - nxx * shw, sy - nyy * shw + 0.012],
        [sx - nxx * shw * 0.45, sy - nyy * shw * 0.45 - 0.022],
        [sx + nxx * shw * 0.45, sy + nyy * shw * 0.45 - 0.022],
        [sx + nxx * shw, sy + nyy * shw + 0.012],
        [hip[0] + hw * tw + 0.008, hip[1] + 0.03],
        [hip[0] - hw * tw - 0.008, hip[1] + 0.03],
      ]);
      if (wear === "robe")
        poly(top, [
          [sx - shw * 0.9, sy + 0.02],
          [sx + shw * 0.9, sy + 0.02],
          [hip[0] + 0.15, -0.02],
          [hip[0] - 0.15, -0.02],
        ]);
      if (wear === "skirt")
        poly(top, [
          [hip[0] - 0.066, hip[1] - 0.05],
          [hip[0] + 0.066, hip[1] - 0.05],
          [hip[0] + 0.115 + (pose.sw || 0), hip[1] + 0.105],
          [hip[0] - 0.115 + (pose.sw || 0), hip[1] + 0.105],
        ]);
      if (wear === "coat")
        poly(top, [
          [sx - shw, sy + 0.02],
          [sx + shw, sy + 0.02],
          [hip[0] + 0.105 + (pose.sw || 0), hip[1] + 0.2],
          [hip[0] + 0.02, hip[1] + 0.02],
          [hip[0] - 0.02, hip[1] + 0.02],
          [hip[0] - 0.105 + (pose.sw || 0), hip[1] + 0.2],
        ]);
      limb(back, nx, ny + 0.03, hx, hy + 0.03, 0.025, 0.024);
      back.moveTo(hx + r, hy);
      back.ellipse(hx, hy, r * 0.88, r * 1.06, lean * 0.6 + (pose.tilt || 0), 0, TAU);
      (HAIR[o.hair] || HAIR.short)(hair, hx, hy, r, pose.wind || 0);
      // arms: the far one behind the instrument, the near one in front of it
      (
        pose.hands || [
          [-0.13, -0.5],
          [0.13, -0.5],
        ]
      ).forEach(([x, y], i) => {
        let q = i ? 1 : -1,
          ax = sx + nxx * shw * q * 0.92,
          ay = sy + nyy * shw * q * 0.92 + 0.02,
          k = ik(ax, ay, x, y, 0.158, 0.152, el[i]),
          p = far === i && mid ? back : front;
        limb(p, ax, ay, k[0], k[1], 0.036 * slim, 0.027 * slim);
        limb(p, k[0], k[1], k[2], k[3], 0.027 * slim, 0.02 * slim);
        p.moveTo(k[2] + 0.024 * slim, k[3]);
        p.arc(k[2], k[3], 0.024 * slim, 0, TAU);
        ends[i] = [k[2], k[3]];
      });
      let ink = o.ink || "#120a18",
        rim = o.rim, // (the simple drawing has light from one side only)
        w = Math.max(1.2, o.s * 0.0075) / o.s,
        pass = (p, f, edge) => {
          if (rim && edge) {
            c.save();
            c.fillStyle = o.rim[0];
            c.translate(-w, -w * 0.5);
            c.fill(p);
            if (o.lite) return (c.restore(), (c.fillStyle = f), c.fill(p));
            c.fillStyle = o.rim[1];
            c.translate(2 * w, 0);
            c.fill(p);
            c.restore();
          }
          c.fillStyle = f;
          c.fill(p);
        };
      c.save();
      c.translate(o.x, o.y);
      c.scale(o.s * (o.flip ? -1 : 1), o.s);
      if (rim) {
        // the light from behind goes around everything first, so it never cuts through the body
        for (let q of o.lite ? [0] : [0, 1]) {
          c.save();
          c.translate(q ? w : -w, -w * 0.5);
          c.fillStyle = o.rim[q];
          [back, top, hair].forEach((p) => c.fill(p));
          c.restore();
        }
      }
      pass(back, ink);
      pass(top, o.cloth || ink);
      pass(hair, o.dye || ink);
      mid && mid(c, { hx, hy, sx, sy, hip, r, hands: ends });
      pass(front, o.cloth || ink, 1);
      c.restore();
      return { hx, hy, sx, sy, hands: ends };
    };
  // where shoulders and head end up, for players who hold something to the mouth
  let joints = (hip, lean = 0, hd = [0, 0]) => {
    let sx = hip[0] + Math.sin(lean) * 0.31,
      sy = hip[1] - Math.cos(lean) * 0.31;
    return { sx, sy, hx: sx + Math.sin(lean) * 0.105 + hd[0], hy: sy - 0.112 + hd[1], r: 0.062 };
  };
  return { ik, limb, poly, man, joints, mixc, css, HAIR, TAU };
})();
