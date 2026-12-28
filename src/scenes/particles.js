// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Bursts, falling things and small shapes
// ---------- more keyword scenes, all drawn. Same rules as the ones above ----------
var many = (n, fn) => {
  for (let i = 0; i < n; i++) fn(i);
};
var blip = (t, d, a = 0.45, b = 0.45) => Math.max(0, eBack(seg(t, 0, a)) * (1 - eIn(seg(t, d - b, d))));
var glow = (g, fn) => ((g.globalCompositeOperation = "lighter"), fn(), (g.globalCompositeOperation = "source-over"));
var csv = (c) => (c[0] === "#" ? [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)).join(",") : c.replace(/[^\d,]/g, ""));
// things that rain down, rise up or burst out; fn draws one of them around 0,0 at size 10
var downs = (g, t, e, n, fn, o = {}) =>
  many(n, (i) => {
    let { W, H, u, r } = e,
      k = (t - r(i) * (o.spread || 1.5)) * (o.v || 0.5) * (0.75 + r(i + 40) * 0.5),
      s = (o.s || 5) * u * (0.6 + r(i + 160) * 0.8);
    k > 0 &&
      k < 1.1 &&
      at(
        g,
        W * ((i * 0.618034 + r(80)) % 1) + Math.sin(t * 1.4 + i) * u * (o.sway == null ? 4 : o.sway),
        -s + k * (H + s * 2),
        (o.turn == null ? 1 : o.turn) * ((r(i + 120) - 0.5) * 5 * t + r(i) * 6),
        s / 10,
        () => fn(i, k),
      );
  });
var ups = (g, t, e, n, fn, o = {}) =>
  many(n, (i) => {
    let { W, H, u, r } = e,
      k = (t - r(i) * (o.spread || 1.4)) * (o.v || 0.42) * (0.75 + r(i + 40) * 0.5),
      s = (o.s || 5) * u * (0.6 + r(i + 160) * 0.8);
    k > 0 &&
      k < 1.1 &&
      at(
        g,
        W * (o.x0 || 0) + W * (o.wx || 1) * ((i * 0.618034 + r(81)) % 1) + Math.sin(t * 1.7 + i * 2) * u * (o.sway == null ? 4 : o.sway),
        H + s - k * (H + s * 2),
        (o.turn || 0) * Math.sin(t * 2 + i),
        s / 10,
        () => fn(i, k),
      );
  });
var bursts = (g, t, e, n, fn, o = {}) =>
  many(n, (i) => {
    let { u, r } = e,
      q = t - (o.t0 || 0) - r(i + 9) * (o.late || 0);
    if (q < 0) return;
    let a = o.a0 == null ? r(i) * TAU : o.a0 + (r(i) - 0.5) * (o.fan || 1),
      v = u * (o.v || 60) * (0.35 + r(i + 40) * 0.9),
      s = (o.s || 3) * u * (0.6 + r(i + 160) * 0.8),
      k = seg(q, (o.life || 1.8) * 0.55, o.life || 1.8);
    if (k >= 1) return;
    g.globalAlpha = 1 - k;
    at(
      g,
      (o.x == null ? e.x : o.x) + Math.cos(a) * v * eOut(seg(q, 0, 1.6)),
      (o.y == null ? e.y : o.y) + Math.sin(a) * v * eOut(seg(q, 0, 1.6)) + (o.fall == null ? 26 : o.fall) * u * q * q,
      (o.turn == null ? 1 : o.turn) * (r(i + 5) - 0.5) * 9 * q,
      s / 10,
      () => fn(i, q),
    );
    g.globalAlpha = 1;
  });
// a drawing that pops up beside the words and hangs there, moving a little
var prop = (g, t, d, x, y, s, fn, o = {}) =>
  at(g, x, y, (o.lean || 0) + Math.sin(t * (o.sp || 2.2)) * (o.rock == null ? 0.05 : o.rock), blip(t, d) * s, () => fn(t));
var sparkle = (g, x, y, r, col = "#fff") => (
  g.beginPath(),
  many(8, (i) => {
    let a = (i / 8) * TAU,
      q = i % 2 ? r * 0.16 : r;
    i ? g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q) : g.moveTo(x + q, y);
  }),
  g.closePath(),
  (g.fillStyle = col),
  g.fill()
);
var STAR = "M0 -10L2.9 -3.6L9.8 -3L4.6 1.6L6.2 8.4L0 4.8L-6.2 8.4L-4.6 1.6L-9.8 -3L-2.9 -3.6Z";
var NOTE =
  "M-3 6A3.4 2.6 -20 1 1 -4 1.6A4 3 -20 0 1 -1 2.6V-9L7 -11V3.6A3.4 2.6 -20 1 1 6 -.6A4 3 -20 0 1 5 -.4V-6.4L1 -5.4V5.4A3.4 2.6 -20 0 1 -3 6Z";
var gradient = (g, x0, y0, x1, y1, ...st) => {
  let f = g.createLinearGradient(x0, y0, x1, y1);
  st.forEach((c, i) => f.addColorStop(i / (st.length - 1), c));
  return f;
};
