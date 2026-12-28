// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Word moves, second set
// ---------- more moves. big: !1 means only the words move, so it may happen next to a camera move ----------
var WM = (n, w, cd, fn, ms, ease) => ({ n, w, cd, big: !1, run: (x) => x.words((el, i, k) => fn(i, k, el), ms, ease) });
var CM = (n, w, cd, kf, ms, ease = "cubic-bezier(.45,0,.25,1)") => ({
  n,
  w,
  cd,
  run: (x) => x.root.animate(kf, { duration: ms, easing: ease }),
});
var OM = (n, w, cd, kf, ms) => ({ n, w, cd, big: !1, run: (x) => x.pop(x.el, kf, ms) });
var offCanvas = (x) => ({ transform: x });
// a line drawn by hand on top of a word
var drawOn = (x, d, ms, o = {}) => {
  if (!x.el) return;
  let b = x.el.getBoundingClientRect(),
    l = x.X.layer(
      "ink4",
      ms,
      `<svg viewBox="0 0 100 100" preserveAspectRatio="none"><path pathLength="1" d="${d}" style="stroke-width:${o.w || 5}px"/></svg>`,
    );
  Object.assign(l.style, {
    left: b.left - b.width * (o.p || 0.06) + "px",
    top: b.top - b.height * (o.q || 0) + "px",
    width: b.width * (1 + 2 * (o.p || 0.06)) + "px",
    height: b.height * (1 + 2 * (o.q || 0)) + "px",
  });
  l.style.setProperty("--ms", ms + "ms");
};
var placeAt = (i, k) => (k > 1 ? i / (k - 1) : 0.5);
Object.assign(Moves, {
  hit: WM(
    "Hit",
    "punch punched punches slam slammed slamming hits",
    5,
    (i) => [
      offCanvas("none"),
      Object.assign(offCanvas("scale(1.16) translateY(.05em)"), { offset: 0.1 }),
      Object.assign(offCanvas("scale(.96)"), { offset: 0.3 }),
      Object.assign(offCanvas("scale(1.09)"), { offset: 0.52 }),
      offCanvas("none"),
    ],
    620,
  ),
  stomp: WM(
    "Stomp",
    "stomp stomping march marching soldier soldiers army",
    6,
    () => [
      offCanvas("none"),
      Object.assign(offCanvas("translateY(-.42em) scale(1.05)"), { offset: 0.3 }),
      Object.assign(offCanvas("translateY(.09em) scale(1.12,.78)"), { offset: 0.48 }),
      Object.assign(offCanvas("translateY(-.05em) scale(.97,1.06)"), { offset: 0.66 }),
      offCanvas("none"),
    ],
    760,
  ),
  headnod: WM(
    "Head nod",
    "nod nodding yes yep yessir agree agreed",
    5,
    () => [
      offCanvas("none"),
      Object.assign(offCanvas("perspective(5em) rotateX(32deg) translateY(.08em)"), { offset: 0.25 }),
      Object.assign(offCanvas("none"), { offset: 0.5 }),
      Object.assign(offCanvas("perspective(5em) rotateX(32deg) translateY(.08em)"), { offset: 0.75 }),
      offCanvas("none"),
    ],
    1100,
  ),
  sway: WM(
    "Sway",
    "sway swaying swayed lullaby cradle hammock",
    6,
    (i) => [
      offCanvas("none"),
      Object.assign(offCanvas(`rotate(${i % 2 ? 4 : -4}deg) translateX(.09em)`), { offset: 0.25 }),
      Object.assign(offCanvas(`rotate(${i % 2 ? -4 : 4}deg) translateX(-.09em)`), { offset: 0.75 }),
      offCanvas("none"),
    ],
    2100,
    "ease-in-out",
  ),
  slide: WM(
    "Slide",
    "slid slides glide gliding glides smoothly effortless",
    6,
    (i) => [
      offCanvas("none"),
      Object.assign(offCanvas(`translateX(${i % 2 ? 0.75 : -0.75}em) skewX(${i % 2 ? -12 : 12}deg)`), { offset: 0.35 }),
      offCanvas("none"),
    ],
    1000,
  ),
  silk: WM(
    "Flow",
    "flowing flows fluid graceful elegant elegance",
    6,
    (i) => [
      offCanvas("none"),
      Object.assign(offCanvas("translateY(-.16em)"), { offset: 0.2 + (i % 5) * 0.07 }),
      Object.assign(offCanvas("translateY(.12em)"), { offset: 0.55 + (i % 5) * 0.06 }),
      offCanvas("none"),
    ],
    2200,
    "ease-in-out",
  ),
  pump: {
    n: "Pump",
    w: "pump pumping pumped pumpin",
    cd: 6,
    big: !1,
    run: (x) =>
      x.words(
        () =>
          [0, 1, 2, 3]
            .flatMap((q) => [
              { transform: "scale(1.13)", offset: q / 4 },
              { transform: "scale(1)", offset: q / 4 + 0.17 },
            ])
            .concat({ transform: "none" }),
        x.beat * 4e3,
      ),
  },
  strobe: WM(
    "Strobe",
    "strobe strobes strobelight blinking blinks",
    7,
    (i) => [0, 1, 0.12, 1, 0.12, 1, 0.12, 1].map((o) => ({ opacity: o || 1 })),
    640,
    "steps(8)",
  ),
  warpjump: WM(
    "Warp jump",
    "",
    8,
    (i, k) => [
      { transform: "none", filter: "none" },
      { transform: `translateX(${(placeAt(i, k) - 0.5) * 9}em) scale(2.1)`, filter: "blur(.12em)", opacity: 0, offset: 0.4 },
      { transform: "scale(.4)", filter: "blur(.1em)", opacity: 0, offset: 0.42 },
      { transform: "none", filter: "none", opacity: 1 },
    ],
    820,
  ),
  wobble: WM(
    "Wobble",
    "wobbly jelly jello wiggle wiggles wiggling wiggly jiggle bouncy",
    5,
    () => [
      offCanvas("none"),
      Object.assign(offCanvas("scale(1.18,.84)"), { offset: 0.18 }),
      Object.assign(offCanvas("scale(.87,1.15)"), { offset: 0.38 }),
      Object.assign(offCanvas("scale(1.09,.93)"), { offset: 0.58 }),
      Object.assign(offCanvas("scale(.96,1.05)"), { offset: 0.78 }),
      offCanvas("none"),
    ],
    1200,
  ),
  neonflick: WM(
    "Neon flicker",
    "",
    7,
    (i) =>
      [1, 0.25, 1, 1, 0.4, 1, 0.7, 1]
        .map((o, q) => ({ opacity: (q + i) % 3 ? o : 1, filter: o < 0.5 ? "brightness(.7)" : "brightness(1.35)" }))
        .concat({ opacity: 1, filter: "none" }),
    900,
    "linear",
  ),
  shake: WM(
    "Shiver",
    "nervous shiver shivers shivering shaken anxious anxiety panic paranoid",
    6,
    (i) =>
      Array.from({ length: 13 }, (_, q) =>
        offCanvas(
          q === 12
            ? "none"
            : `translate(${(((q * 7 + i) % 5) - 2) * 0.022}em,${(((q * 5 + i) % 5) - 2) * 0.02}em) rotate(${(((q + i) % 3) - 1) * 1.1}deg)`,
        ),
      ),
    850,
    "linear",
  ),
  jumpup: WM(
    "Hop",
    "hop hops hopping skip skipping leap leaps leaping jumpin",
    5,
    (i) => {
      let d = Math.min(0.4, i * 0.07);
      return [
        offCanvas("none"),
        Object.assign(offCanvas("scale(1.1,.84)"), { offset: 0.08 + d }),
        Object.assign(offCanvas("translateY(-.78em) scale(.96,1.09)"), { offset: 0.24 + d }),
        Object.assign(offCanvas("scale(1.1,.86)"), { offset: 0.42 + d }),
        offCanvas("none"),
      ];
    },
    1200,
  ),
  headbang: {
    n: "Headbang",
    w: "headbanging thrash thrashing moshing",
    cd: 6,
    big: !1,
    run: (x) =>
      x.words(
        () =>
          [0, 1, 2, 3]
            .flatMap((q) => [
              { transform: "perspective(4em) rotateX(0deg)", offset: q / 4 },
              { transform: "perspective(4em) rotateX(48deg) translateY(.14em) scale(1.05)", offset: q / 4 + 0.12 },
            ])
            .concat({ transform: "none" }),
        x.beat * 4e3,
      ),
  },
  crush: WM(
    "Crush",
    "crush crushed crushing squeeze squeezed squeezing pressure pressing pressed compress",
    7,
    (i, k) => [
      offCanvas("none"),
      Object.assign(offCanvas(`translateX(${(0.5 - placeAt(i, k)) * 3.4}em) scaleX(.46)`), { offset: 0.35 }),
      Object.assign(offCanvas(`translateX(${(0.5 - placeAt(i, k)) * 3.4}em) scaleX(.46)`), { offset: 0.55 }),
      Object.assign(offCanvas("scaleX(1.12)"), { offset: 0.8 }),
      offCanvas("none"),
    ],
    1200,
  ),
  scribble: WM(
    "Scribble",
    "scribble scribbled messy mess chaos chaotic disorder",
    6,
    (i) =>
      Array.from({ length: 9 }, (_, q) =>
        offCanvas(
          q === 8
            ? "none"
            : `rotate(${((q * 37 + i * 19) % 13) - 6}deg) translate(${(((q * 11 + i * 7) % 7) - 3) * 0.03}em,${(((q * 13 + i * 5) % 7) - 3) * 0.03}em)`,
        ),
      ),
    1100,
    "steps(8)",
  ),
  float: WM(
    "Float",
    "weightless hover hovering levitate levitating lighter feather feathers",
    6,
    (i) => [
      offCanvas("none"),
      Object.assign(offCanvas(`translateY(${-0.34 - (i % 3) * 0.1}em) rotate(${i % 2 ? 3 : -3}deg)`), { offset: 0.5 }),
      offCanvas("none"),
    ],
    2600,
    "ease-in-out",
  ),
  tiltrow: WM(
    "Tilt row",
    "uneven bumpy offbeat quirky",
    5,
    (i) => [
      offCanvas("none"),
      Object.assign(offCanvas(`rotate(${i % 2 ? 7 : -7}deg) translateY(${i % 2 ? 0.07 : -0.07}em)`), { offset: 0.3 }),
      Object.assign(offCanvas(`rotate(${i % 2 ? -5 : 5}deg)`), { offset: 0.66 }),
      offCanvas("none"),
    ],
    1200,
  ),
  drift: WM(
    "Drift apart",
    "drifted adrift distance distant faraway farther further",
    7,
    (i, k) => [
      offCanvas("none"),
      Object.assign(offCanvas(`translateX(${(placeAt(i, k) - 0.5) * 1.8}em)`), { offset: 0.5, opacity: 0.72 }),
      offCanvas("none"),
    ],
    2800,
    "ease-in-out",
  ),
  swinglean: WM(
    "Swing lean",
    "swinging swung jazzy bebop snazzy",
    5,
    (i) => [
      offCanvas("none"),
      Object.assign(offCanvas("skewX(-11deg) translateX(.12em)"), { offset: 0.33 }),
      Object.assign(offCanvas("skewX(7deg) translateX(-.05em)"), { offset: 0.5 }),
      Object.assign(offCanvas("skewX(-11deg) translateX(.12em)"), { offset: 0.83 }),
      offCanvas("none"),
    ],
    1300,
  ),
  tiptoe: WM(
    "Tiptoe",
    "tiptoe tiptoes sneak sneaking sneaky creep creeping creeps",
    7,
    (i, k) => {
      let s = placeAt(i, k) * 0.7;
      return [
        offCanvas("none"),
        Object.assign(offCanvas("none"), { offset: Math.max(0.01, s) }),
        Object.assign(offCanvas("translateY(-.28em) rotate(5deg)"), { offset: s + 0.14 }),
        Object.assign(offCanvas("none"), { offset: s + 0.28 }),
        offCanvas("none"),
      ];
    },
    1700,
  ),
  groove: {
    n: "Groove",
    w: "grooving grooves vibe vibes vibing vibin",
    cd: 6,
    big: !1,
    run: (x) =>
      x.words(
        (w, i) =>
          [0, 1, 2, 3]
            .map((q) => ({ transform: `translateY(${(q + i) % 2 ? 0.11 : -0.11}em) rotate(${(q + i) % 2 ? 3 : -3}deg)`, offset: q / 4 }))
            .concat({ transform: "none" }),
        x.beat * 4e3,
      ),
  },
  hips: {
    n: "Hips",
    w: "hips hip waist cintura cadera caderas perreo booty twerk",
    cd: 6,
    big: !1,
    run: (x) =>
      x.words(
        (w, i) =>
          [0, 1, 2, 3]
            .map((q) => ({ transform: `translateX(${q % 2 ? 0.15 : -0.15}em) skewX(${q % 2 ? 11 : -11}deg)`, offset: q / 4 + 0.06 }))
            .concat({ transform: "none" }),
        x.beat * 4e3,
      ),
  },
  twirl: WM(
    "Twirl",
    "twirl twirling twirls pirouette ballerina swirl swirling swirls whirl girar vuelta vueltas",
    7,
    (i, k) => {
      let s = placeAt(i, k) * 0.4;
      return [
        offCanvas("perspective(6em) rotateY(0deg)"),
        Object.assign(offCanvas("perspective(6em) rotateY(0deg)"), { offset: Math.max(0.01, s) }),
        Object.assign(offCanvas("perspective(6em) rotateY(360deg)"), { offset: s + 0.55 }),
        offCanvas("perspective(6em) rotateY(360deg)"),
      ];
    },
    1500,
  ),
  pop: WM(
    "Pop",
    "popping popped popcorn",
    5,
    (i, k) => {
      let s = placeAt(i, k) * 0.5;
      return [
        offCanvas("none"),
        Object.assign(offCanvas("none"), { offset: Math.max(0.01, s) }),
        Object.assign(offCanvas("scale(.82)"), { offset: s + 0.09 }),
        Object.assign(offCanvas("scale(1.26)"), { offset: s + 0.24 }),
        Object.assign(offCanvas("scale(.97)"), { offset: s + 0.38 }),
        offCanvas("none"),
      ];
    },
    1000,
  ),
  rise: WM(
    "Rise",
    "rise risen rising arise arisen ascending",
    6,
    (i, k) => {
      let s = placeAt(i, k) * 0.35;
      return [
        { transform: "none", filter: "none" },
        { transform: "none", filter: "none", offset: Math.max(0.01, s) },
        { transform: "translateY(-.4em)", filter: "brightness(1.7)", offset: s + 0.3 },
        { transform: "none", filter: "none" },
      ];
    },
    1900,
  ),
  breathe: WM(
    "Breathe",
    "breathe breath breathing breaths inhale exhale oxygen",
    7,
    () => [
      offCanvas("none"),
      Object.assign(offCanvas("scale(1.09)"), { offset: 0.42 }),
      Object.assign(offCanvas("scale(1.09)"), { offset: 0.52 }),
      offCanvas("none"),
    ],
    3000,
    "ease-in-out",
  ),
  swayhands: WM(
    "Hands up",
    "handsup reach reaching reached",
    6,
    (i) => [
      offCanvas("none"),
      Object.assign(offCanvas(`translateY(-.32em) rotate(${i % 2 ? 6 : -6}deg)`), { offset: 0.3 }),
      Object.assign(offCanvas(`translateY(-.32em) rotate(${i % 2 ? -6 : 6}deg)`), { offset: 0.65 }),
      offCanvas("none"),
    ],
    1700,
  ),
  glowup: WM(
    "Light runs through",
    "shiny gleam gleaming polished spotless brilliant",
    6,
    (i, k) => {
      let s = placeAt(i, k) * 0.6;
      return [
        { filter: "none" },
        { filter: "none", offset: Math.max(0.01, s) },
        { filter: "brightness(2.1) drop-shadow(0 0 .22em #fff)", offset: s + 0.16 },
        { filter: "none", offset: s + 0.38 },
        { filter: "none" },
      ];
    },
    1500,
  ),
  jingle: WM(
    "Jingle",
    "jingling ringing rings rang ding dong chime chimes",
    6,
    (i) => [0, 9, -8, 6, -5, 3, -2, 0].map((r) => ({ transform: `rotate(${i % 2 ? r : -r}deg)`, transformOrigin: "50% 0" })),
    1300,
  ),
  domino: WM(
    "Domino",
    "domino dominoes collapse collapsed collapsing topple toppled crumble crumbling crumbled",
    9,
    (i, k) => {
      let s = placeAt(i, k) * 0.32;
      return [
        { transform: "none", transformOrigin: "100% 90%" },
        { transform: "none", transformOrigin: "100% 90%", offset: Math.max(0.01, s) },
        { transform: "rotate(78deg)", transformOrigin: "100% 90%", offset: s + 0.16, easing: "ease-in" },
        { transform: "rotate(74deg)", transformOrigin: "100% 90%", offset: 0.72 },
        { transform: "none", transformOrigin: "100% 90%" },
      ];
    },
    2300,
  ),
  magnet: {
    n: "Magnet",
    w: "magnet magnets magnetic attract attracted attraction pull pulls pulling pulled",
    cd: 8,
    big: !1,
    run: (x) => {
      let c = x.el ? x.el.getBoundingClientRect() : null;
      c &&
        x.words((w) => {
          if (w === x.el) return [{ transform: "none" }, { transform: "scale(1.2)", offset: 0.4 }, { transform: "none" }];
          let b = w.getBoundingClientRect();
          return [
            { transform: "none" },
            {
              transform: `translate(${(c.left + c.width / 2 - b.left - b.width / 2) * 0.62}px,${(c.top - b.top) * 0.62}px) scale(.72)`,
              offset: 0.42,
            },
            { transform: "none" },
          ];
        }, 1400);
    },
  },
  scatter4: WM(
    "Scatter",
    "scatter scattered scattering spread spreading spreads split splits splitting divide divided shattering",
    8,
    (i) => {
      let a = i * 2.4;
      return [
        offCanvas("none"),
        Object.assign(offCanvas(`translate(${Math.cos(a) * 3}em,${Math.sin(a) * 1.5}em) rotate(${Math.cos(a) * 60}deg)`), { offset: 0.38 }),
        offCanvas("none"),
      ];
    },
    1500,
  ),
  pile: WM(
    "Pile up",
    "stack stacked stacking pile piled piles piling heap towering",
    8,
    (i, k) => [
      offCanvas("none"),
      Object.assign(
        offCanvas(`translate(${(0.5 - placeAt(i, k)) * 3.2}em,${(placeAt(i, k) - 0.5) * -1.9}em) rotate(${i % 2 ? 4 : -4}deg)`),
        {
          offset: 0.35,
        },
      ),
      Object.assign(
        offCanvas(`translate(${(0.5 - placeAt(i, k)) * 3.2}em,${(placeAt(i, k) - 0.5) * -1.9}em) rotate(${i % 2 ? 4 : -4}deg)`),
        {
          offset: 0.62,
        },
      ),
      offCanvas("none"),
    ],
    1800,
  ),
  spinword: OM(
    "Spin",
    "spin spinning spins spun turnaround carousel dizzying",
    5,
    [{ transform: "rotate(0)" }, { transform: "rotate(360deg) scale(1.16)", offset: 0.6 }, { transform: "rotate(360deg)" }],
    1100,
  ),
  thump: OM(
    "Thump",
    "throb throbbing thump thumping beating thud",
    5,
    [
      { transform: "none" },
      { transform: "scale(1.3)", offset: 0.12 },
      { transform: "scale(1)", offset: 0.28 },
      { transform: "scale(1.22)", offset: 0.42 },
      { transform: "none" },
    ],
    900,
  ),
  sprint: WM(
    "Sprint",
    "sprint sprinting chase chases chasing chased escape escaped escaping runaway outrun hurry rushing",
    8,
    (i, k) => {
      let s = (1 - placeAt(i, k)) * 0.14;
      return [
        { transform: "none", opacity: 1 },
        { transform: "translateX(-.3em) skewX(9deg)", opacity: 1, offset: 0.1 + s },
        { transform: "translateX(64vw) skewX(-32deg)", opacity: 0, offset: 0.42 + s },
        { transform: "translateX(-64vw) skewX(-32deg)", opacity: 0, offset: 0.43 + s },
        { transform: "none", opacity: 1 },
      ];
    },
    1500,
  ),
  swap: {
    n: "Swap places",
    w: "swap swapped switch switched switches switching change changed changes changing exchange trade traded replace replaced",
    cd: 9,
    big: !1,
    run: (x) => {
      let r = [];
      x.words((w, i, n) => {
        let j = i % 2 ? i - 1 : i + 1,
          o = w.parentElement.querySelectorAll(".w")[j];
        if (!o || j >= n) return [{ transform: "none" }, { transform: "none" }];
        let a = w.getBoundingClientRect(),
          b = o.getBoundingClientRect(),
          dx = b.left + b.width / 2 - a.left - a.width / 2,
          dy = b.top - a.top;
        r.push(1);
        return [
          { transform: "none" },
          { transform: `translate(${dx * 0.5}px,${dy * 0.5 + (i % 2 ? -1 : 1) * a.height * 0.5}px)`, offset: 0.2 },
          { transform: `translate(${dx}px,${dy}px)`, offset: 0.38 },
          { transform: `translate(${dx}px,${dy}px)`, offset: 0.62 },
          { transform: `translate(${dx * 0.5}px,${dy * 0.5 + (i % 2 ? 1 : -1) * a.height * 0.5}px)`, offset: 0.8 },
          { transform: "none" },
        ];
      }, 2100);
    },
  },
  longshadow: {
    n: "Long shadow",
    w: "silhouette silhouettes shade shaded eclipse",
    cd: 7,
    big: !1,
    run: (x) =>
      x.words(
        () => [
          { filter: "drop-shadow(0 0 0 rgba(0,0,0,0))" },
          { filter: "drop-shadow(.24em .3em .03em rgba(0,0,0,.72))", offset: 0.45 },
          { filter: "drop-shadow(0 0 0 rgba(0,0,0,0))" },
        ],
        2200,
      ),
  },
  underline4: {
    n: "Underlined",
    w: "truth promise promised promises swear swore important serious seriously honest honestly verdad promesa",
    cd: 6,
    big: !1,
    run: (x) => drawOn(x, "M3 97C22 92 44 99 62 95C78 92 90 97 97 93", 2300, { q: 0.05 }),
  },
  strike4: {
    n: "Crossed out",
    w: "wrong mistake mistakes cancel canceled cancelled deny denied false delete deleted erase erased",
    cd: 7,
    big: !1,
    run: (x) => drawOn(x, "M1 56C24 48 48 58 70 50C82 46 92 54 99 47", 2200, { w: 7 }),
  },
  circle4: {
    n: "Circled",
    w: "special chosen exactly perfect perfection perfectly unique precious",
    cd: 7,
    big: !1,
    run: (x) => drawOn(x, "M52 4C82 2 99 24 97 50C95 80 74 97 47 96C18 95 2 76 3 50C4 22 24 5 58 6", 2500, { p: 0.12, q: 0.16 }),
  },
  lasso: {
    n: "Lasso",
    w: "lasso rope ropes tie tied ties knot knots bound",
    cd: 8,
    big: !1,
    run: (x) => (
      drawOn(x, "M50 8C88 8 99 34 97 54C94 84 70 94 48 94C20 94 2 78 3 52C4 26 20 8 50 8C40 0 30 -30 24 -90", 2500, {
        p: 0.12,
        q: 0.14,
        w: 6,
      }),
      x.pop(
        x.el,
        [
          { transform: "none" },
          { transform: "translateX(.25em) scale(.93)", offset: 0.5 },
          { transform: "translateX(-.12em)", offset: 0.68 },
          { transform: "none" },
        ],
        1700,
      )
    ),
  },
  retype: {
    n: "Typed again",
    w: "type typing typed text texting message messages rewrite rewritten restart reset",
    cd: 9,
    big: !1,
    run: (x) => {
      let l = x.el && x.el.closest(".shot, .say"),
        a = l ? [...l.querySelectorAll('.w[data-s="now"] .l, .w[data-s="sung"] .l')] : [];
      a.forEach((q, i) =>
        q.animate(
          [{ opacity: 1 }, { opacity: 1, offset: 0.02 }, { opacity: 0, offset: 0.021 }, { opacity: 0, offset: 0.99 }, { opacity: 1 }],
          {
            duration: 260 + i * 34,
            delay: (a.length - i) * 16,
          },
        ),
      );
    },
  },
  elastic: OM(
    "Stretched",
    "stretch stretched stretching elastic longer wider taller extend",
    5,
    [
      { transform: "none" },
      { transform: "scale(1.65,.72)", offset: 0.35 },
      { transform: "scale(.88,1.18)", offset: 0.6 },
      { transform: "scale(1.06,.95)", offset: 0.8 },
      { transform: "none" },
    ],
    1200,
  ),
  freefall: WM(
    "Free fall",
    "freefall plummet plunge plunged dive dives diving parachute",
    9,
    (i, k) => {
      let s = placeAt(i, k) * 0.12;
      return [
        { transform: "none", opacity: 1 },
        { transform: "none", opacity: 1, offset: 0.05 + s },
        { transform: "translateY(70vh) rotate(16deg)", opacity: 0, offset: 0.42 + s, easing: "ease-out" },
        { transform: "translateY(-70vh)", opacity: 0, offset: 0.43 + s },
        { transform: "none", opacity: 1 },
      ];
    },
    1900,
    "ease-in",
  ),
  ring4: WM(
    "Round and round",
    "revolve revolving circles circling cycle cycles",
    9,
    (i, k) => {
      let a = placeAt(i, k) * 6.283;
      return [0, 1, 2, 3, 4].map((q) => ({
        transform: q % 4 ? `translate(${Math.cos(a + q * 1.57) * 2.6}em,${Math.sin(a + q * 1.57) * 1.3}em)` : "none",
        offset: q / 4,
      }));
    },
    2400,
  ),
  peek: WM(
    "Peekaboo",
    "peek peekaboo hide hides hiding hid hidden secret secrets seek",
    8,
    (i, k) => {
      let s = placeAt(i, k) * 0.25;
      return [
        { transform: "none", clipPath: "inset(-30% -30% -30% -30%)" },
        { transform: "translateY(1em)", clipPath: "inset(-30% -30% 100% -30%)", offset: 0.2 },
        { transform: "translateY(1em)", clipPath: "inset(-30% -30% 100% -30%)", offset: 0.4 + s },
        { transform: "translateY(.55em)", clipPath: "inset(-30% -30% 52% -30%)", offset: 0.55 + s },
        { transform: "none", clipPath: "inset(-30% -30% -30% -30%)" },
      ];
    },
    2100,
  ),
  letterwave: {
    n: "Letter wave",
    w: "ripple ripples rippling ola olas",
    cd: 6,
    big: !1,
    run: (x) => {
      let l = x.el && x.el.closest(".shot, .say");
      l &&
        [...l.querySelectorAll(".w[data-s] .l")].forEach((q, i) =>
          q.animate([{ transform: "none" }, { transform: "translateY(-.34em)", offset: 0.4 }, { transform: "none" }], {
            duration: 620,
            delay: i * 28,
            easing: "ease-in-out",
          }),
        );
    },
  },
  sparkle: {
    n: "Sparkle",
    w: "sparkle sparkles sparkling sparkly glitter glittering glitters shimmer shimmering shimmers brillar brilla",
    cd: 5,
    big: !1,
    run: (x) => {
      let b = x.el && x.el.getBoundingClientRect();
      if (!b) return;
      for (let i = 0; i < 11; i++) {
        let s = x.X.layer("spk4", 1100);
        Object.assign(s.style, {
          left: b.left + b.width * ((i * 0.618) % 1) + "px",
          top: b.top + b.height * ((i * 0.37 + 0.1) % 1) + "px",
          animationDelay: i * 45 + "ms",
        });
      }
    },
  },
  // --- the whole picture ---
  pushin: CM(
    "Slow push in",
    "focus focused focusing concentrate zoom zoomed closeup",
    12,
    [{ scale: 1 }, { scale: 1.17, offset: 0.7 }, { scale: 1 }],
    3400,
  ),
  crane: CM(
    "Crane shot",
    "above overhead heights rooftop rooftops balcony",
    12,
    [{}, { translate: "0 4.5vh", scale: 1.13, offset: 0.4 }, { translate: "0 -3vh", scale: 1.1, offset: 0.7 }, {}],
    2900,
  ),
  vertigo: CM(
    "Vertigo",
    "vertigo dizzy woozy tipping nausea",
    14,
    [
      { scale: 1, filter: "none" },
      { scale: 1.3, rotate: "1.8deg", filter: "blur(2px)", offset: 0.35 },
      { scale: 1.05, rotate: "-1.4deg", filter: "none", offset: 0.65 },
      { scale: 1, filter: "none" },
    ],
    2600,
  ),
  trip: CM(
    "Color trip",
    "psychedelic trippy acid trip tripping hallucinate hallucination hallucinations kaleidoscope",
    16,
    [
      { filter: "hue-rotate(0deg) saturate(1)" },
      { filter: "hue-rotate(180deg) saturate(1.7)", offset: 0.5 },
      { filter: "hue-rotate(360deg) saturate(1)" },
    ],
    4200,
    "linear",
  ),
  mono: CM(
    "Black and white",
    "grey gray greyscale colorless colorless monochrome",
    14,
    [
      { filter: "none" },
      { filter: "grayscale(1) contrast(1.16)", offset: 0.2 },
      { filter: "grayscale(1) contrast(1.16)", offset: 0.75 },
      { filter: "none" },
    ],
    3600,
  ),
  negative: CM(
    "Negative",
    "opposite opposites negative invert inverted inverse",
    14,
    [
      { filter: "none" },
      { filter: "invert(1) hue-rotate(180deg)", offset: 0.01 },
      { filter: "invert(1) hue-rotate(180deg)", offset: 0.5 },
      { filter: "none", offset: 0.51 },
      { filter: "none" },
    ],
    1100,
    "linear",
  ),
  tvoff: CM(
    "Switched off",
    "shutdown powerdown unplug unplugged blackout outage logout",
    16,
    [
      { transform: "none", filter: "none" },
      { transform: "scaleY(.006)", filter: "brightness(5)", offset: 0.2 },
      { transform: "scale(.002,.006)", filter: "brightness(6)", offset: 0.32 },
      { transform: "scale(.002,.006)", filter: "brightness(0)", offset: 0.5 },
      { transform: "none", filter: "none" },
    ],
    1500,
  ),
  jab: CM(
    "Knockout",
    "knockout uppercut boxing boxer jab tyson fists fist fighter",
    12,
    [
      {},
      { translate: "-3vw 1vh", rotate: "-2.8deg", scale: 1.13, offset: 0.08 },
      { translate: "2.4vw -1vh", rotate: "2.2deg", scale: 1.1, offset: 0.22 },
      { translate: "-1vw 0", rotate: "-1deg", scale: 1.05, offset: 0.42 },
      {},
    ],
    900,
    "ease-out",
  ),
  pendulum: CM(
    "Pendulum",
    "pendulum metronome",
    14,
    [{}, { rotate: "3.4deg", scale: 1.12, offset: 0.25 }, { rotate: "-3.4deg", scale: 1.12, offset: 0.75 }, {}],
    3200,
    "ease-in-out",
  ),
  widescreen: {
    n: "Widescreen",
    w: "movie movies film films hollywood cinematic blockbuster pelicula",
    cd: 14,
    run: (x) =>
      x.root.querySelectorAll(":scope > .lb").forEach((b, i) =>
        b.animate(
          [
            { transform: "none" },
            { transform: `scaleY(${1.95})`, offset: 0.25 },
            { transform: `scaleY(${1.95})`, offset: 0.72 },
            { transform: "none" },
          ].map((k) => Object.assign({ transformOrigin: i ? "50% 100%" : "50% 0" }, k)),
          { duration: 3600, easing: "cubic-bezier(.4,0,.2,1)" },
        ),
      ),
  },
  panorama: CM(
    "Panorama",
    "panorama landscape",
    14,
    [{}, { translate: "5vw 0", scale: 1.15, offset: 0.3 }, { translate: "-5vw 0", scale: 1.15, offset: 0.72 }, {}],
    3400,
  ),
});
// ---------- moves ----------
Object.assign(Moves, {
  kpoint: {
    n: "Point move",
    w: "point pose posing 포즈 포인트",
    cd: 7,
    big: !1,
    run: (x) =>
      x.words(
        (w, i) => [
          { transform: "none" },
          { transform: `rotate(${i % 2 ? 7 : -7}deg) scale(1.12)`, offset: 0.12 },
          { transform: `rotate(${i % 2 ? 7 : -7}deg) scale(1.12)`, offset: 0.3 },
          { transform: `rotate(${i % 2 ? -7 : 7}deg) scale(1.12)`, offset: 0.38 },
          { transform: `rotate(${i % 2 ? -7 : 7}deg) scale(1.12)`, offset: 0.62 },
          { transform: "scale(1.2)", offset: 0.7 },
          { transform: "none" },
        ],
        1300,
        "cubic-bezier(.2,1.4,.4,1)",
      ),
  },
  kcard: WM(
    "Card flip",
    "flip flipping 뒤집어 뒤집 반전",
    8,
    (i) => [
      { transform: "perspective(6em) rotateY(0)" },
      { transform: "perspective(6em) rotateY(180deg)", offset: 0.35 + i * 0.04 },
      { transform: "perspective(6em) rotateY(360deg)", offset: 0.85 },
      { transform: "perspective(6em) rotateY(360deg)" },
    ],
    1000,
  ),
  kwave: {
    n: "Crowd wave",
    w: "everybody 물결처럼 다함께 떼창해",
    cd: 8,
    big: !1,
    run: (x) => {
      let l = x.el && x.el.closest(".shot, .say");
      l &&
        [...l.querySelectorAll(".w[data-s] .l, .w[data-s]:not(:has(.l))")].forEach((e, i) =>
          e.animate([{ transform: "none" }, { transform: "translateY(-.34em) rotate(-5deg)", offset: 0.4 }, { transform: "none" }], {
            duration: 620,
            delay: i * 34,
            easing: "cubic-bezier(.3,0,.3,1)",
          }),
        );
    },
  },
  kshutter: CM(
    "Shutter",
    "snapshot fancam 직캠 찰칵찰칵",
    14,
    [
      { filter: "none", scale: 1 },
      { filter: "brightness(3.4)", scale: 1.05, offset: 0.06 },
      { filter: "brightness(1)", scale: 1.05, offset: 0.16 },
      { filter: "brightness(3)", scale: 1.1, offset: 0.4 },
      { filter: "none", scale: 1.1, offset: 0.5 },
      { filter: "none", scale: 1 },
    ],
    1500,
  ),
  kglance: CM(
    "Glance",
    "glance wink winking 윙크 힐끔 눈짓",
    13,
    [
      { scale: 1, rotate: "0deg" },
      { scale: 1.22, rotate: "-2.4deg", translate: "1vw 1.6vh", offset: 0.3 },
      { scale: 1.22, rotate: "-2.4deg", translate: "1vw 1.6vh", offset: 0.6 },
      { scale: 1, rotate: "0deg" },
    ],
    1700,
  ),
  kfour: CM(
    "Four hits",
    "attack 공격 돌격 집중",
    14,
    [
      { scale: 1 },
      { scale: 1.08, offset: 0.04 },
      { scale: 1.06, offset: 0.24 },
      { scale: 1.15, offset: 0.28 },
      { scale: 1.12, offset: 0.49 },
      { scale: 1.22, offset: 0.53 },
      { scale: 1.19, offset: 0.74 },
      { scale: 1.3, offset: 0.78 },
      { scale: 1 },
    ],
    1900,
    "linear",
  ),
});

Object.keys(Moves).forEach((k) =>
  Moves[k].w
    .split(" ")
    .filter(Boolean)
    .forEach((w) => (MoveOf[w.replace(/[^a-z\u00c0-\uffff]/g, "")] = MoveOf[w] || k)),
);
