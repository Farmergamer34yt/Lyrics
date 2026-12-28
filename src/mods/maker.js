// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// The note maker: your own notes for Hit the beat, on top of the song that plays.
// Play along with the keys of the game, or click notes into the grid. Everything can be moved, stretched and taken back.
var Maker = {
  el: null,
  LANE: ["#ff4a8f", "#ffb02e", "#2ee6a6", "#3aa5ff", "#a86cff"],
  SNAP: [
    ["Free", 0],
    ["Beats", 1],
    ["Halves", 2],
    ["Quarters", 4],
    ["Eighths", 8],
    ["Triplets", 3],
  ],
  open() {
    let s = Songs.now();
    if (!s) return toast("Play a song first");
    Maker.close();
    Menu.close();
    setPref({ party: 0 });
    let q = Songs.of(s.title, s.artist, "map"),
      M = Maker;
    Object.assign(M, {
      s,
      levels: {},
      lv: 1,
      snap: 2,
      zoom: 2.6,
      v: null,
      undo: [],
      redo: [],
      rec: !1,
      down: {},
      sel: null,
      drag: null,
      bpm: 0,
      first: 0,
      dirty: !1,
      tick: !1,
      flash: [],
    });
    if (q)
      for (let k in q.map.levels) M.levels[k] = q.map.levels[k].map((n) => ({ t: n.t, lane: n.lane, len: n.len, star: !!n.od && q.mine }));
    if (q) ((M.bpm = q.map.bpm), (M.first = q.map.first), (M.by = q.map.by));
    // (another version of the song: the notes stand where they are heard here, and go back to their own times in the file)
    let move = q ? Songs.moved(q) : 0;
    M.move = q && q.mine ? move : 0;
    if (move) (Object.values(M.levels).forEach((l) => l.forEach((n) => (n.t += move))), (M.first += move));
    let have = Object.keys(M.levels).map(Number);
    have.length && !have.includes(1) && (M.lv = have[0]);
    let keys = Object.assign({}, { l0: "KeyD", l1: "KeyF", l2: "KeyJ", l3: "KeyK", l4: "KeyL" }, (Store("lyr_fest") || {}).kb);
    M.keys = [0, 1, 2, 3, 4].map((i) => keys["l" + i]);
    M.cv = H("canvas");
    M.side = H("div.mks7");
    M.map = H("canvas.mkm7", { width: 60, height: 700, title: "The whole song. Click to go there" });
    M.el = H("div.mk7", {}, M.cv, M.map, M.side);
    document.body.append(M.el);
    document.body.classList.add("make7");
    for (let [n, f] of M.ears) (n.startsWith("key") ? window : M.cv).addEventListener(n, f, !0);
    M.map.onclick = (e) => {
      let b = M.map.getBoundingClientRect();
      M.go((1 - (e.clientY - b.top) / b.height) * M.dur());
    };
    M.panel();
    M.raf = requestAnimationFrame(M.frame);
    M.auto(!0);
  },
  close() {
    if (!Maker.el) return;
    cancelAnimationFrame(Maker.raf);
    for (let [n, f] of Maker.ears) window.removeEventListener(n, f, !0);
    Maker.el.remove();
    Maker.el = null;
    document.body.classList.remove("make7");
  },
  L: () => window.__lyr,
  dur: () => (Maker.L() && Maker.L().dur) || Maker.s.length || 240,
  // the second of the song that is in the ear, like in the game
  shift: () => SYNC.lat() + offsetFor(Maker.s.key) - SYNC.lag(Maker.s.key) + (Maker.L().offset || 0),
  ear() {
    let p = SYNC.pos(Maker.s.key, performance.now());
    return p != null ? p - SYNC.lat() : (Maker.L().re || 0) - Maker.shift();
  },
  at: () => (Maker.v != null ? Maker.v : Maker.ear()),
  playing: () => clockPlaying(),
  go(t) {
    let L = Maker.L();
    t = Math.max(0, Math.min(Maker.dur(), t));
    if (Maker.playing()) ((Maker.v = null), L.seek(t + SYNC.lat()));
    else Maker.v = t;
  },
  toggle() {
    let L = Maker.L();
    if (!Maker.playing() && Maker.v != null) {
      L.seek(Maker.v + SYNC.lat());
      Maker.v = null;
    }
    L.playpause();
  },
  grid() {
    let T = SYNC.tune(),
      tn = T && T.state ? T.tn : null;
    if (tn && T.known > 0.6 && Maker.gridOf !== tn.rev) {
      ((Maker.g = BEAT.grid(tn)), (Maker.gridOf = tn.rev));
      if (Maker.g && !Maker.bpm) Maker.found = Maker.g.bpm || 60 / Maker.g.T;
    }
    if (Maker.bpm) {
      let q = 60 / Maker.bpm,
        f = Maker.first;
      return { T: q, beat: (k) => f + k * q, where: (t) => (t - f) / q };
    }
    return Maker.g || null;
  },
  snapped(t) {
    let n = Maker.SNAP[Maker.snap][1],
      g = Maker.grid();
    if (!n || !g) return t;
    return g.beat(Math.round(g.where(t) * n) / n);
  },
  notes: () => (Maker.levels[Maker.lv] = Maker.levels[Maker.lv] || []),
  // everything can be taken back
  mark() {
    Maker.undo.push(JSON.stringify([Maker.lv, Maker.notes()]));
    Maker.undo.length > 120 && Maker.undo.shift();
    ((Maker.redo = []), (Maker.dirty = !0));
  },
  back(a, b) {
    if (!Maker[a].length) return;
    let [lv, l] = JSON.parse(Maker[a].pop());
    Maker[b].push(JSON.stringify([lv, Maker.levels[lv] || []]));
    ((Maker.levels[lv] = l), (Maker.lv = lv), (Maker.sel = null));
    Maker.panel();
  },
  put(t, lane, len = 0) {
    let N = Maker.notes(),
      same = N.find((n) => n.lane === lane && Math.abs(n.t - t) < 0.03);
    if (same) return same;
    let n = { t: +t.toFixed(3), lane, len };
    N.push(n);
    N.sort((a, b) => a.t - b.t);
    return n;
  },

  // ----- a first version from what the app hears
  async auto(quiet) {
    let S = Maker.L(),
      T = SYNC.tune(),
      tn = T && T.state ? T.tn : null;
    if (quiet) return;
    if (!tn || T.known < 0.5) return toast("The app has to hear the song once before it can suggest notes");
    let sh = Maker.shift(),
      W = [];
    S.lines.forEach((l) => l.words.forEach((w, i) => W.push({ a: w.a - sh, b: w.b - sh, s: w.s, ln: l.ln, i, lk: "", punch: !!w.punch })));
    let g = BEAT.grid(tn),
      dur = Maker.dur(),
      c = CHART.start({ part: 0, level: Maker.lv, key: Maker.s.key });
    CHART.extend(
      c,
      CHART.moments(W, BEAT.hits(tn, 0, dur), g, 0, dur, !0),
      g,
      dur - 0.7,
      (t) => W.some((w) => t > w.a - 0.7 && t < w.b + 0.7),
      (e) => (e.w && e.w.b - e.w.a > 0.5 ? e.w.b - e.w.a - 0.06 : 0),
    );
    Maker.mark();
    Maker.levels[Maker.lv] = c.notes.map((n) => ({
      t: +n.t.toFixed(3),
      lane: n.lane,
      len: n.len > 0.16 ? +n.len.toFixed(3) : 0,
      star: !!n.od,
    }));
    Maker.panel();
    toast(`${c.notes.length} notes to start from`);
  },
  async save() {
    let M = Maker,
      lv = {};
    for (let k in M.levels) M.levels[k].length && (lv[k] = M.levels[k].map((n) => Object.assign({}, n, { t: n.t - (M.move || 0) })));
    if (!Object.keys(lv).length) return (toast("There are no notes yet"), !1);
    let text = MapText.write({
        title: M.s.title,
        artist: M.s.artist,
        by: Songs.me() || "Me",
        bpm: M.bpm,
        first: M.first - (M.move || 0),
        levels: lv,
      }),
      q = Songs.own(M.s.title, M.s.artist);
    await Songs.keep(M.s, Object.assign({ map: "map.txt" }, q && Object.keys(q.links).length ? {} : { links: await Songs.here() }), {
      "map.txt": text,
    });
    M.dirty = !1;
    toast("Saved. Hit the beat plays these notes now");
    return !0;
  },
  async test() {
    if (!(await Maker.save())) return;
    let lv = Maker.lv,
      at = Maker.at(),
      f = window.__lyr.extra.fest;
    Maker.close();
    f.opt.level = lv;
    setPref({ party: 2, players: 0 });
    window.__lyr.seek(Math.max(0, at - 2));
    clockPlaying() || window.__lyr.playpause();
    let p = H("button.pill7", { type: "button", onClick: () => (p.remove(), Maker.open()) }, "Back to the note maker");
    document.querySelectorAll(".pill7").forEach((e) => e.remove());
    document.body.append(p);
  },
  leave() {
    if (!Maker.dirty) return Maker.close();
    Packs.show(
      H("h2", {}, "Save your notes?"),
      H("p", {}, "They are not saved yet."),
      H(
        "div.row4",
        {},
        button("Save them", () => (Packs.close(), Maker.save().then((ok) => ok && Maker.close())), !0),
        button("Throw them away", () => (Packs.close(), Maker.close())),
        button("Go on", Packs.close),
      ),
    );
  },

  // ----- the panel at the side
  panel() {
    let M = Maker,
      N = M.notes(),
      n = (l) => (M.levels[l] || []).length,
      num = (k, name, step) => {
        let i = H("input", {
          type: "number",
          value: +(M[k] || (k === "bpm" ? M.found || 0 : 0)).toFixed(3) || "",
          step,
          "aria-label": name,
        });
        i.onchange = () => ((M[k] = Math.max(0, +i.value || 0)), (M.dirty = !0), M.panel());
        return H("label", {}, H("span", {}, name), i);
      };
    M.side.replaceChildren(
      H("h2", {}, M.s.title),
      H("p", {}, M.s.artist),
      H(
        "div.lvs7",
        {},
        MapText.LEVELS.map((l, i) =>
          H(
            "button",
            { type: "button", className: i === M.lv ? "cur" : "", onClick: () => ((M.lv = i), (M.sel = null), M.panel()) },
            l,
            H("small", {}, n(i) ? String(n(i)) : ""),
          ),
        ),
      ),
      H(
        "div.row4",
        {},
        (M.playBtn = button(M.playing() ? "Pause" : "Play", M.toggle, !0)),
        H(
          "button.btn4.rec7",
          { type: "button", "aria-pressed": String(M.rec), onClick: () => ((M.rec = !M.rec), M.panel()) },
          M.rec ? "Recording" : "Record",
        ),
      ),
      H(
        "p.sm7",
        {},
        M.rec
          ? `Play along on ${M.keys.map((k) => k.replace(/^(Key|Digit)/, "")).join(" ")}. Hold a key for a long note.`
          : "Click to put a note, pull it up to make it long. Click it again to take it away.",
      ),
      H("h3", {}, "Snap to"),
      segments(
        M.SNAP.map((x) => x[0]),
        M.snap,
        (i) => ((M.snap = i), M.panel()),
      ),
      H("h3", {}, "Beat"),
      H(
        "div.bt7",
        {},
        num("bpm", "Tempo", 0.001),
        num("first", "First beat", 0.001),
        button("Tap it", () => M.tap()),
        button(
          "Beat 1 is here",
          () => (
            (M.first = +(M.at() % (60 / (M.bpm || M.found || 120))).toFixed(3)),
            M.bpm || (M.bpm = +(M.found || 120).toFixed(3)),
            (M.dirty = !0),
            M.panel()
          ),
        ),
      ),
      H(
        "div.row4",
        {},
        button("Suggest notes", () => M.auto()),
        N.length > 0 &&
          M.lv > 0 &&
          button(
            "Copy to " + MapText.LEVELS[M.lv - 1],
            () => (
              (M.levels[M.lv - 1] = MapText.thin(
                N.map((x) => Object.assign({}, x)),
                M.lv - 1,
                { bpm: M.bpm || M.found || 0, first: M.first },
              )),
              (M.lv -= 1),
              (M.dirty = !0),
              M.panel()
            ),
          ),
      ),
      H(
        "div.row4",
        {},
        button("Undo", () => M.back("undo", "redo")),
        button("Redo", () => M.back("redo", "undo")),
        H(
          "button.btn4",
          { type: "button", "aria-pressed": String(M.tick), onClick: () => ((M.tick = !M.tick), M.panel()) },
          M.tick ? "Notes click" : "Notes are silent",
        ),
      ),
      N.length > 0 ? Mods.sure("Clear this level", "Really clear it?", () => (M.mark(), (M.levels[M.lv] = []), M.panel())) : "",
      H(
        "div.row4.end7",
        {},
        button("Try it", M.test, !0),
        button("Save", () => M.save()),
        button("Share", () => M.save().then((ok) => ok && Songs.share(M.s))),
        button("Close", M.leave),
      ),
    );
  },
  tap() {
    let t = Maker.at(),
      l = (Maker.taps = (Maker.taps || [])
        .filter((x) => t - x < 2.5 * Maker.taps.length && t > x)
        .concat(t)
        .slice(-16));
    if (l.length < 4) return toast(`${4 - l.length} more`);
    let q = (l[l.length - 1] - l[0]) / (l.length - 1);
    ((Maker.bpm = +(60 / q).toFixed(2)), (Maker.first = +(l[0] % q).toFixed(3)), (Maker.dirty = !0));
    Maker.panel();
  },

  // ----- keys, mouse
  key(e) {
    let M = Maker,
      dn = e.type === "keydown";
    if (Packs.box || Menu.isOpen || /^(INPUT|TEXTAREA)$/.test((e.target || {}).tagName || "")) return;
    let eat = () => (e.preventDefault(), e.stopImmediatePropagation()),
      lane = M.keys.indexOf(e.code);
    if (e.metaKey || e.ctrlKey) {
      if (dn && e.code === "KeyZ") return (eat(), e.shiftKey ? M.back("redo", "undo") : M.back("undo", "redo"));
      if (dn && e.code === "KeyS") return (eat(), M.save());
      return;
    }
    if (lane >= 0) {
      eat();
      if (e.repeat) return;
      if (dn) {
        M.flash[lane] = performance.now();
        if (!M.rec && M.playing()) return;
        M.mark();
        M.down[lane] = { n: M.put(M.snapped(M.at() - (M.playing() ? 0.012 : 0)), lane), t: M.at() };
      } else if (M.down[lane]) {
        let d = M.down[lane],
          len = M.at() - d.t;
        delete M.down[lane];
        len > 0.28 && (d.n.len = +Math.max(0.2, M.snapped(d.n.t + len) - d.n.t).toFixed(3));
        M.panel();
      }
      return;
    }
    if (!dn) return e.stopImmediatePropagation();
    let g = M.grid(),
      st = g ? g.T / (M.SNAP[M.snap][1] || 1) : 0.1;
    if (e.code === "Space") (eat(), e.repeat || M.toggle(), setTimeout(M.panel, 200));
    else if (e.code === "ArrowUp" || e.code === "ArrowDown") (eat(), M.go(M.at() + (e.code === "ArrowUp" ? st : -st)));
    else if (e.code === "ArrowRight" || e.code === "ArrowLeft") (eat(), M.go(M.at() + (e.code === "ArrowRight" ? 5 : -5)));
    else if ((e.code === "Delete" || e.code === "Backspace") && M.sel)
      (eat(), M.mark(), (M.levels[M.lv] = M.notes().filter((n) => n !== M.sel)), (M.sel = null), M.panel());
    else if (e.code === "KeyR") (eat(), (M.rec = !M.rec), M.panel());
    else if (e.code === "KeyG" && M.sel) (eat(), M.mark(), (M.sel.star = !M.sel.star));
    else if (e.code === "Escape") (eat(), M.leave());
    else if (e.key.length === 1) eat();
  },
  // where on the canvas: x -> lane, y -> second
  geo() {
    let W = Maker.cv.clientWidth,
      Hh = Maker.cv.clientHeight,
      lw = Math.min(110, W / 7),
      x0 = W / 2 - lw * 2.5,
      y0 = Hh * 0.8,
      per = Hh / Maker.zoom / 1.25; // pixels for one second
    return { W, H: Hh, lw, x0, y0, per, y: (t) => y0 - (t - Maker.at()) * per, t: (y) => Maker.at() + (y0 - y) / per };
  },
  hit(e) {
    let G = Maker.geo(),
      b = Maker.cv.getBoundingClientRect(),
      x = e.clientX - b.left,
      y = e.clientY - b.top,
      lane = Math.floor((x - G.x0) / G.lw),
      t = G.t(y),
      n = Maker.notes().find((q) => q.lane === lane && y < G.y(q.t) + 15 && y > G.y(q.t + q.len) - 15);
    return { lane, t, n, y, tail: n && n.len > 0 && Math.abs(y - G.y(n.t + n.len)) < 14 };
  },
  mouse(e) {
    let M = Maker,
      h = M.hit(e);
    if (e.type === "pointerdown") {
      if (h.lane < 0 || h.lane > 4) return;
      e.preventDefault();
      M.cv.setPointerCapture(e.pointerId);
      M.mark();
      // a note that sits where this click would snap to is the one that is meant
      h.n = h.n || M.notes().find((n) => n.lane === h.lane && Math.abs(n.t - M.snapped(h.t)) < 0.03);
      if (h.n) M.drag = { n: h.n, how: h.tail ? "tail" : "move", was: !0, t: h.t, t0: h.n.t, l0: h.n.lane, y: h.y };
      else M.drag = { n: M.put(M.snapped(h.t), h.lane), how: "tail", y: h.y };
      M.sel = M.drag.n;
    } else if (e.type === "pointermove" && M.drag) {
      let d = M.drag,
        G = M.geo();
      if (!d.on && Math.abs(h.y - d.y) < 7 && h.lane === d.n.lane) return;
      d.on = !0;
      if (d.how === "tail") {
        let len = M.snapped(G.t(h.y)) - d.n.t;
        d.n.len = len > 0.15 ? +len.toFixed(3) : 0;
      } else ((d.n.t = +Math.max(0, M.snapped(d.t0 + h.t - d.t)).toFixed(3)), (d.n.lane = Math.min(4, Math.max(0, h.lane))));
    } else if (e.type === "pointerup" && M.drag) {
      let d = M.drag;
      M.drag = null;
      // a click on a note takes it away
      if (d.was && !d.on) ((M.levels[M.lv] = M.notes().filter((n) => n !== d.n)), (M.sel = null));
      else M.notes().sort((a, b) => a.t - b.t);
      M.panel();
    } else if (e.type === "wheel") {
      e.preventDefault();
      if (e.ctrlKey || e.metaKey) M.zoom = Math.min(8, Math.max(1, M.zoom * (1 + e.deltaY * 0.004)));
      else M.go(M.at() - (e.deltaY / M.geo().per) * 0.9);
    }
  },
  click(t) {
    try {
      let a = (Maker.ac = Maker.ac || new (window.AudioContext || window.webkitAudioContext)()),
        o = a.createOscillator(),
        g = a.createGain();
      a.state === "suspended" && a.resume();
      ((o.frequency.value = 1100 + t * 180),
        (o.type = "triangle"),
        g.gain.setValueAtTime(0.22, a.currentTime),
        g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + 0.06));
      (o.connect(g), g.connect(a.destination), o.start(), o.stop(a.currentTime + 0.07));
    } catch {}
  },
  frame() {
    let M = Maker;
    if (!M.el) return;
    M.raf = requestAnimationFrame(M.frame);
    let s = Songs.now();
    if (s && s.key !== M.s.key) return M.dirty ? M.save().then(M.close) : M.close();
    let G = M.geo(),
      q = Math.min(2, devicePixelRatio || 1),
      g = M.cv.getContext("2d"),
      now = M.at(),
      N = M.notes(),
      pl = M.playing();
    if (M.cv.width !== Math.round(G.W * q) || M.cv.height !== Math.round(G.H * q))
      ((M.cv.width = Math.round(G.W * q)), (M.cv.height = Math.round(G.H * q)));
    g.setTransform(q, 0, 0, q, 0, 0);
    g.clearRect(0, 0, G.W, G.H);
    M.playBtn && M.playBtn._p !== pl && ((M.playBtn._p = pl), (M.playBtn.textContent = pl ? "Pause" : "Play"));
    // the lanes
    for (let l = 0; l < 5; l++) {
      let on = performance.now() - (M.flash[l] || -999) < 160 || M.down[l];
      ((g.fillStyle = Arcade.alpha(M.LANE[l], on ? 0.3 : l & 1 ? 0.055 : 0.09)), g.fillRect(G.x0 + l * G.lw, 0, G.lw, G.H));
    }
    // beats and what is between them
    let B = M.grid(),
      top = G.t(0),
      bot = G.t(G.H),
      n = Math.max(1, M.SNAP[M.snap][1]);
    ((g.font = "600 12px ui-rounded, -apple-system, system-ui, sans-serif"), (g.textAlign = "right"), (g.textBaseline = "middle"));
    if (B && G.per * B.T > 8)
      for (let k = Math.ceil(B.where(Math.max(0, bot)) * n); k <= B.where(top) * n && k < 1e5; k++) {
        let t = B.beat(k / n),
          y = G.y(t),
          full = k % n === 0,
          bar = full && (((k / n) % 4) + 4) % 4 === 0;
        ((g.fillStyle = `rgba(255,243,226,${bar ? 0.5 : full ? 0.22 : 0.08})`),
          g.fillRect(G.x0, y - (bar ? 1 : 0.5), G.lw * 5, bar ? 2 : 1));
        bar && ((g.fillStyle = "rgba(255,243,226,.5)"), g.fillText(String(Math.floor(k / n / 4) + 1), G.x0 - 12, y));
      }
    // the words, to find one's way
    ((g.textAlign = "left"), (g.font = "600 15px ui-rounded, -apple-system, system-ui, sans-serif"));
    let sh = M.shift();
    for (let l of M.L().lines || [])
      for (let w of l.words) {
        let t = w.a - sh;
        if (t < bot || t > top) continue;
        ((g.fillStyle = Math.abs(t - now) < 0.2 ? "#ffe27a" : "rgba(255,243,226,.62)"), g.fillText(w.s, G.x0 + G.lw * 5 + 16, G.y(t)));
      }
    // the notes
    for (let x of N) {
      if (x.t + x.len < bot || x.t > top) continue;
      let y = G.y(x.t),
        X = G.x0 + x.lane * G.lw,
        col = M.LANE[x.lane],
        hot = Math.abs(x.t - now) < 0.05;
      if (x.len)
        ((g.fillStyle = Arcade.alpha(col, 0.5)),
          g.beginPath(),
          g.roundRect(X + G.lw * 0.34, G.y(x.t + x.len), G.lw * 0.32, y - G.y(x.t + x.len), 8),
          g.fill());
      ((g.fillStyle = hot ? "#fff" : x.star ? "#ffe27a" : col), g.beginPath(), g.roundRect(X + 7, y - 10, G.lw - 14, 20, 10), g.fill());
      x === M.sel && ((g.strokeStyle = "#fff"), (g.lineWidth = 2.5), g.stroke());
      if (M.tick && pl && M.was_ != null && x.t > M.was_ && x.t <= now) M.click(x.lane);
    }
    M.was_ = now;
    // the line where they are played
    ((g.fillStyle = "#fff3e2"), g.fillRect(G.x0 - 8, G.y0 - 1.5, G.lw * 5 + 16, 3));
    ((g.textAlign = "center"),
      (g.font = "800 15px ui-rounded, -apple-system, system-ui, sans-serif"),
      (g.fillStyle = "rgba(255,243,226,.75)"));
    M.keys.forEach((k, l) => g.fillText(k.replace(/^(Key|Digit)/, "").replace("Semicolon", ";"), G.x0 + (l + 0.5) * G.lw, G.y0 + 26));
    let mm = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}.${Math.floor((t % 1) * 10)}`;
    g.fillText(mm(Math.max(0, now)), G.x0 + G.lw * 2.5, G.y0 + 52);
    // the whole song at the edge
    if (!M.mapAt || performance.now() - M.mapAt > 250) {
      M.mapAt = performance.now();
      let c = M.map.getContext("2d"),
        w = M.map.width,
        h = M.map.height,
        D = M.dur(),
        bins = new Array(100).fill(0);
      c.clearRect(0, 0, w, h);
      N.forEach((x) => bins[Math.min(99, Math.floor((x.t / D) * 100))]++);
      let m = Math.max(6, ...bins);
      bins.forEach(
        (v, i) => (
          (c.fillStyle = v ? "#ff4a8f" : "rgba(255,243,226,.14)"),
          c.fillRect(w - 6 - (v / m) * (w - 12), h - ((i + 1) * h) / 100, 6 + (v / m) * (w - 12), h / 100 - 1.5)
        ),
      );
      ((c.fillStyle = "#fff3e2"), c.fillRect(0, h - (now / D) * h - 1.5, w, 3));
    }
  },
};
Maker.ears = [
  ["keydown", (e) => Maker.key(e)],
  ["keyup", (e) => Maker.key(e)],
  ["pointerdown", (e) => Maker.mouse(e)],
  ["pointermove", (e) => Maker.mouse(e)],
  ["pointerup", (e) => Maker.mouse(e)],
  ["wheel", (e) => Maker.mouse(e)],
];
