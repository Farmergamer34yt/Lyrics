// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// A landscape for every mood
var landA = (e) => {
  if (e === "melancholy") {
    let t = [700, [40, 10], [1, 3], [1.7, 0.4]];
    return {
      sky: "linear-gradient(#121833 0%, #27304f 40%, #5d5d80 70%, #9a8497 100%)",
      back: React.createElement(
        React.Fragment,
        null,
        starField(70, 7, 420),
        React.createElement("circle", { cx: "1180", cy: "230", r: "150", fill: "#f3ead2", opacity: ".07" }),
        React.createElement("circle", { cx: "1180", cy: "230", r: "58", fill: "#f3ead2", opacity: ".9" }),
      ),
      layers: [
        [0.04, React.createElement("path", { d: hillPath(640, [30, 18], [2, 5], [0.3, 1.2]), fill: "#2b3150" })],
        [
          0.12,
          React.createElement(
            React.Fragment,
            null,
            React.createElement("path", { d: hillPath(...t), fill: "#1a1f36" }),
            palmTree(820, hillHeight(820, ...t), 1.15, "#141a2d"),
          ),
        ],
        [0.3, React.createElement("path", { d: hillPath(820, [14, 6], [3, 7], [0.2, 2.1]), fill: "#0d1120" })],
      ],
      front: React.createElement(
        React.Fragment,
        null,
        React.createElement("ellipse", {
          className: "fog",
          cx: "700",
          cy: "720",
          rx: "900",
          ry: "60",
          fill: "#c9c3dd",
          opacity: ".08",
        }),
        [0, 1, 2, 3, 4, 5].map((n) =>
          React.createElement("ellipse", {
            key: n,
            className: "leaf",
            cx: 300 + n * 210,
            cy: "-20",
            rx: "6",
            ry: "3",
            fill: "#8a6f63",
            style: { animationDelay: `${n * -1.6}s` },
          }),
        ),
      ),
    };
  }
  return e === "dreamy"
    ? {
        sky: "linear-gradient(#170d3a 0%, #34206a 38%, #7a4f9f 58%, #d99bc0 70%)",
        back: React.createElement(
          React.Fragment,
          null,
          starField(90, 3, 500),
          React.createElement("circle", { cx: "800", cy: "230", r: "190", fill: "#fff3e0", opacity: ".06" }),
          React.createElement("circle", { cx: "800", cy: "230", r: "82", fill: "#fff3e0" }),
          [
            [300, 300, 220],
            [1250, 200, 260],
            [700, 420, 300],
          ].map(([t, n, r], o) =>
            React.createElement("ellipse", { key: o, cx: t, cy: n, rx: r, ry: r * 0.16, fill: "#fff", opacity: ".07" }),
          ),
        ),
        layers: [
          [0.05, React.createElement("path", { d: rangePath(630, 180, 6, 3), fill: "#3b2a6a" })],
          [0.12, React.createElement("path", { d: rangePath(640, 90, 9, 5), fill: "#24184b" })],
        ],
        front: React.createElement(
          React.Fragment,
          null,
          React.createElement(
            "defs",
            null,
            React.createElement(
              "linearGradient",
              { id: "hudLake", x1: "0", y1: "0", x2: "0", y2: "1" },
              React.createElement("stop", { offset: "0", stopColor: "#3a2670" }),
              React.createElement("stop", { offset: "1", stopColor: "#0e0724" }),
            ),
          ),
          React.createElement("rect", { x: "0", y: "640", width: "1600", height: "260", fill: "url(#hudLake)" }),
          Array.from({ length: 9 }, (t, n) =>
            React.createElement("rect", {
              key: n,
              className: "shimmer",
              x: 760 - n * 3,
              y: 660 + n * 22,
              width: 80 + n * 6,
              height: "3",
              rx: "1.5",
              fill: "#fff3e0",
              opacity: 0.7 - n * 0.06,
              style: { animationDelay: `${n * 0.2}s` },
            }),
          ),
          [
            [300, 600],
            [520, 700],
            [1100, 620],
            [1320, 720],
            [900, 560],
          ].map(([t, n], r) => React.createElement("circle", { key: r, className: "tw", cx: t, cy: n, r: "2.5", fill: "#ffe9a8" })),
        ),
      }
    : e === "romantic"
      ? {
          sky: "linear-gradient(#2b1b4a 0%, #8e3d6e 35%, #e66f5e 56%, #ffc58a 70%)",
          back: React.createElement(
            React.Fragment,
            null,
            React.createElement("circle", { cx: "800", cy: "640", r: "270", fill: "#ffd8a0", opacity: ".15" }),
            React.createElement("circle", { cx: "800", cy: "640", r: "140", fill: "#ffd8a0" }),
            [
              [400, 260, 260],
              [1200, 320, 200],
            ].map(([t, n, r], o) =>
              React.createElement("ellipse", { key: o, cx: t, cy: n, rx: r, ry: "10", fill: "#ffd0b0", opacity: ".25" }),
            ),
          ),
          layers: [[0.08, houseRow(645, 40, 190, 9, "#2a1430", "#ffcf7a")]],
          front: React.createElement(
            React.Fragment,
            null,
            React.createElement(
              "defs",
              null,
              React.createElement(
                "linearGradient",
                { id: "hudSea", x1: "0", y1: "0", x2: "0", y2: "1" },
                React.createElement("stop", { offset: "0", stopColor: "#7b335f" }),
                React.createElement("stop", { offset: "1", stopColor: "#1c0d2c" }),
              ),
            ),
            React.createElement("rect", { x: "0", y: "640", width: "1600", height: "260", fill: "url(#hudSea)" }),
            Array.from({ length: 10 }, (t, n) =>
              React.createElement("rect", {
                key: n,
                className: "shimmer",
                x: 740 - n * 8,
                y: 656 + n * 20,
                width: 120 + n * 16,
                height: "3",
                rx: "1.5",
                fill: "#ffd8a0",
                opacity: 0.8 - n * 0.06,
                style: { animationDelay: `${n * 0.17}s` },
              }),
            ),
            [
              [200, 200],
              [260, 230],
            ].map(([t, n], r) =>
              React.createElement("path", {
                key: r,
                className: "glide",
                d: `M${t} ${n} q10 -8 20 0 q10 -8 20 0`,
                fill: "none",
                stroke: "#3a1830",
                strokeWidth: "3",
                style: { animationDelay: `${r * -3}s` },
              }),
            ),
          ),
        }
      : e === "hyper"
        ? {
            sky: "linear-gradient(#04010c 0%, #170530 45%, #3b0a55 72%)",
            back: React.createElement(
              React.Fragment,
              null,
              React.createElement(
                "defs",
                null,
                React.createElement(
                  "linearGradient",
                  { id: "hudSun", x1: "0", y1: "0", x2: "0", y2: "1" },
                  React.createElement("stop", { offset: "0", stopColor: "#ffe36e" }),
                  React.createElement("stop", { offset: "1", stopColor: "#ff3f9e" }),
                ),
              ),
              starField(50, 11, 380),
              React.createElement("circle", { cx: "800", cy: "470", r: "220", fill: "url(#hudSun)" }),
              [0, 1, 2, 3, 4, 5].map((t) =>
                React.createElement("rect", {
                  key: t,
                  x: "560",
                  y: 500 + t * 26,
                  width: "480",
                  height: 4 + t * 2.5,
                  fill: "#1d0638",
                }),
              ),
            ),
            layers: [
              [0.06, houseRow(645, 80, 270, 13, "#12052a", "#ff4fa0")],
              [0.16, houseRow(660, 50, 190, 17, "#070214", "#4fd8ff")],
            ],
            front: React.createElement(
              React.Fragment,
              null,
              React.createElement("rect", { x: "0", y: "650", width: "1600", height: "250", fill: "#06010f" }),
              React.createElement(
                "g",
                { stroke: "#ff4fa0", strokeOpacity: ".55", strokeWidth: "2" },
                Array.from({ length: 17 }, (t, n) =>
                  React.createElement("line", { key: n, x1: "800", y1: "650", x2: -1200 + n * 250, y2: "900" }),
                ),
              ),
              React.createElement(
                "g",
                { className: "gridmove", stroke: "#4fd8ff", strokeOpacity: ".45", strokeWidth: "2" },
                [0, 1, 2, 3, 4, 5].map((t) =>
                  React.createElement("line", { key: t, x1: "0", x2: "1600", y1: 660 + t * t * 8, y2: 660 + t * t * 8 }),
                ),
              ),
            ),
          }
        : e === "fierce"
          ? {
              sky: "linear-gradient(#0a0204 0%, #250709 45%, #5a120e 75%, #9e3313 100%)",
              back: React.createElement(
                React.Fragment,
                null,
                [
                  [300, 160, 380],
                  [1100, 120, 460],
                  [700, 260, 520],
                ].map(([t, n, r], o) =>
                  React.createElement("ellipse", { key: o, cx: t, cy: n, rx: r, ry: r * 0.22, fill: "#14030a", opacity: ".85" }),
                ),
                React.createElement("rect", {
                  className: "strike",
                  x: "0",
                  y: "0",
                  width: "1600",
                  height: "900",
                  fill: "#e9dcff",
                }),
              ),
              layers: [
                [0.05, React.createElement("path", { d: rangePath(620, 260, 5, 11), fill: "#1a0608" })],
                [
                  0.12,
                  React.createElement(
                    React.Fragment,
                    null,
                    React.createElement("path", {
                      d: "M250 900 L700 380 L760 400 L840 395 L900 380 L1350 900 Z",
                      fill: "#120405",
                    }),
                    React.createElement("ellipse", {
                      cx: "800",
                      cy: "392",
                      rx: "72",
                      ry: "16",
                      fill: "#ff6a1f",
                      opacity: ".85",
                      className: "tw",
                    }),
                    React.createElement("path", {
                      d: "M780 400 Q760 500 720 600 M820 400 Q850 520 880 640",
                      fill: "none",
                      stroke: "#ff4a12",
                      strokeWidth: "5",
                      opacity: ".8",
                    }),
                  ),
                ],
                [0.3, React.createElement("path", { d: rangePath(850, 100, 12, 13), fill: "#050102" })],
              ],
            }
          : {
              sky: "linear-gradient(#020716 0%, #071d36 45%, #0d3a4e 78%)",
              back: React.createElement(
                React.Fragment,
                null,
                React.createElement(
                  "defs",
                  null,
                  React.createElement(
                    "linearGradient",
                    { id: "hudAur", x1: "0", x2: "1" },
                    React.createElement("stop", { offset: "0", stopColor: "#3dffb0", stopOpacity: "0" }),
                    React.createElement("stop", { offset: ".4", stopColor: "#3dffb0" }),
                    React.createElement("stop", { offset: ".75", stopColor: "#7a6bff" }),
                    React.createElement("stop", { offset: "1", stopColor: "#7a6bff", stopOpacity: "0" }),
                  ),
                  React.createElement(
                    "filter",
                    { id: "hudBlur", x: "-20%", y: "-90%", width: "140%", height: "280%" },
                    React.createElement("feGaussianBlur", { stdDeviation: "18" }),
                  ),
                ),
                starField(110, 17, 560),
                React.createElement(
                  "g",
                  { filter: "url(#hudBlur)", opacity: ".55" },
                  React.createElement("path", {
                    className: "aur",
                    d: "M-100 300 C250 190 500 340 800 250 S1350 150 1700 260",
                    stroke: "url(#hudAur)",
                    strokeWidth: "70",
                    fill: "none",
                  }),
                  React.createElement("path", {
                    className: "aur",
                    style: { animationDelay: "-6s" },
                    d: "M-100 380 C300 300 600 420 900 330 S1400 260 1700 340",
                    stroke: "url(#hudAur)",
                    strokeWidth: "40",
                    fill: "none",
                    opacity: ".7",
                  }),
                ),
              ),
              layers: [
                [0.05, React.createElement("path", { d: rangePath(640, 250, 6, 19), fill: "#0c2034" })],
                [0.18, cloudRow(705, 110, 95, 23, "#04101d")],
              ],
              front: React.createElement(
                React.Fragment,
                null,
                React.createElement(
                  "defs",
                  null,
                  React.createElement(
                    "linearGradient",
                    { id: "hudCalm", x1: "0", y1: "0", x2: "0", y2: "1" },
                    React.createElement("stop", { offset: "0", stopColor: "#0a2a3d" }),
                    React.createElement("stop", { offset: "1", stopColor: "#020a14" }),
                  ),
                ),
                React.createElement("rect", { x: "0", y: "702", width: "1600", height: "198", fill: "url(#hudCalm)" }),
                React.createElement("path", {
                  className: "aur",
                  d: "M-100 760 C300 740 600 780 900 750 S1400 735 1700 760",
                  stroke: "#3dffb0",
                  strokeOpacity: ".12",
                  strokeWidth: "18",
                  fill: "none",
                }),
              ),
            };
};
