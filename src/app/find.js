// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Find anything: Ctrl K (or Command K), or the button in the menu. Pages, settings, games, themes, songs from before, and things to do
var Finder = {
  el: null,
  at: 0,
  hits: [],
  // how people also call what is on these pages
  MORE: {
    Show: "background picture effects colors band crowd",
    Words: "text font letters size translate delay early late",
    Graphics: "resolution quality performance speed slow lag stutter fps level potato ultra",
    "K-pop": "korean hangul",
    Sound: "hear listen beat volume microphone",
    Window: "screen monitor start login tray corner",
    Data: "delete reset clear forget storage privacy",
    About: "version update news license credits",
  },
  // capital letters and accents make no difference
  plain: (s) =>
    String(s || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase(),
  // everything there is, as [what it is called, what kind it is, what happens, other words for it]
  all() {
    let L = nowInfo(),
      sh = window.__shellInfo || {},
      P = window.__prefs || {},
      page = (p, tab) => () => (tab && ((Menu.tab5 = tab), 1), Menu.open(p)),
      say = (t) => () => toast(t),
      list = [];
    let put = (name, kind, go, more = "") =>
      name && list.push({ name, kind, go, find: Finder.plain(name + " " + more + " " + kind), top: Finder.plain(name) });
    // ----- things to do
    let act = (n, go, more) => put(n, "Do it", go, more);
    if (L) {
      act(
        L.isPlaying && L.isPlaying() ? "Pause" : "Play",
        () => (L.playpause ? L.playpause() : playerCommand("playpause")),
        "play pause stop music",
      );
      act("Next song", () => playerCommand("next track"), "skip");
      act("Previous song", () => playerCommand("previous track"), "back");
      act("All the words", WholeText.open, "whole text lyrics read list karaoke repeat loop sing");
      act("Look for other lyrics", () => (SYNC.find(), toast("Looking for other lyrics")), "wrong words");
      act("Another theme for this part", () => window.__lyr.nextWay && toast(window.__lyr.nextWay()), "new look");
      act("Surprise me", () => window.__lyr.surprise && window.__lyr.surprise(), "random look shuffle");
      act("Listen to this song again", () => SYNC.again && SYNC.again(), "auto sync timing learn");
    }
    act(
      SYNC.state().auto ? "Switch Auto sync off" : "Switch Auto sync on",
      () => (SYNC.toggle(), toast(SYNC.state().auto ? "Auto sync is on" : "Auto sync is off")),
      "timing",
    );
    act("Full screen", fullScreen, "window big");
    "mini" in sh && act("Small window in a corner", () => setWindow("mini"), "mini player");
    "onTop" in sh && act("Stay on top of other windows", () => setWindow("ontop"), "pin above");
    sh.displays > 1 && act("Move to the next display", () => setWindow("display"), "screen monitor");
    ("recording" in sh || sh.pictures) &&
      act("Take a picture", () => setTimeout(() => setWindow("snapshot"), 350), "snapshot screenshot save");
    "recording" in sh &&
      act(sh.recording ? "Stop recording" : "Record a clip", () => setTimeout(() => setWindow("record"), 350), "video film");
    act("Make a picture of this line", LineCard.open, "card quote share poster image lyrics");
    if (L) {
      WordsFile.KINDS.forEach(([n, k]) => act("Save the words: " + n, () => WordsFile.save(k), "export download lrc srt subtitles text"));
      act("Use my own words for this song", WordsFile.pick, "import lrc srt file lyrics text");
    }
    act("Play the demo", () => Demo.start(), "without music try");
    act("Play the K-pop demo", () => Demo.start("kpop"), "without music try");
    Nap.CHOICES.slice(1).forEach((c, i) =>
      act("Stop the music " + c[0].toLowerCase() + c.slice(1), () => Nap.set(i + 1), "sleep timer pause evening"),
    );
    act("Save everything to a file", Backup.save, "backup export settings scores another computer move");
    act("Bring everything back from a file", Packs.pick, "backup restore import settings scores open pack");
    Updates.found && act(`Get Lyrics ${Updates.found.v}`, Updates.show, "update new version");
    Updates.at && act("Report a problem", Updates.report, "bug issue help");
    Updates.at && act("Open the guide", () => Sys.open(Updates.site), "help documentation website manual");
    // ----- pages and settings
    Menu.el || Menu.build();
    Menu.nav.forEach((b) => put(b.dataset.page, "Page", page(b.dataset.page)));
    for (let tab in SettingsTabs) {
      if (typeof SettingsTabs[tab] !== "function") continue;
      put(tab, "Settings", page("Settings", tab), "page " + (Finder.MORE[tab] || ""));
      rowsIn(SettingsTabs[tab]()).forEach((x) => {
        let small = x.querySelector("small"),
          name = [...x.querySelector("span").childNodes]
            .filter((n) => n.nodeType === 3)
            .map((n) => n.data)
            .join("");
        // (the list of what is new is no setting)
        if (tab === "About" && News.list.concat(News.past).some((n) => n[0] === name)) return;
        put(name, "Settings, " + tab, () => (page("Settings", tab)(), Finder.point(name)), small ? small.textContent : "");
      });
    }
    for (let tab in HelpTabs) put(tab, "Help", () => ((Menu.tab9 = tab), Menu.open("Help")), "how guide");
    // ----- games, themes, songs
    let game = (n, i, more) =>
      put(n, "Game", () => (setPref(Object.assign({ party: i }, i === 2 ? { players: 0 } : {})), Menu.close()), more);
    game("Hit the beat", 2, "notes lanes guitar");
    game("Fill the gaps", 3, "words quiz");
    game("Name that song", 4, "quiz guess");
    Arcade.IDS.forEach((id, i) => id && Arcade.list[id] && game(Arcade.list[id].n, i, "arcade"));
    Object.keys(Ways.ids).forEach((i) => {
      let w = Ways.list[Ways.ids[i]];
      w && put(w.n, "Theme for every song", () => (setPref({ way: +i + 1 }), toast(w.n + " is used for every song now")), w.d);
    });
    P.way && put("Themes back to Auto", "Do it", () => (setPref({ way: 0 }), toast("Back to Auto")));
    Past.list().forEach((e) => put(e.t, "Play again: " + e.a, () => Past.play(e), "song"));
    Songs.list.forEach((q) => put(q.title, "Your song: " + (q.artist || ""), () => Songs.play(q), "song"));
    return list;
  },
  // the better the place where the words are found, the higher up
  search(q, all) {
    let w = Finder.plain(q).split(/\s+/).filter(Boolean);
    if (!w.length) return all.filter((x) => x.kind === "Do it").slice(0, 8);
    let start = (t, x) => t.startsWith(x) || t.includes(" " + x);
    return all
      .map((x, i) => {
        if (!w.every((y) => x.find.includes(y))) return null;
        let s = w.reduce(
          (n, y) => n + (x.top.startsWith(y) ? 6 : start(x.top, y) ? 4 : x.top.includes(y) ? 2 : start(x.find, y) ? 1 : 0),
          0,
        );
        return { x, i, s: s + (x.top === w.join(" ") ? 5 : 0) + (x.kind === "Do it" ? 0.5 : 0) };
      })
      .filter(Boolean)
      .sort((a, b) => b.s - a.s || a.i - b.i)
      .slice(0, 9)
      .map((o) => o.x);
  },
  // shows where a setting is
  point(name) {
    setTimeout(() => {
      let row = [...Menu.body.querySelectorAll(".set4")].find((x) => x.querySelector("span").textContent.startsWith(name));
      if (!row) return;
      let box = row.closest("details");
      box && (box.open = !0);
      row.scrollIntoView({ block: "center" });
      row.classList.add("here76");
      setTimeout(() => row.classList.remove("here76"), 2200);
      let e = row.querySelector("button, select, input");
      e && e.focus({ preventScroll: !0 });
    }, 60);
  },
  open() {
    let F = Finder;
    if (F.el) return F.close();
    F.back = document.activeElement;
    let all = F.all();
    F.list = H("ul", { role: "listbox", id: "find76" });
    F.box = H("input", {
      type: "search",
      placeholder: "Find a setting, a page, a game, a song",
      "aria-label": "Find anything",
      "aria-controls": "find76",
      autocomplete: "off",
      spellcheck: !1,
      onInput: () => F.draw(F.search(F.box.value, all)),
    });
    F.el = H(
      "div.fd76",
      {
        onMouseDown: (e) => e.target === F.el && F.close(),
        onKeyDown: (e) => {
          e.stopPropagation();
          if (e.key === "Escape") (e.preventDefault(), F.close());
          else if (e.key === "Enter") (e.preventDefault(), F.go(F.at));
          else if (e.key === "ArrowDown" || e.key === "ArrowUp")
            (e.preventDefault(), F.mark((F.at + (e.key === "ArrowDown" ? 1 : -1) + F.hits.length) % (F.hits.length || 1)));
        },
      },
      H("div", { role: "dialog", "aria-modal": "true", "aria-label": "Find anything" }, F.box, F.list),
    );
    document.body.append(F.el);
    F.draw(F.search("", all));
    F.box.focus();
  },
  close() {
    let F = Finder;
    if (!F.el) return;
    F.el.remove();
    F.el = null;
    F.back && F.back.isConnected && F.back !== document.body && F.back.focus({ preventScroll: !0 });
  },
  draw(hits) {
    let F = Finder;
    F.hits = hits;
    F.list.replaceChildren(
      ...(hits.length
        ? hits.map((x, i) =>
            H(
              "li",
              { role: "option", id: "find76-" + i, onMouseMove: () => F.at !== i && F.mark(i), onClick: () => F.go(i) },
              H("b", {}, x.name),
              H("span", {}, x.kind),
            ),
          )
        : [H("li.none", {}, "Nothing is called that. Try one word.")]),
    );
    F.mark(0);
  },
  mark(i) {
    Finder.at = i;
    [...Finder.list.children].forEach((e, q) => {
      e.classList.toggle("cur", q === i && !e.classList.contains("none"));
      e.setAttribute("aria-selected", String(q === i));
    });
    Finder.box.setAttribute("aria-activedescendant", "find76-" + i);
  },
  go(i) {
    let x = Finder.hits[i];
    if (!x) return;
    Finder.back = null;
    Finder.close();
    // (what happens in the show should be seen)
    /^(Do it|Theme|Play again|Your song)/.test(x.kind) && Menu.close();
    x.go();
  },
};
window.addEventListener(
  "keydown",
  (e) => {
    if (e.key.toLowerCase() !== "k" || !(e.metaKey || e.ctrlKey) || e.altKey || e.shiftKey || !showOpen || Packs.box) return;
    (e.preventDefault(), e.stopImmediatePropagation(), Finder.open());
  },
  !0,
);
