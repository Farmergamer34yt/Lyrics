// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Where a ride goes and where its words sit
var RideOrder = ["stairs", "car", "plane", "train", "balloons", "comet", "sleigh", "witch", "coaster", "surf"];
var AIR_RIDES = { plane: 1, sleigh: 1, witch: 1 };
var planRide = (e, t, n) => {
  let r = window.innerWidth,
    o = window.innerHeight * 0.82,
    i = [],
    l = [],
    s = Math.max(28, Math.min(92, o * 0.099)) * n,
    c = (v) => Math.max(s * 1.6, v.length * s * 0.62 + s * 0.8);
  if (e === "stairs") {
    let v = o * 0.13;
    return (
      t.forEach((p, b) => {
        i.push(l.length);
        let d = Math.max(1, p.words.length),
          f = Math.min((r * 0.84) / d, r * 0.26),
          h = (r - f * d) / 2;
        for (let S = 0; S < d; S++) l.push({ x: h + (b % 2 ? d - 1 - S : S) * f, y: l.length * v, w: f, h: v });
      }),
      { kind: e, CW: r, CH: o, cum: i, steps: l, unit: v, fpx: s, hop: !0, axis: "y", cw: v * 0.9, ch: v * 0.9 }
    );
  }
  if (e === "balloons") {
    let v = o * 0.75,
      p = 0;
    return (
      t.forEach((b) => {
        (i.push(l.length),
          (b.words.length ? b.words : [{ s: "..." }]).forEach((d) => {
            let f = Math.max(s * 2.3, Math.min(s * 4.6, c(d.s) * 0.95));
            (l.push({ x: r * 0.5 + Math.sin(p * 1.3) * r * 0.3 - f / 2, y: v - f, w: f, h: f }), (v -= f * 0.72), p++);
          }));
      }),
      { kind: e, CW: r, CH: o, cum: i, steps: l, unit: s * 1.4, fpx: s, hop: !0, axis: "y", cw: s * 1.5, ch: s * 1.25 }
    );
  }
  let RD = Rides[e],
    u = RD
      ? RD.y(o)
      : e === "coaster"
        ? coasterY(o)
        : e === "surf"
          ? surfY(o)
          : e === "car"
            ? (v) => o * 0.62 + Math.sin(v / 650) * o * 0.07
            : AIR_RIDES[e]
              ? (v) => o * 0.38 + Math.sin(v / 520) * o * 0.15
              : e === "comet"
                ? (v) => o * 0.5 + Math.sin(v / 900 + 1) * o * 0.22
                : () => o * 0.56,
    boxy = e === "train" || (RD && RD.box),
    m = s * (boxy ? 1.7 : 1.35),
    g = boxy ? s * 0.35 : s * 0.55,
    w = r * 0.35;
  t.forEach((v) => {
    (i.push(l.length),
      (v.words.length ? v.words : [{ s: "..." }]).forEach((p) => {
        let b = boxy ? Math.max(s * 3, c(p.s)) : c(p.s);
        (l.push({ x: w, y: u(w + b / 2) - m / 2, w: b, h: m }), (w += b + g));
      }),
      (w += s * (boxy ? 0.35 : 1.4)));
  });
  let k =
    {
      car: [3, 0.6, 5, 1.72],
      coaster: [2.6, 0.76, 4, 1.9],
      surf: [2.2, 0.8, 3.1, 2.86],
      train: [2.9, 0.92, 4.8, 2.76],
      plane: [1.8, 0.3, 3.2, 1.6],
      sleigh: [2.2, 0.35, 5.2, 1.8],
      witch: [1.9, 0.35, 3.4, 2],
      comet: [0.9, 0.4, 4.2, 1.1],
    }[e] || RD.k;
  return {
    kind: e,
    CW: r,
    CH: o,
    cum: i,
    steps: l,
    fpx: s,
    hop: !1,
    axis: "x",
    yFn: u,
    lead: s * k[0],
    dy: m * k[1],
    cw: s * k[2],
    ch: s * k[3],
  };
};
var RidePath = ({ P: e, from: t, to: n }) => {
  let r = e.steps[t],
    o = e.steps[Math.min(e.steps.length - 1, n)];
  if (!r || !o || AIR_RIDES[e.kind] || (Rides[e.kind] && !Rides[e.kind].deco)) return null;
  let i = Math.round(r.x - e.CW),
    l = Math.round(o.x + o.w + e.CW * 1.5),
    s = [];
  for (let w = i; w <= l; w += 30) s.push([w, e.yFn(w)]);
  let c = r.h,
    u = Math.round(Math.min(...s.map((w) => w[1])) - c * 2),
    m = Math.round(Math.max(...s.map((w) => w[1])) + c * 2),
    g = (w) => s.map(([k, v], p) => `${p ? "L" : "M"}${k - i} ${(v - u + w).toFixed(1)}`).join(" ");
  return React.createElement(
    "svg",
    { className: "deco", style: { left: i, top: u, width: l - i, height: m - u }, viewBox: `0 0 ${l - i} ${m - u}` },
    (e.kind === "surf" || e.kind === "coaster") && pieceDeco(e.kind, g, c, s, i, u, m - u),
    Rides[e.kind] && React.createElement("g", { dangerouslySetInnerHTML: { __html: Rides[e.kind].deco(g, c, m - u) } }),
    e.kind === "car" &&
      React.createElement(
        React.Fragment,
        null,
        React.createElement("path", {
          d: g(0),
          fill: "none",
          stroke: "rgba(255,255,255,.18)",
          strokeWidth: c * 1.75 + 8,
          strokeLinejoin: "round",
        }),
        React.createElement("path", { d: g(0), fill: "none", stroke: "#141724", strokeWidth: c * 1.75, strokeLinejoin: "round" }),
        React.createElement("path", {
          d: g(c * 0.62),
          fill: "none",
          stroke: "#ffd54a",
          strokeOpacity: ".55",
          strokeWidth: "4",
          strokeDasharray: "34 26",
        }),
      ),
    e.kind === "train" &&
      React.createElement(
        React.Fragment,
        null,
        React.createElement("path", {
          d: g(c * 0.95),
          fill: "none",
          stroke: "#5b4a3a",
          strokeWidth: "12",
          strokeDasharray: "5 16",
        }),
        React.createElement("path", { d: g(c * 0.88), fill: "none", stroke: "#b9c2d0", strokeWidth: "3" }),
        React.createElement("path", { d: g(c * 1.02), fill: "none", stroke: "#8f98a8", strokeWidth: "3" }),
      ),
    e.kind === "comet" &&
      React.createElement("path", {
        d: g(0),
        fill: "none",
        stroke: "rgba(255,255,255,.2)",
        strokeWidth: "2",
        strokeDasharray: "2 14",
      }),
  );
};
var buddyOf = (html) => React.createElement("div", { className: "bd", dangerouslySetInnerHTML: { __html: html } });
var RideBuddies = {
  stairs: RunnerBuddy,
  balloons: React.createElement(
    "svg",
    { viewBox: "0 0 60 50", width: "100%", height: "100%" },
    React.createElement("path", { className: "wing", d: "M22 24 Q30 2 44 14 Q34 18 30 26 Z", fill: "#dfe6ff" }),
    React.createElement("ellipse", { cx: "30", cy: "30", rx: "16", ry: "11", style: { fill: "var(--a)" } }),
    React.createElement("circle", { cx: "42", cy: "24", r: "8", style: { fill: "var(--a)" } }),
    React.createElement("circle", { cx: "44", cy: "22", r: "2", fill: "#111" }),
    React.createElement("path", { d: "M49 24 L57 26 L49 28 Z", fill: "#ffb347" }),
    React.createElement("path", { d: "M14 30 L4 26 L6 34 Z", style: { fill: "var(--b)" } }),
    React.createElement("path", { d: "M26 41 L24 49 M34 41 L36 49", stroke: "#ffb347", strokeWidth: "2" }),
  ),
  car: buddyOf(Art.carR()),
  coaster: buddyOf(coasterBuddy),
  surf: buddyOf(surfBuddy),
  plane: React.createElement(
    "svg",
    { viewBox: "0 0 120 60", width: "100%", height: "100%" },
    [0, 1, 2].map((e) =>
      React.createElement("circle", {
        key: e,
        className: "smoke",
        cx: "10",
        cy: "32",
        r: "7",
        fill: "#fff",
        style: { animationDelay: `${e * 0.33}s` },
      }),
    ),
    React.createElement("path", { d: "M14 30 L22 16 L30 16 L28 30 Z", style: { fill: "var(--b)" } }),
    React.createElement("path", {
      d: "M18 28 Q60 22 100 26 Q112 28 112 32 Q112 36 100 37 Q60 40 18 34 Z",
      style: { fill: "var(--a)" },
    }),
    React.createElement("path", { d: "M50 30 L72 30 L64 52 L56 52 Z", style: { fill: "var(--b)" } }),
    React.createElement("path", { d: "M52 30 L70 30 L64 12 L58 12 Z", style: { fill: "var(--b)" }, opacity: ".8" }),
    React.createElement("circle", { cx: "92", cy: "28", r: "4", fill: "rgba(210,235,255,.9)" }),
    React.createElement("rect", { className: "prop", x: "112", y: "18", width: "3", height: "28", rx: "1.5", fill: "#ddd" }),
  ),
  train: buddyOf(Art.loco()),
  sleigh: React.createElement(
    "svg",
    { viewBox: "0 0 200 70", width: "100%", height: "100%" },
    [0, 1, 2].map((e) =>
      React.createElement("circle", {
        key: e,
        className: "smoke",
        cx: "8",
        cy: "46",
        r: "5",
        fill: "#ffe9a0",
        style: { animationDelay: `${e * 0.33}s` },
      }),
    ),
    React.createElement("path", {
      d: "M10 52 Q10 64 24 64 L84 64 Q92 64 94 58",
      fill: "none",
      stroke: "#ffd54a",
      strokeWidth: "4",
    }),
    React.createElement("path", { d: "M14 30 L80 30 Q86 30 86 38 L84 56 L20 56 Q12 56 12 46 Z", fill: "#c8202e" }),
    React.createElement("circle", { cx: "46", cy: "18", r: "11", fill: "#c8202e" }),
    React.createElement("circle", { cx: "46", cy: "22", r: "7", fill: "#ffe1c8" }),
    React.createElement("path", { d: "M40 26 Q46 36 52 26 Z", fill: "#fff" }),
    React.createElement("path", { d: "M38 10 Q46 0 56 12 Z", fill: "#c8202e" }),
    React.createElement("circle", { cx: "58", cy: "12", r: "3", fill: "#fff" }),
    React.createElement("path", { d: "M86 40 L120 38 M86 44 L160 38", stroke: "#8a5a2a", strokeWidth: "2" }),
    [118, 158].map((e) =>
      React.createElement(
        "g",
        { key: e },
        React.createElement("ellipse", { cx: e, cy: "40", rx: "16", ry: "7", fill: "#8a5a2a" }),
        React.createElement("circle", { cx: e + 15, cy: "32", r: "6", fill: "#8a5a2a" }),
        React.createElement("path", { d: `M${e + 14} 26 l-4 -10 m4 10 l4 -10`, stroke: "#5a3a1a", strokeWidth: "2" }),
        React.createElement("path", {
          className: "wing",
          d: `M${e - 10} 46 l-4 12 M${e + 8} 46 l4 12`,
          stroke: "#8a5a2a",
          strokeWidth: "3",
        }),
      ),
    ),
    React.createElement("circle", { cx: "179", cy: "32", r: "3", fill: "#ff3b3b" }),
  ),
  witch: React.createElement(
    "svg",
    { viewBox: "0 0 120 80", width: "100%", height: "100%" },
    [0, 1, 2].map((e) =>
      React.createElement("circle", {
        key: e,
        className: "smoke",
        cx: "8",
        cy: "56",
        r: "6",
        fill: "#b48cff",
        style: { animationDelay: `${e * 0.33}s` },
      }),
    ),
    React.createElement("path", { d: "M10 58 L110 50", stroke: "#8a5a2a", strokeWidth: "5", strokeLinecap: "round" }),
    React.createElement("path", { d: "M4 52 L20 54 L18 64 L2 66 Z", fill: "#d9a441" }),
    React.createElement("path", { d: "M46 52 Q50 30 62 26 Q74 30 72 52 Z", fill: "#2a1438" }),
    React.createElement("circle", { cx: "64", cy: "22", r: "8", fill: "#9fe28a" }),
    React.createElement("path", { d: "M52 18 L84 16 L70 12 L74 -14 L60 10 Z", fill: "#2a1438" }),
    React.createElement("path", { d: "M70 34 L88 44", stroke: "#2a1438", strokeWidth: "4", strokeLinecap: "round" }),
    React.createElement("path", { d: "M84 46 q4 -8 8 0 q2 -6 4 0 l0 6 l-12 0 Z", fill: "#111" }),
  ),
  comet: React.createElement(
    "svg",
    { viewBox: "0 0 160 40", width: "100%", height: "100%" },
    React.createElement(
      "defs",
      null,
      React.createElement(
        "linearGradient",
        { id: "hudTail", x1: "0", x2: "1" },
        React.createElement("stop", { offset: "0", stopColor: "#fff", stopOpacity: "0" }),
        React.createElement("stop", { offset: "1", stopColor: "#fff", stopOpacity: ".85" }),
      ),
    ),
    React.createElement("polygon", { points: "0,18 140,8 140,32 0,22", fill: "url(#hudTail)" }),
    React.createElement("circle", { cx: "142", cy: "20", r: "16", style: { fill: "var(--c)" }, opacity: ".35" }),
    React.createElement("circle", { cx: "142", cy: "20", r: "9", fill: "#fff" }),
  ),
};
