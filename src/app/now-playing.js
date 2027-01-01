// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Page: Now playing
// a large button with a picture, a name and a line about it
var quickTile = (icon, name, text, go, pk) =>
  H(
    "button.tile77" + (pk ? ".pk" : ""),
    { type: "button", onClick: go },
    H("i", { html: menuIcon(icon) }),
    H("span", {}, H("b", {}, name), text && H("small", {}, text)),
  );
// ----- the song that is on: its moods, its genre, its words and their timing
Menu.pages["Now playing"] = () => {
  let L = nowInfo();
  if (!L)
    return [
      H("h1", {}, "Nothing is playing"),
      H(
        "p",
        {},
        Browser.own()
          ? "Choose a song file, or let the app listen to another tab or to the room."
          : "Press play in Spotify, Apple Music or a player in your browser. The words appear here by themselves.",
      ),
      H(
        "div.row4",
        {},
        button(Browser.own() ? "Choose music" : "See my players", () => Menu.open("Players"), !0),
        button("Play the demo", () => (Demo.start(), Menu.close())),
        button("Play the K-pop demo", () => (Demo.start("kpop"), Menu.close())),
      ),
    ];
  let m = L.meta,
    P = L.plan || {},
    S = P.sections || [],
    T = L.lines || [],
    dur = L.dur || (T.length ? T[T.length - 1].t + 8 : 60),
    bar = H("div.ch4", {
      title: "Click to go there",
      onClick: (e) => {
        let r = bar.getBoundingClientRect();
        L.seek && L.seek(((e.clientX - r.left) / r.width) * dur);
      },
    }),
    names = H("div.cn4"),
    t0 = (i) => (S[i] ? T[S[i].start].t : dur),
    last = "";
  S.forEach((s, i) => {
    let a = i ? t0(i) : 0,
      b = t0(i + 1),
      col = (MoodInk[s.mood] || MoodInk[moodFamily(s.mood)] || MoodInk.chill)[0];
    bar.append(
      H("i", {
        title: moodText(s.mood),
        style: {
          width: `calc(${((b - a) / dur) * 100}% - 2px)`,
          height: Math.round((s.gap ? 0.22 : 0.34 + 0.62 * (P.energy ? castE(P, s) : 0.5)) * 100) + "%",
          background: `linear-gradient(${col[0]}, ${col[1]})`,
        },
      }),
    );
    s.mood !== last && names.append(H("span", { style: { left: (a / dur) * 100 + "%", color: col[0] } }, moodText(s.mood)));
    last = s.mood;
  });
  let head4 = H("u"),
    g = L.genre || {},
    say =
      {
        you: "you chose it",
        store: "from the music store",
        words: "guessed from the words",
        demo: "written for the demo",
        all: "set for all songs",
        off: "switched off",
      }[g.by] || "",
    src = { own: "your own file", script: "your own lyrics script", lrclib: "LRCLIB, an open library", demo: "written for the demo", mod: "a mod" }[
      LyricFinder.from
    ],
    pick = H(
      "select",
      {
        "aria-label": "Genre",
        onChange: (e) => (GenreFind.choose(m.artist, m.track, e.target.value, wide.checked), setTimeout(Menu.again, 120)),
      },
      H("option", { value: "", selected: g.by !== "you" }, g.g && g.by !== "you" ? `Auto (${Genres[g.g].n})` : "Auto"),
      GenreList.filter((k) => !Genres[k].gone).map((k) => H("option", { value: k, selected: g.by === "you" && g.g === k }, Genres[k].n)),
    ),
    wide = H("input", { type: "checkbox", id: "wide4" }),
    iv = setInterval(() => (head4.style.left = clamp01((L.re || 0) / dur) * 100 + "%"), 200);
  bar.append(head4);
  Menu.leave = () => clearInterval(iv);
  setTimeout(() => {
    if (!Menu.isOpen || Menu.page !== "Now playing") return;
    let end6 = -99;
    [...names.children].forEach((e) => (e.offsetLeft < end6 + 6 ? e.remove() : (end6 = e.offsetLeft + e.offsetWidth)));
    let hold = Menu.body.querySelector(".hold4");
    hold && (hold.append(syncBar), syncBar.classList.add("open"), SYNC.play("strip", !0), SYNC.onState(), syncStrip());
  });
  return [
    H(
      "div.np4",
      {},
      coverBox(m.art),
      H(
        "div",
        {},
        H("b", {}, m.track),
        H("span", {}, m.artist + (Source.kind === "web" && Webs.state ? `, playing on ${siteName(Webs.state.u)}` : "")),
      ),
    ),
    H(
      "div.quick77",
      {},
      T.length > 0 && quickTile("Words", "All the words", "Read along, or go to a line", () => (Menu.close(), WholeText.open())),
      T.length > 0 && quickTile("Styles", "Picture of a line", "A small poster to keep or send", LineCard.open),
      quickTile("Lucky", "Surprise me", "Another look, right away", () => (Menu.close(), L.surprise && L.surprise())),
      quickTile("Games", "Play a game", "With this song", () => ((Menu.page = "Games"), Menu.show())),
    ),
    H("h2", {}, "Words"),
    settingRow(
      T.length ? "Words found" : "No words found",
      src ? (LyricFinder.from === "demo" ? capital(src) : "From " + src) : null,
      H(
        "div.row4",
        {},
        button("Look for other lyrics", () => (SYNC.find(), toast("Looking for other lyrics"))),
      ),
    ),
    WordsFile.row(),
    T.length > 0 && [H("h2", {}, "Timing"), H("div.hold4")],
    S.length > 0 && [
      H("h2", {}, "The mood through the song"),
      bar,
      names,
      H(
        "p",
        { style: { marginTop: "16px" } },
        Ear.known
          ? "Learned from the words and from listening to this song before."
          : "Read from the words. The first time a song plays, the app also listens, and next time it knows every turn.",
      ),
    ],
    (() => {
      let W = L.ways || [],
        seen = [];
      W.forEach((q, i) => q && (!i || W[i - 1] !== q) && !seen.some((z) => z.from === q.from) && seen.push(q));
      return (
        seen.length > 0 && [
          H("h2", {}, "Themes in this song"),
          seen.length > 1 && seen.every((q) => q.k === seen[0].k)
            ? H("p", {}, Ways.list[seen[0].k].n + ", all the way through.")
            : H(
                "div.chips6",
                {},
                seen.map((q) =>
                  H(
                    "button",
                    { type: "button", title: "Go there", onClick: () => (L.seek && L.seek(Math.max(0, T[q.from].t - 0.6)), Menu.close()) },
                    H("small", {}, `${Math.floor(T[q.from].t / 60)}:${String(Math.floor(T[q.from].t) % 60).padStart(2, "0")}`),
                    Ways.list[q.k].n,
                  ),
                ),
              ),
          H(
            "div.row4",
            {},
            button("Other themes for this song", () => (L.rollWays && L.rollWays(), setTimeout(Menu.again, 90))),
            button("See all themes", () => ((Menu.tab = "Themes"), Menu.open("Styles"))),
          ),
        ]
      );
    })(),
    H("h2", {}, "Kind of music"),
    settingRow(
      g.g ? Genres[g.g].n : "Not known yet",
      say && capital(say),
      H(
        "div.row4",
        {},
        H(
          "label",
          { htmlFor: "wide4", style: { display: "flex", gap: "8px", fontSize: "13.5px", alignItems: "center" } },
          wide,
          "For everything by this artist",
        ),
        pick,
      ),
    ),
  ];
};
