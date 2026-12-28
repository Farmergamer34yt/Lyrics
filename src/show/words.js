// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Letters, word classes and what rides and grades fit a mood
var EffectParts = {
  hearts: { fx: "hearts4" },
  stars: { fx: "stars4", flash: 0.12 },
  notes: { fx: "notes4" },
  snow: { fx: "snow4" },
  coins: { coin: 1, n: 32 },
  fire: { ember: 1, n: 24, cls: "heat", fx: "flames4" },
  rain: { cls: "blue", fx: "rain4" },
  dance: { cls: "dance", fx: "dancers4" },
  up: { cls: "up", trick: 1, fx: "updraft" },
  fall: { cls: "tumble", dur: 2100, shake: 0.25 },
  bright: { flash: 0.22, fx: "sunburst" },
  glitch: { cls: "glitch", shake: 0.35 },
  dream: { cls: "dream", fx: "dream4" },
  speed: { lines: 1, n: 46, cls: "zoom" },
  boom: { fx: "explode", flash: 0.35, shake: 0.6, cls: "quake", dur: 900 },
  hey: { ring: 1 },
  bells: { fx: "bells4" },
  gift: { fx: "gifts4" },
  flowers: { fx: "bloom4" },
  butterfly: { fx: "butterflies" },
  ocean: { cls: "swell", dur: 2800, fx: "bigwave" },
  crown: { fx: "crown4" },
  thunder: { fx: "storm", flash: 0.35, cls: "zap", dur: 1400, shake: 0.3 },
  ghost: { cls: "dream", fx: "ghosts4" },
  candy: { fx: "candy4" },
  angel: { fx: "wings4" },
  bubbles: { fx: "bubbles4" },
  time: { ring: 1, fx: "clock" },
  train: { prop: "loco" },
  heli: { prop: "heli" },
  ufo: { prop: "ufo" },
  wings: { cls: "wings", dur: 2600 },
  pulse: { cls: "pulse", dur: 2600, ring: 1 },
  hush: { cls: "hush", dur: 2500 },
  shout: { cls: "shout", dur: 1400, ring: 1, shake: 0.3 },
  orbit: { cls: "orbit", dur: 1600 },
  gust: { cls: "gust", dur: 2700 },
  mirror: { cls: "mirror", dur: 2700 },
  car_fancy: { prop: "car" },
  car_reg: { prop: "car" },
  car_silly: { prop: "car" },
  moto: { prop: "moto" },
  jet: { prop: "jet" },
  boat: { prop: "yacht" },
  rocket: { prop: "rocket", shake: 0.35 },
  police: { prop: "police", cls: "police" },
  camera: { prop: "camera", cls: "snapw" },
  heartbreak: { prop: "heartbreak", cls: "shatter", dur: 2500 },
  fireworks: { works: 1, cls: "rainbow" },
  phone: { fx: "phonebuzz" },
  code: { cls: "glitch", fx: "codefall" },
  letter: { fx: "letters4" },
  news: { fx: "papers4" },
  rpg: { fx: "levelup" },
  cinema: { fx: "clapper" },
  board: { fx: "polaroids" },
  stream: { fx: "hearts4" },
};
Object.assign(EffectParts, StageFx); // every scene is an effect of its own
var HANGUL_FIRST = ["g", "kk", "n", "d", "tt", "r", "m", "b", "pp", "s", "ss", "", "j", "jj", "ch", "k", "t", "p", "h"];
var HANGUL_MIDDLE = [
  "a",
  "ae",
  "ya",
  "yae",
  "eo",
  "e",
  "yeo",
  "ye",
  "o",
  "wa",
  "wae",
  "oe",
  "yo",
  "u",
  "wo",
  "we",
  "wi",
  "yu",
  "eu",
  "ui",
  "i",
];
var HANGUL_LAST = [
  "",
  "k",
  "k",
  "k",
  "n",
  "n",
  "n",
  "t",
  "l",
  "k",
  "m",
  "l",
  "l",
  "l",
  "p",
  "l",
  "m",
  "p",
  "p",
  "t",
  "t",
  "ng",
  "t",
  "t",
  "k",
  "t",
  "p",
  "t",
];
var HANGUL_LINK = {
  1: "g",
  4: "n",
  7: "d",
  8: "r",
  16: "m",
  17: "b",
  19: "s",
  20: "ss",
  22: "j",
  23: "ch",
  24: "k",
  25: "t",
  26: "p",
  27: "",
};
var hangulIndex = (e) => {
  let t = e ? e.charCodeAt(0) - 44032 : -1;
  return t >= 0 && t <= 11171 ? t : -1;
};
var romanize = (e) => {
  let t = Array.from(e);
  return t
    .map((n, r) => {
      let o = hangulIndex(n);
      if (o < 0) return n;
      let i = Math.floor(o / 588),
        l = Math.floor((o % 588) / 28),
        s = o % 28,
        c = hangulIndex(t[r - 1]),
        u = hangulIndex(t[r + 1]),
        m = i === 11 && c >= 0 && HANGUL_LINK[c % 28] !== void 0 ? HANGUL_LINK[c % 28] : HANGUL_FIRST[i],
        g = s && u >= 0 && Math.floor(u / 588) === 11 && HANGUL_LINK[s] !== void 0;
      return m + HANGUL_MIDDLE[l] + (g ? "" : HANGUL_LAST[s]);
    })
    .join("");
};
// the letters of a word the way they are seen: a Thai or Hindi letter keeps the marks that belong to it, and an Arabic word stays joined
var glyphs = (s) => {
  s = String(s);
  if (/[\u0590-\u08ff\ufb50-\ufdff\ufe70-\ufeff]/.test(s)) return [s];
  if (!/[\u0300-\u036f\u0900-\u109f\u1780-\u17ff\u200d\ufe0f]/.test(s)) return Array.from(s);
  if (window.Intl && Intl.Segmenter)
    return Array.from(new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(s), (x) => x.segment);
  return s.match(/.[\u0300-\u036f\u0e31\u0e34-\u0e3a\u0e47-\u0e4e\u200d\ufe0f]*/gu) || [];
};
var wordLetters = (e, t, n) =>
  glyphs(e.s).map((r, o) => {
    let i = ((n * 31 + t * 17 + o * 53) % 21) - 10;
    return React.createElement(
      "span",
      {
        key: o,
        className: "l",
        style: { "--j": o, "--x": `${i * 24}px`, "--y": `${((i * 7) % 11) * 30}px`, "--r": `${i * 14}deg` },
      },
      r,
    );
  });
var wordClass = (e, t, n) => `w ${e.hold ? "hold hs-" + (n || "swell") : ""} ${t && e.kw ? "kw kw-" + e.kw.replace(":", "-") : ""}`;
var wordColor = (e, t) => {
  if (!t || !e.kw) return {};
  let own = bareWord(e.s);
  own = ownKey(ModWords, own) && ModWords[own].c;
  if (!own && !e.kw.startsWith("c:")) return {};
  let n = own || WordColors[e.kw.slice(2)];
  return { color: n, textShadow: `0 0 .35em ${n === "#000000" ? "#fff" : n}` };
};
