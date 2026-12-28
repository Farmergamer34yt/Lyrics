// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Mods: finds them, switches them on and off, tells them what happens, and keeps their mistakes away from the show
// A mod is a folder with a mod.json. How to make one: docs/MODDING.md, and the template in mods/template.
var Mods = {
  list: [],
  hooks: {},
  ready: !1,
  shift: 0, // how many lines a browser puts in front of code that it is handed as a text
  F: {
    time: 0,
    dt: 0,
    beat: 0,
    phase: 0,
    bpm: 100,
    bass: 0,
    level: 0,
    spectrum: [],
    colors: ["#ff4a8f", "#3aa5ff", "#ffc22e"],
    energy: 0.5,
    chorus: !1,
    playing: !1,
    mood: "",
    genre: "",
    W: 0,
    H: 0,
    u: 1,
    now: 0,
  },
  state: (id, v) => {
    let s = Store("lyr_mods") || {};
    if (v === undefined) return s[id] || {};
    v === null ? delete s[id] : (s[id] = Object.assign({}, s[id], v));
    Store("lyr_mods", s);
    return s[id];
  },
  find: (id) => Mods.list.find((m) => m.id === id),
  hash: (t) => Math.floor(castHash(t) * 4294967296).toString(36) + t.length.toString(36),

  // ----- a mod out of its files. files: { "mod.json": "text", "pic.png": Blob }
  take(id, files, more) {
    let m = Object.assign({ id, files, errors: [], undo: [], urls: {}, meta: {}, name: id, on: !1 }, more);
    m.has = (p) => ownKey(m.files, p);
    // a path inside the mod: "pic.png", "./pic.png", and "../" as long as it stays inside
    m.path = (p, from = "") => {
      let l = from.split("/").slice(0, -1);
      for (let x of String(p).replace(/^\.\//, "").split("/")) x === ".." ? l.pop() : x && x !== "." && l.push(x);
      return l.join("/");
    };
    m.text = (p) => (typeof m.files[p] === "string" ? m.files[p] : null);
    m.url = (p) => {
      if (m.urls[p]) return m.urls[p];
      let f = m.files[p];
      if (f == null) return "";
      return (m.urls[p] = URL.createObjectURL(f instanceof Blob ? f : new Blob([f], { type: Depot.kind(p) })));
    };
    m.wrong = (text, file = "", line = 0) => {
      if (m.errors.some((e) => e.text === text && e.line === line)) return;
      m.errors.push({ text, file, line });
      m.errors.length > 20 && m.errors.shift();
      console.warn(`mod ${m.id}: ${file}${line ? " line " + line : ""}: ${text}`);
      (Mods.told = Mods.told || new Set()).has(m.id + text) ||
        (Mods.told.add(m.id + text),
        window.__toast &&
          (m.mine || m.on) &&
          window.__toast(`${m.name}: ${text}${line ? " (line " + line + (file ? " of " + file : "") + ")" : ""}`, 5200));
      window.dispatchEvent(new CustomEvent("mods"));
    };
    Mods.read(m);
    let i = Mods.list.findIndex((x) => x.id === id);
    i < 0 ? Mods.list.push(m) : (Mods.list[i] = m);
    return m;
  },
  read(m) {
    m.meta = {};
    let t = m.text("mod.json");
    if (t == null) m.wrong("There is no mod.json in this folder");
    else
      try {
        m.meta = Loose.parse(t);
        if (!m.meta || typeof m.meta !== "object" || Array.isArray(m.meta)) throw Error("It has to begin with {");
      } catch (e) {
        m.meta = {};
        m.wrong(e.message, "mod.json", e.line || 0);
      }
    m.name = Names.clean(m.meta.name || m.id);
    m.by = Names.clean(m.meta.author || m.meta.by || "");
    m.about = String(m.meta.about || "").slice(0, 300);
    m.version = Names.clean(m.meta.version || "", 12);
    // every file with code in it: they decide whether somebody has to be asked
    m.code = Object.keys(m.files)
      .filter((p) => /\.js$/i.test(p) && typeof m.files[p] === "string")
      .sort();
    m.sum = m.code.length ? Mods.hash(m.code.map((p) => p + "\n" + m.files[p]).join("\n")) : "";
  },
  // may its code run? Everything that comes with the app or was made here may, the rest is asked about once
  trusted: (m) => !m.code.length || m.builtin || Mods.state(m.id).mine || Mods.state(m.id).ok === m.sum,
  // an older window around the page cannot keep code away from the computer
  guarded: () => Sys.name !== "mac" || !!KEY,

  // ----- on and off
  turn(m, on, quiet) {
    if (on === m.on) return;
    if (!on) {
      m.on = !1;
      let u = m.undo.splice(0).reverse();
      for (let f of u)
        try {
          f();
        } catch (e) {
          console.warn("mod " + m.id, e);
        }
      for (let k in Mods.hooks) Mods.hooks[k] = Mods.hooks[k].filter((h) => h.m !== m);
      Object.values(m.urls).forEach((x) => URL.revokeObjectURL(x));
      m.urls = {};
      // its choices are gone from the lists, unless another mod has one with the same name
      for (let s of m.slots || []) Mods.list.some((q) => q !== m && q.on && q.slots && q.slots.has(s)) || Mods.gone.add(s);
      m.slots = null;
    } else {
      m.errors = m.errors.filter((e) => e.file === "mod.json");
      m.on = !0;
      let t0 = performance.now();
      try {
        AddMod.parts(m);
      } catch (e) {
        m.wrong(e.message);
      }
      m.ms = Math.round(performance.now() - t0);
    }
    quiet || Mods.changed();
  },
  // the show looks at its lists again
  changed() {
    clearTimeout(Mods.later);
    Mods.later = setTimeout(() => {
      Skips.load();
      // nobody keeps a choice that is not there any more
      let p = window.__prefs,
        q = p && Mods.settle(p);
      q !== p && setPref(q);
      window.__retime && window.__retime();
      window.__recast && window.__recast();
      window.dispatchEvent(new CustomEvent("mods"));
    }, 30);
  },
  // something in its folder is new
  async again(m) {
    let was = m.on || Mods.wants(m),
      files = m.builtin ? m.files : await Mods.files(m.id);
    Mods.turn(m, !1, !0);
    let n = Mods.take(m.id, files, { builtin: m.builtin, mine: m.mine });
    was && Mods.trusted(n) && Mods.turn(n, !0, !0);
    Mods.changed();
    return n;
  },
  wants: (m) => {
    let s = Mods.state(m.id);
    return s.on == null ? !!m.builtin || !m.code.length || !!s.mine : !!s.on;
  },
  // everything of a mod, texts as texts
  async files(id, all) {
    let out = {},
      l = (all || (await Depot.on.list())).filter((f) => f.path.startsWith(id + "/"));
    for (let f of l) {
      let p = f.path.slice(id.length + 1),
        b = await Depot.on.read(f.path);
      b && (out[p] = Depot.isText(p) && b.size < 2e6 ? await b.text() : b);
    }
    return out;
  },
  stamp: (l) =>
    l
      .map((f) => f.path + f.size + "@" + f.at)
      .sort()
      .join("|"),
  async start() {
    let d = {};
    for (let k in Options) d[k] = Options[k].length;
    Mods.base = d;
    try {
      new Function("a", "throw Error()\n//# sourceURL=mods/probe.js")();
    } catch (e) {
      let l = /probe\.js:(\d+)/.exec(e.stack || "");
      Mods.shift = l ? +l[1] - 1 : 0;
    }
    // the ones that come with the app
    let all = window.__LYRICS_MODS || {},
      open = (o) =>
        Object.fromEntries(
          Object.entries(o).map(([p, v]) => [p, typeof v === "string" ? v : new Blob([Depot.bytes(v.b64)], { type: Depot.kind(p) })]),
        );
    for (let id in all) if (!id.startsWith("template/")) Mods.take(id, open(all[id]), { builtin: !0 });
    Mods.template = (id) => open(all["template/" + id] || {});
    Mods.templates = Object.keys(all)
      .filter((k) => k.startsWith("template/"))
      .map((k) => k.slice(9));
    Mods.list.forEach((m) => Mods.wants(m) && Mods.turn(m, !0, !0));
    // the ones of the person
    try {
      let l = await Depot.on.list();
      Mods.was = Mods.stamp(l);
      for (let id of [...new Set(l.map((f) => f.path.split("/")[0]))]) {
        if (Mods.list.some((m) => m.builtin && m.id === id)) continue;
        let m = Mods.take(id, await Mods.files(id, l), { mine: !!Mods.state(id).mine });
        Mods.wants(m) && Mods.trusted(m) && Mods.turn(m, !0, !0);
      }
    } catch (e) {
      console.warn("mods", e);
    }
    Mods.ready = !0;
    Mods.remember();
    Mods.changed();
    // a folder on this computer is looked at while somebody works on a mod
    setInterval(
      () =>
        Depot.on.kind === "folder" && !document.hidden && (Menu.page === "Mods" || Mods.list.some((m) => m.mine && m.on)) && Mods.look(),
      2600,
    );
  },
  async look() {
    if (Mods.busy || Mods.writing) return;
    Mods.busy = !0;
    try {
      let l = await Depot.on.list(),
        now = Mods.stamp(l);
      if (now === Mods.was) return;
      let old = new Set((Mods.was || "").split("|")),
        neu = new Set(now.split("|")),
        ids = new Set(
          [...old]
            .filter((x) => !neu.has(x))
            .concat([...neu].filter((x) => !old.has(x)))
            .map((x) => x.split("/")[0])
            .filter(Boolean),
        );
      Mods.was = now;
      for (let id of ids) {
        let m = Mods.find(id),
          here = l.some((f) => f.path.startsWith(id + "/"));
        if (m && m.builtin) continue;
        if (!here) {
          m && (Mods.turn(m, !1, !0), (Mods.list = Mods.list.filter((x) => x !== m)));
          continue;
        }
        if (m) await Mods.again(m);
        else {
          let n = Mods.take(id, await Mods.files(id, l), {});
          Mods.wants(n) && Mods.trusted(n) && Mods.turn(n, !0, !0);
        }
      }
      ids.size && Mods.changed();
    } catch (e) {
      console.warn("mods", e);
    } finally {
      Mods.busy = !1;
    }
  },
  // writes files without taking them for a change that somebody else has made
  async put(id, files) {
    Mods.writing = (Mods.writing || 0) + 1;
    try {
      for (let p in files) await Depot.on.write(id + "/" + p, files[p]);
      Depot.on.kind === "folder" && (Mods.was = Mods.stamp(await Depot.on.list()));
    } finally {
      Mods.writing--;
    }
  },
  save: (m, path, data) => Mods.put(m.id, { [path]: data }),
  async remove(m) {
    Mods.turn(m, !1);
    Mods.list = Mods.list.filter((x) => x !== m);
    Mods.state(m.id, null);
    m.builtin || (await Depot.on.remove(m.id));
    Depot.on.kind === "folder" && (Mods.was = Mods.stamp(await Depot.on.list()));
    window.dispatchEvent(new CustomEvent("mods"));
  },

  // ----- a choice that belongs to a mod is remembered by its name, because its number can change
  remember(p) {
    let k,
      s = Store("lyr_modchoice") || {};
    if (p) {
      for (k in Mods.base) {
        if (!(k in p)) continue;
        p[k] >= Mods.base[k] && Options[k][p[k]] ? (s[k] = Options[k][p[k]]) : delete s[k];
      }
      return Store("lyr_modchoice", s);
    }
    let set = {};
    for (k in s) {
      let i = Options[k] ? Options[k].indexOf(s[k]) : -1;
      i >= 0 && (set[k] = i);
    }
    Object.keys(set).length && window.dispatchEvent(new CustomEvent("lyrics-set", { detail: set }));
  },
  // places in the lists of choices that belonged to a mod which is off now
  gone: new Set(),
  here: (k, i) => !Mods.gone.has(k + " " + i),
  // the choice, or the next one before it that is there
  near(k, i) {
    while (i > 0 && !Mods.here(k, i)) i--;
    return i;
  },
  // numbers from the last time that nobody stands behind yet
  settle(p) {
    let o = p;
    for (let k in Mods.base)
      if (p[k] >= Mods.base[k] && !(Options[k][p[k]] && Mods.here(k, p[k]))) (o === p && (o = Object.assign({}, p)), (o[k] = 0));
    if (o.party > 8) (o === p && (o = Object.assign({}, p)), (o.party = 0));
    return o;
  },

  // ----- what happens in the show
  hook(m, name, f) {
    let h = { m, f: Mods.guard(m, "on " + name, f) };
    (Mods.hooks[name] = Mods.hooks[name] || []).push(h);
    // the song that plays already is news for a mod that has just been switched on
    name === "song" && Mods.F.song && setTimeout(() => h.f(Mods.F.song), 0);
    return () => (Mods.hooks[name] = Mods.hooks[name].filter((x) => x !== h));
  },
  has: (name) => !!(Mods.hooks[name] && Mods.hooks[name].length),
  emit(name, a, b) {
    let l = Mods.hooks[name];
    if (l) for (let h of l) h.f(a, b);
  },
  // code of a mod never stops the show: after some mistakes in a row it is left out
  guard(m, where, f) {
    let bad = 0;
    return (...a) => {
      if (bad > 4 || !m.on) return;
      try {
        let r = f(...a);
        bad = 0;
        return r;
      } catch (e) {
        bad++;
        Mods.blame(m, e, where);
      }
    };
  },
  blame(m, e, where = "") {
    let s = String((e && e.stack) || ""),
      l = new RegExp("mods/" + m.id + "/([^:\\s)]+):(\\d+)").exec(s);
    m.wrong(String((e && e.message) || e), l ? l[1] : where, l ? Math.max(1, +l[2] - Mods.shift) : 0);
  },
  run(m, path, args, names) {
    let code = m.text(path);
    if (code == null) throw Error(`The file ${path} is missing`);
    Lock.close();
    let f;
    try {
      f = new Function(...names, code + `\n//# sourceURL=mods/${m.id}/${path}`);
    } catch (e) {
      m.wrong(e.message, path, Mods.lineOf(names, code));
      return null;
    }
    return f(...args);
  },
  // the line of a file in which one of these texts stands, or 0
  lineIn(text, ...needles) {
    for (let n of needles) {
      if (!n) continue;
      let i = String(text || "").indexOf(JSON.stringify(String(n)).slice(1, -1));
      if (i >= 0) return text.slice(0, i).split("\n").length;
    }
    return 0;
  },
  // where a spelling mistake sits: only a script on the page tells its line
  lineOf(names, code) {
    let line = 0,
      f = (e) => ((line = e.lineno || 0), e.preventDefault()),
      s = document.createElement("script");
    s.textContent = `(function(${names.join(",")}){${code}\n})`;
    window.addEventListener("error", f, !0);
    document.head.append(s);
    s.remove();
    window.removeEventListener("error", f, !0);
    return line;
  },

  // the instruments that are heard right now
  players() {
    let L = window.__lyr,
      b = L && L.sKey ? Ears.at(L, L.re || 0) : null;
    return b ? b.list.map((x) => Band.tables.names[x.k] || x.k) : [];
  },
  // the settings by the names that mods use
  settings() {
    let p = window.__prefs || {},
      out = {};
    for (let k in Names.KEYS) {
      let q = Names.KEYS[k];
      if (q in p) out[k] = Options[q] ? Names.all(k)[p[q]] : p[q];
    }
    return out;
  },
  // called with every picture
  frame(x) {
    let F = Mods.F,
      E = x.E;
    if (!Mods.on_ && !(Mods.on_ = Mods.list.some((m) => m.on))) return;
    ((F.now = x.now), (F.time = x.re), (F.dt = x.dt), (F.beat = x.beat), (F.phase = x.phase), (F.bpm = x.bpm), (F.playing = x.playing));
    ((F.bass = x.live ? x.live.bass : x.beat * 0.5),
      (F.level = x.live ? x.live.level : 0),
      (F.spectrum = (x.live && x.live.spec) || F.spectrum));
    ((F.W = innerWidth), (F.H = innerHeight), (F.u = innerHeight / 100), (F.colors = x.cols.map(rgbText)), (F.rgb = x.cols));
    ((F.energy = E.E == null ? 0.5 : E.E),
      (F.chorus = !!E.chorus),
      (F.mood = E.mood || ""),
      (F.genre = E.gk || ""),
      (F.game = E.prefs.party || 0));
    // things that just changed
    if (F.playing !== Mods.play_) {
      Mods.play_ !== undefined && Mods.emit(F.playing ? "play" : "pause", F.song);
      Mods.play_ = F.playing;
    }
    if (Math.abs(F.time - (Mods.time_ || 0)) > 1.6 && Mods.song_ && Mods.has("seek")) Mods.emit("seek", F.time);
    Mods.time_ = F.time;
    if (F.genre !== Mods.genre_) ((Mods.genre_ = F.genre), Mods.emit("genre", F.genre));
    if (F.mood !== Mods.feel_) ((Mods.feel_ = F.mood), Mods.emit("mood", F.mood));
    if (F.game !== Mods.game_) {
      Mods.game_ !== undefined && Mods.emit("game", F.game > 1 ? Names.all("party")[F.game] : "");
      Mods.game_ = F.game;
    }
    if (x.live && x.live.drop !== Mods.drop_) {
      Mods.drop_ != null && x.live.drop && Mods.emit("drop", F.time);
      Mods.drop_ = x.live.drop;
    }
    if (E.prefs !== Mods.prefs_) ((Mods.prefs_ = E.prefs), Mods.has("setting") && Mods.emit("setting", Mods.settings()));
    if (Mods.has("instruments") && x.now > (Mods.ear_ || 0)) {
      Mods.ear_ = x.now + 900;
      let l = Mods.players().join();
      l !== Mods.heard_ && ((Mods.heard_ = l), Mods.emit("instruments", l ? l.split(",") : []));
    }
    // the song, the part, the line, the beat
    let key = E.meta && E.meta.track ? E.sKey : "";
    if (key !== Mods.song_) {
      Mods.song_ = key;
      F.song = key ? { title: E.meta.track, artist: E.meta.artist, cover: E.meta.art || "", length: E.dur || 0, key } : null;
      Mods.emit("song", F.song);
    }
    F.song && (F.song.length = E.dur || 0);
    if (E.part && (E.part.n !== Mods.part_ || E.mood !== Mods.mood_)) {
      ((Mods.part_ = E.part.n), (Mods.mood_ = E.mood));
      Mods.has("section") &&
        Mods.emit("section", {
          number: E.part.n,
          kind: E.part.chorus ? "chorus" : E.part.kind || "verse",
          chorus: !!E.part.chorus,
          mood: E.mood,
          energy: F.energy,
        });
    }
    if (x.playing && x.phase < Mods.ph_ - 0.5) {
      Mods.beat_ = (Mods.beat_ || 0) + 1;
      Mods.has("beat") && Mods.emit("beat", { number: Mods.beat_, bar: Math.floor(Mods.beat_ / 4), first: Mods.beat_ % 4 === 0 });
    }
    Mods.ph_ = x.phase;
    if (E.idx !== Mods.idx_ || E.lines !== Mods.lines_) {
      let same = E.lines === Mods.lines_;
      ((Mods.idx_ = E.idx), (Mods.lines_ = E.lines));
      let l = E.lines[E.idx];
      F.line =
        l && l.words.length
          ? {
              text: l.words.map((w) => w.s).join(" "),
              words: l.words.map((w) => ({ text: w.s, start: w.a, end: w.b })),
              start: l.t,
              number: E.idx,
            }
          : null;
      Mods.has("line") &&
        (same || F.line) &&
        setTimeout(
          () => (F.line && (F.line.element = x.root.querySelector(`.cam .shot[data-i="${E.idx}"]`)), Mods.emit("line", F.line)),
          0,
        );
    }
    if (Mods.has("frame")) Mods.emit("frame", F);
    Mods.layers && Mods.layers.length && Mods.paint(x.root);
  },
  // canvases of mods, behind the words and in front of them
  paint(root) {
    let F = Mods.F;
    for (let side of ["back", "front"]) {
      let l = Mods.layers.filter((o) => (o.front ? "front" : "back") === side && !(Calm.on && o.front && !o.always)),
        c = root.querySelector(".mod7." + side);
      if (!l.length) {
        c && c.remove();
        continue;
      }
      if (!c) root.appendChild((c = H("canvas", { className: "mod7 " + side })));
      let q = Gfx.dots(Math.min(1.5, Math.max(1, devicePixelRatio || 1)) * (Gfx.v.parts < 0.6 ? 0.6 : 1)),
        w = Math.round(F.W * q),
        h = Math.round(F.H * q),
        g = c.getContext("2d");
      if (c.width !== w || c.height !== h) ((c.width = w), (c.height = h));
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, w, h);
      for (let o of l) {
        g.save();
        (g.setTransform(q, 0, 0, q, 0, 0), o.draw(g, F));
        g.restore();
      }
    }
  },
};
// mistakes that happen later, in a timer or a click
window.addEventListener("error", (e) => {
  let m = /mods\/([\w-]+)\//.exec(e.filename || (e.error && e.error.stack) || "");
  m && (m = Mods.find(m[1])) && Mods.blame(m, e.error || e.message);
});
