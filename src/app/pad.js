// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Controllers outside of the games: they walk through the menu, the home screen and every question
// ---------- what the buttons of a controller are called ----------
var PadName = {
  BTN: {
    xbox: "A B X Y LB RB LT RT View Menu LS RS \u2191 \u2193 \u2190 \u2192 Home".split(" "),
    ps: "\u2715 \u25cb \u25a1 \u25b3 L1 R1 L2 R2 Create Options L3 R3 \u2191 \u2193 \u2190 \u2192 PS".split(" "),
    nin: "B A Y X L R ZL ZR \u2212 + LS RS \u2191 \u2193 \u2190 \u2192 Home".split(" "),
  },
  kind: (id) =>
    /sony|dual ?s|playstation|ps[345]\b|054c/i.test(id) ? "ps" : /nintendo|switch|joy-?con|pro controller|057e/i.test(id) ? "nin" : "xbox",
  of: (p, i) => (p && p.mapping !== "standard" ? "#" + (i + 1) : PadName.BTN[PadName.kind(p ? p.id : "")][i] || "#" + (i + 1)),
};

// ---------- the games read their controllers themselves; for everything else there is this ----------
var Pad = {
  on: !1, // a controller was used last, not the mouse and not the keys
  pad: null,
  el: null, // what is marked
  spot: null, // and where that was, for the time when the page is drawn anew
  at: -1e3, // when the menu or a question came or went
  was: {},
  rest: {},
  raf: 0,
  last: 0,
  again: 0,
  MOVE: { b12: "up", b13: "down", b14: "left", b15: "right", "a1-": "up", "a1+": "down", "a0-": "left", "a0+": "right" },
  all() {
    try {
      return [...(navigator.getGamepads ? navigator.getGamepads() : [])].filter((p) => p && p.connected !== !1 && p.buttons.length > 3);
    } catch {
      return [];
    }
  },
  // the games ask: do the buttons belong to a menu right now?
  holds: () => Menu.isOpen || !!Packs.box || performance.now() - Pad.at < 250,
  // something new is in front: the mark starts over there
  front() {
    Pad.at = performance.now();
    Pad.mark(null);
  },
  start() {
    window.addEventListener("gamepadconnected", () => {
      let n = Pad.all().length,
        P = window.__prefs || {};
      Pad.raf || (Pad.raf = requestAnimationFrame(Pad.poll));
      if ((P.party || 0) === 2 && P.players) return;
      if (n > 1) toast(`${n} controllers are ready. Games, Hit the beat, Play together is for all of you`);
      else if ((P.party || 0) < 2) toast(`Controller ready. Its ${PadName.of(Pad.all()[0], 9)} button opens the menu`);
    });
    let off = (e) => (e.type !== "mousemove" || e.movementX || e.movementY) && Pad.use(!1);
    for (let n of ["mousemove", "mousedown", "touchstart", "keydown"]) window.addEventListener(n, off, !0);
    Pad.tip = H("div.pad9-tip", { "aria-hidden": "true" });
    document.body.append(Pad.tip);
  },
  use(on, p) {
    if (p) Pad.pad = p;
    if (on === Pad.on) return;
    Pad.on = on;
    document.body.classList.toggle("pad9", on);
    on || Pad.mark(null);
  },
  poll() {
    let l = Pad.all();
    Pad.raf = l.length ? requestAnimationFrame(Pad.poll) : 0;
    if (!Pad.raf) return ((Pad.was = {}), Pad.use(!1));
    let now = performance.now();
    for (let p of l) {
      let was = Pad.was[p.index] || {},
        rest = (Pad.rest[p.index] = Pad.rest[p.index] || p.axes.map((v) => (Math.abs(v) > 0.9 ? v : 0))), // (some triggers rest at -1)
        cur = {},
        hit = [],
        put = (n, v, up, lo) => {
          if (v <= (was[n] ? lo : up)) return;
          cur[n] = was[n] || now;
          if (!was[n]) hit.push(n);
          else if (Pad.MOVE[n] && now - was[n] > 380 && now - Pad.again > 85) (hit.push(n), (Pad.again = now));
        };
      p.buttons.forEach((b, i) => put("b" + i, b.value || (b.pressed ? 1 : 0), 0.4, 0.25));
      p.axes.slice(0, 2).forEach((v, i) => (put("a" + i + "+", v - rest[i], 0.6, 0.4), put("a" + i + "-", rest[i] - v, 0.6, 0.4)));
      Pad.was[p.index] = cur;
      for (let n of hit) Pad.press(n, p);
      // the right stick scrolls
      let y = (p.axes[3] || 0) - (rest[3] || 0);
      if (Menu.isOpen && !Packs.box && Math.abs(y) > 0.18) (Pad.use(!0, p), (Menu.scroll.scrollTop += y * Math.abs(y) * 26));
    }
    if (!Pad.on || now - Pad.last < 120) return;
    Pad.last = now;
    let L = Pad.layer();
    Pad.say(L);
    // the page was drawn anew: the mark goes to what stands in the same place
    if (L && L !== Bar.el && !(Pad.el && Pad.el.isConnected && L.contains(Pad.el))) Pad.mark(Pad.find(L));
    if (Pad.el && L === Bar.el && now - Pad.used > 5e3) Pad.mark(null);
  },
  // what is on top
  layer() {
    if (Packs.box) return Packs.box.firstChild;
    if (Menu.isOpen) return Menu.el;
    if (Browser.box) return Browser.box;
    let p = (window.__prefs || {}).party || 0;
    if (p > 1) return p === 3 || p === 4 ? document.querySelector(".gap4 .end4, .name4 .end4") : null;
    return !showOpen ? null : Home.on ? Home.lists : Bar.el;
  },
  press(n, p) {
    let L = Pad.layer(),
      party = (window.__prefs || {}).party || 0;
    // (the big games have buttons of their own as long as no menu is in front of them)
    if (!L && party !== 3 && party !== 4) return;
    Pad.use(!0, p);
    Pad.used = performance.now();
    if (n === "b9") return Packs.box ? 0 : Menu.toggle();
    if (!L) return;
    if (Pad.MOVE[n]) return Pad.move(L, Pad.MOVE[n]);
    if (n === "b0") return Pad.ok(L);
    if (n === "b1") return Pad.back(L);
    if (L === Menu.el) {
      if (n === "b4" || n === "b5") {
        let i = Menu.nav.findIndex((b) => b.classList.contains("cur")) + (n === "b5" ? 1 : -1),
          b = Menu.nav[(i + Menu.nav.length) % Menu.nav.length];
        (b.click(), Pad.mark(b));
      } else if (n === "b6" || n === "b7")
        Menu.scroll.scrollBy({ top: (n === "b7" ? 0.8 : -0.8) * Menu.scroll.clientHeight, behavior: "smooth" });
      return;
    }
    if (L !== Bar.el && L !== Home.lists) return;
    if (n === "b3") Menu.open("Games");
    else if (L === Bar.el) {
      if (n === "b2") window.__lyr && window.__lyr.surprise && (window.__lyr.surprise(), toast("Surprise"));
      else if (n === "b4") playerCommand("previous track");
      else if (n === "b5") playerCommand("next track");
    }
  },
  list: (L) =>
    [...L.querySelectorAll('button, select, input, textarea, a[href], [tabindex="0"]')].filter(
      (e) =>
        !e.disabled &&
        e.type !== "file" &&
        !e.matches(".mn4-x, .mn4-foot *, .find77") &&
        e.offsetWidth > 0 &&
        e.offsetHeight > 0 &&
        getComputedStyle(e).visibility !== "hidden",
    ),
  // where the mark belongs when it is nowhere
  find(L) {
    let l = Pad.list(L);
    if (!l.length) return null;
    if (L === Menu.el && !Pad.spot) return Menu.nav.find((b) => b.classList.contains("cur")) || l[0];
    if (!Pad.spot) return L === Bar.el ? Bar.pp : l.find((e) => e.matches(".pk")) || l[0];
    let d = (e) => {
      let r = e.getBoundingClientRect();
      return Math.hypot((r.left + r.right) / 2 - Pad.spot[0], (r.top + r.bottom) / 2 - Pad.spot[1]);
    };
    return l.reduce((a, b) => (d(b) < d(a) ? b : a));
  },
  mark(e) {
    if (Pad.el && Pad.el !== e) (Pad.el.classList.remove("on9"), document.activeElement === Pad.el && Pad.el.blur());
    Pad.el = e;
    if (!e) return void (Pad.spot = null);
    e.classList.add("on9");
    e.focus({ preventScroll: !0 });
    e.scrollIntoView({ block: "nearest", inline: "nearest" });
    let r = e.getBoundingClientRect();
    Pad.spot = [(r.left + r.right) / 2, (r.top + r.bottom) / 2];
  },
  move(L, w) {
    if (L === Bar.el) wakeUp();
    let cur = Pad.el && Pad.el.isConnected && L.contains(Pad.el) ? Pad.el : null;
    if (!cur) return ((Pad.spot = null), Pad.mark(Pad.find(L)));
    let up = w === "up" || w === "down",
      s = w === "down" || w === "right" ? 1 : -1,
      nav = L === Menu.el && Menu.nav.includes(cur);
    // the pages of the menu open as you pass them
    if (nav && up) {
      let b = Menu.nav[(Menu.nav.indexOf(cur) + s + Menu.nav.length) % Menu.nav.length];
      return (b.click(), Pad.mark(b));
    }
    // sliders and lists change to the left and to the right
    if (!up && cur.matches("input[type=range]")) {
      let v = +cur.value + (s * (cur.max - cur.min)) / 20;
      cur.value = v;
      for (let n of ["input", "change"]) cur.dispatchEvent(new Event(n, { bubbles: !0 }));
      return;
    }
    if (!up && cur.matches("select")) {
      let i = clamp(cur.selectedIndex + s, 0, cur.options.length - 1);
      if (i !== cur.selectedIndex) ((cur.selectedIndex = i), cur.dispatchEvent(new Event("change", { bubbles: !0 })));
      return;
    }
    let a = cur.getBoundingClientRect(),
      best = null,
      low = 1e9,
      view = L === Menu.el ? Menu.scroll.getBoundingClientRect() : null;
    for (let e of Pad.list(L)) {
      if (e === cur || (L === Menu.el && Menu.nav.includes(e))) continue;
      let b = e.getBoundingClientRect(),
        way = up ? ((b.top + b.bottom - a.top - a.bottom) / 2) * s : ((b.left + b.right - a.left - a.right) / 2) * s,
        beside = up ? Math.max(0, b.left - a.right, a.left - b.right) : Math.max(0, b.top - a.bottom, a.top - b.bottom),
        mid = up ? Math.abs(b.left + b.right - a.left - a.right) / 2 : Math.abs(b.top + b.bottom - a.top - a.bottom) / 2,
        gap = up ? (s > 0 ? b.top - a.bottom : a.top - b.bottom) : s > 0 ? b.left - a.right : a.left - b.right;
      if (nav) {
        // into the page: what stands highest in the part that can be seen
        if (w !== "right" || b.bottom < view.top + 10 || b.top > view.bottom - 10) continue;
        let v = b.top * 4 + b.left;
        v < low && ((low = v), (best = e));
        continue;
      }
      if (way < 5 || (up && gap < -8) || (!up && beside > 26)) continue;
      let v = Math.max(0, gap) + beside * (up ? 0.9 : 3) + mid * 0.12;
      v < low && ((low = v), (best = e));
    }
    if (best) return Pad.mark(best);
    if (L !== Menu.el || nav) return;
    if (up) Menu.scroll.scrollBy({ top: s * Menu.scroll.clientHeight * 0.6, behavior: "smooth" });
    else if (s < 0) Pad.mark(Menu.nav.find((b) => b.classList.contains("cur")));
  },
  ok(L) {
    let e = Pad.el && Pad.el.isConnected && L.contains(Pad.el) ? Pad.el : null;
    if (!e) return L === Bar.el ? Bar.pp.click() : Pad.mark(Pad.find(L));
    if (e.matches("select")) return;
    if (Menu.nav && Menu.nav.includes(e)) return Pad.move(L, "right");
    let r = e.getBoundingClientRect();
    Pad.spot = [(r.left + r.right) / 2, (r.top + r.bottom) / 2];
    e.click();
  },
  back(L) {
    if (Packs.box) return Packs.close();
    if (L === Menu.el) {
      let b = Menu.body.querySelector("[data-back]");
      if (b) return b.click();
      let n = Menu.nav.find((q) => q.classList.contains("cur"));
      return Menu.nav.includes(Pad.el) || !n ? Menu.close() : Pad.mark(n);
    }
    if (L === Bar.el) Pad.mark(null);
  },
  // which button does what, in the corner
  say(L) {
    let l = !L
        ? []
        : L === Menu.el
          ? [
              [0, "Choose"],
              [1, "Back"],
              [4, 5, "Pages"],
              [9, "Close"],
            ]
          : L === Home.lists
            ? [
                [0, "Choose"],
                [3, "Games"],
                [9, "Menu"],
              ]
            : L !== Bar.el
              ? [
                  [0, "Choose"],
                  [1, "Back"],
                ]
              : performance.now() - Pad.used < 5e3
                ? [
                    [0, "Play or pause"],
                    [2, "Surprise me"],
                    [3, "Games"],
                    [4, 5, "Songs"],
                    [9, "Menu"],
                  ]
                : [],
      key = l.join("|") + (Pad.pad ? Pad.pad.id : "");
    if (Pad.tip._k === key) return;
    Pad.tip._k = key;
    Pad.tip.classList.toggle("on", l.length > 0);
    // (over the bar and beside the lists, not on them)
    Pad.tip.classList.toggle("up", L === Bar.el);
    Pad.tip.classList.toggle("mid", L === Home.lists);
    l.length &&
      Pad.tip.replaceChildren(...l.flat().map((x) => (typeof x === "number" ? H("kbd", {}, PadName.of(Pad.pad, x)) : H("span", {}, x))));
  },
};
