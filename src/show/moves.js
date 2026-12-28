// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Word moves: how a single word can jump, melt, burn or fly
// ---------- the show directs itself: moves, combos, crowd, drops, visualizers, party games ----------
// Moves are words the whole picture obeys. x = { root, el (the word), line (its line), beat (seconds), S (shared state), X (this module) }
var spin = (x, turns, hold, ms) => {
  // zooms in while turning so the corners of the frame never show
  let z = Math.max(innerWidth / innerHeight, 1.2) * 1.12;
  return turns
    ? x.root.animate(
        [
          { rotate: "0deg", scale: 1 },
          { rotate: "90deg", scale: z, offset: 0.25 },
          { rotate: "180deg", scale: z * 0.8, offset: 0.5 },
          { rotate: "270deg", scale: z, offset: 0.75 },
          { rotate: "360deg", scale: 1 },
        ],
        { duration: ms, easing: "cubic-bezier(.45,0,.35,1)" },
      )
    : x.root.animate(
        [
          { rotate: "0deg", scale: 1, easing: "ease-in" },
          { rotate: "90deg", scale: z, offset: 0.09, easing: "ease-out" },
          { rotate: "180deg", scale: 1, offset: 0.19 },
          { rotate: "180deg", scale: 1, offset: hold, easing: "ease-in" },
          { rotate: "270deg", scale: z, offset: (1 + hold) / 2, easing: "ease-out" },
          { rotate: "360deg", scale: 1 },
        ],
        { duration: ms },
      );
};
var letters = (el) => (el ? [...el.querySelectorAll(".l")] : []);
var Moves = {
  flip: {
    n: "Upside down",
    w: "upside upsidedown flip flipped flipping backflip inverted headstand topsy 거꾸로",
    cd: 14,
    run: (x) => spin(x, 0, 0.8, 3600),
  },
  roll: {
    n: "Barrel roll",
    w: "roll rolling rollin rolled rolls barrel somersault cartwheel tumbling 굴러",
    cd: 12,
    run: (x) => spin(x, 1, 0, 1700),
  },
  left: {
    n: "Lean left",
    w: "left 왼쪽",
    cd: 12,
    run: (x) =>
      x.root.animate(
        [
          {},
          { translate: "-3.5vw 0", rotate: "-2.6deg", scale: 1.13, offset: 0.28 },
          { translate: "-3.5vw 0", rotate: "-2.6deg", scale: 1.13, offset: 0.58 },
          {},
        ],
        { duration: 1500, easing: "cubic-bezier(.4,0,.2,1)" },
      ),
  },
  right: {
    n: "Lean right",
    w: "right 오른쪽",
    cd: 12,
    run: (x) =>
      x.root.animate(
        [
          {},
          { translate: "3.5vw 0", rotate: "2.6deg", scale: 1.13, offset: 0.28 },
          { translate: "3.5vw 0", rotate: "2.6deg", scale: 1.13, offset: 0.58 },
          {},
        ],
        { duration: 1500, easing: "cubic-bezier(.4,0,.2,1)" },
      ),
  },
  tilt: {
    n: "Tilt",
    w: "sideways tilt tilted lean leaning leans slanted crooked slippery slope",
    cd: 8,
    run: (x) =>
      x.root.animate([{}, { rotate: "9deg", scale: 1.3, offset: 0.25 }, { rotate: "9deg", scale: 1.3, offset: 0.7 }, {}], {
        duration: 2600,
        easing: "cubic-bezier(.5,0,.2,1)",
      }),
  },
  swing: {
    n: "Swing",
    w: "swing swings swinging sway sways swaying pendulum rock rocking rockin lullaby cradle hammock 흔들",
    cd: 9,
    run: (x) =>
      x.root.animate(
        [
          { rotate: "0deg", scale: 1 },
          { rotate: "4deg", scale: 1.17, offset: 0.17 },
          { rotate: "-4deg", scale: 1.17, offset: 0.42 },
          { rotate: "3.4deg", scale: 1.15, offset: 0.67 },
          { rotate: "-1.6deg", scale: 1.07, offset: 0.86 },
          { rotate: "0deg", scale: 1 },
        ],
        { duration: x.beat * 6000, easing: "ease-in-out" },
      ),
  },
  closer: {
    n: "Move closer",
    w: "close closer closest near nearer intimate lean-in 가까이",
    cd: 8,
    run: (x) =>
      x.root.animate([{ scale: 1 }, { scale: 1.32, offset: 0.55, easing: "cubic-bezier(.6,0,.2,1)" }, { scale: 1 }], {
        duration: 3000,
        easing: "cubic-bezier(.3,0,.4,1)",
      }),
  },
  far: {
    n: "Pull away",
    w: "far faraway distance distant farther further miles horizon-x leaving leave 멀리",
    cd: 10,
    run: (x) =>
      x.root.animate(
        [
          { scale: 1, borderRadius: "0px", boxShadow: "0 0 0 0 rgba(255,255,255,0)" },
          { scale: 0.56, borderRadius: "4vh", boxShadow: "0 0 0 .9vh rgba(255,255,255,.9)", offset: 0.4 },
          {
            scale: 0.5,
            borderRadius: "4vh",
            boxShadow: "0 0 0 .9vh rgba(255,255,255,.9)",
            offset: 0.68,
            easing: "cubic-bezier(.6,0,.2,1)",
          },
          { scale: 1, borderRadius: "0px", boxShadow: "0 0 0 0 rgba(255,255,255,0)" },
        ],
        { duration: 3400, easing: "cubic-bezier(.4,0,.2,1)" },
      ),
  },
  freeze: {
    n: "Freeze frame",
    w: "stop stops stopped stopping pause paused halt motionless statue standstill 멈춰",
    cd: 6,
    run: (x) => x.X.freeze(650),
  },
  rewind: {
    n: "Rewind",
    w: "rewind rewinding backwards backward reverse reversed undo undone unsaid regret regrets 되돌려",
    cd: 12,
    run: (x) =>
      x.X.layer("vrew", 1700, "<b>\u25c0\u25c0 REW</b><i></i><i></i><i></i>") &&
      x.root.animate(
        [
          {},
          { translate: "2.4vw 0", offset: 0.08 },
          { translate: "-3vw 0", offset: 0.2 },
          { translate: "1.4vw 0", offset: 0.4 },
          { translate: "-1.6vw 0", offset: 0.6 },
          { translate: "2vw 0", offset: 0.8 },
          {},
        ],
        { duration: 1600, easing: "steps(14)" },
      ),
  },
  slow: {
    n: "Slow motion",
    w: "slow slowly slower slowing slowmotion slowmo patient linger lingering 천천히",
    cd: 12,
    run: (x) => x.X.slow(2600),
  },
  dark: {
    n: "Lights out",
    w: "dark darker darkest darkness blackout dim nightfall lightless pitch-black 어둠",
    cd: 9,
    run: (x) => x.X.spot(x.el, 2800, 0),
  },
  alone: {
    n: "All alone",
    w: "alone lonely lonesome loneliness solo lone isolated abandoned orphan 혼자 외로",
    cd: 12,
    run: (x) => x.X.spot(x.el, 3200, 1),
  },
  wake: {
    n: "Wake up",
    w: "wake wakes waking woke awake awaken awakened woken 깨어",
    cd: 12,
    run: (x) => x.X.layer("lids", 2300, "<i></i><i></i>"),
  },
  shimmy: {
    n: "Shimmy",
    w: "shake shakes shakin shaker shimmy wiggle twerk jiggle booty hips shiver shivering shivers",
    cd: 6,
    run: (x) =>
      x.root.animate(
        [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => ({
          translate: (i % 2 ? 1.5 : -1.5) * (i && i < 8 ? 1 : 0) + "vw 0",
          scale: i && i < 8 ? 1.05 : 1,
        })),
        { duration: x.beat * 2000, easing: "ease-in-out" },
      ),
  },
  bounce: {
    n: "Bounce",
    w: "bounce bounces bouncing bouncin hop hopping hoppin bunny jumping jumpin jumped trampoline 뛰어",
    cd: 6,
    run: (x) =>
      x.root.animate(
        [
          { translate: "0 0", scale: "1.05 1", easing: "ease-out" },
          { translate: "0 -5vh", scale: "1.02 1.14", offset: 0.5, easing: "ease-in" },
          { translate: "0 0", scale: "1.07 1.02" },
        ],
        { duration: x.beat * 1000, iterations: 4 },
      ),
  },
  knock: {
    n: "Knock knock",
    w: "knock knocks knocking knockin knocked pound pounding thump hammer nail stomp stomping",
    cd: 5,
    run: (x) =>
      x.root.animate(
        [
          { scale: 1 },
          { scale: 1.09, offset: 0.06 },
          { scale: 1, offset: 0.25 },
          { scale: 1.09, offset: 0.31 },
          { scale: 1, offset: 0.5 },
          { scale: 1.16, offset: 0.58 },
          { scale: 1 },
        ],
        { duration: 1050, easing: "ease-out" },
      ),
  },
  blur: {
    n: "Out of focus",
    w: "blur blurry blurred blind blinded blinding focus hazy haze foggy fog unclear numb 흐릿",
    cd: 9,
    run: (x) =>
      x.cam.animate(
        [
          { filter: "blur(0px)" },
          { filter: "blur(1.7vh)", offset: 0.25 },
          { filter: "blur(.3vh)", offset: 0.5 },
          { filter: "blur(1.1vh)", offset: 0.68 },
          { filter: "blur(0px)" },
        ],
        { duration: 2100, easing: "ease-in-out" },
      ),
  },
  fade: {
    n: "Drain the colour",
    w: "fade fades faded fading grey gray colorless washed pale lifeless hollow empty emptiness 텅빈",
    cd: 12,
    run: (x) =>
      x.root.animate(
        [
          { filter: "saturate(1) brightness(1)" },
          { filter: "saturate(0) brightness(.82)", offset: 0.3 },
          { filter: "saturate(0) brightness(.82)", offset: 0.65 },
          { filter: "saturate(1) brightness(1)" },
        ],
        { duration: 3400, easing: "ease-in-out" },
      ),
  },
  huge: {
    n: "Huge word",
    w: "big bigger biggest huge giant giants massive enormous gigantic titanic colossal grow growing 거대",
    cd: 5,
    run: (x) => x.pop(x.el, [{ scale: 1.15 }, { scale: 2.5, offset: 0.3 }, { scale: 2.35, offset: 0.62 }, { scale: 1 }], 1500),
  },
  tiny: {
    n: "Tiny word",
    w: "small smaller smallest little tiny mini microscopic shrink shrinking ant ants bug 작은",
    cd: 8,
    run: (x) =>
      x.pop(
        x.el,
        [
          { scale: 1.15 },
          { scale: 0.22, rotate: "-8deg", offset: 0.3 },
          { scale: 0.22, rotate: "8deg", offset: 0.6 },
          { scale: 1.25, offset: 0.86 },
          { scale: 1 },
        ],
        1500,
      ),
  },
  apart: {
    n: "Pull apart",
    w: "apart separate separated separation divided divide split splitting torn rip ripped 멀어",
    cd: 6,
    run: (x) =>
      x.words(
        (w, i, n) => [
          { translate: "0 0" },
          { translate: ((i + 0.5) / n - 0.5) * 26 + "vw 0", offset: 0.35 },
          { translate: ((i + 0.5) / n - 0.5) * 26 + "vw 0", offset: 0.62 },
          { translate: "0 0" },
        ],
        2100,
      ),
  },
  hug: {
    n: "Squeeze",
    w: "hug hugs hugging embrace embraced cuddle squeeze tight tighter together hold held 안아",
    cd: 6,
    run: (x) => (
      x.X.hearts(x.el, 7),
      x.words(
        (w, i, n) => [
          { translate: "0 0", scale: 1 },
          { translate: ((i + 0.5) / n - 0.5) * -7 + "vw 0", scale: ".93 1.07", offset: 0.4 },
          { translate: "0 0", scale: 1.04, offset: 0.75 },
          { translate: "0 0", scale: 1 },
        ],
        1300,
      )
    ),
  },
  vanish: {
    n: "Turn to dust",
    w: "gone disappear disappeared disappearing vanish vanished vanishing invisible nowhere evaporate dust ashes ash smoke smoking dissolve 사라져",
    cd: 5,
    run: (x) =>
      letters(x.el).forEach((l, i) =>
        l.animate(
          [
            { opacity: 1, translate: "0 0", filter: "blur(0px)" },
            {
              opacity: 0,
              translate: `${0.5 + i * 0.12}em -${0.7 + (i % 3) * 0.3}em`,
              rotate: `${(i % 2 ? 1 : -1) * 40}deg`,
              scale: 1.5,
              filter: "blur(.14em)",
              offset: 0.45,
            },
            { opacity: 0, translate: "0 0", offset: 0.6 },
            { opacity: 1, translate: "0 0", filter: "blur(0px)" },
          ],
          { duration: 2300, delay: i * 60, easing: "ease-in-out", composite: "replace" },
        ),
      ),
  },
  melt: {
    n: "Melt",
    w: "melt melts melting melted drip drips dripping drippin honeydew liquid wax 녹아",
    cd: 5,
    run: (x) =>
      letters(x.el).forEach((l, i) =>
        l.animate(
          [
            { translate: "0 0", scale: "1 1" },
            { translate: "0 .32em", scale: ".86 1.75", filter: "blur(.03em)", offset: 0.5 },
            { translate: "0 0", scale: "1 1" },
          ],
          { duration: 1900, delay: (i % 3) * 150 + i * 40, easing: "ease-in-out" },
        ),
      ),
  },
  zigzag: {
    n: "Zigzag",
    w: "zigzag dodge dodging twist twisted twisting twists curve curves bend bending bent wavy",
    cd: 6,
    run: (x) =>
      x.words(
        (w, i) => [
          { transform: "none" },
          { transform: `skewX(${i % 2 ? 24 : -24}deg) rotate(${i % 2 ? 7 : -7}deg)`, offset: 0.25 },
          { transform: `skewX(${i % 2 ? -24 : 24}deg) rotate(${i % 2 ? -7 : 7}deg)`, offset: 0.55 },
          { transform: "none" },
        ],
        1500,
      ),
  },
  climb: {
    n: "Climb the stairs",
    w: "stairs stairway staircase ladder steps-up elevator lift lifted uphill ascend 계단",
    cd: 6,
    run: (x) =>
      x.words(
        (w, i, n) => [
          { translate: "0 0" },
          { translate: `0 ${(-(i / Math.max(1, n - 1)) + 0.4) * 9}vh`, offset: 0.3 },
          { translate: `0 ${(-(i / Math.max(1, n - 1)) + 0.4) * 9}vh`, offset: 0.65 },
          { translate: "0 0" },
        ],
        1900,
      ),
  },
};
var MoveOf = {};
var NUM = {
  zero: 0,
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
  eleven: 11,
  twelve: 12,
  thirteen: 13,
  twenty: 20,
  thirty: 30,
  forty: 40,
  fifty: 50,
  hundred: 100,
  thousand: 1000,
};
