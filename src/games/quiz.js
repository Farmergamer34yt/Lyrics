// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// What Fill the gaps and Name that song share
// ---------- two more games. Both answer with four buttons: keys 1 to 4 or D F J K, the mouse, or a controller ----------
var Quiz = {
  KEY: { Digit1: 0, Digit2: 1, Digit3: 2, Digit4: 3, Numpad1: 0, Numpad2: 1, Numpad3: 2, Numpad4: 3, KeyD: 0, KeyF: 1, KeyJ: 2, KeyK: 3 },
  PAD: { 2: 0, 3: 1, 0: 2, 1: 3, 14: 0, 12: 1, 13: 2, 15: 3 }, // left, top, bottom, right: like the four buttons on the screen
  was: {},
  game: null, // the one that is on: { pick(i), key(e), tick(x), stop() }
  // controller buttons, looked at once per picture
  pads() {
    let l = [];
    try {
      l = [...(navigator.getGamepads ? navigator.getGamepads() : [])].filter((p) => p && p.connected);
    } catch {}
    let hit = [];
    l.forEach((p) =>
      p.buttons.forEach((b, i) => {
        let id = p.index + ":" + i,
          on = b.pressed || b.value > 0.5;
        (on && !Quiz.was[id] && hit.push(i), (Quiz.was[id] = on));
      }),
    );
    return hit;
  },
  set(party) {
    let want = party === 3 ? Gaps : party === 4 ? NameSong : null;
    if (want === Quiz.game) return;
    (Quiz.game && Quiz.game.stop(), (Quiz.game = want), want && want.start());
    document.body.classList.toggle("play4", !!want);
  },
  frame(x) {
    if (!Quiz.game) return;
    let hits = Quiz.pads();
    if (!Pad.holds()) hits.forEach((i) => Quiz.PAD[i] != null && Quiz.game.pick(Quiz.PAD[i]));
    Quiz.game.tick(x);
  },
  // four answers in a row; o: list of texts, f: what happens
  buttons: (list, f) =>
    H(
      "div.ans4",
      {},
      list.map((t, i) =>
        H(
          "button",
          { type: "button", onClick: (e) => (e.currentTarget.blur(), f(i)) },
          H("kbd", {}, Pad.on ? PadName.of(Pad.pad, [2, 3, 0, 1][i]) : String(i + 1)),
          H("span", {}, t),
        ),
      ),
    ),
  mark(box, right, picked) {
    [...box.children].forEach(
      (b, i) => (b.classList.toggle("right", i === right), b.classList.toggle("wrong", i === picked && i !== right), (b.disabled = !0)),
    );
  },
  mix(l, r = Math.random) {
    l = l.slice();
    for (let i = l.length - 1; i > 0; i--) {
      let j = Math.floor(r() * (i + 1));
      [l[i], l[j]] = [l[j], l[i]];
    }
    return l;
  },
  stars: (k) =>
    H(
      "div.stars4",
      { "aria-label": k + " of 5 stars" },
      [0, 1, 2, 3, 4].map((i) => H("i" + (i < k ? ".on" : ""), { style: { animationDelay: i * 120 + "ms" } })),
    ),
  end: (o) =>
    H(
      "div.end4",
      { role: "dialog", "aria-label": "Result" },
      H("h1", {}, o.title),
      Quiz.stars(o.stars),
      H("b.sc", {}, o.score.toLocaleString("en-US")),
      H("p", {}, o.text),
      o.best && H("p.new", {}, o.best),
      o.more,
      H("div.row4", {}, o.buttons),
    ),
};
