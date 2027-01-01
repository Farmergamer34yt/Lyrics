// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Building blocks for the screens: buttons, covers, thumbnails, short messages
// ---------- the bar, the menu and the home screen ----------
var H = (tag, p, ...kids) => {
  let [t, ...cls] = tag.split("."),
    e = document.createElement(t || "div");
  cls.length && (e.className = cls.join(" "));
  for (let k in p || {}) {
    let v = p[k];
    if (v == null || v === !1) continue;
    // (a handler that returns false would cancel the key or click)
    if (k.startsWith("on")) e[k.toLowerCase()] = (ev) => void v(ev);
    else if (k === "style") for (let q in v) q.startsWith("--") ? e.style.setProperty(q, v[q]) : (e.style[q] = v[q]);
    else if (k === "html") e.innerHTML = v;
    else if (k in e) e[k] = v;
    else e.setAttribute(k, v);
  }
  kids.flat(9).forEach((c) => c != null && c !== !1 && e.append(c));
  return e;
};
var ICONS = {
  prev: '<svg viewBox="0 0 20 20"><path d="M3 3h3v14H3zM17 3v14L7 10z"/></svg>',
  next: '<svg viewBox="0 0 20 20"><path d="M14 3h3v14h-3zM3 3l10 7-10 7z"/></svg>',
  play: '<svg viewBox="0 0 20 20"><path d="M5 2.6 17.4 10 5 17.4z"/></svg>',
  pause: '<svg viewBox="0 0 20 20"><path d="M4 3h4.4v14H4zM11.6 3H16v14h-4.4z"/></svg>',
  x: '<svg viewBox="0 0 16 16"><path d="M2 2l12 12M14 2 2 14"/></svg>',
  skip: '<svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="6.2"/><path d="M3.6 3.6l8.8 8.8"/></svg>',
};
var setPref = (o) => window.dispatchEvent(new CustomEvent("lyrics-set", { detail: o }));
// what is chosen before the show stands waits here (see the effect for lyrics-set in show.js)
var earlyPrefs = {},
  keepEarly = (e) => Object.assign(earlyPrefs, e.detail);
window.addEventListener("lyrics-set", keepEarly);
var nowInfo = () => (window.__lyr && window.__lyr.meta && window.__lyr.meta.track ? window.__lyr : null);
var fillBar = (tag, text, p) => H(tag + ".kf4", Object.assign({}, p), text);
var coverBox = (src) =>
  /^(https?:|blob:|data:image\/|\/cover\/\w+$)/.test(src || "")
    ? H("img.cov4", { src, alt: "", onerror: (e) => e.target.replaceWith(H("span.cov4")) })
    : H("span.cov4");
// "Midnight Drive" reads "Midnight drive" here
var moodText = (m) => ((Moods[m] || {}).name || capital(String(m || ""))).replace(/ [A-Z]/g, (c) => c.toLowerCase());
var button = (text, onClick, pk, p) => H("button.btn4" + (pk ? ".pk" : ""), Object.assign({ type: "button", onClick }, p), text);
var toast = (text) => {
  let e = document.querySelector(".tip4") || document.body.appendChild(H("div.tip4", { role: "status" }));
  e.textContent = text;
  e.classList.add("on");
  clearTimeout(toast.t);
  toast.t = setTimeout(() => e.classList.remove("on"), Math.max(2600, 1000 + text.length * 48));
};
// ----- small previews of the picture styles: one hidden canvas draws them all, one after the other
var Thumbs = {
  q: [],
  paint(cv, id, t) {
    let T = Thumbs;
    if (!T.gl) ((T.cv = H("canvas", { width: 336, height: 189 })), (T.gl = makeGen(T.cv, !0)));
    if (!T.gl.ok || T.gl.bad[id]) return !0;
    if (!T.gl.cut(id)) return !1;
    let S = Styles[id],
      m = (S.m || "chill").split(" ")[0],
      g = (S.g || "").split(" ")[0];
    T.gl.draw({
      id,
      w: 336,
      h: 189,
      now: 1,
      t,
      beat: 0.35 + 0.35 * Math.max(0, Math.sin(t * 6)),
      energy: 0.7,
      bass: 0.5,
      n: Math.floor(t * 2),
      seed: castHash(id) * 80,
      drop: 0,
      cols: T.cols[id] || (T.cols[id] = Inks(DEFAULT_INKS, m, g, castHash(id) * 9)),
      mx: 0,
      my: 0,
      px: 0,
      py: 0,
      pt: 99,
      spec: spec16(null, t, 0.5, T.sp),
    });
    ((cv.width = 336), (cv.height = 189), cv.getContext("2d").drawImage(T.cv, 0, 0));
    return !0;
  },
  cols: {},
  sp: new Float32Array(16),
  add(cv, draw) {
    ((cv._draw = draw), Thumbs.see.observe(cv));
  },
  see: null,
  live: null,
  run() {
    let T = Thumbs;
    T.raf = 0;
    if (!Menu.isOpen) return;
    if (T.live && T.live.cv.isConnected) T.live.cv._draw((performance.now() - T.live.t0) / 1e3 + T.live.from);
    else
      for (let i = 0; i < Math.min(2, T.q.length); i++) {
        let c = T.q.shift();
        c.isConnected && (c._draw(c._t || 7.3) || T.q.push(c));
      }
    (T.q.length || T.live) && (T.raf = requestAnimationFrame(T.run));
  },
  kick: () => Thumbs.raf || (Thumbs.raf = requestAnimationFrame(Thumbs.run)),
};
Thumbs.see = new IntersectionObserver((l) =>
  l.forEach((x) => {
    if (!x.isIntersecting || x.target._seen) return;
    ((x.target._seen = 1), Thumbs.see.unobserve(x.target), Thumbs.q.push(x.target), Thumbs.kick());
  }),
);

// ----- what the person has left out
var Skips = {
  more: [], // what a mod leaves out
  tables: () => ({ scene: Styles, look: LookTag, piece: RideTag, enter: EnterTag, leave: LeaveTag }),
  load() {
    let v = Store("lyr_skip") || {},
      t = Skips.tables();
    for (let k in t) for (let n in t[k]) t[k][n].off = (v[k] || []).includes(n) || Skips.more.some((x) => x[0] === k && x[1] === n);
  },
  toggle(k, n) {
    let v = Store("lyr_skip") || {},
      l = new Set(v[k] || []);
    (l.has(n) ? l.delete(n) : l.add(n),
      (v[k] = [...l]),
      Store("lyr_skip", v),
      Skips.load(),
      window.dispatchEvent(new CustomEvent("genre-set")));
    return l.has(n);
  },
};
Skips.load();
