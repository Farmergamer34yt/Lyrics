// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Which lettering, entrance, exit and motion fits which mood and genre
// which letters, entrances, exits and motions suit what. Names are the ones in the option lists.
var LookTag = {
  neon: { g: "synth edm kpop", m: "midnight retro party", e: [0.3, 1] },
  chrome: { g: "synth rock", m: "retro hyper", e: [0.4, 1] },
  fire: { g: "metal rock latin", m: "fierce rage storm", e: [0.6, 1] },
  rainbow: { g: "kids pop", m: "sweet euphoric", e: [0.4, 1], no: "hiphop metal rnb jazz classic dark fierce rage" },
  "3d": { g: "pop kpop", m: "party hyper", e: [0.5, 1] },
  holo: { g: "edm kpop bass", m: "cosmic ethereal", e: [0.2, 0.8] },
  clean: { g: "pop indie rnb edm lofi", m: "chill melancholy lonely moody midnight", e: [0, 0.8] },
  gold: { g: "hiphop rnb classic", m: "flex euphoric", e: [0.3, 1] },
  ice: { g: "edm classic", m: "ethereal lonely storm", e: [0, 0.7] },
  ink: { g: "indie rock", m: "dark eerie", e: [0.1, 0.7], w: -0.35 },
  outline: { g: "edm hiphop rock", m: "moody dark midnight", e: [0.2, 0.8] },
  pastel: { g: "kpop pop lofi", m: "sweet dreamy", e: [0.1, 0.7] },
  elegant: { g: "classic jazz rnb", m: "romantic melancholy serene", e: [0, 0.5] },
  marker: { g: "punk indie hiphop folk", m: "anthem rage nostalgic", e: [0.2, 1], ink: 1 },
  western: { g: "country folk", m: "nostalgic anthem", e: [0.2, 0.9], no: "edm bass kpop rnb hiphop", ink: 1 },
  blackletter: { g: "metal hiphop", m: "dark rage fierce eerie halloween", e: [0.2, 1], no: "kids pop country reggae lofi gospel" },
  stencil: { g: "hiphop bass punk rock", m: "fierce flex rage", e: [0.5, 1] },
  graffiti: { g: "hiphop punk", m: "flex party hyper", e: [0.4, 1], no: "classic country folk jazz gospel" },
  disco: { g: "soul edm synth", m: "groove retro party", e: [0.4, 1], no: "metal country folk" },
  deco: { g: "jazz soul classic", m: "midnight groove sensual", e: [0.1, 0.7], ink: 1 },
  script: { g: "latin pop reggae country", m: "summer romantic sweet", e: [0.1, 0.75], no: "metal bass punk", ink: 1 },
  typewriter: { g: "indie folk lofi jazz", m: "melancholy lonely nostalgic rainy lofi", e: [0, 0.5], ink: 1 },
  scifi: { g: "edm bass synth", m: "cosmic hyper euphoric", e: [0.4, 1], no: "country folk jazz" },
  groovy: { g: "soul reggae jazz", m: "groove retro summer", e: [0.3, 0.95], no: "metal bass", ink: 1 },
  cinema: { g: "classic gospel metal rock", m: "ethereal serene anthem storm dark", e: [0, 0.8], ink: 1 },
  poster: { g: "hiphop rock punk pop edm", m: "fierce anthem hyper flex rage", e: [0.45, 1], ink: 1 },
  folkhand: { g: "folk country indie", m: "nostalgic chill serene", e: [0, 0.6], ink: 1 },
  modern: { g: "kpop pop edm rnb hiphop", m: "euphoric midnight flex cosmic", e: [0.3, 1], ink: 1 },
  luxe: { g: "rnb pop jazz latin", m: "sensual romantic moody", e: [0.1, 0.75], ink: 1 },
  terminal: { g: "bass lofi edm", m: "lofi eerie dark", e: [0.1, 0.7], no: "country gospel latin" },
  comic: { g: "pop punk kids kpop", m: "party hyper euphoric", e: [0.55, 1], no: "classic jazz rnb metal lofi" },
  bubblegum: { g: "kpop pop kids", m: "sweet euphoric summer", e: [0.35, 1], no: "metal rock hiphop jazz classic country" },
  pixel: { g: "kpop edm lofi synth", m: "retro hyper sweet", e: [0.3, 0.9], no: "country folk gospel classic jazz metal" },
  classic: { g: "classic folk jazz gospel rnb", m: "romantic melancholy serene heartbreak", e: [0, 0.6], ink: 1 },
  handwritten: { g: "indie folk lofi pop", m: "romantic heartbreak lofi nostalgic sweet", e: [0, 0.6], ink: 1 },
  broken: { g: "bass edm hiphop punk", m: "hyper dark rage eerie", e: [0.5, 1], no: "country folk classic jazz gospel" },
};
var EnterTag = {
  slam: { g: "hiphop rock metal edm", m: "fierce hyper rage flex", e: [0.65, 1] },
  flip: { m: "euphoric sweet romantic", e: [0.4, 0.9] },
  scatter: { g: "bass edm", m: "hyper", e: [0.75, 1], w: -0.3 },
  stretch: { g: "edm pop", m: "party hyper", e: [0.55, 1] },
  spin: { g: "kids kpop", m: "sweet", e: [0.6, 1], w: -0.5 },
  drop: { g: "hiphop pop", m: "party flex", e: [0.5, 1] },
  glitch: { g: "bass edm", m: "dark hyper", e: [0.55, 1] },
  swing: { g: "country jazz soul", m: "nostalgic groove", e: [0.3, 0.8] },
  blur: { m: "dreamy melancholy ethereal moody lonely", e: [0, 0.6] },
  type: { g: "lofi indie", m: "lonely rainy lofi", e: [0, 0.6] },
  rise: { m: "chill uplifting serene romantic nostalgic anthem", e: [0, 0.8], w: 0.15 },
  fold: { g: "indie folk pop kpop", m: "sweet nostalgic", e: [0.1, 0.7] },
  unfold: { g: "soul pop classic", m: "groove uplifting", e: [0.2, 0.8] },
  swipe: { g: "hiphop pop synth", m: "midnight flex retro", e: [0.2, 0.9], w: 0.1 },
  ink: { g: "classic indie rnb folk", m: "moody dark melancholy heartbreak", e: [0, 0.6] },
  snap: { g: "hiphop edm punk bass", m: "flex fierce hyper rage", e: [0.6, 1], w: 0.15 },
  drift: { g: "rnb lofi jazz reggae", m: "chill sensual lofi midnight", e: [0, 0.6] },
  bubble: { g: "kpop kids pop reggae", m: "sweet summer party", e: [0.35, 1] },
  tumble: { g: "punk country rock", m: "anthem party", e: [0.5, 1] },
  flicker: { g: "synth jazz edm", m: "midnight retro eerie", e: [0.1, 0.8] },
  tracking: { g: "classic rnb gospel", m: "ethereal serene sensual dreamy", e: [0, 0.55] },
  typer: { g: "lofi bass indie", m: "lofi eerie", e: [0, 0.7] },
  zoomin: { g: "edm rock metal", m: "euphoric anthem storm", e: [0.6, 1] },
  skate: { g: "hiphop punk latin", m: "party hyper flex", e: [0.55, 1] },
  stamp: { g: "hiphop rock metal country punk", m: "fierce anthem rage", e: [0.55, 1] },
  orbit: { g: "edm kpop synth", m: "cosmic euphoric", e: [0.3, 0.9] },
  smoke: { g: "hiphop rnb jazz metal", m: "dark moody midnight sensual", e: [0, 0.65] },
  wave: { g: "reggae latin soul", m: "summer groove chill", e: [0.2, 0.85] },
};
var LeaveTag = {
  zoom: { g: "edm rock", m: "hyper euphoric", e: [0.6, 1] },
  explode: { g: "bass metal", m: "rage hyper", e: [0.8, 1] },
  fall: { g: "punk rock", m: "heartbreak", e: [0.3, 0.9] },
  melt: { m: "moody dreamy", e: [0, 0.6] },
  riseaway: { m: "uplifting serene ethereal romantic", e: [0, 0.8], w: 0.2 },
  sink: { m: "melancholy lonely heartbreak dark", e: [0, 0.6] },
  swipeleft: { g: "hiphop pop synth edm", m: "flex midnight party", e: [0.3, 1], w: 0.1 },
  swiperight: { g: "hiphop latin punk", m: "party hyper", e: [0.4, 1] },
  blurout: { m: "dreamy moody sensual lofi", e: [0, 0.6], w: 0.1 },
  foldaway: { g: "indie folk pop kpop", m: "nostalgic sweet", e: [0.1, 0.7] },
  shrink: { g: "pop kpop", m: "sweet lonely", e: [0.2, 0.8] },
  cut: { g: "hiphop bass edm metal punk", m: "rage fierce flex hyper", e: [0.65, 1], w: 0.2 },
  dust: { g: "country folk classic", m: "nostalgic eerie dark", e: [0, 0.6] },
  curtain: { g: "jazz classic soul", m: "sensual groove", e: [0.1, 0.7] },
  driftapart: { g: "rnb lofi classic", m: "ethereal serene dreamy", e: [0, 0.5] },
  stomp: { g: "rock metal country hiphop", m: "anthem fierce", e: [0.6, 1] },
};
var MotionTag = {
  still: { m: "moody dark fierce", e: [0, 1], w: 0.25 },
  wave: { g: "reggae latin", m: "summer groove", e: [0.3, 0.9] },
  bounce: { g: "pop kpop kids hiphop", m: "party euphoric sweet", e: [0.5, 1] },
  jitter: { g: "bass punk", m: "rage hyper", e: [0.8, 1] },
  float: { m: "dreamy ethereal", e: [0, 0.5] },
  breathe: { m: "serene lofi melancholy lonely", e: [0, 0.5] },
  sway: { g: "country soul reggae folk jazz", m: "nostalgic chill romantic", e: [0.1, 0.7] },
  pulse: { g: "edm hiphop pop synth", m: "party flex midnight hyper", e: [0.5, 1], w: 0.1 },
  shiver: { g: "metal", m: "rage storm eerie", e: [0.6, 1] },
  buzz: { g: "synth edm", m: "midnight retro", e: [0.2, 0.9] },
  tide: { m: "sensual serene summer", e: [0, 0.6] },
};

var castHash = (s) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return ((h ^ (h >>> 13)) >>> 0) / 4294967296;
};
var hasKey = (l, k) => !!k && (" " + l + " ").includes(" " + k + " ");
// how well one thing fits: c = { g: genre, m: mood, b: base mood, e: energy }
var fits = (o, c) => {
  if (!o) return -9;
  if (o.only && !hasKey(o.only, c.m) && !hasKey(o.only, c.b) && !hasKey(o.only, c.g)) return -9;
  if (o.no && (hasKey(o.no, c.g) || hasKey(o.no, c.m) || hasKey(o.no, c.b))) return -9;
  let s = o.w || 0;
  if (o.g) s += c.g ? (hasKey(o.g, c.g) ? 1.15 : -0.5) : 0.15;
  if (o.m) s += hasKey(o.m, c.m) ? 1 : hasKey(o.m, c.b) ? 0.55 : -0.4;
  if (o.e) s += c.e < o.e[0] ? (c.e - o.e[0]) * 2.4 : c.e > o.e[1] ? (o.e[1] - c.e) * 2.4 : 0.25;
  return o.old ? s - 0.5 : s;
};
// the best few of a table for this moment; the same song always gets the same answer
var castFrom = (table, c, salt, n, skip) => {
  let all = Object.keys(table).filter((k) => !(skip || []).includes(k)),
    // things the person has left out in the gallery (.off) stay out, unless nothing else is left
    some = all.filter((k) => !table[k].off && (table !== Styles || Gfx.v.pic > 1 || (StyleCost[k] || 1) <= 0.85));
  return (some.length ? some : all)
    .map((k) => [
      k,
      fits(table[k], c) +
        (c.g === "kpop" && table[k].kc
          ? 0.55 + (Kpop.now && String(table[k].kc).includes(Kpop.now) ? 0.95 : 0)
          : table[k].kc && c.g && !hasKey(table[k].g || "", c.g)
            ? -0.85
            : 0) +
        castHash(c.key + "|" + salt + "|" + k) * 0.75,
    ])
    .filter((x) => x[1] > -5)
    .sort((x, y) => y[1] - x[1])
    .slice(0, n || 1)
    .map((x) => x[0]);
};
for (let e in FineMoods) {
  let t = FineMoods[e];
  ((Moods[e] = Object.assign({}, Moods[t.of], t.st || {}, { name: t.name })),
    (MoodRides[e] = MoodRides[t.of]),
    (MoodGrades[e] = MoodGrades[t.of]),
    (MOOD_NUMBER[e] = MOOD_NUMBER[t.of]),
    BASE_MOODS.push(e),
    Options.mood.push(t.name),
    (FineMoodWords[e] = t.w.split(" ")));
}
MOOD_NUMBER.moody = MOOD_NUMBER.melancholy;
MoodRides.summer = ["surf", "balloons", "car"];
MoodRides.midnight = ["car", "train", "comet"];
Moods.melancholy.looks = Moods.melancholy.looks.concat([13, 10]);
Moods.dreamy.looks = Moods.dreamy.looks.concat([9, 12]);
Moods.romantic.looks = Moods.romantic.looks.concat([13, 12]);
Moods.nostalgic.looks = Moods.nostalgic.looks.concat([13]);
