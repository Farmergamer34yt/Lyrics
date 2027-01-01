// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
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
// every game: its picture, a short line, a few more words, and what can be chosen before it starts
var GameShelf = {
  at: 0, // the one whose card is open
  pic(id, t, over) {
    let cv = H("canvas");
    cv._t = t;
    Thumbs.add(cv, (q) => Thumbs.paint(cv, id, q));
    return [cv, over];
  },
  // a choice for all the games of games/arcade.js. The first name stands for: as it comes
  pick: (k, names) => dropdown(names, Math.max(0, names.indexOf(Arcade.look()[k])), (i) => Arcade.setLook(k, i ? names[i] : null)),
  line: (look, size, ...w) =>
    H(
      "div.lk4",
      {},
      H(
        "div.shot.k-" + look,
        { style: { fontSize: size + "px" } },
        w.map((x) => H("span.w", { "data-s": "sung" }, x || H("i.gp"))),
      ),
    ),
  list() {
    let n1 = (v) => v.toLocaleString("en-US"),
      played = (() => {
        try {
          return Object.values(JSON.parse(localStorage.getItem("lyr_fest") || "{}").best || {}).length;
        } catch {
          return 0;
        }
      })(),
      top = Object.values(Store("lyr_gaps") || {}).sort((a, b) => b.s - a.s)[0],
      best = Store("lyr_name") || 0,
      act = (id, n) => {
        let d = Arcade.list[id],
          b = Object.values((Store("lyr_arcade") || {})[id] || {}).sort((x, y) => y.s - x.s)[0];
        return {
          n,
          id,
          name: d.n,
          s: d.s || "",
          d: d.d,
          art: () => {
            if (d.art) return [H("img", { src: d.art, alt: "" })];
            let cv = H("canvas");
            setTimeout(() => cv.isConnected && Arcade.preview(id, cv), 30);
            return [cv];
          },
          best: b ? "Best: " + n1(b.s) : d.by ? "From the mod " + d.by : "",
          set: () => [
            settingRow(
              "Level",
              "Easy is slow and forgiving. Hard is fast, and there is more of everything.",
              segments(Arcade.LV, Arcade.level(id), (i) => Arcade.setLevel(id, i)),
            ),
            Object.entries(Arcade.MORE).map(([k, [name, help, plus]]) =>
              settingRow(
                name,
                `${help}. ${Math.round(plus * 100)}% more points.`,
                segments(["Off", "On"], Arcade.more(id)[k] ? 1 : 0, (i) => Arcade.setMore(id, k, i)),
              ),
            ),
            settingRow(
              "Colors",
              "For all games of this kind.",
              GameShelf.pick("color", ["From the song", ...Fest.LOOKS.filter((q) => q[1]).map((q) => q[0])]),
            ),
            settingRow(
              "Things to collect",
              "Golden notes, or something with a body that turns.",
              GameShelf.pick("thing", ["Golden notes", ...Solid.LIST.map((q) => q[0])]),
            ),
          ],
        };
      };
    return [
      {
        n: 2,
        name: "Hit the beat",
        s: "Notes roll down five lanes",
        d: "The notes of the song roll towards you, made from its beat and its tune. Alone you get lessons, skins, medals and practice. Together, up to four play side by side.",
        art: () =>
          GameShelf.pic(
            "neonroad",
            6,
            H(
              "div.pads",
              {},
              ["#ff4a8f", "#ffb02e", "#2ee6a6", "#3aa5ff", "#a86cff"].map((c) => H("i", { style: { color: c, borderColor: c } })),
            ),
          ),
        best: played > 0 ? played + (played === 1 ? " song played" : " songs played") : "",
        two: !0,
        set: () => [
          settingRow(
            "Levels, keys and skins",
            "They are in the panel at the left edge of the game. Themes for the words can be switched there, too, or with T.",
          ),
        ],
      },
      act("cut", 5),
      act("ride", 6),
      act("tower", 7),
      act("orbit", 8),
      act("type", Arcade.IDS.indexOf("type")),
      {
        n: 3,
        name: "Fill the gaps",
        s: "Put the missing words back",
        d: "Words go missing from the song that plays. Put them back before they are sung. Every sixth one is golden, eight in a row earn a safety net, and five in a row make it harder.",
        art: () => GameShelf.pic("chalk", 11, GameShelf.line("folkhand", 31, "put", "the", "", "back")),
        best: top ? `Best: ${n1(top.s)} on ${top.t}` : "",
        set: () => [
          settingRow(
            "How you answer",
            null,
            segments(["Pick the word", "Type it"], Store("lyr_gaps_how") || 0, (i) => Store("lyr_gaps_how", i)),
          ),
          settingRow(
            "Three lives",
            "The third mistake ends the round. All points count half as much again.",
            segments(["Off", "On"], Store("lyr_gaps_lives") ? 1 : 0, (i) => Store("lyr_gaps_lives", i || null)),
          ),
        ],
      },
      {
        n: 4,
        name: "Name that song",
        s: "Which song are these lines from?",
        d: "Lines of a song are performed, you say which one it is. Artists you choose, songs you played, or a mix. Ten songs with three jokers, or as many as you can in a minute. Needs no music.",
        art: () => GameShelf.pic("flashbulbs", 9, GameShelf.line("poster", 25, "which", "song", "is", "this?")),
        best: best > 0 ? "Best: " + n1(best) : "",
      },
      ...Arcade.IDS.slice(9)
        .map((id, i) => id && id !== "type" && Arcade.list[id] && act(id, i + 9))
        .filter(Boolean),
    ];
  },
  play(n, more) {
    let on = ((window.__prefs || {}).party || 0) === n;
    GameShelf.at = 0;
    setPref(Object.assign({ party: on ? 0 : n }, n === 2 ? { players: 0 } : {}, more));
    Menu.close();
  },
  // one game: large, with its choices, its goals for the song that is on, and the way in
  card(g) {
    let P = window.__prefs || {},
      on = P.party === g.n,
      L = nowInfo(),
      key = L ? songId(L.meta.artist, L.meta.track) : "",
      d = g.id && Arcade.list[g.id],
      had = d && key ? Club.done(g.id, key) : 0;
    return [
      H(
        "button.back77",
        { type: "button", "data-back": 1, onClick: () => ((GameShelf.at = 0), Menu.show()) },
        H("i", { html: '<svg viewBox="0 0 24 24"><path d="M14.5 5.500 8 12l6.500 6.500"/></svg>' }),
        H("span", {}, "All games"),
      ),
      H(
        "div.big77",
        {},
        H("div.gxa", {}, g.art()),
        H(
          "div",
          {},
          H("h1", {}, g.name),
          H("p", {}, g.d),
          H(
            "div.row4",
            {},
            button(on ? "Leave the game" : g.two ? "Play alone" : "Play", () => GameShelf.play(g.n), !0),
            g.two &&
              !(on && P.players) &&
              button("Play together", () => ((GameShelf.at = 0), setPref({ party: 2, players: 1 }), Menu.close())),
            g.best && H("small", {}, g.best),
          ),
        ),
      ),
      g.set && [H("h2", {}, "Before you start"), g.set()],
      d &&
        key && [
          H("h2", {}, "Goals for " + L.meta.track),
          H(
            "ul.goals77",
            {},
            Club.goals(d, key).map((x, i) => H("li" + (had & (1 << i) ? ".done" : ""), {}, x[0])),
          ),
        ],
    ].flat(9);
  },
};
Menu.pages.Games = () => {
  let P = window.__prefs || {},
    cur = P.party || 0,
    all = GameShelf.list(),
    one = GameShelf.at && all.find((g) => g.n === GameShelf.at),
    day = Club.today(),
    of = all.find((g) => g.id === day.id);
  lookCss();
  if (one) return GameShelf.card(one);
  return [
    H("div.top77", {}, H("h1", {}, "Games"), Club.bar()),
    H("p", {}, "Each one is made from the song that plays: its words, its beat, its instruments."),
    of &&
      H(
        "button.day77" + (day.done ? ".done" : ""),
        { type: "button", onClick: () => ((GameShelf.at = of.n), Menu.show()) },
        H("b", {}, day.done ? "Done for today" : "Challenge of the day"),
        H("span", {}, `${of.name}: ${day.text}`),
        day.done && Club.get().row > 1 && H("em", {}, Club.get().row + " days in a row"),
      ),
    H(
      "div.gxs",
      {},
      all.map((g) =>
        H(
          "button.gx7" + (cur === g.n ? ".on" : ""),
          { type: "button", onClick: () => ((GameShelf.at = g.n), Menu.show()) },
          H("div.gxa", {}, g.art()),
          H("b", {}, g.name),
          H("span", {}, cur === g.n ? "You are playing this one" : g.s || g.d),
          g.best && H("small", {}, g.best),
        ),
      ),
    ),
    H("h2", {}, "While you play"),
    PrefRow(
      "calm",
      "Effects",
      "Calm leaves out what shakes, flashes, turns the picture or gets in front. Always calm does it in the show, too.",
    ),
    settingRow(
      "Finish the lyric",
      "No game, just for fun: now and then a word is missing and the room shouts it.",
      segments(["Off", "On"], cur === 1 ? 1 : 0, (i) => setPref({ party: i })),
    ),
    settingRow(
      "Your own words",
      "Type anything and the show performs it.",
      button("Type something", () => (Menu.close(), setTimeout(() => window.__lyr && window.__lyr.extra.typing(), 200))),
    ),
  ];
};
