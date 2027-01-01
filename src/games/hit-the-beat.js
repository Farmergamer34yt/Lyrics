// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Game: Hit the beat. Five lanes, holds, chords, overdrive, skins
// ---------- Hit the beat: a five-lane highway for every song ----------
// The notes come from the song itself: SYNC keeps what the Mac heard (drums, bass, lead, voice) and where the words are, BEAT finds the
// beat and CHART puts the notes on the lanes. A song that was heard before has all its notes from the start; the first time they are made
// a few seconds ahead, from how the song has gone so far.
// The looks of the game: colors, skins, shapes, roads. Mods add to these lists (see mods/add.js), so they stand outside of the game itself
var Fest = {
  PICS: {}, // shapes that are a picture, by their number in the list of shapes
  ROADS: {}, // roads that are a picture or painted by a mod, by their number in the list of roads
};
Fest.LOOKS = [
  ["Neon", ["#ff4a8f", "#ffb02e", "#2ee6a6", "#3aa5ff", "#a86cff"], "#ffc22e"],
  ["Rock", ["#27c93f", "#ff3b4e", "#ffd60a", "#2f8bff", "#ff8a1f"], "#eef3ff"],
  ["Color-blind safe", ["#e69f00", "#56b4e9", "#f0e442", "#0072b2", "#d55e9b"], "#eef3ff"],
  ["Candy", ["#ff7ab8", "#ffd1e8", "#8fe3ff", "#c6a4ff", "#fff08a"], "#ffffff"],
  ["Ice", ["#9be7ff", "#5cc8ff", "#e6fbff", "#4f9dff", "#b7c9ff"], "#fff4c2"],
  ["Ember", ["#ff3d2e", "#ff7a1f", "#ffb319", "#ff5a5f", "#c81d4b"], "#fff1b8"],
  ["Forest", ["#7ddf64", "#2fbf71", "#d4e157", "#1fa187", "#9ccc3c"], "#ffe082"],
  ["Synthwave", ["#ff2e97", "#ff8f3f", "#f9f871", "#22d3ee", "#8b5cf6"], "#f5f3ff"],
  ["Gold", ["#ffd34d", "#f0b429", "#fff0b3", "#d99a1c", "#ffe08a"], "#ffffff"],
  ["Black and white", ["#ffffff", "#b9b9c6", "#ffffff", "#b9b9c6", "#ffffff"], "#ffd34d"],
  ["My colors", null, null],
  ["Comeback", ["#ff2d6f", "#ffffff", "#ff2d6f", "#b8b4c8", "#ffd23a"], "#ffe9f2"],
  ["Pastel stage", ["#ffb3d1", "#bfe3ff", "#fff0a8", "#c9f2c7", "#d9c6ff"], "#ffffff"],
  ["Cyber", ["#3af0ff", "#8a4dff", "#c8ff3a", "#ff3ad0", "#4d7bff"], "#eafcff"],
  ["Royal", ["#ffd27a", "#d63a5a", "#fff3dc", "#8a5cff", "#e8a23a"], "#fff8e6"],
  ["Cherry blossom", ["#ff9ec2", "#ffd1e2", "#ff6f9f", "#c9e8b8", "#ffc4a8"], "#fff6fa"],
];
// ready-made skins: everything about the look in one go
Fest.SKINS = [
  ["Classic", { shape: 0, road: 0, look: 0, fxs: 0, font: 0 }],
  ["Garage", { shape: 1, road: 3, look: 1, fxs: 3, font: 8 }],
  ["Arcade", { shape: 6, road: 4, look: 7, fxs: 4, font: 2 }],
  ["Synthwave", { shape: 7, road: 2, look: 7, fxs: 2, font: 6 }],
  ["Candy", { shape: 9, road: 7, look: 3, fxs: 4, font: 3 }],
  ["Vinyl", { shape: 8, road: 5, look: 5, fxs: 5, font: 4 }],
  ["Ice", { shape: 3, road: 6, look: 4, fxs: 1, font: 0 }],
  ["Gold", { shape: 5, road: 5, look: 8, fxs: 1, font: 4 }],
  ["Haunted", { shape: 2, road: 1, look: 6, fxs: 3, font: 5 }],
  ["Bare", { shape: 7, road: 1, look: 9, fxs: 6, font: 0 }],
  ["Comeback", { shape: 10, road: 8, look: 11, fxs: 4, font: 8 }],
  ["Light sticks", { shape: 10, road: 9, look: 12, fxs: 7, font: 3 }],
  ["Photocards", { shape: 11, road: 7, look: 12, fxs: 7, font: 3 }],
  ["Cyber", { shape: 7, road: 8, look: 13, fxs: 2, font: 6 }],
  ["Royal", { shape: 3, road: 5, look: 14, fxs: 1, font: 4 }],
  ["Cherry blossom", { shape: 9, road: 9, look: 15, fxs: 7, font: 0 }],
];
Fest.LOOK = "shape road look fxs font verdict words beats numbers crowd map lyrics themes size wide slope height dark dim".split(" "); // what a saved look holds
// the themes for the words (a chat, a jukebox): on a screen above the road, or not at all. The show asks here
Fest.ways = 0;
Fest.show = (v) => v === Fest.ways || ((Fest.ways = v), (Ways.small = v === 1), window.dispatchEvent(new Event("fest-ways")));
Fest.FONTS = ["", "Bangers", "Pixelify Sans", "Lilita One", "Righteous", "Creepster", "Tilt Neon", "Knewave", "Bungee"];
// the choices in the settings: what they are called there
Fest.OPT = {
  strum: ["Off", "On"],
  rumble: ["Off", "On"],
  strict: ["Do nothing", "Break the streak"],
  sight: ["Always in sight", "Fade out early", "Appear late"],
  fail: ["Never", "When the crowd leaves", "On the first miss"],
  order: ["As they come", "Mirrored", "Shuffled"],
  judge: ["Relaxed", "Normal", "Strict", "Razor"],
  goal: ["None", "Beat my best", "Hit 90%", "Hit 95%", "Full combo", "Five stars"],
  redo: ["Play on", "Start over"],
  look: Fest.LOOKS.map((q) => q[0]),
  shape: ["Gems", "Bars", "Orbs", "Diamonds", "Picks", "Stars", "Pixels", "Neon tubes", "Records", "Hearts", "Light sticks", "Photocards"],
  road: ["Night", "Clear", "Neon grid", "Wood", "Checkers", "Black", "Ice", "Candy stripes", "LED floor", "Blossoms"],
  fxs: ["Burst", "Sparks", "Rings", "Flames", "Confetti", "Music notes", "None", "Little hearts"],
  font: ["Rounded", "Comic", "Pixel", "Bubble", "Retro", "Spooky", "Neon", "Brush", "Block"],
  verdict: ["Words", "Milliseconds", "Both", "Off"],
  words: ["Off", "On"],
  beats: ["Off", "On"],
  numbers: ["Off", "Small", "Full"],
  crowd: ["Off", "On"],
  map: ["Off", "On"],
  lyrics: ["Hidden", "Shown"],
  themes: ["Off", "On"],
  auto: ["Off", "On"],
  meter: ["Off", "On"],
  rewind: ["Goes right on", "Counts you back in"],
  any: ["Its own key", "Any key"],
  ease: ["Myself", "The app"],
  adapt: ["Stays put", "Follows me"],
  recall: ["Stays the same", "Is remembered"],
  turns: ["Off", "On"],
};
// the shapes of the notes, on a picture of 240 by 124 with the middle at 120, 54
Fest.SHAPES = (() => {
  const poly = (c, p) => (c.beginPath(), p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))), c.closePath());
  return [
    (c, y) => (c.beginPath(), c.roundRect(24, 28 + y, 192, 52, 24)),
    (c, y) => (c.beginPath(), c.roundRect(12, 36 + y, 216, 36, 7)),
    (c, y) => (c.beginPath(), c.ellipse(120, 54 + y, 54, 40, 0, 0, 6.2832)),
    (c, y) =>
      poly(c, [
        [120, 10 + y],
        [204, 54 + y],
        [120, 98 + y],
        [36, 54 + y],
      ]),
    (c, y) => {
      c.beginPath();
      c.moveTo(54, 24 + y);
      c.quadraticCurveTo(120, 2 + y, 186, 24 + y);
      c.quadraticCurveTo(202, 40 + y, 176, 66 + y);
      c.quadraticCurveTo(146, 100 + y, 120, 102 + y);
      c.quadraticCurveTo(94, 100 + y, 64, 66 + y);
      c.quadraticCurveTo(38, 40 + y, 54, 24 + y);
      c.closePath();
    },
    (c, y) =>
      poly(
        c,
        [...Array(10)].map((_, i) => [
          120 + Math.sin((i * Math.PI) / 5) * (i % 2 ? 31 : 72),
          58 + y - Math.cos((i * Math.PI) / 5) * (i % 2 ? 21 : 50),
        ]),
      ),
    (c, y) =>
      poly(
        c,
        [
          [48, 24],
          [192, 24],
          [192, 36],
          [204, 36],
          [204, 72],
          [192, 72],
          [192, 84],
          [48, 84],
          [48, 72],
          [36, 72],
          [36, 36],
          [48, 36],
        ].map(([a, b]) => [a, b + y]),
      ),
    (c, y) => (c.beginPath(), c.roundRect(28, 32 + y, 184, 44, 22)),
    (c, y) => (c.beginPath(), c.ellipse(120, 54 + y, 74, 42, 0, 0, 6.2832)),
    (c, y) => {
      c.beginPath();
      c.moveTo(120, 100 + y);
      c.bezierCurveTo(20, 56 + y, 48, 4 + y, 90, 10 + y);
      c.bezierCurveTo(108, 13 + y, 118, 24 + y, 120, 32 + y);
      c.bezierCurveTo(122, 24 + y, 132, 13 + y, 150, 10 + y);
      c.bezierCurveTo(192, 4 + y, 220, 56 + y, 120, 100 + y);
      c.closePath();
    },
    (c, y) => (
      c.beginPath(),
      c.moveTo(174, 42 + y),
      c.ellipse(120, 42 + y, 54, 36, 0, 0.6, 2.54),
      c.lineTo(98, 100 + y),
      c.lineTo(142, 100 + y),
      c.lineTo(164, 62 + y),
      c.ellipse(120, 42 + y, 54, 36, 0, 0.6, 6.88),
      c.closePath()
    ),
    (c, y) => (c.beginPath(), c.roundRect(60, 6 + y, 120, 94, 14)),
  ];
})();
// `seat` is only there when several people play side by side: games/players.js makes one of these for each of them and hands on their keys
var makeFest = (root, S, X, seat) => {
  const LS = "lyr_fest",
    LEAD = 0.05, // synced words are shown this much before they are sung
    clamp = (v, a, b) => Math.min(b, Math.max(a, v)),
    // what can be pressed, and what for. Keys are KeyboardEvent codes; on a controller b3 is its fourth button and a1- its second stick pushed up
    ACTS = [
      ["l0", "Lane 1"],
      ["l1", "Lane 2"],
      ["l2", "Lane 3"],
      ["l3", "Lane 4"],
      ["l4", "Lane 5"],
      ["od", "Overdrive"],
      ["pause", "Pause"],
      ["again", "Restart (hold)"],
      ["s0", "Strum"],
      ["s1", "Strum, other way"],
    ],
    lanes = (l, more) => Object.assign(Object.fromEntries(l.map((c, i) => ["l" + i, c])), more),
    KEYS = [
      ["KeyD", "KeyF", "KeyJ", "KeyK", "KeyL"],
      ["KeyA", "KeyS", "KeyD", "KeyF", "KeyG"],
      ["Digit1", "Digit2", "Digit3", "Digit4", "Digit5"],
    ],
    KB = lanes(KEYS[0], { od: "Space", pause: "KeyP", again: "KeyR", s0: "ArrowDown", s1: "ArrowUp" }),
    PADS = [
      ["Buttons", lanes(["b14", "b15", "b2", "b3", "b1"], { od: "b7", pause: "b9", again: "b8", s0: "b13", s1: "b12" }), 0],
      ["Shoulders", lanes(["b6", "b4", "b5", "b7", "b0"], { od: "b3", pause: "b9", again: "b8", s0: "b13", s1: "b12" }), 0],
      ["Guitar", lanes(["b0", "b1", "b3", "b2", "b4"], { od: "b8", pause: "b9", again: "", s0: "b13", s1: "b12" }), 1],
    ],
    LOOKS = Fest.LOOKS,
    // ready-made skins: everything about the look in one go
    SKINS = Fest.SKINS,
    LOOK = Fest.LOOK, // what a saved look holds
    FONTS = Fest.FONTS,
    LANES = { 5: [0, 1, 2, 3, 4], 4: [0, 1, 2, 3], 3: [1, 2, 3] }, // which of the five keys (and colors) are in use
    SPEED = [0.75, 1, 1.25, 1.5, 1.75, 2, 2.25, 2.5, 3],
    REACH = [2, 1.8, 1.55, 1.45, 1.35, 1.5], // seconds of notes in sight
    WINDOW = [
      [0.065, 0.11, 0.165], // how far off a hit may be: perfect, great, good
      [0.055, 0.095, 0.145],
      [0.045, 0.08, 0.125],
      [0.043, 0.075, 0.118],
      [0.04, 0.07, 0.11],
      [0.045, 0.08, 0.125],
    ],
    JUDGE = [
      [1.4, 0.85], // how much wider or narrower the windows are, and what that does to the points
      [1, 1],
      [0.75, 1.08],
      [0.5, 1.2],
    ],
    WORTH = [0, 50, 75, 100],
    GAIN = [0, 0.007, 0.011, 0.015], // what a hit does for the crowd
    LOSS = [0.022, 0.028, 0.034, 0.037, 0.04, 0.034], // and a miss, on each level
    BACK = 3, // seconds the song goes back after a pause
    LOOP = [0, 4, 8, 16], // bars
    // the choices in the settings: what they are called there
    OPT = Fest.OPT,
    // the choices that are numbers: from, to, step, how they read
    pc = (v) => v + "%",
    NUM = {
      sp: [0.5, 4, 0.05, (v) => +v.toFixed(2) + "\u00d7"],
      size: [60, 150, 5, pc],
      wide: [70, 130, 5, pc],
      slope: [0, 100, 5, (v) => (v < 20 ? "Flat" : v < 45 ? "Gentle" : v < 60 ? "Normal" : v < 85 ? "Steep" : "Very steep")],
      height: [64, 88, 1, (v) => (v < 72 ? "High" : v < 83 ? "Normal" : "Low")],
      dark: [0, 100, 5, pc],
      bend: [20, 160, 10, pc],
      dim: [0, 90, 5, pc],
      cover: [0, 60, 5, (v) => (v ? v + "%" : "Off")],
      m0: [1, 10, 1, String],
      m1: [1, 10, 1, String],
      m2: [0, 10, 1, (v) => (v ? String(v) : "None")],
      m3: [1, 4, 1, (v) => ["", "Next lane", "Two lanes", "Three lanes", "Anywhere"][v]],
      m4: [0, 10, 1, (v) => (v ? String(v) : "None")],
    },
    SAY = ["MISS", "GOOD", "GREAT", "PERFECT", "STRAY"],
    STARS = [0.04, 0.1, 0.18, 0.3, 0.48, 0.9], // shares of what a perfect player gets
    NEED = 0.25, // of the overdrive before it can start
    num = (v) => Math.round(v).toLocaleString("en-US"),
    esc = (v) => String(v).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  makeFest.skins = () => SKINS.map((q) => q[0]);
  // a picture of a skin has arrived
  seat || (Fest.again = () => ((art = null), (geo = {}), gems.clear()));
  // Everybody who plays has settings, scores and medals of their own
  const WHO = "lyr_fest_who",
    read = (k) => {
      try {
        return JSON.parse(localStorage.getItem(k) || "null");
      } catch {
        return null;
      }
    },
    write = (k, v) => {
      try {
        localStorage.setItem(k, JSON.stringify(v));
      } catch {}
    },
    who = seat
      ? { cur: seat.id, list: [{ id: seat.id, name: seat.name }] }
      : Object.assign({ cur: 0, list: [{ id: 0, name: "Player 1" }] }, read(WHO)),
    slot = () => LS + (who.cur ? "_" + who.cur : ""),
    PLAIN = () => ({
      part: 0,
      level: 1,
      sp: 1,
      cal: 0,
      best: {},
      names: {},
      medals: {},
      stat: {},
      hist: [],
      per: {},
      looks: [],
      done: {},
      strum: 0,
      rumble: 1,
      strict: 0,
      sight: 0,
      fail: 0,
      order: 0,
      judge: 1,
      goal: 0,
      redo: 0,
      look: 0,
      auto: 1,
      meter: 0,
      rewind: 1,
      any: 0,
      ease: 0,
      adapt: 0,
      recall: 0,
      turns: 0,
      lanes: 5,
      shape: 0,
      road: 0,
      fxs: 0,
      font: 0,
      verdict: 0,
      words: 1,
      beats: 1,
      numbers: 2,
      crowd: 1,
      map: 1,
      lyrics: 1,
      themes: 1,
      size: 100,
      wide: 100,
      slope: 50,
      height: 80,
      dark: 85,
      dim: 0,
      cover: 0,
      m0: 6,
      m1: 6,
      m2: 4,
      m3: 3,
      m4: 5,
      mine: ["#ff4a8f", "#ffb02e", "#2ee6a6", "#3aa5ff", "#a86cff", "#ffc22e"],
      ...Fest.EXTRA,
      bend: 100,
      glasses: 0,
      fresh: 0,
      twist: 0,
      tick: 0,
    }),
    o = {};
  const HEX = /^#[0-9a-f]{6}$/i;
  let HUE, GLOW, NL, MID, HF, KEY5; // lane colors, the color of notes that fill the overdrive; lanes in use, the middle one, half of them, their keys
  const color = () => {
    const c = LOOKS[o.look][1] || o.mine;
    KEY5 = LANES[o.lanes];
    NL = KEY5.length;
    MID = (NL - 1) / 2;
    HF = NL / 2;
    HUE = KEY5.map((i) => c[i]);
    GLOW = LOOKS[o.look][2] || o.mine[5];
  };
  // the level with sliders
  const mine = () => {
    const gap = Math.max(0.09, 0.5 * 0.83 ** (o.m1 - 1));
    Object.assign(CHART.LV[5] || (CHART.LV[5] = { name: "My level" }), {
      gap,
      many: 2 + o.m0 * 1.25,
      sub: gap > 0.4 ? 1 : gap > 0.22 ? 2 : 4,
      two: o.m2 * 0.09,
      hold: o.m4 ? 1.05 - o.m4 * 0.077 : 99,
      jump: o.m3,
      min: 0.66 - o.m0 * 0.041,
      punch: 0.9 - o.m2 * 0.017,
      on: o.m2 > 7 ? 2 : 1,
    });
  };
  const load = () => {
    Object.keys(o).forEach((k) => delete o[k]);
    Object.assign(o, PLAIN(), read(slot()) || {});
    if (!(o.v >= 2)) {
      // a new Expert came in, and the one from before is Expert+ now: its scores move along with it
      o.best = Object.fromEntries(Object.entries(o.best).map(([k, v]) => [k.replace(/\|3$/, "|4"), v]));
      o.keys && KEYS[o.keys] && (o.kb = lanes(KEYS[o.keys]));
    }
    if (!(o.v >= 3)) {
      o.speed != null && (o.sp = SPEED[o.speed] || 1);
      o.mirror && (o.order = 1);
      o.v = 3;
    }
    ["keys", "speed", "mirror"].forEach((k) => delete o[k]);
    o.kb = Object.assign({}, KB, o.kb);
    o.pad = Object.assign({}, PADS[0][1], o.pad);
    const d = PLAIN();
    for (const k in OPT) OPT[k][o[k]] == null && (o[k] = d[k]);
    for (const k in NUM) isFinite(o[k]) && o[k] != null ? (o[k] = clamp(+o[k], NUM[k][0], NUM[k][1])) : (o[k] = d[k]);
    LANES[o.lanes] || (o.lanes = 5);
    (Array.isArray(o.mine) && o.mine.length === 6 && o.mine.every((c) => HEX.test(c))) || (o.mine = d.mine);
    mine();
    seat && Object.assign(o, seat.set(o, { SKINS, PADS, KB }));
    o.level = clamp(o.level, 0, CHART.LV.length - 1);
    color();
  };
  load();
  const save = () => {
    if (seat) return; // (what is chosen for a round with others stays there)
    const k = Object.keys(o.best);
    for (let n = k.length - 600; n > 0; n--) delete o.best[k[n - 1]];
    write(slot(), o);
  };

  let les = null, // a lesson, with a clock and a band of its own
    ghost = null, // notes to look at while the look is being changed
    on = !1,
    box = null,
    ui = {},
    raf = 0,
    run = null, // this song, this part, this level
    gt = 0, // the second of the song that is in the ear right now
    at = 0, // the picture it belongs to
    playing = !1,
    watch = !1, // the Mac plays, you watch
    grid = null,
    gridOf = null,
    old = null,
    planned = 0,
    down = [0, 0, 0, 0, 0], // since when a lane is pressed
    from = [0, 0, 0, 0, 0], // who presses it: 1 key, 2 mouse, 4 gamepad
    dev = "kb", // what was used last: the names on the pads follow it
    rew = null, // the song went back a little after a pause: from where on it counts again
    lp = null, // a part of the song that is practised again and again
    lpK = 0,
    hold = 0, // since when Restart is held
    pend = null, // a strum that came a moment before its lanes
    sparks = [],
    bursts = [],
    said = null, // the last verdict
    banner = null,
    card = null;
  const songKey = () => (les ? "lesson " + les.i : S.meta && S.meta.track ? S.meta.artist + " - " + S.meta.track : ""),
    len = () => (les ? les.dur : S.dur || 0),
    lv = () => (run && run.lv != null ? run.lv : o.level), // (the level can follow the player)
    wins = () => WINDOW[lv()].map((v) => v * JUDGE[les ? 0 : o.judge][0]),
    helped = () => !!(o.any || o.ease),
    board = () =>
      (o.adapt ? "a" : o.level > 4 ? "5." + [o.m0, o.m1, o.m2, o.m3, o.m4].join(".") : o.level) +
      (o.lanes < 5 ? "x" + o.lanes : "") +
      (helped() ? "h" : ""), // scores that can be compared share a board
    lane5 = (a) => KEY5.indexOf(+a[1]),
    mult = () => Math.min(4, 1 + Math.floor(run.streak / 10)),
    reach = () => REACH[les ? 0 : o.level] / o.sp,
    bonus = () =>
      les
        ? 1
        : (1 + (o.strict ? 0.1 : 0) + (o.sight ? 0.06 : 0) + (o.cover > 29 ? 0.04 : 0) + (o.twist ? 0.05 : 0)) *
          JUDGE[o.judge][1] *
          (o.any ? 0.5 : 1) *
          (o.ease ? 0.85 : 1),
    worth = (v) => v * mult() * (run.hot > 0 ? 2 : 1) * bonus();

  // ----- time
  // how far the clock of the lyrics is ahead of the ear
  const shift = (k = songKey()) => SYNC.lat() + offsetFor(k) - SYNC.lag(k) + (S.offset || 0),
    ear = (t) => {
      if (les) return les.now(t);
      const p = SYNC.pos(songKey(), t);
      return p != null ? p - SYNC.lat() : (S.re || 0) - shift();
    },
    moment = (e) => {
      // the second of the song at which a key went down, not at which we got to hear of it
      const now = performance.now(),
        t = e && e.timeStamp > now - 250 && e.timeStamp <= now ? e.timeStamp : now;
      return gt + (playing ? (t - at) / 1000 : 0) - o.cal;
    };

  // ----- the notes
  let wordsOf = null;
  const words = () => {
    const k = songKey(),
      synced = SYNC.has(k),
      sh = shift(k) - (synced ? LEAD : 0);
    if (wordsOf && wordsOf.lines === S.lines && Math.abs(wordsOf.sh - sh) < 0.004) return wordsOf;
    const text = {},
      n = {},
      W = [];
    (S.lines || []).forEach((l) => (text[l.ln] = (text[l.ln] || "") + " " + l.words.map((w) => w.s).join(" ")));
    (S.lines || []).forEach((l) =>
      l.words.forEach((w) => {
        n[l.ln] = (n[l.ln] || 0) + 1;
        W.push({
          a: w.a - sh,
          b: w.b - sh,
          s: w.s.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "") || w.s,
          ln: l.ln,
          i: n[l.ln] - 1,
          lk: CHART.low(text[l.ln]),
          punch: !!(w.punch || w.kw),
        });
      }),
    );
    W.sort((a, b) => a.a - b.a);
    const sing = new Uint8Array(Math.ceil((S.dur || 600) * 2) + 20);
    W.forEach((w) => {
      for (let i = Math.max(0, Math.floor((w.a - 0.7) * 2)); i <= (w.b + 0.7) * 2 && i < sing.length; i++) sing[i] = 1;
    });
    return (wordsOf = {
      lines: S.lines,
      sh,
      synced,
      W,
      id: ((wordsOf && wordsOf.id) || 0) + 1,
      busy: (t) => !!sing[Math.floor(t * 2)],
    });
  };
  // how long the sound of a note goes on
  const tail = (tn) => (e, kind) => {
    if (e.w) return e.w.b - e.w.a > 0.5 ? e.w.b - e.w.a - 0.06 : 0;
    if (!tn || kind === "Drums") return 0;
    const c = kind === "Bass" ? 4 : 6,
      note = kind === "Bass" ? e.bn : e.ln,
      i0 = Math.round((e.t0 == null ? e.t : e.t0) / BEAT.H) + 3;
    if (!note) return 0;
    let i = i0,
      bad = 0,
      top = 0;
    for (; i < tn.n && i < i0 + 260 && tn.heard[i]; i++) {
      const v = tn.row[i * 9 + c] - 33,
        l = tn.row[i * 9 + 7];
      top = Math.max(top, l);
      if (Math.abs(v - note) > 1 || l < top - 14) {
        if (++bad > 3) break;
      } else bad = 0;
    }
    return (i - i0 - bad) * BEAT.H;
  };
  const known = (tn, a, b) => {
      const i = Math.max(0, Math.floor(a / BEAT.H)),
        j = Math.min(tn.n, Math.ceil(b / BEAT.H));
      let n = 0;
      for (let k = i; k < j; k++) n += tn.heard[k];
      return j > i ? n / (j - i) : 0;
    },
    heardTo = (tn, t) => {
      let i = Math.min(tn.n - 1, Math.floor((t + 0.3) / BEAT.H));
      for (; i > 0 && !tn.heard[i];) i--;
      return i * BEAT.H;
    };
  const fresh = (key) => {
    run = {
      key,
      notes: [],
      c: null,
      sig: "",
      full: !1,
      i: 0,
      score: 0,
      streak: 0,
      best: 0,
      n: [0, 0, 0, 0],
      got: 0,
      max: 0,
      od: 0,
      hot: 0,
      glow: {},
      errs: [],
      offs: [],
      clean: !lp,
      mood: 0.6, // the crowd: 0 gone, 1 wild
      strays: 0,
      solos: [],
      pace: [],
      dead: null,
      lv: o.level,
      last: [], // the last notes, for a level that follows the player
      fold: { t: -9, lane: 0, raw: 0, now: [], held: [0, 0, 0, 0, 0] },
      mix: [0, 1, 2, 3, 4].sort(() => Math.random() - 0.5),
      saved: 0,
      ods: 0,
      early: 0,
      t0: null,
      game: null,
      end: !1,
    };
    grid = old = null;
    gridOf = null;
    planned = 0;
    rew = pend = null;
    sparks = [];
    bursts = [];
  };
  // (what several players need is only worked out once)
  const once = (k, f) => (seat ? seat.room.once(k, f) : f());
  // the notes of a song, all of them when it is known, a few seconds of them when it is new
  const plan = () => {
    if (les) return;
    const T = SYNC.tune(),
      tn = T && T.state ? T.tn : null,
      w = words(),
      hears = !!(SYNC.state().clk || {}).on,
      // before the lyrics are synced their times say little about when a word is sung
      W = w.synced || !hears ? w.W : [],
      dur = len() || (T && T.dur) || 0,
      last = dur ? dur - 0.7 : 1e9, // the results come up right after this
      full = !!tn && T.known > 0.93 && (w.synced || !w.W.length || SYNC.state().skip),
      sig = [o.part, lv(), full, W.length ? w.id : 0].join();
    if (run.dead != null) return;
    // somebody has made notes for this song by hand
    let M = Songs.map(run.key, o.part, lv());
    if (M) {
      Songs.settle(M.q, T);
      M = Songs.map(run.key, o.part, lv());
      if (gridOf !== "map" && tn && T.known > 0.93) ((grid = once("grid" + run.key, () => BEAT.grid(tn))), (gridOf = "map"));
      else if (!grid && M.q.map.bpm) {
        const q = 60 / M.q.map.bpm,
          f = M.q.map.first + M.move;
        grid = { T: q, bpm: M.q.map.bpm, beat: (k) => f + k * q, where: (t) => (t - f) / q };
      }
      if (run.sig === M.id) return;
      const cut = run.notes.length && run.sig ? gt + (run.pick ? 0.5 : reach() + 0.3) : gt + 0.9,
        b = (run.build = (run.build || 0) + 1000),
        N = M.notes.map((n) => {
          const s = w.W.find((x) => Math.abs(x.a - n.t) < 0.075);
          return Object.assign({}, n, { r: n.t < cut ? -2 : 0, s: s ? s.s : "", od: n.od && n.od + b });
        });
      run.notes = run.notes.filter((n) => n.t < cut).concat(N.filter((n) => n.t >= cut));
      ((run.c = null),
        (run.full = !0),
        (run.all = N.length),
        (run.solos = []),
        (run.sec = secOf(N, dur || (N.length ? N[N.length - 1].t + 2 : 0))));
      run.rate = N.length > 1 ? N.length / Math.max(10, N[N.length - 1].t - N[0].t) : 0;
      run.map = M.q;
      run.sig = M.id;
      run.pick = !1;
      return dress(last);
    }
    if (run.map) ((run.map = null), (run.sig = ""), (gridOf = null));
    if (T && !T.state && hears && gt < 6) return; // what is known of this song is on its way
    if (full) {
      if (run.sig === sig) return;
      if (gridOf !== T.tn) ((grid = once("grid" + run.key, () => BEAT.grid(tn))), (gridOf = T.tn), (old = null));
      const c = CHART.start({ part: o.part, level: lv(), key: run.key });
      CHART.extend(
        c,
        CHART.moments(
          W,
          once("hits" + run.key, () => BEAT.hits(tn, 0, dur)),
          grid,
          0,
          dur,
          !0,
        ),
        grid,
        last,
        w.busy,
        tail(tn),
      );
      // what is in sight stays as it is, unless another part or level was picked
      const cut = run.notes.length && run.sig ? gt + (run.pick ? 0.5 : reach() + 0.3) : gt + 0.9,
        b = (run.build = (run.build || 0) + 1000);
      c.notes.forEach((n) => (n.od && (n.od += b), n.t < cut && (n.r = -2)));
      run.notes = run.notes.filter((n) => n.t < cut).concat(c.notes.filter((n) => n.t >= cut));
      run.c = null;
      run.full = !0;
      run.all = c.notes.length;
      run.solos = solosOf(c.notes, w, dur);
      run.sec = secOf(c.notes, dur);
      run.rate = c.notes.length > 1 ? c.notes.length / Math.max(10, c.notes[c.notes.length - 1].t - c.notes[0].t) : 0;
    } else {
      const same = run.c && run.sig && run.sig.slice(0, 3) === sig.slice(0, 3);
      if (!same) {
        const cut = run.pick || !run.c ? gt + 0.5 : Math.max(gt + 0.5, run.c.to); // (what is in sight stays)
        run.notes = run.notes.filter((n) => n.t < cut);
        run.build = (run.build || 0) + 1000;
        run.c = CHART.start({
          part: o.part,
          level: lv(),
          key: run.key,
          to: run.pick || !run.c ? gt + (run.pick ? 0.6 : 1) : cut,
          notes: run.notes,
          od: { id: 0, last: run.build, next: gt + 6 },
        });
        run.full = !1;
      }
      const to = Math.min(last, gt + reach() + 0.7),
        c = run.c;
      if (c.to < gt) c.to = gt + 0.6; // (was away for a while)
      if (to - c.to > 0.24) {
        let ev = [],
          sure = !1;
        if (tn) {
          const he = heardTo(tn, gt);
          sure = known(tn, c.to, to) > 0.97;
          if (old == null || old.rev !== tn.rev) {
            grid = once("grid" + tn.rev, () => BEAT.grid(tn, Math.max(0, gt - 75), sure ? to : he, grid));
            const E = grid ? once("hits" + tn.rev, () => BEAT.hits(tn, Math.max(0, he - 75), he - 0.1)) : [];
            // does something really happen on the beats we count?
            let on = 0,
              all = 0;
            if (grid)
              for (let k = Math.ceil(grid.where(Math.max(0.5, he - 11))); grid.beat(k) < he - 0.2; k++) {
                const t = grid.beat(k);
                (all++, E.some((e) => Math.abs(e.t - t) < 0.045) && on++);
              }
            old = { rev: tn.rev, he, ev: E, fit: all > 7 ? on / all : 0 };
          }
          if (sure) ev = BEAT.hits(tn, c.to - 0.05, to + 0.05);
          else if (grid && he > gt - 9) {
            ev = BEAT.expect(tn, grid, he, c.to, to, old.ev).filter((e) => e.p > 0.3);
            // nothing to go by yet (a quiet or a free beginning): the beat itself
            const last = c.notes[c.notes.length - 1],
              near = (t) =>
                ev.some((e) => Math.abs(e.t - t) < grid.T * 0.9) || (last && t - last.t < grid.T * 0.9) || (W.length && w.busy(t));
            if (old.fit > 0.6)
              for (let k = Math.ceil(grid.where(c.to)); grid.beat(k) < to; k++)
                near(grid.beat(k)) || ev.push({ t: grid.beat(k), k: 0.58, p: 0.8 });
            ev.sort((a, b) => a.t - b.t);
          }
        }
        CHART.extend(c, CHART.moments(W, ev, grid, c.to, to, sure), grid, to, w.busy, tail(tn));
      }
    }
    run.sig = sig;
    run.pick = !1;
    dress(last);
  };
  const dress = (last) => {
    const t = performance.now();
    run.notes.forEach((n) => {
      n.born == null && (n.born = t);
      n.ln == null && fold(n);
      lp && !n.r && outside(n) && (n.r = -2);
      n.len && n.t + n.len > last + 0.2 && (n.len = Math.max(0, last + 0.2 - n.t)) < 0.25 && (n.len = 0);
    });
  };

  // The lane a note is played on. The chart has five; with fewer the hand still moves the way the tune does, two notes at once stay two, and a
  // lane that is being held is left alone
  const fold = (n) => {
    const f = run.fold,
      raw = o.order === 1 && !les ? 4 - n.lane : o.order === 2 && !les ? run.mix[n.lane] : n.lane;
    if (NL === 5) return void (n.ln = raw);
    if (n.t < f.t - 0.01) ((f.t = -9), f.held.fill(0));
    const two = Math.abs(n.t - f.t) < 0.002,
      quick = !two && n.t - f.t < 0.3,
      dir = Math.sign(raw - f.raw),
      want = (raw * (NL - 1)) / 4;
    let best = 0,
      c0 = 1e9;
    for (let c = 0; c < NL; c++) {
      const cost =
        Math.abs(c - want) +
        (two && f.now.includes(c) ? 100 : 0) +
        (f.held[c] > n.t - 0.08 ? 50 : 0) +
        (quick && Math.sign(c - f.lane) !== dir ? 0.8 : 0);
      cost < c0 && ((c0 = cost), (best = c));
    }
    n.ln = best;
    f.now = two ? f.now.concat(best) : [best];
    f.held[best] = n.t + n.len;
    ((f.t = n.t), (f.lane = best), (f.raw = raw));
  };
  // the song in pieces of eight bars, for the map, the result and for practising
  const secOf = (N, dur) => {
    const o_ = [];
    if (!N.length) return o_;
    const k0 = grid ? Math.floor(grid.where(N[0].t) / 4) : 0;
    for (let k = k0; k < k0 + 90; k += 8) {
      const a = grid ? grid.beat(k * 4) - 0.06 : (k - k0) * 2,
        b = grid ? grid.beat(k * 4 + 32) - 0.06 : a + 16;
      if (a > dur) break;
      const n = N.filter((q) => q.t >= a && q.t < b).length;
      n && o_.push({ a: Math.max(0, a), b, n });
    }
    return o_;
  };
  const outside = (n) => n.t < lp.a - 0.05 || n.t >= lp.b - 0.02;
  // solos: up to three stretches of eight bars where nobody sings and the band has the most to do
  const solosOf = (N, w, dur) => {
    if (!grid || N.length < 80) return [];
    const all = N.length / Math.max(20, N[N.length - 1].t - N[0].t),
      can = [];
    for (let b = Math.ceil(grid.where(Math.max(15, N[0].t)) / 4); ; b += 2) {
      const a = grid.beat(b * 4) - 0.06,
        z = grid.beat(b * 4 + 32) - 0.06;
      if (!(z < dur - 5)) break;
      let sung = 0,
        k = 0;
      for (let t = a; t < z; t += 0.5) (k++, w.busy(t) && sung++);
      if (w.W.length && sung > k * 0.12) continue;
      const q = N.filter((n) => n.t >= a && n.t < z),
        v = q.length / (z - a) / all;
      if (q.length >= 16 && v > (w.W.length ? 0.85 : 1.15))
        can.push({ a, b: z, v: v + (0.5 * q.filter((n) => n.kind === "Lead").length) / q.length });
    }
    const got = [];
    can
      .sort((x, y) => y.v - x.v)
      .forEach((c) => got.length < clamp(Math.floor(dur / 70), 1, 3) && got.every((g) => c.a > g.b + 8 || c.b < g.a - 8) && got.push(c));
    got.sort((x, y) => x.a - y.a).forEach((c) => count0(c, run.notes));
    return got;
  };
  const count0 = (c, N) => {
    const q = N.filter((n) => n.t >= c.a && n.t < c.b);
    q.forEach((n) => (n.solo = c));
    Object.assign(c, { all: q.filter((n) => !n.r).length, seen: 0, hit: 0, done: !1 });
  };
  const soloEnd = (c) => {
    c.done = !0;
    if (c.all < 12) return;
    const k = c.hit / c.all,
      got = k < 0.5 ? 0 : Math.round(100 * c.hit * k * (k === 1 ? 1.5 : 1) * bonus());
    run.score += got;
    run.max += 100 * c.all;
    say(k === 1 ? `PERFECT SOLO +${num(got)}` : `SOLO ${Math.floor(k * 100)}%${got ? " +" + num(got) : ""}`, "#7fe0ff");
    if (k > 0.89) ((X.cheer = 1), (run.mood = Math.min(1, run.mood + 0.15)));
  };

  // ----- hits and misses
  const verdict = (r, d) => (
    Mods.has("hit") &&
      r > 0 &&
      Mods.emit("hit", { how: SAY[r].toLowerCase(), off: d, streak: run ? run.streak : 0, score: run ? Math.round(run.score) : 0 }),
    Mods.has("miss") && r < 1 && Mods.emit("miss", {}),
    said_(r, d)
  );
  const said_ = (r, d) => (said = { r, d, at: performance.now(), n: ((said && said.n) || 0) + 1 });
  const count = (n, r) => {
    // what a perfect player would have by now, without overdrive
    run.max += 100 * Math.min(4, 1 + Math.floor(run.got / 10)) + n.len * 240;
    if (!les && !watch) follow(r > 0);
    run.got++;
    run.n[Math.max(0, r)]++;
    run.t0 == null && (run.t0 = n.t);
    const g = (run.game = run.game || { score: 0, streak: 0, best: 0, hit: 0, seen: 0, perfect: 0 });
    g.seen++;
    if (r > 0) {
      run.streak++;
      run.best = Math.max(run.best, run.streak);
      run.score += worth(WORTH[r]);
      run.mood = Math.min(1, run.mood + GAIN[r] * (run.hot > 0 ? 2 : 1));
      (g.hit++, r === 3 && g.perfect++);
      if (run.streak === 25 || run.streak === 50 || (run.streak % 100 === 0 && run.streak))
        (say(`${run.streak} NOTE STREAK`), watch || les || medal("streak", run.streak));
      X.cheer = Math.min(1, (X.cheer || 0) + 0.05 + run.streak / 400);
    } else {
      lose();
      // (somebody who only listens does not empty the hall)
      if (run.best || o.fail) run.mood = Math.max(0, run.mood - LOSS[lv()]);
      buzz(0.25, 70);
    }
    const c = n.solo;
    if (c && !c.done) (c.seen++, r > 0 && c.hit++, c.seen >= c.all && soloEnd(c));
    ((g.streak = run.streak), (g.best = run.best), (g.score = Math.round(run.score)));
    S.stats && !watch && (S.stats.game = g);
    if (n.od) glow(n);
    if (r < 1 && !les) goalCheck();
    if (r < 1 && !watch && !les && !lp && !run.end && (o.fail === 2 || (o.fail === 1 && run.mood <= 0))) gameOver();
  };
  // a level that follows the player: up when nearly everything is hit, down when too much is missed
  const follow = (hit) => {
    if (!o.adapt || lp) return;
    run.last.push(hit ? 1 : 0);
    if (run.last.length < 24 || gt < (run.next || 0)) return;
    const k = run.last.slice(-24).reduce((a, b) => a + b, 0) / 24,
      to = clamp(run.lv + (k > 0.94 ? 1 : k < 0.72 ? -1 : 0), 0, 4);
    if (to === run.lv) return;
    say(`${to > run.lv ? "STEPPING UP" : "EASING OFF"}: ${CHART.LV[to].name.toUpperCase()}`, to > run.lv ? "#ffe27a" : "#a9c4ff");
    ((run.lv = to), (run.last = []), (run.next = gt + 10));
  };
  // can the goal still be reached?
  const goalLeft = () => {
    const g = o.goal;
    if (!g || !run || watch || lp || les) return null;
    if (g === 4) return run.n[0] + run.strays ? -1 : 0;
    if ((g === 2 || g === 3) && run.all) return Math.floor(run.all * (g === 2 ? 0.1 : 0.05)) - run.n[0];
    return null;
  };
  const goalCheck = () => {
    if (run.lostGoal || run.end || !run.clean) return;
    const l = goalLeft();
    if (l == null || l >= 0) return;
    run.lostGoal = performance.now();
    say(o.redo ? "GOAL MISSED. ONCE MORE" : "GOAL MISSED", "#ff9d6f");
  };
  const lose = () => {
    run.streak > 24 && say("STREAK LOST", "#8b8b9c");
    run.streak = 0;
  };
  // a press that hits nothing. It only matters where the settings say so, and never while there is nothing to play
  const stray = (t) => {
    if (!o.strict || watch || les || rew || !run.notes.some((n) => n.r !== -2 && Math.abs(n.t - t) < 0.9)) return;
    run.strays++;
    lose();
    run.mood = Math.max(0, run.mood - 0.012);
    verdict(4, 0);
  };
  const gameOver = () => {
    run.end = !0;
    run.dead = gt;
    run.hot = 0;
    run.notes.forEach((n) => ((n.held = !1), n.r || (n.r = -2)));
    buzz(1, 400);
    const k = clamp((gt - (run.t0 || 0)) / Math.max(20, (len() || 200) - (run.t0 || 0)), 0, 1);
    showCard(
      `<small>${esc(partName())} \u00b7 ${CHART.LV[lv()].name}</small><h3>${o.fail === 2 ? "One miss, and out" : "The crowd has left"}</h3><em>${esc(run.track || "")}</em>` +
        `<div class="f5-far"><i style="width:${Math.round(k * 100)}%"></i></div><p>You made it through ${Math.round(k * 100)}% of the song, with ${num(run.score)} points.</p>`,
      `<button data-k="again">Try again</button>` +
        (o.level ? `<button data-k="try" data-v="${o.level - 1}">Try it on ${CHART.LV[o.level - 1].name}</button>` : ""),
    );
  };
  const partName = () => (CHART.PARTS[o.part] === "Mix" ? "The whole mix" : CHART.PARTS[o.part]);
  // a glowing stretch fills the overdrive when every note of it was hit
  const glow = (n) => {
    const all = run.notes.filter((q) => q.od === n.od),
      last = all[all.length - 1];
    if (run.glow[n.od] || all.some((q) => !(q.r > 0))) return;
    if (run.c && run.c.to < last.t + 0.3) return void (run.wait = n);
    run.glow[n.od] = 1;
    run.wait = null;
    run.od = Math.min(1, run.od + 0.25);
    say("OVERDRIVE +25%", "#ffe27a");
    X.cheer = 1;
    for (let l = 0; l < NL; l++) burst(l, 4);
  };
  const say = (text, col = "#fff") => (banner = { text, col, at: performance.now() });
  const burst = (lane, r) => {
    const t = performance.now();
    bursts.push({ lane, r, at: t });
    if (!Gfx.v.game || o.fxs === 2 || o.fxs === 6) return;
    const h = Fest.HITS[o.fxs];
    if (h) {
      for (let i = 0; i < (r > 3 ? 7 : r === 3 ? 9 : 5) * h.many; i++)
        sparks.push({
          lane,
          x: (Math.random() - 0.5) * 0.7,
          y: 0,
          vx: (Math.random() - 0.5) * h.spread,
          vy: -(h.up[0] + Math.random() * h.up[1]),
          g: h.fall,
          life: h.life * (0.7 + Math.random() * 0.6),
          s: 0.5 + Math.random(),
          at: t,
          k: o.fxs,
          bit: h.bit,
          a: Math.random() * 6.3,
          c: r > 3 || run.hot > 0 ? NL : h.bit === "spark" ? Math.floor(Math.random() * NL) : lane,
        });
      sparks.length > 260 && sparks.splice(0, sparks.length - 260);
      return;
    }
    const f = o.fxs,
      many = (r > 3 ? 7 : r === 3 ? 9 : 5) * (f === 1 ? 2 : f === 4 ? 1.4 : f === 5 ? 0.4 : f === 7 ? 0.7 : 1);
    for (let i = 0; i < many; i++)
      sparks.push({
        lane,
        x: (Math.random() - 0.5) * (f === 3 ? 0.55 : 0.7),
        y: 0,
        vx: (Math.random() - 0.5) * (f === 1 ? 5.5 : f === 3 ? 0.9 : 3.2),
        vy: -(f === 3 ? 3 + Math.random() * 3 : 2 + Math.random() * (f === 1 ? 6.5 : 4.6)),
        g: f === 3 ? -4 : f === 4 ? 6 : f === 5 ? 1.5 : f === 7 ? -1.2 : 11, // how fast it falls
        life: (f > 3 ? 0.8 : 0.35) + Math.random() * 0.35,
        s: 0.5 + Math.random(),
        at: t,
        k: f, // what it is
        a: Math.random() * 6.3,
        c: r > 3 || run.hot > 0 ? NL : f === 4 ? Math.floor(Math.random() * NL) : lane,
      });
    sparks.length > 260 && sparks.splice(0, sparks.length - 260);
  };
  // a sound for every hit, if somebody wants one: short, and quieter than the song
  let hush = null;
  const tick = (lane, r) => {
    if (!o.tick) return;
    try {
      snd = snd || new (window.AudioContext || window.webkitAudioContext)();
      snd.state !== "running" && snd.resume && snd.resume().catch(() => {});
      const at = snd.currentTime,
        v = snd.createGain(),
        end = [0, 0.05, 0.12, 0.16, 0.5][o.tick];
      v.gain.setValueAtTime([0, 0.16, 0.3, 0.5, 0.14][o.tick] * (r > 2 ? 1 : 0.7), at);
      v.gain.exponentialRampToValueAtTime(0.0008, at + end);
      v.connect(snd.destination);
      let a;
      if (o.tick === 2) {
        if (!hush) {
          hush = snd.createBuffer(1, snd.sampleRate * 0.15, snd.sampleRate);
          const d = hush.getChannelData(0);
          for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        }
        a = snd.createBufferSource();
        a.buffer = hush;
        const f = snd.createBiquadFilter();
        ((f.type = "bandpass"), (f.frequency.value = 1500), (f.Q.value = 0.9), a.connect(f), f.connect(v));
      } else {
        a = snd.createOscillator();
        a.type = ["", "square", "", "sine", "triangle"][o.tick];
        const f = [0, 1900, 0, 170, [523.3, 587.3, 659.3, 784, 880][lane]][o.tick];
        a.frequency.setValueAtTime(f, at);
        o.tick === 3 && a.frequency.exponentialRampToValueAtTime(52, at + 0.12);
        a.connect(v);
      }
      (a.start(at), a.stop(at + end));
    } catch {}
  };
  const press = (lane, who, e) => {
    const was = from[lane];
    from[lane] |= who;
    les && les.wake();
    if (was || !run) return;
    down[lane] = performance.now();
    if (watch || !playing || run.dead != null) return;
    // with the strum on, a lane does nothing by itself (a click on a pad still does)
    if (o.strum && who !== 2 && who !== 8) return void (pend && strum(null, pend));
    const t = moment(e),
      win = wins(),
      any = les ? les.any : o.any;
    let b = null;
    for (let i = run.i; i < run.notes.length && run.notes[i].t < t + 0.2; i++) {
      const n = run.notes[i];
      if ((any || n.ln === lane) && !n.r && Math.abs(n.t - t) <= win[2] && (!b || Math.abs(n.t - t) < Math.abs(b.t - t))) b = n;
    }
    if (!b) return stray(t);
    // (with any key for any note one press is enough for two at once)
    any ? run.notes.filter((n) => !n.r && Math.abs(n.t - b.t) < 0.002).forEach((n) => strike(n, t, lane)) : strike(b, t);
  };
  // The strum plays the lanes that are held: for one note its lane has to be the highest of them, for two at once exactly those two.
  // The lanes may come a moment after the strum
  const strum = (e, late) => {
    if (!run || watch || !playing || run.dead != null) return;
    const t = late ? late.t : moment(e),
      win = wins();
    let b = null;
    for (let i = run.i; i < run.notes.length && run.notes[i].t < t + 0.2; i++) {
      const n = run.notes[i];
      if (!n.r && Math.abs(n.t - t) <= win[2] && (!b || Math.abs(n.t - t) < Math.abs(b.t - t))) b = n;
    }
    if (b) {
      const all = run.notes.filter((n) => !n.r && Math.abs(n.t - b.t) < 0.002),
        want = all.map((n) => n.ln),
        long = run.notes.filter((n) => n.held).map((n) => n.ln),
        has = [0, 1, 2, 3, 4].filter((l) => l < NL && from[l] && (want.includes(l) || !long.includes(l)));
      if (
        has.length &&
        (want.length > 1 ? has.length === want.length && want.every((l) => has.includes(l)) : has[has.length - 1] === want[0])
      ) {
        pend = null;
        return all.forEach((n) => strike(n, t));
      }
    }
    if (!late) pend = { t, till: performance.now() + 70 };
  };
  const strike = (n, t, by = n.ln) => {
    const d = t - n.t,
      a = Math.abs(d),
      win = wins(),
      r = a <= win[0] ? 3 : a <= win[1] ? 2 : 1;
    n.by = !watch && !les && o.ease ? -1 : by; // the finger that holds it (-1: the Mac does)
    n.r = r;
    n.off = d;
    n.held = n.len > 0;
    count(n, r);
    verdict(r, d);
    burst(n.ln, r);
    les ? les.play(n) : watch || tick(n.ln, r);
    if (watch) return;
    run.offs.push({ d, r, at: performance.now() });
    // everybody hits a little early or late, and headphones add to it: learn by how much
    run.errs.push(d + o.cal);
    if (o.auto && !les && run.errs.length > 11 && run.errs.length % 6 === 0) {
      const m = run.errs.slice(-30).sort((x, y) => x - y);
      o.cal = clamp(o.cal + (m[m.length >> 1] - o.cal) * 0.35, -0.16, 0.16);
    }
  };
  const release = (lane, who) => {
    from[lane] &= ~who;
    if (from[lane]) return;
    down[lane] = 0;
    if (!run || watch || !playing) return; // (a pause lets go of nothing)
    run.notes.slice(run.i).forEach((n) => n.by === lane && letLoose(n));
  };
  const letLoose = (n) => {
    if (!n.held) return;
    n.held = !1;
    if (gt < n.t + n.len - 0.18) ((n.lost = gt), run.early++); // let go too early: the rest does not count
  };
  const overdrive = () => {
    if (!run || run.hot > 0 || run.od < NEED || !playing) return;
    run.hot = 1;
    if (run.mood < 0.28 && !watch) ((run.mood += 0.3), run.saved++, say("CROWD SAVED", "#7ff0c0"));
    else say("OVERDRIVE", "#ffe27a");
    run.ods++;
    buzz(0.8, 260);
    seat && seat.room.power(seat);
    S.flash && S.flash(0.2);
    X.kick = 0.06;
    S.Q && S.Q.fx && X.drop(0.6);
  };

  // ----- keys, mouse, controller
  const typing = () =>
    window.__typing ||
    (/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName || "") &&
      document.activeElement.type !== "range" &&
      document.activeElement.type !== "checkbox");
  const KEY = Object.fromEntries(
      "Space:Space Enter:\u21a9 NumpadEnter:\u21a9 Tab:\u21e5 Backspace:\u232b CapsLock:\u21ea ShiftLeft:\u21e7 ShiftRight:\u21e7 ArrowLeft:\u2190 ArrowRight:\u2192 ArrowUp:\u2191 ArrowDown:\u2193 Semicolon:; Quote:' Comma:, Period:. Slash:/ Backslash:\\ BracketLeft:[ BracketRight:] Minus:- Equal:= Backquote:` IntlBackslash:\u00a7"
        .split(" ")
        .map((q) => [q.slice(0, q.indexOf(":")), q.slice(q.indexOf(":") + 1)]),
    ),
    keyName = (c) => (!c ? "\u2013" : KEY[c] || o.names[c] || c.replace(/^(Key|Digit)/, "").replace(/^Numpad/, "Num ")),
    btnName = (c) => {
      if (!c) return "\u2013";
      const i = parseInt(c.slice(1), 10);
      if (c[0] === "a")
        return (
          (i < 2 ? "L" : i < 4 ? "R" : "Axis " + (i + 1)) + (c.endsWith("+") ? "\u2193\u2192"[1 - (i & 1)] : "\u2191\u2190"[1 - (i & 1)])
        );
      return PadName.of(padNow, i);
    },
    nameOf = (a, d = dev) => (d === "touch" ? "" : d === "pad" ? btnName(o.pad[a]) : keyName(o.kb[a])),
    actOf = (m, c) => ACTS.map((q) => q[0]).find((a) => m[a] === c && (o.strum || a[0] !== "s"));
  // one thing was pressed or let go of, wherever that came from
  const fire = (a, dn, who, e) => {
    if (a[0] === "l") {
      const l = lane5(a);
      if (l >= 0) dn ? press(l, who, e) : release(l, who);
    } else if (a === "again") hold = dn ? performance.now() : 0;
    else if (!dn) return;
    else if (a === "od") overdrive();
    else if (a === "pause") pause();
    else strum(e);
  };
  const used = (d) => {
    if (dev === d) return;
    dev = d;
    panel();
  };
  const key = (e) => {
    if (!on || typing()) return;
    const dn = e.type === "keydown",
      eat = () => (e.preventDefault(), e.stopImmediatePropagation());
    if (ask && dn) {
      // a new key is being picked
      eat();
      if (e.repeat) return;
      if (e.code === "Escape") return asked(null);
      if (ask.d !== "kb") return;
      if (/^(Meta|Control|Alt|Fn|F\d)/.test(e.code) || !e.code) return note("That key belongs to the system. Try another one.");
      if (e.key && e.key.length === 1 && !KEY[e.code]) o.names[e.code] = e.key.toUpperCase();
      return asked(e.code);
    }
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (sheet) {
      const n = { ArrowUp: "b12", ArrowDown: "b13", ArrowLeft: "b14", ArrowRight: "b15", Enter: "b0", Space: "b0", Escape: "b1" }[e.code];
      dn && n && nav(n);
      return eat();
    }
    const a = actOf(o.kb, e.code);
    let mine = !0;
    if (a) (dn && used("kb"), e.repeat || fire(a, dn, 1, e));
    else if (!dn) mine = !1;
    else if (e.key === "ArrowUp") pick("level", 1);
    else if (e.key === "ArrowDown") pick("level", -1);
    else if (e.key === "ArrowRight") pick("part", 1);
    else if (e.key === "ArrowLeft") pick("part", -1);
    else if (e.code === "Equal") pick("sp", 2);
    else if (e.code === "Minus") pick("sp", -2);
    else if (e.code === "KeyT") (e.repeat || pick("themes", 1), say6());
    else if (card && e.key === "Enter") ui.card.querySelector(".f5-go button").click();
    else if (les && e.key === "Escape") school();
    else if (card && e.key === "Escape") shut();
    else if (e.key === "Escape") S.set({ party: 0 });
    else mine = !1;
    if (mine) eat();
  };
  // a click or a finger on the pads. Anywhere else the show keeps the mouse
  let held = -1;
  const mouse = (e) => {
    if (!on || !geo.lw || sheet) return !1;
    const x = (e.clientX - geo.cx) / geo.lw + HF;
    if (e.clientY < geo.ys - geo.lw * 1.2 || x < 0 || x >= NL) return !1;
    held = Math.floor(x);
    press(held, 2, e);
    return !0;
  };
  const letGo = () => held >= 0 && (release(held, 2), (held = -1));
  // Fingers: as many as there are lanes. A finger that slides to the next lane plays that one, too
  const thumbs5 = new Map(),
    laneAt = (x, y) => {
      if (!geo.lw || y < geo.ys - Math.max(geo.lw * 1.5, innerHeight * 0.2)) return -1;
      const l = Math.floor((x - geo.cx) / geo.lw + HF);
      // (next to the road counts as the lane at the edge)
      return l < -1 || l > NL ? -1 : clamp(l, 0, NL - 1);
    };
  const touch = (e) => {
    if (
      !on ||
      seat ||
      sheet ||
      card ||
      (e.target.closest && e.target.closest("button, input, select, .bar4, .mn4, .f5-p, .f5-o, .f5-c, .f5-map"))
    )
      return;
    let took = !1;
    for (const f of e.changedTouches) {
      const was = thumbs5.get(f.identifier),
        hit = e.type === "touchstart" || e.type === "touchmove" ? laneAt(f.clientX, f.clientY) : -1;
      if (e.type === "touchstart") {
        const m = ui.mult && ui.mult.getBoundingClientRect();
        if (m && Math.hypot(f.clientX - m.x - m.width / 2, f.clientY - m.y - m.height / 2) < Math.max(44, m.width))
          (overdrive(), (took = !0));
        else if (hit >= 0) {
          (used("touch"), thumbs5.set(f.identifier, hit), (took = !0));
          press(hit, 8, e);
        }
      } else if (was != null) {
        took = !0;
        if (e.type !== "touchmove") (thumbs5.delete(f.identifier), [...thumbs5.values()].includes(was) || release(was, 8));
        else if (hit >= 0 && hit !== was) {
          thumbs5.set(f.identifier, hit);
          [...thumbs5.values()].includes(was) || release(was, 8);
          press(hit, 8, e);
        }
      }
    }
    took && e.cancelable && e.preventDefault(); // (no click of a mouse afterwards)
  };
  const TOUCH = ["touchstart", "touchmove", "touchend", "touchcancel"];
  // Controllers have no events of their own, so this looks at them all the time, and more often than there are pictures
  let padNow = null,
    padWas = {},
    padT = 0,
    padHi = 0,
    padRest = {};
  const pads = () => {
    if (seat || !on || !navigator.getGamepads) return;
    const all = [...navigator.getGamepads()].filter((p) => p && p.connected !== !1 && p.buttons.length > 3);
    if (!all.length) {
      if (!padNow) return;
      // unplugged, or its battery ran out: the song waits
      Object.keys(padWas).forEach((n) => padEvent(n, !1));
      padWas = {};
      padNow = null;
      padT = clearInterval(padT) || 0;
      if (dev === "pad" && playing && !watch && document.hasFocus() && run && run.got)
        (pause(), window.__toast && window.__toast("The controller is gone, so the song is paused", 3500));
      return used("kb");
    }
    const now = {},
      ch = [];
    all.forEach((p) => {
      const id = p.index + p.id,
        rest = (padRest[id] = padRest[id] || p.axes.map((v) => (Math.abs(v) > 0.9 ? v : 0))), // (some triggers rest at -1)
        put = (n, v, up, lo) => v > (padWas[n] ? lo : up) && !now[n] && ((now[n] = 1), padWas[n] || ch.push([n, p]));
      p.buttons.forEach((b, i) => put("b" + i, b.value || (b.pressed ? 1 : 0), 0.4, 0.25));
      p.axes.forEach((v, i) => (put("a" + i + "+", v - rest[i], 0.6, 0.4), put("a" + i + "-", rest[i] - v, 0.6, 0.4)));
    });
    if (!padNow) {
      padNow = all[0];
      padHi || (window.__toast && window.__toast("Controller ready", 2200));
      padHi = 1;
      ui.sheet && sheet && paint();
      padT = padT || setInterval(pads, 4);
    }
    const gone = Object.keys(padWas).filter((n) => !now[n]);
    padWas = now;
    gone.forEach((n) => padEvent(n, !1));
    if (Pad.holds()) return; // (a menu is in front)
    // (lanes first: a strum in the same moment is for them)
    ch.sort((a, b) => (/^s/.test(actOf(o.pad, a[0])) ? 1 : 0) - (/^s/.test(actOf(o.pad, b[0])) ? 1 : 0)).forEach(([n, p]) => {
      padNow = p;
      padEvent(n, !0, { timeStamp: p.timestamp });
    });
  };
  const padEvent = (n, dn, e) => {
    if (dn) {
      if (n[0] === "b") used("pad");
      if (ask) return void (ask.d === "pad" ? asked(n) : n === "b1" && asked(null));
      if (surface() && nav(n)) return;
    }
    const a = actOf(o.pad, n);
    a && fire(a, dn, 4, e);
  };
  const buzz = (k, ms) => {
    dev === "touch" && !watch && Touch.buzz(k, ms);
    if (seat) padNow = seat.pad();
    const v = o.rumble && dev === "pad" && !watch && padNow && padNow.vibrationActuator;
    if (!v || !v.playEffect) return;
    try {
      const r = v.playEffect("dual-rumble", { duration: ms, strongMagnitude: k, weakMagnitude: k });
      r && r.catch && r.catch(() => {});
    } catch {}
  };

  // ----- stop, go on, start over, practise
  const go = (t) => S.seek && S.seek(Math.max(0, t + SYNC.lat()));
  const pause = () => {
    if (seat) return seat.room.pause(seat);
    if (les) return les.pause();
    if (!S.playpause) return;
    if (playing || !songKey()) return S.playpause();
    // nobody gets back in from nothing: the song goes back a little and counts in
    if (lp) go(lp.a - BACK);
    else if (o.rewind && !watch && run && run.got && !run.end && gt > 2) {
      rew = { to: rew ? rew.to : gt };
      go(rew.to - BACK);
    }
    S.playpause();
  };
  const again = () => {
    if (seat) return ((hold = 0), seat.room.again());
    // the next song is on already: back to the one the result is about
    if (card && card.key && card.key !== songKey() && !les) return (shut(), songBefore());
    shut();
    hold = 0;
    rew = null;
    if (les) return lesson(les.i);
    if (!S.seek) return;
    lp ? go(lp.a - BACK) : S.seek(0);
    playing || (S.playpause && S.playpause());
  };
  const loopFrom = (a, b, k) => {
    lpK = k;
    lp = { a, b, n: 1, busy: 0 };
    run && ((run.clean = !1), run.notes.forEach((n) => !n.r && outside(n) && (n.r = -2)));
  };
  // the last bars that were heard, over and over
  const loopOf = (k) => {
    lpK = k;
    if (!k) {
      lp = null;
      if (run) ((run.sig = ""), run.c && ((run.notes = run.notes.filter((n) => n.t < gt)), (run.c = null)));
      return;
    }
    const T = grid ? grid.T : 0.5,
      e = grid ? Math.ceil((grid.where(gt) + 0.5) / 4) * 4 : 0,
      b = grid ? grid.beat(e) : gt + 1,
      a = Math.max(0.5, grid ? grid.beat(e - LOOP[k] * 4) : b - LOOP[k] * 4 * T);
    loopFrom(a - 0.06, Math.max(b, a + LOOP[k] * 4 * T) - 0.06, k);
  };
  // one of the pieces of the song (from the map or the result)
  const drill = (c) => {
    if (!c || les) return;
    shut();
    loopFrom(c.a, c.b, 2);
    run.sig = "";
    run.end = !1;
    go(c.a - BACK);
    playing || (S.playpause && S.playpause());
    say("PRACTICE", "#7fe0ff");
    panel();
  };
  const round = (t) => {
    if (!lp || !playing || t < lp.busy || gt < lp.b + 0.35) return;
    const q = run.notes.filter((n) => n.r && n.r !== -2 && !outside(n)),
      k = q.length ? Math.round((100 * q.filter((n) => n.r > 0).length) / q.length) : 0;
    if (q.length) say(`ROUND ${lp.n}: ${k}%`, k > 94 ? "#ffe27a" : k > 79 ? "#7ff0c0" : "#fff");
    q.length && lp.n++;
    lp.n > 5 && medal("drill", 1);
    lp.busy = t + 1200;
    go(lp.a - BACK);
  };

  // ----- the choices, shown while the mouse moves or nothing plays
  const pick = (k, d) => {
    if (k === "cal") ((o.cal = clamp(Math.round(o.cal * 1000 + d * 5) / 1000, -0.2, 0.2)), (o.auto = 0));
    else if (k === "loop") loopOf((lpK + d + LOOP.length) % LOOP.length);
    else if (NUM[k]) {
      const [a, b, s] = NUM[k],
        v = clamp(Math.round((o[k] + d * s) / s) * s, a, b);
      if (Math.abs(v - o[k]) < 1e-6) return wake();
      o[k] = +v.toFixed(3);
    } else if (k === "lanes") o.lanes = clamp(o.lanes + d, 3, 5);
    else {
      const n = { part: CHART.PARTS.length, level: CHART.LV.length }[k] || OPT[k].length,
        v = k === "level" ? clamp(o[k] + d, 0, n - 1) : (o[k] + d + n) % n;
      if (v === o[k]) return wake();
      o[k] = v;
    }
    changed(k);
  };
  // a whole skin at once
  const dressAs = (i) => (Fest.wear(o, i), changed("all"));
  // something was chosen: what has to be made anew
  const changed = (k) => {
    if (/^m\d$/.test(k)) (mine(), (o.level = 5));
    if (/^(look|mine|lanes|shape|all)$/.test(k)) color();
    if (/^(look|mine|lanes|shape|road|font|wide|slope|height|dark|solid|view|path|stage|pads|all)$/.test(k)) {
      art = null;
      geo = {};
      lettering();
    }
    if (k === "strum" || k === "lanes") drop();
    save();
    if (/^(part|level|order|strict|sight|lanes|any|ease|adapt|judge|m\d)$/.test(k) && run && !les) {
      // other notes or other rules are another try
      const keep = run.notes.filter((q) => q.t < gt + 0.5);
      const { key: rk } = run,
        g0 = [grid, gridOf, old];
      shut();
      fresh(rk);
      [grid, gridOf, old] = g0;
      keep.forEach((q) => ((q.r = q.r || -2), (q.ln = Math.min(q.ln, NL - 1))));
      run.notes = keep;
      run.pick = !0;
      run.clean = gt < 12 && !lp;
      plan();
    }
    if (o.recall && !les && songKey() && /^(part|level|sp|lanes)$/.test(k)) recall(!0);
    frame();
    panel();
    sheet && paint();
    wake();
  };
  // part, level and speed of this song from last time
  const recall = (keep) => {
    const k = songKey();
    if (keep) {
      delete o.per[k];
      o.per[k] = [o.part, o.level, o.sp, o.lanes];
      const q = Object.keys(o.per);
      q.length > 300 && delete o.per[q[0]];
      return save();
    }
    const p = o.per[k];
    if (!p) return;
    [o.part, o.level, o.sp] = p;
    o.part = clamp(o.part, 0, 4);
    o.level = clamp(o.level, 0, 5);
  };
  const row = (k, name, v, more) =>
      `<div class="f5-row val" data-r><small>${name}</small><button data-k="${k}" data-d="-1">\u2039</button><b>${v}</b><button data-k="${k}" data-d="1">\u203a</button>${more ? `<p>${more}</p>` : ""}</div>`,
    num_ = (k, name, more) =>
      `<div class="f5-row val" data-r><small>${name}</small><button data-k="${k}" data-d="-1">\u2039</button><b data-n="${k}">${NUM[k][3](o[k])}</b><button data-k="${k}" data-d="1">\u203a</button><input type="range" tabindex="-1" data-num="${k}" min="${NUM[k][0]}" max="${NUM[k][1]}" step="${NUM[k][2]}" value="${o[k]}">${more ? `<p>${more}</p>` : ""}</div>`,
    bestKey = (k = songKey()) => [k, o.part, board()].join("|"),
    bestOf = (k) => o.best[bestKey(k)],
    // a friend has sent this song with a score to beat. on: it was made on the level that is chosen now
    foe = (k = songKey()) => {
      const q = les || seat ? null : Songs.byKey(k, "best");
      if (!q || !(q.best.s > 0)) return null;
      return {
        s: q.best.s,
        g: q.best.pace,
        by: q.best.by || "Your friend",
        lv: q.best.level,
        on: !q.best.level || q.best.level === CHART.LV[o.level].name,
      };
    },
    levelName = () => (o.adapt ? "Follows you" : CHART.LV[o.level].name);
  const panel = () => {
    if (!box || seat) return;
    const b = bestOf(),
      f = foe(),
      many = run && run.full && run.all && !les ? `${num(run.all)} notes, ${run.rate.toFixed(1)} a second` : "",
      young = !(o.stat.songs > 2) && !Object.keys(o.done).length;
    ui.panel.innerHTML =
      `<h4>Hit the beat${who.list.length > 1 ? `<i>${esc(me().name)}</i>` : ""}</h4>` +
      (young ? `<button class="f5-w hi" data-r data-k="sheet" data-v="0">New here? Learn to play</button>` : "") +
      row("part", "Play", partName()) +
      row("level", "Level", CHART.LV[o.level].name) +
      row("sp", "Speed", NUM.sp[3](o.sp)) +
      row("themes", "Themes", OPT.themes[o.themes]) +
      `<button class="f5-w" data-r data-k="sheet">Settings, skins and more</button>` +
      `<button class="f5-w${watch ? " on" : ""}" data-r data-k="watch">${watch ? "Stop watching, let me play" : "Watch how it is played"}</button>` +
      `<p>${b ? `Your best: <b>${num(b.s)}</b> ${"\u2605".repeat(Math.min(5, b.r))}${b.fc ? " full combo" : ""}` : "No score on this song yet"}${f ? `<br>To beat: <b>${num(f.s)}</b> by ${esc(f.by)}${f.on ? "" : " on " + esc(f.lv)}` : ""}${many ? `<br>${many}` : ""}</p>` +
      `<p>${dev === "touch" ? "Tap the lanes, hold the long ones. Tap the big circle for overdrive when it glows." : dev === "pad" ? `${esc(nameOf("od"))}: overdrive. ${esc(nameOf("pause"))}: pause.${o.pad.again ? ` Hold ${esc(nameOf("again"))}: restart.` : ""}` : `${esc(nameOf("od"))}: overdrive. ${esc(nameOf("pause"))}: pause. Hold ${esc(nameOf("again"))}: restart. Esc: leave.`}</p>`;
    mark();
  };
  const say6 = () => window.__toast && window.__toast("Themes for the words: " + OPT.themes[o.themes].toLowerCase());
  let awakeAt = 0;
  const wake = () => (awakeAt = performance.now());
  // what the settings hide or show around the road
  const frame = () => {
    if (!box) return;
    const c = (n, v) => box.classList.toggle(n, !!v);
    (c("nonum", !o.numbers), c("fewnum", o.numbers === 1), c("nocrowd", !o.crowd));
    box.style.setProperty("--dim", o.dim / 100);
    if (seat) return;
    root.classList.toggle("nolyr", on && !o.lyrics);
    Fest.show(on && o.lyrics ? o.themes : 0);
  };
  const lettering = () =>
    o.font &&
    document.fonts &&
    document.fonts.load(`40px "${FONTS[o.font]}"`).then(
      () => (geo = {}),
      () => {},
    );

  // ----- the settings
  let sheet = 0, // which page is open, from 1
    pageAt = 2,
    ask = null, // what a new key is being picked for
    hue = -1, // the lane whose color is being mixed
    naming = !1,
    stopped = !1,
    noteT = 0;
  const PAGES = ["Learn", "Skins", "Controls", "Challenge", "Feel", "You"];
  const opt = (k, name, more) => row(k, name, OPT[k][o[k]], more);
  const tiles = (k, names, kind, from = 0) =>
    `<div class="f5-tiles" data-r>${names.map((n, i) => (i < from ? "" : `<button data-k="set" data-v="${k}:${i}"${k !== "skin" && o[k] === i ? ' class="on"' : ""}><canvas width="132" height="76" data-pv="${kind}:${i}"></canvas>${n}</button>`)).join("")}</div>`;
  // the page of the looks has parts of its own
  let sec = 0;
  const choose = (k, name, more) =>
    `<h5>${name}</h5><div class="f5-set f5-pick78" data-r>${OPT[k].map((n, i) => `<button data-k="set" data-v="${k}:${i}"${o[k] === i ? ' class="on"' : ""}>${n}</button>`).join("")}</div>${more ? `<p>${more}</p>` : ""}`;
  const SECS = [
    [
      "Skins",
      () =>
        `<div class="f5-set" data-r><button class="hot78" data-k="lucky">Surprise me</button><button data-k="mixup">Mix everything</button></div>` +
        tiles(
          "skin",
          SKINS.map((q) => q[0]),
          "skin",
        ) +
        opt("fresh", "Every song", "A new skin when the next song starts.").replace(
          /<b>.*?<\/b>/,
          `<b>${o.fresh ? "A new skin" : "Keeps this one"}</b>`,
        ),
    ],
    [
      "3D",
      () =>
        `<h5>Notes with a body</h5>${tiles("solid", OPT.solid, "solid")}` +
        choose("spin", "They turn") +
        choose("hop", "They hop with the beat") +
        choose("path", "The road goes", "At the pads it always stays put, so the timing reads the same.") +
        (o.path ? num_("bend", "How far") : "") +
        choose("view", "You look from") +
        choose("stage", "Beside the road") +
        choose(
          "glasses",
          "3D glasses",
          "For paper glasses with a red and a cyan side. The road and the notes come out of the screen, the show behind stays flat.",
        ),
    ],
    [
      "Notes",
      () =>
        `<h5>Flat shapes</h5>${tiles("shape", OPT.shape, "shape")}` +
        choose("tail", "Long notes") +
        num_("size", "Note size") +
        opt("words", "Words on notes"),
    ],
    [
      "Road",
      () =>
        tiles("road", OPT.road, "road") +
        choose("pads", "Pads") +
        num_("wide", "Road width") +
        num_("slope", "Road slope") +
        num_("height", "Pads sit") +
        num_("dark", "Road darkness") +
        opt("beats", "Beat lines"),
    ],
    [
      "Colors",
      () =>
        tiles("look", OPT.look, "look") +
        (o.look === 10 ? mixer() : `<div class="f5-set" data-r><button data-k="mix">Start my own from these</button></div>`),
    ],
    [
      "Hits",
      () =>
        choose("fxs", "When you hit a note") +
        choose("heat", "On a long streak", "It starts at 15 in a row and grows from there.") +
        choose(
          "tick",
          "A sound for every hit",
          "Quiet, over the song. Lyrics listens to what the computer plays, so a new song is learned best with this off.",
        ) +
        opt("verdict", "After a hit", "Words, or how many milliseconds early or late it was."),
    ],
    [
      "Screen",
      () =>
        choose("font", "Lettering") +
        num_("dim", "Darken the show") +
        opt("numbers", "Score and stars") +
        opt("crowd", "Crowd meter") +
        opt("map", "Song map", "The whole song at the right edge once it is known. Click a part to practise it.") +
        opt("lyrics", "Lyrics above") +
        opt(
          "themes",
          "Themes for the words",
          "A chat, a jukebox, a treasure map: for parts of the song the words show up on a screen above the road. T switches it while you play.",
        ),
    ],
    [
      "Saved",
      () =>
        `<h5>My saved looks</h5><div class="f5-set" data-r>${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<button data-k="look${o.looks[i] ? "get" : "put"}" data-v="${i}">${o.looks[i] ? "Look " + (i + 1) : "Save as " + (i + 1)}</button>`).join("")}</div>` +
        `<div class="f5-set" data-r><button data-k="copy">Copy this look</button><button data-k="paste">Paste a look</button>${o.looks.some(Boolean) ? `<button data-k="wipe">Clear saved looks</button>` : ""}</div><p class="tip">A copied look is a short text. Send it to somebody, or keep it.</p>`,
    ],
  ];
  const pages = {
    1: () =>
      `<p>Short lessons with their own beat. They work without a song, and the pads always show your own keys.</p><div class="f5-less">` +
      LESSONS.map((l, i) => {
        const d = o.done[l.id];
        return `<button data-r data-k="lesson" data-v="${i}"><b>${d != null ? "\u2713" : i + 1}</b><span>${l.n}<small>${l.d}</small></span><i>${d != null && l.id !== "time" ? d + "%" : ""}</i></button>`;
      }).join("") +
      `</div><h5>Easier ways in</h5>` +
      `<div class="f5-row val" data-r><small>Lanes</small><button data-k="lanes" data-d="-1">\u2039</button><b>${o.lanes}</b><button data-k="lanes" data-d="1">\u203a</button><p>Three lanes are the easiest start. The song keeps its own notes, on fewer keys.</p></div>` +
      opt("any", "A note takes", "With any key only the timing counts. Points are halved.") +
      opt("ease", "Long notes", "Who holds them to the end: you, or the app.").replace(
        /<b>.*?<\/b>/,
        `<b>${o.ease ? "The app holds them" : "I hold them"}</b>`,
      ) +
      opt(
        "adapt",
        "Level",
        "It steps up when you hit nearly everything, and eases off when you do not. These runs have a best score of their own.",
      ) +
      opt("judge", "Judging", "How close to the beat a hit has to be. Relaxed forgives a lot."),
    2: () =>
      `<div class="f5-set f5-sec78" data-r>${SECS.map((q, i) => `<button data-k="sec" data-v="${i}"${sec === i ? ' class="on"' : ""}>${q[0]}</button>`).join("")}</div>` +
      SECS[sec][1](),
    3: () => {
      const cap = (d, a) =>
        `<button data-k="ask" data-v="${d}:${a}"${ask && ask.d === d && ask.a === a ? ' class="ask"' : ""}>${ask && ask.d === d && ask.a === a ? (d === "kb" ? "Press a key" : "Press a button") : esc(d === "kb" ? keyName(o.kb[a]) : btnName(o.pad[a]))}</button>`;
      return (
        `<div class="f5-keys"><div class="hd"><span></span><b>Keyboard</b><b>${padNow ? "Controller" : "Controller <i>not seen yet</i>"}</b></div>` +
        ACTS.filter(([a]) => (a[0] === "l" ? lane5(a) >= 0 : o.strum || a[0] !== "s"))
          .map(
            ([a, n]) =>
              `<div data-r><span>${a[0] === "l" ? `<i style="background:${HUE[lane5(a)]}"></i>Lane ${lane5(a) + 1}` : n}</span>${cap("kb", a)}${cap("pad", a)}</div>`,
          )
          .join("") +
        `</div><p class="tip">${padNow ? "Pick a box, then press what it should be. If that was taken, the two swap." : "Pick a box, then press what it should be. If that was taken, the two swap. A controller shows up here once you press any of its buttons."}</p>` +
        `<div class="f5-set" data-r><small>Ready-made keys</small>${KEYS.map((k, i) => `<button data-k="keys" data-v="${i}">${k.map((c) => c.slice(-1)).join(" ")}</button>`).join("")}</div>` +
        `<div class="f5-set" data-r><small>Controller layouts</small>${PADS.map((p, i) => `<button data-k="pads" data-v="${i}">${p[0]}</button>`).join("")}</div>` +
        opt("strum", "Guitar strum", "Hold the lanes, then strum to play them, like on a plastic guitar.") +
        opt("rumble", "Rumble")
      );
    },
    4: () =>
      opt("judge", "Judging", "How close to the beat a hit has to be. Strict gives 8% more points, Razor 20%.") +
      opt("goal", "Goal", "Shows what you can still afford to miss.") +
      (o.goal ? opt("redo", "When it is missed") : "") +
      opt("strict", "Wrong presses", "Break the streak: no more mashing, and 10% more points.") +
      opt("sight", "Notes", "Play part of the road from memory for 6% more points.") +
      num_("cover", "Cover the road", "Hides the far end, so notes show up later. From 30% on it gives 4% more points.") +
      opt("fail", "The song ends", "Misses drive the crowd away, streaks bring it back. Overdrive saves you when it is nearly gone.") +
      opt(
        "twist",
        "On the way",
        "Notes that wander, switch lanes, grow or blink before they arrive. They always end up in their lane. 5% more points.",
      ) +
      opt("order", "Lanes", "The same rhythm with the lanes mirrored, or mixed up anew every time.") +
      row(
        "loop",
        "Practice",
        lpK ? (lp && lp.b - lp.a > 0 ? `${LOOP[lpK]} bars` : "On") : "Off",
        "Plays the bars you just heard over and over, without a score.",
      ) +
      `<p class="tip">Points count ${+bonus().toFixed(2)}\u00d7 with these settings.</p>` +
      `<h5>My level</h5><p>A level of your own: moving any of these picks it. Every setting of it keeps its own best score.</p>` +
      num_("m0", "Notes") +
      num_("m1", "Fastest runs") +
      num_("m2", "Two at once") +
      num_("m3", "Jumps") +
      num_("m4", "Long notes"),
    5: () =>
      num_(
        "sp",
        "Note speed",
        "Faster notes are further apart, which makes dense songs easier to read. + and \u2212 change it while you play.",
      ) +
      row(
        "cal",
        "Timing",
        `${o.cal > 0 ? "+" : ""}${Math.round(o.cal * 1000)} ms`,
        "If most hits say late, turn it up. If most say early, turn it down. The lesson Set my timing finds it for you.",
      ) +
      opt("auto", "Learn my timing", "Sets the timing by itself from how you play.") +
      opt("meter", "Timing meter", "Shows under the pads how early or late each hit was.") +
      opt("rewind", "After a pause", "Counting in goes back three seconds. Nothing you already played counts twice.") +
      opt("recall", "Each song", "Its part, level and speed come back when it plays again."),
    6: () => {
      const s = o.stat,
        H = o.hist.slice(-40),
        got = MEDALS.filter((m) => o.medals[m[0]]).length;
      return (
        `<h5>Who is playing</h5><div class="f5-set" data-r>${who.list.map((p) => `<button data-k="who" data-v="${p.id}"${p.id === who.cur ? ' class="on"' : ""}>${esc(p.name)}</button>`).join("")}${who.list.length < 6 ? `<button data-k="new">Add a player</button>` : ""}</div>` +
        `<div class="f5-set" data-r>${naming ? `<input class="f5-name" maxlength="14" placeholder="Name" value="${esc(me().name)}"><button data-k="named">Save the name</button>` : `<button data-k="name">Change the name</button>${who.list.length > 1 && who.cur ? `<button data-k="gone">Remove ${esc(me().name)}</button>` : ""}`}</div>` +
        `<p>Everybody has their own keys, skins, scores and medals.</p>` +
        (who.list.length > 1 ? opt("turns", "Take turns", "After every song the next player is up.") : "") +
        `<h5>So far</h5><div class="f5-stat">${[
          ["Songs", num(s.songs || 0)],
          ["Notes hit", num(s.hits || 0)],
          ["Hit", s.notes ? Math.round((100 * s.hits) / s.notes) + "%" : "\u2013"],
          ["Longest streak", num(s.streak || 0)],
          ["Full combos", num(s.fc || 0)],
          ["Days in a row", num(s.row || 0)],
        ]
          .map(([a, b]) => `<div><b>${b}</b>${a}</div>`)
          .join("")}</div>` +
        (H.length > 1
          ? `<canvas class="f5-hist" width="1080" height="150"></canvas><p>Your last ${H.length} songs: how much you hit, and in color how hard the level was.</p>`
          : "") +
        `<h5>Medals ${got} of ${MEDALS.length}</h5><div class="f5-med">${MEDALS.map((m) => `<div${o.medals[m[0]] ? ' class="on"' : ""}><i>${m[1]}</i><span><b>${m[2]}</b>${m[3]}</span></div>`).join("")}</div>`
      );
    },
  };
  const paint = () => {
    if (!ui.sheet) return;
    const was = ui.sheet.querySelector(".f5-in"),
      top = was && +was.dataset.p === sheet ? was.scrollTop : 0;
    ui.sheet.innerHTML = `<div class="f5-tabs">${PAGES.map((p, i) => `<button data-k="page" data-v="${i + 1}"${sheet === i + 1 ? ' class="on"' : ""}>${p}</button>`).join("")}<button data-k="done">Done</button></div><div class="f5-in" data-p="${sheet}">${pages[sheet] ? pages[sheet]() : ""}</div>`;
    ui.sheet.querySelector(".f5-in").scrollTop = top;
    box.classList.toggle("look", sheet === 2 || sheet === 5);
    ghost = sheet === 2 || sheet === 5 ? ghost || { at: performance.now() } : null;
    ghost || (said = null);
    ui.sheet.querySelectorAll("canvas[data-pv]").forEach(sample);
    const h = ui.sheet.querySelector(".f5-hist");
    h && history_(h);
    const n = ui.sheet.querySelector(".f5-name");
    n && (n.focus(), n.select());
    mark();
  };
  // six colors to mix: the lanes and the overdrive
  const mixer = () => {
    const c = hue < 0 ? null : hsl(o.mine[hue]);
    return (
      `<div class="f5-mix" data-r>${o.mine.map((v, i) => `<button data-k="hue" data-v="${i}"${hue === i ? ' class="on"' : ""}><i style="background:${v}"></i>${i < 5 ? "Lane " + (i + 1) : "Overdrive"}</button>`).join("")}</div>` +
      (c
        ? ["Hue", "Strength", "Light"]
            .map(
              (n, i) =>
                `<div class="f5-row val mixr" data-r><small>${n}</small><button data-k="tint" data-v="${i}" data-d="-1">\u2039</button><input type="range" tabindex="-1" data-tint="${i}" min="0" max="${i ? 100 : 360}" value="${Math.round(c[i])}"><button data-k="tint" data-v="${i}" data-d="1">\u203a</button></div>`,
            )
            .join("")
        : `<p>Pick one of them to change its color.</p>`)
    );
  };
  const hsl = (h) => {
      const [r, g_, b] = rgbOf(h).map((v) => v / 255),
        a = Math.max(r, g_, b),
        z = Math.min(r, g_, b),
        d = a - z,
        l = (a + z) / 2,
        s = d ? d / (1 - Math.abs(2 * l - 1)) : 0,
        q = !d ? 0 : a === r ? ((g_ - b) / d + 6) % 6 : a === g_ ? (b - r) / d + 2 : (r - g_) / d + 4;
      return [q * 60, s * 100, l * 100];
    },
    hex = ([h, s, l]) => {
      const f = (n) => {
        const k = (n + h / 30) % 12,
          v = l / 100 - (s / 100) * Math.min(l / 100, 1 - l / 100) * Math.max(-1, Math.min(k - 3, 9 - k, 1));
        return Math.round(255 * v)
          .toString(16)
          .padStart(2, "0");
      };
      return "#" + f(0) + f(8) + f(4);
    },
    tint = (i, v) => {
      const c = hsl(o.mine[hue]);
      c[i] = clamp(v, 0, i ? 100 : 360);
      i && (c[i] = clamp(c[i], i === 1 ? 1 : 12, i === 1 ? 100 : 97)); // (grey and black forget their hue)
      o.mine[hue] = hex(c);
    };
  // little pictures of what can be chosen
  const sample = (c) => {
    const [k, i_] = c.dataset.pv.split(":"),
      i = +i_,
      q = c.getContext("2d"),
      W = c.width,
      H = c.height,
      z = { shape: o.shape, road: o.road, look: o.look, solid: o.solid, stage: 0 };
    k === "skin" ? Fest.wear(z, i) : (z[k] = i);
    k === "shape" && (z.solid = 0);
    const col = LOOKS[z.look][1] || o.mine,
      G = { W, H, cx: W / 2, ys: H * 0.86, yv: -H * 0.42, x0: 0, y0: 0, lw: W * 0.2, n: 5 };
    q.fillStyle = "#17122e";
    q.fillRect(0, 0, W, H);
    if (k === "look") {
      col.forEach((v, l) => {
        q.fillStyle = v;
        const w = 120 / col.length;
        (q.beginPath(), q.roundRect(7 + l * w, 22, w - 4, 32, 7), q.fill());
      });
      return;
    }
    roadPaint(q, G, z.road, 0.9);
    // what else runs over the road
    if (z.road === 2 || z.road === 4 || z.road === 8)
      for (let j = 0; j < 7; j++) {
        const s = 1.12 / (1 + j * 0.42),
          s2 = 1.12 / (1 + (j + 1) * 0.42),
          y = (v) => G.yv + (G.ys - G.yv) * v,
          x = (l, v) => G.cx + l * G.lw * v;
        if (z.road === 2) ((q.fillStyle = "rgba(34,211,238,.5)"), q.fillRect(x(-2.5, s), y(s), 5 * G.lw * s, 1));
        else {
          q.fillStyle = z.road === 8 ? col[(j * 2) % 5] : "rgba(255,255,255,.17)";
          z.road === 8 && (q.globalAlpha = 0.4);
          for (let l = j % 2; l < 5; l += 2)
            (poly(q, [
              [x(l - 2.5, s), y(s)],
              [x(l - 1.5, s), y(s)],
              [x(l - 1.5, s2), y(s2)],
              [x(l - 2.5, s2), y(s2)],
            ]),
              q.fill());
          q.globalAlpha = 1;
        }
      }
    if (Fest.GROUND[z.road] && Fest.GROUND[z.road].run) {
      const R = Fest.GROUND[z.road].run,
        y = (v) => G.yv + (G.ys - G.yv) * v,
        x = (l, v) => G.cx + l * G.lw * v;
      q.strokeStyle = q.fillStyle = R.bars || R.dots || R.keys || R.waves || R.chevrons;
      q.globalAlpha = R.al;
      for (let j = 0; j < 5; j++) {
        const s = 1.05 / (1 + j * 0.34),
          e = 1.05 / (1 + (j + 0.5) * 0.34);
        if (R.bars)
          (poly(q, [
            [x(-2.5, s), y(s)],
            [x(2.5, s), y(s)],
            [x(2.5, e), y(e)],
            [x(-2.5, e), y(e)],
          ]),
            q.fill());
        else if (R.keys)
          for (let l = 1; l < 5; l++)
            (l + j) % 4 &&
              (poly(q, [
                [x(l - 2.7, s), y(s)],
                [x(l - 2.3, s), y(s)],
                [x(l - 2.3, e), y(e)],
                [x(l - 2.7, e), y(e)],
              ]),
              q.fill());
        else if (R.dots) for (let l = 1; l < 5; l++) q.fillRect(x(l - 2.5, s) - 1, y(s) - 1, 2, 2);
        else if (R.chevrons)
          (q.beginPath(),
            q.moveTo(x(-1.2, s), y(s)),
            q.lineTo(x(0, s * 0.93), y(s * 0.93)),
            q.lineTo(x(1.2, s), y(s)),
            (q.lineWidth = 4 * s),
            q.stroke());
        else {
          q.beginPath();
          for (let i = 0; i <= 12; i++) q.lineTo(x(-2.5 + (i * 5) / 12, s), y(s) + Math.sin(i * 1.9 + j * 3) * 1.6 * s);
          ((q.lineWidth = 1), q.stroke());
        }
      }
      q.globalAlpha = 1;
    }
    if (k === "road") return;
    if (z.solid) {
      (k === "solid"
        ? [
            [-1.05, 0.72, 0.1],
            [1.05, 0.72, 0.6],
            [0, 1, 0.35],
          ]
        : [
            [-2, 0.92, 0.2],
            [2, 0.86, 0.7],
            [-1, 0.64, 0.5],
            [1, 0.6, 0.9],
            [0, 0.98, 0.35],
          ]
      ).forEach(([l, s, u]) => {
        const w = G.lw * s * (k === "solid" ? 2.2 : 1.55),
          y = G.yv + (G.ys - G.yv) * s;
        q.drawImage(
          Solid.get(z.solid - 1, u, col[l < -1.2 ? 0 : l > 1.2 ? 4 : Math.round(l) + 2]),
          G.cx + l * G.lw * s * (k === "solid" ? 1.4 : 1) - w / 2,
          y - w * 0.72,
          w,
          w,
        );
      });
      return;
    }
    const n =
      k === "shape"
        ? [
            [-1, 0.62],
            [1, 0.62],
            [0, 1],
          ]
        : [
            [-2, 0.95],
            [-1, 0.68],
            [0, 1],
            [1, 0.6],
            [2, 0.86],
          ];
    n.forEach(([l, s]) => {
      const w = G.lw * s * (k === "shape" ? 1.9 : 1.15),
        x = G.cx + l * G.lw * s * (k === "shape" ? 1.35 : 1),
        y = G.yv + (G.ys - G.yv) * s;
      q.drawImage(gemOf(col[l + 2], "", z.shape), x - w / 2, y - (w * 124) / 480, w, (w * 124) / 240);
    });
  };
  const history_ = (c) => {
    const q = c.getContext("2d"),
      H = o.hist.slice(-40),
      w = c.width / Math.max(12, H.length);
    H.forEach((v, i) => {
      const h = Math.max(6, ((v[2] - 40) / 60) * (c.height - 24));
      q.fillStyle = ["#7ff0c0", "#3aa5ff", "#a86cff", "#ff8a3d", "#ff4a6a", "#ffd34d"][v[1]] || "#aaa";
      (q.beginPath(), q.roundRect(i * w + 3, c.height - h, w - 6, h, 6), q.fill());
      if (v[3])
        ((q.font = "22px sans-serif"),
          (q.textAlign = "center"),
          (q.fillStyle = "#ffe27a"),
          q.fillText("\u2605", i * w + w / 2, c.height - h - 5));
    });
  };
  const open_ = (p) => {
    if (!box || sheet) return;
    sheet = p == null ? pageAt : p;
    foc.sheet = foc.col = 0;
    const live = playing && !les;
    les && les.end();
    stopped = stopped || (live && !watch && !!songKey());
    live && stopped && S.playpause && S.playpause();
    drop();
    playing = !1;
    shut();
    paint();
    ui.sheet.classList.add("on");
    box.classList.add("set");
    document.body.classList.add("f5set");
  };
  const shutSheet = (stay) => {
    if (!sheet) return;
    pageAt = sheet;
    sheet = 0;
    ask = ghost = said = null;
    naming = !1;
    hue = -1;
    ui.sheet.classList.remove("on");
    box.classList.remove("set", "look");
    document.body.classList.remove("f5set");
    panel();
    wake();
    if (stay) return; // (a lesson begins: the song waits)
    stopped && !playing && pause();
    stopped = !1;
  };
  const note = (t) => {
    const p = ui.sheet && ui.sheet.querySelector(".tip");
    p && ((p.textContent = t), p.classList.add("hot"), p.scrollIntoView({ block: "nearest" }));
    clearTimeout(noteT);
    const at_ = sheet;
    noteT = setTimeout(() => sheet && sheet === at_ && !ask && !naming && paint(), 2600);
  };
  // the new key or button for something (null: never mind). What had it before gets the old one
  const asked = (c) => {
    const { d, a } = ask,
      m = d === "kb" ? o.kb : o.pad;
    ask = null;
    if (c && c !== m[a]) {
      const w = ACTS.map((q) => q[0]).find((x) => m[x] === c);
      w && (m[w] = m[a]);
      m[a] = c;
      geo = {};
      save();
      panel();
      paint();
      w && (o.strum || w[0] !== "s") && note(`${ACTS.find((q) => q[0] === w)[1]} is on ${d === "kb" ? keyName(m[w]) : btnName(m[w])} now.`);
    } else paint();
  };
  // a look as a text, and back
  const packed = () =>
      "LYRICS-LOOK-" + LOOK.map((k) => Math.round(o[k]).toString(36)).join(".") + "-" + o.mine.map((c) => c.slice(1)).join("."),
    unpack = (t) => {
      const m = String(t).match(/LYRICS-LOOK-([0-9a-z.]+)-((?:[0-9a-f]{6}\.){5}[0-9a-f]{6})/i);
      if (!m) return null;
      const v = m[1].split(".").map((x) => parseInt(x, 36));
      if (v.length < 19 || v.length > LOOK.length || v.some((x) => !isFinite(x))) return null; // (19: what a look held before 7.8)
      return { v, mine: m[2].split(".").map((c) => "#" + c.toLowerCase()) };
    },
    wear = (l) => {
      Object.assign(o, Fest.EXTRA);
      LOOK.forEach((k, i) => {
        const x = l.v[i];
        if (x == null) return;
        if (OPT[k]) OPT[k][x] != null && (o[k] = x);
        else if (NUM[k]) o[k] = clamp(x, NUM[k][0], NUM[k][1]);
      });
      l.mine && (o.mine = l.mine.slice());
      changed("all");
    };

  // ----- everybody who plays
  const me = () => who.list.find((p) => p.id === who.cur) || who.list[0],
    become = (id) => {
      if (id === who.cur) return;
      save();
      who.cur = id;
      write(WHO, who);
      const { turns } = o; // (this one is about everybody)
      load();
      o.turns = turns;
      art = null;
      geo = {};
      lettering();
      drop();
      if (run && !les) {
        const k = run.key,
          g0 = [grid, gridOf, old];
        fresh(k);
        [grid, gridOf, old] = g0;
        run.pick = !0;
        run.clean = gt < 12;
        shown = 0;
      }
      frame();
      panel();
      sheet && paint();
    },
    handOver = () => {
      // the next player is up
      if (les || !turn || !run || !run.end) return;
      const p = turn;
      turn = null;
      become(p.id);
      say(`${p.name.toUpperCase()}, YOU ARE UP`, "#7ff0c0");
    },
    nextUp = () => who.list[(who.list.findIndex((p) => p.id === who.cur) + 1) % who.list.length];
  let session = [], // the scores since the game was opened
    turn = null; // who is up with the next song

  // ----- medals
  const MEDALS = [
    ["first", "\u266a", "Opening act", "Finish a song"],
    ["ten", "\u266b", "Regular", "Finish 10 songs"],
    ["fifty", "\u2669", "House band", "Finish 50 songs"],
    ["n1", "\u25cf", "Warmed up", "Hit 1,000 notes"],
    ["n10", "\u25cf", "Busy hands", "Hit 10,000 notes"],
    ["n50", "\u25cf", "Unstoppable", "Hit 50,000 notes"],
    ["s50", "\u2192", "On a roll", "50 notes in a row"],
    ["s100", "\u2192", "Hundred", "100 notes in a row"],
    ["s300", "\u2192", "Three hundred", "300 notes in a row"],
    ["s700", "\u2192", "Machine", "700 notes in a row"],
    ["star", "\u2605", "Five stars", "Get five stars"],
    ["gold", "\u2605", "Gold stars", "Get gold stars"],
    ["fc", "\u221e", "Full combo", "Miss nothing in a whole song"],
    ["fc3", "\u221e", "Expert combo", "Full combo on Expert"],
    ["fc4", "\u221e", "Expert+ combo", "Full combo on Expert+"],
    ["p98", "\u25ce", "Sharp", "Hit 98% of a song"],
    ["perf", "\u25ce", "Dead center", "Nine of ten hits perfect"],
    ["hard", "\u25b2", "Climber", "80% on Hard"],
    ["exp", "\u25b2", "Expert", "80% on Expert"],
    ["exp2", "\u25b2", "Expert+", "80% on Expert+"],
    ["solo", "\u266c", "Soloist", "A perfect solo"],
    ["saved", "\u2665", "Encore", "Save the crowd and finish"],
    ["ods", "\u26a1\ufe0e", "High voltage", "Four overdrives in one song"],
    ["blind", "\u25d1", "By heart", "80% with notes that hide"],
    ["strict", "\u2021", "No mashing", "80% with wrong presses counting"],
    ["razor", "\u2020", "Razor", "80% with Razor judging"],
    ["mirror", "\u21c4", "Other way round", "80% mirrored or shuffled"],
    ["parts", "\u2726", "One-man band", "Play all five parts"],
    ["up", "\u2197", "Personal best", "Beat your best by a tenth"],
    ["drill", "\u21bb", "Practice room", "Five rounds of one part"],
    ["grad", "\u2713", "Graduate", "Finish every lesson"],
    ["days", "\u2600", "Every day", "Play on five days in a row"],
  ];
  let won = []; // medals of this song
  const medal = (id, v) => {
    if (seat) return;
    if (id === "streak") return [50, 100, 300, 700].forEach((n) => v >= n && medal("s" + n, 1));
    if (!v || o.medals[id] || watch) return;
    o.medals[id] = Date.now();
    const m = MEDALS.find((q) => q[0] === id);
    won.push(m);
    window.__toast && window.__toast(`Medal: ${m[2]}`, 2600);
    save();
  };
  const tally = (r) => {
    const s = o.stat,
      day = Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 864e5);
    s.songs = (s.songs || 0) + 1;
    s.notes = (s.notes || 0) + r.got;
    s.hits = (s.hits || 0) + r.hit;
    s.streak = Math.max(s.streak || 0, r.streak);
    r.fc && (s.fc = (s.fc || 0) + 1);
    if (s.day !== day) ((s.row = s.day === day - 1 ? (s.row || 0) + 1 : 1), (s.day = day));
    s.parts = (s.parts || 0) | (1 << o.part);
    o.hist.push([Math.floor(Date.now() / 60000), o.adapt ? run.lv : o.level, r.pct, r.fc ? 1 : 0, Math.round(run.score)]);
    o.hist.length > 200 && o.hist.splice(0, o.hist.length - 200);
    const good = r.pct >= 80 && r.whole && !helped();
    medal("first", 1);
    medal("ten", s.songs >= 10);
    medal("fifty", s.songs >= 50);
    medal("n1", s.hits >= 1e3);
    medal("n10", s.hits >= 1e4);
    medal("n50", s.hits >= 5e4);
    medal("streak", r.streak);
    medal("star", r.r > 4);
    medal("gold", r.r > 5);
    const own = !helped() && r.whole;
    medal("fc", r.fc && own);
    medal("fc3", r.fc && own && (o.level === 3 || o.level === 4) && !o.adapt);
    medal("fc4", r.fc && own && o.level === 4 && !o.adapt);
    medal("p98", own && r.pct >= 98);
    medal("perf", own && r.hit > 60 && run.n[3] / r.hit >= 0.9);
    medal("hard", good && !o.adapt && o.level > 1 && o.level < 5);
    medal("exp", good && !o.adapt && o.level > 2 && o.level < 5);
    medal("exp2", good && !o.adapt && o.level === 4);
    medal(
      "solo",
      run.solos.some((c) => c.done && c.all > 11 && c.hit === c.all),
    );
    medal("saved", run.saved && r.whole);
    medal("ods", run.ods > 3);
    medal("blind", good && (o.sight || o.cover > 29));
    medal("strict", good && o.strict);
    medal("razor", good && o.judge === 3);
    medal("mirror", good && o.order);
    medal("parts", s.parts === 31);
    medal("days", s.row >= 5);
    // points for the level that all games share: what was hit counts, a harder level counts more
    seat ||
      (run.xp =
        r.got > 20
          ? Club.add(
              (r.pct * (0.6 + 0.2 * Math.min(4, run.lv == null || !o.adapt ? o.level : run.lv)) + (r.fc ? 40 : 0)) * (r.whole ? 1 : 0.4),
            )
          : 0);
  };

  // ----- lessons: a clock, a small band and some notes of their own
  let snd = null;
  const tone = (f, at_, dur, vol, type = "triangle") => {
      const q = snd.createOscillator(),
        a = snd.createGain();
      q.type = type;
      q.frequency.setValueAtTime(f, at_);
      a.gain.setValueAtTime(0.0001, at_);
      a.gain.exponentialRampToValueAtTime(vol, at_ + 0.008);
      a.gain.exponentialRampToValueAtTime(0.0001, at_ + dur);
      (q.connect(a), a.connect(snd.destination), q.start(at_), q.stop(at_ + dur + 0.02));
      return q;
    },
    hiss = (at_, dur, vol) => {
      const n = Math.floor(snd.sampleRate * dur),
        b = snd.createBuffer(1, n, snd.sampleRate),
        d = b.getChannelData(0),
        s = snd.createBufferSource(),
        a = snd.createGain(),
        f = snd.createBiquadFilter();
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2;
      ((s.buffer = b), (f.type = "highpass"), (f.frequency.value = 5000), (a.gain.value = vol));
      (s.connect(f), f.connect(a), a.connect(snd.destination), s.start(at_));
    };
  // p: one step after the other. 2: a note on lane 2 (from 0), 1+3: two at once, 2:4: held for four steps, *2: it glows
  const LESSONS = [
    {
      id: "one",
      n: "The first notes",
      d: "One key, on the beat",
      bpm: 84,
      div: 1,
      p: "2 . 2 . 2 . 2 . 2 2 2 . 2 2 2 . 1 . 1 . 3 . 3 . 1 2 3 . 3 2 1 .",
      say: [
        [-4, "Notes roll towards you. Press {l2} when one reaches its pad"],
        [8, "Good. Keep your eyes on the notes that are about to arrive"],
        [16, "Now the lanes beside it"],
      ],
    },
    {
      id: "all",
      n: "All the lanes",
      d: "Every finger gets one",
      bpm: 88,
      div: 1,
      p: "0 . 1 . 2 . 3 . 4 . 3 . 2 . 1 . 0 1 2 . 2 3 4 . 4 3 2 . 2 1 0 .",
      say: [
        [-4, "Leave your fingers on the keys. Each one has its own lane"],
        [16, "A little closer together"],
      ],
    },
    {
      id: "long",
      n: "Hold it",
      d: "Notes with a tail",
      bpm: 92,
      div: 1,
      p: "2:3 . . . 1:3 . . . 3:3 . . . 0:3 . . . 4:2 . . 2 1:2 . . 3 2:4 . . . .",
      say: [
        [-4, "A note with a tail wants to be held until the tail is through"],
        [16, "Then right on to the next one"],
      ],
    },
    {
      id: "two",
      n: "Two at once",
      d: "The white line joins them",
      bpm: 88,
      div: 1,
      p: "1+3 . . . 1+3 . 1+3 . 0+2 . . . 2+4 . 2+4 . 1 3 1+3 . 0 2 0+2 . 2 4 2+4 . 1+3 1+3 1+3 .",
      say: [[-4, "Two notes on one line belong together: press both keys"]],
    },
    {
      id: "power",
      n: "Overdrive",
      d: "Double points when you need them",
      bpm: 100,
      div: 1,
      p: "2 1 2 3 *1 *2 *3 *2 1 2 3 4 *3 *2 *1 *2 3 . 2 . 1 2 3 2 1 2 3 2 1+3 . 1+3 .",
      say: [
        [-4, "Hit every note of a glowing stretch and the bar under the pads fills up"],
        [16, "Now press {od}: everything counts double"],
      ],
    },
    {
      id: "run",
      n: "Twice as fast",
      d: "Two notes to a beat",
      bpm: 92,
      div: 2,
      p: "2 . 2 . 2 2 2 . 1 . 1 . 1 1 1 . 1 2 3 . 3 2 1 . 0 1 2 3 4 . . . 4 3 2 1 0 . . . 1 2 1 2 3 2 3 2 1 2 3 4 3 2 1 . 2 . . .",
      say: [[-4, "Let the beat carry you. Do not rush the short ones"]],
    },
    {
      id: "off",
      n: "Off the beat",
      d: "Between the clicks",
      bpm: 90,
      div: 2,
      p: "2 . . 2 . . 2 . 2 . . 2 . . 2 . . 1 . 1 . 1 . 1 . 3 . 3 . 3 . 3 1 . . 3 . . 1 . 3 . . 1 . . 3 . 2 . 2 2 . 2 2 .",
      say: [[-4, "Some notes sit between the beats. The lines on the road show where the beat is"]],
    },
    {
      id: "burst",
      n: "Bursts",
      d: "What Expert is made of",
      bpm: 96,
      div: 4,
      p: "2 . . . 2 . . . 1 2 3 . . . . . 3 2 1 . . . . . 1 2 1 2 . . . . 3 2 3 2 . . . . 0 1 2 3 . . . . 4 3 2 1 . . . . 1 2 3 2 1 . . . 3 2 1 2 3 . . . 0 1 2 3 4 . . . 2 . . . . . . .",
      say: [[-4, "A few quick notes, then room to breathe. Roll your fingers over them"]],
    },
    {
      id: "time",
      n: "Set my timing",
      d: "For your ears, screen and keys",
      bpm: 100,
      div: 1,
      any: 1,
      p: "2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2",
      say: [[-4, "Close your eyes if you like. Tap any key along with the clicks"]],
    },
  ];
  const lesson = (i) => {
    const L = LESSONS[i];
    if (!L || !box) return;
    const live = playing && !les;
    les && les.end();
    if (live && S.playpause) (S.playpause(), (stopped = !0));
    shutSheet(!0);
    shut();
    try {
      snd = snd || new (window.AudioContext || window.webkitAudioContext)();
      snd.resume && snd.resume();
    } catch {
      snd = null;
    }
    const T = 60 / L.bpm,
      clock = () => (snd && snd.state === "running" ? snd.currentTime : performance.now() / 1000),
      steps = L.p.split(" "),
      N = [];
    let od = 0,
      lit = !1;
    steps.forEach((s, k) => {
      const g_ = s[0] === "*";
      if (g_ && !lit) od++;
      if (s !== ".") lit = g_;
      s !== "." &&
        s
          .replace("*", "")
          .split("+")
          .forEach((x, j) => {
            const [l, n] = x.split(":").map(Number);
            N.push({
              id: k * 10 + j,
              t: 4 * T + (k * T) / L.div,
              lane: l,
              len: n ? ((n - 0.15) * T) / L.div : 0,
              kind: "Lead",
              s: "",
              x: k / L.div,
              od: g_ ? od : undefined,
            });
          });
    });
    let t0_ = null, // when it began, on its own clock
      was = null,
      held_ = 0,
      next = 0;
    const total = 4 + steps.length / L.div;
    les = {
      i,
      L,
      T,
      any: L.any,
      dur: total * T + 1.2,
      stop: !1,
      now: (t = performance.now()) => {
        // (the sound card may only wake up a moment after the click: the count starts then)
        const src = snd && snd.state === "running" ? "s" : "p";
        if (t0_ == null || src !== was) ((t0_ = clock() - (t0_ == null ? -0.35 : held_)), (was = src));
        les.stop || (held_ = clock() - t0_);
        return held_ - lag_() - (les.stop ? 0 : (performance.now() - t) / 1000); // (as it was when this picture began)
      },
      pause: () => {
        if (les.stop) ((t0_ = clock() - held_), (les.stop = !1));
        else (les.now(), (les.stop = !0));
      },
      // the band: a kick and a hat, a little ahead of time
      band: () => {
        if (!snd || snd.state !== "running" || les.stop || t0_ == null) return;
        for (; next < total * 2 && t0_ + (next * T) / 2 < clock() + 0.2; next++) {
          const at_ = Math.max(clock(), t0_ + (next * T) / 2),
            b = next / 2;
          if (t0_ + (next * T) / 2 < clock() - 0.05) continue; // (the sound came on late)
          if (b < 4) next % 2 || tone(b % 4 ? 880 : 1320, at_, 0.07, 0.16, "square");
          else if (L.id === "time") next % 2 || (tone(1400, at_, 0.05, 0.2, "square"), hiss(at_, 0.03, 0.2));
          else if (next % 2) hiss(at_, 0.04, 0.12);
          else {
            tone(b % 2 ? 190 : 62, at_, 0.16, b % 2 ? 0.12 : 0.5, "sine");
            b % 2 ? hiss(at_, 0.11, 0.2) : tone([110, 87.3, 130.8, 98][Math.floor((b - 4) / 4) % 4], at_, T * 1.7, 0.16);
          }
        }
      },
      // every note that is hit sounds
      wake: () => snd && snd.state !== "running" && snd.resume && snd.resume().catch(() => {}),
      play: (n) =>
        snd &&
        snd.state === "running" &&
        L.id !== "time" &&
        tone([329.6, 392, 440, 523.3, 659.3][n.lane], clock(), n.len ? n.len + 0.1 : 0.32, 0.22),
      end: () => {
        les = null;
        run = null;
        playing = !1; // (the song still waits)
      },
      notes: N,
    };
    const lag_ = () => (SYNC.state().clk ? SYNC.lat() : (snd && (snd.outputLatency || snd.baseLatency)) || 0);
    watch = !1;
    panel();
  };
  const lessonOver = () => {
    const { L, i } = les,
      n = run.n,
      hit = n[1] + n[2] + n[3],
      pct = Math.round((100 * hit) / Math.max(1, run.got));
    run.end = !0;
    let text = "";
    if (L.id === "time") {
      const e = run.offs
        .map((q) => q.d + o.cal)
        .slice(3)
        .sort((a, b) => a - b);
      if (e.length > 9) {
        o.cal = clamp(e[e.length >> 1], -0.2, 0.2);
        o.done.time = 100;
        text = `Your timing is set to ${o.cal > 0 ? "+" : ""}${Math.round(o.cal * 1000)} ms. Hits now count from where you really hear and press them.`;
      } else text = "That were too few taps to go by. Try it once more and tap along with every click.";
    } else {
      o.done[L.id] = Math.max(o.done[L.id] || 0, pct);
      text =
        pct > 94
          ? "That sits."
          : pct > 74
            ? "Good. Once more for the last few, or go on."
            : `Take your time. ${tips()[0] || "Watch the pads and let the beat carry you."}`;
    }
    medal(
      "grad",
      LESSONS.every((q) => o.done[q.id] != null),
    );
    save();
    const nx = LESSONS[i + 1];
    showCard(
      `<small>Lesson ${i + 1} of ${LESSONS.length}</small><h3>${L.n}</h3>` +
        (L.id === "time" ? "" : `<div class="f5-big">${pct}%</div>`) +
        `<p>${text}</p>`,
      (nx && (pct > 59 || L.id === "time")
        ? `<button data-k="lesson" data-v="${i + 1}">Next: ${nx.n}</button><button data-k="again">Once more</button>`
        : `<button data-k="again">Once more</button>${nx ? `<button data-k="lesson" data-v="${i + 1}">Next: ${nx.n}</button>` : ""}`) +
        `<button data-k="school">All lessons</button>`,
    );
  };

  // ----- moving through all of that with a controller (in the settings also with the arrow keys)
  const foc = { panel: 1, card: 0, sheet: 0, col: 0, on: !1 };
  const surface = () => (sheet ? "sheet" : card ? "card" : !playing && box ? "panel" : "");
  const rows = (s) => [...ui[s].querySelectorAll("[data-r]")];
  const mark = () => {
    const s = surface();
    if (!s || !ui[s]) return;
    box.querySelectorAll(".sel, .cur").forEach((e) => e.classList.remove("sel", "cur"));
    if (!foc.on) return;
    const r = rows(s),
      el = r[(foc[s] = clamp(foc[s], 0, r.length - 1))];
    if (!el) return;
    el.classList.add("sel");
    const b = el.matches("button") || el.matches(".val") ? [] : [...el.querySelectorAll("button")];
    const at_ = b[clamp(foc.col, 0, b.length - 1)];
    at_ && at_.classList.add("cur");
    sheet && (el.matches(".f5-tiles") && at_ ? at_ : el).scrollIntoView({ block: "nearest" });
  };
  const nav = (n) => {
    const s = surface(),
      w = {
        b12: "u",
        b13: "d",
        b14: "l",
        b15: "r",
        "a1-": "u",
        "a1+": "d",
        "a0-": "l",
        "a0+": "r",
        b0: "ok",
        b1: "no",
        b4: "pl",
        b5: "pr",
      }[n];
    if (!s || !w || (w[0] === "p" && s !== "sheet")) return !1;
    if (s === "card" && performance.now() - card.at < 900) return !0; // (fingers are still playing when the result comes up)
    if (w === "no") {
      s === "sheet" ? shutSheet() : s === "card" ? (les ? school() : shut()) : pause();
      return !0;
    }
    if (w[0] === "p") {
      sheet = ((sheet - 1 + (w === "pr" ? 1 : PAGES.length - 1)) % PAGES.length) + 1;
      foc.sheet = foc.col = 0;
      foc.on = !0;
      paint();
      return !0;
    }
    if (!foc.on) {
      foc.on = !0;
      mark();
      if (s !== "card" || w !== "ok") return !0;
    }
    const el = rows(s)[foc[s]];
    if (el && el.matches(".f5-tiles") && (w === "u" || w === "d")) {
      // tiles stand in rows of their own
      const b = [...el.querySelectorAll("button")],
        per = b.filter((x) => x.offsetTop === b[0].offsetTop).length || 1,
        to = clamp(foc.col, 0, b.length - 1) + (w === "d" ? per : -per);
      if (to >= 0 && to < b.length) return ((foc.col = to), mark(), !0);
      foc.col = w === "d" ? 0 : foc.col;
    }
    if (w === "u" || w === "d") foc[s] += w === "d" ? 1 : -1;
    else if (el) {
      const b = el.matches("button") ? [el] : [...el.querySelectorAll("button")];
      if (el.matches(".val")) b[w === "l" ? 0 : b.length - 1].click();
      else if (w === "ok") b.length && b[clamp(foc.col, 0, b.length - 1)].click();
      else if (s === "card") foc[s] += w === "r" ? 1 : -1;
      else foc.col = clamp(foc.col + (w === "r" ? 1 : -1), 0, Math.max(0, b.length - 1));
    }
    mark();
    wake();
    return !0;
  };
  const school = () => {
    les && les.end();
    shut();
    open_(1);
  };

  // ----- the result
  const showCard = (h, btns) => {
    ui.card.innerHTML = h + `<div class="f5-go">${btns.replace(/<button/g, "<button data-r")}</div>`;
    ui.card.classList.add("on");
    card = { at: performance.now(), to: run.score, key: les ? "" : run.key };
    ui.card.style.removeProperty("--left");
    foc.card = 0;
    mark();
  };
  // what would help most, from how it went
  const tips = () => {
    const N = run.notes.filter((n) => n.r && n.r !== -2),
      T = [],
      rate = (q) => (q.length ? q.filter((n) => n.r > 0).length / q.length : 1),
      all = rate(N),
      at_ = {};
    if (N.length < 20) return T;
    N.forEach((n) => (at_[n.t.toFixed(3)] = (at_[n.t.toFixed(3)] || 0) + 1));
    const off = run.offs.map((q) => q.d * 1000),
      mid = off.reduce((a, b) => a + b, 0) / Math.max(1, off.length),
      two = N.filter((n) => at_[n.t.toFixed(3)] > 1),
      quick = N.filter((n, i) => i && n.t - N[i - 1].t < 0.21 && n.t - N[i - 1].t > 0.01),
      by = [...Array(NL).keys()]
        .map((l) => [rate(N.filter((n) => n.ln === l)), l, N.filter((n) => n.ln === l).length])
        .filter((v) => v[2] * (1 - v[0]) > 2.5),
      low = by.sort((a, b) => a[0] - b[0])[0],
      half = N[N.length >> 1].t,
      add = (w, t) => T.push([w, t]);
    if (off.length > 20 && Math.abs(mid) > 14 && !o.auto)
      add(3, `You are ${Math.round(Math.abs(mid))} ms ${mid < 0 ? "early" : "late"} on average. Set my timing in Learn fixes that.`);
    if (quick.length > 11 && rate(quick) < all - 0.07)
      add(
        all - rate(quick),
        `Fast runs are the hard part (${Math.round(rate(quick) * 100)}% hit).${o.sp < 1.6 ? " A higher note speed gives them more room." : " Practise one of them at a time."}`,
      );
    if (two.length > 11 && rate(two) < all - 0.07)
      add(all - rate(two), `Two at once trip you up (${Math.round(rate(two) * 100)}% hit). Look for the white line.`);
    if (low && low[0] < all - 0.08)
      add(all - low[0], `Your weakest lane is ${nameOf("l" + KEY5[low[1]])} (${Math.round(low[0] * 100)}% hit).`);
    if (run.early > 4) add(0.12, `You let go of ${run.early} long notes too soon. Hold them until the tail is through.`);
    if (run.strays > 20) add(0.1, `${run.strays} presses hit nothing. Fewer, calmer presses keep the streak alive.`);
    if (all < 0.9 && rate(N.filter((n) => n.t > half)) < rate(N.filter((n) => n.t <= half)) - 0.09)
      add(0.11, "The second half went worse than the first. Practise it on its own from the song map.");
    if (!T.length && all > 0.96)
      add(
        0,
        o.level < 4
          ? "That was too easy for you. Go up a level."
          : o.sight || o.strict
            ? "Next to nothing left to improve."
            : "Try notes that fade out, or let wrong presses count.",
      );
    return T.sort((a, b) => b[0] - a[0]).map((t) => t[1]);
  };
  // how the song went, from left to right; and how early or late the hits were
  const graph = (c) => {
    const q = c.getContext("2d"),
      W = c.width,
      H = c.height,
      N = run.notes.filter((n) => n.r && n.r !== -2);
    if (N.length < 2) return;
    const wide = W * 0.72,
      a = N[0].t,
      z = N[N.length - 1].t,
      k = 44,
      top = [...Array(k)].map(() => [0, 0]);
    N.forEach((n) => {
      const b = top[Math.min(k - 1, Math.floor(((n.t - a) / (z - a + 0.01)) * k))];
      (b[0]++, n.r > 0 && b[1]++);
    });
    const most = Math.max(...top.map((b) => b[0]));
    top.forEach((b, i) => {
      if (!b[0]) return;
      const h = (b[0] / most) * (H - 10),
        g_ = h * (b[1] / b[0]),
        w = wide / k;
      q.fillStyle = "rgba(255,110,125,.75)";
      (q.beginPath(), q.roundRect(i * w + 1, H - h, w - 2, h, 3), q.fill());
      q.fillStyle = b[1] === b[0] ? "#7ff0c0" : "#5fb7ff";
      g_ > 1 && (q.beginPath(), q.roundRect(i * w + 1, H - g_, w - 2, g_, 3), q.fill());
    });
    const x0 = wide + W * 0.05,
      w = W - x0,
      win = wins()[2],
      B = Array(21).fill(0);
    run.offs.forEach((v) => B[clamp(Math.round((v.d / win) * 10) + 10, 0, 20)]++);
    const m = Math.max(1, ...B);
    B.forEach((v, i) => {
      const h = (v / m) * (H - 34);
      q.fillStyle = Math.abs(i - 10) / 10 <= wins()[0] / win ? "#ffe27a" : "#a9c4ff";
      h && q.fillRect(x0 + (i * w) / 21 + 0.5, H - 28 - h, w / 21 - 1, h);
    });
    q.fillStyle = "rgba(255,255,255,.7)";
    q.fillRect(x0 + w / 2 - 0.75, 0, 1.5, H - 28);
    q.font = `600 20px ${SYSF}`;
    ((q.textAlign = "left"), q.fillText("early", x0, H - 5), (q.textAlign = "right"), q.fillText("late", W, H - 5));
  };
  const weakest = () => {
    const c = (run.sec || [])
      .map((s) => {
        const q = run.notes.filter((n) => n.t >= s.a && n.t < s.b && n.r && n.r !== -2);
        return { a: s.a, b: s.b, n: q.length, k: q.length ? q.filter((n) => n.r > 0).length / q.length : 1 };
      })
      .filter((s) => s.n > 7 && s.n * (1 - s.k) > 1.5)
      .sort((x, y) => x.k - y.k)[0];
    return c && c.k < 0.93 ? c : null;
  };
  const result = () => {
    if (run.end || run.got < 12 || lp) return;
    if (les) return lessonOver();
    run.end = !0;
    won = [];
    run.solos.forEach((c) => c.seen && !c.done && soloEnd(c));
    const n = run.n,
      hit = n[1] + n[2] + n[3],
      k = run.score / Math.max(1, run.max),
      r = STARS.filter((v) => k >= v).length;
    if (seat)
      return seat.room.done(seat, {
        s: Math.round(run.score),
        r,
        p: Math.round((100 * hit) / run.got),
        n: n.slice(),
        best: run.best,
        fc: !n[0] && !run.strays,
        key: run.key,
        track: run.track,
        artist: run.artist,
        off: run.offs.length ? run.offs.reduce((a, q) => a + Math.abs(q.d), 0) / run.offs.length : 0,
      });
    const key = bestKey(run.key),
      was = o.best[key],
      // a score counts when the song was played from the start
      whole = run.full ? run.got > run.all * 0.85 || (o.adapt && run.t0 < 30) : run.t0 < 30,
      best = !watch && run.clean && whole && (!was || run.score > was.s),
      fc = !n[0] && !run.strays && !watch && whole,
      pct = Math.round((100 * hit) / run.got),
      goal =
        !o.goal || watch || !whole
          ? null
          : o.goal === 1
            ? was
              ? run.score > was.s
              : null
            : o.goal === 5
              ? r > 4
              : o.goal === 4
                ? fc
                : (100 * hit) / run.got >= (o.goal === 2 ? 90 : 95);
    if (best) {
      delete o.best[key];
      o.best[key] = { s: Math.round(run.score), r, p: pct, fc, g: run.pace.map(Math.round) };
      medal("up", was && run.score > was.s * 1.1);
    }
    if (!watch && hit) tally({ got: run.got, hit, streak: run.best, fc, r, pct, whole });
    if (o.recall && !watch) recall(!0);
    save();
    const m = S.meta || {},
      off = run.offs.map((q) => q.d * 1000),
      mid = off.reduce((a, b) => a + b, 0) / Math.max(1, off.length),
      by = [...Array(NL).keys()].map((l) => {
        const q = run.notes.filter((z) => z.ln === l && z.r && z.r !== -2);
        return q.length ? q.filter((z) => z.r > 0).length / q.length : null;
      }),
      next =
        !watch && whole && !o.adapt && o.level < 5
          ? pct >= 93 && r > 4 && o.level < 4
            ? o.level + 1
            : pct < 60 && o.level
              ? o.level - 1
              : -1
          : -1,
      solos = run.solos.filter((c) => c.done && c.all > 11),
      weak = !watch && weakest(),
      tip = watch ? [] : tips().slice(0, 1),
      f = watch || !whole ? null : foe(run.key),
      rules = bonus();
    if (!watch && who.list.length > 1) {
      session.push({ id: who.cur, name: me().name, s: Math.round(run.score), p: pct, key: run.key });
      turn = o.turns ? nextUp() : null;
    }
    const table = session
      .filter((q) => q.key === run.key)
      .sort((a, b) => b.s - a.s)
      .slice(0, 4);
    showCard(
      `<small>${esc(watch ? "Played by the app" : partName())} \u00b7 ${levelName()}${Math.abs(rules - 1) > 0.001 && !watch ? ` \u00b7 ${+rules.toFixed(2)}\u00d7 points` : ""}</small><h3>${esc(run.track || m.track || "")}</h3><em>${esc(run.artist || m.artist || "")}</em>` +
        `<div class="f5-stars${r > 5 ? " gold" : ""}">${[0, 1, 2, 3, 4].map((i) => `<i class="${i < r ? "on" : ""}" style="--i:${i}">\u2605</i>`).join("")}</div>` +
        `<strong data-to="${Math.round(run.score)}">0</strong>` +
        (best && was
          ? `<u>New best, ${num(run.score - was.s)} more than before</u>`
          : best
            ? `<u>First score on this song</u>`
            : !watch && !whole
              ? `<u class="no">Play it from the start to set a score</u>`
              : "") +
        (f && f.on
          ? run.score > f.s
            ? `<u class="ok">You beat ${esc(f.by)} by ${num(run.score - f.s)}</u>`
            : `<u class="no">${num(f.s - run.score)} behind ${esc(f.by)}</u>`
          : "") +
        (fc ? `<u class="fc">Full combo</u>` : "") +
        (goal == null ? "" : `<u class="${goal ? "ok" : "no"}">${goal ? "Goal reached" : "Goal missed"}</u>`) +
        won.map((w) => `<u class="md">Medal: ${w[2]}</u>`).join("") +
        (run.xp ? `<u class="md">+${run.xp} for level ${Club.level().l + 1}</u>` : "") +
        `<ul>${[
          ["Perfect", n[3]],
          ["Great", n[2]],
          ["Good", n[1]],
          ["Missed", n[0]],
          ["Hit", pct + "%"],
          ["Longest streak", run.best],
        ]
          .map(([a, b]) => `<li><b>${b}</b>${a}</li>`)
          .join("")}</ul>` +
        (watch
          ? ""
          : `<canvas class="f5-graph" width="980" height="132"></canvas>` +
            `<div class="f5-by">${by.map((v, l) => `<div><i><s style="height:${v == null ? 0 : Math.max(4, Math.round(v * 100))}%;background:${HUE[l]}"></s></i>${v == null ? "\u2013" : Math.round(v * 100) + "%"}</div>`).join("")}<p>${
              Math.abs(mid) < 4
                ? "Your hits sit right on the beat."
                : `Your hits come ${Math.abs(Math.round(mid))} ms ${mid < 0 ? "early" : "late"} on average.`
            }${solos.length ? `<br>Solos: ${solos.map((c) => Math.floor((100 * c.hit) / c.all) + "%").join(", ")}` : ""}${tip.length ? `<br><b>${esc(tip[0])}</b>` : ""}</p></div>`) +
        (table.length > 1
          ? `<ol class="f5-tab">${table.map((q) => `<li${q.id === who.cur ? ' class="on"' : ""}><b>${esc(q.name)}</b>${num(q.s)}</li>`).join("")}</ol>`
          : "") +
        (turn && table.length < 2 ? `<u class="ok">Next up: ${esc(turn.name)}</u>` : ""),
      `<button data-k="again">${turn ? esc(turn.name) + " plays it" : "Play it again"}</button>` +
        (next >= 0 && !turn ? `<button data-k="try" data-v="${next}">Try it on ${CHART.LV[next].name}</button>` : "") +
        (weak ? `<button data-k="weak">Practise the hardest part</button>` : ""),
    );
    const g_ = ui.card.querySelector(".f5-graph");
    g_ && graph(g_);
    fc && ((X.cheer = 1), S.Q && S.Q.fx && X.drop(1));
  };
  const shut = () => {
    card = null;
    ui.card && ui.card.classList.remove("on");
  };

  // ----- the picture
  let geo = {},
    cv = null,
    wv = null, // the picture of the world beside the road
    g = null,
    art = null;
  let K = 2.5; // how strongly the road runs into the distance
  const mk = (w, h, f) => {
      const c = document.createElement("canvas");
      c.width = Math.max(1, Math.round(w));
      c.height = Math.max(1, Math.round(h));
      f(c.getContext("2d"), w, h);
      return c;
    },
    rgbOf = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)),
    mixed = (a, b, k, al = 1) => {
      const x = rgbOf(a),
        y = rgbOf(b);
      return `rgba(${x.map((v, i) => Math.round(v + (y[i] - v) * k)).join(",")},${al})`;
    },
    SYSF = '-apple-system, "Helvetica Neue", system-ui, sans-serif',
    FONT = 'ui-rounded, "SF Pro Rounded", ' + SYSF,
    show_ = () => (o.font ? `"${FONTS[o.font]}", ` : "") + FONT; // the lettering of the big words
  // the shapes of the notes, on a picture of 240 by 124 with the middle at 120, 54
  const poly = (c, p) => (c.beginPath(), p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))), c.closePath()),
    SHAPES = Fest.SHAPES,
    gems = new Map(),
    // one note: its color, what it is ("od": it glows, "off": it was missed) and its shape
    gemOf = (col, kind, shape) => {
      const key = col + kind + shape;
      let g_ = gems.get(key);
      if (!g_) {
        gems.size > 160 && gems.clear();
        gems.set(key, (g_ = gem(col, kind, shape)));
      }
      return g_;
    },
    gem = (col, kind, shape) =>
      mk(240, 124, (c) => {
        const img = Fest.PICS[shape];
        if (img && img.width) {
          // a picture from a mod instead of a drawn note
          const k = Math.min(228 / img.width, 116 / img.height),
            w = img.width * k,
            h = img.height * k;
          // the color of its lane shines through wherever the picture is clear
          const under = mk(240, 124, (b) => {
            for (let i = 0; i < 8; i++) b.drawImage(img, 120 - w / 2, 60 - h / 2, w, h);
            b.globalCompositeOperation = "source-in";
            b.fillStyle = col;
            b.fillRect(0, 0, 240, 124);
          });
          c.shadowColor = kind === "off" ? "rgba(0,0,0,0)" : col;
          c.shadowBlur = kind === "od" ? 26 : 14;
          kind === "off" && (c.filter = "grayscale(1) brightness(.55)");
          c.drawImage(under, 0, 0, 240, 124);
          c.shadowBlur = 0;
          c.drawImage(img, 120 - w / 2, 60 - h / 2, w, h);
          return;
        }
        const path = SHAPES[shape],
          off = kind === "off",
          l = c.createRadialGradient(0, 0, 0, 0, 0, 1);
        // its light on the road
        l.addColorStop(0, mixed(col, "#ffffff", 0.1, kind === "od" ? 0.9 : 0.5));
        l.addColorStop(1, mixed(col, "#ffffff", 0, 0));
        c.save();
        c.translate(120, 70);
        c.scale(120, 54);
        c.fillStyle = l;
        if (!off) c.fillRect(-1, -1, 2, 2);
        c.restore();
        c.lineJoin = "round";
        if (shape === 7) {
          // a neon tube: only its light
          path(c, 0);
          c.fillStyle = "rgba(8,6,18,.55)";
          c.fill();
          [
            [22, 0.22],
            [13, 0.5],
            [7, 1],
          ].forEach(([w, a]) => ((c.lineWidth = w), (c.strokeStyle = mixed(col, "#ffffff", 0, a)), c.stroke()));
          ((c.lineWidth = 3), (c.strokeStyle = off ? "#b9b9c6" : "#ffffff"), c.stroke());
        } else {
          // the side, then the top
          c.fillStyle = mixed(shape === 8 ? "#0c0c12" : col, "#0a0814", 0.62);
          (path(c, 14), c.fill());
          const t = c.createLinearGradient(0, 14, 0, 96);
          t.addColorStop(0, mixed(col, "#ffffff", 0.5));
          t.addColorStop(0.45, col);
          t.addColorStop(1, mixed(col, "#0a0814", 0.22));
          c.fillStyle = shape === 8 ? "#15151d" : shape === 6 ? col : t;
          (path(c, 0), c.fill());
          c.lineWidth = shape === 6 ? 0 : 5;
          c.strokeStyle = off ? "#7c7c8a" : "#ffffff";
          c.save();
          c.clip();
          if (shape === 6) {
            // big pixels: a light corner and a dark one
            c.fillStyle = "rgba(255,255,255,.55)";
            (c.fillRect(48, 24, 144, 12), c.fillRect(36, 36, 12, 24));
            c.fillStyle = "rgba(0,0,0,.3)";
            (c.fillRect(48, 72, 144, 12), c.fillRect(192, 48, 12, 24));
          } else if (shape === 8) {
            // a record: grooves and a label
            c.strokeStyle = "rgba(255,255,255,.16)";
            c.lineWidth = 1.6;
            for (const r of [0.92, 0.8, 0.68, 0.56]) (c.beginPath(), c.ellipse(120, 54, 74 * r, 42 * r, 0, 0, 6.2832), c.stroke());
            c.fillStyle = "rgba(255,255,255,.13)";
            poly(c, [
              [120, 54],
              [60, 4],
              [96, 4],
            ]);
            (c.fill(),
              poly(c, [
                [120, 54],
                [180, 104],
                [144, 104],
              ]),
              c.fill());
            c.fillStyle = col;
            (c.beginPath(), c.ellipse(120, 54, 35, 20, 0, 0, 6.2832), c.fill());
            c.lineWidth = 5;
            c.strokeStyle = off ? "#7c7c8a" : "#ffffff";
          } else {
            c.fillStyle = "rgba(255,255,255,.32)";
            (c.beginPath(), c.ellipse(120, shape > 1 ? 22 : 34, shape > 1 ? 46 : 78, shape > 1 ? 14 : 5, 0, 0, 6.2832), c.fill());
          }
          c.restore();
          if (shape !== 6) (path(c, 0), c.stroke());
        }
        if (kind === "od") {
          // a bolt (on a light note it is dark)
          const pale = rgbOf(col).reduce((a, b) => a + b) > 640;
          c.fillStyle = pale && shape !== 7 ? "#1b2350" : "#fff";
          poly(c, [
            [132, 32],
            [98, 60],
            [118, 60],
            [108, 78],
            [142, 50],
            [122, 50],
          ]);
          c.strokeStyle = pale ? (shape === 7 ? "#1b2350" : "#ffffff") : "#a05a00";
          c.lineWidth = 6;
          (c.stroke(), c.fill());
        } else if (shape < 2) {
          c.fillStyle = off ? "#a4a4b0" : "#ffffff";
          (c.beginPath(), c.roundRect(68, 43, 104, 20, 10), c.fill());
        } else if (shape === 8) {
          c.fillStyle = off ? "#a4a4b0" : "#ffffff";
          (c.beginPath(), c.ellipse(120, 54, 7, 4.5, 0, 0, 6.2832), c.fill());
        }
      });
  // The road, seen from a little above. G: W, H, cx, ys (the pads), yv (where it would end), x0, y0, lw, n lanes
  // whole: without any fading and nowhere see-through, for a road that is put together from strips
  const roadPaint = (c, G, kind, dark, whole) => {
    const { W, H, cx, ys, yv, y0, lw, n } = G,
      pic = Fest.ROADS[kind],
      hf = n / 2,
      edge = (l, y) => cx + (l * lw * (y - yv)) / (ys - yv),
      shape = (l0, l1, a = y0, b = H) => (
        c.beginPath(),
        c.moveTo(edge(l0, a), a),
        c.lineTo(edge(l1, a), a),
        c.lineTo(edge(l1, b), b),
        c.lineTo(edge(l0, b), b),
        c.closePath()
      ),
      // a color that comes out of the distance and fades below the pads
      fade = (col, al, far = 0) => {
        if (whole) return `rgba(${rgbOf(col).join(",")},${Math.min(1, al)})`;
        const f = c.createLinearGradient(0, y0, 0, H),
          v = rgbOf(col).join(",");
        f.addColorStop(0, `rgba(${v},${al * far})`);
        f.addColorStop(0.16, `rgba(${v},${al * 0.85})`);
        f.addColorStop(0.6, `rgba(${v},${al})`);
        f.addColorStop(0.82, `rgba(${v},${al})`);
        f.addColorStop(1, `rgba(${v},0)`);
        return f;
      },
      lane = (l, col, al) => ((c.fillStyle = fade(col, al)), shape(-hf + l, -hf + l + 1), c.fill()),
      ground = Fest.GROUND[kind],
      base =
        (ground && ground.base) ||
        ["#0b0820", "#0b0820", "#17062f", "#3d2210", "#0c0b14", "#050507", "#123048", "#3a1030", "#090614", "#4a2438"][kind] ||
        "#0b0820";
    if (pic && pic.width) {
      // a picture from a mod lies on the road: row by row, small in the distance
      const rows = Math.max(40, Math.round((H - y0) / 2));
      c.save();
      (shape(-hf, hf), c.clip());
      for (let i = 0; i < rows; i++) {
        const a = y0 + ((H - y0) * i) / rows,
          k = 1 - (ys - yv) / Math.max(1, a - yv) / 6.5,
          v = (((k * 2) % 1) + 1) % 1;
        c.globalAlpha = Math.min(1, (i / rows) * 5) * (a > ys ? Math.max(0, 1 - (a - ys) / (H - ys)) : 1) * Math.max(0.3, dark);
        c.drawImage(
          pic,
          0,
          Math.min(pic.height - 1, v * pic.height),
          pic.width,
          1,
          edge(-hf, a),
          a,
          edge(hf, a) - edge(-hf, a),
          (H - y0) / rows + 1,
        );
      }
      c.restore();
      return;
    }
    c.fillStyle = fade(base, whole ? 1 : ground && ground.thin ? ground.thin : kind === 1 ? dark * 0.32 : dark);
    (shape(-hf, hf), c.fill());
    if (ground) {
      ground.lanes && [...Array(n)].forEach((_, l) => lane(l, ...ground.lanes(l, n)));
      if (ground.paint) {
        // drawn by itself, so that it can fade out at both ends like the rest
        const far = 1 / 3.4,
          s = (z) => far + (1 - far) * z,
          at = (l, z) => [cx + l * lw * s(z), yv + (ys - yv) * s(z)],
          top = mk(W, H, (b) => {
            ground.paint({ c: b, n, at, wide: (z) => lw * s(z) });
            if (whole) return;
            const f = b.createLinearGradient(0, y0, 0, H);
            [0, 0.2, 0.75, 1].forEach((v, i) => f.addColorStop(v, `rgba(0,0,0,${i % 3 ? 1 : 0})`));
            ((b.globalCompositeOperation = "destination-in"), (b.fillStyle = f), b.fillRect(0, 0, W, H));
          });
        (c.save(), shape(-hf, hf), c.clip(), c.drawImage(top, 0, 0), c.restore());
      }
    }
    if (kind === 0) for (let l = 0; l < n; l += 2) lane(l, "#9682ff", 0.1);
    if (kind === 2) for (let l = 0; l < n; l += 2) lane(l, "#ff2e97", 0.09);
    if (kind === 3) {
      // planks with a grain
      for (let l = 0; l < n; l++) lane(l, l & 1 ? "#6b3f1d" : "#57310f", 0.75 * Math.max(0.35, dark));
      let r = 7;
      const rnd = () => ((r = (r * 16807) % 2147483647), r / 2147483647);
      c.lineWidth = 1;
      for (let i = 0; i < n * 9; i++) {
        const l = -hf + rnd() * n,
          a = y0 + rnd() * (H - y0) * 0.7,
          b = a + (H - y0) * (0.12 + rnd() * 0.4);
        c.strokeStyle = `rgba(30,14,4,${0.18 + rnd() * 0.3})`;
        (c.beginPath(), c.moveTo(edge(l, a), a), c.lineTo(edge(l + (rnd() - 0.5) * 0.06, b), Math.min(H, b)), c.stroke());
      }
    }
    if (kind === 6) {
      for (let l = 0; l < n; l++) lane(l, "#bfeaff", l & 1 ? 0.1 : 0.2);
      c.strokeStyle = "rgba(255,255,255,.22)";
      c.lineWidth = 1.2;
      [
        [-0.7, 0.35, 0.3, 0.62],
        [0.35, 0.3, 0.72, 0.5],
        [-0.3, 0.6, -0.62, 0.86],
        [0.1, 0.68, 0.55, 0.8],
        [-0.85, 0.2, -0.5, 0.34],
      ].forEach(([a, b, d, e]) => {
        const p = y0 + (H - y0) * b,
          q = y0 + (H - y0) * e;
        (c.beginPath(),
          c.moveTo(edge(a * hf, p), p),
          c.lineTo(edge(((a + d) / 2 + 0.06) * hf, (p + q) / 2), (p + q) / 2),
          c.lineTo(edge(d * hf, q), q),
          c.stroke());
      });
    }
    if (kind === 7) for (let l = 0; l < n; l++) lane(l, l & 1 ? "#fff0f8" : "#ff7ab8", l & 1 ? 0.2 : 0.34);
    if (kind === 8) for (let l = 0; l < n; l++) lane(l, HUE[l % HUE.length] || "#8a4dff", 0.1);
    if (kind === 9) {
      for (let l = 0; l < n; l++) lane(l, l & 1 ? "#ffd1e2" : "#ff9ec2", l & 1 ? 0.14 : 0.24);
      // petals that have come down
      for (let i = 0; i < n * 13; i++) {
        const l = -hf + ((i * 0.618034) % 1) * n,
          y = y0 + (H - y0) * (0.1 + 0.88 * ((i * 0.37) % 1)),
          q = (edge(l + 0.1, y) - edge(l, y)) * 0.9;
        c.fillStyle = `rgba(255,${190 + ((i * 13) % 50)},${214 + ((i * 7) % 34)},${0.25 + ((i * 11) % 40) / 100})`;
        (c.beginPath(), c.ellipse(edge(l, y), y, q, q * 0.42, i, 0, 6.2832), c.fill());
      }
    }
    // the lines between the lanes
    c.fillStyle = fade(
      ground ? ground.lines[0] : kind === 2 ? "#22d3ee" : kind === 3 ? "#1d0d03" : "#ffffff",
      ground ? ground.lines[1] : kind === 1 ? 0.42 : kind === 2 ? 0.6 : kind === 3 ? 0.7 : 0.2,
    );
    const w = kind === 2 ? 0.018 : 0.012;
    for (let l = 1; l < n; l++) (shape(-hf + l - w, -hf + l + w), c.fill());
  };
  // other pads than rings
  const pad3 = (c, col, lit) => {
      const oval = (y, rx, ry) => (c.beginPath(), c.ellipse(120, y, rx, ry, 0, 0, 6.2832)),
        fill = (f) => ((c.fillStyle = f), c.fill()),
        line = (f, w) => ((c.strokeStyle = f), (c.lineWidth = w), c.stroke());
      if (o.pads === 1) {
        // a button that goes down
        const y = lit ? 16 : 0;
        for (const [a, f] of [
          [34, "rgba(0,0,0,.5)"],
          [26, mixed(col, "#0a0814", 0.72)],
        ])
          (c.beginPath(), c.roundRect(18, 8 + a, 204, 84, 40), fill(f));
        (c.beginPath(), c.roundRect(18, 12 + y, 204, 100 - y - 6, 40), fill(mixed(col, "#0a0814", 0.5)));
        const t = c.createLinearGradient(0, y, 0, 84 + y);
        (t.addColorStop(0, mixed(col, "#ffffff", lit ? 0.75 : 0.42)), t.addColorStop(1, mixed(col, "#ffffff", lit ? 0.3 : 0)));
        (c.beginPath(), c.roundRect(18, 4 + y, 204, 74, 37), fill(t), line(lit ? "#ffffff" : mixed(col, "#ffffff", 0.7), 4));
        (c.beginPath(), c.roundRect(46, 11 + y, 148, 14, 7), fill("rgba(255,255,255,.35)"));
      } else if (o.pads === 2) {
        const y = lit ? 6 : 0;
        (oval(70, 106, 44), fill(mixed(col, "#0a0814", 0.45)), oval(62, 106, 44), fill(mixed(col, "#0a0814", 0.25)));
        (oval(50 + y, 106, 44),
          fill(lit ? mixed(col, "#ffffff", 0.7) : "#f4efe6"),
          line(col, 10),
          oval(50 + y, 60, 24),
          line("rgba(20,12,30,.16)", 4));
      } else if (o.pads === 3) {
        for (const [h, a] of [
          [40, 0.18],
          [26, 0.35],
          [14, 1],
        ])
          (c.beginPath(),
            c.roundRect(12, 58 - (h * (lit ? 1.5 : 1)) / 2, 216, h * (lit ? 1.5 : 1), h),
            fill(mixed(col, "#ffffff", lit ? 0.6 : 0.1, a)));
        (c.beginPath(), c.roundRect(24, 55, 192, 6, 3), fill("#ffffff"));
      } else if (o.pads === 4)
        [
          [104, 43],
          [74, 30],
          [44, 17],
        ].forEach(
          ([a, b], i) => (
            oval(56, a, b),
            fill(i % 2 ? "rgba(255,255,255,.9)" : lit ? mixed(col, "#ffffff", 0.45) : mixed(col, "#0a0814", 0.2, 0.92)),
            line(i ? "rgba(10,8,22,.35)" : "#ffffff", i ? 3 : 5)
          ),
        );
      else lit && (oval(56, 100, 40), fill(mixed(col, "#ffffff", 0.4, 0.35)));
    },
    // where a body will touch the road
    foot = (col) =>
      mk(240, 124, (c) => {
        const l = c.createRadialGradient(0, 0, 0, 0, 0, 1);
        (l.addColorStop(0, "rgba(6,4,14,.8)"),
          l.addColorStop(0.5, mixed(col, "#0a0814", 0.3, 0.6)),
          l.addColorStop(1, mixed(col, "#ffffff", 0, 0)));
        (c.save(), c.translate(120, 60), c.scale(114, 54), (c.fillStyle = l), c.fillRect(-1, -1, 2, 2), c.restore());
        (c.beginPath(),
          c.ellipse(120, 60, 78, 35, 0, 0, 6.2832),
          (c.strokeStyle = mixed(col, "#ffffff", 0.45, 0.95)),
          (c.lineWidth = 7),
          c.stroke());
      });
  const paintArt = () => {
    const pad = (col, lit) =>
        mk(240, 124, (c) => {
          if (o.pads) return pad3(c, col, lit);
          const rr = (x, y, w, h, r) => (c.beginPath(), c.roundRect(x, y, w, h, r));
          const z = o.shape,
            ring = (k) =>
              z === 0 || z === 7
                ? rr(16 + k, 20 + k, 208 - 2 * k, 72 - 2 * k, 30 - k * 0.7)
                : z === 1 || z === 6
                  ? rr(12 + k, 22 + k, 216 - 2 * k, 68 - 2 * k, z === 6 ? 0 : Math.max(2, 12 - k))
                  : (c.beginPath(), c.ellipse(120, 56, 104 - k, 43 - k, 0, 0, 6.2832));
          c.fillStyle = lit ? mixed(col, "#ffffff", 0.25, 0.9) : "rgba(10,8,22,.82)";
          (ring(0), c.fill());
          c.lineWidth = 9;
          c.strokeStyle = lit ? "#fff" : col;
          (ring(4.5), c.stroke());
          c.lineWidth = 2.5;
          c.strokeStyle = "rgba(255,255,255,.55)";
          (ring(12), c.stroke());
        }),
      light = (col) =>
        mk(128, 128, (c) => {
          const l = c.createRadialGradient(64, 64, 0, 64, 64, 64);
          l.addColorStop(0, "rgba(255,255,255,1)");
          l.addColorStop(0.25, mixed(col, "#ffffff", 0.4, 0.85));
          l.addColorStop(1, mixed(col, "#ffffff", 0, 0));
          c.fillStyle = l;
          c.fillRect(0, 0, 128, 128);
        }),
      beam = (col) =>
        mk(64, 128, (c) => {
          const l = c.createLinearGradient(0, 0, 0, 128),
            w = c.createLinearGradient(0, 0, 64, 0);
          l.addColorStop(0, mixed(col, "#ffffff", 0, 0));
          l.addColorStop(1, mixed(col, "#ffffff", 0.25, 0.9));
          c.fillStyle = l;
          c.fillRect(0, 0, 64, 128);
          [
            [0, 0],
            [0.3, 0.75],
            [0.5, 1],
            [0.7, 0.75],
            [1, 0],
          ].forEach(([x, a]) => w.addColorStop(x, `rgba(0,0,0,${a})`));
          c.globalCompositeOperation = "destination-in";
          c.fillStyle = w;
          c.fillRect(0, 0, 64, 128);
        });
    art = {
      gem: HUE.map((c) => gemOf(c, "", o.shape)),
      od: gemOf(GLOW, "od", o.shape),
      foot: o.solid ? HUE.concat(GLOW, "#5b5b69").map(foot) : null,
      off: gemOf("#5b5b69", "off", o.shape),
      pad: HUE.map((c) => pad(c)),
      lit: HUE.map((c) => pad(c, !0)),
      light: HUE.concat("#ffd75a").map(light),
      beam: HUE.map(beam),
      word: new Map(),
    };
  };
  // a word that rides on its note
  const label = (s) => {
    let c = art.word.get(s);
    if (!c) {
      const f = `800 40px ${FONT}`;
      c = mk(8, 8, (q) => {
        q.font = f;
        const w = Math.min(420, q.measureText(s).width) + 20;
        q.canvas.width = w;
        q.canvas.height = 58;
        q.font = f;
        q.textAlign = "center";
        q.textBaseline = "middle";
        q.lineWidth = 9;
        q.lineJoin = "round";
        q.strokeStyle = "rgba(8,6,18,.85)";
        q.strokeText(s, w / 2, 30, 400);
        q.fillStyle = "#fff";
        q.fillText(s, w / 2, 30, 400);
      });
      art.word.size > 260 && art.word.clear();
      art.word.set(s, c);
    }
    return c;
  };
  const capsOf = () => dev + KEY5.map((l) => nameOf("l" + l)).join() + (seat ? seat.box().x : "");
  const layout = () => {
    const W = seat ? seat.box().w : innerWidth,
      H = innerHeight,
      sharp = Gfx.dots(9);
    if (geo.W === W && geo.H === H && geo.sharp === sharp && geo.caps_ === capsOf()) return;
    const V = Fest.VIEWS[o.view],
      // what stands beside the road has a picture of its own behind the words. With several players or with 3D glasses all is one
      own = !!(o.stage && !seat && !o.glasses),
      all = !!o.stage && !own,
      over = all && !!Fest.STAGES.list[o.stage].over;
    const thumbs = dev === "touch" && !seat && Math.min(W, H) < 620;
    box.classList.toggle("tall82", thumbs && W < H);
    box.classList.toggle("flat82", thumbs && W >= H);
    K = (1.3 + (o.slope / 100) * 2.4) * V.k;
    const hw = seat
        ? Math.min(W * 0.43, H * 0.4) * [0, 0, 0, 0.72, 0.87, 1][NL]
        : thumbs
          ? Math.min(W * 0.47, H * 0.56 * (o.wide / 100)) // (thumbs are wide, and a phone is small)
          : Math.min(W * 0.47, (Math.min(W * 0.47, H * 0.84) / 2) * (o.wide / 100) * [0, 0, 0, 0.72, 0.87, 1][NL]),
      ys = (H * (seat ? 77 : thumbs ? Math.min(o.height, W < H ? 82 : 80) : o.height)) / 100,
      yv = H * V.v,
      // the picture is as wide as what stands beside the road, and as high as it
      half = all ? W / 2 : Math.min(W / 2, hw * (o.path || V.x || V.move ? 1.9 : 1.4)),
      x0 = Math.floor(W / 2 - half),
      top = Math.floor(yv + (ys - yv) / (1 + K)) - 4, // where the road ends
      y0 = over ? 0 : Math.max(0, Math.floor(top - (all ? H * 0.2 : o.path > 2 || o.solid || o.hop ? H * 0.09 : 0))),
      // the road is only a part of the window, so it may be sharper than drawings that fill it. Several roads share their dots
      q = Math.min(
        Gfx.v.game ? Math.max(1, window.devicePixelRatio || 1) : 1,
        [0.6, 1, 1.5][Gfx.v.game],
        sharp * Math.sqrt((0.88 * innerWidth * H) / Math.max(1, Math.ceil(half * 2) * (H - y0) * Math.max(1, Math.round(innerWidth / W)))),
      );
    geo = { W, H, q, sharp, hw, lw: (hw * 2) / NL, cx: W / 2, ys, yv, x0, y0, top, w: Math.ceil(half * 2), h: H - y0, caps_: capsOf() };
    cv.width = Math.round(geo.w * q);
    cv.height = Math.round(geo.h * q);
    cv.style.cssText = `left:${x0}px;top:${y0}px;width:${geo.w}px;height:${geo.h}px`;
    if (seat) {
      const b = seat.box();
      Object.assign(box.style, { left: b.x + "px", width: b.w + "px", right: "auto" });
    }
    box.style.setProperty("--hw", hw + "px");
    geo.u = (hw * 2) / 5 / [0, 0, 0, 0.72, 0.87, 1][NL]; // a lane when there are five: what is written keeps its size
    box.style.setProperty("--lw", geo.u + "px");
    box.style.setProperty("--ys", ys + "px");
    box.style.setProperty("--y0", top + "px");
    // the road itself never changes: draw it once. rx, ry, rw: the part of the window it lies in
    Object.assign(geo, { rx: Math.floor(W / 2 - hw * 1.4), ry: top, rw: Math.ceil(hw * 2.8), rolls: o.path > 3 });
    geo.road = mk(geo.rw * q, (H - top) * q, (c) => {
      c.setTransform(q, 0, 0, q, -geo.rx * q, -top * q);
      roadPaint(c, Object.assign({}, geo, { y0: top, n: NL }), o.road, o.dark / 100, geo.rolls);
    });
    geo.far = {};
    geo.lit = HUE.map((col) => {
      const f = g.createLinearGradient(0, yv + (ys - yv) / (1 + K * 0.6), 0, ys);
      f.addColorStop(0, mixed(col, "#ffffff", 0, 0));
      f.addColorStop(1, mixed(col, "#ffffff", 0.2, 0.9));
      return f;
    });
    geo.eyes = null;
    if (wv) {
      geo.wq = Math.min(q, 1.25);
      wv.width = own ? Math.round(W * geo.wq) : 1;
      wv.height = own ? Math.round(H * geo.wq) : 1;
      wv.style.display = own ? "" : "none";
    }
    geo.caps = KEY5.map((l) =>
      mk(128, 64, (c) => {
        const s = seat && seat.bot ? "" : nameOf("l" + l); // (the computer needs no keys)
        if (!s) return;
        c.font = `800 44px ${FONT}`;
        c.font = `800 ${Math.min(44, (44 * 104) / c.measureText(s).width)}px ${FONT}`;
        c.textAlign = "center";
        c.textBaseline = "middle";
        c.fillStyle = "#fff";
        c.fillText(s, 64, 34);
      }),
    );
  };
  // notes to look at while a look is chosen
  const example = (t) => {
    const T = 0.5,
      k0 = Math.floor(t / T) - 1,
      N = [];
    for (let k = k0; k < k0 + 14; k++) {
      const x = ((k % 16) + 16) % 16,
        l = [0, 1, 2, 3, 4, 3, 2, 1, 2, 2, 1, 3, 0, 4, 1, 3][x],
        put = (l, len) =>
          N.push({
            id: k * 2,
            t: k * T,
            ln: Math.min(l, NL - 1),
            len: len || 0,
            born: 0,
            r: 0,
            s: x === 2 ? "sing" : x === 6 ? "along" : "",
            od: x > 11 ? 1 : undefined,
          });
      put(l, x === 8 ? T * 0.8 : 0);
      if (x === 4 || x === 12) put(Math.max(0, l - 2));
    }
    // they are hit when they arrive, so the hits can be looked at as well
    const was = ghost.gt == null ? t : ghost.gt;
    ghost.gt = t;
    N.forEach((n) => {
      if (n.t > t) return;
      n.r = 3;
      n.held = n.t + n.len > t;
      if (n.t <= was) return;
      burst(n.ln, n.od ? 4 : 3);
      verdict([3, 2, 3, 3, 1][n.id % 5], [4, -31, 9, -6, 58][n.id % 5] / 1000);
    });
    return N;
  };
  const draw = (t, dt, beat) => {
    if (!art) paintArt();
    const real = gt; // (while a look is chosen, example notes run by)
    if (ghost) gt = (t - ghost.at) / 1000;
    try {
      const b = ghost ? Math.exp((-(((gt * 2) % 1) + 1) % 1) * 5) : beat;
      if (!o.glasses || seat) return paintAll(t, dt, b, 0);
      // red for the left eye, cyan for the right one
      const E = (geo.eyes = geo.eyes || [0, 1].map(() => mk(cv.width, cv.height, () => {}))),
        W = cv.width,
        H = cv.height;
      E.forEach((e, i) => {
        paintAll(t, i ? 0 : dt, b, i ? 1 : -1);
        const c = e.getContext("2d");
        ((c.globalCompositeOperation = "copy"), c.drawImage(cv, 0, 0));
        ((c.globalCompositeOperation = "multiply"), (c.fillStyle = i ? "#00ffff" : "#ff0000"), c.fillRect(0, 0, W, H));
        ((c.globalCompositeOperation = "destination-in"), c.drawImage(cv, 0, 0));
      });
      g.setTransform(1, 0, 0, 1, 0, 0);
      ((g.globalAlpha = 1), (g.globalCompositeOperation = "copy"), g.drawImage(E[0], 0, 0));
      ((g.globalCompositeOperation = "lighter"), g.drawImage(E[1], 0, 0), (g.globalCompositeOperation = "source-over"));
    } finally {
      gt = real;
    }
  };
  // ----- what is drawn on the way
  // what runs over the grounds of beat-skins.js
  const runs = (R, k, s, s2, al, { strip, across, at, lw }) => {
    g.globalAlpha = al * R.al;
    if (R.bars) ((g.fillStyle = R.bars), strip(-HF, HF, s, s2));
    else if (R.dots) {
      g.fillStyle = R.dots;
      for (let l = 1; l < NL; l++) {
        const [x, y] = at(l - HF, s);
        (g.beginPath(), g.ellipse(x, y, lw * s * 0.07, lw * s * 0.04, 0, 0, 6.2832), g.fill());
      }
    } else if (R.keys) {
      g.fillStyle = R.keys;
      for (let l = 1; l < NL; l++) (l + (((k * 2) % 7) + 7)) % 7 === 3 || strip(l - HF - 0.2, l - HF + 0.2, s, s2);
    } else {
      // a line with corners (an arrow) or with bows (a wave)
      const n = R.waves ? NL * 4 : 2;
      g.strokeStyle = R.waves || R.chevrons;
      g.lineWidth = Math.max(0.8, lw * s * (R.waves ? 0.035 : 0.16));
      g.lineJoin = "round";
      g.beginPath();
      for (let i = 0; i <= n; i++) {
        const l = R.waves ? -HF + (NL * i) / n : (i - 1) * HF * 0.5,
          z = R.waves ? 1 + 0.018 * Math.sin(i * 1.9 + k * 3 + gt * 2) : i === 1 ? 0.93 : 1,
          p = at(l, s * z);
        i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]);
      }
      g.stroke();
    }
  };
  const world = (G_, { t, D, size, at, beat, set }) => {
    let near = 1;
    const S_ = Fest.STAGES.list[o.stage],
      a = Math.ceil(G_.where(gt - 0.1 * D) / S_.each) * S_.each,
      b = Math.min(a + 26, G_.where(gt + D)),
      { lw, ys, yv } = geo,
      line = (P, col, w, al) => {
        g.globalAlpha = p.a * al;
        g.strokeStyle = col;
        g.lineWidth = Math.max(0.6, w);
        (g.beginPath(), P.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))), g.stroke());
      },
      p = {
        g,
        t,
        beat,
        line,
        u: lw,
        half: HF,
        hue: HUE,
        fine: Gfx.v.game > 0,
        cam: (ys - yv) / lw, // how high the eye is, in lanes
        rnd: (i) => Math.abs(Math.sin(i * 127.1 + 311.7) * 43758.5453) % 1,
        shade: (c, k) => mixed("#0b0818", c, k),
        at: (l, h, s) => at(l, s, h * near),
        quad(a, b, c, d, col, al = 1) {
          g.globalAlpha = p.a * al;
          g.fillStyle = col;
          (g.beginPath(), g.moveTo(a[0], a[1]), g.lineTo(b[0], b[1]), g.lineTo(c[0], c[1]), g.lineTo(d[0], d[1]), g.fill());
        },
        disc(x, y, r, col) {
          g.globalAlpha = p.a;
          g.fillStyle = col;
          (g.beginPath(), g.arc(x, y, Math.max(0.3, r), 0, 6.2832), g.fill());
        },
        body(i, turn, col, x, y, r) {
          g.globalAlpha = p.a;
          g.drawImage(Solid.get(i, turn, col), x - r / 2, y - r / 2, r, r);
        },
      };
    set();
    g.save();
    if (o.glasses && root.classList.contains("fw1")) {
      // the screen with the theme stands in front of the world
      const { W, H } = geo,
        tall = W <= H,
        k = tall ? 0.62 : 0.35,
        m = H * 0.015;
      g.beginPath();
      g.rect(geo.x0, geo.y0, geo.w, geo.h);
      g.rect((W * (1 - k)) / 2 - m, 0, W * k + 2 * m, H * (tall ? 0.06 + 0.46 * k : 0.016 + k) + m);
      g.clip("evenodd");
    }
    g.lineCap = "butt";
    g.lineJoin = "round";
    for (let k = Math.floor((b - a) / S_.each) * S_.each + a; k >= a; k -= S_.each) {
      const d = G_.beat(k) - gt;
      p.k = k;
      p.s = size(d);
      p.e = size(Math.min(D, G_.beat(k + S_.long) - gt));
      // clear in the distance, thinner where it would come in front of everything
      near = S_.over ? 1 : clamp((1.18 - p.s) / 0.16, 0, 1); // things sink into the ground before they are in the way
      p.a = Math.min(1, (1 - d / D) * 3) * (S_.over ? clamp((0.95 - p.s) / 0.35, 0, 1) : Math.min(1, near * 4));
      p.a > 0.01 && S_.draw(p);
    }
    g.restore();
    g.globalAlpha = 1;
  };
  // the tails of long notes
  const tails = (kind, L, a, b, w, al, col, { t, n, size, strip, at, lw, D }) => {
    const step = D / 26,
      line = (f, wide, c, alpha) => {
        g.globalAlpha = al * alpha;
        g.strokeStyle = c;
        g.lineJoin = "round";
        let last = null;
        for (let d = a, i = 0; ; d = Math.min(b, d + step), i++) {
          const s = size(d),
            P = at(L + f(d, i) * (d === a || d >= b ? 0 : 1), s);
          if (last) {
            g.lineWidth = Math.max(0.8, lw * s * wide);
            (g.beginPath(), g.moveTo(last[0], last[1]), g.lineTo(P[0], P[1]), g.stroke());
          }
          last = P;
          if (d >= b) break;
        }
      },
      lit = n.held ? 1.3 : 1;
    if (kind === 1) {
      line((d) => 0.17 * Math.sin((d + gt) * 11 + t / 160), w * 1.1 * lit, col, 0.85);
      line((d) => 0.17 * Math.sin((d + gt) * 11 + t / 160), w * 0.3, "#ffffff", 0.95);
    } else if (kind === 2) {
      const f = (d, i) => (Math.abs(Math.sin((i + 1) * 78.2 + Math.floor(t / 70) * 12.9) * 43758.5) % 1) * 0.4 - 0.2;
      (line(f, w * 1.5 * lit, col, 0.35), line(f, w * 0.55 * lit, col, 1), line(f, w * 0.2, "#ffffff", 1));
    } else if (kind === 4) {
      for (let d = a, i = 0; d < b; d += step, i++) {
        g.globalAlpha = al * (n.held ? 1 : 0.8);
        g.fillStyle = `hsl(${(i * 26 + t / 6) % 360} 95% ${n.held ? 72 : 62}%)`;
        strip(L - w * lit, L + w * lit, size(d), size(Math.min(b, d + step)));
      }
    } else {
      // links of a chain, or dots: they stay where they are on the road
      const gap = kind === 3 ? D / 17 : D / 20,
        first = Math.ceil((a + gt) / gap) * gap - gt;
      g.strokeStyle = g.fillStyle = col;
      for (let d = first + Math.floor((b - first) / gap) * gap, i = 0; d >= a; d -= gap, i++) {
        const s = size(d),
          [x, y] = at(L, s),
          odd = Math.round((d + gt) / gap) & 1;
        g.globalAlpha = al * (n.held ? 1 : 0.85);
        g.beginPath();
        if (kind === 3) {
          g.lineWidth = Math.max(0.8, lw * s * 0.075 * lit);
          (g.ellipse(x, y, lw * s * (odd ? 0.17 : 0.05), lw * s * 0.15, 0, 0, 6.2832), g.stroke());
        } else (g.ellipse(x, y, lw * s * 0.13 * lit, lw * s * 0.085 * lit, 0, 0, 6.2832), g.fill());
      }
    }
  };
  // what a long streak does: flames on the rails, lights that rise, lines that rush by
  const streaks = (k, { t, strip, at, lw }) => {
    const rnd = (i) => Math.abs(Math.sin(i * 91.7 + 13.1) * 43758.5453) % 1;
    g.globalCompositeOperation = "lighter";
    if (o.heat === 1)
      for (const e of [-1, 1])
        for (let i = 0; i < 14; i++) {
          const s = 0.36 + 0.05 * i,
            h = (0.2 + 0.34 * rnd(i + (e > 0 ? 40 : 0) + Math.floor(t / 90))) * k + 0.05,
            [x, y] = at(e * HF, s),
            [x2, y2] = at(e * (HF + 0.05), s, h),
            w = lw * s * 0.13;
          for (const [z, c] of [
            [1, "#ff5a1f"],
            [0.55, "#ffd25a"],
          ]) {
            g.globalAlpha = 0.62 * k;
            g.fillStyle = c;
            (g.beginPath(),
              g.moveTo(x - w * z, y),
              g.quadraticCurveTo(x - w * z, y + (y2 - y) * 0.5 * z, x + (x2 - x) * z, y + (y2 - y) * z));
            (g.quadraticCurveTo(x + w * z, y + (y2 - y) * 0.5 * z, x + w * z, y), g.fill());
          }
        }
    else if (o.heat === 2)
      for (let i = 0; i < 26; i++) {
        const f = (t / (1500 + rnd(i) * 1300) + rnd(i + 9)) % 1,
          e = i & 1 ? 1 : -1,
          s = 0.4 + 0.65 * rnd(i + 3),
          [x, y] = at(e * (HF + 0.1 + rnd(i + 5) * 0.35), s, f * 1.7),
          r = lw * s * (0.1 + 0.1 * rnd(i + 7));
        g.globalAlpha = Math.sin(f * Math.PI) * k;
        g.drawImage(art.light[i % 5 ? i % NL : NL], x - r, y - r, r * 2, r * 2);
      }
    else
      for (let i = 0; i < 22; i++) {
        const f = (t / (420 + rnd(i) * 360) + rnd(i + 2)) % 1,
          e = i & 1 ? 1 : -1,
          l = e * (HF + 0.14 + rnd(i + 4) * 0.5),
          s = 0.3 + 0.8 * f * f;
        g.globalAlpha = 0.7 * k * f;
        g.fillStyle = "#ffffff";
        strip(l - 0.012, l + 0.012, s, s * 1.13);
      }
    g.globalCompositeOperation = "source-over";
    g.globalAlpha = 1;
  };
  // what flies when a note is hit (Fest.HITS)
  const bits = (p, x, y, r, lw, set) => {
    const col = p.c === NL ? GLOW : HUE[p.c] || "#fff";
    if (p.bit === "spark") return void g.drawImage(art.light[p.c], x - r * 0.8, y - r * 0.8, r * 1.6, r * 1.6);
    g.globalCompositeOperation = "source-over";
    if (p.bit === "solid") {
      const R = lw * 0.34 * p.s;
      g.drawImage(Solid.get(o.solid ? o.solid - 1 : 0, p.a + p.life * 2.2, col), x - R / 2, y - R / 2, R, R);
    } else if (p.bit === "bolt") {
      g.globalCompositeOperation = "lighter";
      let X = x,
        Y = y;
      for (const [w, c] of [
        [0.09, col],
        [0.03, "#ffffff"],
      ]) {
        ((X = x), (Y = y), g.beginPath(), g.moveTo(X, Y));
        for (let i = 0; i < 6; i++) ((X += Math.sin(p.a * 9 + i * 5.1) * lw * 0.2), (Y -= lw * (0.16 + 0.12 * p.s)), g.lineTo(X, Y));
        ((g.lineWidth = lw * w), (g.strokeStyle = c), (g.lineJoin = "round"), g.stroke());
      }
    } else {
      g.save();
      g.translate(x, y);
      g.rotate(p.bit === "pixel" ? 0 : p.a + p.life * 5);
      g.fillStyle = g.strokeStyle = p.bit === "flake" ? "#ffffff" : col;
      const R = lw * 0.12 * p.s;
      g.beginPath();
      if (p.bit === "star") Solid.star(5, R, R * 0.45).forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b)));
      if (p.bit === "star") (g.closePath(), g.fill());
      else if (p.bit === "pixel") g.fillRect(-R * 0.6, -R * 0.6, R * 1.2, R * 1.2);
      else if (p.bit === "bubble")
        (g.arc(0, 0, R * 1.1, 0, 6.2832),
          (g.lineWidth = R * 0.22),
          g.stroke(),
          g.beginPath(),
          g.arc(-R * 0.4, -R * 0.4, R * 0.24, 0, 6.2832),
          g.fill());
      else {
        for (let i = 0; i < 3; i++)
          (g.moveTo(Math.cos(i * 1.047) * R, Math.sin(i * 1.047) * R), g.lineTo(-Math.cos(i * 1.047) * R, -Math.sin(i * 1.047) * R));
        ((g.lineWidth = Math.max(1, R * 0.24)), g.stroke());
      }
      g.restore();
    }
    g.globalCompositeOperation = "lighter";
  };
  const paintAll = (t, dt, beat, eye) => {
    const { W, H, q, lw, ys, yv, x0, y0, hw } = geo,
      // what the others have sent over (only in a battle)
      sent = (k) => !!seat && seat.fx[k] > t,
      cx = geo.cx + (sent("shake") ? Math.sin(t / 34) * lw * 0.13 + Math.sin(t / 21) * lw * 0.06 : 0),
      D = reach(),
      size = (d) => 1 / Math.max(0.5, 1 + K * (d / D)), // (behind the pads nothing gets larger than twice)
      // where the road goes and where it is seen from
      V = Fest.VIEWS[o.view],
      way = Fest.PATHS[o.path],
      far_ = 1 / (1 + K),
      side = ((V.x + (V.move ? V.move(t) : 0)) * hw + eye * hw * 0.055) / (1 - far_),
      bent = !!way || !!side,
      // worked out once for a picture, at 33 places from the pads to the far end
      bends = bent && [...Array(34)].map((_, i) => (way ? way(Math.min(1, i / 32), t) : [0, 0, 0])),
      off = (s) => {
        const z = clamp((1 / s - 1) / K, 0, 1) * 32,
          i = z | 0,
          f = z - i,
          a = bends[i],
          b = bends[i + 1],
          k = o.bend / 100;
        return [
          (a[0] + (b[0] - a[0]) * f) * hw * k + side * (1 - s),
          -(a[1] + (b[1] - a[1]) * f) * (ys - yv) * k,
          (a[2] + (b[2] - a[2]) * f) * k,
        ];
      },
      yOf = (s) => yv + (ys - yv) * s, // the height of the middle of the road while it runs straight
      xOf = (l, s) => cx + l * lw * s, // l: lanes from the middle of the road
      // a spot on (or h lanes above) the road, wherever it goes
      at = (l, s, h = 0) => {
        if (!bent) return [cx + l * lw * s, yOf(s) - h * lw * s];
        const [a, b, c] = off(s);
        return [cx + (l + h * c) * lw * s + a, yOf(s) + b + (l * c - h) * lw * s];
      },
      // a part of the road, from l0 to l1 and from the size s0 to s1
      strip = (l0, l1, s0, s1, m0 = l0, m1 = l1) => {
        const n = bent ? clamp(Math.ceil(Math.abs(1 / s0 - 1 / s1) * 5), 1, 16) : 1,
          a = 1 / s0,
          b = 1 / s1;
        g.beginPath();
        for (let i = 0; i <= n; i++) {
          const p = at(l0 + ((m0 - l0) * i) / n, 1 / (a + ((b - a) * i) / n));
          i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]);
        }
        for (let i = n; i >= 0; i--) {
          const p = at(l1 + ((m1 - l1) * i) / n, 1 / (a + ((b - a) * i) / n));
          g.lineTo(p[0], p[1]);
        }
        g.fill();
      },
      // a line across it, h high
      across = (l0, l1, s, h) => {
        const [x1, y1] = at(l0, s),
          [x2, y2] = at(l1, s);
        if (y1 === y2) return g.fillRect(x1, y1 - h / 2, x2 - x1, h);
        (g.beginPath(), g.moveTo(x1, y1 - h / 2), g.lineTo(x2, y2 - h / 2), g.lineTo(x2, y2 + h / 2), g.lineTo(x1, y1 + h / 2), g.fill());
      },
      hot = run.hot > 0 && !ghost,
      m = mult(),
      solo = !ghost && run.solos.find((c) => !c.done && c.all > 11 && gt > c.a - 1.2 && gt < c.b + 0.4),
      rail = hot ? "#ffd75a" : solo ? "#7fe0ff" : ["#7d74b8", "#3aa5ff", "#a86cff", "#ff4a8f"][m - 1],
      // notes that go before they arrive, or come late
      edge_ = les ? 1 : Math.min(1 - o.cover / 100, sent("fog") ? 0.42 : 1), // what the cover leaves of the road
      seen = (d) =>
        les
          ? 1
          : (o.sight === 1 ? clamp((d / D - 0.2) / 0.2, 0, 1) : o.sight === 2 ? clamp((0.5 - d / D) / 0.09, 0, 1) : 1) *
            (edge_ < 1 ? clamp((edge_ - d / D) / 0.03, 0, 1) : 1),
      big_ = (o.size / 100) * (sent("small") ? 0.5 : 1),
      set = () => g.setTransform(q, 0, 0, q, -x0 * q, -y0 * q),
      far = (col) => {
        if (!geo.far[col]) {
          const f = g.createLinearGradient(0, geo.top, 0, H);
          f.addColorStop(0, "rgba(0,0,0,0)");
          f.addColorStop(0.2, col);
          f.addColorStop(0.86, col);
          f.addColorStop(1, "rgba(0,0,0,0)");
          geo.far[col] = f;
        }
        return geo.far[col];
      },
      // a picture that lies on the road, leaning into the distance with it
      lay = (img, l, s, w, h, dy = 0) => {
        const [x, y] = at(l, s);
        let k = (x - cx) / Math.max(1, y - yv),
          roll = 0;
        if (bent) {
          const [x2, y2] = at(l, s * 1.02);
          k = clamp((x2 - x) / Math.max(0.5, y2 - y), -3, 3);
          roll = off(s)[2];
        }
        g.setTransform(q, roll * q, k * q, q, (x - x0) * q, (y - y0) * q);
        g.drawImage(img, -w / 2, dy - h / 2, w, h);
      };
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalAlpha = 1;
    g.globalCompositeOperation = "source-over";
    g.clearRect(0, 0, cv.width, cv.height);
    if (!bent) g.drawImage(geo.road, (geo.rx - x0) * q, (geo.ry - y0) * q);
    else {
      // row by row, every one where the road is there. Whole dots, so that no gaps show between the rows
      const n = Gfx.v.game ? 40 : 22,
        end = Math.min(1.35, (H - yv) / (ys - yv)),
        src = geo.road;
      let sA = far_ * 0.985;
      for (let i = 1; i <= n; i++) {
        const sB = far_ * 0.985 + (end - far_ * 0.985) * (i / n) ** 1.15,
          a = off(sA),
          b = off(sB),
          ya = yOf(sA),
          yb = yOf(sB),
          da = Math.round((ya + a[1] - y0) * q),
          db = Math.round((yb + b[1] - y0) * q),
          sy = (ya - geo.ry) * q,
          sh = (yb - ya) * q,
          h = db - da,
          lean = h ? ((b[0] - a[0]) * q) / h : 0,
          c = (cx - x0) * q,
          roll = a[2];
        if (h > 0 && sh > 0) {
          g.setTransform(1, roll, lean, 1, (geo.rx - x0 + a[0]) * q + (cx - geo.cx) * q - lean * da, -roll * (c - (geo.rx - x0) * q));
          const over = geo.rolls ? 1.2 : 0;
          g.drawImage(src, 0, Math.max(0, sy), src.width, Math.max(0.5, Math.min(sh, src.height - sy)), 0, da, src.width, h + over);
        }
        sA = sB;
      }
      if (geo.rolls) {
        // it was laid without gaps, now it gets as clear as it should be
        const G_ = Fest.GROUND[o.road],
          v = o.road === 1 ? 0.5 : G_ && G_.thin ? Math.max(0.5, G_.thin) : Math.max(0.12, o.dark / 100);
        if (!geo.fade) {
          geo.fade = g.createLinearGradient(0, geo.top, 0, H);
          [0, 0.16, 0.6, 0.82, 1].forEach((x, i) => geo.fade.addColorStop(x, `rgba(0,0,0,${[0, 0.85, 1, 1, 0][i]})`));
        }
        set();
        g.globalCompositeOperation = "destination-in";
        g.globalAlpha = v;
        g.fillStyle = geo.fade;
        g.fillRect(x0, y0 - 9, W, H);
        g.globalCompositeOperation = "source-over";
        g.globalAlpha = 1;
      }
    }
    set();
    // overdrive: the road catches light
    if (hot) {
      g.globalCompositeOperation = "lighter";
      for (let i = 0; i < 7; i++) {
        const z = 1 - ((t / 620 + i / 7) % 1);
        g.globalAlpha = 0.34 * Math.min(1, (1 - z) * 4);
        g.fillStyle = "#ffcf4a";
        strip(-HF, HF, size(z * D), size(Math.min(1, z + 0.035) * D));
      }
      g.globalCompositeOperation = "source-over";
    }
    const G_ = ghost ? { beat: (k) => k / 2, where: (t) => t * 2 } : grid || { beat: (k) => k * 0.6, where: (t) => t / 0.6 }, // (until the beat of a new song is found)
      run_ = (Fest.GROUND[o.road] || {}).run;
    // how clear something is that far away: nothing jumps into the picture, and nothing stays below the pads
    const clear = (d) => Math.max(0, Math.min(1, (1 - d / D) * 3) * (d < 0 ? Math.max(0, 1 + (d / D) * 8) : 1));
    // roads with a pattern that moves along
    if (o.road === 2 || o.road === 4 || o.road === 8 || run_) {
      const step = run_ ? run_.step : o.road === 4 ? 1 : 0.5,
        a = Math.floor(G_.where(gt - 0.12 * D) / step) * step,
        b = Math.min(a + 26, G_.where(gt + D));
      g.globalAlpha = 1;
      for (let k = a; k <= b; k += step) {
        const d = G_.beat(k) - gt,
          s = size(Math.max(d, -0.12 * D)),
          al = clear(d);
        if (al <= 0) continue;
        if (run_) runs(run_, k, s, size(Math.min(D, G_.beat(k + step * 0.5) - gt)), al, { strip, across, at, lw });
        else if (o.road === 2) {
          g.globalAlpha = al * 0.38;
          g.fillStyle = "#22d3ee";
          across(-HF, HF, s, Math.max(0.7, 1.5 * s));
        } else if (o.road === 8) {
          // lamps under the floor, half a beat long; some are lit
          const s2 = size(Math.min(D, G_.beat(k + 0.44) - gt));
          for (let l = 0; l < NL; l++) {
            const q = Math.abs(Math.sin((k * 2 + 5) * 12.9 + l * 78.2) * 43758.5) % 1;
            if (q > 0.42) continue;
            g.globalAlpha = al * (0.12 + 0.3 * q);
            g.fillStyle = HUE[(l + Math.floor(k)) % NL < 0 ? 0 : (l + Math.floor(Math.abs(k))) % NL] || "#fff";
            strip(l - HF + 0.06, l - HF + 0.94, s, s2);
          }
        } else {
          const s2 = size(Math.min(D, G_.beat(k + 1) - gt));
          g.globalAlpha = al * 0.13;
          g.fillStyle = "#fff";
          for (let l = ((k % 2) + 2) % 2; l < NL; l += 2) strip(l - HF, l - HF + 1, s, s2);
        }
      }
    }
    // the world at both sides
    if (o.stage && wv && geo.wq && !o.glasses) {
      const road = g;
      g = wv.getContext("2d");
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, wv.width, wv.height);
      world(G_, { t, D, size, at, beat, set: () => g.setTransform(geo.wq, 0, 0, geo.wq, 0, 0) });
      g = road;
    } else if (o.stage) world(G_, { t, D, size, at, beat, set });
    // the beats run towards you
    if ((ghost || grid) && o.beats) {
      const a = Math.ceil(G_.where(gt - 0.12 * D)),
        b = Math.min(a + 24, G_.where(gt + D));
      for (let k = a; k <= b; k++) {
        const d = G_.beat(k) - gt,
          s = size(d),
          bar = ((k % 4) + 4) % 4 === 0;
        g.globalAlpha = clear(d) * (bar ? 0.5 : 0.2);
        g.fillStyle = bar ? rail : "#fff";
        across(-HF, HF, s, Math.max(0.6, (bar ? 3 : 1.6) * s));
      }
    }
    // the rails
    for (const l of [-HF, HF])
      for (const [w, al] of [
        [0.16, 0.16 + beat * 0.16],
        [0.055, 0.95],
      ]) {
        g.globalAlpha = al;
        g.fillStyle = far(w < 0.1 && (hot || solo || m > 3) ? mixed(rail, "#ffffff", 0.45) : rail);
        strip(l - w / 2, l + w / 2, size(D * 0.93), size(-0.12 * D));
      }
    // what a streak does to the road
    const warm = ghost ? 0.8 : clamp((run.streak - 14) / 40, 0, 1);
    if (o.heat && warm && Gfx.v.game) streaks(warm, { t, strip, at, lw });
    // a pressed lane lights up
    g.globalCompositeOperation = "lighter";
    for (let l = 0; l < NL; l++) {
      if (!down[l]) continue;
      g.globalAlpha = 0.45;
      g.fillStyle = geo.lit[l];
      strip(l - HF, l - HF + 1, size(D * 0.6), 1);
    }
    g.globalCompositeOperation = "source-over";
    // pads
    const pulse = beat * 0.05;
    for (let l = 0; l < NL; l++) {
      const lit = !!down[l],
        w = lw * 1.02 * (0.7 + 0.3 * Math.min(1.1, big_)) * (lit ? 0.96 : 1 + pulse);
      g.globalAlpha = 1;
      lay(lit ? art.lit[l] : art.pad[l], l - MID, 1, w, (w * 124) / 240, lit ? 3 : 0);
      g.globalAlpha = lit ? 0.9 : 0.62;
      const k = lw * 0.36;
      lay(geo.caps[l], l - MID, 1, k * 2, k, lw * 0.36 + (lit ? 3 : 0));
    }
    // what the last hit was worth
    set(); // (the pads left the pen leaning, so these words landed outside the picture)
    if (said && (o.verdict !== 3 || said.r === 4)) {
      const k = Math.max(0, (t - said.at) / 520);
      if (k < 1) {
        const f = geo.u * 0.3 * (1 + 0.35 * Math.max(0, 1 - k * 6)),
          y1 = ys - Math.max(lw * 0.5 * big_ + geo.u * 0.32, geo.u * 0.82) - k * lw * 0.1;
        g.globalAlpha = Math.min(1, (1 - k) * 2.4);
        g.textAlign = "center";
        g.textBaseline = "middle";
        const ms = Math.round(said.d * 1000),
          word = o.verdict === 1 && said.r && said.r < 4 ? (ms > 0 ? "+" : "") + ms : SAY[said.r],
          small =
            said.r > 0 && said.r < 4 && !watch
              ? o.verdict === 2
                ? (ms > 0 ? "+" : "") + ms + " ms"
                : !o.verdict && said.r < 3
                  ? said.d < 0
                    ? "a bit early"
                    : "a bit late"
                  : ""
              : "";
        g.font = `900 ${f}px ${show_()}`;
        g.lineJoin = "round";
        g.lineWidth = f * 0.2;
        g.strokeStyle = "rgba(8,6,18,.75)";
        g.fillStyle = ["#ff6f7d", "#a9c4ff", "#7ff0c0", "#ffe27a", "#ff9d6f"][said.r];
        (g.strokeText(word, cx, y1), g.fillText(word, cx, y1));
        if (small) {
          g.font = `700 ${f * 0.52}px ${FONT}`;
          g.fillStyle = "rgba(255,255,255,.85)";
          g.lineWidth = f * 0.1;
          (g.strokeText(small, cx, y1 + f * 0.84), g.fillText(small, cx, y1 + f * 0.84));
        }
      }
    }
    g.globalAlpha = 1;
    // notes, the farthest first
    const N = ghost ? example(gt) : run.notes,
      see = [],
      b_ = G_.where(gt),
      fr = b_ - Math.floor(b_),
      solid = o.solid - 1,
      spin = [0.06, t / 5600, t / 1500, (Math.floor(b_) + (1 - (1 - Math.min(1, fr * 1.8)) ** 3)) * (solid < 0 ? 0 : Solid.LIST[solid][1])][
        o.spin
      ],
      jump = o.hop ? Math.abs(Math.sin(b_ * Math.PI)) * 0.42 : 0,
      twist = les || ghost ? 0 : o.twist,
      // one note: what it is, its lane, how large its spot is, how clear
      put = (n, s, al, missed) => {
        const z = clamp((1 / s - 1) / K, 0, 1);
        let L = n.ln - MID,
          w = lw * s * big_ * (n.od && !missed ? 1 + 0.05 * Math.sin(t / 90) : 1);
        if (twist && !missed) {
          // they come in other ways, but always arrive in their lane
          if (twist === 1) L += 0.55 * Math.sin(z * 8 + n.id) * Math.min(1, z * 1.6);
          else if (twist === 2) L += ((((n.id * 7) | 0) % NL) - n.ln) * clamp((z - 0.34) / 0.22, 0, 1);
          else if (twist === 3) w *= 1 - 0.75 * z ** 0.7;
          else if (z > 0.2 && Math.floor(b_ * 2) & 1) al *= 0.12;
        }
        g.globalAlpha = al;
        if (solid < 0) {
          if (jump) {
            g.globalAlpha = al * 0.4;
            lay(art.off, L, s, w * 0.8, (w * 0.8 * 124) / 240);
            g.globalAlpha = al;
          }
          return lay(missed ? art.off : n.od ? art.od : art.gem[n.ln], L, s, w * 1.08, (w * 1.08 * 124) / 240, -jump * lw * s);
        }
        // a body stands on its spot of the road
        lay(art.foot[missed ? NL + 1 : n.od ? NL : n.ln], L, s, w, (w * 124) / 240);
        const [x, y] = at(L, s, jump),
          r = w * 1.2;
        set();
        g.drawImage(
          Solid.get(
            solid,
            spin + ((n.id * 0.37) % 1) * (o.spin === 3 || !o.spin ? 0 : 1),
            missed ? "#5b5b69" : n.od ? GLOW : HUE[n.ln],
            missed ? "off" : n.od ? "od" : "",
          ),
          x - r / 2,
          y - r * 0.78,
          r,
          r,
        );
      };
    for (let i = ghost ? 0 : run.i; i < N.length && N[i].t < gt + D; i++) see.push(N[i]);
    for (let i = see.length - 1; i >= 0; i--) {
      const n = see[i],
        d = n.t - gt,
        col = n.od ? GLOW : HUE[n.ln],
        al = Math.min(1, (1 - d / D) * 4) * Math.min(1, (t - n.born) / 220) * (n.r ? 1 : seen(d));
      if (n.r === -2) continue;
      // the tail of a held note
      if (n.len && !(n.r > 0 && !n.held && !n.lost)) {
        const a = n.held ? 0 : Math.max(d, -0.14 * D),
          b = Math.min(D, d + n.len);
        if (b > a) {
          const w = n.held ? 0.17 + 0.03 * Math.sin(t / 45) : 0.14,
            dead = n.r === -1 || n.lost,
            L = n.ln - MID;
          set();
          g.globalAlpha = al * (dead ? 0.3 : n.held ? 0.95 : 0.6);
          g.fillStyle = dead ? "#77778a" : n.held ? mixed(col, "#ffffff", 0.45) : col;
          if (dead || !o.tail) {
            strip(L - w, L + w, size(a), size(b));
            if (!dead) {
              g.globalAlpha = al * 0.9;
              g.fillStyle = "#fff";
              strip(L - w * 0.16, L + w * 0.16, size(a), size(b));
            }
          } else tails(o.tail, L, a, b, w, al, col, { t, n, size, strip, at, lw, D });
        }
      }
      if (n.r > 0 || d < -0.16 * D) continue;
      const s = size(d),
        fall = n.r === -1 ? Math.max(0, 1 + (d / D) * 7) : 1;
      // two at once belong together
      const p = see[i + 1];
      if (p && Math.abs(p.t - n.t) < 0.001 && !p.r) {
        set();
        g.globalAlpha = al * (twist && twist < 3 ? 0 : 0.85);
        g.fillStyle = "#fff";
        across(Math.min(n.ln, p.ln) - MID, Math.max(n.ln, p.ln) - MID, s, Math.max(2, lw * s * 0.09));
        put(p, s, al);
      }
      put(n, s, al * fall, n.r === -1);
      if (n.s && o.words && s > 0.4 && !n.r) {
        const c = label(n.s),
          h = lw * s * 0.36,
          [x, y] = at(n.ln - MID, s, (solid < 0 ? 0.36 : 0.36 + 0.62 * big_) + jump);
        set();
        g.globalAlpha = al * clamp((s - 0.4) * 5, 0, 1);
        g.drawImage(c, x - (c.width * h) / c.height / 2, y - h / 2, (c.width * h) / c.height, h);
      }
    }
    // fog from somebody else
    if (sent("fog")) {
      const y1 = yOf(size(0.36 * D)),
        f = g.createLinearGradient(0, y0, 0, y1 + lw * 0.3);
      f.addColorStop(0, "rgba(196,206,226,0)");
      f.addColorStop(0.25, "rgba(196,206,226,.8)");
      f.addColorStop(0.8, "rgba(206,214,232,.86)");
      f.addColorStop(1, "rgba(206,214,232,0)");
      set();
      g.globalAlpha = Math.min(1, (seat.fx.fog - t) / 500);
      g.fillStyle = f;
      strip(-HF, HF, size(D), size(0.3 * D));
      g.globalAlpha = 1;
    }
    // hits
    g.globalCompositeOperation = "lighter";
    set();
    bursts = bursts.filter((b) => t - b.at < 420);
    bursts.forEach((b) => {
      const k = Math.max(0, (t - b.at) / 420), // (a slow computer hits before the picture it belongs to)
        x = xOf(b.lane - MID, 1),
        img = art.light[b.r > 3 || hot ? NL : b.lane],
        r = lw * (b.r > 2 ? 1.25 : 0.95) * (0.55 + 0.75 * Math.sqrt(k));
      if (o.fxs === 15) {
        // a wave that runs up the road
        g.globalAlpha = (1 - k) * 0.7;
        g.fillStyle = b.r > 3 || hot ? GLOW : HUE[b.lane];
        strip(-HF, HF, size(k * D * 0.8), size(Math.min(1, k * 0.8 + 0.05) * D));
      }
      if (o.fxs === 6) {
        // nothing but a short light on the pad
        g.globalAlpha = (1 - k) ** 2 * 0.5;
        g.drawImage(img, x - lw * 0.5, ys - lw * 0.3, lw, lw * 0.6);
        return;
      }
      g.globalAlpha = (1 - k) ** 1.6;
      g.drawImage(img, x - r, ys - r * 0.62, r * 2, r * 1.24);
      // a pillar of light
      const h = lw * (1.6 + k * 1.4) * (b.r > 2 ? 1.3 : 0.8),
        w = lw * 0.9 * (1 - k * 0.5);
      g.globalAlpha = (1 - k) ** 2 * 0.9;
      if (o.fxs !== 2 && o.fxs !== 3) lay(art.beam[b.lane], b.lane - MID, 1, w, h, -h / 2);
      set();
      // and a ring
      g.globalAlpha = (1 - k) ** 1.5;
      g.lineWidth = lw * 0.06 * (1 - k) + 0.5;
      g.strokeStyle = "#fff";
      g.beginPath();
      g.ellipse(x, ys, lw * (0.42 + k * 0.5), lw * (0.2 + k * 0.24), 0, 0, 6.2832);
      g.stroke();
      if (o.fxs === 2)
        for (const z of [0.25, 0.5]) {
          // more rings, one after the other
          const m = clamp(k * 1.5 - z, 0, 1);
          if (!m) continue;
          g.globalAlpha = (1 - m) ** 1.3 * 0.9;
          g.strokeStyle = HUE[b.lane];
          (g.beginPath(), g.ellipse(x, ys, lw * (0.3 + m * 1.15), lw * (0.15 + m * 0.55), 0, 0, 6.2832), g.stroke());
        }
    });
    see.forEach((n) => {
      if (!n.held) return;
      const x = xOf(n.ln - MID, 1),
        r = lw * (0.62 + 0.1 * Math.sin(t / 38));
      g.globalAlpha = 0.95;
      g.drawImage(art.light[n.od || hot ? NL : n.ln], x - r, ys - r * 0.7, r * 2, r * 1.4);
      Math.random() < dt * 26 &&
        sparks.push({
          lane: n.ln,
          x: (Math.random() - 0.5) * 0.4,
          y: 0,
          vx: (Math.random() - 0.5) * 2.2,
          vy: -(2 + Math.random() * 3.4),
          life: 0.4,
          s: 0.7,
          at: t,
          c: n.od ? NL : n.ln,
          g: 11,
          k: 0,
        });
    });
    sparks = sparks.filter((p) => (p.life -= dt) > 0);
    sparks.forEach((p) => {
      ((p.vy += p.g * dt), (p.x += p.vx * dt), (p.y += p.vy * dt));
      const r = lw * 0.085 * p.s * Math.min(1, p.life * 4),
        x = xOf(p.lane - MID, 1) + p.x * lw,
        y = ys + p.y * lw * 0.5;
      g.globalAlpha = Math.min(1, p.life * 4);
      if (p.k === 4 || p.k === 5 || p.k === 7) {
        // paper and notes do not glow
        g.globalCompositeOperation = "source-over";
        g.save();
        g.translate(x, y);
        g.rotate(p.k === 4 ? p.a + p.life * 9 : Math.sin(p.a + p.life * 6) * 0.4);
        g.fillStyle = p.c === NL ? GLOW : HUE[p.c] || "#fff";
        if (p.k === 4) g.fillRect(-r * 0.9, -r * 0.45 * Math.cos(p.life * 14 + p.a), r * 1.8, r * 0.9 * Math.cos(p.life * 14 + p.a));
        else
          ((g.font = `800 ${r * 4.6}px ${SYSF}`),
            (g.textAlign = "center"),
            g.fillText(p.k === 7 ? "\u2665" : p.s > 1 ? "\u266b" : "\u266a", 0, 0));
        g.restore();
        g.globalCompositeOperation = "lighter";
        return;
      }
      if (p.bit) return bits(p, x, y, r, lw, set);
      if (p.k === 3) {
        // flames: from white over yellow to red, getting smaller
        const f = clamp(p.life / 0.6, 0, 1),
          R = lw * 0.2 * p.s * (0.35 + f);
        g.globalAlpha = 0.75 * Math.min(1, p.life * 5);
        g.fillStyle = f > 0.7 ? "#fff3c4" : f > 0.4 ? "#ffb02e" : "#ff4a1f";
        (g.beginPath(), g.ellipse(x, y, R * 0.55, R, 0, 0, 6.2832), g.fill());
        return;
      }
      g.drawImage(art.light[p.c], x - r, y - r, r * 2, r * 2);
    });
    g.globalCompositeOperation = "source-over";
    // the overdrive, in four parts right under the pads
    const u = (geo.hw * 2) / 5, // (as wide as the road, however many lanes it has)
      y = ys + Math.max(lw, u) * 0.5 + Math.min(u, lw) * 0.16,
      w = u * 1.02,
      h = Math.max(3, u * 0.09),
      ready = run.od >= NEED && !hot;
    for (let i = 0; i < 4; i++) {
      const x = cx + (i - 2) * w + 2,
        f = clamp(run.od * 4 - i, 0, 1);
      g.globalAlpha = 0.75;
      g.fillStyle = "rgba(255,255,255,.16)";
      (g.beginPath(), g.roundRect(x, y, w - 4, h, h / 2), g.fill());
      if (f > 0) {
        g.globalAlpha = ready ? 0.7 + 0.3 * Math.sin(t / 130) : 1;
        g.fillStyle = hot ? "#fff3c4" : "#ffc22e";
        (g.beginPath(), g.roundRect(x, y, Math.max(h, (w - 4) * f), h, h / 2), g.fill());
      }
    }
    if (ready && !(seat && seat.bot)) {
      g.globalAlpha = 0.65 + 0.35 * Math.sin(t / 130);
      g.fillStyle = "#ffe27a";
      g.font = `800 ${Math.max(9, u * 0.16)}px ${FONT}`;
      g.textAlign = "center";
      g.textBaseline = "top";
      g.fillText(`${nameOf("od").toUpperCase()}  \u26a1\ufe0e  OVERDRIVE`, cx, y + h * 2);
    }
    // how early or late the last hits were
    if (o.meter && !watch) {
      const y1 = y + h * 2 + Math.max(9, u * 0.16) * 1.4,
        w1 = u * 1.35,
        win = wins()[2],
        last = run.offs.slice(-24);
      g.globalAlpha = 0.8;
      g.fillStyle = "rgba(255,255,255,.2)";
      g.fillRect(cx - w1, y1 - 1, w1 * 2, 2);
      g.fillStyle = "rgba(255,226,122,.34)";
      g.fillRect(cx - (w1 * wins()[0]) / win, y1 - h * 0.5, (2 * w1 * wins()[0]) / win, h);
      g.fillStyle = "#fff";
      g.fillRect(cx - 1, y1 - h * 0.9, 2, h * 1.8);
      last.forEach((q, i) => {
        g.globalAlpha = Math.max(0, 1 - (t - q.at) / 7000) * (0.25 + (0.75 * (i + 1)) / last.length);
        g.fillStyle = ["", "#a9c4ff", "#7ff0c0", "#ffe27a"][q.r];
        g.fillRect(cx + clamp(q.d / win, -1, 1) * w1 - 1.5, y1 - h * 0.75, 3, h * 1.5);
      });
    }
    // counting back in, or holding on to start over
    const big = rew ? String(Math.min(BACK, Math.max(1, Math.ceil(rew.to - gt)))) : "",
      wait = hold ? clamp((t - hold) / 700, 0, 1) : 0;
    if ((rew && rew.on && playing) || wait > 0.15) {
      const r = lw * 0.62,
        y1 = ys - lw * 2.1,
        k = wait > 0.15 ? wait : 1 - clamp((rew.to - gt) / BACK, 0, 1);
      g.globalAlpha = 0.9;
      g.fillStyle = "rgba(10,8,24,.82)";
      (g.beginPath(), g.arc(cx, y1, r, 0, 6.2832), g.fill());
      g.lineWidth = lw * 0.07;
      g.lineCap = "round";
      g.strokeStyle = "rgba(255,255,255,.18)";
      (g.beginPath(), g.arc(cx, y1, r, 0, 6.2832), g.stroke());
      g.strokeStyle = wait > 0.15 ? "#ff6f7d" : "#ffe27a";
      (g.beginPath(), g.arc(cx, y1, r, -1.5708, -1.5708 + 6.2832 * k), g.stroke());
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillStyle = "#fff";
      g.font = `900 ${wait > 0.15 ? lw * 0.21 : lw * 0.66}px ${FONT}`;
      g.fillText(wait > 0.15 ? "RESTART" : big, cx, y1 + lw * 0.02);
    }
    if (banner && !ghost && !rew && wait <= 0.15) {
      const k = Math.max(0, (t - banner.at) / 1500);
      if (k < 1) {
        const e = k < 0.14 ? 1 - (1 - k / 0.14) ** 3 : 1,
          f = geo.u * 0.5,
          y1 = ys - geo.u * 2.3;
        g.globalAlpha = Math.min(1, (1 - k) * 4) * e;
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.font = `900 ${o.font ? "" : "italic "}${f}px ${show_()}`;
        g.lineJoin = "round";
        g.lineWidth = f * 0.2;
        g.strokeStyle = "rgba(8,6,18,.8)";
        g.fillStyle = banner.col;
        const x = cx + (1 - e) * -lw * 1.5;
        (g.strokeText(banner.text, x, y1, geo.hw * 2.1), g.fillText(banner.text, x, y1, geo.hw * 2.1));
      } else banner = null;
    }
    g.globalAlpha = 1;
    // what covers the far end of the road
    if (edge_ < 1) {
      const a = yOf(size(D)),
        b = yOf(size(D * edge_)),
        f = g.createLinearGradient(0, a, 0, b);
      f.addColorStop(0, "rgba(9,7,24,0)");
      f.addColorStop(0.3, "rgba(9,7,24,.8)");
      f.addColorStop(1, "rgba(9,7,24,.92)");
      g.fillStyle = f;
      strip(-HF, HF, size(D), size(D * edge_));
      g.fillStyle = rail;
      g.globalAlpha = 0.5;
      across(-HF, HF, size(D * edge_), 2);
      g.globalAlpha = 1;
    }
  };
  // the whole song at the right edge: how much there is to do, how it went, solos, where we are
  let mapAt = 0;
  const map = (t) => {
    const c = ui.map,
      on_ = o.map && run.sec && run.sec.length && run.full && !les && !ghost && !card;
    if (c._on !== !!on_) ((c._on = !!on_), (c.style.display = on_ ? "" : "none"));
    if (!on_ || t - mapAt < 300) return;
    mapAt = t;
    const q_ = c.getContext("2d"),
      W = c.width,
      H = c.height,
      z = len() || 200,
      k = 72,
      all = Array(k).fill(0),
      hit = Array(k).fill(0),
      done = Array(k).fill(0),
      y = (s) => H - 6 - (clamp(s, 0, z) / z) * (H - 12);
    if (run.shape_ !== run.sig) ((run.shape_ = run.sig), (run.dens = null));
    run.notes.forEach((n) => {
      const i = Math.min(k - 1, Math.floor((n.t / z) * k));
      all[i]++;
      n.r && n.r !== -2 && (done[i]++, n.r > 0 && hit[i]++);
    });
    q_.clearRect(0, 0, W, H);
    const top = Math.max(1, ...all),
      h = (H - 12) / k;
    run.solos.forEach((s) => ((q_.fillStyle = "rgba(127,224,255,.28)"), q_.fillRect(0, y(s.b), W, y(s.a) - y(s.b))));
    if (lp) ((q_.fillStyle = "rgba(255,226,122,.3)"), q_.fillRect(0, y(lp.b), W, y(lp.a) - y(lp.b)));
    all.forEach((v, i) => {
      if (!v) return;
      const w = Math.max(3, (v / top) * (W - 14)),
        y1 = H - 6 - (i + 1) * h;
      q_.fillStyle = !done[i] ? "rgba(255,255,255,.34)" : hit[i] === done[i] ? "#7ff0c0" : hit[i] > done[i] * 0.8 ? "#ffe27a" : "#ff6f7d";
      q_.fillRect((W - w) / 2, y1 + 0.5, w, Math.max(1, h - 1.5));
    });
    q_.fillStyle = "#fff";
    q_.fillRect(0, y(gt) - 1.5, W, 3);
  };

  // ----- the numbers beside the road
  let hudAt = 0,
    was_ = !0,
    shown = 0;
  const hud = (t, dt) => {
    const put = (e, k, v) => e[k] !== v && ((e[k] = v), !0);
    shown += (run.score - shown) * (1 - Math.exp(-dt * 14));
    if (run.score - shown < 1) shown = run.score;
    const sc = num(shown);
    ui.score._v !== sc && ((ui.score._v = sc), (ui.score.textContent = sc));
    const m = mult() * (run.hot > 0 ? 2 : 1),
      into = mult() > 3 ? 1 : (run.streak % 10) / 10,
      key = m + "|" + run.streak;
    ui.mult.classList.toggle("go82", dev === "touch" && run.od >= NEED && !(run.hot > 0));
    if (ui.mult._v !== key) {
      const up = +(ui.mult._v || "1").split("|")[0] < m;
      ui.mult._v = key;
      ui.mult.firstChild.textContent = m + "\u00d7";
      ui.mult.style.setProperty("--p", into);
      ui.mult.dataset.m = run.hot > 0 ? "hot" : mult();
      ui.streak.textContent =
        run.streak > 1
          ? run.streak + " in a row" + (run.streak > 49 && !run.n[0] && !run.strays && run.streak === run.got ? " \u00b7 FC" : "")
          : "";
      if (up) (ui.mult.classList.remove("up"), void ui.mult.offsetWidth, ui.mult.classList.add("up"));
    }
    if (t - hudAt < 240) return;
    hudAt = t;
    // stars fill while the song goes on
    const end = (len() || 200) - 6,
      go = run.end ? 1 : run.t0 == null ? 0 : clamp((gt - run.t0) / Math.max(20, end - run.t0), 0, 1),
      v = (run.score / Math.max(1, run.max)) * Math.max(go, 0.02);
    let s = 0;
    STARS.slice(0, 5).forEach((x, i) => (s += clamp((v - (i ? STARS[i - 1] : 0)) / (x - (i ? STARS[i - 1] : 0)), 0, 1)));
    ui.stars.style.setProperty("--s", s.toFixed(2));
    const hit = run.n[1] + run.n[2] + run.n[3];
    put(
      ui.sub,
      "textContent",
      les
        ? `Lesson ${les.i + 1}`
        : watch
          ? "The app is playing"
          : lp
            ? `Practice, round ${lp.n}`
            : run.got
              ? Math.round((100 * hit) / run.got) + "% hit"
              : "",
    );
    // a solo counts its own notes
    const so = run.solos.find((c) => c.all > 11 && gt > c.a - 1.5 && gt < c.b && !c.done);
    put(ui.solo, "textContent", so ? (so.seen ? `Solo ${Math.floor((100 * so.hit) / so.seen)}%` : "Solo") : "");
    // the crowd
    const mood = watch ? 1 : run.mood;
    ui.crowd.style.setProperty("--crowd", (mood * 100).toFixed(1) + "%");
    ui.crowd.dataset.m = mood < 0.25 ? "low" : mood > 0.8 ? "high" : "";
    if (playing && mood > 0.9 && !watch) X.cheer = Math.max(X.cheer || 0, 0.35);
    // where this try stands against the best one
    const at20 = len() > 30 && !les ? (gt / len()) * 20 : 0,
      own = run.clean && !watch && !run.end && run.got > 7,
      mine = own ? bestOf() : null,
      f = own ? foe(run.key) : null,
      // the friend, until they are beaten
      b = f && f.on && f.g && !(mine && mine.s > f.s) ? f : mine;
    if (playing && run.clean) while (run.pace.length < Math.min(20, Math.floor(at20))) run.pace.push(run.score);
    let ahead = "";
    if (b && b.g && b.g.length > 17 && at20 > 0.5) {
      const i = Math.min(19, Math.floor(at20)),
        p0 = i ? b.g[i - 1] : 0,
        p1 = i < b.g.length ? b.g[i] : b.s,
        v = run.score - (p0 + (p1 - p0) * (at20 - i));
      ahead = (v < 0 ? "\u2212" : "+") + num(Math.abs(v)) + " vs " + (b.by || "your best");
      ui.pace.dataset.m = v < 0 ? "behind" : "ahead";
    }
    const left = goalLeft(),
      aim =
        o.goal && !watch && !lp && !les
          ? OPT.goal[o.goal] + (run.lostGoal ? ": missed" : left != null && o.goal !== 4 ? `: ${num(left)} to spare` : "")
          : "";
    put(ui.pace, "textContent", ahead);
    put(ui.aim, "textContent", aim);
    ui.aim.dataset.m = run.lostGoal ? "behind" : "ahead";
    if (run.lostGoal && o.redo && !run.end && t - run.lostGoal > 1300) ((run.lostGoal = 0), again());
    if (les && les.L.say) {
      const b = gt / les.T - 4;
      les.now_ = les.L.say.filter((x) => x[0] <= b + 0.01).pop();
    }
    if (seat) return seat.room.hud(seat, t);
    const st = SYNC.state(),
      T = SYNC.tune(),
      next = run.notes.find((n) => n.t > gt - 0.2 && n.r !== -2),
      quiet = !next || next.t - gt > reach() + 1.5;
    const tip = les
      ? les.stop
        ? "Paused"
        : les.now_
          ? les.now_[1].replace(/\{(\w+)\}/g, (_, a) => `<b>${esc(nameOf(a))}</b>`)
          : ""
      : !songKey()
        ? "Play a song and its notes come rolling in. No song at hand? The lessons work without one"
        : !playing
          ? run.got && !sheet
            ? `Paused. ${esc(nameOf("pause"))} goes on`
            : "Paused"
          : !quiet
            ? ""
            : run.full
              ? next
                ? "Get ready"
                : ""
              : !(st.clk || {}).on
                ? run.notes.length
                  ? ""
                  : "Switch on Listen to the music in the settings: the notes are made from what is heard"
                : !T || gt < 12 || !run.got
                  ? "First time with this song: finding its beat. Next time all its notes are here from the start"
                  : "";
    ui.hint._v !== tip && ((ui.hint._v = tip), (ui.hint.innerHTML = tip ? `<span>${tip}</span>` : ""));
    const open = !playing || t - awakeAt < 2600 || ui.panel.matches(":hover");
    box.classList.toggle("open", open && !card && !sheet);
    if (!playing && was_) (mark(), (was_ = !1));
    else if (playing) was_ = !0;
    if (card) {
      const k = clamp((t - card.at - 500) / 1200, 0, 1),
        el = ui.card.querySelector("strong");
      el && (el.textContent = num(card.to * (1 - (1 - k) ** 3)));
      const hover = ui.card.matches(":hover") && t - awakeAt < 2600;
      if (card.back && card.key === songKey() && t - card.back > 1500) return shut();
      if (card.key && card.key !== songKey() && playing) {
        // the next song is on: the result has a few more seconds, and less when its first notes are here
        const nx = run.notes.find((n) => !n.r && n.t > gt),
          stay = nx && nx.t - gt < 2.6 ? 2200 : 5000;
        card.since = card.since || t;
        hover && (card.since = t - 600);
        const left = 1 - (t - card.since) / stay;
        ui.card.style.setProperty("--left", clamp(left, 0, 1).toFixed(3));
        left <= 0 && shut();
      } else t - card.at > (les || run.dead != null || run.pinned ? 1e9 : 20000) && !hover && shut();
    }
  };

  // ----- every picture
  let was = 0,
    painted = 0,
    owed = 0;
  const loop = (t) => {
    if (!on) return;
    raf = requestAnimationFrame(loop);
    const dt = clamp((t - was) / 1000, 0, 0.1);
    was = t;
    const k = songKey();
    if (!run || run.key !== k) {
      // the next song. The one before is over when it was nearly done
      if (run && run.got > 11 && !run.end && run.dur && gt > run.dur * 0.88) result();
      const was = lp;
      if (run && run.key !== k) ((lp = null), (lpK = 0));
      k && !seat && handOver();
      o.recall && !seat && !les && k && recall();
      if (o.fresh && !seat && !les && k && run) {
        // another skin for another song
        // (a song for after closing time brings its own)
        const its = (GenreFind.known(S.meta.artist, S.meta.track) || {}).g === "haunt",
          i = its ? SKINS.findIndex((q) => q[0] === "After closing") : Math.floor(Math.random() * SKINS.length);
        (dressAs(i), say(SKINS[i][0].toUpperCase(), "#7fe0ff"));
      }
      fresh(k);
      if (was && !lp && sheet) paint();
      if (les) {
        // a lesson brings its own notes
        const T = les.T;
        grid = { T, beat: (b) => b * T, where: (s) => s / T, bpm: 60 / T };
        run.notes = les.notes.map((n) => Object.assign({}, n));
        ((run.full = !0), (run.all = run.notes.length), (run.rate = 0), (run.lv = 0));
        dress(1e9);
        shut();
      }
      gt = ear(t);
      shown = 0;
      panel();
    }
    if (k && !les && S.meta) ((run.track = S.meta.track), (run.artist = S.meta.artist), (run.dur = S.dur));
    // the clock runs by itself and only leans towards what the player says
    const e = ear(t);
    if (playing) gt += dt;
    const off = e - gt;
    if (Math.abs(off) > 0.35) jumped(e);
    else gt += off * Math.min(1, dt * (playing ? 3 : 12));
    at = t;
    pads();
    layout();
    if (t - planned > 230 && k) {
      planned = t;
      try {
        plan();
      } catch (x) {
        run.oops = (run.oops || 0) + 1;
        run.oops < 3 && console.warn("hit the beat", x);
      }
    }
    // (only once the song has really gone back)
    if (rew && playing && (rew.on ? gt >= rew.to : (rew.t = rew.t || t) < t - 2500)) rew = null;
    if (playing) judge(dt);
    if (pend && t > pend.till) {
      const p = pend;
      pend = null;
      stray(p.t);
    }
    if (hold && t - hold > 700) again();
    round(t);
    const g_ = grid ? grid.where(gt) : (gt * 100) / 60,
      beat = playing ? Math.exp(-(g_ - Math.floor(g_)) * 5) : 0;
    les && les.band();
    // the road leaves out the same pictures as the show on a screen that is faster than needed, and all of them behind the menu
    owed += dt;
    if (!Menu.isOpen && t - painted >= ((Gfx.hz / Gfx.goal - 0.4) * 1000) / Gfx.hz) {
      painted = t;
      draw(t, Math.min(0.1, owed), beat);
      owed = 0;
    }
    hud(t, dt);
    map(t);
    if (playing && !run.end && run.got && over()) result();
  };
  const judge = (dt) => {
    const win = wins()[2],
      N = run.notes,
      now = watch ? gt : gt - o.cal;
    for (let i = run.i; i < N.length && N[i].t < gt + 0.02; i++) {
      const n = N[i];
      if (!n.r && seat && seat.bot) {
        // the app plays as well as it was asked to
        n.late == null && (n.late = Math.random() < seat.bot ? (Math.random() + Math.random() - 1) * (0.115 - seat.bot * 0.085) : 9);
        if (n.late < 9 && n.t + n.late <= gt) {
          strike(n, n.t + n.late + o.cal, -1);
          down[n.ln] = t0();
          n.up = gt + (n.len || 0.09);
          n.by = -1;
        }
      }
      if (!n.r) {
        if (watch && n.t <= gt) {
          strike(n, n.t);
          n.len || ((down[n.ln] = t0()), (n.up = gt + 0.09));
        } else if (!watch && !rew && n.t < now - win) {
          n.r = -1;
          count(n, 0);
          verdict(0, 0);
        }
      }
      if (n.held) {
        if (watch) down[n.ln] = down[n.ln] || t0();
        // (after a pause the finger has to be back on it when it counts again)
        else if (!rew && n.by >= 0 && !from[n.by]) {
          letLoose(n);
          continue;
        }
        if (!rew) run.score += worth(dt * 60);
        if (gt >= n.t + n.len) {
          n.held = !1;
          burst(n.ln, 2);
          watch && (down[n.ln] = 0);
        }
      }
      if ((watch || (seat && seat.bot)) && n.up && gt > n.up)
        ((n.up = 0), N.some((q) => q !== n && q.ln === n.ln && q.up) || (down[n.ln] = 0));
    }
    // what is behind us
    for (; run.i < N.length && N[run.i].t + N[run.i].len < gt - 1.2;) run.i++;
    if (run.wait) glow(run.wait);
    if ((watch || (seat && seat.bot && Math.random() < dt * 0.4)) && run.od > 0.45 && !run.hot) overdrive();
    if (run.hot > 0 && !rew) {
      // a quarter lasts two bars
      run.od = Math.max(0, run.od - dt / ((grid ? grid.T : 0.55) * 32));
      run.od || (run.hot = 0);
    }
  };
  const t0 = () => performance.now(),
    // the last note is behind us
    over = () => {
      const n = run.notes[run.notes.length - 1],
        d = len();
      if (!d || gt < d * 0.6) return !1;
      return gt > d - 0.5 || ((run.full || gt > d - 4) && n && gt > n.t + n.len + 1.1);
    };
  // another place in the song
  const jumped = (e) => {
    const back = e < gt - 1,
      far = Math.abs(e - gt) > 1.5;
    gt = e;
    if (!run) return;
    if (rew && e < rew.to + 0.5 && e > rew.to - BACK - 5) return void ((run.i = 0), (rew.on = !0)); // back in after a pause: what was played stays played
    rew = null;
    if (!far) {
      // the player's clock was a little off: the notes stay, and what was skipped does not count
      run.notes.forEach((n) => !n.r && n.t < e - wins()[2] && (n.r = -2));
      run.i = 0;
      return;
    }
    run.got && (run.clean = !1);
    if (run.dead != null) ((run.dead = null), (run.end = !1), (run.mood = 0.6), shut());
    if (e < 4 && back && !lp) {
      // from the start again: a new try
      handOver();
      const k = run.key,
        keep = [grid, gridOf, old];
      fresh(k);
      [grid, gridOf, old] = keep;
      shown = 0;
      // (the next song says that it is at its start a moment before it says its name: the result waits to see which one it is)
      if (card && card.key === k && !les) card.back = performance.now();
      else shut();
      return;
    }
    run.notes.forEach((n) => {
      n.held = !1;
      if (n.t > e + 0.35) (n.r === -1 || n.r === -2 || n.r > 0) && (n.r = 0);
      else n.r = n.r || -2;
    });
    run.i = 0;
    // the notes that were made for the other place do not count here; a song that is known gets all of its notes again
    if (run.c) run.notes = run.notes.filter((n) => n.t < e);
    lp && run.notes.forEach((n) => !n.r && outside(n) && (n.r = -2));
    run.solos.forEach((c) => count0(c, run.notes));
    run.c = null;
    run.sig = "";
  };

  const open = () => {
    box = document.createElement("div");
    box.className = "f5";
    box.innerHTML = `<div class="f5-d"></div><canvas></canvas><div class="f5-l"><div class="f5-m"><b>1\u00d7</b></div><small></small><div class="f5-e" title="The crowd"><i></i></div></div><div class="f5-r"><b>0</b><div class="f5-s">\u2605\u2605\u2605\u2605\u2605</div><small></small><em></em><em class="aim"></em></div><canvas class="f5-map" width="84" height="640" style="display:none"></canvas><div class="f5-x"></div><div class="f5-h"></div><div class="f5-p"></div><div class="f5-c"></div><div class="f5-o"></div>`;
    root.appendChild(box);
    seat && (box.classList.add("seat"), box.style.setProperty("--me", seat.color));
    const f = (c) => box.querySelector(c);
    ui = {
      mult: f(".f5-m"),
      streak: f(".f5-l small"),
      score: f(".f5-r b"),
      stars: f(".f5-s"),
      sub: f(".f5-r small"),
      pace: f(".f5-r em"),
      aim: f(".f5-r .aim"),
      map: f(".f5-map"),
      crowd: f(".f5-e"),
      solo: f(".f5-x"),
      sheet: f(".f5-o"),
      hint: f(".f5-h"),
      panel: f(".f5-p"),
      card: f(".f5-c"),
    };
    box.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      b.blur();
      const k = b.dataset.k;
      if (k === "watch") {
        watch = !watch;
        down.fill(0);
        run && run.got && (run.clean = !1);
        panel();
      } else if (k === "again") again();
      else if (k === "try") (pick("level", +b.dataset.v - o.level), again());
      else if (k === "weak") drill(weakest());
      else if (k === "lesson") lesson(+b.dataset.v);
      else if (k === "school") school();
      else if (k === "set") {
        const [q, i] = b.dataset.v.split(":");
        q === "skin" ? dressAs(+i) : ((o[q] = +i), changed(q));
      } else if (k === "sec") ((sec = +b.dataset.v), paint(), (ui.sheet.querySelector(".f5-in").scrollTop = 0));
      else if (k === "lucky") dressAs(Math.floor(Math.random() * SKINS.length));
      else if (k === "mixup") {
        // one of everything
        for (const q of ["shape", "road", "look", "fxs", "font", ...Object.keys(Fest.EXTRA)])
          o[q] = Math.floor(Math.random() * OPT[q].length);
        o.look === 10 && (o.look = 0);
        o.pads === 5 && (o.pads = 1);
        Math.random() < 0.4 && (o.solid = 0);
        changed("all");
      } else if (k === "mix") {
        // start from the colors that are on now
        const [, c, d] = LOOKS[o.look];
        ((o.mine = c.concat(d)), (o.look = 10), (hue = 0));
        changed("mine");
      } else if (k === "hue") ((hue = +b.dataset.v), paint());
      else if (k === "tint") (tint(+b.dataset.v, hsl(o.mine[hue])[+b.dataset.v] + +b.dataset.d * (+b.dataset.v ? 5 : 10)), changed("mine"));
      else if (k === "lookput")
        ((o.looks[+b.dataset.v] = { v: LOOK.map((q) => o[q]), mine: o.mine.slice() }),
          save(),
          paint(),
          note(`Saved as look ${+b.dataset.v + 1}.`));
      else if (k === "lookget") wear(o.looks[+b.dataset.v]);
      else if (k === "wipe") sure(b, "Really clear them?", () => ((o.looks = []), save(), paint()));
      else if (k === "copy")
        Sys.copy(packed()).then(
          () => note("Copied. Paste it anywhere as text."),
          () => note(packed()),
        );
      else if (k === "paste")
        Sys.paste().then(
          (t) => {
            const l = unpack(t);
            l ? (wear(l), note("That look is on now.")) : note("There is no look among what you copied last. It starts with LYRICS-LOOK.");
          },
          () => note("That did not work. Try again."),
        );
      else if (k === "who") become(+b.dataset.v);
      else if (k === "new") {
        const id = Math.max(...who.list.map((p) => p.id)) + 1;
        who.list.push({ id, name: "Player " + (who.list.length + 1) });
        write(WHO, who);
        naming = !0;
        become(id);
      } else if (k === "name") ((naming = !0), paint());
      else if (k === "named") named();
      else if (k === "gone")
        sure(b, "Really? Their scores go too", () => {
          const id = who.cur;
          become(who.list[0].id);
          who.list = who.list.filter((p) => p.id !== id);
          write(WHO, who);
          try {
            localStorage.removeItem(LS + "_" + id);
          } catch {}
          (panel(), paint());
        });
      else if (k === "sheet") open_(b.dataset.v != null ? 1 : undefined);
      else if (k === "done") shutSheet();
      else if (k === "page") ((sheet = +b.dataset.v), (ask = null), (naming = !1), (foc.sheet = 0), paint());
      else if (k === "ask") {
        const [d, a] = b.dataset.v.split(":");
        ask = ask && ask.d === d && ask.a === a ? null : { d, a };
        paint();
      } else if (k === "keys") ((o.kb = Object.assign({}, KB, lanes(KEYS[+b.dataset.v]))), (geo = {}), save(), panel(), paint());
      else if (k === "pads") {
        const p = PADS[+b.dataset.v];
        o.pad = Object.assign({}, p[1]);
        o.strum = p[2];
        drop();
        geo = {};
        (save(), panel(), paint());
      } else k && pick(k, +b.dataset.d);
      wake();
    });
    // sliders
    box.addEventListener("input", (e) => {
      const d = e.target.dataset || {},
        v = +e.target.value;
      if (d.num) {
        const k = d.num;
        o[k] = clamp(+v.toFixed(3), NUM[k][0], NUM[k][1]);
        const b = ui.sheet.querySelector(`b[data-n="${k}"]`);
        b && (b.textContent = NUM[k][3](o[k]));
        geo = {};
        frame();
      } else if (d.tint) {
        tint(+d.tint, v);
        color();
        art = null;
        geo = {};
        const i = ui.sheet.querySelector(`.f5-mix [data-v="${hue}"] i`);
        i && (i.style.background = o.mine[hue]);
      }
    });
    box.addEventListener("change", (e) => {
      const d = e.target.dataset || {};
      d.num ? changed(d.num) : d.tint && changed("mine");
    });
    box.addEventListener("pointerup", (e) => e.target.type === "range" && e.target.blur()); // (or the keys would go on moving it)
    box.addEventListener(
      "keydown",
      (e) =>
        e.target.matches(".f5-name") && (e.stopPropagation(), e.key === "Enter" ? named() : e.key === "Escape" && ((naming = !1), paint())),
    );
    f(".f5-map").addEventListener("click", (e) => {
      const r = e.currentTarget.getBoundingClientRect(),
        at_ = (1 - (e.clientY - r.top) / r.height) * len();
      if (!run || !run.sec) return;
      drill(run.sec.find((c) => at_ >= c.a && at_ < c.b) || run.sec[run.sec.length - 1]);
    });
    cv = f(".f5 > canvas");
    if (!seat) {
      wv = document.createElement("canvas");
      wv.className = "wd78";
      root.insertBefore(wv, root.querySelector(":scope > .w6s, :scope > .cam"));
    }
    g = cv.getContext("2d");
    geo = {};
    art || paintArt();
    lettering();
    frame();
    session = [];
    turn = null;
    foc.on = !1;
    window.addEventListener("blur", drop);
    if (seat) ((dev = seat.dev), (padNow = seat.pad()));
    else {
      ["keydown", "keyup"].forEach((n) => window.addEventListener(n, key, !0));
      window.addEventListener("mouseup", letGo);
      TOUCH.forEach((n) => window.addEventListener(n, touch, { passive: !1 }));
      Touch.is && (dev = "touch");
      window.addEventListener("mousemove", wake);
      wake();
      SYNC.play("game", !0);
    }
    run = null;
    was = performance.now();
    raf = requestAnimationFrame(loop);
  };
  // twice, for what cannot be taken back
  const sure = (b, text, f) => {
      if (b.dataset.sure) return f();
      b.dataset.sure = 1;
      b.textContent = text;
    },
    named = () => {
      const i = ui.sheet && ui.sheet.querySelector(".f5-name"),
        v = i && i.value.replace(/\s+/g, " ").trim().slice(0, 14);
      v && (me().name = v);
      write(WHO, who);
      naming = !1;
      panel();
      paint();
    };
  const drop = () => ((hold = 0), (pend = null), [0, 1, 2, 3, 4].forEach((l) => release(l, 15)));
  const close = () => {
    cancelAnimationFrame(raf);
    if (seat) {
      window.removeEventListener("blur", drop);
      box && box.remove();
      box = cv = g = card = null;
      ui = {};
      return;
    }
    ["keydown", "keyup"].forEach((n) => window.removeEventListener(n, key, !0));
    // fingers are still on the keys for a moment, and K means something else outside of the game
    const codes = Object.values(o.kb),
      hush = (e) => codes.includes(e.code) && (e.preventDefault(), e.stopPropagation());
    window.addEventListener("keydown", hush, !0);
    setTimeout(() => window.removeEventListener("keydown", hush, !0), 1200);
    window.removeEventListener("mouseup", letGo);
    TOUCH.forEach((n) => window.removeEventListener(n, touch));
    thumbs5.clear();
    window.removeEventListener("mousemove", wake);
    window.removeEventListener("blur", drop);
    SYNC.play("game", !1);
    les = ghost = turn = null;
    stopped = naming = !1;
    snd && snd.suspend && snd.suspend();
    padT = clearInterval(padT) || 0;
    padNow = null;
    padWas = {};
    sheet = hold = lpK = 0;
    document.body.classList.remove("f5set");
    ask = lp = rew = pend = null;
    dev = "kb";
    save();
    root.classList.remove("fest", "fend", "nolyr");
    box && box.remove();
    wv && wv.remove();
    box = cv = wv = g = card = null;
    ui = {};
    down.fill(0);
    from.fill(0);
  };
  return {
    // called with every picture of the show
    tick: (t, want) => {
      playing = les ? !les.stop : t.playing && !sheet;
      if (want !== on) ((on = want), want ? open() : close());
      if (!on || seat) return;
      root.classList.contains("fest") || root.classList.add("fest");
      root.classList.contains("fend") !== !!card && root.classList.toggle("fend", !!card);
    },
    mouse,
    letGo,
    off: () => on && ((on = !1), close()),
    // what one of several players does: "kb" and the code of a key, or "pad" and the name of a button
    put: (d, c, dn, e) => {
      const a = actOf(d === "pad" ? o.pad : o.kb, c);
      a && fire(a, dn, d === "pad" ? 4 : 1, e);
      return !!a;
    },
    drop: () => drop(),
    // everybody goes on together after a pause: from here on it counts again
    rewind: (to) => (rew = { to }),
    say: (text, col) => say(text, col),
    name: (a) => nameOf(a),
    fresh: () => run && (fresh(run.key), (shown = 0)),
    get on() {
      return on;
    },
    get run() {
      return run;
    },
    get now() {
      return gt;
    },
    get grid() {
      return grid;
    },
    set: (k, v) => (k === "watch" ? (watch = v) : (o[k] = v), panel()),
    opt: o,
    get loop() {
      return lp;
    },
    get lesson() {
      return les;
    },
    get who() {
      return who;
    },
    get box() {
      return box;
    },
    get place() {
      return geo;
    },
    lanes: () => KEY5,
  };
};
