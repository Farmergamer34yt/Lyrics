// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Songs that fans have written about the games of Five Nights at Freddy's: how the app knows them, and the haunted look they get
// Lyrics has nothing to do with these games or their makers. It only knows the names of the songs. The parlor after closing time is its own
var NightSongs = {
  // who sings: a pattern for the name, and the titles. A title of several words may stand inside of a longer one
  LIST: [
    [
      "living tombstone",
      "five nights at freddy s|it s been so long|die in a fire|i got no time|i can t fix you|this comes from inside|fnaf song",
    ],
    [
      "try ?hard ?ninja",
      "follow me|it s me|the puppet song|circus of the dead|dance to forget|dream your dream|halloween at freddy s|welcome back|turn back|daddy s little monsters|break the cycle|get away|lots of fun|going back|nightmare by design|i m your reflection",
    ],
    [
      "mandopony|andrew stein",
      "survive the night|just gold|the show must go on|noticed|repair|purple|balloons|go back|nothing can hurt me|nothing remains",
    ],
    [
      "da ?games",
      "break my mind|left behind|i m the purple guy|i am the purple guy|it s time to die|not here all night|unfixable|we want out|march onward to your nightmare|moving up in the world",
    ],
    [
      "jt ?music|jt ?machinima|j t machinima|\\btracer\\b",
      "five long nights|five more nights|another five nights|we don t bite|join us for a bite|you belong here|now hiring at freddy s|after hours|the party isn t over|voices in the dark|fnaf mash up",
    ],
    ["ck9c|elizabeth ann", "you can t hide|funtime dance floor|trust me|do you even"],
    ["jorge aguilar", "trust me|do you even|run run"],
    [
      "griffinilla|fandroid",
      "stay calm|below the surface|they ll find you|bonnie s mixtape|creepin towards the door|the fire|built in the 80s",
    ],
    [
      "nate ?wants ?to ?battle",
      "mangled|salvaged|nightmare|always come back|the finale|enjoy the show|home|madness|this is the end|to my grave|time to move on",
    ],
    [
      "\\bcg5\\b|chi ?chi|dolvondo|dawko",
      "crawling|labyrinth|let me through|like it or not|no more cake|projections|wonderland|superstar|ruined lullaby|imitation|five nights only|i got no time|at sister location|we are aware",
    ],
    [
      "rockit (gaming|music)",
      "five nights inside|it doesn t matter|freddy says|total insecurity|when the curtain falls|terrorize the night|every body|lullaby dies|memory|glitchtrap|lolbit|one bite|drop|burn|mimic|misfit|spend the night|l o l",
    ],
    ["groundbreaking", "the bonnie song|the mangle|springtrap finale|the foxy song|the chica song"],
    ["say ?maxwell|sayonara maxwell", "fnaf2|fnaf 2|five nights at freddy s 2|you ll fall asleep"],
    ["adam hoek", "make this puppet proud|the final chapter"],
    [
      "kryfuze|apangrypiggy|ashes of remnant",
      "afton family|afton s revenge|let it burn out|dancing down below|i got no body|i can t fix you",
    ],
    ["shadrow", "never be alone"],
    ["aviators", "mechanical instinct|alive|jaws|our little horror story"],
    ["madame macabre", "welcome to freddy s|i m sorry|showtime|springtrap"],
    ["dheusta", "drawn to the bitter|turmoil|shadow bonnie s music box|shadow bonnies music box"],
    ["kyle allen", "going back|fetch|into the pit|a child like you|back together"],
    ["nightcove", "follow you|in your eyes now|ruin|it s a secret|security breach"],
    ["scraton", "astray|agony|take off the mask"],
    ["miatriss", "lament|tell me father"],
    ["muse of discord", "foxy s tale|open up|synthetic agony"],
    ["defmatch", "87 bites|count to 6|everybody s paranoid"],
    ["fabvl", "hello friend|whispers in the dark|five nights|voices in the dark"],
    ["\\bdivide\\b", "alone"],
    ["siege rising", "one last night"],
    ["not a robot", "never coming home"],
    ["video ?game ?rap ?battles", "sprung the spring trap"],
    ["random heroes", "blood and tears"],
    ["merrilee", "fatal ballet"],
    ["astildi", "in control|all alone"],
    ["gatopaint", "inside us"],
    ["cam steady", "never just one"],
    ["or3o", "the end"],
    ["roomie", "only five nights"],
    ["kassa jae", "my superstar"],
    ["longestsoloever", "you created a liar|jackie s box"],
    ["natzaro", "jackie s box"],
    ["logan pettipas", "artificial mind"],
    ["black ?gryph0n", "stuck inside"],
    ["akamodo|ctunes", "too much fun|bury me in metal"],
  ],
  // names that belong to nothing else: they are enough, whoever sings
  NAME: /\bf\s?n\s?a\s?f\b|\bfnaf\w*|five nights? (at|with) freddy|freddy fazbear|fazbear|sister location|fredbear/,
  plain: (s) =>
    String(s || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, " ")
      .trim(),
  // a video says it in its title, and the tidy title does not say it any more
  said: new Set(),
  hear(raw, out) {
    let id = out[1] + "\n" + out[0];
    NightSongs.NAME.test(NightSongs.plain(raw)) && !NightSongs.said.has(id) && (NightSongs.said.add(id), NightSongs.memo.clear());
    return out;
  },
  made: null,
  memo: new Map(),
  // is it one of them? Says the title that it was known by, or ""
  find(artist, track) {
    let N = NightSongs,
      id = artist + "\n" + track;
    if (!track) return "";
    if (N.memo.has(id)) return N.memo.get(id);
    N.made = N.made || N.LIST.map(([who, l]) => [new RegExp(who), l.split("|")]);
    let t = N.plain(track),
      who = N.plain(artist) + " " + t,
      // "Singer - Title (Something)" has the title as one of its parts
      parts = String(track)
        .split(/\s[-\u2013\u2014|]\s|[()[\]"\u201c\u201d]/)
        .map(N.plain)
        .concat(t),
      hit = N.said.has(id) ? track : (N.NAME.exec(t) || [""])[0];
    for (let [re, l] of hit ? [] : N.made)
      if (re.test(who) && (hit = l.find((x) => parts.includes(x) || (x.split(" ").length > 2 && (" " + t + " ").includes(" " + x + " ")))))
        break;
    N.memo.size > 200 && N.memo.clear();
    N.memo.set(id, hit || "");
    return hit || "";
  },
};
Genres.haunt = {
  n: "After closing",
  re: "^horrorcore$|dark cabaret",
  mood: { dark: 1, storm: 0.8, fierce: 0.7, rage: 0.4, midnight: 0.5 },
  inks: [
    ["#ff3f5e", "#8d93a6", "#fff1cf"],
    ["#ffb13d", "#b32834", "#e8e2d2"],
    ["#d9304f", "#2f7f83", "#ffe9c4"],
  ],
  ride: "coaster train witch",
  acc: "s_ghosts4 s_ravens s_lantern s_storm s_glitchbox s_candles",
  mv: "shiver flicker glitch sway",
  say: {
    night: "s_streetlamp",
    nights: "s_streetlamp",
    dark: "s_lantern",
    ghost: "s_ghosts4",
    ghosts: "s_ghosts4",
    haunted: "s_ghosts4",
    fire: "s_flames4",
    burn: "s_flames4",
    light: "s_candles",
    lights: "s_candles",
    show: "s_curtain",
    stage: "s_curtain",
    storm: "s_storm",
  },
};
GenreList.push("haunt");
GenreRe.push(["haunt", new RegExp(Genres.haunt.re, "i")]);
GenreOrder.unshift("haunt");
// lettering and moves that suit it, too
for (let [table, l] of [
  [LookTag, "neon retro ink blackletter terminal broken western"],
  [EnterTag, "flicker glitch typer blur drop"],
  [LeaveTag, "dust shrink melt sink"],
  [MotionTag, "shiver sway jitter"],
])
  for (let k of l.split(" ")) table[k] && table[k].g && (table[k].g += " haunt");
// the dark pictures suit it best, the sunny ones stay away
for (let k in Styles) {
  let q = Styles[k];
  if (/eerie|halloween/.test(q.m || "")) q.g = (q.g || "") + " haunt";
  else if (/sweet|summer|serene/.test(q.m || "")) q.no = (q.no || "") + " haunt";
}
