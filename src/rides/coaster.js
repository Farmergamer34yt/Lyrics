// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// The roller coaster and the wave
// ---------- extra travelling scenes ----------
var coasterY = (o) => (v) => o * 0.5 + Math.sin(v / 430) * o * 0.17 + Math.sin(v / 190 + 1) * o * 0.05;
var surfY = (o) => (v) => o * 0.55 + Math.sin(v / 340) * o * 0.09 + Math.sin(v / 150) * o * 0.02;
var coasterBuddy = `<svg viewBox="0 0 170 80"><path d="M6 34H54L60 64H12Z" style="fill:var(--b)"/><path d="M62 34H108L112 64H66Z" style="fill:var(--b)"/><path d="M116 30H142C156 34 164 46 166 64H120Z" style="fill:var(--a)"/><path d="M122 38H140C148 40 152 46 154 52H124Z" fill="#fff" opacity=".35"/>${[30, 86, 134].map((x, i) => `<g><path d="M${x - 9} 26L${x - 15} 6M${x + 9} 26L${x + 15} 4" stroke="#ffdcc2" stroke-width="5" stroke-linecap="round"/><circle cx="${x}" cy="22" r="10" fill="#ffdcc2"/><path d="M${x - 10} 19A10 10 0 0 1 ${x + 10} 19Z" fill="${["#3b2a20", "#ffb347", "#7b3b2a"][i]}"/><circle cx="${x + 4}" cy="22" r="1.6" fill="#111"/><ellipse cx="${x + 5}" cy="27" rx="3" ry="2.4" fill="#8a2030"/></g>`).join("")}${[20, 48, 74, 102, 128, 154].map((x) => wheelArt(x, 68, 7, "#cfd4dc", 4)).join("")}</svg>`;
var surfBuddy = `<svg viewBox="0 0 130 120"><path d="M4 104C30 116 96 116 128 92C96 98 40 100 4 104Z" style="fill:var(--b)"/><path d="M20 107C50 113 90 110 114 100" stroke="#fff" stroke-width="3" fill="none" opacity=".7"/><path d="M50 101L60 76L48 62M84 99L80 78L56 62" stroke="#f0b98c" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M44 66L76 74L72 58L52 52Z" style="fill:var(--a)"/><path d="M54 60L66 32" stroke="#f0b98c" stroke-width="13" stroke-linecap="round"/><path d="M64 38L98 46M62 38L30 26" stroke="#f0b98c" stroke-width="7" stroke-linecap="round"/><circle cx="72" cy="18" r="11" fill="#f0b98c"/><path class="scarf" d="M80 9C66 0 52 6 40 20C52 18 60 20 64 24Z" fill="#ffd76a"/><path d="M71 15H84V20H73Z" fill="#15161d"/></svg>`;
var pieceDeco = (kind, g, c, ys, i, top, height) => {
  let E = React.createElement;
  if (kind === "surf")
    return E(
      React.Fragment,
      null,
      E(
        "defs",
        null,
        E(
          "linearGradient",
          { id: "surfG", x1: 0, y1: 0, x2: 0, y2: 1 },
          E("stop", { offset: 0, stopColor: "#6fd6ff", stopOpacity: 0.97 }),
          E("stop", { offset: 0.4, stopColor: "#1f7fd0", stopOpacity: 0.97 }),
          E("stop", { offset: 1, stopColor: "#0a2f6a", stopOpacity: 0.97 }),
        ),
      ),
      E("path", { d: `${g(c * 0.75)} V${height + 500} H0 Z`, fill: "url(#surfG)" }),
      E("path", { d: g(c * 0.75), fill: "none", stroke: "#fff", strokeWidth: 7, strokeLinecap: "round", opacity: 0.9 }),
      E("path", {
        d: g(c * 1.05),
        fill: "none",
        stroke: "#fff",
        strokeWidth: 3,
        strokeDasharray: "60 40 20 70",
        opacity: 0.5,
      }),
      E("path", { d: g(c * 1.6), fill: "none", stroke: "#fff", strokeWidth: 2, strokeDasharray: "30 90", opacity: 0.35 }),
    );
  let posts = "";
  for (let k = 0; k < ys.length; k += 5) {
    let x = ys[k][0] - i,
      y = ys[k][1] - top + c * 0.85;
    posts += `M${x} ${y.toFixed(0)}V${height + 900}M${x} ${(y + 60).toFixed(0)}l150 90M${x + 150} ${(y + 60).toFixed(0)}l-150 90`;
  }
  return E(
    React.Fragment,
    null,
    E("path", { d: posts, fill: "none", stroke: "#cfd6e4", strokeWidth: 3, opacity: 0.22 }),
    E("path", {
      d: g(c * 0.86),
      fill: "none",
      style: { stroke: "var(--b)" },
      strokeWidth: 16,
      strokeDasharray: "5 17",
      opacity: 0.8,
    }),
    E("path", { d: g(c * 0.78), fill: "none", style: { stroke: "var(--a)" }, strokeWidth: 6 }),
    E("path", { d: g(c * 0.94), fill: "none", style: { stroke: "var(--a)" }, strokeWidth: 4 }),
  );
};
