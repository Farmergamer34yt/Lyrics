// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// A second landscape for every mood
var landB = (e, t) => {
  if (e === "melancholy") {
    let n = seeded(41),
      r = "";
    for (let o = 0; o < 80; o++) {
      let i = (n() * 1700).toFixed(0),
        l = n() * 900;
      r += `M${i} ${l.toFixed(0)} l-10 34 M${i} ${(l - 900).toFixed(0)} l-10 34 `;
    }
    return {
      sky: "linear-gradient(#0b1224 0%, #18243f 55%, #2c3a57 100%)",
      back: React.createElement(
        React.Fragment,
        null,
        [
          [400, 200, 300],
          [1200, 160, 360],
        ].map(([o, i, l], s) =>
          React.createElement("ellipse", { key: s, cx: o, cy: i, rx: l, ry: l * 0.2, fill: "#0d1528", opacity: ".8" }),
        ),
      ),
      layers: [
        [0.05, houseRow(640, 140, 360, 31, "#121b30", "#e8c27a")],
        [0.16, lampRow([200, 1e3], 720, "#070b16")],
      ],
      front: React.createElement(
        React.Fragment,
        null,
        React.createElement(
          "defs",
          null,
          React.createElement(
            "linearGradient",
            { id: "hudWet", x1: "0", y1: "0", x2: "0", y2: "1" },
            React.createElement("stop", { offset: "0", stopColor: "#141d33" }),
            React.createElement("stop", { offset: "1", stopColor: "#04070e" }),
          ),
        ),
        React.createElement("rect", { x: "0", y: "720", width: "1600", height: "180", fill: "url(#hudWet)" }),
        [260, 640, 1060, 1420].map((o, i) =>
          React.createElement("rect", {
            key: i,
            className: "shimmer",
            x: o - 14,
            y: "730",
            width: "28",
            height: "140",
            rx: "14",
            fill: "#ffd38a",
            opacity: ".16",
            style: { animationDelay: `${i * 0.4}s` },
          }),
        ),
        React.createElement("path", { className: "rain", d: r, stroke: "#9fb4d8", strokeOpacity: ".35", strokeWidth: "1.5" }),
      ),
    };
  }
  if (e === "dreamy")
    return {
      sky: "linear-gradient(#ffd6ec 0%, #d9c2ff 45%, #a9c6ff 100%)",
      back: React.createElement(
        React.Fragment,
        null,
        React.createElement("circle", { cx: "1150", cy: "220", r: "220", fill: "#fff", opacity: ".25" }),
        React.createElement("circle", { cx: "1150", cy: "220", r: "90", fill: "#fffaf0" }),
      ),
      layers: [
        [0.04, flowerRow(620, 60, 120, 16, 5, "#ffffff", 0.55)],
        [
          0.1,
          React.createElement(
            React.Fragment,
            null,
            hotBalloon(350, 360, 1, 0),
            hotBalloon(1100, 260, 0.7, 1),
            hotBalloon(800, 470, 0.5, 2),
          ),
        ],
        [0.22, flowerRow(800, 70, 140, 14, 9, "#ffffff", 0.9)],
      ],
    };
  if (e === "romantic")
    return {
      sky: "linear-gradient(#1a1030 0%, #3b2050 55%, #6b3a63 100%)",
      back: React.createElement(
        React.Fragment,
        null,
        starField(60, 23, 400),
        React.createElement("circle", { cx: "300", cy: "200", r: "140", fill: "#ffe9f0", opacity: ".08" }),
        React.createElement("circle", { cx: "300", cy: "200", r: "60", fill: "#ffe9f0" }),
      ),
      layers: [
        [0.06, React.createElement("path", { d: hillPath(680, [30, 12], [2, 5], [0.5, 1.4]), fill: "#2a1838" })],
        [
          0.15,
          React.createElement(
            React.Fragment,
            null,
            bareBranch(250, 760, 1.2),
            bareBranch(820, 770, 1.45),
            bareBranch(1350, 760, 1.1),
            React.createElement("path", {
              d: "M250 560 Q535 640 820 540 Q1085 640 1350 560",
              fill: "none",
              stroke: "#3a2230",
              strokeWidth: "2",
            }),
            [330, 420, 510, 600, 690, 900, 990, 1080, 1170, 1260].map((n, r) =>
              React.createElement("circle", {
                key: n,
                cx: n,
                cy:
                  r < 5
                    ? 560 + Math.sin(((n - 250) / 570) * Math.PI) * 40 - (n - 250) * 0.03
                    : 548 + Math.sin(((n - 820) / 530) * Math.PI) * 44 + (n - 820) * 0.02,
                r: "9",
                fill: "#ffcf7a",
                className: r % 3 ? "" : "tw",
              }),
            ),
          ),
        ],
        [0.3, React.createElement("path", { d: hillPath(800, [12, 6], [3, 6], [0.3, 1.1]), fill: "#160b20" })],
      ],
      front: React.createElement(
        React.Fragment,
        null,
        [0, 1, 2, 3, 4, 5, 6, 7].map((n) =>
          React.createElement("ellipse", {
            key: n,
            className: "leaf",
            cx: 150 + n * 190,
            cy: "-20",
            rx: "6",
            ry: "4",
            fill: "#ffc2dc",
            style: { animationDelay: `${n * -1.2}s` },
          }),
        ),
      ),
    };
  if (e === "hyper")
    return {
      sky: "linear-gradient(#020010 0%, #12002a 55%, #2a0040 100%)",
      back: React.createElement(
        React.Fragment,
        null,
        React.createElement(
          "defs",
          null,
          React.createElement(
            "linearGradient",
            { id: "hudPlanet", x1: "0", y1: "0", x2: "1", y2: "1" },
            React.createElement("stop", { offset: "0", stopColor: "#ff4fa0" }),
            React.createElement("stop", { offset: "1", stopColor: "#4f2bff" }),
          ),
        ),
        starField(120, 29, 600),
        React.createElement("circle", { cx: "1150", cy: "260", r: "130", fill: "url(#hudPlanet)", opacity: ".9" }),
        React.createElement("ellipse", {
          cx: "1150",
          cy: "260",
          rx: "230",
          ry: "40",
          fill: "none",
          stroke: "#4fd8ff",
          strokeWidth: "4",
          opacity: ".7",
          transform: "rotate(-12 1150 260)",
        }),
      ),
      layers: [
        [0.06, React.createElement("path", { d: rangePath(640, 280, 7, 31), fill: "#0a0018", stroke: "#ff4fa0", strokeWidth: "2" })],
        [0.15, React.createElement("path", { d: rangePath(660, 150, 10, 37), fill: "#05000c", stroke: "#4fd8ff", strokeWidth: "2" })],
      ],
      front: React.createElement(
        React.Fragment,
        null,
        React.createElement("rect", { x: "0", y: "660", width: "1600", height: "240", fill: "#05000c" }),
        React.createElement(
          "g",
          { stroke: "#4fd8ff", strokeOpacity: ".45", strokeWidth: "2" },
          Array.from({ length: 17 }, (n, r) =>
            React.createElement("line", { key: r, x1: "800", y1: "660", x2: -1200 + r * 250, y2: "900" }),
          ),
        ),
        React.createElement(
          "g",
          { className: "gridmove", stroke: "#ff4fa0", strokeOpacity: ".45", strokeWidth: "2" },
          [0, 1, 2, 3, 4, 5].map((n) =>
            React.createElement("line", { key: n, x1: "0", x2: "1600", y1: 668 + n * n * 8, y2: 668 + n * n * 8 }),
          ),
        ),
      ),
    };
  if (e === "fierce")
    return {
      sky: "linear-gradient(#1a0505 0%, #4a0f0a 40%, #a8341a 75%, #e06a2a 100%)",
      back: React.createElement(
        React.Fragment,
        null,
        [
          [350, 150, 420],
          [1150, 110, 480],
        ].map(([n, r, o], i) =>
          React.createElement("ellipse", { key: i, cx: n, cy: r, rx: o, ry: o * 0.2, fill: "#1e0406", opacity: ".85" }),
        ),
        React.createElement("path", {
          className: "strike",
          d: "M1050 120 L1010 260 L1050 270 L990 430",
          fill: "none",
          stroke: "#fff3e0",
          strokeWidth: "5",
        }),
      ),
      layers: [
        [0.05, forestLine(640, 43, "#3a0e0a", 120, 260)],
        [0.15, forestLine(700, 47, "#200605", 60, 160)],
        [0.35, React.createElement("path", { d: hillPath(820, [20, 8], [2, 5], [1.1, 0.2]), fill: "#120302" })],
      ],
      front: React.createElement(
        React.Fragment,
        null,
        [0, 1, 2, 3, 4].map((n) =>
          React.createElement("rect", {
            key: n,
            className: "dust",
            x: n * 380,
            y: 560 + n * 50,
            width: "420",
            height: "6",
            rx: "3",
            fill: "#ffb27a",
            opacity: ".12",
            style: { animationDelay: `${n * -1.5}s` },
          }),
        ),
      ),
    };
  if (e === "chill")
    return {
      sky: "linear-gradient(#06102a 0%, #0d2550 50%, #1f4a7a 100%)",
      back: React.createElement(
        React.Fragment,
        null,
        starField(80, 53, 480),
        React.createElement("circle", { cx: "1100", cy: "250", r: "170", fill: "#f2f6ff", opacity: ".07" }),
        React.createElement("circle", { cx: "1100", cy: "250", r: "70", fill: "#f2f6ff" }),
        React.createElement("rect", { x: "0", y: "690", width: "1600", height: "210", fill: "#0c2547" }),
        waterGlints(1060, 700, 7, 80, 11, "#f2f6ff"),
      ),
      layers: [
        [0.05, React.createElement("path", { d: hillPath(690, [26, 10], [1, 4], [0.9, 2.2]), fill: "#0a1a33" })],
        [
          0.2,
          React.createElement(
            React.Fragment,
            null,
            smallBoat(260, 772, 1.4, "#030a18"),
            smallBoat(1250, 776, 1.1, "#030a18"),
            React.createElement("path", { d: hillPath(775, [10, 4], [2, 5], [0.4, 1.2]), fill: "#030a18" }),
          ),
        ],
      ],
    };
  if (e === "nostalgic" && !t)
    return {
      sky: "linear-gradient(#3a2a5a 0%, #c45a6a 42%, #f4a45e 68%, #ffd99a 85%)",
      back: React.createElement(
        React.Fragment,
        null,
        React.createElement("circle", { cx: "520", cy: "620", r: "240", fill: "#ffd99a", opacity: ".2" }),
        React.createElement("circle", { cx: "520", cy: "620", r: "110", fill: "#ffe7b8" }),
        [
          [1100, 260, 280],
          [400, 330, 200],
        ].map(([n, r, o], i) => React.createElement("ellipse", { key: i, cx: n, cy: r, rx: o, ry: "9", fill: "#ffd0b0", opacity: ".35" })),
      ),
      layers: [
        [0.05, React.createElement("path", { d: hillPath(650, [22, 10], [3, 7], [0.2, 1.6]), fill: "#4a2f4a" })],
        [0.12, cityBlock(700, 61, "#2a1a2e", "#ffcf7a")],
        [
          0.22,
          React.createElement(
            React.Fragment,
            null,
            bridge(820, "#160c18"),
            React.createElement("path", { d: hillPath(830, [6, 3], [2, 6], [0.4, 1.9]), fill: "#160c18" }),
          ),
        ],
      ],
      front: React.createElement(
        React.Fragment,
        null,
        [
          [300, 600],
          [520, 700],
          [900, 650],
          [1200, 720],
          [1400, 610],
        ].map(([n, r], o) =>
          React.createElement("circle", {
            key: o,
            className: "tw",
            cx: n,
            cy: r,
            r: "3",
            fill: "#fff2a8",
            style: { animationDelay: `${o * 0.6}s` },
          }),
        ),
      ),
    };
  if (e === "nostalgic")
    return {
      sky: "linear-gradient(#24183f 0%, #6a3a6a 45%, #e08a6a 75%, #f6c48a 100%)",
      back: React.createElement(
        React.Fragment,
        null,
        React.createElement("circle", { cx: "400", cy: "640", r: "200", fill: "#ffd9a0", opacity: ".2" }),
        React.createElement("circle", { cx: "400", cy: "640", r: "90", fill: "#ffe3b0" }),
        React.createElement("rect", { x: "0", y: "660", width: "1600", height: "240", fill: "#5a2f55" }),
        waterGlints(360, 672, 7, 80, 14, "#ffd9a0"),
        peak(1150, 460, 210),
      ),
      layers: [
        [
          0.15,
          React.createElement(
            React.Fragment,
            null,
            React.createElement("rect", { x: "0", y: "700", width: "1600", height: "5", fill: "#1e0f22" }),
            React.createElement("rect", { x: "0", y: "740", width: "1600", height: "10", fill: "#1e0f22" }),
            Array.from({ length: 20 }, (n, r) =>
              React.createElement("rect", { key: r, x: r * 80, y: "700", width: "6", height: "50", fill: "#1e0f22" }),
            ),
          ),
        ],
        [0.3, React.createElement("path", { d: hillPath(840, [10, 4], [2, 5], [0.6, 1.3]), fill: "#140a18" })],
      ],
    };
  if (e === "uplifting" && !t) {
    let n = [710, [34, 10], [1, 4], [2.1, 0.6]];
    return {
      sky: "linear-gradient(#6fa8ff 0%, #a9ccff 38%, #ffd9a8 68%, #ffb27a 100%)",
      back: React.createElement(
        React.Fragment,
        null,
        sunRays(800, 640, 24, 1400, "#fff4d0", 0.18),
        React.createElement("circle", { cx: "800", cy: "640", r: "230", fill: "#fff4d0", opacity: ".3" }),
        React.createElement("circle", { cx: "800", cy: "640", r: "110", fill: "#fffbe8" }),
      ),
      layers: [
        [0.05, React.createElement("path", { d: hillPath(640, [26, 12], [2, 5], [0.3, 1.7]), fill: "#86c493" })],
        [
          0.12,
          React.createElement(
            React.Fragment,
            null,
            React.createElement("path", { d: hillPath(...n), fill: "#5aa572" }),
            palmTree(300, hillHeight(300, ...n), 0.55, "#3d8457"),
            palmTree(1250, hillHeight(1250, ...n), 0.45, "#3d8457"),
          ),
        ],
        [0.25, React.createElement("path", { d: hillPath(810, [18, 6], [2, 7], [1.2, 0.3]), fill: "#2f7a4f" })],
      ],
      front: React.createElement(
        React.Fragment,
        null,
        [
          [200, 230],
          [250, 260],
          [300, 240],
        ].map(([r, o], i) =>
          React.createElement("path", {
            key: i,
            className: "glide",
            d: `M${r} ${o} q10 -8 20 0 q10 -8 20 0`,
            fill: "none",
            stroke: "#2d3a5a",
            strokeWidth: "3",
            style: { animationDelay: `${i * -2}s` },
          }),
        ),
      ),
    };
  }
  return {
    sky: "linear-gradient(#2b4a8f 0%, #6f8fd8 40%, #ffc2a0 72%, #ffe2b8 100%)",
    back: React.createElement(
      React.Fragment,
      null,
      sunRays(800, 560, 20, 1400, "#fff4d0", 0.14),
      React.createElement("circle", { cx: "800", cy: "560", r: "220", fill: "#fff4d0", opacity: ".25" }),
      React.createElement("circle", { cx: "800", cy: "560", r: "100", fill: "#fffbe8" }),
    ),
    layers: [
      [0.04, flowerRow(650, 50, 110, 18, 59, "#fff6ee", 0.75)],
      [
        0.1,
        React.createElement(
          React.Fragment,
          null,
          React.createElement("path", { d: "M380 900 L760 330 L800 300 L840 330 L1220 900 Z", fill: "#3a4a7a" }),
          React.createElement("path", {
            d: "M700 420 L760 330 L800 300 L840 330 L900 420 L860 400 L820 430 L790 400 L750 425 Z",
            fill: "#eef3ff",
          }),
        ),
      ],
      [0.22, flowerRow(790, 70, 140, 14, 61, "#ffffff", 0.92)],
    ],
  };
};
