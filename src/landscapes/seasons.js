// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Winter and Halloween landscapes
var seasonOf = (e, t) => {
  let n = [];
  e.forEach((s) => s.words.forEach((c) => n.push(bareWord(c.s))));
  let r = String(t || "")
      .split(/\s+/)
      .map(bareWord),
    o = new Date().getMonth(),
    i = null,
    l = 0;
  return (
    Object.keys(SeasonWords).forEach((s) => {
      let c = (m) => SeasonWords[s].some((g) => m === g || (ASIAN.test(g) && m.startsWith(g))),
        u = n.filter(c).length + r.filter(c).length * 6 + ((s === "christmas" && o === 11) || (s === "halloween" && o === 9) ? 2 : 0);
      u >= 5 && u > l && ((l = u), (i = s));
    }),
    i
  );
};
var snowfall = (e, t, n, r) => {
  let o = seeded(t),
    i = [];
  for (let l = 0; l < e; l++) {
    let s = (o() * 1600).toFixed(0),
      c = o() * 900,
      u = (n + o() * (r - n)).toFixed(1);
    i.push(
      React.createElement("circle", { key: l, cx: s, cy: c.toFixed(0), r: u }),
      React.createElement("circle", { key: l + "b", cx: s, cy: (c - 900).toFixed(0), r: u }),
    );
  }
  return React.createElement("g", { className: "snowfall", fill: "#fff", opacity: ".85" }, i);
};
var stringLights = (e, t, n, r) => {
  let o = seeded(t),
    i = ["#ff4d4d", "#ffd54a", "#4dff8a", "#4dc3ff"];
  return React.createElement(
    "g",
    null,
    Array.from({ length: e }, (l, s) =>
      React.createElement("circle", {
        key: s,
        cx: (o() * 1600).toFixed(0),
        cy: (n + o() * (r - n)).toFixed(0),
        r: "3.5",
        fill: i[s % 4],
        className: s % 2 ? "tw" : "",
        style: { animationDelay: `${(s % 7) * 0.3}s` },
      }),
    ),
  );
};
var batFlock = (e) =>
  Array.from({ length: e }, (t, n) =>
    React.createElement("path", {
      key: n,
      className: "glide",
      style: { animationDelay: `${n * -4}s`, animationDuration: `${16 + n * 3}s` },
      d: `M${200 + n * 70} ${150 + (n % 3) * 60} q6 -10 14 -2 q4 -6 6 0 q2 -6 6 0 q8 -8 14 2 q-10 -2 -14 6 q-3 -4 -6 0 q-3 -4 -6 0 q-4 -8 -14 -6z`,
      fill: "#0b0610",
    }),
  );
var pumpkin = (e, t, n) =>
  React.createElement(
    "g",
    { transform: `translate(${e} ${t}) scale(${n})` },
    React.createElement("ellipse", { cx: "0", cy: "0", rx: "34", ry: "26", fill: "#e06a12" }),
    React.createElement("ellipse", { cx: "-12", cy: "0", rx: "14", ry: "25", fill: "#f07a1c" }),
    React.createElement("ellipse", { cx: "12", cy: "0", rx: "14", ry: "25", fill: "#f07a1c" }),
    React.createElement("rect", { x: "-3", y: "-34", width: "6", height: "10", fill: "#3a5a1a" }),
    React.createElement(
      "g",
      { className: "tw", fill: "#ffe36e" },
      React.createElement("path", { d: "M-18 -6 l8 -8 l8 8z M2 -6 l8 -8 l8 8z" }),
      React.createElement("path", { d: "M-16 8 q16 12 32 0 l-6 4 l-4 -4 l-6 6 l-6 -6 l-4 4z" }),
    ),
  );
var gravestone = (e, t, n, r) =>
  React.createElement(
    "g",
    { transform: `translate(${e} ${t}) scale(${n})`, fill: "#140c1c" },
    r
      ? React.createElement("path", { d: "M-6 0 V-70 H-26 V-84 H-6 V-104 H6 V-84 H26 V-70 H6 V0 Z" })
      : React.createElement("path", { d: "M-26 0 V-60 Q-26 -86 0 -86 Q26 -86 26 -60 V0 Z" }),
  );
var spookyTree = (e, t, n) =>
  React.createElement(
    "g",
    { transform: `translate(${e} ${t}) scale(${n})`, stroke: "#0d0812", fill: "none", strokeLinecap: "round" },
    React.createElement("path", { d: "M0 0 C-4 -60 6 -110 0 -170", strokeWidth: "16" }),
    React.createElement("path", {
      d: "M0 -90 C-30 -110 -60 -120 -90 -160 M-60 -122 L-80 -110 M2 -120 C30 -140 60 -150 80 -190 M50 -150 L72 -140 M0 -150 C-10 -180 -30 -200 -24 -230",
      strokeWidth: "7",
    }),
  );
var seasonLand = (e, t) =>
  e === "christmas" && !t
    ? {
        sky: "linear-gradient(#050b24 0%, #0e1d4a 55%, #2a3f7a 100%)",
        back: React.createElement(
          React.Fragment,
          null,
          starField(90, 71, 420),
          React.createElement("circle", { cx: "1200", cy: "180", r: "150", fill: "#eef4ff", opacity: ".07" }),
          React.createElement("circle", { cx: "1200", cy: "180", r: "55", fill: "#f4f8ff" }),
        ),
        layers: [
          [0.05, React.createElement("path", { d: hillPath(660, [30, 12], [2, 5], [0.4, 1.3]), fill: "#b9c8e6" })],
          [
            0.12,
            React.createElement(
              React.Fragment,
              null,
              cityBlock(720, 73, "#1c1630", "#ffcf7a"),
              React.createElement("path", { d: hillPath(722, [4, 2], [3, 7], [0.2, 1]), fill: "#e6eefa" }),
            ),
          ],
          [
            0.22,
            React.createElement(
              React.Fragment,
              null,
              cloudRow(800, 22, 150, 79, "#0f3a2a"),
              stringLights(46, 83, 670, 790),
              React.createElement("path", { d: hillPath(810, [10, 4], [2, 6], [0.7, 1.4]), fill: "#eef3fb" }),
            ),
          ],
        ],
        front: snowfall(90, 89, 1.5, 4),
      }
    : e === "christmas"
      ? {
          sky: "linear-gradient(#0a1030 0%, #1a2350 60%, #3a3a6a 100%)",
          back: React.createElement(
            React.Fragment,
            null,
            starField(60, 91, 380),
            React.createElement("path", {
              d: "M0 260 Q400 340 800 250 Q1200 340 1600 260",
              fill: "none",
              stroke: "#2a2a3a",
              strokeWidth: "2",
            }),
            stringLights(30, 97, 250, 330),
            React.createElement("rect", { x: "0", y: "760", width: "1600", height: "140", fill: "#e9eff9" }),
            React.createElement(
              "g",
              { transform: "translate(800 760)" },
              React.createElement("polygon", {
                points: "0,-470 -120,-290 -60,-290 -190,-120 -100,-120 -250,40 250,40 100,-120 190,-120 60,-290 120,-290",
                fill: "#0f4a30",
                transform: "translate(0 -40)",
              }),
              React.createElement("rect", {
                x: "-22",
                y: "0",
                width: "44",
                height: "40",
                fill: "#4a2a1a",
                transform: "translate(0 -40)",
              }),
              React.createElement("circle", { cx: "0", cy: "-520", r: "40", fill: "#ffd54a", opacity: ".25", className: "tw" }),
              React.createElement("path", {
                d: "M0 -548 L9 -522 L36 -522 L14 -506 L22 -480 L0 -496 L-22 -480 L-14 -506 L-36 -522 L-9 -522 Z",
                fill: "#ffd54a",
              }),
              [
                [-40, -380, "#ff4d4d"],
                [50, -330, "#ffd54a"],
                [-90, -230, "#4dc3ff"],
                [80, -200, "#ff4d4d"],
                [-150, -80, "#ffd54a"],
                [10, -120, "#ff4d4d"],
                [160, -60, "#4dc3ff"],
                [-60, -40, "#4dff8a"],
                [110, -270, "#4dff8a"],
              ].map(([n, r, o], i) =>
                React.createElement("circle", { key: i, cx: n, cy: r, r: "11", fill: o, className: i % 2 ? "tw" : "" }),
              ),
            ),
          ),
          layers: [
            [0.15, React.createElement(React.Fragment, null, cloudRow(770, 10, 120, 101, "#0c2e20"), stringLights(20, 103, 680, 760))],
          ],
          front: snowfall(110, 107, 1.5, 4.5),
        }
      : e === "halloween" && !t
        ? {
            sky: "linear-gradient(#0a0414 0%, #24103a 50%, #4a1d4a 80%, #6a2a3a 100%)",
            back: React.createElement(
              React.Fragment,
              null,
              React.createElement("circle", { cx: "800", cy: "300", r: "260", fill: "#ffb347", opacity: ".12" }),
              React.createElement("circle", { cx: "800", cy: "300", r: "150", fill: "#ffcf7a" }),
              batFlock(6),
            ),
            layers: [
              [0.05, React.createElement("path", { d: hillPath(660, [26, 10], [2, 5], [1.2, 0.5]), fill: "#1e0f2a" })],
              [
                0.15,
                React.createElement(
                  React.Fragment,
                  null,
                  spookyTree(300, 760, 1.3),
                  gravestone(560, 780, 1, !1),
                  gravestone(700, 790, 0.8, !0),
                  gravestone(1050, 780, 1.1, !1),
                  spookyTree(1350, 770, 1),
                  React.createElement("path", { d: hillPath(790, [10, 4], [2, 6], [0.3, 1.7]), fill: "#140c1c" }),
                ),
              ],
              [
                0.3,
                React.createElement(
                  React.Fragment,
                  null,
                  pumpkin(420, 860, 1.3),
                  pumpkin(1220, 870, 1),
                  React.createElement("path", { d: hillPath(880, [6, 3], [3, 7], [0.5, 1.1]), fill: "#09050d" }),
                ),
              ],
            ],
            front: React.createElement("ellipse", {
              className: "fog",
              cx: "700",
              cy: "800",
              rx: "900",
              ry: "70",
              fill: "#b9a8d6",
              opacity: ".1",
            }),
          }
        : {
            sky: "linear-gradient(#08040f 0%, #1c0c2c 55%, #3a1838 100%)",
            back: React.createElement(
              React.Fragment,
              null,
              React.createElement("circle", { cx: "1180", cy: "220", r: "110", fill: "#f2e6c8" }),
              React.createElement("circle", { cx: "1180", cy: "220", r: "220", fill: "#f2e6c8", opacity: ".08" }),
              batFlock(5),
              React.createElement(
                "g",
                { transform: "translate(600 640)", fill: "#0c0612" },
                React.createElement("path", {
                  d: "M-260 0 V-160 L-180 -250 L-100 -160 V-200 H-60 V-330 L0 -420 L60 -330 V-200 L160 -260 L250 -180 V0 Z",
                }),
                [
                  [-200, -120],
                  [-150, -120],
                  [-20, -280],
                  [-20, -180],
                  [120, -150],
                  [180, -150],
                  [-20, -80],
                ].map(([n, r], o) =>
                  React.createElement("rect", {
                    key: o,
                    x: n,
                    y: r,
                    width: "26",
                    height: "32",
                    fill: "#ffd25a",
                    className: o % 2 ? "wins" : "tw",
                  }),
                ),
              ),
            ),
            layers: [
              [
                0.12,
                React.createElement(
                  React.Fragment,
                  null,
                  spookyTree(200, 780, 1.1),
                  gravestone(1e3, 790, 0.9, !0),
                  gravestone(1150, 800, 0.8, !1),
                  React.createElement("path", { d: hillPath(780, [24, 8], [1, 4], [1.9, 0.4]), fill: "#120a1a" }),
                ),
              ],
              [
                0.3,
                React.createElement(
                  React.Fragment,
                  null,
                  pumpkin(900, 870, 1.2),
                  React.createElement("path", { d: hillPath(880, [6, 3], [3, 7], [0.5, 1.1]), fill: "#08040c" }),
                ),
              ],
            ],
            front: React.createElement("ellipse", {
              className: "fog",
              cx: "800",
              cy: "820",
              rx: "900",
              ry: "60",
              fill: "#c9b8e6",
              opacity: ".09",
            }),
          };
