// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// A picture of a line: the words that were just sung as a small poster, to keep or to send
var LineCard = {
  LOOKS: {
    Poster: { font: '"LX Poster"', size: 1, high: 1.08, up: !0 },
    Script: { font: '"LX Script"', size: 1.1, high: 1.12 },
    Classic: { font: '"LX Classic"', size: 0.86, high: 1.16 },
    Space: { font: '"LX Scifi"', size: 0.72, high: 1.24 },
    Groovy: { font: '"LX Groovy"', size: 0.9, high: 1.14 },
    Typewriter: { font: '"LX Typewriter"', size: 0.66, high: 1.34 },
  },
  // the paper, what was sung, what comes
  COLORS: [
    ["Pink", "#ff4f7d", "#fff6ea", "#1b1022"],
    ["Night", "#1b1022", "#ff4f7d", "#fff6ea"],
    ["Blue", "#1f3fd6", "#ffd34d", "#f3f1ff"],
    ["Yellow", "#ffc931", "#1b1022", "#c8371f"],
    ["Green", "#0f5a45", "#ffd3e0", "#f4ffe9"],
    ["Paper", "#f2efe9", "#d6303f", "#1d1a24"],
    ["Orange", "#ff6b35", "#22143a", "#fff1dc"],
    ["Black and white", "#0c0c0e", "#ffffff", "#8c8c96"],
  ],
  SHAPES: { Square: [1080, 1080], Tall: [1080, 1920], Wide: [1920, 1080] },
  MARK: "M-66 0A66 66 0 1 0 66 0A66 66 0 0 0 -8 -65C-2 -106 24 -138 66 -156L48 -204C-22 -176 -66 -104 -66 0Z",
  open() {
    let C = LineCard,
      L = nowInfo();
    if (C.el) return;
    if (!L) return toast("Play a song first");
    let all = WholeText.lines(L).filter((l) => String(l.text || "").trim());
    if (!all.length) return toast("There are no words for this song");
    Menu.isOpen && Menu.close();
    WholeText.close();
    let re = L.re || 0,
      i = 0;
    all.forEach((l, q) => l.t <= re + 0.05 && (i = q));
    C.now = Object.assign({ look: "Poster", color: 0, shape: "Square" }, Store("lyr_card"), {
      all,
      i,
      n: 1,
      title: L.meta.track,
      by: L.meta.artist,
    });
    C.cv = H("canvas");
    C.side = H("div.lc78-side");
    C.el = H(
      "div.lc78",
      {
        role: "dialog",
        "aria-label": "Picture of a line",
        onClick: (e) => e.target === C.el && C.close(),
        onKeyDown: (e) => (e.key === "Escape" && C.close(), e.stopPropagation()),
      },
      H("div.lc78-in", {}, H("div.lc78-pic", {}, C.cv), C.side),
    );
    ["mousedown", "mouseup", "wheel"].forEach((n) => C.el.addEventListener(n, (e) => e.stopPropagation()));
    document.body.append(C.el);
    C.paint();
    C.el.querySelector("button").focus({ preventScroll: !0 });
  },
  close() {
    LineCard.el && LineCard.el.remove();
    LineCard.el = null;
  },
  set(k, v) {
    let C = LineCard;
    C.now[k] = v;
    /^(look|color|shape)$/.test(k) && Store("lyr_card", { look: C.now.look, color: C.now.color, shape: C.now.shape });
    C.paint();
  },
  paint() {
    let C = LineCard,
      o = C.now,
      step = (d) => C.set("i", Math.max(0, Math.min(o.all.length - 1, o.i + d))),
      looks = Object.keys(C.LOOKS),
      shapes = Object.keys(C.SHAPES);
    C.side.replaceChildren(
      H("h2", {}, "Picture of a line"),
      H("h3", {}, "Which words"),
      H(
        "div.lc78-row",
        {},
        button("Line before", () => step(-1), 0, { disabled: !o.i }),
        button("Next line", () => step(1), 0, { disabled: o.i >= o.all.length - 1 }),
      ),
      segments(["1 line", "2 lines", "3 lines"], o.n - 1, (n) => C.set("n", n + 1)),
      H("h3", {}, "Lettering"),
      H(
        "div.lc78-row",
        {},
        looks.map((k) => button(k, () => C.set("look", k), 0, { "aria-pressed": String(o.look === k) })),
      ),
      H("h3", {}, "Colors"),
      H(
        "div.lc78-row",
        {},
        C.COLORS.map(([n, a, b, c], i) =>
          H("button.lc78-c", {
            type: "button",
            title: n,
            "aria-label": n,
            "aria-pressed": String(o.color === i),
            style: { background: `linear-gradient(135deg, ${a} 50%, ${b} 50% 75%, ${c} 75%)` },
            onClick: () => C.set("color", i),
          }),
        ),
      ),
      H("h3", {}, "Shape"),
      segments(shapes, shapes.indexOf(o.shape), (i) => C.set("shape", shapes[i])),
      H("div.lc78-row.end", {}, button("Save the picture", C.save, !0), button("Close", C.close)),
    );
    C.draw();
  },
  async draw() {
    let C = LineCard,
      o = C.now,
      [W, Hh] = C.SHAPES[o.shape],
      look = C.LOOKS[o.look] || C.LOOKS.Poster,
      [, paper, sung, next] = C.COLORS[o.color] || C.COLORS[0],
      text = o.all.slice(o.i, o.i + o.n).map((l) => Lrc.close(l.text).trim()),
      name = look.font + ', "LK Hand", sans-serif',
      run = (C.run = (C.run || 0) + 1);
    look.up && (text = text.map((t) => t.toLocaleUpperCase()));
    try {
      await document.fonts.load(`80px ${look.font}`, text.join(" ") + o.title + o.by);
    } catch {}
    if (run !== C.run || !C.el) return;
    let cv = C.cv,
      g = cv.getContext("2d"),
      m = 84,
      foot = 150,
      room = Hh - m * 2 - foot - 172;
    cv.width = W;
    cv.height = Hh;
    g.fillStyle = paper;
    g.fillRect(0, 0, W, Hh);
    // the mark
    let mark = new Path2D(C.MARK);
    [sung, next].forEach(
      (c, i) => (g.save(), g.translate(m + 27 + i * 68, m + 82), g.scale(0.4, 0.4), (g.fillStyle = c), g.fill(mark), g.restore()),
    );
    // as large as it goes: the lines are broken anew for every size
    let rows,
      size = 300 * look.size;
    for (; size > 34; size *= 0.94) {
      g.font = `${size}px ${name}`;
      rows = [];
      let wide = !1;
      text.forEach((t, k) => {
        let row = "";
        // (languages without spaces are broken between any two letters)
        let parts = /\s/.test(t) ? t.split(/\s+/) : [...t],
          gap = /\s/.test(t) ? " " : "";
        parts.forEach((p) => {
          let r = row ? row + gap + p : p;
          if (g.measureText(r).width > W - m * 2 && row) (rows.push([row, k]), (row = p));
          else row = r;
          g.measureText(p).width > W - m * 2 && (wide = !0);
        });
        rows.push([row, k]);
      });
      if (!wide && rows.length * size * look.high <= room) break;
    }
    g.textBaseline = "alphabetic";
    let y = Hh - m - foot - (rows.length - 1) * size * look.high - size * 0.12;
    // the first half in one color, the rest in the other, the way it fills while it is sung
    let first = Math.ceil(rows.length / 2);
    rows.forEach(([r, k], i) => {
      g.fillStyle = (text.length > 1 ? k === 0 : rows.length > 1 ? i < first : !0) ? sung : next;
      g.fillText(r, m, y + i * size * look.high);
    });
    let small = (t, y, s, w) => {
      g.font = `${w} ${s}px "SF Pro Text", "Segoe UI", system-ui, -apple-system, sans-serif`;
      let q = t;
      while (q.length > 3 && g.measureText(q).width > W - m * 2) q = q.slice(0, -2).trim() + "\u2026";
      g.fillText(q, m, y);
    };
    g.fillStyle = next;
    small(o.title || "", Hh - m - 44, 40, 700);
    small(o.by || "", Hh - m + 6, 34, 500);
    cv.setAttribute("aria-label", text.join(" / "));
  },
  save() {
    let o = LineCard.now;
    LineCard.cv.toBlob(async (b) => {
      try {
        let said = await Packs.give(b, `Lyrics ${o.title}`, ".png", "image/png");
        said && toast(said);
      } catch (e) {
        toast("The picture could not be saved: " + e.message);
      }
    }, "image/png");
  },
};
window.addEventListener(
  "keydown",
  (e) => {
    if (LineCard.el && e.key === "Escape") return (e.preventDefault(), e.stopImmediatePropagation(), LineCard.close());
    if (e.key !== "p" || e.repeat || LineCard.el || Menu.isOpen || !showOpen || window.__typing || e.metaKey || e.ctrlKey || e.altKey)
      return;
    if (((window.__prefs || {}).party || 0) > 1 || /^(INPUT|SELECT|TEXTAREA)$/.test((e.target || {}).tagName || "")) return;
    (e.preventDefault(), e.stopImmediatePropagation(), LineCard.open());
  },
  !0,
);
