// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Pages of the browser version: add music, listen, playlists
// ---------- pages for the version that runs in any browser: where the music comes from ----------
var Browser = {
  own: () => (Sys.can.web ? Sys.own : null),
  err: "",
  // song files, chosen or dropped on the window
  files() {
    let i = H("input", {
      type: "file",
      multiple: true,
      accept: "audio/*,.mp3,.m4a,.flac,.ogg,.opus,.wav,.lrc",
      style: { display: "none" },
      onChange: () => (Browser.take(i.files), i.remove()),
    });
    (document.body.append(i), i.click());
  },
  async take(f) {
    let n = await Browser.own()
        .add(f)
        .catch(() => 0),
      w = Browser.own().info();
    n
      ? (Menu.isOpen && Menu.close(),
        toast(w || (n > 1 ? n + " songs are in the list" : "Playing " + Browser.own().list()[Browser.own().at()].t)))
      : toast(f.length ? "Lyrics saved for the songs with the same name" : "No song file in there");
  },
  async listen(kind) {
    try {
      await Browser.own().open(kind);
      Menu.isOpen && Menu.close();
      // (an account that is linked says by itself which song it is)
      Browser.known() || Browser.ask(true);
    } catch (e) {
      toast(e.message);
    }
  },
  known: () => ModShelf.players.some((p) => p.state && p.state.on),
  row: (name, text, ...b) =>
    H("div.pl4", {}, H("div.ic", {}, name[0]), H("div", {}, H("b", {}, name), H("span", {}, text)), H("div.row4", {}, b)),
  canTab: () => !!(navigator.mediaDevices && navigator.mediaDevices.getDisplayMedia),
  // a small box: what is playing? It looks the song up while you type
  ask(open) {
    let o = Browser.own(),
      L = o.live();
    if (Browser.box)
      (Browser.box.remove(),
        clearInterval(Browser.iv),
        (Browser.box = null),
        (window.__typing = false),
        document.body.classList.remove("asking5"));
    if (!open || !L) return;
    let hits = H("div.hits"),
      say = H("p", { role: "status" }),
      meter = H("i"),
      n = 0,
      pick = (s) => {
        o.name(s);
        (input.remove(),
          hits.remove(),
          row.replaceChildren(
            button("It starts now", () => (o.name(s, true), Browser.ask(false)), true),
            button("Another song", () => Browser.ask(true)),
            button("Stop listening", () => (o.stop(), Browser.ask(false))),
          ));
        window.__typing = false;
        head.textContent = s.t + (s.a ? " by " + s.a : "");
        say.textContent = "Start the song from its beginning. The first sound starts the words.";
      },
      look = async () => {
        let q = input.value.trim(),
          me = ++n;
        if (q.length < 3) return hits.replaceChildren();
        await new Promise((r) => setTimeout(r, 320));
        if (me !== n) return;
        let l = [];
        try {
          l =
            JSON.parse(await Sys.get("https://itunes.apple.com/search", { term: q, media: "music", entity: "song", limit: 6 }, 7))
              .results || [];
        } catch {}
        if (me !== n) return;
        hits.replaceChildren(
          ...l.map((r) =>
            H(
              "button",
              {
                type: "button",
                onClick: () =>
                  pick({
                    t: r.trackName,
                    a: r.artistName,
                    c: String(r.artworkUrl100 || "").replace("100x100", "400x400"),
                    d: (r.trackTimeMillis || 0) / 1000,
                  }),
              },
              coverBox(r.artworkUrl60),
              H(
                "span",
                {},
                H("b", {}, r.trackName),
                H(
                  "em",
                  {},
                  r.artistName +
                    (r.trackTimeMillis
                      ? `, ${Math.floor(r.trackTimeMillis / 60000)}:${String(Math.floor(r.trackTimeMillis / 1000) % 60).padStart(2, "0")}`
                      : ""),
                ),
              ),
            ),
          ),
          H("button.own", { type: "button", onClick: () => own(q) }, `Use \u201c${q}\u201d as it is`),
        );
      },
      own = (q) => {
        let m = /^(.+?)\s+[-\u2013\u2014]\s+(.+)$/.exec(q);
        pick(m ? { a: m[1], t: m[2] } : { a: "", t: q });
      },
      input = H("input", {
        type: "text",
        placeholder: "Artist and song",
        "aria-label": "Artist and song",
        autocomplete: "off",
        spellcheck: "false",
        onInput: look,
        onFocus: () => (window.__typing = true),
        onBlur: () => (window.__typing = false),
        onKeyDown: (e) => (
          e.stopPropagation(),
          e.key === "Enter" && (hits.firstChild ? hits.firstChild.click() : input.value.trim() && own(input.value.trim())),
          e.key === "Escape" && input.blur()
        ),
      }),
      head = H("h2", {}, "What is playing?"),
      row = H(
        "div.row4",
        {},
        button("Stop listening", () => (o.stop(), Browser.ask(false))),
      );
    Browser.box = H("section.ask5", { "aria-label": "What is playing" }, H("div.mt", {}, meter), head, input, hits, say, row);
    (document.body.append(Browser.box), document.body.classList.add("asking5"));
    setTimeout(() => input.focus(), 60);
    let heard = 0;
    Browser.iv = setInterval(() => {
      let l = o.live();
      if (!l) return Browser.ask(false);
      if (l.on) return Browser.ask(false);
      let v = Math.min(1, o.level() * 6);
      meter.style.transform = `scaleX(${v.toFixed(3)})`;
      v > 0.02 && (heard = 1);
      !l.t && (say.textContent = heard ? "" : l.kind === "tab" ? "No sound yet. Play something in the tab you shared." : "No sound yet.");
    }, 120);
  },
  // files, any tab, the room: three ways in that need no service
  rows() {
    let o = Browser.own(),
      l = o.list(),
      L = o.live();
    return [
      Browser.row(
        "Song files",
        l.length ? `${l.length} in the list` : "MP3, M4A, FLAC, OGG or WAV. You can also drop them anywhere in this window.",
        button(l.length ? "Add more" : "Choose files", Browser.files, !l.length),
      ),
      Browser.canTab()
        ? Browser.row(
            "Another tab",
            L && L.kind === "tab"
              ? L.t
                ? "Listening to " + L.t
                : "Listening"
              : "Any site that plays music. Switch on the sound in the window that opens.",
            L && L.kind === "tab"
              ? button("Stop", () => (o.stop(), Menu.again()))
              : button("Listen to a tab", () => ((ServiceCard.tab = ""), Browser.listen("tab"))),
          )
        : Browser.row("Another tab", "This browser cannot share the sound of a tab. Chrome and Edge on a computer can."),
      Browser.row(
        "The room",
        L && L.kind === "mic"
          ? L.t
            ? "Listening to " + L.t
            : "Listening"
          : "The microphone hears speakers, a record player or a phone next to it.",
        L && L.kind === "mic" ? button("Stop", () => (o.stop(), Menu.again())) : button("Use the microphone", () => Browser.listen("mic")),
      ),
      L &&
        H(
          "div.row4",
          { style: { margin: "14px 0" } },
          button("Tell it what is playing", () => (Menu.close(), Browser.ask(true)), true),
        ),
    ];
  },
  songs() {
    let o = Browser.own(),
      l = o.list();
    return [
      l.length > 0 && [
        H("h2", {}, "The list"),
        H(
          "ul.lst4",
          { style: { gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))" } },
          l.map((s, i) =>
            H(
              "li" + (i === o.at() && !o.live() ? ".cur" : ""),
              {},
              H(
                "button",
                { type: "button", onClick: () => (o.start(i), Menu.close()) },
                coverBox(s.c),
                H("span", {}, H("b", {}, s.t), H("em", {}, s.a)),
              ),
            ),
          ),
        ),
      ],
      H("h2", {}, "Words and timing"),
      H(
        "p",
        {},
        "Words come from LRCLIB, an open library. A .lrc file with the same name as the song is used first. Auto sync then listens and puts every line in its place. Nothing is recorded and nothing you play leaves this computer.",
      ),
    ];
  },
  // a shell on another system: the app follows whatever the computer plays
  follow: () => !Sys.can.web && !Sys.can.apps && !Sys.can.tabs,
  listening: () => {
    let o = Sys.pageSound,
      way = Droid.is ? "mic" : "tab";
    return o
      ? settingRow(
          "Listen to the music",
          o.live()
            ? Droid.is
              ? "The phone hears the music through its microphone."
              : "The app hears what this computer plays."
            : Droid.is
              ? "Beats, drops, the band and Auto sync need it. The phone listens through its microphone, so the music has to come out of a speaker. Nothing is recorded."
              : "Beats, drops, the band and Auto sync need it. Only the sound that is playing is used.",
          o.live()
            ? button("Stop", () => (o.stop(), Menu.again()))
            : button(
                "Listen",
                () =>
                  o.open(way).then(
                    () => setTimeout(Menu.again, 200),
                    (e) => toast(e.message),
                  ),
                true,
              ),
        )
      : null;
  },
  followHome: () => {
    let l = Object.keys(Links.all()),
      show = l.concat(["spotify", "music", "ytmusic"].filter((k) => !l.includes(k))).slice(0, 3);
    if (Droid.deaf()) return [Droid.card()];
    return [
      H("h2", {}, "Where do you listen?"),
      show.map((k) =>
        H(
          "div.hm4-p",
          {},
          H("div", {}, H("b", {}, Services[k].n), H("span", {}, Links.is(k) ? "Linked. Press play." : ServiceCard.say(k)[0])),
          Links.is(k) ? button("Open", () => Links.open(k)) : button("Link", () => Menu.open("Players"), !l.length),
        ),
      ),
      H("p.now5", {}, "Any other player works, too. ", H("button", { type: "button", onClick: () => Menu.open("Players") }, "All players")),
      Sys.pageSound &&
        !Sys.pageSound.live() &&
        H(
          "div.hm4-p",
          {},
          H("div", {}, H("b", {}, "Listening is off"), H("span", {}, "Beats, the band and Auto sync need it")),
          button("Listen", () => Sys.pageSound.open(Droid.is ? "mic" : "tab").catch((e) => toast(e.message)), true),
        ),
    ];
  },
  home: () => [
    H("h2", {}, "Where is your music?"),
    H(
      "div.hm4-p",
      {},
      H("div", {}, H("b", {}, "Song files"), H("span", {}, "Choose them or drop them in")),
      button("Choose files", Browser.files, true),
    ),
    Browser.canTab() &&
      H(
        "div.hm4-p",
        {},
        H("div", {}, H("b", {}, "Another tab"), H("span", {}, "Spotify, Apple Music, YouTube Music and more")),
        button("Link", () => Menu.open("Players")),
      ),
    H(
      "div.hm4-p",
      {},
      H("div", {}, H("b", {}, "The room"), H("span", {}, "Through the microphone")),
      button("Listen", () => Browser.listen("mic")),
    ),
  ],
  build() {
    if (Sys.pageSound) Sys.sound5 = Browser.listening;
    // a laptop that runs on its battery keeps the automatic graphics lower
    if (!Sys.can.own && navigator.getBattery)
      navigator.getBattery().then(
        (b) => {
          let f = () => window.__power && window.__power(b.charging);
          (f(), b.addEventListener("chargingchange", f));
        },
        () => {},
      );
    if (!Browser.own()) return;
    let over = (e) =>
      e.dataTransfer && [...e.dataTransfer.types].includes("Files") && (e.preventDefault(), document.body.classList.add("drop5"));
    window.addEventListener("dragover", over);
    window.addEventListener("dragleave", (e) => e.relatedTarget || document.body.classList.remove("drop5"));
    window.addEventListener("drop", (e) => {
      document.body.classList.remove("drop5");
      if (!e.dataTransfer || !e.dataTransfer.files.length) return;
      (e.preventDefault(), Browser.take(e.dataTransfer.files));
    });
    // a song from a tab is over: ask for the next one
    let was = "";
    window.addEventListener("players", () => {
      let L = Browser.own().live(),
        t = L ? L.t : "";
      was && L && !t && !Browser.known() && Browser.ask(true);
      was = t;
    });
    Sys.sound5 = () =>
      settingRow(
        "Where the sound comes from",
        Browser.own().live() ? (Browser.own().live().kind === "mic" ? "The microphone" : "Another tab") : "Your song files",
        button("Change", () => Menu.open("Players")),
      );
  },
};
