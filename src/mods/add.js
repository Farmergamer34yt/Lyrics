// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// What a mod can add, one function each. mod.json and mod.js both end up here. Every function hands back how to undo it
var AddMod = {
  // a place in a list of choices. The same name keeps its place, so that nothing else moves
  slot(m, k, name) {
    let l = Options[k],
      i = l.indexOf(name, Mods.base[k] || 0);
    i < 0 && (i = l.push(name) - 1);
    (m.slots = m.slots || new Set()).add(k + " " + i);
    Mods.gone.delete(k + " " + i);
    return i;
  },
  key: (m, name) => "m" + Names.slug(m.id).replace(/-/g, "") + Names.slug(name).replace(/-/g, ""),
  tags: (o, more) =>
    Object.assign(
      {
        // (words from the lists of moods and genres. Without any it fits everywhere)
        g: []
          .concat(o.genres || [])
          .join(" ")
          .toLowerCase(),
        m: []
          .concat(o.moods || [])
          .join(" ")
          .toLowerCase(),
        w:
          { often: 1.1, always: 9, sometimes: 0.25, rarely: -0.6, never: -9 }[String(o.how || o.often || "sometimes").toLowerCase()] ??
          (o.often === true ? 1.1 : 0.25),
      },
      Array.isArray(o.energy) ? { e: o.energy.map(Number) } : {},
      o.only ? { only: String(o.only).toLowerCase() } : {},
      more,
    ),
  style(m, css, from = "", own = !0) {
    let e = document.createElement("style");
    e.textContent = AddMod.css(m, css, from, own);
    e.dataset.mod = m.id;
    document.head.append(e);
    return () => e.remove();
  },
  // styles may use files of the mod, and nothing from outside
  css(m, css, from = "", own = !0) {
    let t = String(css)
        .replace(/\/\*[\s\S]*?\*\//g, "")
        .replace(/\\([0-9a-f]{2,6})\s?/gi, (a, h) =>
          ((c) => (c > 31 && c < 127 && !/["'\\]/.test(String.fromCharCode(c)) ? String.fromCharCode(c) : a))(parseInt(h, 16)),
        )
        .replace(/@import[^;]*;?/gi, "")
        .replace(/url\(\s*(['"]?)([^'")]*)\1\s*\)/gi, (a, q, u) => {
          if (/^(data:(image|font)\/|#)/i.test(u)) return a;
          let p = m.path(u, from);
          return m.has(p)
            ? `url("${m.url(p)}")`
            : (/^[a-z]+:|^\/\//i.test(u) || m.wrong(`The file ${u} is missing`, from || "style"), "none");
        })
        .replace(/(image-set|src)\(/gi, "x-$1(")
        .replace(/<\/?style/gi, "")
        // 12u means twelve hundredths of the height of the picture
        .replace(/(^|[\s:,(+*/-])(-?\d*\.?\d+)u\b/g, "$1calc(var(--u) * $2)"),
      // the animations in one file keep to themselves, whatever they are called
      names = own ? [...new Set([...t.matchAll(/@(?:-webkit-)?keyframes\s+([\w-]+)/g)].map((x) => x[1]))] : [];
    if (names.length) {
      let tag = `m-${Names.slug(m.id)}-${(AddMod.sheet = (AddMod.sheet || 0) + 1)}-`,
        re = new RegExp("(^|[\\s,:])(" + names.sort((x, y) => y.length - x.length).join("|") + ")(?![\\w-])", "g");
      t = t
        .replace(/(@(?:-webkit-)?keyframes\s+)([\w-]+)/g, (a, k, n) => k + tag + n)
        .replace(/(animation(?:-name)?\s*:)([^;}]*)/gi, (a, k, v) => k + v.replace(re, (x, y, n) => y + tag + n));
    }
    return t;
  },
  // goes through the rules of a style and hands every selector to f
  rules(css, f) {
    css = css.replace(/\/\*[\s\S]*?\*\//g, "");
    let out = "",
      at = 0,
      i = 0,
      open = [];
    const over = (q) => {
      // to the end of a text or of a pair of brackets
      i++;
      while (i < css.length && css[i] !== q) {
        if (css[i] === "\\") i += 2;
        else if (q === ")" && /["'(]/.test(css[i])) over(css[i] === "(" ? ")" : css[i]);
        else i++;
      }
      i++;
    };
    while (i < css.length) {
      let c = css[i];
      if (c === '"' || c === "'") over(c);
      else if (c === "(") over(")");
      else if (c === ";" || c === "}") {
        out += css.slice(at, ++i);
        at = i;
        c === "}" && open.pop();
      } else if (c === "{") {
        let head = css.slice(at, i),
          t = head.trim();
        if (t[0] === "@") open.push(/^@(-webkit-)?keyframes/.test(t) ? "keys" : "group");
        else {
          if (!open.includes("rule") && !open.includes("keys"))
            head = t
              .split(/,(?![^(]*\))/)
              .map((x) => f(x.trim()))
              .join(", ");
          open.push("rule");
        }
        out += head + " {";
        at = ++i;
      } else i++;
    }
    return out + css.slice(at);
  },
  // Simple names for the parts of a line: .word .letters, and .now .sung .waiting for words in that state.
  // boxes: what .line, .old, .new ... stand for (.lk4 is the small preview in the gallery). A rule that names none of them belongs to the first one.
  // (:is with two ids makes them stronger than the rules of the app, so that nobody needs !important)
  scope(css, boxes, more = {}) {
    let to = Object.assign(
        {
          word: ".w",
          letters: ".l",
          letter: ".l",
          now: '.w[data-s="now"]',
          sung: '.w[data-s="sung"]',
          waiting: '.w:not([data-s="now"]):not([data-s="sung"])',
        },
        more,
      ),
      big = Object.fromEntries(Object.entries(boxes).map(([k, v]) => [k, `:is(${v}, #x #x)`])),
      first = Object.values(big)[0];
    return AddMod.rules(css, (sel) => {
      let s = sel.replace(/\.([a-z]+)(?![\w-])/gi, (a, n) => (ownKey(big, n) ? big[n] : ownKey(to, n) && to[n] ? to[n] : a));
      return Object.values(big).some((v) => s.startsWith(v)) ? s : first + " " + s;
    });
  },
  textOf(m, v) {
    // either the text itself or the name of a file in the mod
    let p = typeof v === "string" && v.length < 200 && !/[{\n;]/.test(v) ? m.path(v) : "";
    if (!p) return [String(v == null ? "" : v), ""];
    let t = m.text(p);
    if (t == null) throw Error(`The file ${v} is missing`);
    return [t, p];
  },
  hexes: (l) => l.map((c) => [1, 3, 5].map((i) => parseInt(String(c).slice(i, i + 2), 16) / 255)),
  isHex: (c) => /^#[0-9a-f]{6}$/i.test(c),

  // ----- a set of three colors
  colors(m, o, i) {
    let l = Array.isArray(o) ? o : o.colors,
      name = Names.clean((!Array.isArray(o) && o.name) || `${m.name}${i ? " " + (i + 1) : ""}`);
    if (!Array.isArray(l) || l.length < 3 || !l.every(AddMod.isHex)) throw Error(`Colors: a set needs three colors like "#ff4a8f"`);
    let n = AddMod.slot(m, "colors", name);
    PALETTES[n] = AddMod.hexes(l.slice(0, 3));
    return () => delete PALETTES[n];
  },

  // ----- a picture behind the words: a file, a film, a shader or drawn with code
  background(m, o) {
    let name = Names.clean(o.name || String(o.file || "Background").replace(/^.*\/|\.[a-z0-9]+$/gi, "")),
      n = AddMod.slot(m, "scene", name),
      id = AddMod.key(m, name) + "v" + (AddMod.count = (AddMod.count || 0) + 1),
      file = o.file || o.picture || o.video || "",
      kind = Depot.ext(file),
      glsl = o.shader ? AddMod.textOf(m, o.shader)[0] : "",
      tex = null,
      end = null,
      move = ["still", "zoom", "pan", "beat", "drift"].indexOf(String(o.move || "zoom").toLowerCase());
    if (kind === "glsl") glsl = AddMod.textOf(m, file)[0];
    if (kind === "js" && !o.draw) {
      // the file hands back a function that draws, or an object with draw and start
      let r = Mods.run(m, m.path(file), [LyricsFor(m)], ["Lyrics"]);
      if (!r) return () => {};
      o = Object.assign({}, o, typeof r === "function" ? { draw: r } : r);
    }
    if (glsl) {
      if (!/vec3\s+S\s*\(\s*vec2/.test(glsl)) throw Error(`${name}: a shader needs the function "vec3 S(vec2 u)"`);
      let e = AddMod.shaderError(glsl);
      e && m.wrong(`${name}: ${e.text}`, m.path(o.shader && m.has(m.path(o.shader)) ? o.shader : file), e.line);
    } else if (o.draw) {
      let c = document.createElement("canvas"),
        g = c.getContext("2d"),
        at = 0,
        draw = Mods.guard(m, name, o.draw),
        first = !0,
        mem = {};
      tex = {
        live: !0,
        el(w, h) {
          let now = performance.now();
          if (now - at < 12) return c;
          at = now;
          let W = Math.min(1600, Math.max(320, w || innerWidth)),
            Hh = Math.round((W * (h || innerHeight)) / (w || innerWidth));
          if (c.width !== W || c.height !== Hh) ((c.width = W), (c.height = Hh), (first = !0));
          g.setTransform(1, 0, 0, 1, 0, 0);
          let F = Object.create(Mods.F);
          Object.assign(F, { W, H: Hh, u: Hh / 100, first, memory: mem });
          (g.save(), draw(g, F), g.restore());
          first = !1;
          return c;
        },
      };
      move = 0;
    } else if (/^(mp4|webm|mov)$/.test(kind)) {
      let p = m.path(file);
      if (!m.has(p)) throw Error(`The file ${file} is missing`);
      let v = document.createElement("video");
      Object.assign(v, { src: m.url(p), muted: !0, loop: !0, playsInline: !0, preload: "auto" });
      tex = {
        live: !0,
        el: () => (
          v.paused && v.play().catch(() => {}),
          clearTimeout(v._t),
          (v._t = setTimeout(() => v.pause(), 900)),
          v.readyState > 1 ? v : null
        ),
      };
      end = () => (v.pause(), v.removeAttribute("src"));
      o.move || (move = 0);
    } else {
      let p = m.path(file);
      if (!file || !m.has(p))
        throw Error(`${name}: ${file ? `the file ${file} is missing` : "it needs a file, a shader or something to draw"}`);
      let img = new Image(),
        pic = null;
      img.onload = () => {
        // the graphics card takes no pictures of any size
        let k = Math.min(1, 2048 / Math.max(img.width, img.height, 1)),
          c = document.createElement("canvas");
        ((c.width = Math.max(1, img.width * k)),
          (c.height = Math.max(1, img.height * k)),
          c.getContext("2d").drawImage(img, 0, 0, c.width, c.height));
        pic = c;
      };
      img.onerror = () => m.wrong(`${file} is not a picture that can be read`);
      img.src = m.url(p);
      tex = { live: !1, el: () => pic };
    }
    let old = StyleIds[n - 1];
    Styles[id] = Object.assign(
      { id, n: name, mod: m.id, fx: GenFx.includes(o.transition) ? o.transition : "soft", tone: o.light ? "light" : "" },
      AddMod.tags(o, { often: 1 }),
      {
        glsl: glsl || PictureShader(move < 0 ? 1 : move, o.dark == null ? (o.light ? 0 : 0.18) : Math.min(0.9, Math.max(0, +o.dark))),
        tex,
      },
    );
    StyleIds[n - 1] = id;
    old && old !== id && delete Styles[old];
    StyleCost[id] = glsl ? 1 : 0.4;
    return () => {
      delete Styles[id];
      delete StyleCost[id];
      StyleIds[n - 1] === id && (StyleIds[n - 1] = undefined);
      end && end();
    };
  },

  // tries a shader out and tells what is wrong with it
  shaderError(code) {
    let gl = (AddMod.gl = AddMod.gl || document.createElement("canvas").getContext("webgl"));
    if (!gl || gl.isContextLost()) return null;
    let s = gl.createShader(gl.FRAGMENT_SHADER),
      head = "#define LF 0.\n" + GenLib;
    gl.shaderSource(s, head + code + GenEnd);
    gl.compileShader(s);
    let log = gl.getShaderParameter(s, gl.COMPILE_STATUS) ? "" : gl.getShaderInfoLog(s) || "it cannot be used";
    gl.deleteShader(s);
    if (!log) return null;
    let e = /ERROR:\s*\d+:(\d+):\s*(.*)/.exec(log);
    return e
      ? { line: Math.max(1, +e[1] - head.split("\n").length + 1), text: e[2].replace(/'([^']*)'\s*:\s*/, "$1: ") }
      : { line: 0, text: log.slice(0, 160) };
  },

  // ----- how the letters look
  lettering(m, o) {
    let name = Names.clean(o.name || "Lettering"),
      k = AddMod.key(m, name),
      [css, from] = AddMod.textOf(m, o.style || o.css || ""),
      un = [];
    AddMod.slot(m, "look", capital(k));
    if (o.font) {
      let p = m.path(o.font);
      if (m.has(p)) un.push(AddMod.font(m, { name: k, file: o.font }));
      css = `.letters { font-family: "${m.has(p) ? k : Names.clean(o.font)}", system-ui, sans-serif !important; }\n` + css;
    }
    NiceNames[k] = name;
    LookTag[k] = AddMod.tags(o, { mod: m.id });
    LookW[k] = isFinite(+o.size) && o.size ? +o.size : 1;
    un.push(AddMod.style(m, AddMod.scope(css, { line: `#w .ls .shot.k-${k}, .lk4 .shot.k-${k}` }), from));
    return () => (un.forEach((f) => f()), delete LookTag[k]);
  },
  font(m, o) {
    let p = m.path(o.file);
    if (!m.has(p)) throw Error(`The font ${o.file} is missing`);
    let f = new FontFace(String(o.name), `url("${m.url(p)}")`);
    f.load().then(
      (x) => document.fonts.add(x),
      () => m.wrong(`${o.file} is not a font that can be read`),
    );
    return () => document.fonts.delete(f);
  },
  // ----- how lines come (enter), go (leave) and move in between (motion)
  anim(m, kind, o) {
    let name = Names.clean(o.name || kind),
      k = AddMod.key(m, name),
      [css, from] = AddMod.textOf(m, o.style || o.css || ""),
      c = { enter: "e-", leave: "x-", motion: "m-" }[kind],
      T = { enter: EnterTag, leave: LeaveTag, motion: MotionTag }[kind];
    AddMod.slot(m, kind, capital(k));
    NiceNames[k] = name;
    T[k] = AddMod.tags(o, { mod: m.id });
    let un = AddMod.style(
      m,
      AddMod.scope(css, { line: ["#w .ls", ".lk4"].map((w) => `${w} .shot.${c}${k}${kind === "leave" ? ".out" : ""}`).join(", ") }),
      from,
    );
    return () => (un(), delete T[k]);
  },
  // ----- how one line turns into the next: both move at the same time
  transition(m, o) {
    let name = Names.clean(o.name || "Transition"),
      k = AddMod.key(m, name),
      [css, from] = AddMod.textOf(m, o.style || o.css || "");
    AddMod.slot(m, "turns", name);
    NiceNames[k] = name;
    let t = (Turns.list[k] = Object.assign(AddMod.tags(o), {
        id: k,
        n: name,
        mod: m.id,
        ms: Math.min(2000, Math.max(80, +o.ms || 450)),
        hit: o.hit ? Mods.guard(m, name, o.hit) : null,
      })),
      // .old is the line that goes, .new the one that comes, .stage both of them, .picture what is behind them
      un = AddMod.style(
        m,
        AddMod.scope(css, {
          new: `#w .ls .shot.t-${k}`,
          old: `#w .ls .shot.out.o-${k}`,
          stage: `#w .ls.fx-turn-${k} .cam`,
          picture: `#w .ls.fx-turn-${k} > canvas:first-child, #w .ls.fx-turn-${k} .land-bg`,
        }),
        from,
      );
    void t;
    return () => (un(), delete Turns.list[k]);
  },

  // ----- words that set something off
  words(m, o, i) {
    let list = []
        .concat(o.words || [])
        .join(" ")
        .toLowerCase()
        .split(/[\s,]+/)
        .map(bareWord)
        .filter(Boolean),
      un = [],
      put = (table, k, v) => {
        let had = ownKey(table, k),
          was = table[k];
        table[k] = v;
        un.push(() => (had ? (table[k] = was) : delete table[k]));
      };
    if (!list.length && !o.quiet) throw Error(`Words: write down which ones, like "words": "pizza pizzas"`);
    if (o.color) {
      if (!AddMod.isHex(o.color)) throw Error(`Words: a color looks like "#ffd700"`);
      list.forEach((w) => put(ModWords, w, Object.assign({}, ModWords[w], { c: o.color })));
    }
    if (o.sound) {
      let p = m.path(o.sound);
      if (!m.has(p)) throw Error(`The sound ${o.sound} is missing`);
      un.push(Mods.hook(m, "word", (w) => list.includes(bareWord(w.text)) && AddMod.sound(m, o.sound, o)));
    }
    let key = "";
    if (o.effect) {
      let q = Names.low(o.effect);
      key =
        Object.keys(EffectParts).find((k) => Names.low(k) === q || Names.low(k.replace(/^s_/, "")) === q || Names.low(niceName(k)) === q) ||
        "";
      if (!key) throw Error(`There is no effect called "${o.effect}". Styles, Scenes shows them all`);
    } else if (o.picture || o.draw) {
      let k = AddMod.key(m, "w" + i + (list[0] || o.name)),
        img = null;
      if (o.picture) {
        let p = m.path(o.picture);
        if (!m.has(p)) throw Error(`The picture ${o.picture} is missing`);
        ((img = new Image()), (img.src = m.url(p)));
      }
      let draw = o.draw ? Mods.guard(m, o.name || list[0], o.draw) : null,
        how = String(o.move || "pop").toLowerCase(),
        size = +o.size || 1;
      Stage[k] = {
        w: "",
        d: Math.min(12, Math.max(0.5, +o.seconds || 3)),
        front: !!o.front,
        must: 1,
        draw: draw
          ? (g, t, c) =>
              draw(
                g,
                Object.assign(Object.create(Mods.F), {
                  t,
                  x: c.x,
                  y: c.y,
                  W: c.W,
                  H: c.H,
                  u: c.u,
                  colors: c.c,
                  random: c.r,
                  left: Stage[k].d - t,
                }),
              )
          : (g, t, c) => PictureMoves(g, img, how, size, t, Stage[k].d, c),
      };
      sceneName[k] = Names.clean(o.name || list[0]);
      key = "s_" + k;
      put(EffectParts, key, { fx: k });
      un.push(() => (delete Stage[k], delete sceneName[k]));
    }
    // only together with another word: when the second of the two is sung in the same line
    let both = AddMod.words_(o.with);
    if (both.length && key) {
      let line = -1,
        seen = [0, 0];
      un.push(
        Mods.hook(m, "line", (l) => ((line = l ? l.number : -1), (seen = [0, 0]))),
        Mods.hook(m, "word", (w) => {
          let t = bareWord(w.text),
            i = list.includes(t) ? 0 : both.includes(t) ? 1 : -1;
          if (i < 0 || line < 0) return;
          seen[i] = 1;
          if (seen[0] && seen[1]) ((seen = [0, 0]), LyricsFor(m).fire(o.name || sceneName[key.replace(/^s_/, "")] || key, w.element));
        }),
      );
    } else key && list.forEach((w) => put(ModWords, w, Object.assign({}, ModWords[w], { k: key })));
    if (o.run) un.push(Mods.hook(m, "word", (w) => list.includes(bareWord(w.text)) && o.run(w)));
    return () => un.reverse().forEach((f) => f());
  },
  move(m, o) {
    let name = Names.clean(o.name || "Move"),
      k = AddMod.key(m, name),
      run = Mods.guard(m, name, o.run);
    Moves[k] = {
      n: name,
      w: String(o.words || "").toLowerCase(),
      cd: +o.pause || 4,
      big: !!o.big,
      run: (x) => run(x.el, x.beat * 1000, x),
    };
    let un = [];
    Moves[k].w
      .split(/[\s,]+/)
      .map(bareWord)
      .filter(Boolean)
      .forEach((w) => {
        let was = MoveOf[w];
        MoveOf[w] = k;
        un.push(() => (was ? (MoveOf[w] = was) : delete MoveOf[w]));
      });
    return () => (un.forEach((f) => f()), delete Moves[k]);
  },
  sound(m, file, o = {}) {
    let p = m.path(file);
    if (!m.has(p)) throw Error(`The sound ${file} is missing`);
    let a = new Audio(m.url(p));
    a.volume = Math.min(1, Math.max(0, o.volume == null ? 0.8 : +o.volume));
    a.play().catch(() => {});
    return a;
  },

  // ----- a whole world for the words, like the chat or the newspaper
  // what a theme of a mod gets to work with: the same things as the themes of the app, under names that explain themselves.
  // All sizes are in units: a hundred of them are as high as the picture
  stage: (h) => ({
    box: h.box,
    song: h.song,
    artist: h.who,
    cover: h.art,
    lines: h.T.map((l) => ({
      text: l.words.map(wordTimes).join(" "),
      start: l.t,
      words: l.words.map((w) => ({ text: wordTimes(w), start: w.a, end: w.b })),
    })),
    quality: h.q,
    still: h.still,
    get upright() {
      return h.up;
    },
    get width() {
      return h.W;
    },
    get height() {
      return h.H;
    },
    get unit() {
      return h.U;
    },
    // puts the words of line i into el, one span for each. They get the class "on" when they are sung and "was" afterwards
    write: (el, i, cls) => h.put(el, i, cls || "word"),
    // writes line i into el letter by letter
    type: (el, i, caret) => h.typed(el, i, caret),
    fit: (el, w, hh, max, min = 1) => h.fit(el, w * h.U, hh * h.U, max * h.U, min * h.U) / h.U,
    canvas: (w, hh, cls) => h.canvas(w, hh, cls),
    animate: (el, frames, ms, ease, more) => h.anim(el, frames, ms, ease, more),
    later: (f, seconds) => h.later(f, seconds * 1000),
    // true while lines are only put back in place, without any show
    get quick() {
      return h.quick();
    },
    random: () => h.r(),
    pick: (l) => h.pick(l),
    paper: (el, kind, size) => h.box && Textures.on(el, kind, size),
  }),
  theme(m, o) {
    let name = Names.clean(o.name || "Theme"),
      id = AddMod.key(m, name),
      n = AddMod.slot(m, "way", name),
      [css, from] = AddMod.textOf(m, o.style || o.css || "");
    Ways.ids[n - 1] = id;
    Ways.put(id, {
      n: name,
      d: Names.clean(o.about || "", 120),
      come: o.come || "zoom",
      tall: o.tall === !1 ? 0 : +o.tall || 100,
      full: o.full === !1 ? 0 : 1,
      make: (h) => {
        let api = o.make(AddMod.stage(h)) || {},
          t = Object.create(Mods.F),
          out = {},
          // the names in the guide, and the ones inside the app
          names = { soon: "pre", line: "line", word: "word", letter: "type", over: "done", frame: "tick", end: "bye" };
        for (let k in names) {
          let f = api[k] || api[names[k]];
          if (typeof f !== "function") continue;
          f = Mods.guard(m, name, f.bind(api));
          out[names[k]] =
            k === "frame"
              ? (x) => (
                  Object.assign(t, { time: x.re, dt: x.dt, line: x.i, word: x.j, progress: x.p, sung: x.w, playing: x.playing }),
                  f(t)
                )
              : f;
        }
        api.lead && (out.lead = +api.lead);
        return out;
      },
    });
    WayTag[id] = AddMod.tags(o, { say: String(o.words || "").toLowerCase(), mod: m.id });
    let un = AddMod.style(
      m,
      AddMod.scope(css, { theme: `#w .w6.w6-${id}` }, { word: "", letters: "", letter: "", now: "", sung: "", waiting: "" }),
      from,
    );
    return () => (un(), delete WayTag[id], delete Ways.list[id], Ways.ids[n - 1] === id && delete Ways.ids[n - 1]);
  },

  // what a skin may choose besides shape, road, colors, hits and font: the name of the setting, and its name in a mod
  SKIN: { solid: "body", spin: "turns", hop: "hops", view: "view", path: "way", stage: "beside", pads: "pads", tail: "tails", heat: "streak" },
  // ----- how Hit the beat looks
  skin(m, o) {
    let name = Names.clean(o.name || "Skin"),
      find = (l, v, what) => {
        if (!v) return 0;
        let i = l.findIndex((x) => Names.low(x) === Names.low(v));
        if (i < 0) throw Error(`${name}: there is no "${v}" for "${what}". There are ${l.join(", ")}`);
        return i;
      },
      at = (l, key) => {
        let i = l.findIndex((q) => (Array.isArray(q) ? q[0] : q) === key);
        return i;
      },
      un = [],
      s = {
        shape: find(Fest.OPT.shape, o.shape, "shape"),
        road: find(Fest.OPT.road, o.road, "road"),
        look: 0,
        fxs: find(Fest.OPT.fxs, o.hits, "hits"),
        font: find(Fest.OPT.font, o.font, "font"),
      };
    // the third dimension, and the rest of the look
    for (let [k, what] of Object.entries(AddMod.SKIN)) o[what] != null && (s[k] = find(Fest.OPT[k], o[what], what));
    if (o.colors) {
      if (o.colors.length < 5 || !o.colors.every(AddMod.isHex)) throw Error("A skin needs five colors, one for each lane");
      let i = at(Fest.LOOKS, name);
      i < 0 && (i = Fest.LOOKS.push([name]) - 1);
      Fest.LOOKS[i] = [name, o.colors.slice(0, 5), AddMod.isHex(o.glow) ? o.glow : "#ffffff"];
      Fest.OPT.look[i] = name;
      s.look = i;
    }
    let pic = (file, table, list) => {
      let p = m.path(file);
      if (!m.has(p)) throw Error(`The picture ${file} is missing`);
      let i = at(list, name);
      i < 0 && (i = list.push(name) - 1);
      let img = new Image();
      img.onload = () => Fest.again && Fest.again();
      img.src = m.url(p);
      table[i] = img;
      un.push(() => delete table[i]);
      return i;
    };
    if (o.notePicture) {
      s.shape = pic(o.notePicture, Fest.PICS, Fest.OPT.shape);
      Fest.SHAPES[s.shape] = Fest.SHAPES[1];
    }
    if (o.roadPicture) s.road = pic(o.roadPicture, Fest.ROADS, Fest.OPT.road);
    let i = at(Fest.SKINS, name);
    i < 0 ? Fest.SKINS.push([name, s]) : (Fest.SKINS[i] = [name, s]);
    return () => un.forEach((f) => f());
  },

  // ----- a game made of the words and beats of the song (see games/arcade.js)
  game(m, o) {
    let name = Names.clean(o.name || "Game"),
      id = AddMod.key(m, name),
      d = { n: name, d: Names.clean(o.about || "", 260), by: m.name, art: o.picture ? m.url(m.path(o.picture)) : "", swipe: o.swipe };
    for (let k of ["start", "stop", "notes", "result", "preview"]) typeof o[k] === "function" && (d[k] = Mods.guard(m, name, o[k].bind(o)));
    // (in a mod the canvas, the key or the mouse comes first and the game second, like everywhere else)
    for (let k of ["frame", "press", "move", "up"])
      if (typeof o[k] === "function") {
        let f = Mods.guard(m, name, o[k].bind(o));
        d[k] = (G, x, y) => f(x, G, y);
      }
    d.start = d.start || (() => {});
    d.frame = d.frame || (() => {});
    Arcade.put(id, d);
    let i = Arcade.IDS.indexOf(id);
    i < 0 && (i = Arcade.IDS.push(id) - 1);
    Options.party[i] = name;
    return () => {
      Arcade.d && Arcade.d.id === id && setPref({ party: 0 });
      delete Arcade.list[id];
    };
  },
  page(m, o) {
    let name = Names.clean(o.name || m.name, 24),
      draw = Mods.guard(m, name, o.draw);
    Menu.pages[name] = () => {
      let box = H("div.mod7page");
      setTimeout(() => draw(box), 0);
      return [H("h1", {}, name), box];
    };
    Menu.more = (Menu.more || []).filter((x) => x !== name).concat(name);
    Menu.rebuild && Menu.rebuild();
    return () => (
      delete Menu.pages[name],
      (Menu.more = Menu.more.filter((x) => x !== name)),
      Menu.page === name && (Menu.page = "Mods"),
      Menu.rebuild && Menu.rebuild()
    );
  },
  layer(m, o) {
    let l = { m, front: !!o.front, always: !!o.always, draw: Mods.guard(m, "layer", o.draw) };
    Mods.layers = (Mods.layers || []).concat(l);
    return () => (Mods.layers = Mods.layers.filter((x) => x !== l));
  },
  // ----- choices of the mod itself, shown on its page
  option(m, o) {
    let key = String(o.key || Names.slug(o.name)),
      d = {
        key,
        name: Names.clean(o.name || key),
        about: String(o.about || "").slice(0, 200),
        choices: Array.isArray(o.choices) ? o.choices.map((c) => Names.clean(c)) : null,
        min: +o.min || 0,
        max: o.max == null ? 100 : +o.max,
        value: o.value,
      };
    m.options = (m.options || []).filter((x) => x.key !== key).concat(d);
    return () => (m.options = m.options.filter((x) => x !== d));
  },
  optionValue(m, key) {
    let d = (m.options || []).find((x) => x.key === key),
      v = (Store("lyr_mod_" + m.id) || {})["$" + key];
    if (!d) return v;
    if (d.choices) return d.choices.includes(v) ? v : (d.value ?? d.choices[0]);
    return isFinite(v) && v != null ? Math.min(d.max, Math.max(d.min, +v)) : (d.value ?? d.min);
  },

  // ----- everything in mod.json, in this order
  parts(m) {
    let J = m.meta,
      each = (key, f) => {
        let v = J[key];
        if (v == null) return;
        (Array.isArray(v) && !(key === "colors" && AddMod.isHex(v[0])) ? v : [v]).forEach((o, i) => {
          try {
            let u = f(m, o, i);
            u && m.undo.push(u);
          } catch (e) {
            if (String(e.stack).includes(`mods/${m.id}/`)) return Mods.blame(m, e);
            // the line with the name or the file that the message is about
            let all = Object.values(o && typeof o === "object" ? o : { o })
              .flat(9)
              .map(String);
            m.wrong(
              e.message,
              "mod.json",
              Mods.lineIn(m.text("mod.json"), ...all.filter((v) => v.length > 2 && e.message.includes(v)), ...all.slice(0, 1)),
            );
          }
        });
      },
      known =
        "name author by version about needs options fonts colors backgrounds letterings entrances exits motions transitions words themes skins songs settings style code effects rides visualizers musicians genres moods languages without".split(
          " ",
        );
    for (let k in J)
      known.includes(k) || m.wrong(`"${k}" means nothing to the app. Is it spelled right?`, "mod.json", Mods.lineIn(m.text("mod.json"), k));
    J.needs &&
      Updates.later(J.needs, VERSION) &&
      m.wrong(
        `This mod was made for Lyrics ${J.needs} or newer. This is ${VERSION}.`,
        "mod.json",
        Mods.lineIn(m.text("mod.json"), "needs"),
      );
    each("options", AddMod.option);
    each("fonts", (a, o) => AddMod.font(a, typeof o === "string" ? { name: o.replace(/^.*\/|\.[a-z0-9]+$/gi, ""), file: o } : o));
    each("style", (a, o) => AddMod.style(a, ...AddMod.textOf(a, o), !1));
    each("colors", AddMod.colors);
    each("backgrounds", (a, o) => AddMod.background(a, typeof o === "string" ? { file: o } : o));
    each("letterings", AddMod.lettering);
    each("entrances", (a, o) => AddMod.anim(a, "enter", o));
    each("exits", (a, o) => AddMod.anim(a, "leave", o));
    each("motions", (a, o) => AddMod.anim(a, "motion", o));
    each("transitions", AddMod.transition);
    each("effects", AddMod.effect);
    each("words", AddMod.words);
    each("rides", AddMod.ride);
    each("visualizers", AddMod.visualizer);
    each("musicians", AddMod.musician);
    each("moods", AddMod.mood);
    each("genres", AddMod.genre);
    each("languages", AddMod.language);
    each("without", AddMod.without);
    each("themes", (a, o) => {
      let r = Mods.run(a, a.path(typeof o === "string" ? o : o.file), [LyricsFor(a)], ["Lyrics"]);
      return r ? AddMod.theme(a, Object.assign({}, typeof o === "string" ? {} : o, r)) : null;
    });
    each("skins", AddMod.skin);
    each("songs", (a, o) => Songs.add(a, o));
    each("code", (a, o) => (Mods.run(a, a.path(o), [LyricsFor(a), a.meta], ["Lyrics", "mod"]), null));
    if (J.settings) {
      let p = Names.prefs(J.settings, (k, v) =>
        m.wrong(`settings: there is no "${v}" for "${k}"`, "mod.json", Mods.lineIn(m.text("mod.json"), v)),
      );
      m.settings = p;
      m.undo.push(() => (m.settings = null));
    }
  },
};
// a picture as a background: fills the window and moves a little
var PictureShader = (move, dark) => `uniform sampler2D I; uniform vec2 J;
vec3 S(vec2 u){
  float ar=R.x/R.y, ia=J.x/J.y, z=1.02${["", "+.05+.045*sin(T*.11)", "+.12", "+.03+B*.035", "+.08+.02*sin(T*.3)"][move]};
  vec2 v=u*.5/z, p=vec2(0.)${["", "", "+vec2(.045*sin(T*.09),.03*cos(T*.07))", "", "+vec2(.018*sin(T*.4),.014*cos(T*.33))"][move]};
  vec2 t=(ia>ar?vec2(v.x/ia,v.y):vec2(v.x/ar,v.y*ia/ar))+p*.5+.5;
  vec3 c=texture2D(I,clamp(t,.001,.999)).rgb;
  return c*${(1 - dark).toFixed(2)}*(.94+.1*B);
}`;
// what a picture that belongs to a word can do
var PictureMoves = (g, img, how, size, t, d, { W, H: Hh, u, x, y, r }) => {
  if (!img || !img.complete || !img.width) return;
  let s = (u * 24 * size) / Math.max(img.width, img.height),
    w = img.width * s,
    h = img.height * s,
    k = t / d,
    end = Math.min(1, (d - t) / 0.4),
    one = (px, py, rot, z, al = 1) => {
      (g.save(),
        (g.globalAlpha *= al * end),
        g.translate(px, py),
        g.rotate(rot),
        g.scale(z, z),
        g.drawImage(img, -w / 2, -h / 2, w, h),
        g.restore());
    };
  if (how === "rain")
    for (let i = 0; i < 22; i++)
      one(
        W * r(i),
        Hh * (-0.2 + ((t * (0.35 + r(i + 40) * 0.3) + r(i + 80)) % 1.4)),
        (r(i) - 0.5) * 2 + t * (r(i + 9) - 0.5) * 2,
        0.35 + r(i + 20) * 0.45,
      );
  else if (how === "rise")
    for (let i = 0; i < 16; i++)
      one(
        W * r(i) + Math.sin(t * 2 + i) * u * 3,
        Hh * (1.2 - ((t * (0.3 + r(i + 40) * 0.25) + r(i + 80)) % 1.4)),
        Math.sin(t * 1.5 + i) * 0.3,
        0.35 + r(i + 20) * 0.45,
      );
  else if (how === "fly")
    one(W * (-0.15 + k * 1.3), Hh * (0.4 - Math.sin(k * 3.14) * 0.16) + Math.sin(t * 7) * u * 1.5, Math.sin(t * 5) * 0.08, 1.1);
  else if (how === "spin") one(W / 2, Hh / 2, eOut(k) * 12.566, 1.6 * Math.min(1, t * 3));
  else if (how === "grow") one(W / 2, Hh / 2, 0, 0.4 + eOut(k) * 2.6, 1 - k * 0.5);
  else if (how === "peek") one(W * 0.84, Hh + h * 0.55 - Math.sin(Math.min(1, k * 1.2) * 3.14) * h * 1.15, Math.sin(t * 3) * 0.08, 1.3);
  else if (how === "burst")
    for (let i = 0; i < 14; i++)
      one(
        x + Math.cos(i * 0.449) * u * 60 * eOut(Math.min(1, t)) * (0.6 + r(i) * 0.6),
        y + Math.sin(i * 0.449) * u * 45 * eOut(Math.min(1, t)) * (0.6 + r(i) * 0.6) + t * t * u * 9,
        t * (r(i) - 0.5) * 5,
        0.42,
      );
  else one(x, y - u * 8, Math.sin(t * 6) * 0.1 * (1 - k), eBack(Math.min(1, t / 0.45)) * 1.1);
};
// how one line turns into the next. The show asks before every line
var Turns = {
  list: {},
  last: "",
  at: {}, // for the lines of this song: which one
  // the change into line i. salt keeps it the same for the same song
  into(i, c) {
    let ids = Object.keys(Turns.list).filter((k) => !Turns.list[k].off);
    if (!ids.length || !c.how) return null;
    let k = c.key + "|" + i + "|" + c.how + ids.length + (c.fix || "");
    if (k in Turns.at) return Turns.at[k];
    Object.keys(Turns.at).length > 600 && (Turns.at = {});
    let want = c.how === 3 ? 1 : c.how === 2 ? 0.62 : 0.3;
    (c.chorus && (want += 0.18), c.first && (want += 0.3));
    let id = c.fix || (castHash(c.key + "|turn|" + i) < want ? castFrom(Turns.list, c, "turn" + i, 1)[0] : "");
    return (Turns.at[k] = (id && Turns.list[id]) || null);
  },
};
