// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// All the words of the song on one side: to read ahead, to go to a line, and to sing a part again and again
var WholeText = {
  el: null,
  loop: null, // [first line, last line]
  all: [],
  // the show cuts long lines into pieces. Here they are whole again: [when, the words, how many pieces]
  lines(L) {
    let out = [];
    for (let l of L.lines || []) {
      let text = (l.words || []).map((w) => w.s).join(" "),
        last = out[out.length - 1];
      if (!text) continue;
      last && last.ln === l.ln ? (last.text += " " + text) : out.push({ ln: l.ln, t: l.t, text });
    }
    return out;
  },
  toggle: () => (WholeText.el ? WholeText.close() : WholeText.open()),
  open() {
    let T = WholeText;
    if (T.el) return;
    if (!nowInfo()) return toast("Play a song first");
    Menu.isOpen && Menu.close();
    T.list = H("ol.tx76-l");
    T.head = H("div.tx76-h");
    T.el = H(
      "aside.tx76",
      { "aria-label": "All the words", onKeyDown: (e) => e.key === "Escape" && (e.stopPropagation(), T.close()) },
      T.head,
      T.list,
      H("button.tx76-x", { type: "button", title: "Close (A)", "aria-label": "Close", html: ICONS.x, onClick: T.close }),
    );
    // (whoever scrolls wants to look around, so it does not jump back for a while)
    ["wheel", "touchmove"].forEach((n) => T.list.addEventListener(n, () => (T.free = performance.now()), { passive: !0 }));
    ["mousedown", "mouseup", "wheel"].forEach((n) => T.el.addEventListener(n, (e) => e.stopPropagation()));
    document.body.append(T.el);
    T.free = T.key = T.now = -1;
    T.timer = setInterval(T.tick, 120);
    T.tick();
    requestAnimationFrame(() => T.el && T.el.classList.add("on"));
  },
  close() {
    let T = WholeText,
      e = T.el;
    if (!e) return;
    clearInterval(T.timer);
    T.el = T.loop = null;
    e.classList.remove("on");
    setTimeout(() => e.remove(), 260);
  },
  go(i) {
    let L = window.__lyr,
      l = WholeText.all[i];
    L && L.seek && l && L.seek(Math.max(0, l.t - 0.25));
    WholeText.free = -1;
  },
  // the first line that is chosen is sung again and again, the second one makes it a part, and one inside of it ends it
  again(i) {
    let T = WholeText,
      l = T.loop;
    T.loop = !l ? [i, i] : i > l[1] ? [l[0], i] : i < l[0] ? [i, l[1]] : null;
    T.loop && (!l || i < l[0]) && T.go(i);
    T.mark();
  },
  mark() {
    let { loop: l, list, head } = WholeText,
      n = l && l[1] - l[0] + 1;
    [...list.children].forEach((e) => e.classList.toggle("in", !!l && +e.dataset.i >= l[0] && +e.dataset.i <= l[1]));
    let m = (nowInfo() || {}).meta || {};
    head.replaceChildren(
      H("b", {}, m.track || ""),
      l
        ? H(
            "span",
            {},
            `${n === 1 ? "One line" : n + " lines"} again and again. `,
            H("button", { type: "button", onClick: () => ((WholeText.loop = null), WholeText.mark()) }, "Go on with the song"),
          )
        : H("span", {}, list.children.length ? "Choose a line to go there" : "There are no words for this song"),
    );
  },
  tick() {
    let T = WholeText,
      L = nowInfo();
    if (!T.el) return;
    if (!L || Menu.isOpen) return void T.el.classList.toggle("off", !0);
    T.el.classList.remove("off");
    // (times change while Auto sync learns the song, so they are looked up again now and then)
    if (T.from !== L.lines || T.look < performance.now()) ((T.from = L.lines), (T.look = performance.now() + 2e3), (T.all = T.lines(L)));
    let lines = T.all,
      key = L.nowKey + "|" + lines.length + "|" + (lines[0] || {}).text;
    if (key !== T.key) {
      ((T.key = key), (T.now = -1), (T.loop = null));
      T.list.replaceChildren(
        ...lines.map((l, i) =>
          H(
            "li",
            { "data-i": i },
            H("button.t", { type: "button", onClick: () => T.go(i) }, Lrc.close(l.text)),
            H("button.r", {
              type: "button",
              title: "Again and again",
              "aria-label": "Sing this line again and again",
              html: '<svg viewBox="0 0 16 16"><path d="M3.2 7.2A5 5 0 0 1 12 4.7M12.8 8.8A5 5 0 0 1 4 11.3M12.3 1.8v3.2H9.1M3.7 14.2V11h3.2" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>',
              onClick: () => T.again(i),
            }),
          ),
        ),
      );
      T.mark();
    }
    let re = L.re || 0,
      i = -1;
    lines.forEach((l, q) => l.t <= re + 0.05 && (i = q));
    // the part begins again when the next line would start, or shortly after the last one
    if (T.loop && L.isPlaying && L.isPlaying()) {
      let [a, b] = T.loop,
        last = lines[b],
        end = lines[b + 1] ? Math.min(lines[b + 1].t - 0.12, last.t + 14) : last.t + 6;
      if (re > end && re < end + 3) return T.go(a);
      if (i > b + 1 || re < lines[a].t - 4) ((T.loop = null), T.mark()); // (somebody has gone somewhere else)
    }
    if (i === T.now) return;
    T.now = i;
    let cur = null;
    [...T.list.children].forEach((e) => {
      let q = +e.dataset.i;
      e.classList.toggle("cur", q === i);
      e.classList.toggle("was", q < i);
      q <= i && (cur = e);
    });
    if (cur && performance.now() - T.free > 6e3)
      T.list.scrollTo({
        top: cur.offsetTop - T.list.clientHeight * 0.38,
        behavior: Math.abs(cur.offsetTop - T.list.scrollTop) > 2e3 ? "auto" : "smooth",
      });
  },
};
window.addEventListener(
  "keydown",
  (e) => {
    if (e.key !== "a" || e.repeat || Menu.isOpen || !showOpen || window.__typing || e.metaKey || e.ctrlKey || e.altKey) return;
    if (((window.__prefs || {}).party || 0) > 1 || /^(INPUT|SELECT|TEXTAREA)$/.test((e.target || {}).tagName || "")) return;
    (e.preventDefault(), e.stopImmediatePropagation(), WholeText.toggle());
  },
  !0,
);
