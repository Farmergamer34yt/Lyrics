// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Metal and neon colors for things that are drawn
// --- scenes that belong to a kind of music, and to the words that go with it ---
var steel = (g, x0, x1) => gradient(g, x0, 0, x1, 0, "#6b7280", "#f3f5f9", "#a9b0bd", "#ffffff", "#737b88");
var gold = (g, x0, x1) => gradient(g, x0, 0, x1, 0, "#a8740a", "#ffe9a8", "#f2b72f", "#fff2c0", "#9a6806");
// the same drawing left and right of the words
var pairOf = (g, t, e, d, y, s, fn, o = {}) =>
  [-1, 1].forEach((m, i) =>
    prop(
      g,
      t - i * (o.gap || 0.12),
      d,
      e.W * (0.5 + m * (o.x || 0.38)),
      e.H * y,
      [(o.flip ? -m : m) * e.u * s, e.u * s],
      (q) => fn(q, i, m),
      Object.assign({ rock: 0.04 }, o),
    ),
  );
// blip() may be scaled in two directions
prop = (g, t, d, x, y, s, fn, o = {}) => {
  let k = blip(t, d);
  k > 0 &&
    at(
      g,
      x,
      y,
      (o.lean || 0) + Math.sin(t * (o.sp || 2.2)) * (o.rock == null ? 0.05 : o.rock),
      Array.isArray(s) ? [s[0] * k, s[1] * k] : s * k,
      () => fn(t),
    );
};
