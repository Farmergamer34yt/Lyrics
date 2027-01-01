// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Themes for the words: a chat, a newspaper, a karaoke room. This is the engine
// ---------- word themes: whole little worlds in which the words show up ----------
// A theme gets the lines of one part of the song and hears when a line, a word or a letter is due.
// It draws itself; the picture behind it rests while a theme covers everything.
var uu = (n) => `calc(var(--u) * ${n})`;
// an upright window (a phone) shows a theme larger when it says how wide it has to be at least
var cssUnits = (D) => Math.min(innerHeight, (innerWidth * 100) / (D && D.tall && innerWidth < innerHeight * 1.1 ? D.tall : 177.78)) / 100;
var wordTimes = (w) => String(w.s || "").replace(/<[^>]*>/g, "");
// when a line is over. (Without exact times its last word is stretched over the whole pause)
var longPause = (l, most = 4) => {
  let w = l && l.words[l.words.length - 1];
  return w ? Math.min(Math.max(w.b || 0, w.a + 0.3), w.a + most) : l ? l.t : 0;
};
// surfaces made once and kept: paper, wood, brick, concrete, cork, slate
var Textures = (() => {
  let made = {},
    rnd = (s) => () => ((s = Math.imul(s ^ (s >>> 15), 2246822519) + 0x9e3779b9), (s >>> 0) / 4294967296),
    // soft noise that repeats at the edges
    field = (n, seed) => {
      let r = rnd(seed),
        g = Float32Array.from({ length: n * n }, () => r());
      return (x, y) => {
        let a = Math.floor(x),
          b = Math.floor(y),
          f = x - a,
          h = y - b;
        ((f = f * f * (3 - 2 * f)), (h = h * h * (3 - 2 * h)), (a = ((a % n) + n) % n), (b = ((b % n) + n) % n));
        let c = (a + 1) % n,
          d = (b + 1) % n;
        return (g[b * n + a] * (1 - f) + g[b * n + c] * f) * (1 - h) + (g[d * n + a] * (1 - f) + g[d * n + c] * f) * h;
      };
    },
    dots = (S, f) => {
      let c = document.createElement("canvas"),
        g = ((c.width = c.height = S), c.getContext("2d")),
        im = g.createImageData(S, S),
        d = im.data;
      for (let y = 0, i = 0; y < S; y++)
        for (let x = 0; x < S; x++, i += 4) {
          let v = f(x / S, y / S);
          ((d[i] = v[0]), (d[i + 1] = v[1]), (d[i + 2] = v[2]), (d[i + 3] = v[3] == null ? 255 : v[3]));
        }
      g.putImageData(im, 0, 0);
      return [c, g];
    },
    K = {
      paper: (S) => {
        let a = field(8, 3),
          b = field(64, 5),
          r = rnd(9);
        return dots(S, (x, y) => {
          let v = 240 + (a(x * 8, y * 8) - 0.5) * 14 + (b(x * 64, y * 64) - 0.5) * 9 + (r() - 0.5) * 7;
          return [v + 3, v - 2, v - 16];
        })[0];
      },
      kraft: (S) => {
        let a = field(6, 13),
          b = field(30, 15),
          r = rnd(19),
          [c, g] = dots(S, (x, y) => {
            let v = (a(x * 6, y * 6) - 0.5) * 16 + (b(x * 90, y * 30) - 0.5) * 20 + (r() - 0.5) * 12;
            return [186 + v, 150 + v, 108 + v];
          });
        for (let i = 0; i < 260; i++) {
          let x = r() * S,
            y = r() * S,
            w = r() * 6.3,
            l = S * (0.01 + r() * 0.02);
          ((g.strokeStyle = r() < 0.5 ? "rgba(90,60,30,.28)" : "rgba(255,240,210,.28)"),
            (g.lineWidth = 0.8),
            g.beginPath(),
            g.moveTo(x, y),
            g.quadraticCurveTo(x + Math.cos(w) * l, y + Math.sin(w) * l, x + Math.cos(w + 0.5) * l * 2, y + Math.sin(w + 0.5) * l * 2),
            g.stroke());
        }
        return c;
      },
      wood: (S) => {
        let a = field(4, 23),
          b = field(8, 25),
          c = field(4, 27);
        return dots(S, (x, y) => {
          let plank = Math.floor(y * 4),
            yy = (y * 4) % 1,
            w = a(x * 4 + plank * 1.7, y * 4) * 6 + c(x * 4 + plank * 5, y * 16) * 2,
            l = Math.abs(Math.sin((yy * 9 + w) * 3.1)),
            v = 0.62 + 0.24 * l + (b(x * 8, y * 128) - 0.5) * 0.3 - (yy < 0.012 || yy > 0.988 ? 0.42 : 0) + (plank % 2) * 0.05;
          return [104 * v, 66 * v, 40 * v];
        })[0];
      },
      brick: (S) => {
        let a = field(64, 33),
          b = field(12, 35),
          t = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => field(8, 40 + i)(i * 0.7, 2.3));
        return dots(S, (x, y) => {
          let row = Math.floor(y * 12),
            fx = (x * 6 + (row % 2) * 0.5) % 1,
            fy = (y * 12) % 1,
            col = Math.floor(x * 6 + (row % 2) * 0.5) % 6,
            e = Math.min(fx * 2, (1 - fx) * 2, fy, 1 - fy) + (a(x * 64, y * 64) - 0.5) * 0.06,
            n = a(x * 64, y * 64) * 0.32 + b(x * 12, y * 12) * 0.3,
            k = 0.62 + ((row * 7 + col * 13) % 5) * 0.075 + t[(row * 5 + col) % 12] * 0.2;
          if (e < 0.075) {
            let m = 44 + n * 26;
            return [m, m * 0.95, m * 0.98];
          }
          let v = k * (0.72 + n) * (e < 0.13 ? 0.82 : 1);
          return [128 * v, 72 * v, 66 * v];
        })[0];
      },
      concrete: (S) => {
        let a = field(5, 53),
          b = field(24, 55),
          c = field(128, 57),
          r = rnd(59),
          [k, g] = dots(S, (x, y) => {
            let v =
              150 + (a(x * 5, y * 5) - 0.5) * 52 + (b(x * 24, y * 24) - 0.5) * 26 + (c(x * 128, y * 128) - 0.5) * 22 + (r() - 0.5) * 9;
            return [v, v * 0.985, v * 0.96];
          });
        for (let i = 0; i < 70; i++) {
          let x = r() * S,
            y = r() * S,
            q = r() * S * 0.006 + 0.6;
          ((g.fillStyle = `rgba(30,28,26,${0.15 + r() * 0.35})`), g.beginPath(), g.arc(x, y, q, 0, 7), g.fill());
        }
        return k;
      },
      cork: (S) => {
        let a = field(40, 63),
          b = field(120, 65),
          r = rnd(67);
        return dots(S, (x, y) => {
          let n = a(x * 40, y * 40),
            m = b(x * 120, y * 120),
            v = 0.8 + (n - 0.5) * 0.35 + (m - 0.5) * 0.4 + (r() - 0.5) * 0.1;
          return m > 0.8 ? [96, 60, 32] : [202 * v, 152 * v, 98 * v];
        })[0];
      },
      slate: (S) => {
        let a = field(4, 73),
          b = field(5, 75),
          c = field(128, 77);
        return dots(S, (x, y) => {
          let v = Math.max(0, a(x * 4, y * 4) * 0.6 + b(x * 5, y * 20) * 0.5 - 0.4) * 62 + (c(x * 128, y * 128) - 0.5) * 10;
          return [30 + v, 52 + v, 46 + v];
        })[0];
      },
      grain: (S) => {
        let r = rnd(83);
        return dots(S, () => {
          let v = r() * 255;
          return [v, v, v, 34];
        })[0];
      },
      // gaps in a stroke of chalk or dry ink, as a mask
      dry: (S) => {
        let a = field(128, 93),
          b = field(26, 95);
        return dots(S, (x, y) => [
          255,
          255,
          255,
          Math.min(255, 90 + 420 * Math.max(0, a(x * 128, y * 128) * 0.75 + b(x * 26, y * 26) * 0.5 - 0.28)),
        ])[0];
      },
    },
    size = () => (Gfx.v.res < 0.4 ? 256 : 512),
    api = {
      can: (k) => (made[k] = made[k] || { c: K[k](size()) }).c,
      url: (k) =>
        new Promise((ok) => {
          let m = (api.can(k), made[k]);
          m.u
            ? ok(m.u)
            : (m.w = m.w || []).push(ok) > 1 ||
              m.c.toBlob((b) => ((m.u = `url(${URL.createObjectURL(b)})`), m.w.forEach((f) => f(m.u)), (m.w = null)));
        }),
      // puts a surface behind an element: px is the size of one tile in units
      on: (el, k, px = 60, css = "") => (
        api
          .url(k)
          .then(
            (u) => (
              (el.style.backgroundImage = (css ? css + "," : "") + u),
              (el.style.backgroundSize = (css ? "auto," : "") + `${uu(px)} ${uu(px)}`)
            ),
          ),
        el
      ),
      mask: (el, k, px = 40) => (
        api
          .url(k)
          .then(
            (u) => (
              (el.style.webkitMaskImage = el.style.maskImage = u),
              (el.style.webkitMaskSize = el.style.maskSize = `${uu(px)} ${uu(px)}`)
            ),
          ),
        el
      ),
    };
  return api;
})();
var Ways = (() => {
  let L = {},
    rand = (str) => {
      let h = Math.floor(castHash(str) * 4294967296);
      return () => (
        (h = (h + 1831565813) | 0),
        ((t) => ((t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t), ((t ^ (t >>> 14)) >>> 0) / 4294967296))(Math.imul(h ^ (h >>> 15), 1 | h))
      );
    },
    // the show cuts long lines into short shots; a theme gets them whole again
    whole = (T, from, to) => {
      let M = [];
      for (let i = from; i <= to && i < T.length; i++) {
        let l = T[i],
          p = M[M.length - 1];
        if (!l.words.length) continue;
        p && l.ln != null && p.ln === l.ln && l.t >= p.t
          ? (p.words = p.words.concat(l.words))
          : M.push({ t: l.t, words: l.words, ln: l.ln });
      }
      return M;
    },
    // ---- one theme at work, in one box
    play = (id, box, E, from, to, opt = {}) => {
      let D = L[id],
        T = whole(E.lines, from, to),
        after = (E.lines.slice(to + 1).find((l) => l.words.length) || { t: 0 }).t,
        meta = E.meta || {},
        text = (i) => T[i].words.map(wordTimes).join(" "),
        c = null,
        o = {
          box,
          E,
          T,
          seed: Math.floor(castHash((E.sKey || "x") + "|" + id) * 1000),
          song: meta.track || "Song",
          who: meta.artist || "Unknown artist",
          art: meta.art || "",
          q: opt.still ? 0 : Gfx.v.res < 0.4 ? 0 : Gfx.v.res < 0.9 ? 1 : 2,
          still: !!opt.still,
          // pixels in one unit
          get U() {
            return cssUnits(D);
          },
          get W() {
            return box.offsetWidth / cssUnits(D);
          },
          get H() {
            return box.offsetHeight / cssUnits(D);
          },
          text,
          words: (i) => T[i].words.map(wordTimes),
          next: (i) => (i + 1 < T.length ? i + 1 : -1),
          // spans for the words of a line; they get "on" when they are sung and "was" afterwards
          put: (el, i, cls = "") => {
            let a = T[i].words.map((w, j) => {
              let s = H("span", { className: "w " + cls }, wordTimes(w));
              j && el.append(" ");
              el.append(s);
              return s;
            });
            c.put.push(a);
            c.quick && a.forEach((s) => s.classList.add("on", "was"));
            return a;
          },
          // a text that is written letter by letter; the rest keeps its place so that nothing jumps
          typed: (el, i, caret) => {
            let t = glyphs(text(i)),
              a = H("span.ty"),
              g = H("span.gh", {}, t.join(""));
            el.append(a);
            caret && el.append(caret === true ? H("i.caret") : caret);
            el.append(g);
            let q = { a, g, t };
            c.ty.push(q);
            c.quick && ((a.textContent = t.join("")), (g.textContent = ""));
            return q;
          },
          // the largest letters with which el fits into w x h (in pixels)
          fit: (el, w, h, max, min = 8) => {
            let lo = min,
              hi = max;
            // (a block is as wide as its box, whatever stands in it; anything else has to stay below w)
            el.style.fontSize = min + "px";
            w = Math.max(Math.min(w, box.offsetWidth * 0.95), el.clientWidth);
            // Every try makes the browser lay out the words again, so there should be few of them. Short lines fit as they are,
            // and for the others the first try at full size already says about how much too large it is
            let last = 0,
              fits = (m) => {
                el.style.fontSize = (last = m) + "px";
                return el.scrollWidth <= w + 1 && el.clientWidth <= w + 1 && el.scrollHeight <= h + 1;
              };
            if (fits(max)) return max;
            let m = Math.max(min, max * Math.min(1, w / el.scrollWidth, Math.sqrt(h / Math.max(h, el.scrollHeight))));
            for (let k = 0; k < 7 && hi - lo > Math.max((max - min) / 90, lo * 0.018); k++) {
              fits(m) ? (lo = m) : (hi = m);
              m = k ? (lo + hi) / 2 : lo === m ? Math.min(hi, m * 1.07) : Math.max(lo, m * 0.93);
            }
            last === lo || (el.style.fontSize = lo + "px");
            return lo;
          },
          // a canvas of w x h units, sharp enough for the level
          canvas: (w, h, cls = "", k = 1) => {
            let e = H("canvas", { className: cls }),
              f = o.U * Math.min(o.q ? 1.5 : 1, devicePixelRatio || 1) * k * (opt.still ? 0.4 : [0.6, 0.85, 1][o.q]);
            ((e.width = Math.max(2, Math.round(w * f))),
              (e.height = Math.max(2, Math.round(h * f))),
              (e.style.width = uu(w)),
              (e.style.height = uu(h)));
            let g = e.getContext("2d");
            g.setTransform(e.width / w, 0, 0, e.height / h, 0, 0);
            return ((g.el = e), g);
          },
          // moves an element from where it was to where it is now
          slide: (el, dx, dy, ms = 260, ease = "cubic-bezier(.2,.9,.25,1)") =>
            o.still || c.quick || !el.animate
              ? null
              : el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }], { duration: ms, easing: ease }),
          anim: (el, frames, ms, ease = "cubic-bezier(.2,.9,.25,1)", more) =>
            o.still || c.quick || !el || !el.animate ? null : el.animate(frames, Object.assign({ duration: ms, easing: ease }, more)),
          quick: () => c.quick,
          later: (f, ms) => (o.still || c.quick ? f() : setTimeout(() => c && c.live && f(), ms)),
        },
        // letters are spread over the time a word is sung
        plan = (i) => {
          let n = 0;
          return T[i].words.map((w, j, all) => {
            let len = glyphs(wordTimes(w)).length,
              q = {
                a: w.a,
                d: Math.max(0.04, Math.min((w.b || w.a + 0.3) - w.a, 0.09 + len * 0.055)),
                n0: n,
                n1: n + len + (j < all.length - 1 ? 1 : 0),
              };
            n = q.n1;
            return q;
          });
        },
        reset = () => {
          c && ((c.live = false), c.api.bye && c.api.bye());
          box.textContent = "";
          o.up = !!D.tall && innerWidth < innerHeight * 1.1;
          box.classList.toggle("up", o.up);
          box.style.setProperty("--need", o.up ? D.tall : 177.78);
          c = { live: true, i: -1, j: -1, n: 0, put: [], ty: [], done: true, quick: false, pre: -1, sch: [] };
          o.r = rand((E.sKey || "x") + "|" + id + "|" + from);
          o.pick = (l) => l[Math.floor(o.r() * l.length)];
          c.api = D.make(o) || {};
        },
        letters = (n) => {
          c.n = n;
          for (let q of c.ty) ((q.a.textContent = q.t.slice(0, n).join("")), (q.g.textContent = q.t.slice(n).join("")));
        },
        finish = () => {
          if (c.i < 0 || c.done) return;
          c.put.forEach((a) => a.forEach((s) => s.classList.add("on", "was")));
          let N = c.sch.length ? c.sch[c.sch.length - 1].n1 : 0;
          c.n < N && letters(N);
          while (c.j < T[c.i].words.length - 1) (c.j++, c.api.word && c.api.word(c.i, c.j));
          c.done = true;
          c.api.done && c.api.done(c.i);
        },
        begin = (i, quick) => {
          finish();
          Object.assign(c, { i, j: -1, n: 0, put: [], ty: [], done: false, quick: !!quick, sch: plan(i) });
          c.api.line && c.api.line(i, !!quick);
          quick && finish();
          c.quick = false;
        },
        lineAt = (t) => {
          let k = -1;
          while (k + 1 < T.length && T[k + 1].t <= t) k++;
          return k;
        };
      reset();
      return {
        id,
        box,
        lines: T,
        src: E.lines,
        // when the last word is over, and when the next line after this part begins (0: never)
        over: () => [longPause(T[T.length - 1]), after],
        // Auto sync has moved the lines: same words, other times
        sync(lines, a, b) {
          let N = whole(lines, a, b);
          if (N.length !== T.length || N.some((l, i) => l.words.length !== T[i].words.length)) return false;
          N.forEach((l, i) => ((T[i].t = l.t), (T[i].words = l.words)));
          after = (lines.slice(b + 1).find((l) => l.words.length) || { t: 0 }).t;
          c.i >= 0 && (c.sch = plan(c.i));
          this.src = lines;
          return true;
        },
        full: !!D.full,
        frame(x) {
          let re = x.re,
            want = lineAt(re + 0.05);
          if (want !== c.i) {
            // jumped somewhere else: build it up again without the show
            (want < c.i || want - c.i > 2) && reset();
            for (let k = c.i + 1; k <= want; k++) begin(k, k < want);
          }
          if (c.i >= 0) {
            let W = T[c.i].words;
            while (c.j + 1 < W.length && W[c.j + 1].a <= re + 0.045) {
              c.j++;
              c.put.forEach((a) => (a[c.j - 1] && a[c.j - 1].classList.add("was"), a[c.j] && a[c.j].classList.add("on")));
              E.stats && x.playing && E.stats.words++;
              c.api.word && c.api.word(c.i, c.j);
            }
            if (c.j >= 0 && !c.done) {
              let q = c.sch[c.j],
                n = q.n0 + Math.min(q.n1 - q.n0, Math.ceil((q.n1 - q.n0) * Math.max(0, (re - q.a + 0.06) / q.d)));
              if (n > c.n) {
                letters(n);
                c.api.type && c.api.type(c.i, n, c.sch[c.sch.length - 1].n1);
              }
              c.j === W.length - 1 && re >= Math.max(q.a + q.d, Math.min(W[c.j].b || 0, q.a + 1.2)) && finish();
            }
            let nx = o.next(c.i);
            nx >= 0 &&
              c.pre !== nx &&
              T[nx].t - re < Math.min(c.api.lead || 0.75, 0.3 * (T[nx].t - T[c.i].t)) &&
              re < T[nx].t &&
              ((c.pre = nx), c.api.pre && c.api.pre(nx, T[nx].t - re));
          } else {
            T.length && c.pre !== 0 && T[0].t - re < (c.api.lead || 0.75) && ((c.pre = 0), c.api.pre && c.api.pre(0, T[0].t - re));
          }
          if (c.api.tick) {
            let l = c.i >= 0 ? T[c.i] : null,
              nx = l ? (T[c.i + 1] || { t: after || l.t + 4 }).t : 0,
              w = l && c.j >= 0 ? l.words[c.j] : null;
            x.p = l ? Math.max(0, Math.min(1, (re - l.t) / Math.max(0.3, nx - l.t))) : 0; // how far through the line
            x.w = w ? Math.max(0, Math.min(1, (re - w.a) / Math.max(0.08, (w.b || w.a + 0.3) - w.a))) : 0; // through the word
            x.i = c.i;
            x.j = c.j;
            c.api.tick(x);
          }
        },
        size: () => {
          // a new window size: build it again where it is
          let i = c.i;
          reset();
          for (let k = 0; k <= i; k++) begin(k, true);
        },
        end: () => ((c.live = false), c.api.bye && c.api.bye()),
      };
    };
  // what a theme needs is made before it comes: surfaces and letters
  let NEED = {
      code: ["", "LX Terminal"],
      letter: ["wood paper", "Caveat"],
      rpg: ["", "Pixelify Sans"],
      cinema: ["grain", "LX Cinema,LX Classic,LX Luxe,LX Modern"],
      board: ["cork paper kraft", "LX Marker,LX Typewriter,Caveat,LX Classic"],
      stream: ["", "LX Poster"],
      typer: ["wood paper", "LX Typewriter,LX Script"],
      flap: ["", "Avenir Next Condensed,LX Modern"],
      paper: ["wood paper", "LX Blackletter,LX Poster,LX Classic"],
      comic: ["paper", "LX Comic,Bangers"],
      neon: ["brick", "Tilt Neon,LX Script,LX Groovy"],
      karaoke: ["", "Fredoka,LX Poster"],
      credits: ["", "LX Classic,LX Cinema"],
      album: ["wood kraft", "Caveat"],
      camcorder: ["", "LX Terminal"],
      search: ["", "Fredoka"],
      receipt: ["paper", "LX Poster"],
      chalk: ["slate wood dry", "LX Marker"],
      graffiti: ["concrete", "Sedgwick Ave Display"],
      posters: ["concrete", "LX Poster,LX Groovy,LX Deco,LX Typewriter"],
      desktop: ["", "Pixelify Sans"],
      platform: ["", "Pixelify Sans"],
      fog: ["", "Caveat"],
      cards: ["", "LX Poster"],
    },
    KFONT = {
      Caveat: "LK Hand",
      "LX Typewriter": "LK Serif",
      "Pixelify Sans": "LK Tech",
      "LX Cinema": "LK Serif",
      "Tilt Neon": "LK Round",
      Fredoka: "LK Round",
      "Sedgwick Ave Display": "LK Fat",
      "LX Poster": "LK Poster",
      "LX Comic": "LK Fat",
      "LX Marker": "LK Hand",
      "Avenir Next Condensed": "LK Tech",
    },
    warmed = new Set(),
    warm = (id, text = "Ab") => {
      let ko = /[\u1100-\u11ff\u2e80-\uffdc]/.test(text),
        k = id + (ko ? "k" : ""),
        [tex, fonts] = NEED[id] || (L[id] && L[id].need) || ["", ""],
        jobs = [];
      if (warmed.has(k)) return;
      warmed.add(k);
      tex.split(" ").forEach((t) => t && jobs.push(() => Textures.url(t)));
      document.fonts &&
        fonts.split(",").forEach((f) => {
          f && jobs.push(() => document.fonts.load(`400 40px "${f}"`, text.slice(0, 200)).catch(() => {}));
          f && ko && KFONT[f] && jobs.push(() => document.fonts.load(`400 40px "${KFONT[f]}"`, text.slice(0, 200)).catch(() => {}));
        });
      // one after the other, with a pause for the picture in between
      let go = () => {
        let j = jobs.shift();
        j && (j(), setTimeout(go, 90));
      };
      go();
    },
    // the next line begins a theme: it comes a little earlier when nobody sings
    soon = (E, re) => {
      let T = E.lines,
        i = E.idx,
        W = E.ways;
      if (!W || !T || E.way || E.hold6 || !T[i]) return null;
      let w = W[i + 1];
      if (!w || w.from !== i + 1) return null;
      let end = longPause(T[i], 1.6),
        left = T[i + 1].t - re,
        free = T[i + 1].t - Math.min(end, T[i + 1].t);
      return left > 0 && left < Math.min(1.25, free * 0.72) ? w : null;
    },
    look = 0;
  // ---- the show uses one at a time
  let now = null,
    key = "",
    since = 0,
    gone = "",
    goneAt = 0,
    start = (id, box, E, w) => {
      for (let k of [id, "phone"])
        try {
          box.className = box.className.replace(/w6-\w+/, "w6-" + k);
          return play(k, box, E, w.from, w.to);
        } catch (e) {
          console.error("word theme " + k + ": " + (e.stack || e.message));
        }
      return null;
    },
    api = {
      list: L,
      play,
      covers: false,
      small: false, // on a screen above the road: what is behind it can still be seen
      put: (id, d) => (L[id] = d),
      warm,
      // called for every picture. x: { re, now, dt, beat, phase, bpm, bass, playing }
      frame(E, x, host) {
        let early = soon(E, x.re),
          // (the page itself is told a moment later than the clock)
          w = E.way || early || (key && !E.hold6 && E.ways && E.ways[E.idx]) || null;
        // when nobody has sung for a while it leaves, although no new line has begun
        if (w && now && !early) {
          let [end, next] = now.over();
          x.re > end + 4 && (!next || next - x.re > 2.5) && ((gone = key), (goneAt = end));
        }
        gone && w && gone === w.k + "|" + w.from + "|" + E.sKey && x.re > goneAt ? (w = null) : (gone = "");
        // the lines have changed under it
        if (now && w && E.lines !== now.src && !now.sync(E.lines, w.from, w.to)) key = "?";
        let k = w && L[w.k] && host ? w.k + "|" + w.from + "|" + E.sKey : "";
        if (k !== key) {
          if (now) {
            let old = now;
            old.end();
            old.box.classList.add("bye");
            setTimeout(() => old.box.remove(), 640);
            now = null;
          }
          key = k;
          // the line with the facts about the song stays out of the way
          document.body.classList.toggle("way6", !!k);
          if (k) {
            let box = H("div", { className: "w6 w6-" + w.k + (L[w.k].full ? " full" : "") + " in-" + (L[w.k].come || "zoom") });
            warm(w.k);
            host.append(box);
            if (L[w.k].come === "doors") {
              // two steel doors slam in front of the old picture and open onto the new one, pulled by a claw
              let side = (c) => H("i." + c, {}, H("i.cw6", { html: svgBox(64, 100, CLAW) })),
                doors = H("div.doors6", {}, side("dl6"), side("dr6"));
              host.append(doors);
              setTimeout(() => doors.remove(), 1100);
            }
            now = start(w.k, box, E, w);
            since = x.now;
          }
        }
        if (now) {
          try {
            now.frame(x);
          } catch (e) {
            // the words matter more than the theme: a chat can always be written
            console.error("word theme " + now.id + ": " + (e.stack || e.message));
            now = now.id === "phone" || !w ? null : start("phone", now.box, E, w);
          }
        }
        let L6 = host && host.parentNode;
        L6 && !!early !== L6.classList.contains("way-soon") && L6.classList.toggle("way-soon", !!early);
        if (x.now > look && E.ways && E.lines) {
          // whatever comes in the next half minute
          look = x.now + 1500;
          for (let i = E.idx || 0; i < E.ways.length && E.lines[i].t < x.re + 30; i++) {
            let q = E.ways[i];
            if (q && i >= q.from) {
              warm(
                q.k,
                E.lines
                  .slice(q.from, q.to + 1)
                  .map((l) => l.text)
                  .join(" "),
              );
              if (q !== w) break;
            }
          }
        }
        api.covers = !!now && now.full && !api.small && x.now - since > 850 && !api.want;
        api.want && x.now > api.want && (api.want = 0);
      },
      on: () => (now ? now.id : ""),
      // what stands behind a theme is needed for a moment, for a photo of it
      want: 0,
      shot: (ms = 60) => (api.want = performance.now() + ms),
    };
  let rs = 0;
  api.tex = Textures;
  window.__w6 = api;
  window.addEventListener("resize", () => (clearTimeout(rs), (rs = setTimeout(() => now && now.size(), 260))));
  return api;
})();
