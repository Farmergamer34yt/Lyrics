// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Page: Players
// ----- where the music comes from. The page is the same on every system; only the way to a player is another one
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
          { type: "button", title: "Play it again", onClick: () => (Menu.close(), Past.play(e)) },
          coverBox(e.c),
          H("span", {}, H("b", {}, e.t), H("em", {}, e.a)),
        ),
      ),
    );
// ----- one service: what it does right now, and what can be done with it
var ServiceCard = {
  // the way to it: "native" (the system tells us about every player), "apple" (an app is asked by name), "site" (a tab is asked)
  // or "tab" (a browser: the page hears a tab that is shared with it)
  way: (k) => (Sys.can.web ? "tab" : Sys.can.apps ? (k === "spotify" || k === "music" ? "apple" : "site") : "native"),
  runs: (k) => Links.runs.find((r) => r.app === k && r.playing) || Links.runs.find((r) => r.app === k),
  // [what to say, how it looks]
  say(k) {
    let s = Services[k],
      is = Links.is(k),
      way = ServiceCard.way(k);
    if (way === "apple") {
      let st = Apps[k].state;
      if (st === "missing" && Webs.on && is === "web") return ServiceCard.site(k);
      if (st === "missing") return [k === "music" ? "The app is not installed" : "The app is not installed. The web player works too.", ""];
      return playerState[k][st] || playerState[k][""];
    }
    if (way === "site") return ServiceCard.site(k);
    if (way === "tab") {
      let L = Browser.own().live();
      return L && L.kind === "tab" && ServiceCard.tab === k
        ? ["Listening to its tab", "ok"]
        : is
          ? ["Open in another tab? Then let Lyrics hear it.", ""]
          : ["Its web player, in another tab of this browser", ""];
    }
    let r = ServiceCard.runs(k);
    if (r && r.playing) return [`Playing ${r.title || "now"}` + (r.browser ? " in the browser" : ""), "ok"];
    if (r) return [is ? "Linked and open" : "Open. Press play and it shows up here.", is ? "ok" : ""];
    if (is === "web") return ["Linked. Press play in its web player.", "ok"];
    if (is) return ["Linked", "ok"];
    return [Links.has.includes(k) ? "Installed" : s.own ? "Not installed. The web player works too." : "Plays in your browser", ""];
  },
  site(k) {
    let here = Webs.on && Webs.state && serviceAt(Webs.state.u) === k;
    if (Links.is(k) !== "web") return here && !Links.only ? [`Playing ${Webs.state.t}`, "ok"] : ["Its web player, in your browser", ""];
    let [t, c] = webState();
    return c === "bad" || here ? [t, c] : ["Linked. Press play in its web player.", "ok"];
  },
  buttons(k, draw) {
    let s = Services[k],
      is = Links.is(k),
      way = ServiceCard.way(k),
      un = () => button("Unlink", () => ServiceCard.unlink(k, draw)),
      busy = (text, f) => async (e) => {
        let b = e.currentTarget;
        ((b.disabled = !0), (b.textContent = text));
        await f();
        draw();
      };
    if (way === "apple" && !(Apps[k].state === "missing" && is !== "app")) {
      let b = linkButton(k, () => (Apps[k].state === "ok" && Links.set(k, "app"), draw()));
      return [b, is && Apps[k].state === "ok" && un()];
    }
    if (way === "apple" || way === "site")
      return is === "web"
        ? [
            webState()[1] === "bad"
              ? button(
                  "Check again",
                  busy("Looking\u2026", () => Webs.look()),
                  !0,
                )
              : button("Open", () => Sys.open(s.web)),
            un(),
          ]
        : button(
            "Link",
            busy("Asking the system\u2026", async () => {
              (Links.set(k, "web"), (Webs.on = !0));
              await Webs.look();
              // nothing open yet: the web player comes up, and the next look finds it
              webState()[1] !== "bad" && !(Webs.state && serviceAt(Webs.state.u) === k) && Sys.open(s.web);
            }),
          );
    if (way === "tab") {
      let L = Browser.own().live();
      if (L && L.kind === "tab" && ServiceCard.tab === k) return button("Stop", () => (Browser.own().stop(), draw()));
      return [
        is && Browser.canTab() && button("Listen to it", () => ((ServiceCard.tab = k), Browser.listen("tab")), !0),
        button(is ? "Open again" : "Open and link", () => (Links.set(k, "web"), Sys.open(s.web), draw()), !is),
        is && un(),
      ];
    }
    let r = ServiceCard.runs(k);
    if (is)
      return [
        !r &&
          button(
            "Open",
            busy("Opening\u2026", () => Links.open(k)),
          ),
        un(),
      ];
    return button(
      r || !Links.has.includes(k) ? "Link" : "Open and link",
      busy("Linking\u2026", async () => {
        let how = r ? (r.browser ? "web" : "app") : await Links.open(k);
        Links.set(k, how);
        toast(r ? `${s.n} is linked` : `${s.n} is linked. Press play there`);
        for (let i = 0; !r && i < 8 && !ServiceCard.runs(k); i++)
          (await new Promise((f) => setTimeout(f, 900)), await Links.look(), draw());
      }),
      !0,
    );
  },
  unlink(k, draw) {
    Links.set(k, null);
    // (the browser is only asked as long as somebody wants something from it)
    if (Sys.can.tabs && !Object.values(Links.all()).includes("web")) Webs.on = !1;
    draw();
  },
  row(k, draw) {
    let [t, c] = ServiceCard.say(k);
    return H(
      "div.pl4",
      {},
      H("div.ic" + (Links.is(k) ? ".linked9" : ""), { "aria-hidden": "true" }, Services[k].n[0]),
      H("div", {}, H("b", {}, Services[k].n), H("span" + (c ? "." + c : ""), {}, t)),
      H("div.row4", {}, ServiceCard.buttons(k, draw)),
    );
  },
};
// ----- accounts: music on another device
var AccountCard = {
  open: "",
  row(k, draw) {
    let A = Accounts,
      p = A.player(k),
      is = A.is(k),
      s = p && p.state,
      t = !is
        ? A.list[k].d
        : A.lost(k)
          ? "Spotify wants you to sign in again."
          : p && p.err
            ? p.err
            : s
              ? `Playing ${s.t}` + (p.device ? ` on ${p.device}` : "")
              : "Linked" + (A.who(k) ? ` to ${A.who(k)}` : "") + ". Nothing is playing.",
      open = AccountCard.open === k,
      show = (v) => ((AccountCard.open = v), draw());
    return H(
      "div.pl4",
      {},
      H("div.ic" + (is ? ".linked9" : ""), { "aria-hidden": "true" }, A.list[k].n[0]),
      H(
        "div",
        {},
        H("b", {}, A.list[k].n + (k === "spotify" ? " account" : "")),
        H("span" + (is ? (A.lost(k) || (p && p.err) ? ".bad" : ".ok") : ""), {}, t),
      ),
      H(
        "div.row4",
        {},
        is && A.lost(k) && button("Sign in again", () => AccountCard.go(A.id(), draw), !0),
        is ? button("Unlink", () => (A.remove(k), draw())) : button(open ? "Close" : "Link", () => show(open ? "" : k), !open),
      ),
      open && !is ? H("div.how9", {}, AccountCard[k](draw)) : "",
    );
  },
  async go(id, draw) {
    try {
      let r = await Accounts.connect(id, () => (toast("Say yes on the page of Spotify"), (AccountCard.waits = !0), draw()));
      r && ((AccountCard.open = ""), toast("Spotify is linked"));
    } catch (e) {
      toast(e.message);
    }
    AccountCard.waits = !1;
    draw();
  },
  field: (label, p) =>
    H("input", Object.assign({ type: "text", "aria-label": label, placeholder: label, autocomplete: "off", spellcheck: !1 }, p)),
  spotify(draw) {
    let to = Accounts.back();
    if (!to) return H("p", {}, "This works when Lyrics was opened from the web, not from a file.");
    let id = AccountCard.field("Client ID", { value: AccountCard.id || "", onInput: () => (AccountCard.id = id.value) }),
      addr = AccountCard.field("The address of that page"),
      link = () => AccountCard.go(id.value, draw);
    id.addEventListener("keydown", (e) => e.key === "Enter" && link());
    return [
      H(
        "p",
        {},
        "Only for music on another device. For Spotify on this computer you don\u2019t need it. Spotify asks everybody for an ID of their own, and it gives them to people with Premium.",
      ),
      H(
        "ol",
        {},
        H(
          "li",
          {},
          "Open the page for apps at Spotify and sign in. ",
          button("Open the page", () => Sys.open("https://developer.spotify.com/dashboard")),
        ),
        H("li", {}, "Choose Create app. Name and description can be anything."),
        H(
          "li",
          {},
          "Put this address into Redirect URIs and choose Add: ",
          H("code", {}, to),
          " ",
          button("Copy", () =>
            Sys.copy(to).then(
              () => toast("Copied"),
              () => toast("Mark the address and copy it"),
            ),
          ),
        ),
        H("li", {}, "Tick Web API, agree, and save."),
        H("li", {}, "Copy the Client ID from that page, paste it here and choose Link.", H("div.row4", {}, id, button("Link", link, !0))),
      ),
      AccountCard.waits
        ? H(
            "p",
            {},
            "Waiting for the page of Spotify. If it says yes and then cannot be opened, copy the whole address from the top of that page and paste it here:",
            H(
              "span.row4",
              {},
              addr,
              button("Use it", () =>
                Accounts.finish(addr.value).then(
                  () => ((AccountCard.open = ""), (AccountCard.waits = !1), Sys.door("close"), toast("Spotify is linked"), draw()),
                  (e) => toast(e.message),
                ),
              ),
            ),
          )
        : "",
    ];
  },
  named(k, draw, text, key) {
    let user = AccountCard.field("Your user name"),
      code = key && AccountCard.field("API key"),
      go = async (e) => {
        try {
          await Accounts.add(k, { user: user.value, key: code ? code.value : "" });
          ((AccountCard.open = ""), toast(Accounts.list[k].n + " is linked"), draw());
        } catch (e) {
          toast(/JSON|fetch|network/i.test(e.message) ? "There was no answer. Try again" : e.message);
        }
      };
    [user, code].forEach((f) => f && f.addEventListener("keydown", (e) => e.key === "Enter" && go()));
    return [text, H("div.row4", {}, user, code, button("Link", go, !0))];
  },
  lastfm: (draw) =>
    AccountCard.named(
      "lastfm",
      draw,
      H(
        "p",
        {},
        "It says which song plays, but not where in the song you are. The words start when the song turns up; the K key puts the next line in place. The key is free: any name will do on that page. ",
        button("Get a key", () => Sys.open("https://www.last.fm/api/account/create")),
      ),
      !0,
    ),
  listenbrainz: (draw) =>
    AccountCard.named(
      "listenbrainz",
      draw,
      H(
        "p",
        {},
        "It says which song plays, but not where in the song you are. The words start when the song turns up; the K key puts the next line in place. Your user name is enough, and no key is needed.",
      ),
    ),
};
Menu.pages.Players = () => {
  let first = ["spotify", "music", "ytmusic"],
    order = () => {
      let l = Object.keys(Services),
        near = (k) => (Links.is(k) ? 0 : ServiceCard.runs(k) ? 1 : first.includes(k) ? 2 : Links.has.includes(k) ? 3 : 4);
      return l.map((k, i) => [near(k), i, k]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    },
    top = H("div"),
    list = H("div"),
    who = H("div"),
    far = H("div"),
    lists = H("div"),
    alive = () => Menu.isOpen && Menu.page === "Players",
    draw = () => {
      if (!alive()) return;
      // (not while somebody types)
      let typing = far.contains(document.activeElement) && document.activeElement.tagName === "INPUT",
        L = nowInfo(),
        from = !L
          ? ""
          : Source.kind === "web" && Webs.state
            ? siteName(Webs.state.u)
            : Source.kind === "mod" && Source.mod
              ? Source.mod.name + (Source.mod.device ? ` on ${Source.mod.device}` : "")
              : Source.kind === "demo"
                ? ""
                : Sys.from
                  ? Sys.from.name
                  : Sys.can.apps
                    ? Services[window.__player === "music" ? "music" : "spotify"].n
                    : "",
        all = order(),
        some = all.filter((x) => x[0] < 4 || Links.more).map((x) => x[2]),
        rest = all.length - some.length,
        // what plays here and is none of the services
        other = Links.runs.filter((r) => !Services[r.app]);
      top.replaceChildren(
        H(
          "div.pl4.now9",
          {},
          coverBox(L && L.meta.art),
          H(
            "div",
            {},
            H("b", {}, L ? L.meta.track : "Nothing is playing"),
            H(
              "span" + (L ? ".ok" : ""),
              {},
              L ? L.meta.artist + (from ? `, in ${from}` : "") : "Press play in a linked player, or link one below.",
            ),
          ),
          H("div"),
        ),
      );
      list.replaceChildren(
        ...some.map((k) => ServiceCard.row(k, draw)),
        other.length
          ? H(
              "div.pl4",
              {},
              H("div.ic", { "aria-hidden": "true" }, "+"),
              H(
                "div",
                {},
                H("b", {}, "Other players"),
                H(
                  "span",
                  {},
                  other.map((r) => r.name + (r.playing ? " (playing)" : "")).join(", ") +
                    (Links.only ? ". Not followed." : ". Followed, too."),
                ),
              ),
              H("div"),
            )
          : "",
        rest
          ? H(
              "div.row4",
              { style: { margin: "14px 0" } },
              button(`${rest} more services`, () => ((Links.more = !0), draw())),
            )
          : "",
      );
      who.replaceChildren(
        Sys.can.web
          ? ""
          : settingRow(
              "Which players count?",
              Object.keys(Links.all()).length
                ? "Linked players always come first when several play at once."
                : "Link a player first. Then the show can follow it alone.",
              segments(["Every player", "Only linked ones"], Links.only ? 1 : 0, (i) => {
                if (i && !Object.keys(Links.all()).length) return (toast("Link a player first"), draw());
                ((Links.only = !!i), draw());
              }),
            ),
      );
      typing || far.replaceChildren(...Object.keys(Accounts.list).map((k) => AccountCard.row(k, draw)));
    },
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
    },
    shelf = (title, l, play) =>
      H(
        "div",
        {},
        H("h2", {}, title),
        H(
          "div.row4",
          {},
          l.slice(0, 40).map((x) => button(x.n, () => (play(x), Menu.close(), toast("Playing " + x.n)))),
        ),
      ),
    look = () => (Sys.can.web || Sys.can.apps ? Promise.resolve() : Links.look().then(draw, () => {}));
  draw();
  if (Sys.can.apps)
    ["spotify", "music"].forEach((k) =>
      Apps.check(k).then(
        (s) => (
          draw(),
          k === "music" &&
            s === "ok" &&
            Apps.playlists().then(
              (l) =>
                l.length &&
                alive() &&
                lists.append(
                  shelf(
                    "Your Apple Music playlists",
                    l.map((n) => ({ n })),
                    (x) => Apps.playlist(x.n),
                  ),
                ),
            )
        ),
      ),
    );
  look();
  Accounts.is("spotify") &&
    Accounts.playlists().then(
      (l) =>
        l.length && alive() && lists.prepend(shelf("Your Spotify playlists", l, (x) => Accounts.play(x.u).catch((e) => toast(e.message)))),
      () => {},
    );
  let iv = setInterval(look, 4000);
  window.addEventListener("players", draw);
  Menu.leave = () => (clearInterval(iv), window.removeEventListener("players", draw));
  let old = pastRow(12);
  return [
    H("h1", {}, "Players"),
    H(
      "p",
      {},
      Sys.can.web
        ? "Play your own files, or let Lyrics hear another tab. With an account it also knows which song it is."
        : "Link the services you use. You stay signed in where you already are, so Lyrics never needs a password.",
    ),
    Droid.deaf() && Droid.card(),
    top,
    Browser.own() && Browser.rows(),
    H("h2", {}, "Your services"),
    list,
    who,
    Browser.follow() && Browser.listening(),
    H("h2", {}, "Music on another device"),
    H("p", {}, "On your phone, a TV or a speaker? One of these accounts tells Lyrics what plays there."),
    far,
    Browser.own() && Browser.songs(),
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
