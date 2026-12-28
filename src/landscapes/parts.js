// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Parts for landscapes: hills, trees, houses, water
var seeded = (e) => {
  let t = (e * 99991) % 2147483647 || 1;
  return () => (t = (t * 16807) % 2147483647) / 2147483647;
};
var hillHeight = (e, t, n, r, o) => r.reduce((i, l, s) => i - n[s] * Math.sin((e / 1600) * Math.PI * 2 * l + o[s]), t);
var hillPath = (e, t, n, r) => {
  let o = "M0 900";
  for (let i = 0; i <= 1600; i += 20) o += ` L${i} ${hillHeight(i, e, t, n, r).toFixed(1)}`;
  return o + " L1600 900 Z";
};
var rangePath = (e, t, n, r) => {
  let o = seeded(r),
    i = [];
  for (let s = 0; s < n; s++) i.push(e - t * (0.45 + o() * 0.55));
  let l = `M0 900 L0 ${i[0].toFixed(0)}`;
  for (let s = 0; s < n; s++) {
    let c = (s / n) * 1600,
      u = ((s + 1) / n) * 1600;
    l += ` L${c.toFixed(0)} ${i[s].toFixed(0)} L${((c + u) / 2 + (o() - 0.5) * 60).toFixed(0)} ${(e - t * (0.1 + o() * 0.25)).toFixed(0)}`;
  }
  return l + ` L1600 ${i[0].toFixed(0)} L1600 900 Z`;
};
var starField = (e, t, n) => {
  let r = seeded(t);
  return Array.from({ length: e }, (o, i) =>
    React.createElement("circle", {
      key: i,
      cx: (r() * 1600).toFixed(0),
      cy: (r() * n).toFixed(0),
      r: (0.6 + r() * 1.4).toFixed(1),
      fill: "#fff",
      opacity: (0.3 + r() * 0.7).toFixed(2),
      className: i % 4 ? "" : "tw",
    }),
  );
};
var cloudRow = (e, t, n, r, o) => {
  let i = seeded(r),
    l = "";
  for (let s = 0; s < t; s++) {
    let c = i() * 1600,
      u = n * (0.6 + i() * 0.6),
      m = u * 0.36;
    l += `M${c.toFixed(0)} ${e - u} L${(c + m / 2).toFixed(0)} ${e} L${(c - m / 2).toFixed(0)} ${e} Z `;
  }
  return React.createElement("path", { d: l, fill: o });
};
var houseRow = (e, t, n, r, o, i) => {
  let l = seeded(r),
    s = [],
    c = 0,
    u = "";
  for (; c < 1600;) {
    let m = 40 + l() * 70,
      g = t + l() * (n - t);
    s.push(
      React.createElement("rect", {
        key: c,
        x: c.toFixed(0),
        y: (e - g).toFixed(0),
        width: (m - 4).toFixed(0),
        height: (g + 300).toFixed(0),
      }),
    );
    for (let w = e - g + 10; w < e - 8; w += 14)
      for (let k = c + 6; k < c + m - 10; k += 12) l() < 0.3 && (u += `M${k.toFixed(0)} ${w.toFixed(0)}h5v7h-5z`);
    c += m;
  }
  return React.createElement(
    "g",
    null,
    React.createElement("g", { fill: o }, s),
    React.createElement("path", { d: u, fill: i, className: "wins" }),
  );
};
var palmTree = (e, t, n, r) =>
  React.createElement(
    "g",
    { fill: r, transform: `translate(${e} ${t}) scale(${n})` },
    React.createElement("path", { d: "M-10 4 C-6 -40 -12 -80 -4 -120 L6 -120 C10 -80 6 -40 12 4 Z" }),
    React.createElement("path", {
      d: "M-2 -90 L-60 -150 L-55 -154 L2 -100 Z M2 -100 L70 -160 L74 -155 L6 -92 Z M0 -120 L-20 -190 L-14 -192 L6 -122 Z",
    }),
    [
      [-60, -170, 48],
      [0, -205, 62],
      [62, -175, 50],
      [-30, -140, 40],
      [35, -135, 44],
      [-88, -142, 30],
      [92, -146, 32],
      [10, -162, 52],
    ].map(([o, i, l], s) => React.createElement("circle", { key: s, cx: o, cy: i, r: l })),
  );
