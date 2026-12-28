// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// The menu and its rows
// the small pictures in front of the names, all drawn with the same line
var MENU_ART = {
  "Now playing": '<path d="M4 10v4M8 6.5v11M12 3.5v17M16 7.5v9M20 10.5v3"/>',
  Styles: '<path d="M4 5.5h16v11H4zM8 20.5h8"/><path d="m4 14 4.5-4 4 3.5 3-2.5 4.5 3.5"/><circle cx="15.5" cy="8.8" r="1.1"/>',
  Games:
    '<path d="M7.5 7h9a5 5 0 0 1 4.9 4l.9 4.6a2.6 2.6 0 0 1-4.6 2L15.5 15h-7l-2.2 2.6a2.6 2.6 0 0 1-4.6-2L2.6 11a5 5 0 0 1 4.9-4ZM7.5 9.5v3M6 11h3M15.5 10h.1M17.5 12h.1"/>',
  Songs: '<path d="M9 18V5.5l11-2V16"/><circle cx="6.2" cy="18" r="2.8"/><circle cx="17.2" cy="16" r="2.8"/>',
  Mods: '<path d="M10 4.5a2 2 0 1 1 4 0V6h4.5v4.5H20a2 2 0 1 1 0 4h-1.5V20H14v-1.5a2 2 0 1 0-4 0V20H5v-5.5H3.7a2 2 0 1 1 0-4H5V6h5Z"/>',
  Players: '<path d="M4 13v-1a8 8 0 0 1 16 0v1"/><path d="M4 13h3v6.5H5.5A1.5 1.5 0 0 1 4 18Zm16 0h-3v6.5h1.5A1.5 1.5 0 0 0 20 18Z"/>',
  Settings: '<path d="M4 7h9M18 7h2M4 17h2M11 17h9"/><circle cx="15.5" cy="7" r="2.5"/><circle cx="8.5" cy="17" r="2.5"/>',
  Help: '<circle cx="12" cy="12" r="8.7"/><path d="M9.6 9.5a2.5 2.5 0 1 1 3.7 2.2c-.9.5-1.3 1-1.3 2M12 16.7v.1"/>',
  More: '<path d="M5 12h.1M12 12h.1M19 12h.1"/>',
  Find: '<circle cx="10.5" cy="10.5" r="6"/><path d="m15.2 15.2 5 5"/>',
  Close: '<path d="M13.5 4H6v16h7.5M10.5 12H21M17.5 8.5 21 12l-3.5 3.5"/>',
  Words: '<path d="M4 6h16M4 12h11M4 18h14"/>',
  Menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  Demo: '<path d="M7 4.5 19 12 7 19.5Z"/>',
  Lucky: '<path d="M4 7h3l10 10h3M4 17h3l3-3M14 10l3-3h3M17.5 4.5 20 7l-2.5 2.5M17.5 14.5 20 17l-2.5 2.5"/>',
  Page: '<path d="M6 3.5h8l4 4v13H6zM14 3.5v4h4"/>',
};
var menuIcon = (n) => `<svg viewBox="0 0 24 24">${MENU_ART[n] || MENU_ART.Page}</svg>`;
// the song that is on, small, at the foot of the menu
var MiniPlayer = {
  build() {
    let M = MiniPlayer,
      b = (k, t, f) =>
        H("button", { type: "button", title: t, "aria-label": t, html: ICONS[k], onClick: (e) => (e.currentTarget.blur(), f()) });
    M.was = M.on = null;
    M.pic = H("span.cov4");
    M.t = H("b.kf4");
    M.a = H("em");
    M.pp = b("play", "Play or pause", () =>
      window.__lyr && window.__lyr.playpause ? window.__lyr.playpause() : playerCommand("playpause"),
    );
    M.el = H(
      "div.mini77",
      {},
      H(
        "button.on77",
        { type: "button", title: "About this song", onClick: () => ((Menu.page = "Now playing"), Menu.show()) },
        M.pic,
        H("span", {}, M.t, M.a),
      ),
      H(
        "div.tr77",
        {},
        b("prev", "Previous song", () => playerCommand("previous track")),
        M.pp,
        b("next", "Next song", () => playerCommand("next track")),
      ),
    );
    clearInterval(M.iv);
    M.iv = setInterval(() => Menu.isOpen && !document.hidden && M.tick(), 700);
    return M.el;
  },
  tick() {
    let M = MiniPlayer,
      L = nowInfo();
    M.el.classList.toggle("none", !L);
    if (!L) return;
    let m = L.meta,
      k = m.track + "|" + m.artist + "|" + m.art,
      on = m.state === "playing";
    if (M.was !== k) {
      ((M.was = k), (M.t.textContent = m.track), (M.a.textContent = m.artist));
      let c = coverBox(m.art);
      (M.pic.replaceWith(c), (M.pic = c));
    }
    M.on !== on && ((M.on = on), (M.pp.innerHTML = on ? ICONS.pause : ICONS.play));
    M.t.style.setProperty("--k4", (L.dur ? clamp01((L.re || 0) / L.dur) * 100 : 100).toFixed(1));
  },
};
// ----- the menu
var Menu = {
  isOpen: !1,
  page: "Now playing",
  tab: "Themes",
  pages: {},
  open(p) {
    if (!Menu.el) Menu.build();
    if (p) Menu.page = p;
    else if (!nowInfo() && Menu.page === "Now playing") Menu.page = "Players";
    Menu.isOpen || ((Menu.since = performance.now()), (GameShelf.at = 0));
    Menu.isOpen = !0;
    Pad.front();
    document.body.classList.add("menu4");
    Menu.el.classList.add("on");
    Menu.show();
    Menu.el.focus({ preventScroll: !0 });
  },
  close() {
    if (!Menu.isOpen) return;
    Menu.isOpen = !1;
    Pad.front();
    Thumbs.live = null;
    document.body.classList.remove("menu4");
    Menu.el.classList.remove("on");
    Menu.el.contains(document.activeElement) && document.activeElement.blur();
    document.body.appendChild(syncBar);
    Menu.leave && Menu.leave();
    Menu.leave = null;
    Thumbs.q = [];
    setTimeout(() => Menu.isOpen || Menu.body.replaceChildren(), 500);
  },
  toggle: (p) => (Menu.isOpen && (!p || p === Menu.page) ? Menu.close() : Menu.open(p)),
  // the pages in groups: what is on, what is yours, and the rest. A mod can add pages to the second one
  groups: () => [["Now playing", "Styles", "Games"], ["Songs", "Mods"].concat(Menu.more || []), ["Players", "Settings", "Help"]],
  // on a phone the first ones stand at the bottom and everything else is behind "More"
  FIRST: ["Now playing", "Styles", "Games", "Players"],
  build() {
    let go = (n) => () => ((GameShelf.at = 0), (Menu.page = n), Menu.show()),
      item = (n) =>
        H(
          "button",
          { type: "button", "data-page": n, onClick: go(n) },
          H("i", { html: menuIcon(n), "aria-hidden": "true" }),
          H("span", {}, n),
        ),
      lists = Menu.groups().map((l) => l.map(item));
    Menu.nav = lists.flat();
    Menu.nav.forEach((b) => Menu.FIRST.includes(b.dataset.page) || b.classList.add("far77"));
    Menu.body = H("div.mn4-in");
    Menu.scroll = H("section.mn4-page", {}, Menu.body);
    Menu.moreEl = H("button.more77", { type: "button", onClick: go("More") }, H("i", { html: menuIcon("More") }), H("span", {}, "More"));
    Menu.mini = MiniPlayer.build();
    Menu.el = H(
      "div.mn4",
      { role: "dialog", "aria-label": "Menu", tabIndex: -1, onKeyDown: (e) => e.stopPropagation() },
      H(
        "nav.mn4-nav",
        {},
        H(
          "button.find77",
          { type: "button", onClick: () => Finder.open() },
          H("i", { html: menuIcon("Find") }),
          H("span", {}, "Find anything"),
          H("kbd", {}, AppleMusic ? "\u2318K" : "Ctrl K"),
        ),
        lists.map((l) => H("div.grp77", {}, l)),
        Menu.moreEl,
        H(
          "div.mn4-foot",
          {},
          Menu.mini,
          !Browser.own() &&
            H(
              "button.shut77",
              { type: "button", title: "Lyrics goes on in the background", onClick: () => (Menu.close(), setWindow("hide")) },
              H("i", { html: menuIcon("Close") }),
              H("span", {}, "Close the show"),
            ),
        ),
      ),
      Menu.scroll,
      H("button.mn4-x", {
        type: "button",
        title: "Back to the show (Esc)",
        "aria-label": "Close the menu",
        html: ICONS.x,
        onClick: Menu.close,
      }),
    );
    document.body.appendChild(Menu.el);
    Object.keys(Menu.dots).forEach((p) => Menu.dot(p, Menu.dots[p]));
  },
  // a small dot next to a page where something new waits
  dots: {},
  dot(page, on) {
    Menu.dots[page] = on;
    Menu.nav && Menu.nav.forEach((b) => b.classList.toggle("dot76", !!Menu.dots[b.dataset.page]));
  },
  // a mod has added a page, or took one away
  rebuild() {
    if (!Menu.el) return;
    let on = Menu.isOpen;
    Menu.el.remove();
    Menu.build();
    on && (Menu.el.classList.add("on"), Menu.show(!0));
  },
  show(keep) {
    let y = Menu.scroll.scrollTop;
    Menu.nav.forEach(
      (b) => (
        b.classList.toggle("cur", b.dataset.page === Menu.page),
        b.setAttribute("aria-current", b.dataset.page === Menu.page ? "page" : "false")
      ),
    );
    Menu.moreEl.classList.toggle("cur", !Menu.FIRST.includes(Menu.page));
    MiniPlayer.tick();
    Menu.leave && Menu.leave();
    Menu.leave = null;
    Thumbs.live = null;
    Thumbs.q = [];
    syncBar.parentNode !== document.body && document.body.appendChild(syncBar);
    Menu.body.replaceChildren(...[Menu.pages[Menu.page]()].flat(9).filter(Boolean));
    Menu.scroll.scrollTop = keep ? y : 0;
  },
  again: () => Menu.isOpen && Menu.show(!0),
};

// ----- one setting: a name, a word of help, and buttons, a list or a slider
var OPTION_NAMES = {
  flow: ["Mix", "Lines only", "Rides only"],
  backdrop: ["Auto", "Styles", "Landscapes"],
  text: ["Readable", "Glowing"],
  grade: ["Auto", "Off"],
  party: null,
};
var settingRow = (label, help, ctl) => {
  // (a switch answers to its whole name)
  let sw = ctl && ctl.classList && ctl.classList.contains("sw77");
  sw && typeof label === "string" && ctl.setAttribute("aria-label", label);
  return H(
    "div.set4" + (sw ? ".flip77" : ""),
    {},
    H("span", sw ? { onClick: () => ctl.click() } : {}, label, help && H("small", {}, help)),
    ctl && H("div", {}, ctl),
  );
};
// settings that are rarely needed, folded away
var fold = (name, ...rows) => H("details.fold77", {}, H("summary", {}, name), H("div", {}, rows.flat(9).filter(Boolean)));
// every setting on a page, those in a fold too
var rowsIn = (l) =>
  [l]
    .flat(9)
    .filter((x) => x && x.classList)
    .flatMap((x) => (x.classList.contains("set4") ? [x] : [...x.querySelectorAll(".set4")]));
// what the phone shows behind "More"
Menu.pages.More = () => [
  H("h1", {}, "More"),
  H(
    "div.list77",
    {},
    H("button", { type: "button", onClick: () => Finder.open() }, H("i", { html: menuIcon("Find") }), H("span", {}, "Find anything")),
    Menu.nav
      .filter((b) => !Menu.FIRST.includes(b.dataset.page))
      .map((b) =>
        H(
          "button" + (Menu.dots[b.dataset.page] ? ".dot76" : ""),
          { type: "button", onClick: () => b.click() },
          H("i", { html: menuIcon(b.dataset.page) }),
          H("span", {}, b.dataset.page),
        ),
      ),
    !Browser.own() &&
      H(
        "button",
        { type: "button", onClick: () => (Menu.close(), setWindow("hide")) },
        H("i", { html: menuIcon("Close") }),
        H("span", {}, "Close the show"),
      ),
  ),
];
// Off and On is one switch. Everything else is a row of buttons
var onOff = (names, cur, pick) => {
  let b = H(
    "button.sw77",
    {
      type: "button",
      role: "switch",
      "aria-checked": String(names[cur] === "On"),
      onClick: () => {
        let on = b.getAttribute("aria-checked") !== "true";
        b.setAttribute("aria-checked", String(on));
        pick(names.indexOf(on ? "On" : "Off"));
      },
    },
    H("i"),
  );
  return b;
};
var isOnOff = (names) => names.length === 2 && names.includes("On") && names.includes("Off");
var segments = (names, cur, pick) => {
  if (isOnOff(names)) return onOff(names, cur, pick);
  return H(
    "div.seg4",
    {},
    names.map((n, i) =>
      H(
        "button",
        {
          type: "button",
          "aria-pressed": String(i === cur),
          onClick: (e) => (
            pick(i),
            [...e.currentTarget.parentNode.children].forEach((b, q) => b.setAttribute("aria-pressed", String(q === i)))
          ),
        },
        n,
      ),
    ),
  );
};
var dropdown = (names, cur, pick, here) =>
  H(
    "select",
    { onChange: (e) => pick(+e.target.value) },
    names.map((n, i) => (!here || here(i)) && H("option", { value: i, selected: i === cur }, n)),
  );
var PrefRow = (key, label, help) => {
  let names = (OPTION_NAMES[key] || Options[key]).map((n) => NiceNames[n.toLowerCase()] || n),
    cur = (window.__prefs || {})[key] || 0,
    pick = (i) => setPref({ [key]: i });
  // short lists are buttons, long ones a menu
  return settingRow(
    label,
    help,
    names.length < 5 && names.join("").length < 34 ? segments(names, cur, pick) : dropdown(names, cur, pick, (i) => Mods.here(key, i)),
  );
};
var SliderRow = (key, label, help) => {
  let [, , lo, hi] = SLIDERS.find((x) => x[0] === key),
    out = H("output", {}, String((window.__prefs || {})[key]) + (key === "hue" ? "\u00b0" : "%"));
  return settingRow(
    label,
    help,
    H(
      "div.row4",
      {},
      H("input", {
        type: "range",
        min: lo,
        max: hi,
        value: (window.__prefs || {})[key],
        "aria-label": label,
        onInput: (e) => ((out.textContent = e.target.value + (key === "hue" ? "\u00b0" : "%")), setPref({ [key]: +e.target.value })),
      }),
      out,
    ),
  );
};
