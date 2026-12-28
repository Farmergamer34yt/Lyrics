// The menu and its rows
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
    Menu.isOpen || (Menu.since = performance.now());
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
  build() {
    let names = ["Now playing", "Styles", "Games", "Songs", "Mods"].concat(Menu.more || [], ["Players", "Settings", "Help"]);
    Menu.nav = names.map((n) => fillBar("button", n, { type: "button", "data-page": n, onClick: () => ((Menu.page = n), Menu.show()) }));
    Menu.body = H("div.mn4-in");
    Menu.scroll = H("section.mn4-page", {}, Menu.body);
    Menu.el = H(
      "div.mn4",
      { role: "dialog", "aria-label": "Menu", tabIndex: -1, onKeyDown: (e) => e.stopPropagation() },
      H(
        "nav.mn4-nav",
        {},
        Menu.nav,
        H(
          "div.mn4-foot",
          {},
          H("button", { type: "button", onClick: () => Finder.open() }, AppleMusic ? "Find anything (\u2318K)" : "Find anything (Ctrl K)"),
          !Browser.own() && H("button", { type: "button", onClick: () => (Menu.close(), setWindow("hide")) }, "Close the show"),
        ),
      ),
      Menu.scroll,
      H("button.mn4-x", {
        type: "button",
        title: "Close the menu (Esc)",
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
    // (on a narrow window the names stand in one row that can be longer than the window)
    innerWidth <= 860 && Menu.nav.find((b) => b.classList.contains("cur"))?.scrollIntoView({ block: "nearest", inline: "center" });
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
var settingRow = (label, help, ctl) => H("div.set4", {}, H("span", {}, label, help && H("small", {}, help)), ctl && H("div", {}, ctl));
var segments = (names, cur, pick) =>
  H(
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
