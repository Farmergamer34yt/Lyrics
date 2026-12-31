// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Hit the beat: more colors, note shapes, roads, hits, letterings, and ready-made skins
// Saved settings hold the number of a choice, so new ones always go to the end of their list
Fest.LOOKS.push(
  ["Toy box", ["#ff4d4d", "#ffb300", "#33c759", "#2f9bff", "#b45cff"], "#fff6c9"],
  ["Casino", ["#e5383b", "#f5f3ea", "#e5383b", "#f5f3ea", "#e5383b"], "#ffd34d"],
  ["Deep sea", ["#38f2d0", "#2bb3ff", "#ff8f70", "#7b8cff", "#c9fff2"], "#fff1a8"],
  ["Lava", ["#ff2a00", "#ff6a00", "#ffc400", "#ff6a00", "#ff2a00"], "#ffffff"],
  ["Outer space", ["#8f7bff", "#ff7bd5", "#5ff0ff", "#ffd27a", "#b6ff8a"], "#ffffff"],
  ["Autumn", ["#d1495b", "#edae49", "#8fb339", "#e07a3f", "#b5651d"], "#fff0c9"],
  ["Mint chocolate", ["#7ef2c6", "#b98a68", "#d9ffef", "#8f6248", "#4fd6a5"], "#fff7e6"],
  ["Grape soda", ["#c77dff", "#7b2ff7", "#ff9ff3", "#5f6bff", "#e0aaff"], "#eaff8f"],
  ["Sunset", ["#ff5e5b", "#ff9166", "#ffd166", "#f25f9b", "#9b5de5"], "#fff3d6"],
  ["Lime and pink", ["#b6ff3b", "#ff4fa3", "#b6ff3b", "#ff4fa3", "#b6ff3b"], "#ffffff"],
  ["Aurora", ["#5cffb1", "#3ad6ff", "#a58bff", "#ff8bd1", "#c8ff8b"], "#ffffff"],
  ["Peach", ["#ffb199", "#ff8c69", "#ffe0b8", "#ff9eb5", "#ffcf8f"], "#ffffff"],
  ["Comic book", ["#ff2e2e", "#ffe600", "#19a7ff", "#ff7a00", "#1fd15c"], "#ffffff"],
  ["Chalk", ["#ffd0d0", "#fff2b0", "#c8f7d0", "#c2e4ff", "#e6d4ff"], "#ffffff"],
  ["Gold and black", ["#ffcf40", "#8c8576", "#ffcf40", "#8c8576", "#ffcf40"], "#ffffff"],
  ["Traffic lights", ["#ff3b30", "#ff9500", "#ffcc00", "#a4de02", "#34c759"], "#eef3ff"],
);
Fest.LOOKS.push(["After closing", ["#e8e2d2", "#ff3f5e", "#ffb13d", "#ff3f5e", "#e8e2d2"], "#ff3f5e"]);
Fest.OPT.look = Fest.LOOKS.map((q) => q[0]);

// ----- shapes, on a picture of 240 by 124 with the middle at 120, 54
{
  const line = (p) => (c, y) => (c.beginPath(), p.forEach(([a, b], i) => (i ? c.lineTo(a, b + y) : c.moveTo(a, b + y))), c.closePath()),
    round = (n, rx, ry, turn = 0) =>
      [...Array(n)].map((_, i) => [120 + rx * Math.cos((i / n) * 6.2832 + turn), 54 + ry * Math.sin((i / n) * 6.2832 + turn)]),
    more = {
      Arrows: line([
        [120, 8],
        [206, 60],
        [158, 60],
        [158, 98],
        [82, 98],
        [82, 60],
        [34, 60],
      ]),
      Hexagons: line(round(6, 88, 45)),
      Drops: (c, y) => (
        c.beginPath(),
        c.moveTo(120, 2 + y),
        c.bezierCurveTo(140, 30 + y, 178, 48 + y, 178, 70 + y),
        c.bezierCurveTo(178, 92 + y, 150, 102 + y, 120, 102 + y),
        c.bezierCurveTo(90, 102 + y, 62, 92 + y, 62, 70 + y),
        c.bezierCurveTo(62, 48 + y, 100, 30 + y, 120, 2 + y),
        c.closePath()
      ),
      Moons: (c, y) => (
        c.beginPath(),
        c.moveTo(150, 8 + y),
        c.bezierCurveTo(74, -2 + y, 40, 46 + y, 62, 78 + y),
        c.bezierCurveTo(84, 108 + y, 150, 110 + y, 186, 82 + y),
        c.bezierCurveTo(130, 86 + y, 100, 44 + y, 150, 8 + y),
        c.closePath()
      ),
      Bolts: line([
        [140, 2],
        [58, 58],
        [108, 58],
        [88, 104],
        [186, 42],
        [130, 42],
        [168, 2],
      ]),
      Flowers: (c, y) => {
        c.beginPath();
        for (let i = 0; i <= 72; i++) {
          const a = (i / 72) * 6.2832,
            r = 0.78 + 0.22 * Math.cos(a * 6);
          c.lineTo(120 + 84 * r * Math.cos(a), 54 + 48 * r * Math.sin(a) + y);
        }
        c.closePath();
      },
      Crowns: line([
        [40, 92],
        [28, 22],
        [76, 52],
        [120, 4],
        [164, 52],
        [212, 22],
        [200, 92],
      ]),
      Clouds: (c, y) => (
        c.beginPath(),
        c.moveTo(62, 92 + y),
        c.bezierCurveTo(16, 92 + y, 20, 46 + y, 62, 50 + y),
        c.bezierCurveTo(62, 10 + y, 122, 0 + y, 138, 32 + y),
        c.bezierCurveTo(166, 14 + y, 196, 30 + y, 188, 54 + y),
        c.bezierCurveTo(222, 54 + y, 220, 92 + y, 184, 92 + y),
        c.closePath()
      ),
      Shields: (c, y) => (
        c.beginPath(),
        c.moveTo(44, 14 + y),
        c.quadraticCurveTo(120, 24 + y, 196, 14 + y),
        c.bezierCurveTo(200, 62 + y, 164, 92 + y, 120, 104 + y),
        c.bezierCurveTo(76, 92 + y, 40, 62 + y, 44, 14 + y),
        c.closePath()
      ),
      Tickets: (c, y) => (
        c.beginPath(),
        c.moveTo(26, 22 + y),
        c.lineTo(214, 22 + y),
        c.lineTo(214, 42 + y),
        c.arc(214, 55 + y, 13, -1.5708, 1.5708, !0),
        c.lineTo(214, 88 + y),
        c.lineTo(26, 88 + y),
        c.lineTo(26, 68 + y),
        c.arc(26, 55 + y, 13, 1.5708, -1.5708, !0),
        c.closePath()
      ),
      "Piano keys": (c, y) => (c.beginPath(), c.roundRect(64, 0 + y, 112, 102, [6, 6, 16, 16])),
      Fish: (c, y) => (
        c.beginPath(),
        c.moveTo(24, 18 + y),
        c.quadraticCurveTo(56, 34 + y, 74, 46 + y),
        c.bezierCurveTo(110, 6 + y, 188, 8 + y, 216, 54 + y),
        c.bezierCurveTo(188, 100 + y, 110, 102 + y, 74, 62 + y),
        c.quadraticCurveTo(56, 74 + y, 24, 90 + y),
        c.quadraticCurveTo(44, 54 + y, 24, 18 + y),
        c.closePath()
      ),
      Waves: line(
        [...Array(21)]
          .map((_, i) => [24 + i * 9.6, 34 + 14 * Math.sin((i / 20) * 9.42)])
          .concat([...Array(21)].map((_, i) => [216 - i * 9.6, 74 + 14 * Math.sin(((20 - i) / 20) * 9.42)])),
      ),
    };
  for (const n in more) (Fest.OPT.shape.push(n), Fest.SHAPES.push(more[n]));
}

// ----- roads. base: the color of the ground, lines: [color, how strong] between the lanes, lanes: the tint of every lane,
// paint: what lies on the ground (once), run: what comes towards you with the beat
Fest.GROUND = {};
{
  // tools a painter gets: c, n (lanes), at(l, z) with l from -n/2 to n/2 and z from 0 (far) to 1 (near): a spot on the screen, wide(z): a lane there
  const ground = (name, g) => (Fest.OPT.road.push(name), (Fest.GROUND[Fest.OPT.road.length - 1] = g)),
    rnd = (i) => Math.abs(Math.sin(i * 127.1 + 311.7) * 43758.5453) % 1;
  ground("Lava", {
    base: "#1c0a08",
    lines: ["#ff5a1f", 0.7],
    paint({ c, n, at, wide }) {
      c.lineCap = "round";
      for (let i = 0; i < 46; i++) {
        let l = (rnd(i) - 0.5) * n * 0.96,
          z = rnd(i + 50) * 0.9;
        const pts = [at(l, z)];
        for (let j = 0; j < 4; j++)
          pts.push(
            at((l = Math.max(-n / 2, Math.min(n / 2, l + (rnd(i * 9 + j) - 0.5) * 0.9))), Math.min(1, (z += 0.02 + rnd(i * 7 + j) * 0.05))),
          );
        for (const [w, col] of [
          [0.13, "rgba(255,60,0,.22)"],
          [0.04, "#ff7a1f"],
          [0.014, "#ffe08a"],
        ])
          ((c.lineWidth = wide(z) * w),
            (c.strokeStyle = col),
            c.beginPath(),
            pts.forEach((p, j) => (j ? c.lineTo(...p) : c.moveTo(...p))),
            c.stroke());
      }
    },
  });
  ground("Water", {
    base: "#06304a",
    lanes: (l) => (l & 1 ? ["#4fd8ff", 0.12] : ["#1fa5d8", 0.2]),
    lines: ["#c9f6ff", 0.26],
    run: { step: 0.5, waves: "#c9f6ff", al: 0.34 },
  });
  ground("Galaxy", {
    base: "#070414",
    lines: ["#b9a8ff", 0.24],
    paint({ c, n, at, wide }) {
      for (const [l, z, r, col] of [
        [-1.2, 0.3, 1.5, "rgba(150,70,255,.3)"],
        [1.1, 0.5, 1.4, "rgba(255,80,190,.24)"],
        [-0.4, 0.75, 1.7, "rgba(50,130,255,.24)"],
      ]) {
        const [x, y] = at(l, z),
          R = wide(z) * r,
          f = c.createRadialGradient(x, y, 0, x, y, R);
        (f.addColorStop(0, col), f.addColorStop(1, "rgba(0,0,0,0)"), (c.fillStyle = f), c.fillRect(x - R, y - R, R * 2, R * 2));
      }
      for (let i = 0; i < 150; i++) {
        const z = rnd(i + 9) ** 0.7,
          [x, y] = at((rnd(i) - 0.5) * n, z),
          r = wide(z) * (0.006 + rnd(i + 3) * 0.014);
        c.fillStyle = `rgba(255,255,255,${0.35 + rnd(i + 5) * 0.6})`;
        c.fillRect(x - r, y - r, r * 2, r * 2);
      }
    },
  });
  ground("Rainbow", {
    base: "#140c22",
    lanes: (l, n) => [["#ff4a5e", "#ffb02e", "#4ade80", "#38bdf8", "#a78bfa"][Math.round((l / Math.max(1, n - 1)) * 4)], 0.5],
    lines: ["#ffffff", 0.5],
    run: { step: 1, bars: "#ffffff", al: 0.1 },
  });
  ground("Blackboard", {
    base: "#17352b",
    lines: ["#eafff4", 0.5],
    paint({ c, n, at, wide }) {
      for (let i = 0; i < 70; i++) {
        const z = rnd(i + 20),
          l = (rnd(i) - 0.5) * n,
          [x, y] = at(l, z),
          [x2] = at(Math.min(n / 2, l + 0.3 + rnd(i + 4)), z);
        c.fillStyle = `rgba(235,255,246,${0.02 + rnd(i + 7) * 0.05})`;
        c.fillRect(x, y, x2 - x, Math.max(1, wide(z) * 0.09));
      }
      c.strokeStyle = "rgba(240,255,248,.34)";
      c.lineCap = "round";
      for (let i = 0; i < 11; i++) {
        const z = 0.12 + i * 0.08,
          [x, y] = at((rnd(i * 3 + 1) - 0.5) * (n - 1), z),
          r = wide(z) * 0.16;
        c.lineWidth = Math.max(1, wide(z) * 0.022);
        c.beginPath();
        if (i % 3 === 0) c.ellipse(x, y, r, r * 0.55, 0, 0, 5.9);
        else if (i % 3 === 1)
          (c.moveTo(x - r, y - r * 0.5), c.lineTo(x + r, y + r * 0.5), c.moveTo(x + r, y - r * 0.5), c.lineTo(x - r, y + r * 0.5));
        else (c.moveTo(x - r, y + r * 0.4), c.lineTo(x, y - r * 0.6), c.lineTo(x + r, y + r * 0.4), c.closePath());
        c.stroke();
      }
    },
  });
  ground("Red carpet", {
    base: "#6d0f1f",
    lanes: (l) => ["#ff4d5e", l & 1 ? 0.08 : 0.16],
    lines: ["#ffd88a", 0.34],
    run: { step: 2, bars: "#000000", al: 0.12 },
  });
  ground("Circuit board", {
    base: "#052018",
    lines: ["#2ee6a6", 0.4],
    paint({ c, n, at, wide }) {
      c.lineJoin = "round";
      for (let i = 0; i < 34; i++) {
        const z = rnd(i) * 0.86,
          l = (rnd(i + 30) - 0.5) * (n - 0.6),
          d = (rnd(i + 60) - 0.5) * 1.1,
          m = z + 0.05 + rnd(i + 90) * 0.06,
          e = Math.min(1, m + 0.03 + rnd(i + 5) * 0.09),
          L = Math.max(-n / 2 + 0.1, Math.min(n / 2 - 0.1, l + d));
        c.strokeStyle = `rgba(66,240,176,${0.25 + rnd(i + 11) * 0.35})`;
        c.lineWidth = Math.max(1, wide(m) * 0.022);
        (c.beginPath(),
          c.moveTo(...at(l, z)),
          c.lineTo(...at(l, m)),
          c.lineTo(...at(L, Math.min(1, m + 0.02))),
          c.lineTo(...at(L, e)),
          c.stroke());
        const [x, y] = at(L, e);
        c.fillStyle = "#ffd98a";
        (c.beginPath(), c.ellipse(x, y, wide(e) * 0.045, wide(e) * 0.026, 0, 0, 6.2832), c.fill());
      }
    },
    run: { step: 1, dots: "#7ff0c0", al: 0.85 },
  });
  ground("Beach", {
    base: "#c79a5b",
    lanes: (l) => ["#ffe7b0", l & 1 ? 0.28 : 0.4],
    lines: ["#8a6233", 0.5],
    paint({ c, n, at, wide }) {
      for (let i = 0; i < 420; i++) {
        const z = rnd(i + 2),
          [x, y] = at((rnd(i) - 0.5) * n, z),
          r = Math.max(0.6, wide(z) * 0.012);
        c.fillStyle = rnd(i + 6) > 0.5 ? "rgba(120,80,36,.4)" : "rgba(255,248,220,.5)";
        c.fillRect(x, y, r * 2, r);
      }
    },
  });
  ground("Runway", {
    base: "#20242e",
    lines: ["#ffffff", 0.16],
    run: { step: 1, chevrons: "#ffd23f", al: 0.36 },
  });
  ground("Glass", {
    base: "#8fb8d8",
    thin: 0.26,
    lanes: (l) => ["#ffffff", l & 1 ? 0.05 : 0.13],
    lines: ["#ffffff", 0.5],
    paint({ c, n, at }) {
      for (const [a, b] of [
        [-0.42, 0.5],
        [0.12, 0.24],
        [0.5, 0.12],
      ]) {
        c.fillStyle = "rgba(255,255,255,.09)";
        (c.beginPath(), c.moveTo(...at(a * n, 0)), c.lineTo(...at(Math.min(0.5, a + b) * n, 0)));
        (c.lineTo(...at(Math.max(-0.5, a + b - 0.35) * n, 1)), c.lineTo(...at(Math.max(-0.5, a - 0.35) * n, 1)), c.fill());
      }
    },
  });
  ground("Piano", {
    base: "#f3efe6",
    thin: 0.9,
    lines: ["#1a1720", 0.75],
    lanes: () => ["#d9d2c4", 0.2],
    run: { step: 0.5, keys: "#17141c", al: 0.9 },
  });
  ground("Snow", {
    base: "#aebfd6",
    lanes: (l) => ["#ffffff", l & 1 ? 0.35 : 0.5],
    lines: ["#7f94b5", 0.5],
    paint({ c, n, at, wide }) {
      for (let i = 0; i < 260; i++) {
        const z = rnd(i + 2),
          [x, y] = at((rnd(i) - 0.5) * n, z);
        c.fillStyle = "rgba(255,255,255,.8)";
        (c.beginPath(), c.ellipse(x, y, Math.max(0.6, wide(z) * 0.018), Math.max(0.5, wide(z) * 0.011), 0, 0, 6.2832), c.fill());
      }
    },
  });
}

// ----- hits. many: how many bits fly (times), spread, up: slowest and what may come on top, fall, life, kind of bit
Fest.HITS = {
  8: { many: 1.1, spread: 4, up: [1.6, 3.4], fall: 7, life: 0.5, bit: "star" }, // stars
  9: { many: 0.8, spread: 1.6, up: [1, 2], fall: -1.8, life: 0.9, bit: "bubble" }, // bubbles
  10: { many: 0.9, spread: 4.4, up: [2.4, 4], fall: 12, life: 0.7, bit: "solid" }, // pieces of the notes
  11: { many: 0.5, spread: 1, up: [1, 1], fall: 0, life: 0.28, bit: "bolt" }, // lightning
  12: { many: 2, spread: 7, up: [-1, 7], fall: 3, life: 0.6, bit: "spark" }, // fireworks
  13: { many: 1.2, spread: 3.4, up: [2, 4], fall: 9, life: 0.5, bit: "pixel" }, // pixels
  14: { many: 0.9, spread: 2.2, up: [1.4, 1.6], fall: 1.4, life: 1.1, bit: "flake" }, // snow
  15: { many: 0, bit: "wave" }, // a wave through the road
};
Fest.OPT.fxs.push("Stars", "Bubbles", "Pieces", "Lightning", "Fireworks", "Pixels", "Snow", "Shock wave");
Fest.FONTS.push("LX Scifi", "LX Western", "LX Groovy", "LX Disco", "LX Stencil", "LX Blackletter", "LX Marker", "LX Deco");
Fest.OPT.font.push("Space", "Western", "Groovy", "Disco", "Stencil", "Old print", "Marker", "Theater");

// ----- three dimensions, and what else can be chosen about the look (see beat-3d.js)
Object.assign(Fest.OPT, {
  solid: ["Flat", ...Solid.LIST.map((q) => q[0])],
  spin: ["Still", "Slowly", "Quickly", "On the beat"],
  hop: ["Off", "On"],
  view: ["Normal", "Low", "From above", "From the left", "From the right", "Drifting"],
  path: ["Straight", "Long bends", "Hairpins", "Hills", "Roller coaster", "Corkscrew", "Floating"],
  stage: ["Nothing", ...Fest.STAGES.list.slice(1).map((q) => q.n)],
  pads: ["Rings", "3D buttons", "Drum heads", "Light bars", "Targets", "Hidden"],
  tail: ["Ribbon", "Wave", "Lightning", "Chain", "Rainbow", "Dots"],
  heat: ["Nothing", "Burning rails", "Rising lights", "Speed lines"],
  glasses: ["Off", "Red and cyan"],
  fresh: ["Keep mine", "A new one for every song"],
  twist: ["None", "Drifting notes", "Notes that switch lanes", "Growing notes", "Blinking notes"],
  tick: ["Off", "Click", "Clap", "Drum", "Chime"],
});
Fest.LOOK.push("solid", "spin", "hop", "view", "path", "stage", "pads", "tail", "heat", "bend");
// how all of these start. A ready-made skin sets them back first
Fest.EXTRA = { solid: 0, spin: 1, hop: 0, view: 0, path: 0, stage: 0, pads: 0, tail: 0, heat: 1 };
Fest.wear = (o, i) => Object.assign(o, { shape: 0, road: 0, look: 0, fxs: 0, font: 0, bend: 100 }, Fest.EXTRA, Fest.SKINS[i][1]);
{
  // names instead of numbers, so this list can be read
  const at = (k, v) => {
      const i = Fest.OPT[k].indexOf(v);
      if (i < 0) throw Error(`Hit the beat: no "${v}" in ${k}`);
      return i;
    },
    skin = (name, s) => Fest.SKINS.push([name, Object.fromEntries(Object.entries(s).map(([k, v]) => [k, at(k, v)]))]);
  // with bodies
  skin("Toy box", {
    solid: "Cubes",
    road: "Candy stripes",
    look: "Toy box",
    stage: "Dancing blocks",
    pads: "3D buttons",
    fxs: "Pieces",
    font: "Bubble",
  });
  skin("Diamond run", {
    solid: "Cut gems",
    spin: "Quickly",
    road: "Black",
    look: "Ice",
    stage: "Pillars of light",
    pads: "Light bars",
    fxs: "Stars",
    tail: "Dots",
    font: "Theater",
  });
  skin("Donut shop", {
    solid: "Donuts",
    road: "Candy stripes",
    look: "Candy",
    stage: "Candy canes",
    pads: "Targets",
    fxs: "Confetti",
    font: "Bubble",
  });
  skin("Casino", {
    solid: "Dice",
    spin: "On the beat",
    road: "Red carpet",
    look: "Casino",
    stage: "Arches",
    pads: "Targets",
    fxs: "Fireworks",
    font: "Theater",
  });
  skin("Space trip", {
    solid: "Planets",
    road: "Galaxy",
    look: "Outer space",
    stage: "Outer space",
    path: "Floating",
    pads: "Light bars",
    fxs: "Stars",
    tail: "Rainbow",
    font: "Space",
  });
  skin("Rocket launch", {
    solid: "Rockets",
    spin: "Quickly",
    road: "Runway",
    look: "Sunset",
    stage: "Pillars of light",
    view: "Low",
    pads: "Targets",
    fxs: "Flames",
    font: "Space",
    heat: "Speed lines",
  });
  skin("Crystal cave", {
    solid: "Crystals",
    road: "Clear",
    look: "Aurora",
    stage: "Crystals",
    pads: "Light bars",
    fxs: "Pieces",
    tail: "Lightning",
    font: "Neon",
  });
  skin("Rubber ducks", {
    solid: "Rubber ducks",
    hop: "On",
    road: "Water",
    look: "Toy box",
    path: "Hills",
    pads: "Rings",
    fxs: "Bubbles",
    tail: "Wave",
    font: "Bubble",
  });
  skin("Cat street", {
    solid: "Cats",
    hop: "On",
    road: "Checkers",
    look: "Pastel stage",
    stage: "City",
    pads: "3D buttons",
    fxs: "Little hearts",
    font: "Marker",
  });
  skin("Stadium", {
    solid: "Drums",
    spin: "Still",
    road: "LED floor",
    look: "Rock",
    stage: "Speaker towers",
    pads: "Drum heads",
    fxs: "Fireworks",
    font: "Block",
  });
  skin("Treasure", {
    solid: "Coins",
    spin: "Quickly",
    road: "Beach",
    look: "Gold",
    stage: "Forest",
    pads: "Targets",
    fxs: "Stars",
    tail: "Chain",
    font: "Western",
  });
  skin("Enchanted forest", {
    solid: "Hearts",
    road: "Blossoms",
    look: "Forest",
    stage: "Forest",
    path: "Long bends",
    pads: "Rings",
    fxs: "Little hearts",
    font: "Groovy",
  });
  skin("Roller coaster", {
    solid: "Balls",
    spin: "Quickly",
    road: "Rainbow",
    look: "Neon",
    path: "Roller coaster",
    stage: "Arches",
    pads: "3D buttons",
    fxs: "Shock wave",
    font: "Comic",
    heat: "Speed lines",
  });
  skin("Night city", {
    solid: "Cubes",
    road: "Neon grid",
    look: "Synthwave",
    stage: "City",
    pads: "Light bars",
    fxs: "Pieces",
    tail: "Lightning",
    font: "Neon",
  });
  skin("Warp tunnel", {
    solid: "Stars",
    spin: "Quickly",
    road: "Clear",
    look: "Cyber",
    stage: "Tunnel",
    path: "Corkscrew",
    pads: "Light bars",
    fxs: "Shock wave",
    tail: "Rainbow",
    font: "Space",
    heat: "Speed lines",
  });
  skin("Sound check", {
    solid: "Speakers",
    spin: "Still",
    road: "Black",
    look: "Grape soda",
    stage: "Speaker towers",
    pads: "3D buttons",
    fxs: "Rings",
    font: "Stencil",
  });
  skin("Pyramid run", {
    solid: "Pyramids",
    road: "Beach",
    look: "Sunset",
    stage: "Pillars of light",
    path: "Hills",
    pads: "Targets",
    fxs: "Flames",
    font: "Old print",
  });
  // flat ones
  skin("Lava", { shape: "Hexagons", road: "Lava", look: "Lava", pads: "Targets", fxs: "Flames", font: "Brush" });
  skin("Aquarium", { shape: "Fish", road: "Water", look: "Deep sea", fxs: "Bubbles", tail: "Wave", font: "Groovy" });
  skin("Galaxy", { shape: "Moons", road: "Galaxy", look: "Outer space", stage: "Outer space", fxs: "Stars", font: "Space" });
  skin("Comic book", {
    shape: "Bolts",
    road: "Rainbow",
    look: "Comic book",
    pads: "3D buttons",
    fxs: "Lightning",
    tail: "Lightning",
    font: "Comic",
  });
  skin("Classroom", { shape: "Clouds", road: "Blackboard", look: "Chalk", fxs: "Pixels", font: "Marker" });
  skin("Circuit", {
    shape: "Hexagons",
    road: "Circuit board",
    look: "Aurora",
    pads: "Light bars",
    fxs: "Lightning",
    tail: "Dots",
    font: "Stencil",
  });
  skin("Premiere", {
    shape: "Tickets",
    road: "Red carpet",
    look: "Gold and black",
    stage: "Pillars of light",
    fxs: "Fireworks",
    font: "Theater",
  });
  skin("Grand piano", {
    shape: "Piano keys",
    road: "Piano",
    look: "Grape soda",
    pads: "3D buttons",
    fxs: "Music notes",
    font: "Old print",
  });
  skin("Flower field", { shape: "Flowers", road: "Blossoms", look: "Peach", stage: "Forest", fxs: "Little hearts", font: "Groovy" });
  skin("Winter", { shape: "Flowers", road: "Snow", look: "Deep sea", stage: "Forest", fxs: "Snow", font: "Marker" });
  skin("King of the hill", { shape: "Crowns", road: "Red carpet", look: "Royal", path: "Hills", fxs: "Fireworks", font: "Old print" });
  skin("Disco", {
    shape: "Waves",
    road: "LED floor",
    look: "Lime and pink",
    stage: "Dancing blocks",
    pads: "Targets",
    fxs: "Rings",
    tail: "Rainbow",
    font: "Disco",
  });
  skin("Rain", { shape: "Drops", road: "Glass", look: "Ice", fxs: "Bubbles", tail: "Dots", font: "Rounded" });
  skin("Arrow storm", {
    shape: "Arrows",
    road: "Runway",
    look: "Traffic lights",
    pads: "3D buttons",
    fxs: "Pixels",
    font: "Stencil",
    heat: "Speed lines",
  });
  skin("Knight", { shape: "Shields", road: "Checkers", look: "Royal", stage: "Arches", pads: "Targets", fxs: "Sparks", font: "Old print" });
  skin("After closing", {
    shape: "Bars",
    road: "Checkers",
    look: "After closing",
    stage: "Nothing",
    pads: "Targets",
    fxs: "Flames",
    tail: "Lightning",
    font: "Western",
  });
}
