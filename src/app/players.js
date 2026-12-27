// Page: Players
// ----- where the music comes from
var playerState = {
  spotify: {
    missing: ["Not installed. The browser player works too.", ""],
    closed: ["Not open", ""],
    ask: ["Open, not linked yet", ""],
    no: ["The system did not allow it. Switch Spotify on for Lyrics in the Automation settings.", "bad"],
    ok: ["Linked. Whatever you play shows up here.", "ok"],
    "": ["Checking\u2026", ""],
  },
  music: {
    dumb: ["Plays, but the system does not say which song. The newest system update fixes this.", "bad"],
    missing: ["Not installed", ""],
    closed: ["Not open", ""],
    ask: ["Open, not linked yet", ""],
    no: ["The system did not allow it. Switch Music on for Lyrics in the Automation settings.", "bad"],
    ok: ["Linked. Whatever you play shows up here.", "ok"],
    "": ["Checking\u2026", ""],
  },
};
var linkButton = (k, done) => {
  let a = Apps[k],
    go = async (e, fn, t) => {
      let b = e.currentTarget;
      ((b.disabled = !0), (b.textContent = t));
      await fn();
      done();
    };
  return a.state === "closed"
    ? button("Open and link", (e) => go(e, () => Apps.open(k), "Opening\u2026"), !0)
    : a.state === "ask" || a.state === "no"
      ? H(
          "div.row4",
          {},
          a.state === "no" && button("Open the settings", () => Sys.allow()),
          button(a.state === "no" ? "Try again" : "Link", (e) => go(e, () => Apps.check(k, !0), "Asking the system\u2026"), !0),
        )
      : a.state === "ok"
        ? button("Open", () => Sys.openApp(k))
        : a.state === "missing" && k === "spotify"
          ? button("Get Spotify", () => Sys.open("https://www.spotify.com/download/"))
          : null;
};
var webState = () => {
  if (!Webs.on)
    return [
      "YouTube Music, YouTube, SoundCloud, Spotify, TIDAL, Deezer, Amazon Music, Apple Music, Pandora, Bandcamp and Qobuz in Chrome, Safari, Arc, Edge, Brave, Vivaldi or Opera.",
      "",
    ];
  let s = Webs.state,
    v = Webs.status;
  if (s) return [`Linked to ${siteName(s.u)} in ${s.b}`, "ok"];
  let off = Object.keys(v).find((b) => v[b] === "off");
  if (off)
    return [
      off === "Safari"
        ? "One switch is missing in Safari: Settings, Advanced, Show features for web developers. Then Developer, Allow JavaScript from Apple Events."
        : `One switch is missing in ${off}: in its menu bar choose ${off === "Vivaldi" ? "Tools" : "View"}, Developer, Allow JavaScript from Apple Events.`,
      "bad",
    ];
  if (Object.values(v).includes("no"))
    return ["The system did not allow it. Switch your browser on for Lyrics in the Automation settings.", "bad"];
  return ["Linked. Play something on a music site and it shows up here.", "ok"];
};
var pastRow = (n) =>
  Past.list()
    .slice(0, n)
    .map((e) =>
      H(
        "li",
        {},
        H(
          "button",
          { type: "button", title: "Play it again", onClick: () => (Past.play(e), Menu.close(), toast("Playing " + e.t)) },
          coverBox(e.c),
          H("span", {}, H("b", {}, e.t), H("em", {}, e.a)),
        ),
      ),
    );
Menu.pages.Players = () => {
  if (Browser.own()) return Browser.page();
  if (Browser.follow()) return Browser.followPage();
  let draw = () => {
      if (!Menu.isOpen || Menu.page !== "Players") return;
      ["spotify", "music"].forEach((k) => {
        let [t, c] = playerState[k][Apps[k].state] || playerState[k][""];
        rows[k].replaceChildren(
          H("div.ic", {}, k === "spotify" ? "S" : "M"),
          H("div", {}, H("b", {}, Apps[k].n), H("span" + (c ? "." + c : ""), {}, t)),
          H("div", {}, linkButton(k, draw)),
        );
      });
      let [t, c] = webState();
      rows.web.replaceChildren(
        H("div.ic", {}, "W"),
        H("div", {}, H("b", {}, "Players in the browser"), H("span" + (c ? "." + c : ""), {}, t)),
        H(
          "div",
          {},
          Webs.on
            ? H(
                "div.row4",
                {},
                c === "bad" && button("Check again", () => Webs.look().then(draw), !0),
                button("Unlink", () => ((Webs.on = !1), draw())),
              )
            : button(
                "Link",
                async (e) => {
                  let b = e.currentTarget;
                  ((b.disabled = !0), (b.textContent = "Asking the system\u2026"), (Webs.on = !0));
                  await Webs.look();
                  draw();
                },
                !0,
              ),
        ),
      );
    },
    rows = { spotify: H("div.pl4"), music: H("div.pl4"), web: H("div.pl4") },
    lists = H("div"),
    links = Store("lyr_links") || [],
    field = H("input", {
      type: "text",
      placeholder: "Paste a Spotify playlist, album or song link",
      "aria-label": "Spotify link",
      onKeyDown: (e) => e.key === "Enter" && add(),
    }),
    add = async () => {
      let l = Apps.link(field.value);
      if (!l) return toast("That is not a Spotify link. In Spotify choose Share, Copy link");
      let name = capital(l.kind);
      try {
        name = JSON.parse(await Sys.get("https://open.spotify.com/oembed", { url: l.uri }, 6)).title || name;
      } catch {}
      Store("lyr_links", [{ n: name, u: l.uri, k: l.kind }].concat(links.filter((x) => x.u !== l.uri)).slice(0, 24));
      toast(name + " is saved");
      Menu.again();
    };
  draw();
  ["spotify", "music"].forEach((k) =>
    Apps.check(k).then(
      (s) => (
        draw(),
        k === "music" &&
          s === "ok" &&
          Apps.playlists().then(
            (l) =>
              l.length &&
              Menu.page === "Players" &&
              lists.replaceChildren(
                H("h2", {}, "Your Apple Music playlists"),
                H(
                  "div.row4",
                  {},
                  l.slice(0, 40).map((n) => button(n, () => (Apps.playlist(n), Menu.close(), toast("Playing " + n)))),
                ),
              ),
          )
      ),
    ),
  );
  let on = () => draw();
  window.addEventListener("players", on);
  Menu.leave = () => window.removeEventListener("players", on);
  let old = pastRow(12);
  return [
    H("h1", {}, "Players"),
    H("p", {}, "You stay signed in where you already are. The app follows what your own players play, so it never needs a password."),
    rows.spotify,
    rows.music,
    rows.web,
    H("h2", {}, "Your Spotify links"),
    H("div.row4", { style: { marginBottom: "12px" } }, field, button("Save", add)),
    links.length > 0 &&
      H(
        "div.row4",
        {},
        links.map((l) =>
          button(l.n, () => (Apps.playLink(l.u), Menu.close(), toast("Playing " + l.n)), !1, {
            title: "Play. Right-click removes it",
            onContextMenu: (e) => (
              e.preventDefault(),
              Store(
                "lyr_links",
                links.filter((x) => x.u !== l.u),
              ),
              Menu.again()
            ),
          }),
        ),
      ),
    lists,
    old.length > 0 && [
      H("h2", {}, "Shown before"),
      H("ul.lst4", { style: { gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))" } }, old),
    ],
  ];
};
