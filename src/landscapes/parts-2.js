// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// More parts for landscapes
var flowerRow = (e, t, n, r, o, i, l) => {
  let s = seeded(o);
  return React.createElement(
    "g",
    { fill: i, opacity: l },
    Array.from({ length: r }, (c, u) => {
      let m = t + s() * (n - t);
      return React.createElement("circle", {
        key: u,
        cx: ((u / r) * 1600 + s() * 60).toFixed(0),
        cy: (e - s() * m * 0.4).toFixed(0),
        r: m.toFixed(0),
      });
    }),
    React.createElement("rect", { x: "0", y: e, width: "1600", height: "900" }),
  );
};
var smallBoat = (e, t, n, r) =>
  React.createElement(
    "g",
    { fill: r, transform: `translate(${e} ${t}) scale(${n})` },
    React.createElement("path", { d: "M-6 0 C-2 -60 10 -120 26 -180 L34 -178 C20 -120 8 -60 6 0 Z" }),
    React.createElement(
      "g",
      { transform: "translate(30 -180)" },
      [-165, -130, -95, -60, -25, 10].map((o) =>
        React.createElement("path", { key: o, transform: `rotate(${o})`, d: "M0 0 C30 -14 70 -10 100 12 C70 0 34 -2 0 6 Z" }),
      ),
    ),
  );
var lampRow = (e, t, n) =>
  React.createElement(
    "g",
    null,
    e.map((r) =>
      React.createElement(
        "g",
        { key: r },
        React.createElement("polygon", {
          points: `${r - 8},${t - 300} ${r + 8},${t - 300} ${r + 150},${t} ${r - 150},${t}`,
          fill: "#ffd38a",
          opacity: ".07",
        }),
        React.createElement("rect", { x: r - 4, y: t - 300, width: "8", height: "300", fill: n }),
        React.createElement("rect", { x: r - 22, y: t - 312, width: "44", height: "12", rx: "4", fill: n }),
        React.createElement("circle", { cx: r, cy: t - 296, r: "9", fill: "#ffe3a8" }),
        React.createElement("circle", { cx: r, cy: t - 296, r: "42", fill: "#ffd38a", opacity: ".18" }),
      ),
    ),
  );
var cityBlock = (e, t, n, r) => {
  let o = seeded(t),
    i = [],
    l = 0;
  for (; l < 1600;) {
    let s = 90 + o() * 80,
      c = 60 + o() * 50,
      u = o() < 0.7;
    (i.push(
      React.createElement(
        "g",
        { key: l },
        React.createElement("rect", { x: l, y: e - c, width: s, height: c + 200, fill: n }),
        React.createElement("polygon", { points: `${l - 8},${e - c} ${l + s / 2},${e - c - 46} ${l + s + 8},${e - c}`, fill: n }),
        u && React.createElement("rect", { x: l + s * 0.3, y: e - c + 18, width: "16", height: "14", fill: r, className: "wins" }),
      ),
    ),
      (l += s + 30 + o() * 60));
  }
  return React.createElement("g", null, i);
};
var bridge = (e, t) => {
  let n = e - 360;
  return React.createElement(
    "g",
    { stroke: t, fill: "none" },
    [200, 800, 1400].map((r) =>
      React.createElement(
        "g",
        { key: r },
        React.createElement("line", { x1: r, y1: e, x2: r, y2: n, strokeWidth: "10" }),
        React.createElement("line", { x1: r - 60, y1: n + 30, x2: r + 60, y2: n + 30, strokeWidth: "6" }),
        React.createElement("line", { x1: r - 40, y1: n + 60, x2: r + 40, y2: n + 60, strokeWidth: "5" }),
        [
          [-50, 30],
          [50, 30],
          [-30, 60],
          [30, 60],
        ].map(([o, i]) =>
          React.createElement("path", {
            key: o + "" + i,
            d: `M${r + o} ${n + i} Q${r + 300 + o} ${n + i + 64} ${r + 600 + o} ${n + i}`,
            strokeWidth: "2",
          }),
        ),
      ),
    ),
  );
};
var peak = (e, t, n) =>
  React.createElement(
    "g",
    null,
    React.createElement("path", {
      d: `M${e - n * 0.55} 900 L${e} ${t} L${e + n * 0.55} 900`,
      stroke: "#2a1830",
      strokeWidth: "14",
      fill: "none",
    }),
    React.createElement(
      "g",
      { className: "spin", style: { transformOrigin: `${e}px ${t}px`, transformBox: "view-box" } },
      React.createElement("circle", { cx: e, cy: t, r: n, fill: "none", stroke: "#3a2040", strokeWidth: "8" }),
      Array.from({ length: 12 }, (r, o) => {
        let i = (o / 12) * Math.PI * 2,
          l = e + Math.cos(i) * n,
          s = t + Math.sin(i) * n;
        return React.createElement(
          "g",
          { key: o },
          React.createElement("line", { x1: e, y1: t, x2: l, y2: s, stroke: "#3a2040", strokeWidth: "3" }),
          React.createElement("rect", { x: l - 9, y: s - 7, width: "18", height: "14", rx: "3", fill: "#3a2040" }),
          React.createElement("circle", { cx: l, cy: s, r: "4", fill: "#ffe08a", className: o % 2 ? "tw" : "" }),
        );
      }),
    ),
  );
var sunRays = (e, t, n, r, o, i) =>
  React.createElement(
    "g",
    { className: "rays", style: { transformOrigin: `${e}px ${t}px`, transformBox: "view-box" }, fill: o, opacity: i },
    Array.from({ length: n }, (l, s) => {
      let c = (s / n) * Math.PI * 2,
        u = c + 0.07;
      return React.createElement("polygon", {
        key: s,
        points: `${e},${t} ${(e + Math.cos(c) * r).toFixed(0)},${(t + Math.sin(c) * r).toFixed(0)} ${(e + Math.cos(u) * r).toFixed(0)},${(t + Math.sin(u) * r).toFixed(0)}`,
      });
    }),
  );
var forestLine = (e, t, n, r, o) => {
  let i = seeded(t),
    l = `M0 900 L0 ${e}`,
    s = 0;
  for (; s < 1600;) {
    let c = 120 + i() * 220,
      u = r + i() * (o - r);
    ((l += ` L${s.toFixed(0)} ${e} L${(s + 30).toFixed(0)} ${(e - u).toFixed(0)} L${(s + c - 30).toFixed(0)} ${(e - u).toFixed(0)} L${(s + c).toFixed(0)} ${e}`),
      (s += c + 60 + i() * 160));
  }
  return React.createElement("path", { d: l + ` L1600 ${e} L1600 900 Z`, fill: n });
};
var bareBranch = (e, t, n) =>
  React.createElement(
    "g",
    { transform: `translate(${e} ${t}) scale(${n})` },
    React.createElement("path", {
      d: "M-8 0 C-4 -50 -14 -90 -2 -130 L8 -130 C14 -90 6 -50 10 0 Z M0 -100 L-50 -150 L-46 -154 L4 -108 Z M2 -110 L60 -160 L64 -155 L8 -102 Z",
      fill: "#2a1424",
    }),
    [
      [-50, -165, 40, "#ff9ec7"],
      [10, -195, 52, "#ffc2dc"],
      [60, -168, 42, "#ff9ec7"],
      [-20, -140, 34, "#ffb3d4"],
      [35, -138, 36, "#ffc2dc"],
      [-80, -140, 26, "#ffb3d4"],
      [88, -142, 28, "#ff9ec7"],
    ].map(([r, o, i, l], s) => React.createElement("circle", { key: s, cx: r, cy: o, r: i, fill: l, opacity: ".92" })),
  );
var hotBalloon = (e, t, n, r) =>
  React.createElement(
    "g",
    { className: "floaty", style: { animationDelay: `${r * -1.7}s` } },
    React.createElement(
      "g",
      { transform: `translate(${e} ${t}) scale(${n})` },
      React.createElement("path", { d: "M-90 0 Q-60 70 -10 120 Q0 135 10 120 Q60 70 90 0 Z", fill: "#8a7fb8" }),
      React.createElement("path", { d: "M-96 2 Q0 -16 96 2 L90 10 Q0 -6 -90 10 Z", fill: "#a8e6c0" }),
      React.createElement("rect", { x: "-10", y: "-16", width: "6", height: "18", fill: "#6b5a8a" }),
      React.createElement("circle", { cx: "-30", cy: "-26", r: "24", fill: "#7fcf9f" }),
      React.createElement("circle", { cx: "-6", cy: "-40", r: "30", fill: "#93dcb0" }),
    ),
  );
var waterGlints = (e, t, n, r, o, i) =>
  Array.from({ length: n }, (l, s) =>
    React.createElement("rect", {
      key: s,
      className: "shimmer",
      x: e - s * 6,
      y: t + s * o,
      width: r + s * 12,
      height: "3",
      rx: "1.5",
      fill: i,
      opacity: 0.7 - s * 0.07,
      style: { animationDelay: `${s * 0.2}s` },
    }),
  );
