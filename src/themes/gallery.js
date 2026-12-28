// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// The themes in the settings and in the styles page
// ---------- themes in the gallery, the settings and on the page of the song ----------
Object.assign(Options, {
  ways: ["Often", "Now and then", "All the time", "Only when the words ask for it", "Never"],
  way: ["Auto"].concat(Object.keys(Ways.list).map((k) => Ways.list[k].n)),
});
// (which theme stands behind which number of the list)
Ways.ids = Object.keys(Ways.list);
OPTION_NAMES.ways = ["Often", "Now and then", "All the time", "When the words ask for it", "Never"];
{
  let was = Skips.tables;
  Skips.tables = () => Object.assign(was(), { way: WayTag });
  Skips.load();
}
var rollUp = {
  // "other themes for this song" is remembered
  of: (k) => (Store("lyr_ways") || {})[k] || 0,
  // Auto sync and the listener change times and moods while a song plays. Its themes stay as they are
  keep(E, sig, make) {
    if (E.way6sig !== sig) ((E.way6sig = sig), (E.way6plan = make()));
    return E.way6plan;
  },
  // each time others are asked for, those of the time before stay out
  plan(T, he, x, n) {
    let W = null;
    for (let i = 0; i <= n; i++)
      W = Ways.plan(T, he, Object.assign({}, x, { key: x.key + (i || ""), not: W ? [...new Set(W.filter(Boolean).map((w) => w.k))] : [] }));
    return W;
  },
  next(k) {
    let v = Store("lyr_ways") || {},
      n = ((v[k] || 0) % 30) + 1;
    delete v[k];
    v[k] = n;
    let all = Object.keys(v);
    all.length > 200 && delete v[all[0]];
    Store("lyr_ways", v);
    return n;
  },
};
// the first time a theme comes up, one line says how to get another one
var Hint = {
  seen: !!Store("lyr_hint6"),
  k: "",
  at: 0,
  done: () => Hint.seen || ((Hint.seen = true), Store("lyr_hint6", 1)),
  frame(E, now) {
    if (Hint.seen) return;
    let k = Ways.on();
    if (k !== Hint.k) ((Hint.k = k), (Hint.at = now));
    if (!k || now - Hint.at < 2800 || !window.__toast || document.body.classList.contains("menu4")) return;
    Hint.done();
    window.__toast(
      matchMedia("(hover: hover)").matches ? "W brings another theme for the words" : `Menu, Styles has ${Object.keys(WayTag).length} themes for the words`,
      5200,
    );
  },
};
// what a preview shows: some lines of the song that is on, or three of our own
var themeDemo = () => {
  let L = nowInfo(),
    T = (L && L.lines) || [],
    S = ((L && L.plan) || {}).sections || [],
    s = S.filter((q) => !q.gap && T.slice(q.start, q.end + 1).filter((l) => l.words.length > 2).length > 2)[0];
  if (s) {
    let to = s.start,
      n = 0;
    // (three whole lines)
    for (; to < s.end && n < 3; to++) n += T[to].words.length && (T[to + 1] || {}).ln !== T[to].ln ? 1 : 0;
    return { E: { lines: T, meta: L.meta, seed: L.seed || 1, sKey: L.sKey || "x" }, from: s.start, to };
  }
  let t = 1,
    lines = ["Turn the lights down low", "Everybody knows this song", "Sing it back to me", "We are never going home"].map((x, i) => {
      let w = x.split(" "),
        t0 = t;
      t += 2.6;
      return {
        t: t0,
        text: x,
        ln: i,
        words: w.map((s, j) => ({
          s,
          a: t0 + (j * 1.9) / w.length,
          b: t0 + ((j + 1) * 1.9) / w.length,
          kw: "",
          hold: j === w.length - 1,
          punch: false,
        })),
      };
    });
  return { E: { lines, meta: { track: "Never Going Home", artist: "The Night Shift", art: "" }, seed: 3, sKey: "demo" }, from: 0, to: 3 };
};
// All cards share one sheet of styles. (A browser that cannot do that gets a copy for every card)
var themeSheet = (room) => {
  let T = themeSheet,
    css = document.getElementById("css6").textContent;
  try {
    T.one || (T.one = new CSSStyleSheet()).replaceSync(css);
    room.adoptedStyleSheets = [T.one];
    return [];
  } catch {
    return [H("style", {}, css)];
  }
};
// one card: a small still picture of the theme, and the real thing while you point at it
var themePicture = (id, X) => {
  let pic = H("div.wp6"),
    // (a room of its own, so that the styles of the menu stay outside)
    room = pic.attachShadow({ mode: "open" }),
    sheet = themeSheet(room),
    run = null,
    at = null,
    live = 0,
    D = Ways.list[id],
    make = (still) => {
      run && run.end();
      let U = cssUnits(D),
        w = 177.78 * U,
        box = H("div", { className: `w6 w6-${id}${D.full ? " full" : ""}${still ? " still" : " here"}` });
      room.replaceChildren(
        ...sheet,
        H(
          "div",
          {
            style: {
              position: "absolute",
              left: 0,
              top: 0,
              width: w + "px",
              height: 100 * U + "px",
              transformOrigin: "0 0",
              transform: `scale(${pic.offsetWidth / w})`,
            },
          },
          box,
        ),
      );
      run = Ways.play(id, box, X.E, X.from, X.to, { still });
      // the moment for the picture: near the end of the second line
      let l = run.lines,
        q = l[Math.min(1, l.length - 1)],
        z = l[l.length - 1];
      at = { t0: l[0].t - 0.3, t: q.words[q.words.length - 1].a + 0.06, end: z.words[z.words.length - 1].a + 1.2 };
    },
    frame = (re, now, dt, playing) => {
      try {
        run.frame({
          re,
          now,
          dt,
          beat: playing ? Math.pow(1 - ((now / 520) % 1), 3) : 0.4,
          phase: 0,
          bpm: 115,
          bass: 0.5,
          spec: null,
          playing,
          gl: null,
        });
      } catch (e) {
        console.error("theme preview " + id + ": " + (e.stack || e.message));
        live = 0;
      }
    };
  pic.still = () => {
    live = 0;
    make(true);
    frame(at.t, 4200, 0, false);
  };
  pic.live = () => {
    if (live || !run) return;
    make(false);
    live = 1;
    let t0 = performance.now(),
      last = t0,
      go = (now) => {
        if (!live || !pic.isConnected) return run && !pic.isConnected && run.end();
        requestAnimationFrame(go);
        if (now - last < 26) return;
        let re = at.t0 + (((now - t0) / 1000) % (at.end - at.t0));
        frame(re, now, Math.min(0.06, (now - last) / 1000), true);
        last = now;
      };
    requestAnimationFrame(go);
  };
  pic.stop = () => live && pic.still();
  return pic;
};
var themesTab = (grid, X) => {
  // the cards are drawn when they come into view, one after the other
  let todo = [],
    busy = false,
    step = () => {
      let p = todo.shift();
      if (!p) return (busy = false);
      p.isConnected && p.still();
      setTimeout(step, 24);
    },
    see = new IntersectionObserver(
      (l) =>
        l.forEach(
          (q) =>
            q.isIntersecting &&
            !q.target.done &&
            ((q.target.done = 1), todo.push(q.target), see.unobserve(q.target), busy || ((busy = true), setTimeout(step, 10))),
        ),
      { root: null, rootMargin: "160px" },
    );
  setTimeout(() => grid.querySelectorAll(".wp6").forEach((p) => see.observe(p)), 30);
  X;
};
// the demos show off some themes
Demo.ways = { 2: "letter", 3: "news", 4: "phone" };
KpopDemo.ways = { 1: "phone", 3: "cards", 4: "karaoke" };
