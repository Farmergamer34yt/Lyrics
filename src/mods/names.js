// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Names instead of numbers: how mods and song packs talk about the settings, and the numbers behind them
var Names = {
  // what it is called in a mod: what it is called inside of the app
  KEYS: {
    background: "scene",
    lettering: "look",
    entrance: "enter",
    exit: "leave",
    motion: "motion",
    colors: "colors",
    mood: "mood",
    genre: "genre",
    theme: "way",
    themes: "ways",
    ride: "piece",
    rides: "flow",
    band: "band",
    crowd: "crowd",
    visualizer: "viz",
    lights: "dressing",
    particles: "particles",
    font: "font",
    size: "scale",
    impact: "power",
    speed: "speed",
    bars: "bars",
    tape: "tape",
    effects: "keywords",
    moves: "moves",
    drops: "drops",
    landscapes: "backdrop",
    graphics: "quality",
    transitions: "turns",
  },
  low: (s) =>
    String(s)
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, ""),
  // everything that can be chosen for one setting, the way the app shows it
  all: (key) => {
    let k = Names.KEYS[key] || key,
      own = OPTION_NAMES[k];
    if (own && own.length === Options[k].length) return own.slice();
    return (Options[k] || []).map((n) =>
      /^(look|enter|leave|motion)$/.test(k) && n !== "Auto" ? NiceNames[n.toLowerCase()] || capital(n) : n,
    );
  },
  // the number of a choice, or null
  index(key, v) {
    let k = Names.KEYS[key] || key,
      s = SLIDERS.find((x) => x[0] === k);
    if (s) return isFinite(+v) ? Math.min(s[3], Math.max(s[2], +v)) : null;
    let l = Options[k];
    if (!l) return null;
    if (typeof v === "boolean") v = v ? "On" : "Off";
    let q = Names.low(v),
      nice = Names.all(k),
      i = l.findIndex((n, j) => Names.low(n) === q || Names.low(nice[j]) === q);
    return i < 0 ? null : i;
  },
  // { background: "Aurora", size: 120 } -> { scene: 14, scale: 120 }
  prefs(o, miss) {
    let out = {};
    for (let k in o || {}) {
      let n = Names.index(k, o[k]);
      n == null ? miss && miss(k, o[k]) : (out[Names.KEYS[k] || k] = n);
    }
    return out;
  },
  // a name that goes on buttons and into classes: no signs that mean something to a page
  clean: (s, n = 40) =>
    String(s == null ? "" : s)
      .replace(/[<>&"'`\\{}]/g, (c) => ({ "'": "\u2019", "&": "+" })[c] || "")
      .replace(/[\x00-\x1f]/g, " ")
      .trim()
      .slice(0, n),
  slug: (s) =>
    String(s)
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40) || "x" + Math.floor(castHash(String(s)) * 1e6),
};
