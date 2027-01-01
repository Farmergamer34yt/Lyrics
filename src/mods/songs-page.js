// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Page: Songs. The song that plays, everything people made for songs, and how to hand a song to a friend
Object.assign(Songs, {
  me: (v) =>
    v === undefined
      ? Store("lyr_me") || (((Store("lyr_fest_who") || { list: [] }).list || [])[0] || {}).name || ""
      : Store("lyr_me", Names.clean(v, 24)),
  now() {
    let L = nowInfo();
    return L && L.meta && L.meta.track
      ? {
          title: L.meta.track,
          artist: L.meta.artist,
          cover: L.meta.art || "",
          length: Math.round(L.dur || 0),
          key: L.meta.artist + " - " + L.meta.track,
        }
      : null;
  },
  // the pack of one's own for a song: a small mod with a song.json
  own: (t, a) => Songs.list.find((q) => q.mine && Songs.is(q, t, a)),
  async keep(s, patch, files = {}) {
    let q = Songs.own(s.title, s.artist),
      m = q && q.m,
      id = m ? m.id : Mods.free("song-" + s.title),
      J = {};
    if (m)
      try {
        J = Loose.parse(m.text((q.dir ? q.dir + "/" : "") + "song.json") || "{}");
      } catch {}
    J = Object.assign({ title: s.title, artist: s.artist, length: s.length || undefined }, J, patch);
    for (let k in J) J[k] == null && delete J[k];
    let dir = q && q.dir ? q.dir + "/" : "",
      out = { [dir + "song.json"]: JSON.stringify(J, null, 2) + "\n" };
    for (let p in files) out[dir + p] = files[p];
    if (!m) {
      out["mod.json"] =
        JSON.stringify(
          { name: s.title, author: Songs.me() || "Me", version: "1", about: `For ${s.title} by ${s.artist}`, songs: ["."] },
          null,
          2,
        ) + "\n";
      return Mods.born(id, out);
    }
    for (let p in out) await Mods.save(m, p, out[p]);
    return Mods.again(m);
  },
  // where exactly this recording can be found again
  async here() {
    let L = nowInfo(),
      out = {};
    if (!L) return out;
    if (Source.kind === "web" && Webs.state && Webs.state.u) {
      let u = Webs.state.u;
      return Songs.links({ spotify: u, apple: u, youtube: u, soundcloud: u });
    }
    if (Sys.songLink && window.__player !== "music") {
      let u = await Promise.resolve(Sys.songLink()).catch(() => "");
      u && (out = Songs.links({ spotify: u }));
    }
    let p = Past.list().find((x) => x.t === L.meta.track && x.a === L.meta.artist);
    return Object.keys(out).length || !p || !p.u
      ? out
      : Songs.links({ spotify: p.u, apple: p.u, youtube: p.u, soundcloud: p.u, other: p.k === "web" ? p.u : "" });
  },
  // the best score on this song, to be beaten by somebody else
  score(key) {
    let who = Object.assign({ cur: 0 }, Store("lyr_fest_who") || {}),
      o = Store("lyr_fest" + (who.cur ? "_" + who.cur : "")) || {},
      top = null;
    for (let k in o.best || {}) {
      let [a, part, lv] = [k.split("|")[0], ...k.split("|").slice(-2)];
      if (a !== key) continue;
      let b = o.best[k];
      if (!top || b.s > top.score)
        top = {
          score: b.s,
          by: Songs.me() || (who.list ? (who.list.find((p) => p.id === who.cur) || {}).name : ""),
          level: (CHART.LV[parseInt(lv, 10)] || {}).name || "",
          pace: b.g,
        };
      void part;
    }
    return top;
  },
  // where the notes sit in this version of the song
  place(q) {
    let out = H("output", {}),
      auto = button("By ear", () => (Songs.move(q), (Songs.tried = null), show())),
      show = () => {
        let v = Songs.moved(q),
          by = (Songs.moves()[Songs.nameOf(q)] || [])[1];
        out.textContent = Math.abs(v) < 0.005 ? "On time" : `${Math.abs(v).toFixed(2)} s ${v > 0 ? "later" : "earlier"}`;
        auto.style.display = by === "you" ? "" : "none";
      },
      step = (s) => () => (Songs.move(q, Songs.moved(q) + s, "you"), show());
    show();
    return settingRow(
      "Notes of this song",
      "When your version of the song starts at another moment, they find their place by ear. Here you can move them yourself.",
      H("div.row4.step7", {}, button("Earlier", step(-0.05)), out, button("Later", step(0.05)), auto),
    );
  },
  // how the show looks right now, in names
  lookNow() {
    let L = nowInfo(),
      P = window.__prefs || {},
      out = {};
    if (!L) return out;
    let st = Styles[L.style];
    st && (out.background = st.n);
    let lk = L.cast && L.cast.ue && Options.look[P.look || L.cast.ue.looks[0]];
    lk && lk !== "Auto" && (out.lettering = NiceNames[lk.toLowerCase()] || lk);
    let md = Options.mood.find((x) => x.toLowerCase() === moodFamily(L.mood));
    md && (out.mood = md);
    out.colors = L.col.map(
      (c) =>
        "#" +
        c
          .map((v) =>
            Math.round(Math.min(1, Math.max(0, v)) * 255)
              .toString(16)
              .padStart(2, "0"),
          )
          .join(""),
    );
    for (let k of ["size", "speed", "impact"]) P[Names.KEYS[k]] !== 100 && P[Names.KEYS[k]] && (out[k] = P[Names.KEYS[k]]);
    return out;
  },

  // ----- the sheet for sharing a song
  async share(s) {
    let q = Songs.own(s.title, s.artist) || Songs.of(s.title, s.artist, "map"),
      best = Songs.score(s.artist + " - " + s.title),
      links = q && Object.keys(q.links).length ? q.links : await Songs.here(),
      playing = Songs.now() && Songs.is(s, Songs.now().title, Songs.now().artist),
      w = window.__lyr && playing ? SYNC.other(s.artist + " - " + s.title) : "",
      deck = Sys.own && Sys.own.list && Sys.own.list()[Sys.own.at()],
      sound = playing && deck && deck.f && deck.t === s.title ? deck.f : q && q.sound ? q.m.files[q.sound] : null,
      pick = {},
      tick = (k, on, name, help) => {
        pick[k] = on;
        let b = H(
          "button.tk7",
          {
            type: "button",
            role: "checkbox",
            "aria-checked": String(on),
            onClick: () => ((pick[k] = !pick[k]), b.setAttribute("aria-checked", String(pick[k]))),
          },
          H("i"),
          H("span", {}, name, help && H("small", {}, help)),
        );
        return b;
      },
      name = H("input", { type: "text", maxLength: 24, value: Songs.me(), placeholder: "Your name", "aria-label": "Your name" }),
      where = Object.keys(links)[0];
    Packs.show(
      H("h2", {}, "Share " + s.title),
      H(
        "p",
        {},
        "You get one file. Send it any way you like. Whoever opens it with Lyrics gets exactly this song, with everything you tick here.",
      ),
      H(
        "div.tks7",
        {},
        q && q.map
          ? tick("map", !0, "The notes for Hit the beat", q.map.by ? "By " + q.map.by : "")
          : H("p.sm7", {}, "This song has no notes of its own. Your friend gets the ones the app makes, which are the same for everybody."),
        playing || (q && q.look)
          ? tick(
              "look",
              !!(q && q.look),
              "The look",
              q && q.look ? "The one that belongs to this song" : "The way the show looks right now",
            )
          : null,
        w && tick("words", !0, "The words with your timing", "The lyrics you picked for this song"),
        best &&
          tick(
            "best",
            !0,
            `Your best score: ${Math.round(best.score).toLocaleString("en-US")}`,
            "Your friend sees it as the score to beat",
          ),
        sound && tick("sound", !!(q && q.sound), "The sound itself", "Only for music you made or may pass on"),
      ),
      H(
        "p.sm7",
        {},
        where
          ? `Your friend's app opens this recording ${{ spotify: "in Spotify", apple: "in Apple Music", youtube: "on YouTube", soundcloud: "on SoundCloud", other: "on its page" }[where]}.`
          : sound
            ? ""
            : "There is no link to this recording. Your friend's app will look for the title and the artist.",
      ),
      H("label.nm7", {}, H("span", {}, "From"), name),
      H(
        "div.row4",
        {},
        button(
          "Make the file",
          async (e) => {
            let b = e.currentTarget;
            ((b.disabled = !0), (b.textContent = "One moment"));
            Songs.me(name.value);
            let J = {
                title: s.title,
                artist: s.artist,
                length: s.length || undefined,
                by: Songs.me() || undefined,
                links: where ? links : undefined,
              },
              f = {};
            if (pick.map)
              ((J.map = "map.txt"),
                (f["map.txt"] =
                  (q.m.text(Songs.fileOf(q, "map")) || "").replace(/^by:.*$/m, (l) => (q.mine && Songs.me() ? "by: " + Songs.me() : l)) ||
                  MapText.write({
                    title: s.title,
                    artist: s.artist,
                    by: q.map.by,
                    bpm: q.map.bpm,
                    first: q.map.first,
                    levels: q.map.levels,
                  })));
            if (pick.look) {
              let O = q && q.look ? Loose.parse(q.m.text((q.dir ? q.dir + "/" : "") + "song.json")) : null;
              O ? ((J.look = O.look), (J.sections = O.sections)) : (J.look = Songs.lookNow());
            }
            if (pick.words) ((J.words = "words.lrc"), (f["words.lrc"] = w));
            if (pick.best) J.best = Object.assign({}, best, { by: Songs.me() || best.by });
            if (pick.sound) {
              let e = sound.name ? Depot.ext(sound.name) : Depot.ext(q.sound);
              ((J.sound = "song." + (e || "mp3")), (f["song." + (e || "mp3")] = sound));
            }
            if (s.cover && /^(blob|data):/.test(s.cover))
              try {
                let b = await (await fetch(s.cover)).blob(),
                  e = { "image/png": "png", "image/webp": "webp" }[b.type] || "jpg";
                ((J.cover = "cover." + e), (f["cover." + e] = b));
              } catch {}
            f["song.json"] = JSON.stringify(J, null, 2);
            f["mod.json"] = JSON.stringify(
              { name: s.title, author: Songs.me() || "A friend", version: "1", about: `${s.title} by ${s.artist}`, songs: ["."] },
              null,
              2,
            );
            f["pack.json"] = Packs.note("song", s.title, Songs.me());
            try {
              let t = await Packs.give(await Zip.make(f), s.artist + " - " + s.title);
              Packs.close();
              t && toast(t);
            } catch (x) {
              Packs.tell("The file could not be made", x.message || "Please try again.");
            }
          },
          !0,
        ),
        button("Not now", Packs.close),
      ),
    );
  },
  fileOf(q, k) {
    try {
      let J = Loose.parse(q.m.text((q.dir ? q.dir + "/" : "") + "song.json"));
      return q.m.path(J[k], q.dir ? q.dir + "/x" : "");
    } catch {
      return "";
    }
  },
});
Menu.pages.Songs = () => {
  let s = Songs.now(),
    has = s && Songs.of(s.title, s.artist, "map"),
    f = () => Menu.page === "Songs" && Menu.show(!0),
    row = (q) =>
      H(
        "div.sg7",
        {},
        q.cover ? H("img", { src: q.m.url(q.cover), alt: "" }) : H("div.nc7", {}, "\u266a"),
        H(
          "div",
          {},
          H("h3", {}, q.title),
          H("p", {}, [q.artist, q.by && !q.mine && "from " + q.by].filter(Boolean).join(", ")),
          H(
            "small",
            {},
            [
              q.map &&
                `Notes for ${Object.keys(q.map.levels)
                  .map((k) => MapText.LEVELS[k])
                  .join(", ")}`,
              q.look && "Its own look",
              q.words && "Words",
              q.sound && "With sound",
              q.best && `To beat: ${q.best.s.toLocaleString("en-US")}${q.best.by ? " by " + q.best.by : ""}`,
            ]
              .filter(Boolean)
              .join(". "),
          ),
          q.m.errors.length > 0 &&
            H(
              "div.err7",
              {},
              H(
                "div",
                {},
                H("b", {}, q.m.errors[0].file + (q.m.errors[0].line ? ", line " + q.m.errors[0].line : "")),
                " " + q.m.errors[0].text,
              ),
            ),
        ),
        H(
          "div.row4",
          {},
          !(s && Songs.is(q, s.title, s.artist)) &&
            button(
              {
                file: "Play it",
                spotify: "Play it in Spotify",
                apple: "Open in Apple Music",
                youtube: "Open on YouTube",
                soundcloud: "Open on SoundCloud",
                other: "Open the song",
                search: "Look for the song",
              }[Songs.how(q)],
              () => (Menu.close(), Packs.play(q.m)),
              !0,
            ),
          button("Share", () => Songs.share(q)),
          q.map && q.mine && s && Songs.is(q, s.title, s.artist) && button("Edit notes", () => Maker.open()),
          !q.m.builtin &&
            Songs.list.filter((x) => x.m === q.m).length < 2 &&
            Packs.kind(q.m) === "song" &&
            Mods.sure("Delete", "Really delete it?", () => Mods.remove(q.m)),
        ),
      );
  window.addEventListener("mods", f);
  Menu.leave = () => window.removeEventListener("mods", f);
  return [
    H("h1", {}, "Songs"),
    H(
      "p",
      {},
      "Make your own notes for a song, keep a look for it, and hand it to friends as one file. They open it and play exactly the same song.",
    ),
    s
      ? H(
          "div.sg7.now",
          {},
          s.cover ? H("img", { src: s.cover, alt: "" }) : H("div.nc7", {}, "\u266a"),
          H(
            "div",
            {},
            H("h3", {}, s.title),
            H("p", {}, s.artist),
            H("small", {}, has ? `Plays with notes by ${has.map.by || "you"}` : "The app makes its notes from what it hears"),
          ),
          H(
            "div.row4",
            {},
            button(has && has.mine ? "Edit my notes" : "Make my own notes", () => Maker.open(), !0),
            button("Share this song", () => Songs.share(s)),
            button("Keep this look", () =>
              Songs.keep(s, { look: Songs.lookNow() }).then(() => toast("This song looks like this from now on")),
            ),
          ),
        )
      : H("p", {}, "Play a song, and it shows up here."),
    H(
      "div.row4.big7",
      {},
      button("Add a song from a friend", Packs.pick),
      Depot.on.reveal && button("Open the folder", () => Depot.on.reveal("")),
    ),
    Songs.list.length > 0 && H("h2", {}, "Songs with something of their own"),
    Songs.list
      .slice()
      .sort((a, b) => b.at - a.at)
      .map(row),
    Numbers.section(),
    H("h2", {}, "In the game"),
    settingRow(
      "Notes made by people",
      "When a song has notes that somebody made by hand, Hit the beat uses them.",
      segments(["Use them", "Use the ones of the app"], Store("lyr_mapoff") ? 1 : 0, (i) => (Store("lyr_mapoff", i || null), Songs.rev++)),
    ),
    has && Songs.place(has),
  ];
};
// (the tests in tests/ look inside)
window.__LYRICS_TEST &&
  (window.__in = {
    Demo,
    Gaps,
    NameSong,
    Mods,
    Accounts,
    Links,
    Packs,
    Editor,
    Maker,
    Songs,
    Depot,
    Zip,
    Loose,
    MapText,
    Names,
    ModShow,
    Turns,
    Menu,
    Lock,
    Lrc,
    get Updates() {
      return Updates;
    },
    get Finder() {
      return Finder;
    },
    get WholeText() {
      return WholeText;
    },
    get Backup() {
      return Backup;
    },
    get Awake() {
      return Awake;
    },
    get Nap() {
      return Nap;
    },
    get Touch() {
      return Touch;
    },
    get Numbers() {
      return Numbers;
    },
    get NewYear() {
      return NewYear;
    },
  });
