// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// The plan of a song: which picture, lettering, colors and rides when
var OldScenes = ["tunnel", "liquid", "sunset", "warp", "kaleido", "galaxy", "lava", "cityblocks", "rainy", "clouds"];
var StyleIds = OldScenes.concat(Object.keys(Styles).filter((k) => !OldScenes.includes(k)));
var capital = (s) => s.charAt(0).toUpperCase() + s.slice(1);
var LookW = {
  western: 0.8,
  disco: 0.86,
  scifi: 0.76,
  modern: 0.72,
  cinema: 0.72,
  deco: 0.92,
  groovy: 0.9,
  luxe: 0.94,
  script: 0.94,
  typewriter: 0.88,
  pixel: 0.9,
  marker: 0.96,
  folkhand: 1.35,
  handwritten: 1.28,
  terminal: 1.22,
  blackletter: 1.18,
  poster: 1.1,
  broken: 1.08,
  graffiti: 1.04,
  classic: 0.96,
  stencil: 1.02,
};
var NiceNames = {
  scifi: "Sci-fi",
  folkhand: "Folk hand",
  zoomin: "Zoom in",
  riseaway: "Rise away",
  swipeleft: "Swipe left",
  swiperight: "Swipe right",
  blurout: "Blur out",
  foldaway: "Fold away",
  driftapart: "Drift apart",
};
Object.assign(LookW, { comeback5: 0.92, member5: 0.9, led5: 0.86, soft5: 0.92, jelly5: 0.92, sticker5: 0.9 });
Object.assign(NiceNames, {
  member5: "Member colors",
  foil5: "Photocard foil",
  jelly5: "Jelly",
  sticker5: "Sticker",
  led5: "LED wall",
  glitter5: "Glitter",
  comeback5: "Comeback",
  chrome5: "Liquid chrome",
  soft5: "Soft light",
});
Options.scene = ["Auto"].concat(StyleIds.map((k) => Styles[k].n));
Object.keys(LookTag).forEach((k) => Options.look.some((n) => n.toLowerCase() === k) || Options.look.push(capital(k)));
Object.keys(EnterTag).forEach((k) => Options.enter.some((n) => n.toLowerCase() === k) || Options.enter.push(capital(k)));
Object.keys(LeaveTag).forEach((k) => Options.leave.some((n) => n.toLowerCase() === k) || Options.leave.push(capital(k)));
Object.keys(MotionTag).forEach((k) => Options.motion.some((n) => n.toLowerCase() === k) || Options.motion.push(capital(k)));
Object.keys(Rides).forEach((k) => Options.piece.push(Rides[k].n));
Options.genre = ["Auto", "Off"].concat(GenreList.map((k) => Genres[k].n));
Options.arc = ["On", "Off"];
Options.colors = [
  "Auto",
  "Vapor",
  "Toxic",
  "Dusk",
  "Ice",
  "Mono",
  "My hue",
  "Album only",
  "Candy",
  "Gold",
  "Forest",
  "Ocean",
  "Ember",
  "Noir",
];
OPTION_TITLES.arc = "follow the mood";
OPTION_TITLES.scene = "style";
OPTION_TITLES.piece = "ride";
var indexOfOption = (list, name) => Options[list].findIndex((n) => n.toLowerCase() === name);
var MoodFx = {
  hyper: "glitch",
  fierce: "burn",
  melancholy: "ink",
  dreamy: "ripple",
  romantic: "iris",
  chill: "soft",
  nostalgic: "melt",
  uplifting: "sweep",
  christmas: "soft",
  halloween: "ink",
};

// ---------- the plan of a song: parts, chapters, energy, rides ----------
var Plan4 = (T, song, seed, x) => {
  // x: { g, prof, dur, fixed, key }
  let p = findSections(T, song, seed),
    S = p.sections;
  if (!S.length) return p;
  let moods = Arc.moods(T, S, song, x),
    verse = 0,
    chor = 0,
    lastRide = "";
  S.forEach((s, i) => {
    s.mood = moods[i];
    s.chapter = i ? S[i - 1].chapter + (moods[i] !== moods[i - 1] ? 1 : 0) : 0;
    s.turn = i > 0 && moods[i] !== moods[i - 1];
    s.chorus && !(S[i - 1] || {}).chorus && chor++;
    s.gap || s.chorus || verse++;
    s.kind = s.gap ? "gap" : s.chorus ? "chorus" : chor >= 2 && S.slice(i + 1).some((q) => q.chorus) ? "bridge" : "verse";
    s.nth = verse;
    s.piece = null;
  });
  let last = T.length - 1;
  p.energy = T.map((l, i) => {
    let s = S[p.section[i]],
      at = (MoodAt[s.mood] || MoodAt.chill)[0],
      d = i / Math.max(1, last),
      h = 0.06 + 0.7 * at + (s.feel ? (s.feel[0] - at) * 0.3 : 0) + (s.chorus ? 0.2 : 0) - (s.gap ? 0.16 : 0);
    d < 0.08 && !s.chorus && (h -= 0.08);
    d > 0.95 && (h -= 0.15);
    return Math.max(0.04, Math.min(1, h));
  });
  S.forEach((s, i) => {
    if (s.gap || s.end - s.start < 2) return;
    let free = !(S[i - 1] || {}).piece,
      want = s.chorus ? 0.06 : 0.4;
    if (!free || castHash(x.key + "|ride?|" + i) > want) return;
    let c = { key: x.key, g: x.g, m: s.mood, b: moodFamily(s.mood), e: castE(p, s) },
      k = rideFor(c, i, lastRide);
    k && fits(RideTag[k], c) > 0.75 && ((s.piece = k), (lastRide = k));
  });
  return p;
};
// the rides a genre is known for come first: fast cars for rap, a pickup for country
var rideFor = (c, salt, not) => {
  let own = ((Genres[c.g] || {}).ride || "").split(" "),
    T4 = Object.fromEntries(
      Object.entries(RideTag).map(([k, o]) => [
        k,
        own.includes(k) ? Object.assign({}, o, { w: (o.w || 0) + 0.65 - own.indexOf(k) * 0.05 }) : o,
      ]),
    );
  return castFrom(T4, c, "ride|" + c.m + salt, 1, [not])[0];
};
var castE = (p, s) => {
  let t = 0;
  for (let i = s.start; i <= s.end; i++) t += p.energy[i];
  return t / (s.end - s.start + 1);
};
var InkLooks = Object.fromEntries(Object.entries(LookTag).filter((x) => x[1].ink));
// everything one part of the song wears
var CastSong = (key, g, mood, p, s) => {
  let S = p.sections || [];
  if (s.gap && s.n && S[s.n - 1] && !s.turn) s = S[s.n - 1];
  let e = p.energy && S.length ? castE(p, s) : (MoodAt[mood] || MoodAt.chill)[0],
    c = { key, g, m: mood, b: moodFamily(mood), e },
    big = Object.assign({}, c, { e: Math.min(1, e + (s.chorus ? 0 : 0.18)) }),
    main = castFrom(Styles, big, mood + "|main", 1)[0],
    one = castFrom(Styles, c, mood + "|one", 1, [main])[0],
    style = s.chorus
      ? main
      : s.kind === "bridge"
        ? castFrom(Styles, c, mood + "|bridge", 1, [main, one])[0]
        : (s.nth || 1) % 2
          ? one
          : castFrom(Styles, c, mood + "|two", 1, [main, one])[0],
    kind = s.chorus ? "big" : "small" + ((s.nth || 1) % 2),
    land = "";
  // the checkered floor is where these songs are at home
  g === "haunt" && (s.chorus || (s.nth || 1) % 2) && (style = "parlor");
  if (s.piece) {
    let own =
      (Rides[s.piece] || {}).land || castFrom(Object.fromEntries((RideLand[s.piece] || []).map((k) => [k, Lands[k]])), c, "rl", 1)[0];
    land = own || "";
  } else if (!s.chorus && e < 0.5 && castHash(key + "|land|" + mood + s.nth) < 0.26) {
    let k = castFrom(Lands, c, "land" + mood, 1)[0];
    k && fits(Lands[k], c) > 0.9 && (land = k);
  }
  let light = !land && Styles[style].tone === "light",
    looks = castFrom(light ? InkLooks : LookTag, c, mood + "|look|" + kind, 2),
    hot = Object.assign({}, c, { e: Math.min(1, e + 0.15) }),
    ids = (list, a) => a.map((n) => indexOfOption(list, n)).filter((n) => n > 0);
  return {
    style,
    light,
    land,
    fx: s.turn ? MoodFx[moodFamily(mood)] : Styles[style].fx || "soft",
    marquee: s.chorus && ["hiphop", "pop", "kpop", "punk", "edm", "rock"].includes(g) && castHash(key + "|mq") < 0.34 && !light,
    ue: Object.assign({}, Moods[mood], {
      looks: ids("look", looks),
      enters: ids("enter", castFrom(EnterTag, c, mood + "|in|" + kind, 3)),
      hot: ids("enter", castFrom(EnterTag, hot, mood + "|hot", 2)),
      leaves: ids("leave", castFrom(LeaveTag, c, mood + "|out|" + kind, 2)),
      motion: indexOfOption("motion", castFrom(MotionTag, c, mood + "|mv|" + kind, 1)[0]),
    }),
  };
};
// the mood of the whole song: the first guess, the genre and the words weighed together
var SongMood = (T, base, g) => {
  if (["christmas", "halloween", "cozyxmas", "eerie"].includes(base) || T.length < 3) return base;
  if (g === "holiday") return base === "melancholy" || moodFamily(base) === "dreamy" ? "cozyxmas" : "christmas";
  let sets = moodSets(),
    f = Arc.feel(T, { start: 0, end: T.length - 1 }, base, null, T[T.length - 1].t + 5),
    G = Genres[g],
    best = base,
    top = -99;
  for (let m in MoodAt) {
    if (["christmas", "cozyxmas", "halloween", "eerie"].includes(m)) continue;
    let share = f.words.filter((x) => inSet(sets[m], x)).length / Math.sqrt(f.n + 3),
      at = MoodAt[m],
      far = 1.7 * (at[0] - f.E) ** 2 + 1.35 * (at[1] - f.V) ** 2,
      v =
        Math.min(1.7, share * 0.95) +
        (m === base ? 0.42 : moodFamily(m) === moodFamily(base) ? 0.16 : 0) +
        (G ? (G.mood[m] || 0) * 1.05 : 0) -
        far * 2.3;
    v > top && ((top = v), (best = m));
  }
  return best;
};
// some words mean something else in some music: ice is a jewel in rap and frozen water everywhere else
var nameMood = (g, y) => {
  let d = ((Genres[g] || {}).say || {})[bareWord(y.s)];
  return d === undefined ? y.kw : d;
};
var autoMove = (E, root, x) => {
  if (
    !x.playing ||
    !E.Q.fx ||
    !Gfx.v.scene ||
    E.storyOn ||
    window.__songOwn ||
    Calm.on ||
    E.prefs.party === 2 ||
    root.classList.contains("taken")
  )
    return;
  let G = Genres[E.gk];
  if (x.big && x.big !== E.bigWas) {
    E.bigWas = x.big;
    let acc = (G ? G.acc : "")
      .split(" ")
      .filter((k) => k && Stage[k.slice(2)] && !(Gfx.v.band && E.prefs.band !== 2 && /drumkit|guitarsolo|banjo|violin/.test(k)));
    if (acc.length && !E.prefs.keywords && x.now > (E.accAt || 0)) {
      E.accAt = x.now + 14e3;
      let k = acc[Math.floor(castHash(E.sKey + x.big) * acc.length)].slice(2);
      E.stage.play(k, innerWidth / 2, innerHeight / 2);
    }
  }
  if (E.prefs.moves === 1 || E.stairs || x.n === E.mvBeat) return;
  E.mvBeat = x.n;
  if (x.n % (x.energy > 0.78 ? 4 : x.energy > 0.5 ? 8 : 16) || x.now < (E.mvAt || 0)) return;
  let w = root.querySelectorAll(
    '.cam .xi .shot:not(.out):not(.flight) .w[data-s="now"], .cam .xi .shot:not(.out):not(.flight) .w[data-s="sung"]',
  );
  if (w.length < 2) return;
  let l = (G ? G.mv : "bounce sway pop rise").split(" ");
  E.extra.move(l[Math.floor(castHash(E.sKey + "mv" + x.n) * l.length)], w[w.length - 1]) && (E.mvAt = x.now + 2400);
};
// the largest letters with which a whole line still fits between the bars
var fitLine = (words, layout, wide) => {
  let H = innerHeight * 0.7,
    W = innerWidth * 0.86;
  if (layout === "stack") return H / words.reduce((s, w) => s + Math.max(0.65, Math.min(1.35, 5 / w.s.length)) * 1.12, 0);
  let chars = words.reduce((s, w) => s + w.s.length + 1.2, 0),
    f = H / 1.14;
  // try fewer, larger rows first
  for (let rows = 1; rows < 9; rows++) {
    let size = Math.min(H / (rows * 1.14), (W * rows * 0.9) / (chars * (0.6 / Math.max(0.72, Math.min(1.2, wide)))));
    f = rows === 1 ? size : Math.max(f, size);
  }
  return f;
};
window.__cr = Object.assign(Options, { ids: StyleIds });
// the chorus: a block of lines that comes back later in the song, even if it is only once
var chorusLines = (T, key, count) => {
  let k = T.map((l) => (l.words.length ? key(l) : "")),
    at = {};
  k.forEach((q, i) => q.length > 5 && (at[q] = at[q] || []).push(i));
  return k.map((q, i) => {
    if ((count[q] || 0) > 2) return !0;
    return (at[q] || []).some((j) => Math.abs(i - j) > 2 && ((k[i + 1] && k[i + 1] === k[j + 1]) || (k[i - 1] && k[i - 1] === k[j - 1])));
  });
};
for (let k in Rides) RideBuddies[k] = buddyOf(Rides[k].art());
RideOrder.push(...Object.keys(Rides));
// sixteen bars for the pictures that show the sound; without live sound they follow the beat
var spec16 = (spec, t, beat, out) => {
  for (let i = 0; i < 16; i++) {
    let v =
      spec && spec.length
        ? spec[Math.floor((i * spec.length) / 16)] || 0
        : (0.3 + 0.75 * Math.abs(Math.sin(i * 0.77 + t * 1.9 + Math.sin(i * 1.7 + t)))) * (0.6 + 0.4 * beat) * (1 - i * 0.025);
    out[i] += (v - out[i]) * 0.35;
  }
  return out;
};
