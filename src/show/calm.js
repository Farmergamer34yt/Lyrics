// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// While a game is played, whatever would get in its way waits: shakes, flashes, turns, slow motion, things in front
// The pictures, the colors, the crowd and the way the letters look go on as always. Settings, Games, "Effects while playing" can switch it off.
var Calm = {
  on: !1,
  // games that need your eyes: hit the beat, fill the gaps, name that song, cut the words, night ride (and any game a mod adds)
  // Whoever has told the system to reduce motion gets a calm show as well, unless they choose "Everything"
  less: window.matchMedia ? matchMedia("(prefers-reduced-motion: reduce)") : { matches: !1 },
  needs: (p) => ((p.party || 0) >= 2 && p.calm !== 1) || p.calm === 2 || (Calm.less.matches && !p.calm),
  tick(root, p) {
    let on = Calm.needs(p);
    if (on === Calm.on && root.classList.contains("calm7") === on && root.classList.contains("still78") === (p.party || 0) < 2) return;
    Calm.on = on;
    root.classList.toggle("calm7", on);
    // (without a game the pictures keep their light)
    root.classList.toggle("still78", (p.party || 0) < 2);
  },
  // moves that stay inside the line of words are fine
  move: (k) => Moves[k].big === !1 && !/^(huge|zigzag|climb|hug)$/.test(k),
};
