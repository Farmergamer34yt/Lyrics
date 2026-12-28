// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// The bar at the bottom
// ----- the bar at the bottom
var Bar = {
  BUSY: ".rm7.lobby, .rm7.paused, .rm7.end, .f5-o.on, .f5-c.on, body.done7 .card7",
  build() {
    // (a button that keeps the focus would answer the space bar a second time)
    let ic = (k, t, f) =>
      H("button", { type: "button", title: t, "aria-label": t, html: ICONS[k], onClick: (e) => (e.currentTarget.blur(), f()) });
    Bar.fillEl = H("i");
    Bar.seek = H(
      "div.bar4-seek",
      {
        title: "Go to a spot in the song",
        onClick: (e) => {
          let L = nowInfo(),
            r = Bar.seek.getBoundingClientRect();
          L && L.dur && L.seek(((e.clientX - r.left) / r.width) * L.dur);
        },
      },
      Bar.fillEl,
    );
    Bar.t = H("b.kf4");
    Bar.a = H("em");
    Bar.pic = H("span.cov4");
    Bar.song = H(
      "button.bar4-song",
      { type: "button", title: "About this song", onClick: (e) => (e.currentTarget.blur(), Menu.open("Now playing")) },
      Bar.pic,
      H("span", {}, Bar.t, Bar.a),
    );
    Bar.pp = ic("pause", "Play or pause (Space)", () =>
      window.__lyr && window.__lyr.playpause ? window.__lyr.playpause() : playerCommand("playpause"),
    );
    Bar.nav = H("div.bar4-nav");
    let full5 =
      Browser.own() &&
      document.documentElement.requestFullscreen &&
      H("button.full5", {
        type: "button",
        title: "Full screen",
        "aria-label": "Full screen",
        html: '<svg viewBox="0 0 24 24"><path d="M4 9V4h5v2H6v3Zm11-5h5v5h-2V6h-3ZM6 15v3h3v2H4v-5Zm12 0h2v5h-5v-2h3Z"/></svg>',
        onClick: (e) => (e.currentTarget.blur(), Sys.window("full")),
      });
    Bar.el = H(
      "div.bar4",
      {},
      Bar.seek,
      Bar.song,
      H(
        "div.bar4-tr",
        {},
        ic("prev", "Previous song", () => playerCommand("previous track")),
        Bar.pp,
        ic("next", "Next song", () => playerCommand("next track")),
      ),
      H("div.bar4-r5", {}, Bar.nav, full5),
    );
    document.body.appendChild(Bar.el);
    Bar.party = -1;
    setInterval(Bar.tick, 250);
  },
  tick() {
    let L = nowInfo(),
      E = Bar;
    E.el.classList.toggle("on", !!L && showOpen);
    // In a game it is a small dock in a free corner, and it steps aside for screens with buttons of their own
    let p = (window.__prefs || {}).party || 0,
      body = document.body.classList;
    body.toggle("dock78", p >= 2);
    body.toggle("low78", p >= 5);
    body.toggle("busy78", !!LineCard.el || (p >= 2 && !!document.querySelector(Bar.BUSY)));
    if (!L || !body.contains("awake")) return;
    let m = L.meta,
      k = L.dur ? clamp01((L.re || 0) / L.dur) : 0,
      q = SYNC.state(),
      note =
        !(L.lines || []).length || Source.kind === "demo" ? "" : q.on ? "synced to the singing" : q.act ? "listening for the words" : "";
    if (E.was !== m.track + m.artist + m.art) {
      E.was = m.track + m.artist + m.art;
      E.t.textContent = m.track;
      let c = coverBox(m.art);
      (E.pic.replaceWith(c), (E.pic = c));
    }
    E.a.textContent = m.artist + (note ? ", " + note : "");
    E.t.style.setProperty("--k4", (k * 100).toFixed(1));
    E.fillEl.style.transform = `scaleX(${k.toFixed(4)})`;
    let on = m.state === "playing";
    E.on !== on && ((E.on = on), (E.pp.innerHTML = on ? ICONS.pause : ICONS.play));
    if (E.party !== p) {
      E.party = p;
      let b = (t, f, c, icon) =>
        H(
          "button" + (c || ""),
          { type: "button", title: t, onClick: (e) => (e.currentTarget.blur(), f()) },
          H("i", { html: menuIcon(icon || t), "aria-hidden": "true" }),
          H("span", {}, t),
        );
      E.nav.replaceChildren(
        ...(p >= 2
          ? [b("Leave the game", () => setPref({ party: 0 }), ".hot.key", "Close"), b("Menu", () => Menu.toggle(), ".key")]
          : [
              b("Words", () => WholeText.toggle()),
              b("Styles", () => Menu.open("Styles")),
              b("Games", () => Menu.open("Games")),
              ...ModShelf.buttons.map((x) => b(x.name, () => x.run())),
              b("Menu", () => Menu.toggle(), ".key"),
            ]),
      );
    }
  },
};
