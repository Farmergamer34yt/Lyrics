// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// A show of its own for one song, made by a mod: sections that begin at a second, each with something to draw
var ModShow = {
  list: {},
  find(t) {
    if (!t || !t.track) return "";
    for (let id in ModShow.list) {
      let o = ModShow.list[id];
      if (o.re ? o.re.test(t.track) && (!o.who || o.who.test(t.artist || "")) : Songs.is(o, t.track, t.artist)) return id;
    }
    return "";
  },
  add(m, o) {
    if (!o.title) throw Error("A show needs the title of its song");
    let id = "mod:" + AddMod.key(m, o.name || (typeof o.title === "string" ? o.title : "show")),
      g = (f, w) => (typeof f === "function" ? Mods.guard(m, w, f.bind(o)) : null),
      un = [];
    ModShow.list[id] = {
      id,
      m,
      title: typeof o.title === "string" ? o.title : "",
      artist: typeof o.artist === "string" ? o.artist : "",
      re: o.title instanceof RegExp ? o.title : null,
      who: o.artist instanceof RegExp ? o.artist : null,
      name: Names.clean(o.name || String(o.title)),
      colors: o.colors,
      crowd: !!o.crowd,
      start: g(o.start, "show start"),
      word: g(o.word, "show word"),
      draw: g(o.draw, "show draw"),
      front: g(o.front, "show front"),
      secs: (o.sections && o.sections.length ? o.sections : [{ at: 0 }])
        .map((s, i) =>
          Object.assign({}, s, {
            at: +s.at || 0,
            name: s.name || "part" + (i + 1),
            draw: g(s.draw, "show " + (s.name || i)),
            front: g(s.front, "show " + (s.name || i)),
          }),
        )
        .sort((a, b) => a.at - b.at),
    };
    if (o.style) {
      let [css, from] = AddMod.textOf(m, o.style);
      un.push(AddMod.style(m, AddMod.scope(css, { show: `#w .ls.ms-${id.slice(4)}` }), from));
    }
    return () => (un.forEach((f) => f()), delete ModShow.list[id]);
  },
  make(root, S, X) {
    let G = { on: !1, id: "", skip: new Set(), crowd: 0, cols: null, tint: "#fff", label: "" },
      d = null,
      sec = -1,
      since = 0,
      bk = root.querySelector(".sgb"),
      fg = root.querySelector(".sgf"),
      art = null,
      size = (c) => {
        let q = Gfx.cv(),
          w = Math.round(innerWidth * q),
          h = Math.round(innerHeight * q);
        (c.width !== w || c.height !== h) && ((c.width = w), (c.height = h));
        let g = c.getContext("2d");
        (g.setTransform(1, 0, 0, 1, 0, 0), g.clearRect(0, 0, w, h), g.setTransform(q, 0, 0, q, 0, 0));
        ((c.style.opacity = 1), (c.style.visibility = "visible"));
        return g;
      };
    G.load = (id) => ((d = ModShow.list[id]), (G.id = id), (G.label = d ? d.name : ""));
    G.start = () => {
      if (!d) return;
      ((G.on = !0), (sec = -1), (window.__songOwn = !0));
      root.classList.add("show", "ms-" + G.id.slice(4));
      d.start && d.start();
    };
    G.stop = () => {
      if (!G.on) return;
      ((G.on = !1), (window.__songOwn = !1), (G.cols = null));
      root.classList.remove("show", "ms-" + G.id.slice(4));
      [bk, fg].forEach((c) => (c.style.opacity = 0));
      G.id = "";
    };
    G.next = () => {};
    G.word = (y, el) => (d && d.word ? d.word({ text: y.s, start: y.a, end: y.b, element: el }) === !0 : !1);
    G.tick = (T) => {
      if (!d || ModShow.list[G.id] !== d) return;
      root.classList.contains("show") || root.classList.add("show", "ms-" + G.id.slice(4));
      let i = 0;
      while (i + 1 < d.secs.length && T.re >= d.secs[i + 1].at) i++;
      if (i !== sec) ((sec = i), (since = T.now));
      let s = d.secs[i],
        end = d.secs[i + 1] ? d.secs[i + 1].at : S.dur || s.at + 30,
        c = s.colors || d.colors,
        url = (window.__np || {}).art || "";
      if (c && c.length > 1 && c.every(AddMod.isHex)) ((G.cols = AddMod.hexes([c[0], c[1], c[2] || "#fff4e0"])), (G.tint = c[0]));
      if (url && (!art || art._s !== url)) ((art = new Image()), (art._s = url), (art.src = url));
      let F = Object.create(Mods.F);
      Object.assign(F, {
        section: s,
        name: s.name,
        number: i,
        since: (T.now - since) / 1000,
        progress: Math.min(1, Math.max(0, (T.re - s.at) / Math.max(1, end - s.at))),
        cover: art && art.complete && art.width ? art : null,
      });
      let f = s.draw || d.draw,
        g = size(bk);
      f && (g.save(), f(g, F), g.restore());
      let f2 = s.front || d.front;
      if (f2 && !Calm.on) ((g = size(fg)), g.save(), f2(g, F), g.restore());
      else fg.style.opacity = 0;
      G.crowd = d.crowd || s.crowd ? 1 : 0;
    };
    G.info = () => ({ sec, id: G.id });
    return G;
  },
};
