// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// What the action games share: a canvas, the clock of the song, its words, keys, mouse, fingers and controllers, the score and the result.
// A game is a plain object, see games/cut-the-words.js and games/night-ride.js. Mods add their own with Lyrics.addGame({...}).
//   start(G)          a new song or a new try begins. G is an empty box for everything the game wants to remember
//   notes(G)          (optional) called when the words of the song are there or have moved: make your things from G.words or G.beats
//   frame(G, g)       draw one picture on the canvas g. G.t is the second of the song, G.dt the time since the last picture
//   press(G, what)    "left", "right", "up", "down", "ok" or "alt" was pressed (keys, controller, a swipe)
//   move(G, p)        the mouse or a finger moved: p.x, p.y and where it was before, p.px, p.py
//   goals             (optional) [["Cut 50 words", (G) => G.cuts > 49], ...] for the goals of a song
//   result(G)         (optional) more lines for the result: [["Words cut", 120], ...]
var Arcade = {
  IDS: [null, null, null, null, null, "cut", "ride", "tower", "orbit"], // the choice "party" as a number; mods add theirs at the end
  LV: ["Easy", "Normal", "Hard"],
  list: {},
  el: null,
  G: null,
  d: null,
  KEYS: {
    ArrowLeft: "left",
    KeyA: "left",
    ArrowRight: "right",
    KeyD: "right",
    ArrowUp: "up",
    KeyW: "up",
    ArrowDown: "down",
    KeyS: "down",
    Space: "ok",
    Enter: "ok",
    KeyE: "alt",
    KeyF: "alt",
  },
  PAD: {
    b14: "left",
    b15: "right",
    b12: "up",
    b13: "down",
    b0: "ok",
    b1: "down",
    b2: "left",
    b3: "up",
    b4: "left",
    b5: "right",
    b7: "ok",
    b6: "alt",
  },
  put(id, o) {
    Arcade.list[id] = Object.assign({ id, n: id, d: "" }, o);
    return o;
  },
  level: (id) => {
    let l = (Store("lyr_arcade_lv") || {})[id];
    return l == null ? 1 : l;
  },
  setLevel(id, l) {
    Store("lyr_arcade_lv", Object.assign(Store("lyr_arcade_lv") || {}, { [id]: l }));
    Arcade.d && Arcade.d.id === id && Arcade.fresh();
  },
  // what makes it harder, and is worth more
  MORE: { fast: ["Faster", "Everything comes quicker", 0.25], one: ["One life", "The first mistake ends it", 0.5] },
  // the colors of all these games, and what there is to collect in them: what comes from the song, or something of your own
  look: () => Store("lyr_arcade_look") || {},
  setLook(k, v) {
    Store("lyr_arcade_look", Object.assign({}, Arcade.look(), { [k]: v }));
    Arcade.note_ = Arcade.look_ = null;
  },
  colors(own) {
    let l = Arcade.look_ || (Arcade.look_ = Arcade.look()),
      c = l.color && Fest.LOOKS.find((q) => q[0] === l.color);
    return c && c[1] ? c[1] : own;
  },
  more: (id) => (Store("lyr_arcade_more") || {})[id] || {},
  setMore(id, k, on) {
    let all = Store("lyr_arcade_more") || {};
    all[id] = Object.assign({}, all[id], { [k]: on ? 1 : 0 });
    Store("lyr_arcade_more", all);
    Arcade.d && Arcade.d.id === id && Arcade.fresh();
  },
  // extras that come along now and then: what they are called, their color, and how long they last
  GIFT: {
    double: ["Double points", "#ffd34d", 10],
    shield: ["Shield: the next mistake is free", "#6fe3ff", 0],
    magnet: ["Magnet: everything comes to you", "#ff7ad1", 7],
    heart: ["Energy", "#7df0b0", 0],
  },
  best: (id, key) => ((Store("lyr_arcade") || {})[id] || {})[key],
  songKey: () => {
    let L = window.__lyr;
    return L && L.meta && L.meta.track ? L.meta.artist + " - " + L.meta.track : "";
  },

  // ----- on and off
  set(id) {
    if ((Arcade.d ? Arcade.d.id : "") === (id || "")) return;
    Arcade.stop();
    let d = Arcade.list[id];
    if (!d) return;
    Arcade.d = d;
    let el = (Arcade.el = H(
      "div.arc7." + d.id,
      {},
      (Arcade.cv = H("canvas")),
      H(
        "div.top7",
        {},
        H("button.pause7", {
          type: "button",
          title: d.typed ? "Pause (Space)" : "Pause (P)",
          "aria-label": "Pause",
          html: ICONS.pause,
          onClick: (e) => (e.currentTarget.blur(), window.__lyr && window.__lyr.playpause()),
        }),
        (Arcade.fuel = H("div.fuel7", { title: "Energy" }, H("i"), H("u"))),
        H("span.lv7", {}, Arcade.LV[Arcade.level(d.id)]),
      ),
      H(
        "div.pts7",
        {},
        (Arcade.pts = H("b", {}, "0")),
        (Arcade.mul = H("span", {}, "")),
        (Arcade.race = H("em", { title: "Compared with your best run on this song" }, "")),
      ),
      (Arcade.gifts = H("div.gift7")),
      (Arcade.said = H("div.say7")),
      (Arcade.hint = H("div.hint7")),
      (Arcade.card = H("div.card7")),
    ));
    document.body.append(el);
    Arcade.g = Arcade.cv.getContext("2d");
    Arcade.was = {};
    Arcade.rest = {};
    // (a button that is still held down from the menu does not count)
    for (let p of (navigator.getGamepads && navigator.getGamepads()) || [])
      p && p.buttons.forEach((b, i) => b.pressed && ((Arcade.was[p.index] = Arcade.was[p.index] || {})["b" + i] = 1));
    for (let [n, f, o] of Arcade.ears) window.addEventListener(n, f, o);
    Arcade.timer = setInterval(Arcade.pads, 6);
    document.body.classList.add("play7");
    SYNC.play("game", !0);
    Arcade.fresh();
  },
  stop() {
    if (!Arcade.d) return;
    Arcade.d.stop && Arcade.d.stop(Arcade.G);
    clearInterval(Arcade.timer);
    for (let [n, f, o] of Arcade.ears) window.removeEventListener(n, f, o);
    Arcade.el.remove();
    document.body.classList.remove("play7", "done7");
    Arcade.el = Arcade.d = Arcade.G = null;
    SYNC.play("game", !1);
  },
  fresh() {
    let d = Arcade.d;
    if (!d) return;
    Arcade.shut();
    let G = (Arcade.G = Arcade.box(d));
    Arcade.lines = null;
    Arcade.pts._v = Arcade.mul._v = Arcade.race._v = Arcade.gifts._v = null;
    Arcade.el.classList.remove("hot7");
    let old = Arcade.best(d.id, G.key + "|" + G.level);
    ((G.record = old ? old.s : 0), (G.ghost = (old && old.r) || null));
    G.goals = G.key ? Club.goals(d, G.key).map(([text, f], i) => ({ text, f, i, done: !!(Club.done(d.id, G.key) & (1 << i)) })) : [];
    G.day = Club.today();
    d.start(G);
  },
  // everything one try needs to remember
  box(d) {
    let more = Arcade.more(d.id),
      G = {
        key: Arcade.songKey(),
        level: Arcade.level(d.id),
        t: 0,
        dt: 0,
        W: innerWidth,
        H: innerHeight,
        u: innerHeight / 100,
        score: 0,
        combo: 0,
        best: 0,
        hit: 0,
        seen: 0,
        energy: 1,
        fast: !!more.fast,
        one: !!more.one,
        pace: more.fast ? 0.78 : 1, // how long things can be seen
        bonus: 1 + (more.fast ? Arcade.MORE.fast[2] : 0) + (more.one ? Arcade.MORE.one[2] : 0),
        power: {}, // extras that are on: { double: until }
        gifts: 0,
        fever: 0, // fills up with every hit. When it is full, everything counts double for a while
        hot: 0,
        fevers: 0,
        run: [], // the score every four seconds, to race against
        words: [],
        beats: [],
        cols: ["#ff4a8f", "#3aa5ff", "#ffc22e"],
        get colors() {
          return G.cols;
        },
        dev: Touch.is ? "touch" : "mouse",
        beat: 0,
        phase: 0,
        stick: [0, 0, 0, 0],
        from: null,
        // points, with the combo on top; the energy comes back a little
        gain(n, more = 0.02) {
          G.combo++;
          G.hit++;
          G.seen++;
          G.best = Math.max(G.best, G.combo);
          let m = G.multi() * (G.hot > G.t ? 2 : 1) * (G.has("double") ? 2 : 1) * G.bonus,
            v = Math.round(n * m);
          G.score += v;
          if (G.hot <= G.t && (G.fever += n > 40 ? 1 / 34 : 1 / 120) >= 1)
            ((G.fever = 0), (G.hot = G.t + 9), G.fevers++, G.say("Fever: everything counts double", "#ffd34d"), G.rumble(0.7, 220));
          G.energy = Math.min(1, G.energy + more);
          return v;
        },
        lose(n = 0.1) {
          if (G.power.shield && n > 0.03) {
            (delete G.power.shield, G.seen++, G.say("The shield took it", "#6fe3ff"));
            return;
          }
          if (G.one && n > 0.03) ((G.energy = 0), (G.combo = 0), G.seen++);
          G.fever *= 0.6;
          G.combo > 9 && G.say("Combo lost", "#b9b2c8");
          G.combo = 0;
          G.seen++;
          G.energy = Math.max(0, G.energy - n * [0.45, 1, 1.5][G.level]);
        },
        has: (k) => G.power[k] > G.t,
        // an extra was caught
        give(k) {
          let [text, col, s] = Arcade.GIFT[k];
          G.gifts++;
          G.power[k] = s ? G.t + s : 1e9;
          if (k === "heart") (delete G.power.heart, (G.energy = Math.min(1, G.energy + 0.4)));
          G.say(text, col);
          G.rumble(0.5, 90);
        },
        // is it time for an extra? Asked by the games when they put something out for second t
        gift(t) {
          if (G.giftAt == null) G.giftAt = Math.max(G.from || 0, G.t) + 14;
          if (t < G.giftAt || !G.key) return null;
          let r = Arcade.rnd(G, t * 0.77)();
          G.giftAt = t + 19 + r * 9;
          return G.energy < 0.45
            ? "heart"
            : G.power.shield
              ? r < 0.5
                ? "double"
                : "magnet"
              : ["double", "shield", "magnet"][Math.floor(r * 3)];
        },
        multi: () => Math.min(8, 1 + Math.floor(G.combo / 8)),
        say(t, col) {
          Arcade.said && Arcade.G === G && Arcade.said.replaceChildren(H("span", { style: { color: col || "#fff3e2" } }, t));
        },
        rumble(k = 0.5, ms = 120) {
          Touch.buzz(k, ms);
          for (let p of (navigator.getGamepads && navigator.getGamepads()) || [])
            if (p && p.vibrationActuator && p.vibrationActuator.playEffect)
              try {
                let r = p.vibrationActuator.playEffect("dual-rumble", { duration: ms, strongMagnitude: k, weakMagnitude: k });
                r && r.catch && r.catch(() => {});
              } catch {}
        },
      };
    return G;
  },
  // a still picture of a game, for the page where one is picked
  preview(id, cv) {
    let d = Arcade.list[id],
      G = Arcade.box(d),
      q = Math.max(1, devicePixelRatio || 1),
      W = cv.clientWidth || 400,
      Hh = cv.clientHeight || 200;
    ((cv.width = W * q), (cv.height = Hh * q));
    let g = cv.getContext("2d");
    g.scale(q, q);
    d.zoom && (g.translate(W / 2, Hh * 0.5), g.scale(d.zoom, d.zoom), g.translate(-W / 2, -Hh * 0.66));
    Object.assign(G, { W, H: Hh, u: Hh / 100, dt: 0.016, t: 40, level: 1, playing: !0, key: "preview", rumble() {} });
    try {
      d.start(G);
      d.preview && d.preview(G);
      d.frame(G, g);
    } catch (e) {
      console.warn(id, e);
    }
  },

  // ----- the words of the song, and the beats where nobody sings
  read(S) {
    let G = Arcade.G,
      text = {};
    G.words = [];
    S.lines.forEach((l, li) =>
      l.words.forEach((w, wi) => {
        let s = w.s.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "") || w.s;
        text[l.ln] = (text[l.ln] || 0) + 1;
        G.words.push({
          t: w.a,
          start: w.a,
          end: w.b,
          s,
          text: s,
          line: l.ln == null ? li : l.ln,
          li,
          wi,
          i: text[l.ln] - 1,
          key: !!w.kw,
          long: !!w.hold || w.b - w.a > 0.9,
        });
      }),
    );
    G.words.sort((a, b) => a.t - b.t);
    G.id = (G.id || 0) + 1;
    Arcade.d.notes && Arcade.d.notes(G);
  },
  // the beats from a to b, in seconds of the song
  beatsIn(a, b) {
    let T = SYNC.tune(),
      tn = T && T.state ? T.tn : null,
      out = [],
      sh = SYNC.lat() + offsetFor(Arcade.songKey()) - SYNC.lag(Arcade.songKey());
    if (tn && Arcade.gridOf !== tn.rev + Arcade.songKey()) {
      try {
        Arcade.grid = BEAT.grid(tn);
      } catch {
        Arcade.grid = null;
      }
      Arcade.gridOf = tn.rev + Arcade.songKey();
    }
    let g = tn && Arcade.grid;
    if (g) for (let k = Math.ceil(g.where(a - sh)); g.beat(k) < b - sh && out.length < 400; k++) out.push({ t: g.beat(k) + sh, k });
    else {
      let q = 60 / Math.max(60, Math.min(190, Arcade.bpm || 110));
      for (let k = Math.ceil((a - (Arcade.off || 0)) / q); (Arcade.off || 0) + k * q < b && out.length < 400; k++)
        out.push({ t: (Arcade.off || 0) + k * q, k });
    }
    return out;
  },

  // ----- one picture
  frame(x) {
    let G = Arcade.G,
      d = Arcade.d;
    if (!d) return;
    let key = Arcade.songKey(),
      S = x.S;
    if (G.key !== key) {
      // the next song
      let old = Arcade.on;
      if (!old && G.seen > 11 && G.dur && G.t > G.dur * 0.6) (Arcade.finish(), (old = Arcade.on));
      let keep = old ? Arcade.card.firstChild : null;
      Arcade.fresh();
      G = Arcade.G;
      if (keep) (Arcade.card.replaceChildren(keep), (Arcade.on = old), document.body.classList.add("done7"));
    }
    if (Arcade.lines !== S.lines) ((Arcade.lines = S.lines), Arcade.read(S));
    Arcade.now = performance.now();
    let back = x.re < G.t - 1.2;
    if (back && x.re < 4 && G.seen) {
      // (it may be the next song, which says its name a moment later: then its result stays for a while)
      let old = Arcade.on,
        keep = old && Arcade.card.firstChild;
      Arcade.fresh();
      if (keep)
        (Arcade.card.replaceChildren(keep), (Arcade.on = old), (old.back = performance.now()), document.body.classList.add("done7"));
      return;
    }
    G.dt = Math.min(0.05, x.dt || 0.016);
    G.jump = Math.abs(x.re - G.t) > 1.2;
    G.t = x.re;
    G.dur = S.dur || 0;
    G.playing = x.playing && !Menu.isOpen;
    // (in a break the bar with the way out stands there)
    x.playing || Menu.isOpen || wakeUp();
    ((G.beat = x.beat || 0), (G.phase = x.phase || 0), (Arcade.bpm = x.bpm || 110));
    x.phase != null && (Arcade.off = x.re - (x.phase * 60) / Arcade.bpm);
    G.cols = Arcade.colors(x.cols && x.cols.length > 2 ? x.cols : G.cols);
    G.from == null && G.t > 0 && (G.from = G.t);
    let q = Gfx.dots(Math.min(Math.max(1, devicePixelRatio || 1), [1, 1, 1.75][Gfx.v.game] || 1)),
      W = innerWidth,
      Hh = innerHeight,
      cv = Arcade.cv;
    ((G.W = W), (G.H = Hh), (G.u = Hh / 100));
    if (cv.width !== Math.round(W * q) || cv.height !== Math.round(Hh * q))
      ((cv.width = Math.round(W * q)), (cv.height = Math.round(Hh * q)));
    let g = Arcade.g;
    g.setTransform(q, 0, 0, q, 0, 0);
    g.clearRect(0, 0, W, Hh);
    ((g.globalAlpha = 1), (g.globalCompositeOperation = "source-over"));
    try {
      d.frame(G, g);
    } catch (e) {
      Arcade.oops = (Arcade.oops || 0) + 1;
      Arcade.oops < 4 && console.warn(d.id, e);
    }
    // what stands around it
    let put = (el, v) => el._v !== v && ((el._v = v), (el.textContent = v));
    put(Arcade.pts, Math.round(G.score).toLocaleString("en-US"));
    let times = G.multi() * (G.hot > G.t ? 2 : 1) * (G.has("double") ? 2 : 1);
    put(Arcade.mul, times > 1 ? times + "\u00d7  " + G.combo : G.combo > 2 ? String(G.combo) : "");
    let e = G.energy.toFixed(2);
    Arcade.fuel._v !== e &&
      ((Arcade.fuel._v = e), Arcade.fuel.style.setProperty("--e", e), Arcade.fuel.classList.toggle("low", G.energy < 0.26));
    let tip = Arcade.on
      ? ""
      : !key
        ? "Play a song. Its words come flying"
        : !G.playing && !Menu.isOpen
          ? Touch.is
            ? "Paused"
            : "Paused. P goes on"
          : G.tip || "";
    Arcade.hint._v !== tip && ((Arcade.hint._v = tip), Arcade.hint.replaceChildren(tip ? H("span", {}, tip) : ""));
    // extras that are on, the fever, the race against the best run
    let chips = Object.keys(G.power)
      .filter((k) => G.has(k))
      .map((k) => k + (G.power[k] > 1e8 ? "" : Math.ceil(G.power[k] - G.t)))
      .join();
    if (Arcade.gifts._v !== chips) {
      Arcade.gifts._v = chips;
      Arcade.gifts.replaceChildren(
        ...Object.keys(G.power)
          .filter((k) => G.has(k))
          .map((k) => {
            let left = G.power[k] > 1e8 ? "" : String(Math.ceil(G.power[k] - G.t));
            return H("span", { style: { "--c": Arcade.GIFT[k][1] } }, Arcade.GIFT[k][0].split(":")[0], left && H("b", {}, left));
          }),
      );
    }
    let hot = G.hot > G.t,
      f = (hot ? (G.hot - G.t) / 9 : G.fever).toFixed(2);
    Arcade.fuel._f !== f && ((Arcade.fuel._f = f), Arcade.fuel.style.setProperty("--f", f));
    Arcade.el.classList.contains("hot7") !== hot && Arcade.el.classList.toggle("hot7", hot);
    if (G.playing && !G.over && !G.jump) {
      let i = Math.floor(G.t / 4);
      G.run[i] == null && (G.run[i] = Math.round(G.score));
      let g = G.ghost,
        diff = g && (G.from || 0) < 25 && g[i] != null ? Math.round(G.score - (g[i] + ((g[i + 1] ?? g[i]) - g[i]) * (G.t / 4 - i))) : null;
      if (Arcade.now - (Arcade.raced || 0) > 400) {
        Arcade.raced = Arcade.now;
        put(Arcade.race, diff == null || i < 2 ? "" : (diff < 0 ? "\u2212" : "+") + Math.abs(diff).toLocaleString("en-US"));
        Arcade.race.classList.toggle("behind", diff < 0);
        Arcade.check(G);
      }
    }
    // the end
    if (!Arcade.on && !G.over) {
      let last = G.words.length ? G.words[G.words.length - 1].end : 0,
        end = G.dur ? Math.min(G.dur - 1.2, last ? Math.max(last + 3, G.dur - 12) : 1e9) : 1e9;
      if (G.seen > 11 && G.t > end) Arcade.finish();
      else if (G.energy <= 0 && (G.level || G.one)) ((G.over = 1), Arcade.finish(!0));
    }
    if (Arcade.on && Arcade.on.back && Arcade.on.key === key && performance.now() - Arcade.on.back > 1500) Arcade.shut();
    if (Arcade.on) {
      let next = Arcade.on.key !== key && G.playing;
      next ? (Arcade.on.since = Arcade.on.since || performance.now()) : (Arcade.on.since = 0);
      let left = next ? 1 - (performance.now() - Arcade.on.since) / 5500 : 1,
        bar = Arcade.card.querySelector(".rm-left");
      bar && (bar.style.scale = (next ? Math.max(0, left).toFixed(3) : 0) + " 1");
      left <= 0 && Arcade.shut();
    }
  },

  // goals that were reached just now
  check(G) {
    let d = Arcade.d;
    G.whole = (G.from || 0) < 25;
    for (let g of G.goals)
      if (!g.done && g.f(G)) {
        ((g.done = !0), (g.fresh = !0));
        Club.tick(d.id, G.key, g.i);
        G.won = (G.won || 0) + 1;
        G.say("Goal: " + g.text, "#7df0b0");
      }
    if (!G.day.done && G.day.id === d.id && G.day.f(G)) {
      ((G.day.done = !0), (G.dayWon = Club.finishDay()));
      G.say("Challenge of the day done", "#7df0b0");
    }
  },

  // ----- the result
  finish(out) {
    let G = Arcade.G,
      d = Arcade.d,
      m = (window.__lyr && window.__lyr.meta) || {},
      name = G.track || m.track || "",
      pct = Math.round((100 * G.hit) / Math.max(1, G.seen)),
      whole = !out && (G.from || 0) < 25,
      all = Store("lyr_arcade") || {},
      mine = (all[d.id] = all[d.id] || {}),
      k = G.key + "|" + G.level,
      was = mine[k],
      best = whole && G.score > ((was && was.s) || 0);
    G.final = !out;
    G.key && Arcade.check(G);
    let xp = G.key && G.seen > 5 ? Club.add(G.score / 400 + (G.won || 0) * 40 + (out ? 0 : 10)) + (G.dayWon || 0) : 0;
    if (best) {
      mine[k] = { s: Math.round(G.score), p: pct, r: Array.from({ length: Math.min(200, G.run.length) }, (_, i) => G.run[i] ?? 0) };
      // (the whole way is only kept for the last ones)
      Object.keys(mine)
        .filter((q) => mine[q].r)
        .slice(0, -40)
        .forEach((q) => delete mine[q].r);
      let l = Object.keys(mine);
      l.length > 400 && delete mine[l[0]];
      Store("lyr_arcade", all);
    }
    G.over = 1;
    let stars = Math.min(5, Math.max(0, Math.round((pct - 40) / 11))),
      far = G.dur ? Math.round((100 * G.t) / G.dur) : 0,
      go = (n, f, cls) => H("button" + (cls || ""), { type: "button", onClick: f }, n);
    Arcade.on = { key: G.key, at: performance.now(), pick: 0 };
    Arcade.card.replaceChildren(
      H(
        "div.rm-panel",
        { role: "dialog", "aria-label": "Result" },
        H("h2", {}, out ? "Out of energy" : pct > 94 ? "Spotless" : pct > 80 ? "Great run" : pct > 55 ? "Well done" : "That was a start"),
        H("em", {}, name),
        out ? H("p", {}, `You made it through ${far}% of the song.`) : Quiz.stars(stars),
        H("strong", {}, Math.round(G.score).toLocaleString("en-US")),
        best &&
          H(
            "p.new7",
            {},
            was ? `New best, ${Math.round(G.score - was.s).toLocaleString("en-US")} more than before` : "First score on this song",
          ),
        H(
          "div.rm-hon",
          {},
          [...((d.result && d.result(G)) || []), ["Caught", pct + "%"], ["Longest combo", G.best]]
            .slice(0, 3)
            .map(([n, v]) => H("div", {}, H("small", {}, n), H("b", {}, String(v)))),
        ),
        G.goals.length > 0 &&
          H(
            "ul.goal77",
            {},
            G.goals.map((g) => H("li" + (g.done ? ".on" : "") + (g.fresh ? ".new" : ""), {}, g.text)),
          ),
        xp > 0 && H("div.xp77", {}, Club.bar(), H("small", {}, `+${xp}` + (G.dayWon ? " with the challenge of the day" : ""))),
        H(
          "div.rm-go",
          {},
          go("Play it again", Arcade.again, ".cur"),
          G.level && out ? go("Make it easier", () => (Arcade.setLevel(d.id, G.level - 1), Arcade.again())) : null,
          go("Leave", () => setPref({ party: 0 })),
        ),
        H("i.rm-left"),
      ),
    );
    document.body.classList.add("done7");
  },
  shut() {
    Arcade.on = null;
    Arcade.card && Arcade.card.replaceChildren();
    document.body.classList.remove("done7");
  },
  again() {
    let L = window.__lyr,
      other = Arcade.on && Arcade.on.key !== Arcade.songKey();
    Arcade.shut();
    if (other) return songBefore();
    Arcade.fresh();
    if (L && L.seek) (L.seek(0), clockPlaying() || L.playpause());
  },

  // ----- keys, mouse, fingers, controllers
  act(w, e) {
    let G = Arcade.G;
    if (Arcade.on) {
      let b = [...Arcade.card.querySelectorAll(".rm-go button")];
      if (performance.now() - Arcade.on.at < 900) return;
      if (w === "ok") b[Arcade.on.pick] && b[Arcade.on.pick].click();
      else
        ((Arcade.on.pick = (Arcade.on.pick + (w === "right" || w === "down" ? 1 : b.length - 1)) % b.length),
          b.forEach((x, i) => x.classList.toggle("cur", i === Arcade.on.pick)));
      return;
    }
    G.playing && Arcade.d.press && Arcade.d.press(G, w, e);
  },
  hold: {}, // directions that are held down right now
  key(e) {
    let h = Arcade.KEYS[e.code];
    // (letting go of P or Esc is not a second press)
    if (e.type === "keyup") return void (h && (Arcade.hold[h] = 0));
    if (
      window.__typing ||
      Menu.isOpen ||
      e.metaKey ||
      e.ctrlKey ||
      e.altKey ||
      /^(INPUT|SELECT|TEXTAREA)$/.test((e.target || {}).tagName || "")
    )
      return;
    let w = Arcade.KEYS[e.code],
      eat = () => (e.preventDefault(), e.stopImmediatePropagation());
    if (e.code === "Escape") return (eat(), Arcade.on ? Arcade.shut() : setPref({ party: 0 }));
    // (a game about typing wants the letters themselves)
    if (Arcade.d.typed && !Arcade.on && Arcade.G.playing && [...e.key].length === 1 && e.key !== " ")
      return (eat(), (Arcade.G.dev = "keys"), e.repeat || Arcade.d.typed(Arcade.G, e.key));
    if (e.code === "KeyP") return (eat(), window.__lyr && window.__lyr.playpause());
    if (!w) return;
    eat();
    if (e.repeat) return;
    Arcade.hold[w] = 1;
    Arcade.G.dev = "keys";
    Arcade.act(w, e);
  },
  pads() {
    let G = Arcade.G;
    if (!G || !navigator.getGamepads) return;
    for (let p of navigator.getGamepads()) {
      if (!p || p.connected === !1 || p.buttons.length < 4) continue;
      let was = Arcade.was[p.index] || {},
        rest = (Arcade.rest[p.index] = Arcade.rest[p.index] || p.axes.map((v) => (Math.abs(v) > 0.9 ? v : 0))),
        now = {},
        put = (n, v, up, lo) => {
          if (v > (was[n] ? lo : up)) {
            now[n] = 1;
            if (was[n] || Pad.holds()) return;
            G.dev = "pad";
            if (n === "b9") return window.__lyr && window.__lyr.playpause();
            if (n === "b8") return Menu.open();
            if (n === "b1" && Arcade.on) return Arcade.shut();
            let w = Arcade.PAD[n] || { "a0-": "left", "a0+": "right", "a1-": "up", "a1+": "down" }[n];
            w && Arcade.act(w);
          }
        };
      p.buttons.forEach((b, i) => put("b" + i, b.value || (b.pressed ? 1 : 0), 0.4, 0.25));
      p.axes.slice(0, 2).forEach((v, i) => (put("a" + i + "+", v - rest[i], 0.6, 0.35), put("a" + i + "-", rest[i] - v, 0.6, 0.35)));
      Arcade.was[p.index] = now;
      Arcade.padHold = { left: now.b14 || now.b4, right: now.b15 || now.b5 };
      if (p.axes.some((v, i) => i < 4 && Math.abs(v - (rest[i] || 0)) > 0.2)) G.dev = "pad";
      if (G.dev === "pad") G.stick = [0, 1, 2, 3].map((i) => ((v) => (Math.abs(v) < 0.14 ? 0 : v))((p.axes[i] || 0) - (rest[i] || 0)));
    }
  },
  fingers: {},
  point(e) {
    let G = Arcade.G;
    if (!G || Menu.isOpen || (e.target.closest && e.target.closest("button, .bar4, .mn4"))) return;
    let was = Arcade.fingers[e.pointerId],
      p = {
        id: e.pointerId,
        x: e.clientX,
        y: e.clientY,
        px: was ? was.x : e.clientX,
        py: was ? was.y : e.clientY,
        down: e.buttons > 0 || e.pointerType === "touch",
        touch: e.pointerType === "touch",
        at: e.timeStamp,
        dt: was ? Math.max(1, e.timeStamp - was.at) : 16,
      };
    if (e.type === "pointerdown") ((p.sx = p.x), (p.sy = p.y), (p.st = e.timeStamp), (p.px = p.x), (p.py = p.y));
    else if (was) ((p.sx = was.sx), (p.sy = was.sy), (p.st = was.st));
    if (e.type === "pointerup" || e.type === "pointercancel") {
      delete Arcade.fingers[e.pointerId];
      Arcade.d.up && Arcade.d.up(G, p);
      return;
    }
    Arcade.fingers[e.pointerId] = p;
    G.dev = p.touch ? "touch" : "mouse";
    if (Arcade.on) return;
    // a swipe is a direction
    if (p.touch && p.sx != null && !p.swiped && !(was && was.swiped)) {
      let dx = p.x - p.sx,
        dy = p.y - p.sy;
      if (Math.hypot(dx, dy) > G.u * 6)
        ((p.swiped = 1),
          Arcade.d.swipe !== !1 && Arcade.act(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : dy > 0 ? "down" : "up"));
    } else if (was) p.swiped = was.swiped;
    G.playing && Arcade.d.move && Arcade.d.move(G, p, e.type === "pointerdown");
  },
};
Arcade.ears = [
  ["keydown", (e) => Arcade.key(e), !0],
  ["keyup", (e) => Arcade.key(e), !0],
  ["blur", () => (Arcade.hold = {}), !1],
  ["pointerdown", (e) => Arcade.point(e), !0],
  ["pointermove", (e) => Arcade.point(e), !0],
  ["pointerup", (e) => Arcade.point(e), !0],
  ["pointercancel", (e) => Arcade.point(e), !0],
];
window.__arc = Arcade;
var clockPlaying = () => !!(window.__lyr && window.__lyr.isPlaying && window.__lyr.isPlaying());
