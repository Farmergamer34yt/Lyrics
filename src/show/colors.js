// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Colors that fit the cover, the mood and each other
// ---------- colors: the cover, the genre and the mood mixed so that they stay clean ----------
var hexRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
var toLab = (c) => {
  let [r, g, b] = c.map((v) => (v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4))),
    l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b),
    m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b),
    s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
};
var fromLab = (L, A, B) => {
  let l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3,
    m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3,
    s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ].map((v) => clamp01(v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(Math.max(v, 0), 1 / 2.4) - 0.055));
};
// blend two colors along the hue circle; greys take the hue of the other one
var hueMix = (x, y, k) => {
  let a = toLab(x),
    b = toLab(y),
    ca = Math.hypot(a[1], a[2]),
    cb = Math.hypot(b[1], b[2]),
    ha = Math.atan2(a[2], a[1]),
    hb = Math.atan2(b[2], b[1]);
  (ca < 0.03 && (ha = hb), cb < 0.03 && (hb = ha));
  let d = ((hb - ha + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
  return [a[0] + (b[0] - a[0]) * k, ca + (cb - ca) * k, ha + d * k];
};
var Inks = (album, mood, genre, seed) => {
  let mi = MoodInk[mood] || MoodInk[moodFamily(mood)] || MoodInk.chill,
    gi = genre === "kpop" && Kpop.now ? [KpopConcepts[Kpop.now].inks] : Genres[genre] ? Genres[genre].inks : null,
    n = Math.floor(seed),
    m = mi[n % mi.length],
    g = gi ? gi[n % gi.length] : m,
    at = MoodAt[mood] || MoodAt.chill;
  return [0, 1, 2].map((i) => {
    // the mood leads, the genre flavours it, the cover pulls both towards itself
    let ink = hueMix(hexRgb(m[i]), hexRgb(g[i]), gi ? [0.4, 0.45, 0.35][i] : 0),
      back = fromLab(ink[0], Math.cos(ink[2]) * ink[1], Math.sin(ink[2]) * ink[1]),
      c = hueMix(back, album[i], [0.42, 0.3, 0.22][i]),
      L = Math.max(0.6 + at[0] * 0.05, Math.min(i === 2 ? 0.92 : 0.82, c[0])),
      C = i === 2 ? Math.min(c[1], 0.14) : Math.max(0.085 + at[0] * 0.05, Math.min(0.24, c[1]));
    return fromLab(L, Math.cos(c[2]) * C, Math.sin(c[2]) * C);
  });
};
