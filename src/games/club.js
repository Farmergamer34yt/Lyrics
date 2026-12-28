// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// What all games have in common over the days: points that add up to a level, goals for every song, and the challenge of the day
var Club = {
  NAMES: [
    "Listener",
    "Hummer",
    "Shower singer",
    "Regular",
    "Backing singer",
    "Opening act",
    "Local hero",
    "Headliner",
    "Tour leader",
    "Star",
    "Superstar",
    "Legend",
  ],
  v: null,
  get() {
    return (Club.v = Club.v || Object.assign({ xp: 0, goals: {}, days: {}, row: 0 }, Store("lyr_club")));
  },
  save: () => Store("lyr_club", Club.v),
  // every level takes a little longer than the one before
  need: (l) => 150 * (l - 1) * l,
  level() {
    let xp = Club.get().xp,
      l = 1;
    while (xp >= Club.need(l + 1)) l++;
    let a = Club.need(l),
      b = Club.need(l + 1);
    return { l, name: Club.NAMES[Math.min(Club.NAMES.length - 1, Math.floor((l - 1) / 2))], part: (xp - a) / (b - a), left: b - xp };
  },
  add(n) {
    n = Math.max(0, Math.round(n));
    let was = Club.level().l;
    Club.get().xp += n;
    Club.save();
    let now = Club.level();
    now.l > was && setTimeout(() => toast(`Level ${now.l}: ${now.name}`), 1500);
    return n;
  },
  day: () => {
    let d = new Date();
    return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
  },

  // ----- goals: three for every song in every game, always the same ones for the same song
  ALL: [
    ["A combo of 25", (G) => G.best >= 25],
    ["A combo of 50", (G) => G.best >= 50],
    ["Collect 2 extras", (G) => G.gifts >= 2],
    ["Reach a fever", (G) => G.fevers >= 1],
    ["Two fevers in one song", (G) => G.fevers >= 2],
    ["Catch 85%", (G) => G.final && G.whole && G.hit / Math.max(1, G.seen) >= 0.85],
    ["Catch 95%", (G) => G.final && G.whole && G.hit / Math.max(1, G.seen) >= 0.95],
    ["Finish with full energy", (G) => G.final && G.whole && G.energy > 0.97],
    ["Beat your best", (G) => G.whole && G.record > 0 && G.score > G.record],
    ["Play a whole song on Hard", (G) => G.final && G.whole && G.level > 1],
  ],
  goals(d, key) {
    let all = Club.ALL.concat(d.goals || []),
      r = seeded(Math.floor(castHash(d.id + "|" + key) * 1e6)),
      out = [];
    // (one that belongs to this game comes first)
    if (d.goals && d.goals.length) out.push(d.goals[Math.floor(r() * d.goals.length)]);
    for (let n = 0; out.length < 3 && n < 60; n++) {
      let g = all[Math.floor(r() * all.length)];
      out.some((x) => x === g || x[0].replace(/\d+/g, "").slice(0, 9) === g[0].replace(/\d+/g, "").slice(0, 9)) || out.push(g);
    }
    return out;
  },
  done: (id, key) => (Club.get().goals[id] || {})[key] || 0,
  tick(id, key, i) {
    let v = Club.get(),
      m = (v.goals[id] = v.goals[id] || {}),
      was = m[key] || 0;
    if (was & (1 << i)) return !1;
    delete m[key];
    m[key] = was | (1 << i);
    let l = Object.keys(m);
    l.length > 500 && delete m[l[0]];
    Club.save();
    return !0;
  },
  stars: () =>
    Object.values(Club.get().goals)
      .flatMap((m) => Object.values(m))
      .reduce((n, x) => n + (x & 1) + ((x >> 1) & 1) + ((x >> 2) & 1), 0),

  // ----- one challenge for everybody, a new one every day, with any song
  TODAY: [
    ["cut", "a combo of 40", (G) => G.best >= 40],
    ["ride", "20 barriers in one song", (G) => G.dares >= 20],
    ["tower", "a tower of 40 floors", (G) => G.floors >= 40],
    ["orbit", "a combo of 40", (G) => G.best >= 40],
    ["cut", "30 cuts right on time", (G) => G.sharp >= 30],
    ["ride", "a combo of 50", (G) => G.best >= 50],
    ["tower", "8 perfect floors in a row", (G) => G.neatest >= 8],
    ["orbit", "15 words right on the beat", (G) => G.onbeat >= 15],
    ["cut", "two fevers in one song", (G) => G.fevers >= 2],
    ["ride", "4 extras in one song", (G) => G.gifts >= 4],
    ["tower", "30,000 points", (G) => G.score >= 3e4],
    ["orbit", "30,000 points", (G) => G.score >= 3e4],
  ],
  today() {
    let day = Club.day(),
      x = Club.TODAY[Math.floor(castHash("day " + day) * Club.TODAY.length)];
    return { day, id: x[0], text: x[1], f: x[2], done: Club.get().last === day };
  },
  finishDay() {
    let v = Club.get(),
      d = new Date();
    d.setDate(d.getDate() - 1);
    let before = `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
    v.row = v.last === before ? (v.row || 0) + 1 : 1;
    v.last = Club.day();
    Club.save();
    return Club.add(200 + 20 * Math.min(10, v.row));
  },
  bar() {
    let L = Club.level();
    return H(
      "div.club77",
      {},
      H("b", {}, "Level " + L.l),
      H("span", {}, L.name),
      H(
        "i",
        { title: `${L.left.toLocaleString("en-US")} points to the next level` },
        H("u", { style: { width: Math.round(L.part * 100) + "%" } }),
      ),
    );
  },
};
