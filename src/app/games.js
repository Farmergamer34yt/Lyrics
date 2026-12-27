// Page: Games, and the keys of the small games
window.addEventListener(
  "keydown",
  (e) => {
    if (!Quiz.game || Menu.isOpen || window.__typing || e.metaKey || e.ctrlKey || e.altKey) return;
    let typing = /^(INPUT|SELECT|TEXTAREA)$/.test((e.target || {}).tagName || "");
    if (e.key === "Escape") return (e.preventDefault(), e.stopImmediatePropagation(), setPref({ party: 0 }));
    if (typing) return;
    if (Quiz.game.key(e)) (e.preventDefault(), e.stopImmediatePropagation());
  },
  !0,
);
Menu.pages.Games = () => {
  let go = (n, more) => (setPref(Object.assign({ party: n }, more)), Menu.close()),
    P = window.__prefs || {},
    cur = P.party || 0,
    songs = (() => {
      try {
        return Object.values(JSON.parse(localStorage.getItem("lyr_fest") || "{}").best || {}).length;
      } catch {
        return 0;
      }
    })(),
    gaps = Store("lyr_gaps") || {},
    top = Object.values(gaps).sort((a, b) => b.s - a.s)[0],
    best = Store("lyr_name") || 0,
    how = Store("lyr_gaps_how") || 0,
    n1 = (v) => v.toLocaleString("en-US"),
    pic = (id, t, over) => {
      let cv = H("canvas");
      cv._t = t;
      Thumbs.add(cv, (q) => Thumbs.paint(cv, id, q));
      return [cv, over];
    },
    draw = (id) => {
      let cv = H("canvas");
      setTimeout(() => cv.isConnected && Arcade.preview(id, cv), 30);
      return [cv];
    },
    line = (look, size, ...w) =>
      H(
        "div.lk4",
        {},
        H(
          "div.shot.k-" + look,
          { style: { fontSize: size + "px" } },
          w.map((x) => H("span.w", { "data-s": "sung" }, x || H("i.gp"))),
        ),
      ),
    // one game: a picture with its name on it, what it is about, and the way in
    tile = (o) =>
      H(
        "div.gx7" + (o.on ? ".on" : ""),
        {},
        H("div.gxa", { onClick: o.play }, o.art, H("h2", {}, o.n)),
        H("p", {}, o.d),
        H("div.row4", {}, o.go, o.more, o.best && H("small", {}, o.best)),
      ),
    act = (id, n) => {
      let d = Arcade.list[id],
        all = Object.values((Store("lyr_arcade") || {})[id] || {}),
        b = all.sort((x, y) => y.s - x.s)[0];
      return tile({
        n: d.n,
        d: d.d,
        on: cur === n,
        art: d.art ? [H("img", { src: d.art, alt: "" })] : draw(id),
        play: () => go(cur === n ? 0 : n),
        go: button(cur === n ? "Leave" : "Play", () => go(cur === n ? 0 : n), !0),
        more: segments(Arcade.LV, Arcade.level(id), (i) => Arcade.setLevel(id, i)),
        best: b ? "Best: " + n1(b.s) : d.by ? "From the mod " + d.by : "",
      });
    };
  lookCss();
  return [
    H("h1", {}, "Games"),
    H(
      "p",
      {},
      "Every game is made from the song that plays: its words, its beat, its instruments. Any controller works, and a second one is a second player.",
    ),
    H(
      "div.gxs",
      {},
      tile({
        n: "Hit the beat",
        d: "Five lanes, and the notes of the song roll towards you. Alone you get lessons, skins, medals and practice. Together, up to four play side by side.",
        on: cur === 2,
        art: pic(
          "neonroad",
          6,
          H(
            "div.pads",
            {},
            ["#ff4a8f", "#ffb02e", "#2ee6a6", "#3aa5ff", "#a86cff"].map((c) => H("i", { style: { color: c, borderColor: c } })),
          ),
        ),
        play: () => go(cur === 2 ? 0 : 2, { players: 0 }),
        go: cur === 2 ? button("Leave", () => go(0), !0) : button("Play alone", () => go(2, { players: 0 }), !0),
        more: cur === 2 && P.players ? null : button("Play together", () => go(2, { players: 1 })),
        best: songs > 0 && songs + (songs === 1 ? " song played" : " songs played"),
      }),
      act("cut", 5),
      act("ride", 6),
      tile({
        n: "Fill the gaps",
        d: "Words go missing from the song that plays. Put them back before they are sung. Five in a row and it gets harder.",
        on: cur === 3,
        art: pic("chalk", 11, line("folkhand", 31, "put", "the", "", "back")),
        play: () => go(cur === 3 ? 0 : 3),
        go: button(cur === 3 ? "Leave" : "Play", () => go(cur === 3 ? 0 : 3), !0),
        more: segments(["Pick the word", "Type it"], how, (i) => Store("lyr_gaps_how", i)),
        best: top && `Best: ${n1(top.s)} on ${top.t}`,
      }),
      tile({
        n: "Name that song",
        d: "Lines of a song are performed, you say which one it is. Artists you choose, songs you played, or a mix. Needs no music.",
        on: cur === 4,
        art: pic("flashbulbs", 9, line("poster", 25, "which", "song", "is", "this?")),
        play: () => go(cur === 4 ? 0 : 4),
        go: button(cur === 4 ? "Leave" : "Play", () => go(cur === 4 ? 0 : 4), !0),
        best: best > 0 && "Best: " + n1(best),
      }),
      Arcade.IDS.slice(7).map((id, i) => id && Arcade.list[id] && act(id, i + 7)),
    ),
    H("h2", {}, "While you play"),
    PrefRow("calm", "Effects", "Calm leaves out what shakes, flashes, turns the picture or gets in front of the game."),
    H("h2", {}, "Just for fun"),
    settingRow(
      "Finish the lyric",
      "Now and then a word is missing and the room shouts it. No points.",
      segments(["Off", "On"], cur === 1 ? 1 : 0, (i) => setPref({ party: i })),
    ),
    settingRow(
      "Your own words",
      "Type anything and the show performs it.",
      button("Type something", () => (Menu.close(), setTimeout(() => window.__lyr && window.__lyr.extra.typing(), 200))),
    ),
  ];
};
