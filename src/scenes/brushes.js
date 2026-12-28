// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Brushes: small drawing helpers that every scene uses
// ---------- keyword animations, drawn live on canvas ----------
// Each entry: w = words that trigger it, d = seconds, front = over the lyrics, cls/dur = what the words do,
// draw(g, t, e): t in seconds, e = { W, H, u (1% of height), x, y (the word), c (album colours), r(i) (stable random) }.
var TAU = Math.PI * 2;
var clamp = (v) => Math.max(0, Math.min(1, v));
var seg = (t, s, e) => clamp((t - s) / (e - s));
var eOut = (p) => 1 - Math.pow(1 - p, 3);
var eIn = (p) => p * p * p;
var eBack = (p) => 1 + 2.7 * Math.pow(p - 1, 3) + 1.7 * Math.pow(p - 1, 2);
var softs = {};
var soft = (g, x, y, r, col, al = 1) => {
  if (r <= 0 || al <= 0) return;
  let k = softs[col];
  if (!k) {
    if (Object.keys(softs).length > 80) softs = {};
    k = softs[col] = document.createElement("canvas");
    k.width = k.height = 64;
    let c = k.getContext("2d"),
      f = c.createRadialGradient(32, 32, 0, 32, 32, 32);
    (f.addColorStop(0, `rgba(${col},1)`), f.addColorStop(0.45, `rgba(${col},.55)`), f.addColorStop(1, `rgba(${col},0)`));
    ((c.fillStyle = f), c.fillRect(0, 0, 64, 64));
  }
  ((g.globalAlpha = Math.min(1, al)), g.drawImage(k, x - r, y - r, r * 2, r * 2), (g.globalAlpha = 1));
};
// a round billow of smoke: lit from below by `glow`, fairly crisp edge so clouds read as clouds
var puffs = {};
var puff = (g, x, y, r, body, glow, al = 1) => {
  if (r <= 0 || al <= 0) return;
  let key = body + "|" + glow,
    k = puffs[key];
  if (!k) {
    k = puffs[key] = document.createElement("canvas");
    k.width = k.height = 128;
    let c = k.getContext("2d"),
      f = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    (f.addColorStop(0, `rgba(${body},1)`), f.addColorStop(0.78, `rgba(${body},.95)`), f.addColorStop(1, `rgba(${body},0)`));
    ((c.fillStyle = f), c.fillRect(0, 0, 128, 128), (c.globalCompositeOperation = "source-atop"));
    f = c.createRadialGradient(52, 40, 0, 56, 48, 62);
    (f.addColorStop(0, `rgba(${glow},.95)`), f.addColorStop(0.55, `rgba(${glow},.4)`), f.addColorStop(1, `rgba(${glow},0)`));
    ((c.fillStyle = f), c.fillRect(0, 0, 128, 128));
  }
  ((g.globalAlpha = Math.min(1, al)), g.drawImage(k, x - r, y - r, r * 2, r * 2), (g.globalAlpha = 1));
};
var dot = (g, x, y, r, fill) => (g.beginPath(), g.arc(x, y, Math.max(0, r), 0, TAU), (g.fillStyle = fill), g.fill());
var hoop = (g, x, y, r, col, w) => (
  g.beginPath(),
  g.arc(x, y, Math.max(0, r), 0, TAU),
  (g.strokeStyle = col),
  (g.lineWidth = w),
  g.stroke()
);
var trace = (g, pts, col, w) => {
  g.beginPath();
  pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])));
  ((g.strokeStyle = col), (g.lineWidth = w), (g.lineCap = g.lineJoin = "round"), g.stroke());
};
var at = (g, x, y, rot, sc, fn) => {
  (g.save(), g.translate(x, y), g.rotate(rot), Array.isArray(sc) ? g.scale(sc[0], sc[1]) : g.scale(sc, sc), fn(), g.restore());
};
var paths = {};
var shape = (g, d, fill, line, w) => {
  let p = paths[d] || (paths[d] = new Path2D(d));
  fill && ((g.fillStyle = fill), g.fill(p));
  line && ((g.strokeStyle = line), (g.lineWidth = w), (g.lineJoin = g.lineCap = "round"), g.stroke(p));
};
var box = (g, x, y, w, h, r, fill) => (g.beginPath(), g.roundRect(x, y, w, h, r), (g.fillStyle = fill), g.fill());
// jagged lightning between two points, re-rolled a few times a second
var zapLine = (x0, y0, x1, y1, amp, r, seed, n = 14) =>
  Array.from({ length: n + 1 }, (_, i) => {
    let k = i / n,
      a = i && i < n ? (r(seed + i * 7) - 0.5) * amp : 0,
      b = i && i < n ? (r(seed + i * 13 + 3) - 0.5) * amp : 0;
    return [x0 + (x1 - x0) * k + a, y0 + (y1 - y0) * k + b];
  });
var bolt = (g, pts, col, w) => {
  ((g.globalCompositeOperation = "lighter"), (g.globalAlpha = 0.35));
  trace(g, pts, col, w * 5);
  g.globalAlpha = 1;
  (trace(g, pts, col, w * 1.8), trace(g, pts, "#fff", w), (g.globalCompositeOperation = "source-over"));
};
// fireball, sparks, smoke and a shock ring: shared by everything that blows up
var blast = (g, t, x, y, R, e, n = 34, seed = 0) => {
  if (t < 0) return;
  let { r } = e;
  for (let i = 0; i < n; i++) {
    let a = r(seed + i) * TAU,
      d = R * (0.25 + r(seed + i + 50) * 0.9) * eOut(seg(t, 0, 0.9)),
      k = seg(t, 0.25 + r(seed + i + 90) * 0.4, 1.9);
    soft(
      g,
      x + Math.cos(a) * d,
      y + Math.sin(a) * d * 0.85 - k * R * 0.7,
      R * (0.35 + k * 0.45),
      "70,62,66",
      0.55 * (1 - k) * seg(t, 0.1, 0.4),
    );
  }
  g.globalCompositeOperation = "lighter";
  for (let i = 0; i < n; i++) {
    let a = r(seed + i + 200) * TAU,
      d = R * r(seed + i + 250) * eOut(seg(t, 0, 0.5)),
      k = seg(t, 0, 0.55 + r(seed + i + 300) * 0.5);
    soft(
      g,
      x + Math.cos(a) * d,
      y + Math.sin(a) * d - k * R * 0.2,
      R * 0.55 * (1 - k * 0.6),
      k < 0.25 ? "255,236,170" : k < 0.6 ? "255,140,40" : "210,50,20",
      (1 - k) * 0.75,
    );
  }
  for (let i = 0; i < n * 1.5; i++) {
    let a = r(seed + i + 400) * TAU,
      v = R * (1.4 + r(seed + i + 460) * 2.8),
      f = eOut(seg(t, 0, 1.3)),
      k = seg(t, 0.2, 1.3),
      px = x + Math.cos(a) * v * f,
      py = y + Math.sin(a) * v * f + k * k * R * 1.4;
    k < 1 &&
      ((g.globalAlpha = 1 - k),
      trace(
        g,
        [
          [px, py],
          [px - Math.cos(a) * R * 0.22 * (1 - f), py - Math.sin(a) * R * 0.22 * (1 - f)],
        ],
        "#ffc46b",
        R * 0.035,
      ),
      (g.globalAlpha = 1));
  }
  let k = seg(t, 0, 0.7);
  k < 1 && ((g.globalAlpha = (1 - k) * 0.8), hoop(g, x, y, R * 3.2 * eOut(k), "#ffe9c4", R * 0.12 * (1 - k) + 1), (g.globalAlpha = 1));
  g.globalCompositeOperation = "source-over";
};
var cracks = (g, p, x, y, R, e, seed, n = 11) => {
  for (let i = 0; i < n; i++) {
    let a = (i / n) * TAU + e.r(seed + i) * 0.4,
      pts = [[x, y]],
      L = R * (0.6 + e.r(seed + i + 20) * 0.6) * p;
    for (let k = 1; k < 6; k++) {
      let b = a + (e.r(seed + i * 9 + k) - 0.5) * 0.35;
      pts.push([x + (Math.cos(b) * L * k) / 5, y + (Math.sin(b) * L * k) / 5]);
    }
    (trace(g, pts, "rgba(0,0,0,.45)", e.u * 0.5), trace(g, pts, "rgba(255,255,255,.85)", e.u * 0.2));
  }
  for (let q = 1; q < 3; q++) {
    let pts = [];
    for (let i = 0; i <= n; i++) {
      let a = ((i % n) / n) * TAU + e.r(seed + (i % n)) * 0.4,
        L = R * 0.27 * q * p * (0.85 + e.r(seed + (i % n) + q * 40) * 0.3);
      pts.push([x + Math.cos(a) * L, y + Math.sin(a) * L]);
    }
    trace(g, pts, "rgba(255,255,255,.55)", e.u * 0.14);
  }
};
var HEART = "M0 30C-42 2 -36 -30 -14 -30C-5 -30 0 -22 0 -17C0 -22 5 -30 14 -30C36 -30 42 2 0 30Z";
