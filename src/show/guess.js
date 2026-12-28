// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Guesses the mood and finds the sections of a song
var SOFT_MOODS = ["melancholy", "dreamy", "chill", "romantic", "nostalgic"];
var seasonMood = (e, t) => (e ? (SOFT_MOODS.includes(moodFamily(t())) ? (e === "christmas" ? "cozyxmas" : "eerie") : e) : t());
var refineMood = (e, t) => {
  let n = null,
    r = 0;
  for (let o in FineMoods) {
    let l =
      (t.filter((s) => FineMoodWords[o].some((c) => s === c || (ASIAN.test(c) && s.startsWith(c)))).length / t.length) *
      100 *
      (FineMoods[o].of === e ? 1.6 : 0.6);
    l > r && ((r = l), (n = o));
  }
  return r >= 1.6 ? n : e;
};
var guessMood = (e, t, n) => {
  let r = [];
  e.forEach((k) => k.words.forEach((v) => r.push(bareWord(v.s))));
  let o = t ? t.lum : 0.45,
    i = t ? t.sat : 0.45,
    l = t ? t.warm : 0;
  if (r.length < 8) return o < 0.3 ? "melancholy" : "chill";
  let s = e.filter((k) => k.words.length),
    c = Math.max(20, s[s.length - 1].t - s[0].t),
    u = r.length / c,
    m = (k) => (r.filter((v) => FeelingWords[k].some((p) => v === p || (ASIAN.test(p) && v.startsWith(p)))).length / r.length) * 100,
    g = n > 124 ? 1 : n < 90 ? -1 : 0,
    w = {
      hyper: (u - 2.3) * 1.6 + m("hype") * 0.5 + (i - 0.45) * 2 + g * 0.4,
      melancholy: (1.9 - u) * 1.4 + m("sad") * 0.7 + (0.4 - o) * 2.5 - i,
      dreamy: (2 - u) * 0.8 + m("dream") * 0.7 + (o - 0.45) * 2 + (0.4 - i) * 1.5,
      romantic: m("love") * 0.55 + l * 2 + (u > 1.4 && u < 2.8 ? 0.4 : 0),
      fierce: m("dark") * 0.9 + (0.3 - o) * 2 + (u - 2) * 0.6 + (i - 0.4),
      chill: 0.55,
      nostalgic: m("nost") * 0.9 + l + (i < 0.35 ? 0.2 : 0),
      uplifting: m("hope") * 0.9 + (o - 0.55) * 2 + (i - 0.5) * 0.6,
    };
  return refineMood(
    Object.keys(w).reduce((k, v) => (w[v] > w[k] ? v : k), "chill"),
    r,
  );
};
var pick = (e, t) => e[((t % e.length) + e.length) % e.length];
var mixRgb = (e, t, n) => e.map((r, o) => r + (t[o] - r) * n);
var tintForBase = (e, t) =>
  t === "melancholy"
    ? e.map((n) => mixRgb(n, [0.45, 0.55, 0.78], 0.4))
    : t === "dreamy"
      ? e.map((n) => mixRgb(n, [1, 1, 1], 0.3))
      : t === "fierce"
        ? e.map((n) => mixRgb(n, [1, 0.12, 0.2], 0.25))
        : t === "nostalgic"
          ? e.map((n) => mixRgb(n, [1, 0.82, 0.6], 0.3))
          : t === "uplifting"
            ? e.map((n) => mixRgb(n, [1, 1, 0.9], 0.12))
            : t === "christmas"
              ? e.map((n, r) =>
                  mixRgb(
                    n,
                    [
                      [0.9, 0.15, 0.2],
                      [0.15, 0.7, 0.35],
                      [1, 0.82, 0.35],
                    ][r],
                    0.6,
                  ),
                )
              : t === "halloween"
                ? e.map((n, r) =>
                    mixRgb(
                      n,
                      [
                        [1, 0.5, 0.05],
                        [0.55, 0.2, 0.85],
                        [0.4, 1, 0.3],
                      ][r],
                      0.6,
                    ),
                  )
                : e;
var tintForMood = (e, t) =>
  FineMoods[t] ? tintForBase(e, FineMoods[t].of).map((n, r) => mixRgb(n, FineMoods[t].tint, r === 1 ? 0.2 : 0.4)) : tintForBase(e, t);
var findSections = (e, t, n) => {
  let r = (v) => v.words.map((p) => bareWord(p.s)).join(""),
    o = {};
  e.forEach((v) => {
    let p = r(v);
    p.length > 7 && (o[p] = (o[p] || 0) + 1);
  });
  let i = chorusLines(e, r, o);
  for (let v = 1; v < e.length - 1; v++) !i[v] && i[v - 1] && i[v + 1] && (i[v] = !0);
  let l = [],
    s = [];
  e.forEach((v, p) => {
    let b = l[l.length - 1],
      d = !v.words.length;
    (!b || i[p] !== b.chorus || d !== b.gap || p - b.start >= 12
      ? l.push({ start: p, end: p, chorus: i[p], gap: d, n: l.length })
      : (b.end = p),
      s.push(l.length - 1));
  });
  let c = Moods[t],
    u = l.filter((v) => v.chorus),
    m = u.length ? u[u.length - 1].n : -1,
    g = u.length > 1 ? u[1].n : 1e9,
    w = e.map((v, p) => {
      let b = l[s[p]],
        d = p / Math.max(1, e.length - 1),
        f = l[b.n + 1],
        h = c.base;
      return (
        b.gap && (h -= 0.2),
        b.chorus
          ? (h += 0.35 + (b.n === m ? 0.1 : 0))
          : (f && f.chorus && p > b.end - 3 && (h += 0.1 + 0.06 * (p - (b.end - 3))),
            b.n > g && b.n < m && (h -= 0.15),
            d < 0.12 && (h -= 0.12)),
        d > 0.93 && (h -= 0.2),
        Math.max(0.05, Math.min(1, h))
      );
    }),
    k = l.filter((v) => !v.chorus && !v.gap && v.end - v.start >= 3);
  if (
    (k.forEach((v) => {
      (v.n * 7 + n) % 2 === 1 && !(l[v.n - 1] || {}).piece && (v.piece = pick(MoodRides[t], v.n + n));
    }),
    k.length && !k.some((v) => v.piece))
  ) {
    let v = k[Math.floor(k.length / 2)];
    v.piece = pick(MoodRides[t], v.n + n);
  }
  return { chorus: i, sections: l, section: s, energy: w };
};
var RunnerBuddy = React.createElement(
  "svg",
  { viewBox: "0 0 60 64", width: "100%", height: "100%" },
  React.createElement("rect", { className: "leg", x: "20", y: "48", width: "6", height: "14", rx: "3", fill: "#fff" }),
  React.createElement("rect", { className: "leg", x: "34", y: "48", width: "6", height: "14", rx: "3", fill: "#fff" }),
  React.createElement("ellipse", { cx: "30", cy: "32", rx: "22", ry: "21", style: { fill: "var(--a)" } }),
  React.createElement("ellipse", { cx: "24", cy: "24", rx: "9", ry: "5", fill: "rgba(255,255,255,.35)" }),
  React.createElement("path", { d: "M9 30 A21 21 0 0 1 51 30", fill: "none", strokeWidth: "4", style: { stroke: "var(--b)" } }),
  React.createElement("rect", { x: "4", y: "25", width: "8", height: "14", rx: "4", style: { fill: "var(--b)" } }),
  React.createElement("rect", { x: "48", y: "25", width: "8", height: "14", rx: "4", style: { fill: "var(--b)" } }),
  React.createElement("circle", { cx: "25", cy: "33", r: "5", fill: "#fff" }),
  React.createElement("circle", { cx: "38", cy: "33", r: "5", fill: "#fff" }),
  React.createElement("circle", { cx: "27", cy: "34", r: "2.6", fill: "#111" }),
  React.createElement("circle", { cx: "40", cy: "34", r: "2.6", fill: "#111" }),
  React.createElement("path", {
    d: "M27 42 Q32 46 37 42",
    fill: "none",
    stroke: "#111",
    strokeWidth: "2",
    strokeLinecap: "round",
  }),
);
