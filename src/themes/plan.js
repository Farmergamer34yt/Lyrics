// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Which theme fits which song and which line
// ---------- which theme fits where ----------
// g genres, m moods, e how much energy, no = never there, say = words that call it
var WayTag = {
  phone: {
    g: "pop rnb kpop hiphop indie latin lofi",
    m: "romantic heartbreak sweet lonely nostalgic party moody",
    e: [0, 0.9],
    no: "classic metal gospel folk",
    w: 0.75,
    say: "text texts texting texted call calls calling called phone message messages dm ring ringing voicemail \uc804\ud654 \ubb38\uc790",
  },
  code: {
    g: "edm bass synth lofi hiphop metal rock",
    m: "cosmic midnight dark hyper moody lonely melancholy",
    e: [0.1, 1],
    no: "country folk classic gospel jazz reggae soul",
    w: 0.9,
    say: "code codes computer hack hacker system program robot robots online error algorithm",
  },
  letter: {
    g: "folk classic indie country gospel jazz soul pop rnb",
    m: "romantic nostalgic lonely melancholy heartbreak sweet rainy serene",
    e: [0, 0.6],
    no: "edm bass metal punk",
    w: 0.5,
    say: "letter letters wrote write writing dear sincerely envelope ink pen \ud3b8\uc9c0",
  },
  news: {
    g: "hiphop rock punk pop kpop metal edm bass",
    m: "fierce flex hyper dark storm anthem party moody",
    e: [0.25, 1],
    no: "classic lofi folk",
    w: 0.9,
    say: "news breaking headline headlines tv television famous rumors rumor gossip \ub274\uc2a4",
  },
  rpg: {
    g: "synth edm kpop pop metal",
    m: "cosmic nostalgic retro euphoric fierce",
    e: [0.2, 0.9],
    no: "country folk classic gospel jazz rnb soul",
    w: 0.2,
    say: "quest hero heroes sword dragon king queen boss battle fight warrior magic princess",
  },
  cinema: {
    m: "midnight moody romantic lonely nostalgic storm heartbreak",
    e: [0, 0.75],
    w: 0.35,
    say: "movie movies film films scene hollywood cinema screen actor director \uc601\ud654",
  },
  board: {
    g: "indie pop rock punk folk",
    m: "nostalgic dark moody sweet eerie",
    e: [0.1, 0.8],
    no: "classic",
    w: 0.15,
    say: "memory secret secrets clue mystery note notes list plan puzzle",
  },
  stream: {
    g: "kpop pop hiphop edm",
    m: "party hyper sweet flex",
    e: [0.35, 1],
    no: "classic folk country gospel jazz metal",
    w: 0.25,
    say: "live stream streaming viral famous chat fans",
  },
  typer: {
    g: "folk jazz indie lofi soul country",
    m: "lonely nostalgic melancholy rainy moody lofi",
    e: [0, 0.55],
    no: "edm bass metal kpop",
    say: "story stories page pages chapter typewriter author poem poems",
  },
  flap: {
    g: "indie pop edm synth rock kpop",
    m: "midnight nostalgic uplifting lonely chill",
    e: [0.1, 0.85],
    no: "classic gospel",
    say: "fly flight flights plane airport train station leave leaving gate travel home miles away",
  },
  paper: {
    g: "hiphop rock jazz soul punk country",
    m: "flex anthem fierce groove storm",
    e: [0.3, 1],
    no: "lofi kids",
    say: "paper papers headline extra newspaper",
  },
  comic: {
    g: "pop punk rock kpop hiphop kids",
    m: "party hyper euphoric fierce anthem",
    e: [0.45, 1],
    no: "classic jazz gospel lofi",
    say: "superman hero heroes boom pow bang villain cape",
  },
  neon: {
    g: "synth rnb soul edm kpop jazz",
    m: "midnight sensual retro groove party",
    e: [0.2, 0.95],
    no: "classic gospel folk kids",
    say: "neon lights light bar club motel vegas downtown sign signs",
  },
  karaoke: {
    g: "kpop pop soul latin",
    m: "party euphoric sweet nostalgic groove anthem",
    e: [0.3, 1],
    no: "classic metal gospel",
    say: "sing singing song songs karaoke mic microphone melody \ub178\ub798",
  },
  credits: {
    g: "classic rock indie gospel rnb",
    m: "anthem ethereal serene heartbreak melancholy uplifting",
    e: [0, 0.7],
    no: "bass kids",
    say: "end ending goodbye thanks credits finale",
  },
  album: {
    g: "country folk indie pop kpop",
    m: "nostalgic romantic sweet summer uplifting",
    e: [0.05, 0.7],
    no: "bass metal",
    say: "picture pictures photo photos photograph remember memories \uc0ac\uc9c4",
  },
  camcorder: {
    g: "indie punk lofi pop hiphop rock",
    m: "nostalgic summer retro party chill",
    e: [0.1, 0.9],
    no: "classic gospel",
    say: "video videos camera tape tapes rewind record recording replay",
  },
  feed: {
    g: "pop hiphop kpop rnb",
    m: "flex party hyper moody sweet",
    e: [0.2, 0.95],
    no: "classic folk gospel jazz country",
    say: "post posts posted follow followers like likes share internet online",
  },
  search: {
    g: "pop indie lofi edm",
    m: "lonely moody chill dreamy heartbreak",
    e: [0, 0.7],
    no: "classic gospel metal country",
    say: "search searching looking find finding lost question questions answer answers",
  },
  receipt: {
    g: "hiphop pop latin rnb",
    m: "flex party fierce groove",
    e: [0.3, 1],
    no: "classic gospel folk",
    say: "money cash pay paid price buy bought dollar dollars bill bills rich cost bank check checks",
  },
  chalk: {
    g: "kids kpop folk pop indie",
    m: "sweet uplifting nostalgic chill",
    e: [0.1, 0.8],
    no: "metal bass",
    say: "school class teacher teach learn lesson math book books homework \ud559\uad50",
  },
  graffiti: {
    g: "hiphop punk latin reggae bass",
    m: "fierce flex party rage groove",
    e: [0.4, 1],
    no: "classic gospel country folk jazz",
    say: "street streets wall walls city block hood spray paint",
  },
  posters: {
    g: "rock punk indie metal hiphop",
    m: "anthem rage fierce party hyper",
    e: [0.45, 1],
    no: "classic gospel lofi",
    say: "show shows tour stage band crowd tickets poster posters",
  },
  desktop: {
    g: "edm bass synth lofi kpop",
    m: "retro hyper nostalgic eerie",
    e: [0.15, 0.95],
    no: "classic gospel folk country jazz",
    say: "window windows computer click delete save download mail email",
  },
  platform: {
    g: "synth edm kids pop kpop",
    m: "euphoric hyper sweet party retro",
    e: [0.4, 1],
    no: "classic gospel jazz rnb folk country",
    say: "jump jumping run running game games play level coin coins win winning",
  },
  metro: {
    g: "kpop hiphop indie edm pop lofi",
    m: "midnight chill moody uplifting groove",
    e: [0.15, 0.85],
    no: "classic gospel country",
    say: "train trains subway station line city stop next downtown underground \uc9c0\ud558\ucca0",
  },
  fog: {
    g: "lofi rnb indie classic pop kpop",
    m: "rainy lonely melancholy heartbreak moody dreamy romantic",
    e: [0, 0.5],
    no: "metal punk",
    say: "rain raining rainy window glass cold winter fog tears cry crying \ube44",
  },
  cards: {
    g: "kpop rock edm hiphop latin",
    m: "anthem euphoric party hyper",
    e: [0.55, 1],
    no: "classic lofi folk jazz",
    say: "crowd stadium fans everybody together champion champions",
  },
};
// (the newer themes say it themselves)
for (let k in Ways.list) Ways.list[k].tag && (WayTag[k] = Ways.list[k].tag);
// which theme a word asks for
var WaySay = {};
Ways.plan = (T, he, x) => {
  let C = new Array(T.length).fill(null),
    S = he.sections || [];
  if (!T.length || !S.length || (x.how === 4 && !x.fix)) return C;
  let ids = Object.keys(WayTag).filter((k) => Ways.list[k] && (x.wide || Ways.list[k].tall)),
    fix = x.fix ? Ways.ids[x.fix - 1] : "",
    // a song about those nights begins in the pizza parlor, and stays among what suits it
    nights = x.g === "haunt" && !fix && !x.how && !x.chaos,
    first = (q, a) => T[q].words.length > 0 && (q === a || !T[q - 1].words.length || T[q].ln !== T[q - 1].ln),
    // stretches of four to ten whole lines: a verse, a chorus, half of a long rap
    R = [];
  if (!WaySay.phone)
    for (let k in WayTag) (WayTag[k].say || "").split(" ").forEach((w) => w && (WaySay[w] = WaySay[w] ? WaySay[w] + " " + k : k));
  S.forEach((s, i) => {
    let a = s.start,
      b = s.end,
      n = 0;
    if (s.gap) return;
    while (a <= b && !T[a].words.length) a++;
    while (b >= a && !T[b].words.length) b--;
    for (let q = a; q <= b; q++) first(q, a) && n++;
    if (!n) return;
    let p = R[R.length - 1],
      // a long pause without words ends a stretch
      rest = (q) => {
        let e = q - 1;
        while (e >= 0 && !T[e].words.length) e--;
        return e >= 0 && T[q].t - longPause(T[e]) > 7;
      };
    if (p && p.i === i - 1 && !rest(a) && p.chorus === !!s.chorus && p.s.chapter === s.chapter && p.n + n <= 9)
      return ((p.to = b), (p.n += n), (p.i = i));
    let per = Math.ceil(n / Math.ceil(n / 10)),
      c = 0,
      f = a;
    for (let q = a; q <= b; q++)
      if (first(q, a)) {
        c && (c === per || rest(q)) && (R.push({ from: f, to: q - 1, n: c, i, s, chorus: !!s.chorus }), (f = q), (c = 0));
        c++;
      }
    R.push({ from: f, to: b, n: c, i, s, chorus: !!s.chorus });
  });
  nights && (ids = ids.filter((k) => hasKey(WayTag[k].g || "", "haunt")));
  let used = [],
    since = 9,
    put = (r, k) => {
      let { from, to } = r;
      // a theme never comes or goes in the middle of a line
      while (T[to + 1] && T[to + 1].words.length && T[to + 1].ln === T[to].ln) to++;
      while (T[from - 1] && T[from - 1].words.length && T[from - 1].ln === T[from].ln) from--;
      let w = { k, from, to };
      for (let q = from; q <= to; q++) C[q] = w;
      used.push(k);
      since = 0;
    },
    at = (r) => ({ key: x.key, g: x.g, m: r.s.mood, b: moodFamily(r.s.mood), e: castE(he, r.s) }),
    // the better a theme fits, the more often it comes, but it is not always the same one
    pick = (r, c, salt) => {
      if (nights && !WayTag.parlor.off && !used.slice(-2).includes("parlor") && !(x.not || []).includes("parlor")) return "parlor";
      let skip = used.slice(-Math.min(12, ids.length - 3)),
        all = ids
          .filter((k) => !WayTag[k].off && !skip.includes(k))
          .map((k) => [k, fits(WayTag[k], c)])
          .filter((q) => q[1] > -2),
        sum = 0;
      // "other themes for this song" means other ones
      let fresh = all.filter((q) => !(x.not || []).includes(q[0]));
      fresh.length > 2 && (all = fresh);
      all.forEach((q) => (sum += q[1] = Math.exp(1.05 * q[1])));
      let d = castHash(x.key + "|way|" + salt) * sum;
      for (let q of all) if ((d -= q[1]) <= 0) return q[0];
      return all.length ? all[0][0] : "";
    };
  // the demo songs show some of the best on purpose
  if (x.demo && !fix && !x.how) {
    // (some need a wide window)
    R.forEach(
      (r, j) => x.demo[j] && put(r, x.wide || Ways.list[x.demo[j]].tall ? x.demo[j] : ["feed", "album", "posters", "receipt"][j % 4]),
    );
    return C;
  }
  R.forEach((r, j) => {
    let c = at(r),
      dice = castHash(x.key + "|way?|" + j),
      asks = [];
    since++;
    if (r.n < 2 && !fix && x.how !== 2) return;
    let opens = nights && !used.length && !WayTag.parlor.off && !(x.not || []).includes("parlor");
    // the words in it may ask for one
    if (x.how !== 2 && !opens)
      for (let l = r.from; l <= r.to; l++)
        for (let w of T[l].words)
          for (let k of (WaySay[bareWord(w.s)] || "").split(" "))
            k &&
              ids.includes(k) &&
              !WayTag[k].off &&
              !used.includes(k) &&
              !asks.includes(k) &&
              !(x.not || []).includes(k) &&
              fits(WayTag[k], c) > (x.how === 3 ? -6 : -0.2) &&
              asks.push(k);
    let ask =
        asks.length && (x.how === 3 || castHash(x.key + "|ask|" + j) < 0.6)
          ? asks[Math.floor(castHash(x.key + "|which|" + j) * asks.length)]
          : "",
      want =
        fix || x.how === 2 || x.chaos
          ? 1
          : x.how === 3
            ? 0
            : x.how === 1
              ? (r.chorus ? 0.05 : 0.24) + (since - 2) * 0.08
              : (r.chorus ? 0.22 : 0.62) + (since - 2) * 0.3;
    // after a theme the show goes on without one for a while
    if (since < 2 && !fix && x.how !== 2 && !x.chaos) want = ask && x.how !== 1 ? 0.3 : 0;
    else if (ask) want = Math.max(want, x.how === 1 ? 0.5 : 0.85);
    // (those five are why somebody plays such a song, so they come more often)
    nights && since > 1 && (want = Math.max(want, 0.9));
    if (dice >= want && !opens) return;
    // the second verse may go on in the theme of the first one
    let again = !x.chaos && !r.chorus && used.length === 1 && since > 1 && castHash(x.key + "|again") < 0.22 ? used[0] : "",
      k = fix || ask || again || pick(r, c, j);
    k && put(r, k);
  });
  // every song gets at least one
  if (!used.length && x.how < 2 && R.length) {
    let r = R.slice().sort((a, b) => (a.chorus ? 20 : 0) - (b.chorus ? 20 : 0) + b.n - a.n)[0],
      k = pick(r, at(r), "one");
    k && put(r, k);
  }
  return C;
};
