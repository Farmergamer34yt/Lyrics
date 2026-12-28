// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Songs with a music video of their own, and the engine that plays them
// ---------- songs with a show of their own: the thirteen of DONNA 2 (Softwilly), and SaWaDiKa (LISA) ----------
// One engine, fourteen art styles. Each song brings its own sections, scenes, lettering, camera moves and word effects.
// `at` = where a section starts, in seconds of the album version. `on` = a few words of the line it starts on; when that
// line is found the section starts exactly there, so other versions of the song and other lyric timings still line up.
var D2 = [
  {
    id: "surprised",
    re: /^\W*don.?t act sup?r?prised\b/i,
    name: "Don't Act Surprised",
    bpm: 139,
    len: 154,
    cast: "TRUSTT, GRUNK & ISSBROKIE",
  },
  {
    id: "onepiece",
    re: /^\W*one piece(\s*[([\-\u2013].*)?$/i,
    name: "One Piece",
    bpm: 98,
    len: 121,
    cast: "GRUNK, TRUSTT & ISSBROKIE",
  },
  { id: "wassup", re: /^\W*wassup(\s*[([\-\u2013].*)?$/i, name: "Wassup", bpm: 146, len: 146, cast: "ISAACWHY & MIDWXST" },
  { id: "jerkk", re: /^\W*jerkk\b/i, name: "Jerkk", bpm: 168, len: 137, cast: "ISAACWHY & MIDWXST" },
  { id: "traa", re: /^\W*traa(\s*[([\-\u2013].*)?$/i, name: "Traa", bpm: 117, len: 98, cast: "LEX PAIN & J\u00d8JO" },
  { id: "partyy", re: /^\W*partyy\b/i, name: "Partyy", bpm: 115, len: 167, cast: "J\u00d8JO, LEX PAIN & YUMI" },
  {
    id: "hooded",
    re: /^\W*hooded(\s*[([\-\u2013].*)?$/i,
    name: "HOODED",
    bpm: 134.5,
    len: 159,
    cast: "CONCORDS, FLANK & KHANTRAST",
  },
  {
    id: "runitup",
    re: /^\W*run it up(\s*[([\-\u2013].*)?$/i,
    name: "Run it Up",
    bpm: 150,
    len: 131,
    cast: "ISAACWHY & BIG T",
  },
  { id: "ten", re: /^\W*10(\s*[([\-\u2013].*)?$/i, name: "10", bpm: 160, len: 138, cast: "PRITTY, SIMPLY & POKELAWLS" },
  {
    id: "pieces",
    re: /^\W*pieces(\s*[([\-\u2013].*)?$/i,
    name: "Pieces",
    bpm: 144,
    len: 135,
    cast: "PRITTY, SIMPLY & POKELAWLS",
  },
  { id: "maggots", re: /^\W*maggots\b/i, name: "MAGGOTS", bpm: 162, len: 143, cast: "KXLLSWXTCH, YUMI & LEX PAIN" },
  { id: "fraud", re: /^\W*fraud(\s*[([\-\u2013].*)?$/i, name: "FRAUD", bpm: 123, len: 158, cast: "ORYX" },
  {
    id: "perfect",
    re: /^\W*perfectly imperfect\b/i,
    name: "Perfectly Imperfect",
    bpm: 114,
    len: 191,
    cast: "LEX PAIN & ORYX",
  },
  {
    id: "sawadika",
    re: /^\W*(sa\W?wa\W?di\W?ka|\u0e2a\u0e27\u0e31\u0e2a\u0e14\u0e35\u0e04)/i,
    who: /\blisa\b|\blalisa\b|\ub9ac\uc0ac|\u0e25\u0e34\u0e0b\u0e48\u0e32/i,
    name: "SaWaDiKa",
    bpm: 140,
    len: 189,
    cast: "LISA",
    credit: ["LISA", "", "Press Play", ""],
  },
];
var D2WHO =
  /softwilly|isaacwhy|lex\s*pain|j[o\u00f8]jo|trustt|alyx trick|issbrokie|shteppi|pritty|pokelawls|kxllswxtch|khantrast|crispy concords|big.?t\b|midwxst|\boryx\b|\byumi\b|\bgrunk\b/i;
// which song has a show of its own? "" when it has none
var showOf = (t) => {
  if (window.__showForce) return window.__showForce;
  let made = ModShow.find(t);
  if (made) return made;
  if (isGrunk(t)) return "grunk";
  let d = t && t.track && D2.find((q) => q.re.test(t.track));
  return d && (d.who || D2WHO).test((t.artist || "") + " " + t.track) ? d.id : "";
};
var makeShows = (root, S, X) => {
  let G = { on: !1, sec: 0, crowd: 0 },
    bk = root.querySelector(".sgb"),
    fg = root.querySelector(".sgf"),
    T = null,
    D = null, // the song that is playing
    M = null, // its row in D2
    F = "Impact", // its lettering
    st = {}, // its drawing style, used by every prop
    t = 0, // seconds, stepped for a hand-drawn look
    sm = 0, // seconds, smooth
    re = 0, // seconds into the song
    W = 0,
    H = 0,
    u = 0, // 1% of the height
    bt = 0, // beats since the song started
    beat = 0, // 1 on the beat, falling to 0
    bo = null,
    kick = 0,
    n = 0, // words sung so far
    q0 = 0, // seconds since this section started
    k0 = 0, // how far through this section, 0..1
    items = [],
    wipe = null,
    cut = null,
    slam = null,
    glide = null,
    times = [],
    tone = {},
    prevRe = 0,
    cool = {},
    mem = {}, // anything a song wants to remember while it plays
    artImg = null;
  const r = (i) => {
      let v = Math.sin((i + 1) * 127.1 + 7.7) * 43758.5453;
      return v - Math.floor(v);
    },
    n1 = (x) => {
      let i = Math.floor(x),
        f = x - i;
      return r(i) + (r(i + 1) - r(i)) * f * f * (3 - 2 * f);
    },
    eIO = (k) => (k < 0.5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k)),
    mix = (a, b, k) => a + (b - a) * k,
    rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)),
    lum = (h) => {
      let c = rgb(h);
      return (c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11) / 255;
    },
    blend = (a, b, k) => {
      let x = rgb(a),
        y = rgb(b);
      return (
        "#" +
        x
          .map((v, i) =>
            Math.round(mix(v, y[i], k))
              .toString(16)
              .padStart(2, "0"),
          )
          .join("")
      );
    },
    rgba = (h, al) => `rgba(${rgb(h).join(",")},${al})`,
    // a new font size every frame is slow, so sizes snap to a short ladder and the drawing scales the rest
    rung = (px) => Math.max(4, Math.round(Math.pow(1.2, Math.round(Math.log(Math.max(px, 1)) / Math.log(1.2))))),
    wide = {},
    txt = (
      g,
      s,
      x,
      y,
      px,
      {
        fill = "#fff",
        line = "#000",
        lw = 0.09,
        font = F,
        weight = 400,
        italic = !1,
        align = "center",
        rot = 0,
        sx = 1,
        al = 1,
        max = 0,
      } = {},
    ) => {
      if (!(px > 0)) return;
      let f = rung(px),
        k = px / f;
      g.save();
      (g.translate(x, y), g.rotate(rot), g.scale(sx * k, k), (g.globalAlpha *= al));
      ((g.font = `${italic ? "italic " : ""}${weight} ${f}px ${font}`),
        (g.textAlign = align),
        (g.textBaseline = "middle"),
        (g.lineJoin = "round"));
      if (max) {
        let id = g.font + s,
          w = (wide[id] = wide[id] || g.measureText(s).width),
          m = max / k;
        w > m && g.scale(m / w, m / w);
      }
      line && ((g.strokeStyle = line), (g.lineWidth = f * lw * 2), g.strokeText(s, 0, 0));
      fill && ((g.fillStyle = fill), g.fillText(s, 0, 0));
      g.restore();
    },
    mono = (g, s, x, y, px, col, align = "left") =>
      txt(g, s, x, y, px, { fill: col, line: null, font: 'Menlo, "DejaVu Sans Mono", monospace', weight: 700, align }),
    poly = (g, p, fill, line, w) => {
      (g.beginPath(), p.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))), g.closePath());
      fill && ((g.fillStyle = fill), g.fill());
      line && ((g.strokeStyle = line), (g.lineWidth = w), (g.lineJoin = "round"), g.stroke());
    },
    fillAll = (g, c) => ((g.fillStyle = c), g.fillRect(-W * 0.2, -H * 0.2, W * 1.4, H * 1.4)),
    sky = (g, stops, y0 = 0, y1 = H) => {
      let s = g.createLinearGradient(0, y0, 0, y1);
      (stops.forEach((c, i) => s.addColorStop(i / (stops.length - 1), c)), fillAll(g, s));
    },
    glow = (g, x, y, R, col, al = 1) => {
      let s = g.createRadialGradient(x, y, 0, x, y, R);
      (s.addColorStop(0, rgba(col, al)), s.addColorStop(1, rgba(col, 0)), (g.fillStyle = s), g.fillRect(x - R, y - R, R * 2, R * 2));
    },
    dots = (g, col, step, fn, al = 1) => {
      ((g.fillStyle = col), (g.globalAlpha = al), g.beginPath());
      for (let y = -H * 0.1, j = 0; y < H * 1.1; y += step * 0.866, j++)
        for (let x = -W * 0.1 + (j % 2 ? step / 2 : 0); x < W * 1.1; x += step) {
          let k = fn(x, y);
          k > 0.04 && (g.moveTo(x + k * step * 0.62, y), g.arc(x, y, Math.min(0.62, k * 0.62) * step, 0, TAU));
        }
      (g.fill(), (g.globalAlpha = 1));
    },
    // something expensive, painted once and kept until the window changes size
    cached = (key, draw, w = W, h = H) => {
      let k = M.id + key + Math.round(w) + "x" + Math.round(h);
      if (!tone[k]) {
        let c = document.createElement("canvas");
        ((c.width = Math.max(1, w)), (c.height = Math.max(1, h)), draw(c.getContext("2d")), (tone[k] = c));
      }
      return tone[k];
    },
    big = (g, key, draw) => {
      // a full-frame layer with room around it, so the camera can move
      let c = cached(key, (c) => (c.translate(W * 0.12, H * 0.12), draw(c)), W * 1.24, H * 1.24);
      g.drawImage(c, -W * 0.12, -H * 0.12);
    },
    rays = (g, cx, cy, m, inner, col, al = 1, spin = 0, seed = 0, wide = 1) => {
      let R = Math.hypot(W, H);
      ((g.fillStyle = col), (g.globalAlpha = al), g.beginPath());
      for (let i = 0; i < m; i++) {
        let a = ((i + r(i + seed) * 0.9) / m) * TAU + spin,
          w = (0.004 + r(i + seed + 40) * 0.016) * wide,
          d = inner * (0.8 + r(i + seed + 90) * 0.75);
        (g.moveTo(cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.72),
          g.lineTo(cx + Math.cos(a - w) * R, cy + Math.sin(a - w) * R),
          g.lineTo(cx + Math.cos(a + w) * R, cy + Math.sin(a + w) * R));
      }
      (g.fill(), (g.globalAlpha = 1));
    },
    fan = (g, cx, cy, m, col, spin = 0, al = 1, R = Math.hypot(W, H) * 1.2) => {
      ((g.fillStyle = col), (g.globalAlpha = al), g.beginPath());
      for (let i = 0; i < m; i++) (g.moveTo(cx, cy), g.arc(cx, cy, R, (i / m) * TAU + spin, ((i + 0.5) / m) * TAU + spin));
      (g.fill(), (g.globalAlpha = 1));
    },
    burst = (g, x, y, R, m, jag, fill, line, lw, seed = 0, rot = 0) => {
      g.beginPath();
      for (let i = 0; i < m * 2; i++) {
        let a = rot + (i / (m * 2)) * TAU,
          d = R * (i % 2 ? jag * (0.8 + r(seed + i) * 0.4) : 0.8 + r(seed + i) * 0.45);
        g[i ? "lineTo" : "moveTo"](x + Math.cos(a) * d, y + Math.sin(a) * d);
      }
      g.closePath();
      line && ((g.strokeStyle = line), (g.lineWidth = lw), (g.lineJoin = "miter"), g.stroke());
      fill && ((g.fillStyle = fill), g.fill());
    },
    splat = (g, x, y, R, col, seed, k = 1) => {
      ((g.fillStyle = col), g.beginPath());
      for (let i = 0; i <= 22; i++) {
        let a = (i / 22) * TAU,
          d = R * k * (0.55 + (r(seed + i) > 0.62 ? r(seed + i + 30) * 0.95 : r(seed + i) * 0.25));
        g[i ? "lineTo" : "moveTo"](x + Math.cos(a) * d, y + Math.sin(a) * d);
      }
      (g.closePath(), g.fill());
      for (let i = 0; i < 16; i++) {
        let a = r(seed + i + 60) * TAU,
          d = R * k * (0.9 + r(seed + i + 80) * 1.1);
        dot(g, x + Math.cos(a) * d, y + Math.sin(a) * d, R * 0.09 * r(seed + i + 90) * k, col);
      }
    },
    swipe = (g, x0, y0, x1, y1, w, col, a = 0, b = 1) => {
      let dx = x1 - x0,
        dy = y1 - y0,
        L = Math.hypot(dx, dy) || 1,
        nx = -dy / L,
        ny = dx / L,
        P = (k, s) => [x0 + dx * k + nx * s * w * Math.sin(k * Math.PI), y0 + dy * k + ny * s * w * Math.sin(k * Math.PI)];
      g.beginPath();
      for (let i = 0; i <= 16; i++) g[i ? "lineTo" : "moveTo"](...P(a + ((b - a) * i) / 16, 0.5));
      for (let i = 16; i >= 0; i--) g.lineTo(...P(a + ((b - a) * i) / 16, -0.5));
      (g.closePath(), (g.fillStyle = col), g.fill());
    },
    fire = (
      g,
      x0,
      x1,
      base,
      h,
      seed,
      pal = ["#7d1405", "#ff4b0c", "#ffb11c", "#fff4bd"],
      m = Math.max(4, Math.round((x1 - x0) / (u * 7))),
    ) => {
      let w = (x1 - x0) / m;
      for (let L = 0; L < pal.length; L++) {
        let hh = h * [1, 0.76, 0.5, 0.27][L];
        (g.beginPath(), g.moveTo(x0 - w * 0.5, base + 2));
        for (let i = 0; i <= m; i++) {
          let th = hh * (0.3 + 0.7 * n1(i * 1.73 + seed + L * 7.3 + t * 2.6)) * (i % 2 ? 0.72 : 1),
            x = x0 + i * w,
            tx = x + Math.sin(t * 6.5 + i * 2.1 + seed + L) * w * 0.42;
          (g.quadraticCurveTo(x - w * 0.42, base - th * 0.42, tx, base - th),
            g.quadraticCurveTo(x + w * 0.1, base - th * 0.45, x + w * 0.5, base - th * (0.12 + 0.1 * L)));
        }
        (g.lineTo(x1 + w * 0.5, base + 2), g.closePath(), (g.fillStyle = pal[L]), g.fill());
      }
    },
    ridge = (g, y, amp, freq, seed, col, line, lw) => {
      // rolling ground, from edge to edge
      (g.beginPath(), g.moveTo(-W * 0.12, H * 1.2));
      for (let x = -W * 0.12; x <= W * 1.13; x += W / 90) g.lineTo(x, y - n1((x / W) * freq + seed) * amp);
      (g.lineTo(W * 1.13, H * 1.2), g.closePath(), (g.fillStyle = col), g.fill());
      line && ((g.strokeStyle = line), (g.lineWidth = lw), g.stroke());
    },
    tile = (key, s, draw) => {
      // a small repeating texture
      let c = cached("tile" + key, draw, s, s);
      return (g, al = 1) => (
        (g.globalAlpha = al),
        (g.fillStyle = g.createPattern(c, "repeat")),
        g.fillRect(-W * 0.2, -H * 0.2, W * 1.4, H * 1.4),
        (g.globalAlpha = 1)
      );
    },
    speckle =
      (col, m, seed = 0, s = 256) =>
      (c) => {
        for (let i = 0; i < m; i++)
          ((c.globalAlpha = r(seed + i) * 0.9),
            (c.fillStyle = Array.isArray(col) ? col[i % col.length] : col),
            c.fillRect(r(seed + i * 3 + 1) * s, r(seed + i * 5 + 2) * s, 1 + r(seed + i + 9) * 1.6, 1 + r(seed + i + 19) * 1.6));
      },
    grain = (g, col, al, m = 900) => {
      // film grain that jumps a dozen times a second
      let j = Math.floor(sm * 12),
        f = tile("grain" + (Array.isArray(col) ? col[0] : col), 256, speckle(col, m));
      (g.save(), g.translate(r(j) * W * 0.18, r(j + 5) * H * 0.18), f(g, al), g.restore());
    },
    rect = (el) => {
      let b = el && el.isConnected ? el.getBoundingClientRect() : null;
      return b && b.width
        ? { x: b.left + b.width / 2, y: b.top + b.height / 2, w: b.width, h: b.height, l: b.left, t: b.top }
        : { x: W / 2, y: H / 2, w: W * 0.3, h: H * 0.16, l: W * 0.35, t: H * 0.42 };
    },
    lineBox = () => rect(root.querySelector(".cam .shot:not(.out)")),
    nowEl = () => root.querySelector('.cam .shot:not(.out) .w[data-s="now"]'),
    add = (d, draw, front = 1) => items.length < 30 && items.push({ t0: sm, d, draw, f: front, s: Math.floor(Math.random() * 900) }),
    hit = (v) => (kick = Math.max(kick, v)),
    after = (ms, fn) => {
      let id = M.id;
      setTimeout(() => G.on && M && M.id === id && fn(), ms);
    },
    cls = (el, c, ms = 1600) =>
      el && (el.classList.remove(c), void el.offsetWidth, el.classList.add(c), setTimeout(() => el.classList.remove(c), ms)),
    // true the first time, then false for `s` seconds
    ready = (k, s) => {
      if (sm - (cool[k] == null ? -99 : cool[k]) < s) return !1;
      cool[k] = sm;
      return !0;
    },
    // the free side of the line: where a picture can stand without covering the words
    free = (h) => {
      let l = lineBox(),
        up = l.t,
        dn_ = H - (l.t + l.h);
      return dn_ >= up
        ? { y: Math.min(H - h * 0.52, l.t + l.h + Math.max(h * 0.56, dn_ * 0.42)), up: !1 }
        : { y: Math.max(h * 0.52, l.t - Math.max(h * 0.56, up * 0.42)), up: !0 };
    };
  // ----- props: little drawings in a 100 x 100 box. The song's style decides how they are inked
  const K = "#15111c",
    Props = {
      bill: (p) => (
        p("M-46 -22H46V22H-46Z", "#6fc46a"),
        p("M-39 -15H39V15H-39Z", null, "#2f7a3a", 2),
        p.c(0, 0, 11, "#d9f2c9"),
        p.t("$", 0, 1, 18, "#2f7a3a"),
        p.c(-30, 0, 3, "#2f7a3a"),
        p.c(30, 0, 3, "#2f7a3a")
      ),
      stack: (p) => (
        [16, 4, -8, -20].forEach((y, i) =>
          p(`M${-44 + (i % 2) * 5} ${y - 6}H${42 + (i % 2) * 5}V${y + 7}H${-44 + (i % 2) * 5}Z`, i % 2 ? "#5bb359" : "#7ccf74"),
        ),
        p("M-9 -28H11V24H-9Z", "#f4efe0"),
        p.t("$", 1, -2, 20, "#2f7a3a")
      ),
      moneybag: (p) => (
        p("M-14 -26C-44 -2 -46 44 0 44C46 44 44 -2 14 -26Z", "#c99a55"),
        p("M-20 -44C-8 -38 8 -38 20 -44L13 -26H-13Z", "#dcb271"),
        p("M-15 -26H15", null, "#6b451c", 5),
        p.t("$", 0, 12, 40, "#2f7a3a")
      ),
      coin: (p) => (p.c(0, 0, 40, "#ffc531"), p.c(0, 0, 30, "#ffe07a"), p.t("$", 0, 2, 44, "#a86a00")),
      gem: (p) => (
        p("M-26 -30H26L46 -6L0 42L-46 -6Z", "#7ce3ff"),
        p("M-26 -30L-14 -6L0 -30L14 -6L26 -30M-46 -6H46M-14 -6L0 42L14 -6", null, "#2a8fc0", 2.4),
        p("M-22 -26L-8 -26L-16 -10L-38 -9Z", "#e6fbff")
      ),
      chain: (p) => (
        [-3, -2, -1, 0, 1, 2, 3].forEach((i) => p.o(i * 13, -38 + (9 - i * i) * 5.6, 7.5, "#ffc531", 4.5)),
        p("M-15 14H15L20 30L0 46L-20 30Z", "#ffd95e"),
        p.c(0, 28, 6, "#9defff")
      ),
      crown: (p) => (
        p("M-42 26L-46 -22L-22 2L0 -36L22 2L46 -22L42 26Z", "#ffc531"),
        p("M-42 26H42V38H-42Z", "#e89a12"),
        p.c(0, 8, 6, "#ff4a5e"),
        p.c(-24, 14, 4, "#6fe0ff"),
        p.c(24, 14, 4, "#6fe0ff")
      ),
      ring: (p) => (p.o(0, 16, 26, "#ffc531", 8), p("M-16 -36H16L24 -24L0 -6L-24 -24Z", "#9defff"), p("M-24 -24H24", null, "#2a8fc0", 2)),
      blaster: (p) => (
        p("M-44 -22H36V-20L46 -18V-6L36 -4H-2L-6 6H-14L-20 38H-42L-34 -2H-44Z", "#4a4f60"),
        p("M-40 -18H32V-12H-40Z", "#7d8499"),
        p("M-12 -4C-12 10 6 10 6 -4", null, K, 4)
      ),
      bullet: (p) => (
        p("M-20 34V-6C-20 -30 -8 -44 0 -48C8 -44 20 -30 20 -6V34Z", "#e0a33a"),
        p("M-20 -6C-20 -30 -8 -44 0 -48C8 -44 20 -30 20 -6Z", "#b5653a"),
        p("M-23 34H23V44H-23Z", "#a87420")
      ),
      knife: (p) => (
        p("M-46 8L18 -14V8Z", "#dfe6ee"),
        p("M-46 8L18 -3V8Z", "#a9b6c4"),
        p("M18 -16H26V14H18Z", "#ffc531"),
        p("M26 -9H48V7H26Z", "#3b2a4a")
      ),
      katana: (p) => (
        p("M-50 -10Q-10 -4 24 12L20 18Q-14 4 -50 -10Z", "#e8eef5"),
        p("M20 6L28 9L22 25L15 21Z", "#ffc531"),
        p("M26 13L50 24L47 31L23 20Z", "#7a1a2a")
      ),
      star4: (p) => (p("M0 -46L11 -11L46 0L11 11L0 46L-11 11L-46 0L-11 -11Z", "#9aa3b2"), p.c(0, 0, 7, K)),
      bomb: (p) => (
        p.c(-4, 10, 34, "#2a2633"),
        p("M10 -28L24 -36L32 -22L20 -14Z", "#55506a"),
        p("M27 -30C34 -46 44 -36 46 -46", null, "#d8b98a", 4),
        p.c(-16, -4, 7, "#8a86a0"),
        p("M46 -50L49 -43L56 -44L50 -39L54 -33L47 -36L42 -31L43 -39L36 -42L43 -44Z", "#ffc531")
      ),
      skull: (p) => (
        p("M-36 -8C-36 -58 36 -58 36 -8C36 6 28 12 22 16V34H-22V16C-28 12 -36 6 -36 -8Z", "#f4efe4"),
        p.c(-14, -6, 9, K),
        p.c(14, -6, 9, K),
        p("M0 4L5 14H-5Z", K),
        p("M-11 22V34M0 22V34M11 22V34", null, K, 3)
      ),
      ghost: (p) => (
        p("M-32 40V-10C-32 -56 32 -56 32 -10V40L21 30L11 40L0 30L-11 40L-21 30Z", "#f6f8ff"),
        p.c(-11, -12, 6, K),
        p.c(11, -12, 6, K),
        p.c(0, 8, 7, K)
      ),
      heart: (p) => (
        p("M0 42C-60 0 -44 -42 -20 -40C-8 -39 -2 -30 0 -24C2 -30 8 -39 20 -40C44 -42 60 0 0 42Z", "#ff4a6e"),
        p("M-28 -26C-36 -20 -34 -8 -30 -4", null, "#ffd0da", 5)
      ),
      broken: (p) => (
        p("M-6 40C-62 0 -46 -42 -22 -40C-10 -39 -4 -30 -4 -24L-14 -8L4 4L-10 18Z", "#ff4a6e"),
        p("M6 40C64 0 46 -42 22 -40C12 -39 6 -32 4 -26L-4 -10L14 4L0 18Z", "#d8345a")
      ),
      phone: (p) => (
        p("M-24 -46H24C28 -46 30 -44 30 -40V40C30 44 28 46 24 46H-24C-28 46 -30 44 -30 40V-40C-30 -44 -28 -46 -24 -46Z", "#22202c"),
        p("M-24 -36H24V34H-24Z", "#6fd0ff"),
        p("M-24 34H24V-4L-24 14Z", "#4a9ae8"),
        p.c(0, 40, 2.6, "#8a86a0")
      ),
      flip: (p) => (
        p("M-22 -48H22V-2H-22Z", "#c9d0de"),
        p("M-16 -42H16V-10H-16Z", "#8ff0a4"),
        p("M-22 2H22V46H-22Z", "#a9b2c4"),
        [0, 1, 2].forEach((i) => [0, 1, 2].forEach((j) => p.b(-15 + i * 11, 8 + j * 11, 8, 7, 1.5, "#f4f6fb"))),
        p("M-24 -2H24V2H-24Z", "#5a6278")
      ),
      car: (p) => (
        p("M-50 14C-50 0 -40 -4 -26 -6L-10 -22H4L2 -6H30C44 -4 50 2 50 14V20H-50Z", "#ff4a5e"),
        p("M-8 -20L2 -20L0 -6H-20Z", "#bfeaff"),
        p("M-50 8H50", null, "#ffffff", 2.4),
        p.c(-28, 20, 11, K),
        p.c(28, 20, 11, K),
        p.c(-28, 20, 5, "#dfe6ee"),
        p.c(28, 20, 5, "#dfe6ee"),
        p.c(46, 6, 3.4, "#fff3b0")
      ),
      coupe: (p) => (
        p("M-50 14L-46 -2L-24 -8C-14 -24 14 -26 28 -8L46 -2L50 14V18H-50Z", "#2d3a6a"),
        p("M-18 -8C-10 -19 0 -20 4 -20V-8ZM8 -20C18 -19 22 -12 24 -8H8Z", "#bfeaff"),
        p.c(-29, 18, 11, K),
        p.c(29, 18, 11, K),
        p.c(-29, 18, 6, "#dfe6ee"),
        p.c(29, 18, 6, "#dfe6ee"),
        p.b(40, 0, 9, 5, 1, "#fff3b0")
      ),
      truck: (p) => (
        p("M-50 -26H8V18H-50Z", "#32364a"),
        p("M8 -14H28L46 2V18H8Z", "#ff8a1f"),
        p("M14 -9H26L36 2H14Z", "#bfeaff"),
        p.c(-32, 20, 11, K),
        p.c(28, 20, 11, K),
        p.c(-32, 20, 5, "#dfe6ee"),
        p.c(28, 20, 5, "#dfe6ee")
      ),
      plane: (p) => (
        p("M-48 6C-30 -6 20 -14 44 -4C50 0 48 8 40 9L-30 12Z", "#f4f6fb"),
        p("M-48 6L-50 -24H-38L-26 0Z", "#ff4a5e"),
        p("M-6 2L-26 38H-14L18 4Z", "#c9d0de"),
        p("M0 -9L-12 -30H-4L14 -9Z", "#c9d0de"),
        [22, 12, 2].forEach((x) => p.c(x, -4, 2.4, "#4a9ae8"))
      ),
      rocket: (p) => (
        p("M0 -50C18 -34 20 -6 14 24H-14C-20 -6 -18 -34 0 -50Z", "#f4f6fb"),
        p("M0 -50C8 -43 13 -34 15 -24H-15C-13 -34 -8 -43 0 -50Z", "#ff4a5e"),
        p.c(0, -8, 8, "#6fd0ff"),
        p("M-14 6L-32 30L-13 24ZM14 6L32 30L13 24Z", "#ff4a5e"),
        p("M-9 26C-10 38 -3 40 0 50C3 40 10 38 9 26Z", "#ffb11c")
      ),
      ufo: (p) => (
        p("M-20 -8C-18 -34 18 -34 20 -8Z", "#9defff"),
        p("M-48 4C-40 -14 40 -14 48 4C40 20 -40 20 -48 4Z", "#a9b2c4"),
        [-28, -9, 10, 29].forEach((x, i) => p.c(x, 5, 4, i % 2 ? "#ffc531" : "#8ff0a4")),
        p("M-14 16L-30 48H30L14 16Z", "#d9ff8a")
      ),
      alien: (p) => (
        p("M0 46C-26 30 -42 4 -36 -18C-30 -48 30 -48 36 -18C42 4 26 30 0 46Z", "#9be86a"),
        p("M-30 -14C-18 -16 -6 -4 -6 10C-20 10 -30 0 -30 -14ZM30 -14C18 -16 6 -4 6 10C20 10 30 0 30 -14Z", K),
        p("M-6 30Q0 33 6 30", null, K, 3)
      ),
      planet: (p) => (
        p.c(0, 0, 28, "#ff9a5e"),
        p("M-27 -8Q0 2 27 -8M-28 6Q0 16 27 6", null, "#d86a3a", 5),
        p("M-28 -4C-60 14 -44 26 0 8C44 -10 60 -26 28 -12", null, "#ffe0a0", 5)
      ),
      moon: (p) => p("M14 -44C-26 -44 -46 -8 -34 20C-24 44 8 50 30 34C-4 32 -20 -14 14 -44Z", "#ffe9a6"),
      star: (p) => p("M0 -46L13 -14L47 -12L20 9L30 42L0 23L-30 42L-20 9L-47 -12L-13 -14Z", "#ffd23a"),
      sun: (p) => (
        [0, 1, 2, 3, 4, 5, 6, 7].forEach((i) =>
          p.l(
            [
              [Math.cos(i * 0.785) * 34, Math.sin(i * 0.785) * 34],
              [Math.cos(i * 0.785) * 48, Math.sin(i * 0.785) * 48],
            ],
            "#ffb11c",
            7,
          ),
        ),
        p.c(0, 0, 26, "#ffd23a")
      ),
      cloud: (p) => p("M-34 24C-54 22 -50 -6 -30 -6C-28 -30 6 -34 14 -14C34 -24 48 -4 38 8C52 12 46 26 34 24Z", "#eef4ff"),
      bolt: (p) => p("M12 -48L-28 6H-4L-14 48L30 -10H6Z", "#ffd23a"),
      flame: (p) => (
        p("M0 46C-34 42 -36 8 -18 -10C-14 0 -8 -2 -8 -14C-8 -32 4 -44 14 -48C12 -28 36 -16 36 10C36 32 22 46 0 46Z", "#ff5a1f"),
        p("M2 44C-16 40 -18 20 -4 8C0 16 6 12 8 0C20 10 24 24 18 34C14 42 8 44 2 44Z", "#ffc531")
      ),
      snow: (p) =>
        [0, 1, 2].forEach((i) =>
          ((g) =>
            p.l(
              [
                [-Math.cos(g) * 42, -Math.sin(g) * 42],
                [Math.cos(g) * 42, Math.sin(g) * 42],
              ],
              "#dff6ff",
              7,
            ))((i * Math.PI) / 3 + 0.52),
        ),
      cup: (p) => (
        p("M-26 -32H26L18 44H-18Z", "#f4f6fb"),
        p("M-23 -8H23L20 24H-20Z", "#b58cff"),
        p("M-30 -40H30V-30H-30Z", "#dfe6ee"),
        p("M6 -40L16 -50", null, "#ff4a5e", 5)
      ),
      cups: (p) => (
        p("M-30 -34H22L15 42H-22Z", "#dfe6ee"),
        p("M-24 -42H32L24 36H-16Z", "#f8faff"),
        p.b(-24, -44, 57, 8, 2, "#ffffff"),
        p("M-18 -36H26C20 -28 -12 -28 -18 -36Z", "#9a4bff"),
        p("M8 -30C8 -18 14 -18 14 -30Z", "#9a4bff")
      ),
      bottle: (p) => (
        p("M-15 48V-2C-15 -16 -6 -18 -6 -30V-46H6V-30C6 -18 15 -16 15 -2V48Z", "#2f7a4a"),
        p.b(-15, 6, 30, 24, 0, "#fff1d4"),
        p.b(-7, -50, 14, 8, 1, "#ffc531")
      ),
      smoke: (p) =>
        [
          [-14, 26, 13],
          [6, 14, 17],
          [-8, -6, 19],
          [12, -24, 15],
          [-6, -38, 10],
        ].forEach(([x, y, q]) => p.c(x, y, q, "#dfe4ee")),
      mushroom: (p) => (
        p("M-13 0C-10 20 -14 36 -10 44H12C16 34 10 18 13 0Z", "#fff1d8"),
        p("M-44 4C-42 -46 42 -46 44 4C20 12 -20 12 -44 4Z", "#e83a4a"),
        p.c(-20, -14, 7, "#fff"),
        p.c(8, -24, 8, "#fff"),
        p.c(26, -6, 5.5, "#fff")
      ),
      lemon: (p) => (
        p("M-46 0C-38 -8 -30 -30 0 -30C30 -30 38 -8 46 0C38 8 30 30 0 30C-30 30 -38 8 -46 0Z", "#ffe23a"),
        p("M-20 -16C-28 -10 -28 0 -26 6", null, "#fff8b8", 5)
      ),
      pizza: (p) => (
        p("M0 46L-42 -30C-20 -46 20 -46 42 -30Z", "#ffce5a"),
        p("M-46 -28C-20 -50 20 -50 46 -28L41 -18C20 -36 -20 -36 -41 -18Z", "#c77a36"),
        p.c(-10, -10, 7.5, "#d8342e"),
        p.c(14, -14, 7, "#d8342e"),
        p.c(1, 14, 6.5, "#d8342e")
      ),
      fries: (p) => (
        [-22, -11, 0, 11, 22].forEach((x, i) => p.b(x - 5, -44 + (i % 2) * 9, 9, 52, 1, i % 2 ? "#ffc531" : "#ffdf6a")),
        p("M-34 -8C-14 6 14 6 34 -8L26 46H-26Z", "#e8302e"),
        p.t("G", 0, 24, 26, "#ffdf6a")
      ),
      burger: (p) => (
        p("M-42 -6C-42 -40 42 -40 42 -6Z", "#e0963e"),
        p("M-46 -4C-34 6 -26 -4 -14 6C-4 -4 8 6 18 -2C28 6 38 -4 46 -2V4H-46Z", "#7ccf4a"),
        p.b(-42, 4, 84, 12, 5, "#7a3a1e"),
        p.b(-40, 18, 80, 14, 7, "#e0963e"),
        [-18, 0, 18].forEach((x) => p.c(x, -22, 2.4, "#fff1c8"))
      ),
      icecream: (p) => (
        p("M-20 -2L0 48L20 -2Z", "#e0a35a"),
        p.c(-14, -10, 15, "#ff9ac0"),
        p.c(14, -10, 15, "#8ff0d0"),
        p.c(0, -28, 16, "#fff1c8"),
        p.c(4, -45, 5, "#e8302e")
      ),
      pasta: (p) => (
        p("M-44 0H44C42 28 22 38 0 38C-22 38 -42 28 -44 0Z", "#f4f6fb"),
        p("M-38 0C-34 -22 -20 -14 -14 -20C-4 -30 8 -26 14 -18C24 -22 34 -14 38 0Z", "#ffd36a"),
        p("M-30 -4C-20 -18 -10 -4 0 -16C10 -4 20 -18 30 -4", null, "#d9952a", 3),
        p.c(2, -20, 9, "#a8402a")
      ),
      pot: (p) => (
        p("M-36 -10H36V28C36 40 26 44 0 44C-26 44 -36 40 -36 28Z", "#6a7288"),
        p.b(-42, -16, 84, 9, 3, "#8f98ae"),
        p.b(-52, -2, 14, 7, 3, "#4a5064"),
        p.b(38, -2, 14, 7, 3, "#4a5064"),
        [-18, 2, 20].forEach((x, i) =>
          p.l(
            [
              [x, -22],
              [x + 5, -30],
              [x - 3, -38],
              [x + 3, -46],
            ],
            "#dfe4ee",
            4,
          ),
        )
      ),
      chef: (p) => (
        p("M-26 10C-54 6 -46 -34 -20 -28C-14 -48 14 -48 20 -28C46 -34 54 6 26 10V40H-26Z", "#ffffff"),
        p("M-26 26H26", null, "#c9d0de", 3),
        p("M-10 6V22M8 6V22", null, "#c9d0de", 3)
      ),
      panda: (p) => (
        p.c(-26, -30, 14, K),
        p.c(26, -30, 14, K),
        p("M-42 0C-42 -46 42 -46 42 0C42 32 24 42 0 42C-24 42 -42 32 -42 0Z", "#fafafa"),
        p("M-28 -8C-24 -20 -8 -14 -10 0C-14 12 -32 8 -28 -8ZM28 -8C24 -20 8 -14 10 0C14 12 32 8 28 -8Z", K),
        p.c(-17, -4, 3.6, "#fff"),
        p.c(17, -4, 3.6, "#fff"),
        p("M-6 12H6L0 19Z", K),
        p("M-9 26Q0 32 9 26", null, K, 3)
      ),
      cat: (p) => (
        p("M-36 -4L-38 -44L-16 -28H16L38 -44L36 -4C38 28 20 40 0 40C-20 40 -38 28 -36 -4Z", "#f0dcc0"),
        p("M-20 0C-14 10 -8 8 -6 0ZM20 0C14 10 8 8 6 0Z", "#4aa0ff"),
        p("M-5 14H5L0 20Z", "#e86a7a"),
        p("M-14 20L-42 16M-14 24L-40 30M14 20L42 16M14 24L40 30", null, "#6b5040", 2.4)
      ),
      cougar: (p) => (
        p.c(-28, -28, 12, "#c98a4a"),
        p.c(28, -28, 12, "#c98a4a"),
        p("M-38 0C-38 -42 38 -42 38 0C38 30 20 42 0 42C-20 42 -38 30 -38 0Z", "#d99a56"),
        p("M-18 14C-18 4 18 4 18 14C18 34 -18 34 -18 14Z", "#fff1dc"),
        p("M-27 -10L-8 -4L-24 2ZM27 -10L8 -4L24 2Z", "#ffe23a"),
        p("M-6 10H6L0 17Z", K),
        p("M0 17V24M-10 28Q0 22 10 28", null, K, 3)
      ),
      bunny: (p) => (
        p("M-22 -10C-34 -50 -16 -60 -8 -14ZM22 -10C34 -50 16 -60 8 -14Z", "#ffffff"),
        p("M-19 -14C-25 -38 -17 -44 -12 -16ZM19 -14C25 -38 17 -44 12 -16Z", "#ffb8cc"),
        p("M-30 12C-30 -24 30 -24 30 12C30 36 16 42 0 42C-16 42 -30 36 -30 12Z", "#ffffff"),
        p.c(-12, 8, 4, K),
        p.c(12, 8, 4, K),
        p("M-4 18H4L0 23Z", "#ff6a8a"),
        p("M-16 38L0 32L16 38V46L0 40L-16 46Z", K)
      ),
      snake: (p) => (
        p("M-40 38C-10 46 20 40 20 24C20 6 -24 14 -24 -8C-24 -26 2 -26 10 -22", null, "#3a9a4a", 14),
        p("M4 -34C22 -40 42 -30 44 -20C40 -10 18 -8 4 -14Z", "#4ab85a"),
        p.c(24, -27, 3.4, "#ffe23a"),
        p("M44 -19L56 -20M50 -20L57 -14", null, "#ff4a5e", 2.6)
      ),
      spider: (p) => (
        [-1, 1].forEach((s) =>
          [0, 1, 2, 3].forEach((i) =>
            p.l(
              [
                [s * 10, -4 + i * 5],
                [s * 32, -26 + i * 14],
                [s * 44, -6 + i * 15],
              ],
              K,
              4,
            ),
          ),
        ),
        p.c(0, 10, 18, "#2a2633"),
        p.c(0, -14, 11, "#2a2633"),
        p.c(-4, -17, 2.4, "#ff4a5e"),
        p.c(4, -17, 2.4, "#ff4a5e")
      ),
      bee: (p) => (
        p("M-8 -14C-30 -46 -2 -50 2 -16ZM4 -14C8 -48 34 -40 14 -12Z", "#dff6ff"),
        p("M-34 6C-34 -18 30 -20 36 4C32 28 -30 30 -34 6Z", "#ffc531"),
        p("M-16 -10V22M0 -12V24M16 -10V22", null, K, 7),
        p.c(28, 0, 3, K),
        p("M-34 6L-46 6", null, K, 4)
      ),
      maggot: (p) => (
        p(
          "M-44 14C-46 -4 -30 -10 -18 2C-10 10 -2 10 4 0C14 -18 40 -18 44 2C46 14 34 18 28 10C22 2 18 8 12 16C2 30 -18 28 -26 18C-32 12 -36 24 -44 14Z",
          "#f4ecd4",
        ),
        p("M-28 0L-30 12M-14 8L-18 20M4 4L8 16M20 -8L24 4M34 -8L32 6", null, "#b8a98a", 2.6),
        p.c(38, 0, 2.6, K)
      ),
      fly: (p) => (
        p("M-4 -6C-40 -34 -46 -4 -8 6ZM4 -6C40 -34 46 -4 8 6Z", "#dfe6ee"),
        p("M-10 -6C-10 -18 10 -18 10 -6V18C10 34 -10 34 -10 18Z", "#33303e"),
        p.c(-7, -16, 6, "#c8202e"),
        p.c(7, -16, 6, "#c8202e")
      ),
      chicken: (p) => (
        p("M-30 -4C-34 -34 -4 -48 14 -32C42 -34 40 6 20 12C10 16 6 12 0 18L-14 34L-22 26L-8 12C-20 14 -28 8 -30 -4Z", "#d98a3a"),
        p("M-16 30C-26 30 -30 38 -24 42C-22 50 -12 46 -14 38Z", "#fff1dc"),
        p("M-16 -14C-10 -26 4 -30 10 -24", null, "#ffd08a", 4)
      ),
      horse: (p) => (
        p("M-20 46C-22 14 -12 0 -26 2C-38 6 -44 -2 -42 -10L-14 -34L-12 -48L0 -38C26 -34 36 -6 34 46Z", "#8a5a36"),
        p("M0 -38C26 -34 40 0 34 46C28 20 22 -4 0 -20Z", "#3b2416"),
        p.c(-14, -20, 3.4, K),
        p.c(-37, -8, 2, K)
      ),
      duck: (p) => (
        p("M-44 6C-30 14 -22 4 -10 4C-14 -20 -2 -36 14 -34C32 -32 34 -12 24 -2C40 10 34 36 4 36C-26 36 -42 26 -44 6Z", "#ffe23a"),
        p("M28 -24L48 -18L28 -10Z", "#ff8a1f"),
        p.c(18, -20, 3.4, K)
      ),
      bat: (p) => (
        p("M-46 40L-40 46L30 -14C44 -26 52 -40 44 -46C36 -52 22 -44 12 -30Z", "#d9a25a"),
        p("M-46 40L-40 46L-22 30L-28 24Z", "#3b2a4a")
      ),
      baseball: (p) => (p.c(0, 0, 36, "#fbf7ee"), p("M-24 -26Q-6 0 -24 26M24 -26Q6 0 24 26", null, "#e0302a", 3.4)),
      basketball: (p) => (p.c(0, 0, 40, "#e87a2a"), p("M-40 0H40M0 -40V40M-28 -28Q-6 0 -28 28M28 -28Q6 0 28 28", null, K, 3.4)),
      knight: (p) => (
        p(
          "M-26 44H28V34H22C26 0 26 -34 -2 -42L-6 -50L-14 -38C-26 -30 -34 -12 -36 -2L-24 6C-14 -2 -6 0 -2 -2C-6 12 -18 20 -20 34H-26Z",
          "#e9e2f4",
        ),
        p.c(-14, -22, 3.4, K)
      ),
      die: (p) => (
        p.b(-34, -34, 68, 68, 12, "#fbfbff"),
        [
          [-16, -16],
          [16, 16],
          [0, 0],
          [-16, 16],
          [16, -16],
        ].forEach(([x, y]) => p.c(x, y, 6, "#e0302a"))
      ),
      trophy: (p) => (
        p("M-26 -44H26V-14C26 10 12 16 6 18V30H18V44H-18V30H-6V18C-12 16 -26 10 -26 -14Z", "#ffc531"),
        p("M-26 -36C-50 -38 -44 -4 -22 -6M26 -36C50 -38 44 -4 22 -6", null, "#e89a12", 6),
        p.t("1", 0, -16, 28, "#8a5a00")
      ),
      glove: (p) => (
        p("M-26 20C-46 0 -34 -40 0 -42C34 -42 44 -14 34 4L24 22Z", "#e8303a"),
        p("M-26 -4C-14 4 -8 -4 -10 -16", null, "#8a0f1a", 4),
        p.b(-26, 20, 50, 24, 4, "#fff1dc"),
        p("M-26 32H24", null, "#e8303a", 4)
      ),
      pad: (p) => (
        p("M-30 -24H30C52 -24 54 30 40 32C28 34 24 14 14 14H-14C-24 14 -28 34 -40 32C-54 30 -52 -24 -30 -24Z", "#4a4f60"),
        p("M-32 -8H-16M-24 -16V0", null, "#fff", 6),
        p.c(20, -4, 5, "#8ff0a4"),
        p.c(32, -12, 5, "#ff4a5e")
      ),
      mic: (p) => (
        p.c(0, -26, 20, "#c9d0de"),
        p("M-18 -30H18M-18 -20H18M-7 -44V-8M7 -44V-8", null, "#7d8499", 2.6),
        p("M-10 -6H10L6 46H-6Z", "#2a2633")
      ),
      speaker: (p) => (
        p.b(-30, -48, 60, 96, 6, "#2f3140"),
        p.c(0, 16, 22, "#55596e"),
        p.c(0, 16, 9, "#15161e"),
        p.c(0, -26, 12, "#55596e"),
        p.c(0, -26, 5, "#15161e")
      ),
      ball: (p) => (
        p.l(
          [
            [0, -50],
            [0, -34],
          ],
          "#dfe6ee",
          3,
        ),
        p.c(0, 2, 36, "#b8c4dc"),
        p("M-34 -10H34M-36 6H36M-28 24H28M0 -34V38M-18 -30Q-30 2 -16 34M18 -30Q30 2 16 34", null, "#6a7694", 2.4),
        p("M-20 -22H-6V-10H-22Z", "#ffffff")
      ),
      note: (p) => (p("M-20 30V-36L32 -46V18", null, "#ffd23a", 8), p.c(-29, 32, 12, "#ffd23a"), p.c(23, 20, 12, "#ffd23a")),
      cassette: (p) => (
        p.b(-46, -30, 92, 60, 6, "#33303e"),
        p.b(-38, -22, 76, 34, 3, "#ffc531"),
        p.c(-18, -4, 9, "#fff"),
        p.c(18, -4, 9, "#fff"),
        p.c(-18, -4, 3, K),
        p.c(18, -4, 3, K),
        p("M-24 30L-18 16H18L24 30Z", "#55506a")
      ),
      vinyl: (p) => (
        p.c(0, 0, 45, "#1d1a26"),
        p.o(0, 0, 36, "#4a455c", 2),
        p.o(0, 0, 27, "#4a455c", 2),
        p.c(0, 0, 15, "#ff4a5e"),
        p.c(0, 0, 3, "#fff")
      ),
      camera: (p) => (
        p.b(-44, -24, 88, 58, 8, "#33303e"),
        p("M-18 -24L-10 -38H10L18 -24Z", "#33303e"),
        p.c(0, 5, 21, "#8f98ae"),
        p.c(0, 5, 14, "#4a9ae8"),
        p.c(-5, 0, 4, "#fff"),
        p.c(33, -14, 4, "#ff4a5e")
      ),
      tv: (p) => (
        p("M-20 -50L0 -30L20 -50", null, K, 4),
        p.b(-46, -30, 92, 70, 8, "#7a4a2a"),
        p.b(-38, -22, 60, 54, 10, "#9defff"),
        p.c(33, -10, 5, "#ffc531"),
        p.c(33, 6, 5, "#ffc531")
      ),
      clock: (p) => (p.c(0, 0, 42, "#fbfbff"), p.o(0, 0, 42, "#e8302e", 6), p("M0 0V-26M0 0L18 10", null, K, 5)),
      calendar: (p) => (
        p.b(-40, -36, 80, 78, 5, "#fbfbff"),
        p("M-40 -36H40V-14H-40Z", "#e8302e"),
        [0, 1, 2, 3].forEach((i) =>
          [0, 1, 2].forEach((j) => p.b(-32 + i * 17, -6 + j * 15, 11, 9, 1, i === 2 && j === 1 ? "#e8302e" : "#c9d0de")),
        ),
        p.b(-24, -46, 7, 18, 3, "#55506a"),
        p.b(17, -46, 7, 18, 3, "#55506a")
      ),
      key: (p) => (p.o(-24, 0, 17, "#ffc531", 9), p("M-6 -5H46V20H36V6H28V16H18V6H-6Z", "#ffc531")),
      lock: (p) => (
        p("M-18 -6V-22C-18 -48 18 -48 18 -22V-6", null, "#a9b2c4", 8),
        p.b(-30, -8, 60, 50, 6, "#ffc531"),
        p.c(0, 12, 6, K),
        p.b(-3, 14, 6, 14, 1, K)
      ),
      gift: (p) => (
        p.b(-36, -8, 72, 50, 3, "#ff4a8a"),
        p.b(-42, -22, 84, 16, 3, "#ff7ab0"),
        p.b(-7, -22, 14, 64, 0, "#ffe23a"),
        p("M0 -22C-34 -26 -26 -54 0 -24C26 -54 34 -26 0 -22Z", null, "#ffe23a", 7)
      ),
      partyhat: (p) => (
        p("M0 -46L32 38H-32Z", "#4ad0ff"),
        p("M-9 -22L14 -8L-16 -2M-22 14L20 10L-28 28", null, "#ff4a8a", 6),
        p.c(0, -46, 8, "#ffe23a")
      ),
      balloon: (p) => (
        p("M0 24C-6 34 8 40 0 50", null, "#8a86a0", 2.4),
        p("M0 24C-30 14 -34 -46 0 -46C34 -46 30 14 0 24Z", "#ff4a5e"),
        p("M-6 28H6L0 20Z", "#d8303e"),
        p("M-16 -28C-20 -18 -18 -10 -15 -6", null, "#ffd0da", 4)
      ),
      megaphone: (p) => (
        p("M-34 -10L30 -40V36L-34 12Z", "#ff8a1f"),
        p.b(-46, -10, 14, 22, 3, "#dfe6ee"),
        p("M-22 14L-14 42H-2L-8 18Z", "#dfe6ee"),
        p("M38 -20L48 -26M40 -2H52M38 16L48 22", null, "#ffd23a", 5)
      ),
      eyes: (p) =>
        [-22, 22].forEach(
          (x) => (
            p(
              "M" +
                (x - 18) +
                " 0C" +
                (x - 14) +
                " -36 " +
                (x + 14) +
                " -36 " +
                (x + 18) +
                " 0C" +
                (x + 14) +
                " 32 " +
                (x - 14) +
                " 32 " +
                (x - 18) +
                " 0Z",
              "#fff",
            ),
            p.c(x + 4, 4, 9, K),
            p.c(x + 7, 0, 3, "#fff")
          ),
        ),
      brain: (p) => (
        p(
          "M-4 38C-30 44 -46 24 -40 8C-50 -8 -38 -26 -26 -28C-20 -44 -4 -42 0 -34C4 -42 20 -44 26 -28C38 -26 50 -8 40 8C46 24 30 44 4 38Z",
          "#ff9ab0",
        ),
        p(
          "M0 -34V36M-26 -28C-14 -26 -16 -14 -22 -12M-40 8C-28 6 -22 14 -26 20M26 -28C14 -26 16 -14 22 -12M40 8C28 6 22 14 26 20M-12 6H0M0 -10H12",
          null,
          "#c8506e",
          3.4,
        )
      ),
      hand: (p) =>
        p(
          "M-20 46V22L-38 2C-42 -6 -32 -12 -26 -4L-18 6V-34C-18 -42 -6 -42 -6 -34V-6V-42C-6 -50 6 -50 6 -42V-6V-36C6 -44 18 -44 18 -36V-2V-24C18 -32 28 -32 28 -24V14C28 28 22 32 20 46Z",
          "#ffcf9a",
        ),
      wings: (p) =>
        [-1, 1].forEach((s) =>
          p(
            `M${s * 4} 20C${s * 10} -20 ${s * 34} -36 ${s * 50} -34C${s * 46} -22 ${s * 48} -16 ${s * 42} -10C${s * 44} -2 ${s * 38} 4 ${s * 34} 6C${s * 34} 14 ${s * 26} 18 ${s * 22} 18C${s * 16} 26 ${s * 8} 26 ${s * 4} 20Z`,
            "#ffffff",
          ),
        ),
      halo: (p) => p("M-34 0C-34 -14 34 -14 34 0C34 14 -34 14 -34 0Z", null, "#ffe27a", 9),
      cross: (p) => p("M-9 -46H9V-20H32V-2H9V46H-9V-2H-32V-20H-9Z", "#ffe27a"),
      wine: (p) => (
        p("M-24 -44H24C26 -12 12 0 0 0C-12 0 -26 -12 -24 -44Z", "#eef6ff"),
        p("M-23 -26H23C20 -8 10 -4 0 -4C-10 -4 -20 -8 -23 -26Z", "#a3123a"),
        p("M0 0V38M-18 42H18", null, "#c9d8ec", 5)
      ),
      rose: (p) => (
        p("M0 0C4 20 -4 34 0 50M0 24C14 12 24 18 24 24C14 32 6 30 0 24", null, "#2f8a4a", 5),
        p("M0 4C-34 2 -32 -40 -6 -42C22 -52 36 -8 0 4Z", "#e8304a"),
        p("M-14 -22C-4 -36 14 -28 8 -16C2 -8 -8 -14 -2 -20", null, "#8a0f2a", 3.4)
      ),
      palm: (p) => (
        p("M-4 48C-2 20 4 0 2 -14", null, "#8a5a36", 8),
        p(
          "M2 -16C-16 -34 -38 -26 -44 -8C-28 -20 -14 -18 2 -16C-10 -44 10 -52 22 -44C10 -36 6 -26 2 -16C20 -34 42 -26 46 -6C32 -18 18 -18 2 -16Z",
          "#3aa85a",
        )
      ),
      ship: (p) => (
        p("M-46 18C-38 40 34 42 46 14Z", "#8a5a36"),
        p("M-4 16V-46", null, "#5a3416", 5),
        p("M-2 -42C26 -34 34 -10 26 8H-2Z", "#fff1d8"),
        p("M-6 -36C-28 -28 -34 -8 -30 8H-6Z", "#f0dcb4"),
        p("M-4 -46L14 -50L-4 -54Z", "#e8302e")
      ),
      anchor: (p) => (
        p.o(0, -36, 9, "#8f98ae", 6),
        p("M0 -26V40M-18 -14H18M-36 12C-32 34 -16 42 0 42C16 42 32 34 36 12", null, "#8f98ae", 8)
      ),
      compass: (p) => (p.c(0, 0, 42, "#c98a3a"), p.c(0, 0, 33, "#fff1d8"), p("M0 -28L8 0H-8Z", "#e8302e"), p("M0 28L8 0H-8Z", "#4a4f60")),
      map: (p) => (
        p("M-46 -30L-16 -38L16 -28L46 -36V30L16 38L-16 28L-46 36Z", "#e8cf98"),
        p("M-34 14C-20 -10 -8 22 6 2", null, "#8a4a22", 3.4),
        p("M14 -10L28 6M28 -10L14 6", null, "#e8302e", 6)
      ),
      chest: (p) => (
        p("M-42 -6C-42 -38 42 -38 42 -6Z", "#a8662a"),
        p.b(-42, -6, 84, 42, 3, "#8a4e1e"),
        p("M-42 -6H42M-24 -28V36M24 -28V36", null, "#ffc531", 6),
        p.b(-8, -10, 16, 18, 3, "#ffc531"),
        p.c(0, -2, 3, K)
      ),
      strawhat: (p) => (
        p("M-50 14C-36 -2 36 -2 50 14C36 28 -36 28 -50 14Z", "#f2bd3c"),
        p("M-26 10C-28 -28 28 -28 26 10C12 17 -12 17 -26 10Z", "#ffd35e"),
        p("M-26.5 1C-12 9 12 9 26.5 1V9C12 18 -12 18 -26 9Z", "#2fa8a0")
      ),
      jigsaw: (p) => p("M-32 -32H-10C-18 -50 18 -50 10 -32H32V-10C50 -18 50 18 32 10V32H-32V10C-14 18 -14 -18 -32 -10Z", "#ffb84a"),
      bandaid: (p) => (
        p("M-46 -4C-52 -18 -30 -24 -24 -20L38 -10C52 -4 48 18 34 18L-34 10C-42 8 -44 2 -46 -4Z", "#f0b98c"),
        p("M-14 -16L14 -12L10 12L-18 8Z", "#ffdcc0"),
        [
          [-6, -6],
          [4, -4],
          [-8, 2],
          [2, 4],
        ].forEach(([x, y]) => p.c(x, y, 1.8, "#c98a5e"))
      ),
      pumpkin: (p) => (
        p("M-2 -30C-4 -42 8 -46 10 -48", null, "#3a7a3a", 7),
        p("M0 -32C-50 -44 -58 38 -14 40C-6 42 6 42 14 40C58 38 50 -44 0 -32Z", "#ff8a1f"),
        p("M-26 -6L-12 -14L-10 0ZM26 -6L12 -14L10 0Z", K),
        p("M-28 12L-16 18L-8 12L0 20L8 12L16 18L28 12C20 34 -20 34 -28 12Z", K)
      ),
      stop: (p) => (
        p("M-18 -44H18L44 -18V18L18 44H-18L-44 18V-18Z", "#e0302a"),
        p("M-16 -38H16L38 -16V16L16 38H-16L-38 16V-16Z", null, "#fff", 3.4),
        p.t("STOP", 0, 2, 26, "#fff")
      ),
      wheel: (p) => (
        p.c(0, 0, 44, K),
        p.c(0, 0, 30, "#c9d0de"),
        [0, 1, 2, 3, 4].forEach((i) =>
          p.l(
            [
              [0, 0],
              [Math.cos(i * 1.257) * 28, Math.sin(i * 1.257) * 28],
            ],
            "#6a7288",
            7,
          ),
        ),
        p.c(0, 0, 7, "#ffc531")
      ),
      jeans: (p) => (
        p("M-30 -46H30L36 46H10L2 -8L-6 46H-36Z", "#4a74b8"),
        p("M-30 -36H30M2 -36V-10M-24 -36C-22 -22 -10 -22 -8 -36M12 -36C14 -22 26 -22 28 -36", null, "#ffc87a", 2.4)
      ),
      tee: (p) => p("M-20 -40C-10 -30 10 -30 20 -40L46 -22L34 0L26 -6V44H-26V-6L-34 0L-46 -22Z", "#fbfbff"),
      shoe: (p) => (
        p("M-44 -22C-30 -14 -20 -16 -14 -26L18 -2C32 6 48 4 48 20H-44Z", "#e8302e"),
        p("M-46 20H50V32H-46Z", "#fff"),
        p("M-10 -20L0 -26M-2 -14L8 -20M6 -8L16 -14", null, "#fff", 4)
      ),
      suit: (p) => (
        p("M-20 -44L0 -30L20 -44L44 -30L38 46H-38L-44 -30Z", "#2a2c3c"),
        p("M-14 -40L0 -28L14 -40L0 12Z", "#fff"),
        p("M-5 -28H5L8 6L0 14L-8 6Z", "#e8302e")
      ),
      coat: (p) => (
        p("M-22 -44C-8 -34 8 -34 22 -44L46 -18L38 6L32 -2L38 46H-38L-32 -2L-38 6L-46 -18Z", "#8a6a4a"),
        p("M-22 -44C-14 -10 -10 10 -8 46H8C10 10 14 -10 22 -44C10 -30 -10 -30 -22 -44Z", "#c9a67a")
      ),
      belt: (p) => (
        p.b(-50, -9, 100, 18, 3, "#2a2633"),
        p.b(-15, -17, 30, 34, 4, "#ffc531"),
        p.b(-8, -10, 16, 20, 2, "#2a2633"),
        [-40, -28, 28, 40].forEach((x) => p.c(x, 0, 3, "#ffc531"))
      ),
      walkie: (p) => (
        p("M12 -26V-50", null, K, 7),
        p.b(-22, -28, 44, 74, 5, "#3a4a3a"),
        p.b(-15, -20, 30, 18, 2, "#b8f07a"),
        p("M-14 8H14M-14 16H14M-14 24H14M-14 32H14", null, "#1a221a", 3.4),
        p.c(17, 4, 3, "#ff4a5e")
      ),
      drone: (p) => (
        p("M-30 -14L30 14M30 -14L-30 14", null, "#6a7288", 6),
        p.b(-14, -10, 28, 20, 6, "#33363f"),
        p.c(0, 2, 5, "#ff4a5e"),
        [
          [-32, -16],
          [32, -16],
          [-32, 14],
          [32, 14],
        ].forEach(([x, y]) => p("M" + (x - 16) + " " + (y - 4) + "H" + (x + 16), null, "#c9d0de", 5))
      ),
      card: (p) => (
        p.b(-46, -29, 92, 58, 7, "#4a5ae8"),
        p.b(-46, -16, 92, 11, 0, K),
        p.b(-36, 6, 16, 12, 2, "#ffc531"),
        p("M-10 10H36M-10 18H20", null, "#c9d0ff", 3)
      ),
      receipt: (p) => (
        p("M-24 -46H24V46L16 38L8 46L0 38L-8 46L-16 38L-24 46Z", "#fbf7ee"),
        p("M-15 -34H15M-15 -24H15M-15 -14H6M-15 -4H15M-15 6H2M-15 20H15", null, "#6a6474", 3)
      ),
      loupe: (p) => (
        p("M14 14L42 42", null, "#6b451c", 12),
        p.c(-8, -8, 28, "#dff6ff"),
        p.o(-8, -8, 28, "#8f98ae", 7),
        p("M-22 -16C-18 -24 -10 -26 -6 -26", null, "#fff", 4)
      ),
      print: (p) =>
        [40, 31, 22, 13, 5].forEach((q, i) =>
          p(`M${-q * 0.72} ${q * 0.7}C${-q} ${-q * 1.15} ${q} ${-q * 1.15} ${q * 0.74} ${q * 0.8}`, null, "#4a5ae8", 4),
        ),
      mask: (p) => (
        p("M-40 -30C-20 -40 20 -40 40 -30C42 10 24 40 0 44C-24 40 -42 10 -40 -30Z", "#fbf7ee"),
        p("M-27 -10C-20 -20 -10 -16 -8 -8C-16 -4 -22 -4 -27 -10ZM27 -10C20 -20 10 -16 8 -8C16 -4 22 -4 27 -10Z", K),
        p("M-20 12C-10 30 10 30 20 12C8 20 -8 20 -20 12Z", K)
      ),
      arrow: (p) => (
        p("M-46 0H30", null, "#a8662a", 5),
        p("M28 -10L50 0L28 10Z", "#c9d0de"),
        p("M-46 0L-34 -10H-26L-36 0L-26 10H-34Z", "#e8302e")
      ),
      bow: (p) => (
        p("M-10 -48C26 -30 26 30 -10 48", null, "#8a5a36", 7),
        p("M-10 -48V48", null, "#fbf7ee", 2.4),
        p("M-34 0H36", null, "#c9d0de", 4),
        p("M34 -8L50 0L34 8Z", "#c9d0de")
      ),
      package: (p) => (
        p("M-40 -20L0 -40L40 -20V22L0 44L-40 22Z", "#c98f56"),
        p("M-40 -20L0 0L40 -20L0 -40Z", "#e0ab72"),
        p("M0 0V44M-20 -30L20 -10V6", null, "#8a5a30", 3.4)
      ),
      barbell: (p) => (
        p.b(-48, -4, 96, 8, 3, "#a9b2c4"),
        p.b(-42, -28, 12, 56, 4, "#33303e"),
        p.b(30, -28, 12, 56, 4, "#33303e"),
        p.b(-28, -19, 9, 38, 3, "#e8302e"),
        p.b(19, -19, 9, 38, 3, "#e8302e")
      ),
      cigar: (p) => (
        p.b(-44, -6, 78, 14, 6, "#8a4e2a"),
        p.b(-26, -6, 12, 14, 0, "#ffc531"),
        p.b(30, -5, 12, 12, 3, "#ff6a1f"),
        p("M42 -8C36 -22 50 -26 42 -42", null, "#dfe4ee", 4)
      ),
      virus: (p) => (
        Array.from(
          { length: 10 },
          (_, i) => (
            p.l(
              [
                [0, 0],
                [Math.cos(i * 0.628) * 40, Math.sin(i * 0.628) * 40],
              ],
              "#4a9a3a",
              6,
            ),
            p.c(Math.cos(i * 0.628) * 42, Math.sin(i * 0.628) * 42, 6, "#4a9a3a")
          ),
        ),
        p.c(0, 0, 27, "#7ccf4a"),
        p.c(-9, -8, 6, "#3a7a2a"),
        p.c(10, 6, 7, "#3a7a2a")
      ),
      siren: (p) => (
        p("M-26 20V-8C-26 -40 26 -40 26 -8V20Z", "#ff3b4a"),
        p("M-10 -20C-14 -12 -14 -2 -14 8", null, "#ffd0d4", 5),
        p.b(-36, 20, 72, 16, 4, "#4a4f60")
      ),
      bed: (p) => (
        p.b(-48, -4, 96, 26, 4, "#6a8ae8"),
        p.b(-48, -30, 8, 66, 2, "#8a5a36"),
        p.b(40, -10, 8, 46, 2, "#8a5a36"),
        p.b(-38, -16, 26, 14, 6, "#fff"),
        p.t("Z", 4, -26, 20, "#fff"),
        p.t("Z", 20, -40, 14, "#fff")
      ),
      ladder: (p) => p("M-18 48V-48M18 48V-48M-18 -34H18M-18 -14H18M-18 6H18M-18 26H18", null, "#ffc87a", 7),
      house: (p) => (
        p.b(-34, -8, 68, 52, 0, "#fff1d8"),
        p("M-46 -4L0 -44L46 -4Z", "#e8503a"),
        p.b(-9, 14, 18, 30, 1, "#8a5a36"),
        p.b(14, 4, 13, 13, 0, "#6fd0ff"),
        p.b(-28, 4, 13, 13, 0, "#6fd0ff")
      ),
      turtle: (p) => (
        p.c(38, -4, 11, "#8fd05a"),
        p("M-40 14C-40 -34 28 -34 30 14Z", "#3a8a4a"),
        p("M-20 14L-14 -8H4L12 14M-14 -8L-20 -18M4 -8L12 -18", null, "#1f5a2e", 3.4),
        p.b(-34, 13, 14, 12, 5, "#8fd05a"),
        p.b(10, 13, 14, 12, 5, "#8fd05a"),
        p.c(41, -6, 2, K)
      ),
      hoodie: (p) => (
        p(
          "M-18 -44C-30 -20 -10 -14 0 -14C10 -14 30 -20 18 -44C40 -36 48 -10 46 30L32 32L30 0V46H-30V0L-32 32L-46 30C-48 -10 -40 -36 -18 -44Z",
          "#33303e",
        ),
        p("M-6 -14V6M6 -14V4", null, "#fff", 2.6),
        p("M-16 22H16L20 40H-20Z", "#23202c")
      ),
      mirror: (p) => (
        p("M0 -48C34 -48 34 26 0 26C-34 26 -34 -48 0 -48Z", "#ffc531"),
        p("M0 -41C25 -41 25 19 0 19C-25 19 -25 -41 0 -41Z", "#dff6ff"),
        p("M-12 -22L4 -34M-14 -6L14 -28", null, "#fff", 4),
        p("M-5 26H5L7 50H-7Z", "#ffc531")
      ),
      fist: (p) => (
        p(
          "M-34 -10C-34 -34 -14 -34 -12 -26C-6 -38 10 -36 10 -26C16 -34 32 -30 32 -18V12C32 30 18 38 14 46H-18C-20 32 -34 24 -34 -10Z",
          "#ffcf9a",
        ),
        p("M-12 -24V-2M10 -24V-2M-34 2C-20 10 -2 2 8 8", null, "#a86a3a", 3.4)
      ),
      horn: (p) => (
        p("M-46 -6L18 -14C28 -26 40 -32 48 -34V30C40 28 28 22 18 10L-46 4Z", "#ffc531"),
        p("M-10 -10V6M2 -12V8M14 -12V10", null, "#a86a00", 5)
      ),
      tomb: (p) => (
        p("M-28 44V-14C-28 -52 28 -52 28 -14V44Z", "#8f94a6"),
        p.t("RIP", 0, -8, 22, K),
        p("M-40 44C-30 34 30 34 40 44Z", "#4a7a3a")
      ),
    };
  // draws one prop. `size` is its height in pixels. Extra: { rot, al, k: how much of it has been drawn, flip }
  const prop = (g, name, x, y, size, rot = 0, { al = 1, k = 1, flip = !1, style = null } = {}) => {
    let art = Props[name];
    if (!art || size < 1) return;
    let s = style || st;
    g.save();
    (g.translate(x, y),
      g.rotate(rot),
      g.scale(((flip ? -1 : 1) * size) / 100, size / 100),
      (g.globalAlpha *= al),
      (g.lineJoin = g.lineCap = "round"));
    if (s.shadow) (g.save(), g.translate(s.shadow[1], s.shadow[2]), art(pen(g, s, "shadow", k)), g.restore());
    if (s.halo) art(pen(g, s, "halo", k));
    (art(pen(g, s, "art", k)), g.restore());
  };
  const pen = (g, s, pass, k) => {
    let ink = (path, fill, line, w, own) => {
      // own = the drawing asked for this line itself (a detail), otherwise it is the outline
      if (pass === "shadow" || pass === "halo") {
        let c = pass === "halo" ? s.halo[0] : s.shadow[0];
        fill && ((g.fillStyle = c), g.fill(path));
        if (pass === "halo" || own) ((g.strokeStyle = c), (g.lineWidth = pass === "halo" ? (own ? w : 0) + s.halo[1] : w), g.stroke(path));
        return;
      }
      if (s.mode === "neon" || s.mode === "wire") {
        let c = s.mode === "wire" ? s.line : s.map(fill || line);
        if (fill && s.body) ((g.fillStyle = s.body), g.fill(path));
        k < 1 && g.setLineDash([420 * k, 9999]);
        let al = g.globalAlpha;
        ((g.globalAlpha = al * 0.28),
          (g.strokeStyle = c),
          (g.lineWidth = s.w * 3.4),
          g.stroke(path),
          (g.globalAlpha = al),
          (g.lineWidth = s.w),
          g.stroke(path));
        s.core && ((g.strokeStyle = s.core), (g.lineWidth = s.w * 0.4), g.stroke(path));
        return void (k < 1 && g.setLineDash([]));
      }
      if (fill) {
        let c = s.map ? s.map(fill) : fill;
        // the outline goes underneath, so it never eats into small shapes
        s.line && ((g.strokeStyle = s.line), (g.lineWidth = s.w * 2), g.stroke(path));
        ((g.fillStyle = c), g.fill(path));
        if (s.hatch)
          (g.save(), g.clip(path), (g.globalAlpha *= 0.55), (g.fillStyle = s.hatch(g)), g.fillRect(-60, -60, 120, 120), g.restore());
      }
      if (own) ((g.strokeStyle = s.map ? s.map(line, !0) : line), (g.lineWidth = w), g.stroke(path));
    };
    let p = (d, fill, line, w) => ink(paths[d] || (paths[d] = new Path2D(d)), fill, line, w, !!line);
    p.c = (x, y, R, fill) => p(`M${x - R} ${y}a${R} ${R} 0 1 0 ${R * 2} 0a${R} ${R} 0 1 0 ${-R * 2} 0Z`, fill);
    p.o = (x, y, R, col, w) => p(`M${x - R} ${y}a${R} ${R} 0 1 0 ${R * 2} 0a${R} ${R} 0 1 0 ${-R * 2} 0Z`, null, col, w);
    p.b = (x, y, w, h, q, fill) => (
      (q = Math.min(q, w / 2, h / 2)),
      p(
        `M${x + q} ${y}h${w - 2 * q}a${q} ${q} 0 0 1 ${q} ${q}v${h - 2 * q}a${q} ${q} 0 0 1 ${-q} ${q}h${2 * q - w}a${q} ${q} 0 0 1 ${-q} ${-q}v${2 * q - h}a${q} ${q} 0 0 1 ${q} ${-q}Z`,
        fill,
      )
    );
    p.l = (pts, col, w) => p("M" + pts.map((q) => q[0].toFixed(1) + " " + q[1].toFixed(1)).join("L"), null, col, w);
    p.t = (str, x, y, px, fill) => {
      if (pass !== "art") return;
      ((g.font = `900 ${px}px ${F}`),
        (g.textAlign = "center"),
        (g.textBaseline = "middle"),
        (g.fillStyle = s.mode === "wire" ? s.line : s.map ? s.map(fill, !0) : fill),
        g.fillText(str, x, y));
    };
    return p;
  };
  // ----- what a prop does when its word is sung
  const Do = {
    // springs up on the free side of the line
    pop(name, b, o) {
      let size = (o.size || 26) * u,
        f = free(size),
        x = Math.max(size * 0.6, Math.min(W - size * 0.6, b.x + (r(n) - 0.5) * u * 24)),
        tilt = (r(n + 3) - 0.5) * 0.5;
      add(2.1, (g, k, q, it) => {
        let s = eBack(seg(q, 0, 0.28)) * (1 - eIn(seg(q, 1.75, 2.1)));
        prop(g, name, x, f.y + Math.sin(q * 5) * u * 0.8, size * s * (1 + beat * 0.06), tilt + Math.sin(q * 7) * 0.12 * Math.exp(-q), {
          k: seg(q, 0, 0.5),
        });
      });
    },
    // grows huge behind the words
    big(name, b, o) {
      let size = (o.size || 78) * u;
      add(
        2.4,
        (g, k, q) =>
          prop(
            g,
            name,
            W / 2,
            H / 2 + (1 - eBack(seg(q, 0, 0.35))) * H * 0.7,
            size * (1 + 0.06 * q + beat * 0.03),
            Math.sin(q * 2.4) * 0.07,
            {
              al: (o.al || 0.92) * (1 - seg(q, 2, 2.4)),
              k: seg(q, 0, 0.7),
            },
          ),
        0,
      );
    },
    // a shower of them
    rain(name, b, o) {
      let m = o.m || 18,
        size = (o.size || 11) * u;
      add(2.9, (g, k, q, it) => {
        for (let i = 0; i < m; i++) {
          let p = q - r(it.s + i) * 0.9;
          p > 0 &&
            prop(
              g,
              name,
              W * (0.04 + r(it.s + i + 40) * 0.92) + Math.sin(p * 3 + i) * u * 4,
              -size + p * H * (0.55 + r(it.s + i + 9) * 0.35),
              size * (0.6 + r(it.s + i + 70) * 0.7),
              p * (r(it.s + i + 5) - 0.5) * 6,
            );
        }
      });
    },
    // drives, flies or runs across the bottom of the picture
    cross(name, b, o) {
      let size = (o.size || 25) * u,
        dir = o.dir || 1,
        y = H * (o.y || 0.94) - size * 0.3;
      add(o.d || 2, (g, k, q) => {
        let e = k < 0.5 ? eOut(k * 2) * 0.5 : 0.5 + eIn((k - 0.5) * 2) * 0.5,
          x = -size + (W + size * 2) * e;
        dir < 0 && (x = W - x);
        for (let i = 0; i < 9; i++)
          box(
            g,
            x - dir * (size * 0.6 + r(i + Math.floor(q * 18)) * u * 46),
            y + (r(i + 7) - 0.4) * size * 0.6,
            u * (8 + r(i) * 18),
            u * 0.5,
            0,
            i % 2 ? D.c[0] : "rgba(255,255,255,.75)",
          );
        prop(
          g,
          name,
          x,
          y - (o.hop ? Math.abs(Math.sin(q * 9)) * u * 7 : Math.abs(Math.sin(q * 26)) * u * 0.5),
          size,
          dir * (o.rot || 0) + (o.spin ? q * 9 * dir : 0),
          { flip: dir < 0 },
        );
      });
    },
    // bursts out of the word in every direction
    burst(name, b, o) {
      let m = o.m || 14,
        size = (o.size || 9) * u;
      add(1.5, (g, k, q, it) => {
        for (let i = 0; i < m; i++) {
          let a = (i / m) * TAU + r(it.s + i),
            d = eOut(seg(q, 0, 0.9)) * u * (22 + r(it.s + i + 9) * 40);
          prop(
            g,
            name,
            b.x + Math.cos(a) * d * 1.35,
            b.y + Math.sin(a) * d + q * q * u * 26,
            size * (0.6 + r(it.s + i + 20) * 0.8) * (1 - seg(k, 0.6, 1)),
            a + q * 5 * (r(it.s + i + 3) - 0.5),
          );
        }
      });
    },
    // sits on top of the word like a hat
    sit(name, b, o) {
      let el = o.el;
      add(2.4, (g, k, q) => {
        let c = rect(el),
          size = Math.min(u * 24, c.h * (o.size || 0.85));
        prop(
          g,
          name,
          c.x + c.w * (o.x || 0),
          c.t + c.h * 0.12 - size * (o.lift || 0.36) - (1 - eBack(seg(q, 0, 0.35))) * H * 0.45,
          size,
          (o.rot || -0.1) + Math.sin(q * 4) * 0.05,
          { al: 1 - seg(q, 2.1, 2.4) },
        );
      });
    },
    // stamped on, a little crooked
    stamp(name, b, o) {
      let size = (o.size || 32) * u,
        f = free(size),
        x = W * (0.2 + r(n) * 0.6),
        a = (r(n + 9) - 0.5) * 0.6;
      (hit(0.08),
        add(2.2, (g, k, q) =>
          prop(g, name, x, f.y, size * (3 - 2 * eIn(seg(q, 0, 0.12))), a, { al: seg(q, 0, 0.1) * (1 - seg(q, 1.8, 2.2)) }),
        ));
    },
    // lowered on a string from above
    hang(name, b, o) {
      let size = (o.size || 25) * u,
        x = W * (0.16 + r(n) * 0.68);
      add(2.8, (g, k, q) => {
        let d = eBack(seg(q, 0, 0.45)) * (1 - eIn(seg(q, 2.3, 2.8))),
          a = Math.sin(q * 3.2) * 0.2 * Math.exp(-q * 0.4),
          L = Math.max(u * 6, lineBox().t * 0.55);
        g.save();
        (g.translate(x, -u * 4),
          g.rotate(a),
          trace(
            g,
            [
              [0, 0],
              [0, L * d],
            ],
            st.line || "#dfe6ee",
            u * 0.4,
          ),
          prop(g, name, 0, L * d + size * 0.42, size * Math.min(1, d + 0.2)));
        g.restore();
      });
    },
    // thrown in an arc over the word
    toss(name, b, o) {
      let size = (o.size || 17) * u,
        m = o.m || 1,
        dir = r(n) > 0.5 ? 1 : -1;
      add(1.5 + m * 0.12, (g, k, q) => {
        for (let i = 0; i < m; i++) {
          let p = seg(q, i * 0.12, 1.3 + i * 0.12);
          p > 0 &&
            p < 1 &&
            prop(g, name, W / 2 + dir * (p - 0.5) * W * 1.15, H * 0.96 - Math.sin(p * Math.PI) * H * (0.72 + i * 0.05), size, dir * p * 9);
        }
      });
    },
    // a row of them along the bottom, one after another
    row(name, b, o) {
      let m = o.m || 9,
        size = (o.size || 14) * u;
      add(2.3, (g, k, q) => {
        for (let i = 0; i < m; i++) {
          let p = eBack(seg(q, i * 0.05, i * 0.05 + 0.25)) * (1 - eIn(seg(q, 1.8 + i * 0.03, 2.1 + i * 0.03)));
          p > 0 &&
            prop(
              g,
              name,
              W * ((i + 0.5) / m),
              H * 0.94 - size * 0.4 * p - Math.max(0, Math.sin(q * 9 - i * 0.7)) * u * 3,
              size * p,
              Math.sin(q * 6 + i) * 0.1,
              { flip: i % 2 > 0 },
            );
        }
      });
    },
    // one on each side
    pair(name, b, o) {
      let size = (o.size || 30) * u,
        y = H * (o.y || 0.72);
      add(2.2, (g, k, q) =>
        [-1, 1].forEach((s) =>
          prop(
            g,
            name,
            W / 2 + s * (W * 0.4 + (1 - eBack(seg(q, 0, 0.35)) + eIn(seg(q, 1.85, 2.2))) * W * 0.3),
            y - beat * u * 2,
            size,
            s * (o.rot || 0.1),
            { flip: s > 0 },
          ),
        ),
      );
    },
    // circles the word
    orbit(name, b, o) {
      let m = o.m || 5,
        size = (o.size || 11) * u,
        el = o.el;
      [0, 1].forEach((front) =>
        add(
          2.6,
          (g, k, q) => {
            let c = rect(el),
              s = eBack(seg(q, 0, 0.35)) * (1 - seg(q, 2.2, 2.6));
            for (let i = 0; i < m; i++) {
              let a = (i / m) * TAU + q * 3.4,
                z = Math.sin(a);
              z > 0 === !!front &&
                prop(
                  g,
                  name,
                  c.x + Math.cos(a) * (c.w * 0.62 + size),
                  c.y + z * (c.h * 0.36 + size * 0.4),
                  size * s * (1 + z * 0.3),
                  Math.sin(q * 5 + i) * 0.3,
                );
            }
          },
          front,
        ),
      );
    },
  };
  // bigger moments any song can use
  const Fx = {
    bang(el, b) {
      hit(0.07);
      let s = r(n) > 0.5 ? 1 : -1,
        x = b.x + (s * b.w) / 2 + s * u * 3,
        y = b.y - b.h * 0.1;
      add(
        0.34,
        (g, k, q, it) => (
          burst(g, x, y, u * 17 * (1 - k * 0.4), 9, 0.36, D.c[1], D.dark, u * 1.3, it.s + Math.floor(q * 14), it.s),
          burst(g, x, y, u * 10 * (1 - k * 0.5), 8, 0.4, "#fff", null, 0, it.s + 30 + Math.floor(q * 14), it.s)
        ),
      );
      add(1.6, (g, k, q, it) => {
        g.globalAlpha = 1 - seg(k, 0.6, 1);
        for (let i = 0; i < 2; i++) {
          let hx = W * (0.12 + r(it.s + i) * 0.76),
            hy = H * (0.16 + r(it.s + i + 5) * 0.66);
          for (let c = 0; c < 8; c++) {
            let a = (c / 8) * TAU + r(it.s + c + i) * 0.5,
              d = u * (3 + r(it.s + c + 20 + i) * 6);
            trace(
              g,
              [
                [hx, hy],
                [hx + Math.cos(a) * d * 0.5, hy + Math.sin(a + 0.16) * d * 0.5],
                [hx + Math.cos(a) * d, hy + Math.sin(a) * d],
              ],
              "rgba(255,255,255,.75)",
              u * 0.18,
            );
          }
          (dot(g, hx, hy, u * 1.7, "#cfd3dd"), dot(g, hx, hy, u * 1.2, "#0a0508"));
        }
        g.globalAlpha = 1;
      });
      Do.toss("bullet", b, { size: 5, m: 3 });
    },
    boom(el, b) {
      (hit(0.16), X.drop && ready("xdrop", 8) && ((X.dropAt = -1e9), X.drop(0.6)));
      add(
        1.1,
        (g, k, q, it) => {
          let R = u * 46 * eOut(seg(q, 0, 0.35)),
            h = seg(q, 0.35, 1.05);
          [
            [D.dark, 1.06, 0],
            [D.c[0], 1, 0],
            [D.c[1], 0.78, 0.25],
            ["#ffffff", 0.52, 0.5],
          ].forEach(([c, m, hole], l) => {
            ((g.fillStyle = c), g.beginPath());
            for (let i = 0; i < 11; i++) {
              let a = (i / 11) * TAU + l,
                d = R * m * 0.55,
                s = R * m * (0.3 + r(it.s + i + l * 11) * 0.22) * (1 - h * (0.75 + hole * 0.5));
              s > 0 &&
                (g.moveTo(b.x + Math.cos(a) * d + s, b.y + Math.sin(a) * d),
                g.arc(b.x + Math.cos(a) * d, b.y + Math.sin(a) * d, s, 0, TAU));
            }
            (h < 0.8 && (g.moveTo(b.x + R * m * 0.6, b.y), g.arc(b.x, b.y, R * m * 0.6 * (1 - h), 0, TAU)), g.fill());
          });
        },
        0,
      );
    },
    dash(el, b) {
      (hit(0.06), cls(el, "wdash", 900));
      add(0.8, (g, k, q, it) => {
        for (let i = 0; i < 36; i++) {
          let p = (q * (2.4 + r(it.s + i) * 2) + r(it.s + i + 7)) % 1.4;
          ((g.globalAlpha = (1 - k) * 0.8),
            box(
              g,
              W * (1.3 - p * 1.5),
              r(it.s + i + 20) * H,
              W * (0.1 + r(it.s + i + 3) * 0.35),
              u * (0.15 + r(it.s + i + 5) * 0.55),
              0,
              i % 4 ? "#fff" : D.c[0],
            ));
        }
        g.globalAlpha = 1;
      });
    },
    ko(el, b) {
      if (!ready("ko", 4)) return hit(0.08);
      (hit(0.13), cls(el, "wfall", 2200));
      let y = b.y > H * 0.5 ? H * 0.24 : H * 0.78;
      add(1.5, (g, k, q, it) => {
        let z = 3 - 2 * eIn(Math.min(1, q / 0.13)),
          o = 1 - seg(q, 1.15, 1.5);
        q > 0.12 && splat(g, W / 2, y, u * 17, rgba(D.dark, 0.85 * o), it.s, eOut(seg(q, 0.12, 0.25)));
        txt(g, "K.O.", W / 2, y, u * 21 * z, { rot: -0.09, fill: D.c[0], line: "#fff", lw: 0.05, al: o });
      });
    },
    slash(el, b) {
      (hit(0.1), cls(el, "wcut", 1300));
      add(0.95, (g, k, q) =>
        [0, 1, 2].forEach((i) => {
          let p = seg(q, i * 0.08, i * 0.08 + 0.13),
            o = seg(q, 0.4 + i * 0.06, 0.9),
            d = (i - 1) * u * 17;
          if (!p) return;
          let a = [b.x - W * 0.42 + d, b.y - H * 0.42, b.x + W * 0.3 + d, b.y + H * 0.42],
            c = i === 1 ? [a[2], a[1], a[0], a[3]] : a;
          (swipe(g, ...c, u * 5 * (1 - o), D.dark, 0, p), swipe(g, ...c, u * 3.2 * (1 - o), "#fff", 0, p));
        }),
      );
    },
    beam(el, b) {
      if (!ready("beam", 3)) return hit(0.08);
      (hit(0.1), after(600, () => hit(0.16)));
      add(
        2,
        (g, k, q, it) => {
          let c = seg(q, 0, 0.6),
            f = seg(q, 0.6, 0.74),
            e = seg(q, 1.6, 2),
            R = u * (3 + c * 7) * (1 - e),
            x = W * 0.08;
          if (q < 0.7)
            for (let i = 0; i < 26; i++) {
              let p = (c * 1.6 + r(it.s + i)) % 1,
                a = r(it.s + i + 40) * TAU,
                d = u * 34 * (1 - p);
              trace(
                g,
                [
                  [x + Math.cos(a) * d, b.y + Math.sin(a) * d],
                  [x + Math.cos(a) * d * 1.2, b.y + Math.sin(a) * d * 1.2],
                ],
                D.c[1],
                u * 0.5 * p,
              );
            }
          if (f) {
            let h = u * 17 * (f + Math.sin(sm * 60) * 0.05) * (1 - e);
            [
              [1.5, D.c[0], 0.5],
              [1, D.c[1], 1],
              [0.62, "#ffffff", 1],
            ].forEach(([m, col, al]) => {
              ((g.globalAlpha = al), g.beginPath(), g.moveTo(x, b.y - h * 0.3 * m));
              for (let i = 0; i <= 20; i++) g.lineTo(x + (W * i) / 20, b.y - (h / 2) * m * (0.85 + 0.22 * n1(i * 1.3 - t * 22 + m * 9)));
              for (let i = 20; i >= 0; i--)
                g.lineTo(x + (W * i) / 20, b.y + (h / 2) * m * (0.85 + 0.22 * n1(i * 1.3 - t * 22 + m * 9 + 50)));
              (g.closePath(), (g.fillStyle = col), g.fill());
            });
            g.globalAlpha = 1;
          }
          (dot(g, x, b.y, R * 1.5, D.c[0]), dot(g, x, b.y, R * 1.2, D.c[1]), dot(g, x, b.y, R * 0.9, "#fff"));
        },
        0,
      );
    },
    cash(el, b) {
      (cls(el, "wgold", 2400), ready("cash", 2.2) ? Do.rain("bill", b, { m: 24, size: 12 }) : Do.burst("bill", b, { m: 8 }));
    },
    shine(el, b) {
      cls(el, "wgold", 2400);
      add(1.6, (g, k, q, it) => {
        for (let i = 0; i < 9; i++) {
          let p = seg(q, i * 0.11, i * 0.11 + 0.55),
            s = Math.sin(p * Math.PI) * u * (3.4 + r(it.s + i) * 4);
          s > 0.5 &&
            at(g, b.l + r(it.s + i + 9) * b.w, b.t + r(it.s + i + 19) * b.h, p * 0.6, s / 10, () =>
              shape(g, "M0 -10Q1 -1 10 0Q1 1 0 10Q-1 1 -10 0Q-1 -1 0 -10Z", "#fff", D.c[1], 0.8),
            );
        }
      });
    },
    ring(el, b) {
      // somebody is calling
      cls(el, "wshake", 1300);
      let f = free(u * 28);
      add(2.2, (g, k, q) => {
        let s = eBack(seg(q, 0, 0.25)) * (1 - eIn(seg(q, 1.9, 2.2))),
          v = Math.sin(q * 60) * (Math.floor(q * 2.4) % 2 ? 0 : 0.13);
        for (let i = 0; i < 3; i++) {
          let p = (q * 1.4 + i / 3) % 1;
          [-1, 1].forEach(
            (d) => (
              g.beginPath(),
              g.arc(b.x, f.y, u * (15 + p * 16), d > 0 ? -0.5 : Math.PI - 0.5, d > 0 ? 0.5 : Math.PI + 0.5),
              (g.strokeStyle = D.c[1]),
              (g.lineWidth = u * 0.9),
              (g.globalAlpha = (1 - p) * s),
              g.stroke(),
              (g.globalAlpha = 1)
            ),
          );
        }
        prop(g, D.phone || "phone", b.x, f.y, u * 27 * s, v);
      });
    },
    crowd() {
      ((X.cheer = 1), (G.crowdUntil = sm + 4));
    },
    shake(el) {
      (hit(0.1), cls(el, "wshake", 1300));
    },
    jump(el) {
      (hit(0.05), cls(el, "wjump", 1300));
    },
    spin(el) {
      cls(el, "wspin", 1300);
    },
    red(el, b) {
      (cls(el, "wred", 2200),
        hit(0.08),
        add(
          2.2,
          (g, k, q, it) => (
            (g.globalAlpha = 1 - seg(k, 0.7, 1)),
            splat(g, b.x, b.y, u * 20, "#b3121e", it.s, eOut(seg(q, 0, 0.12))),
            (g.globalAlpha = 1)
          ),
          0,
        ));
    },
    rings(el, b) {
      (hit(0.07),
        add(
          1.3,
          (g, k, q) =>
            [0, 1, 2, 3, 4].forEach((i) =>
              hoop(g, b.x, b.y, u * 62 * ((q * 0.9 + i / 5) % 1), rgba(D.c[0], (1 - ((q * 0.9 + i / 5) % 1)) * 0.8 * (1 - k)), u * 1.1),
            ),
          0,
        ));
    },
    storm(el, b) {
      (hit(0.12),
        add(
          0.9,
          (g, k, q, it) => {
            let o = 1 - seg(q, 0.3, 0.8);
            ((g.globalAlpha = 0.35 * o), (g.fillStyle = "#fff"), g.fillRect(0, 0, W, H), (g.globalAlpha = 1));
            o > 0 &&
              bolt(
                g,
                zapLine(b.x + u * 14, -u * 6, b.x, b.t + b.h * 0.3, u * 10, r, it.s + Math.floor(q * 16) * 7, 14),
                D.c[1],
                u * 1.1 * o,
              );
          },
          0,
        ));
    },
    zero(el) {
      // the word drains of colour
      cls(el, "wfall", 2200);
    },
  };
  // words every song on the album listens for, unless it has its own idea
  const Common = [
    [
      "glock glocks gun guns choppa choppas ak tech pole deagle strap strappin strapping shot shots shoot shooter firin firing bang switch stick sticks clip buss bullet bullets bulletproof ammo loaded weapon",
      "bang",
    ],
    [
      "money cash racks rack bands band dollar dollars bread paper papers guap gualas benjis funds bag loot rich richest paid cashflow",
      "cash",
    ],
    [
      "diamond diamonds ice icy chrome chain necklace jewels jewelry shine gold golden designer supreme gucci louis fendi amiri prada",
      "shine",
    ],
    ["phone phones call called callin calling calls ringtone ring ringing line dial", "ring"],
    ["dead die dies died kill killed killer body sleep comatose bed", "ko"],
    ["fast faster speed run runs runnin running chase", "dash"],
    ["knife blade sword cut", "slash"],
    ["explode bomb boom blow blew", "boom"],
    ["truck trucks trunk suv", "truck", "cross", { size: 30 }],
    ["car cars coupe benz bentley whip whips v12", "coupe", "cross", { size: 27 }],
    ["head heads", "skull", "pop"],
    ["brain mind", "brain", "pop"],
    ["heart lover", "heart", "pop"],
    ["moon luna", "moon", "pop", { size: 34 }],
    ["star stars famous fame", "star", "burst"],
    ["fire hot heat heater burnin burning", "flame", "row"],
    ["crown king", "crown", "sit"],
    ["cup lean drink sip sippin", "cups", "pop"],
    ["win won top", "trophy", "pop"],
    ["dance dancing party", "ball", "hang", { size: 30 }],
    ["music song songs beat beats bass", "note", "burst"],
    ["mic studio booth", "mic", "pop"],
    ["snake snakes", "snake", "pair"],
    ["ghost casper haunt", "ghost", "orbit"],
    ["jeans pants", "jeans", "pop"],
    ["shoes shoe", "shoe", "toss", { m: 2 }],
    ["eyes eye see seein", "eyes", "pop", { size: 22 }],
    ["time clock late", "clock", "pop"],
    ["god lord heaven angel angels", "wings", "big", { size: 90, al: 0.6 }],
    ["devil hell", "flame", "row"],
    ["house home", "house", "pop"],
    ["love loves", "heart", "burst"],
    ["loud noise talk talking talkin talked", "megaphone", "pop", { size: 20 }],
    ["smoke smokin smoking blunt", "smoke", "row", { size: 20 }],
    ["block street streets road", "stop", "pop", { size: 20 }],
    ["plane fly flew", "plane", "cross", { y: 0.24 }],
  ];
  // ----- a dancer, about 180 units tall, feet at y = 0. ph counts beats. o: { top, legs, skin, hat, line, move }
  const JP = '"Hiragino Sans", "Hiragino Kaku Gothic ProN", "Noto Sans CJK JP", "IPAGothic", sans-serif',
    ease4 = (p) => Math.sin((p % 1) * Math.PI) ** 2,
    dancer = (g, x, y, s, ph, o = {}) => {
      let {
          top = "#fff",
          legs = "#3f64a8",
          skin = "#d9a06b",
          hat = "",
          line = "#111",
          move = "jerk",
          lw = 3,
          shoe = "#fff",
          hood = !1,
          face: fc = !0,
        } = o,
        b = Math.floor(ph),
        p = ph - b,
        side = b % 2 ? 1 : -1,
        k = ease4(p),
        dip = move === "slow" ? Math.sin(ph * Math.PI) * 4 : 6 + k * 7,
        sway = move === "slow" ? Math.sin(ph * Math.PI * 0.5) * 10 : side * (6 + k * 6),
        hip = [sway * 0.5, -78 + dip],
        neck = [sway, -132 + dip];
      at(g, x, y, 0, s, () => {
        g.lineCap = g.lineJoin = "round";
        let kick_ = move === "jerk" ? k * 30 : move === "jump" ? k * 14 : 0,
          foot = [-1, 1].map((q) => (q === side ? [q * 19 + q * kick_ * 0.5, -kick_] : [q * 17, 0])),
          knee = foot.map((f, i) => [f[0] * 0.8 + (i ? 1 : -1) * 6, (f[1] + hip[1]) / 2 + 3]),
          hands = {
            jerk: [
              [sway - 40 - k * 6, -98 + dip - (side < 0 ? 34 * k : 0)],
              [sway + 40 + k * 6, -98 + dip - (side > 0 ? 34 * k : 0)],
            ],
            jump: [
              [sway - 30, -176 + dip - k * 6],
              [sway + 30, -176 + dip - k * 6],
            ],
            slow: [
              [sway - 34, -110 + dip + Math.sin(ph * 1.6) * 10],
              [sway + 34, -112 + dip - Math.sin(ph * 1.6) * 10],
            ],
            wave: [
              [sway - 24, -80 + dip],
              [sway + 34 + Math.sin(ph * Math.PI) * 14, -178 + dip],
            ],
            mic: [
              [sway + 10, -128 + dip],
              [sway + 44, -120 + dip - k * 26],
            ],
          }[move],
          elbow = hands.map((h, i) => [(h[0] + sway) / 2 + (i ? 14 : -14), (h[1] + neck[1]) / 2 + 14]),
          limb = (pts, w, c) => (line && trace(g, pts, line, w + lw * 2), trace(g, pts, c, w));
        // legs are baggy, so they widen towards the shoe
        foot.forEach((f, i) => {
          let q = i ? 1 : -1,
            P = [
              [hip[0] + q * 2 - 13, hip[1]],
              [knee[i][0] - 14, knee[i][1]],
              [f[0] - 16, f[1] - 3],
              [f[0] + 16, f[1] - 3],
              [knee[i][0] + 14, knee[i][1]],
              [hip[0] + q * 2 + 13, hip[1]],
            ];
          (line && box(g, f[0] - 17 + q * 5, f[1] - 9, 34, 13, 5, line),
            box(g, f[0] - 14 + q * 5, f[1] - 6, 28, 8, 4, shoe),
            poly(g, P, legs, line, line ? lw * 2 : 0.1),
            poly(g, P, legs));
        });
        limb([neck, elbow[0], hands[0]], 13, top);
        (line && dot(g, hands[0][0], hands[0][1], 7.5 + lw, line), dot(g, hands[0][0], hands[0][1], 7.5, skin));
        let body = [
          [neck[0] - 21, neck[1] + 2],
          [neck[0] + 21, neck[1] + 2],
          [hip[0] + 24, hip[1] + 13],
          [hip[0] - 24, hip[1] + 13],
        ];
        (poly(g, body, top, line, line ? lw * 2 : 0.1), poly(g, body, top));
        limb([neck, elbow[1], hands[1]], 13, top);
        (line && dot(g, hands[1][0], hands[1][1], 7.5 + lw, line), dot(g, hands[1][0], hands[1][1], 7.5, skin));
        at(g, neck[0] + sway * 0.25, neck[1] - 21, sway * 0.012, 1, () => {
          hood && (dot(g, 0, 0, 23 + lw, line), dot(g, 0, 0, 23, top));
          (line && dot(g, 0, 0, 16 + lw, line), dot(g, 0, 0, 16, skin));
          fc && line && (dot(g, -5, -1, 2, line), dot(g, 6, -1, 2, line));
          hat &&
            (line && box(g, -18 - lw, -19 - lw, 36 + lw * 2, 14 + lw * 2, 8, line),
            box(g, -18, -19, 36, 14, 8, hat),
            box(g, side > 0 ? 6 : -30, -9, 24, 5, 2, hat));
        });
      });
    };
  // somebody sprinting, about 120 units tall, feet at y = 0
  const runner = (g, x, y, s, ph, { top = "#fff", legs = "#22355c", skin = "#d9a06b", line = "#111", shoe = "#ff2a2a", lw = 3 } = {}) =>
    at(g, x, y - Math.abs(Math.sin(ph * Math.PI)) * 7 * s, 0.16, s, () => {
      let a = Math.sin(ph * Math.PI),
        b = Math.cos(ph * Math.PI),
        limb = (p, w, c) => (trace(g, p, line, w + lw * 2), trace(g, p, c, w)),
        leg = (v, h) => {
          let k = [v * 24 + 8, -34 - Math.max(0, h) * 12],
            f = [v * 34 - Math.max(0, h) * 24, -4 - Math.max(0, h) * 30];
          (limb([[0, -56], k, f], 13, legs),
            limb(
              [
                [f[0] - 3, f[1]],
                [f[0] + 11, f[1] + 1],
              ],
              9,
              shoe,
            ));
        };
      (limb(
        [
          [0, -94],
          [-a * 24 - 6, -80],
          [-a * 30 + 12, -66 - a * 8],
        ],
        10,
        blend(top, "#000000", 0.25),
      ),
        leg(-a, -b),
        limb(
          [
            [-1, -58],
            [3, -90],
          ],
          26,
          top,
        ),
        leg(a, b),
        limb(
          [
            [2, -94],
            [a * 24 - 4, -78],
            [a * 30 + 14, -70 - a * 8],
          ],
          10,
          top,
        ));
      (dot(g, 9, -118, 14 + lw, line),
        dot(g, 9, -118, 14, skin),
        shape(g, "M-6 -122C-6 -138 24 -140 24 -122L36 -120L24 -116L-6 -116Z", shoe, line, 2));
    });
  const Songs = {};
  // one file per song, see songs/videos/
  //@ include "songs/videos/*.js"

  // ----- from one scene to the next: `next()` paints the new scene inside whatever has been clipped
  const Wipe = {
    slash(g, k, next) {
      let x = W * 1.45 * eOut(k) - W * 0.22;
      (g.save(),
        poly(g, [
          [-W, -u],
          [x + u * 20, -u],
          [x - u * 20, H + u],
          [-W, H + u],
        ]),
        g.clip(),
        next(),
        g.restore());
      (swipe(g, x + u * 24, -u * 20, x - u * 24, H + u * 20, u * 9 * (1 - k), D.dark),
        swipe(g, x + u * 24, -u * 20, x - u * 24, H + u * 20, u * 5.5 * (1 - k), "#fff"));
    },
    iris(g, k, next) {
      let R = Math.hypot(W, H) * 0.56 * eIO(k);
      (g.save(), g.beginPath(), g.arc(W / 2, H / 2, R, 0, TAU), g.clip(), next(), g.restore());
      (hoop(g, W / 2, H / 2, R, D.dark, u * 5 * (1 - k)), hoop(g, W / 2, H / 2, R + u * 3, D.c[0], u * 2.4 * (1 - k)));
    },
    blinds(g, k, next) {
      (g.save(), g.beginPath());
      for (let i = 0; i < 12; i++) {
        let p = eIO(seg(k, i * 0.035, 0.6 + i * 0.035));
        g.rect((W * i) / 12 - 1, 0, (W / 12) * p + 2 * (p > 0), H);
      }
      (g.clip(), next(), g.restore());
    },
    tear(g, k, next) {
      // the page is ripped away downwards
      let y = H * (1.12 - 1.26 * eIO(k)),
        e = [];
      for (let i = 0; i <= 40; i++) e.push([(W * i) / 40, y + (r(i + 3) - 0.5) * u * 5 + Math.sin(i * 0.4) * u * 3]);
      (poly(
        g,
        e
          .map(([a, b]) => [a, b - u * 2.6 - r(a) * u * 2])
          .concat([
            [W, H * 1.2],
            [0, H * 1.2],
          ]),
        D.paper || "#fbf7ee",
      ),
        g.save(),
        poly(
          g,
          e.concat([
            [W, H * 1.2],
            [0, H * 1.2],
          ]),
        ),
        g.clip(),
        next(),
        g.restore());
    },
    pixels(g, k, next) {
      let c = u * 12.5;
      (g.save(), g.beginPath());
      for (let y = 0, j = 0; y < H; y += c, j++)
        for (let x = 0, i = 0; x < W; x += c, i++) r(i * 7 + j * 31) * 0.7 + ((i * c) / W) * 0.3 < k * 1.05 && g.rect(x, y, c + 1, c + 1);
      (g.clip(), next(), g.restore());
    },
    doors(g, k, next) {
      let w = (W / 2) * eIO(k);
      (g.save(), g.beginPath(), g.rect(W / 2 - w, 0, w * 2, H), g.clip(), next(), g.restore());
      [-1, 1].forEach((s) => box(g, W / 2 + s * w - u * 0.7, 0, u * 1.4, H, 0, D.c[1]));
    },
    ink(g, k, next) {
      (g.save(), g.beginPath());
      for (let i = 0; i < 16; i++) {
        let p = eIO(seg(k, r(i) * 0.4, 0.62 + r(i) * 0.38)) * u * 62,
          x = W * (((i * 5) % 16) / 15),
          y = H * (0.1 + 0.8 * r(i + 4));
        (g.moveTo(x + p, y), g.arc(x, y, p, 0, TAU));
      }
      (g.clip(), next(), g.restore());
    },
    puzzle(g, k, next) {
      let c = H / 5;
      (g.save(), g.beginPath());
      for (let j = 0; j < 5; j++)
        for (let i = 0; i < W / c; i++)
          if (r(i * 5 + j * 17) * 0.75 < k) {
            let p = eBack(seg(k, r(i * 5 + j * 17) * 0.75, r(i * 5 + j * 17) * 0.75 + 0.25)),
              x = i * c + c / 2,
              y = j * c + c / 2,
              h = (c / 2 + 1) * p;
            (g.rect(x - h, y - h, h * 2, h * 2),
              g.moveTo(x + h + c * 0.16 * p, y),
              g.arc(x + h, y, c * 0.16 * p, 0, TAU),
              g.moveTo(x + c * 0.16 * p, y + h),
              g.arc(x, y + h, c * 0.16 * p, 0, TAU));
          }
      (g.clip("nonzero"), next(), g.restore());
    },
    rise(g, k, next) {
      let y = H * (1 - eOut(k));
      (g.save(),
        g.beginPath(),
        g.rect(0, y, W, H),
        g.clip(),
        next(),
        g.restore(),
        box(g, 0, y - u * 1.2 * (1 - k), W, u * 1.2 * (1 - k), 0, D.c[1]));
    },
    fade(g, k, next) {
      // melts through light
      if (k > 0.5) next();
      let a = Math.sin(k * Math.PI);
      ((g.globalAlpha = a), (g.fillStyle = D.fade || D.c[1]), g.fillRect(0, 0, W, H), (g.globalAlpha = 1));
    },
  };

  // ----- the card that introduces a part of the song
  // Hit the beat keeps its score in the lower corners, so cards and credits move up
  const inGame = () => X.inGame();
  const Card = {
    // a pop-art strip slices in
    band(g, q, D_, c, a, z, y) {
      let h = u * (c.busy ? 25 : 32) * (1 - z * 0.96),
        sl = u * 8,
        L = -W * 0.05,
        R = L + W * 1.1 * a;
      g.save();
      (poly(
        g,
        [
          [L, y - h / 2 + sl],
          [R, y - h / 2 - sl],
          [R, y + h / 2 - sl],
          [L, y + h / 2 + sl],
        ],
        c.a,
        "#fff",
        u * 1.6,
      ),
        g.clip());
      for (let i = 0; i < 30; i++) {
        let k = (t * (1.8 + r(i) * 2.4) + r(i + 7)) % 1.3;
        box(
          g,
          W * (1.15 - k * 1.2),
          y + (r(i + 20) - 0.5) * u * 46,
          u * (20 + r(i + 3) * 46),
          u * (0.3 + r(i + 5) * 1.3),
          0,
          i % 3 ? "rgba(0,0,0,.35)" : "rgba(255,255,255,.7)",
        );
      }
      prop(g, c.icon, W * 0.17 + (1 - a) * W * 0.2 + q * u, y + u * 2, u * 24, -0.12 + Math.sin(q * 5) * 0.05);
      let nx = W * 0.94 + (1 - a) * W * 0.4 - q * u * 2;
      (txt(g, c.who, nx + u * 0.7, y - u * 2.8, u * 14, {
        align: "right",
        fill: D.dark,
        line: null,
        rot: -0.035,
        max: W * 0.6,
      }),
        txt(g, c.who, nx, y - u * 3.6, u * 14, { align: "right", rot: -0.035, lw: 0.05, line: D.dark, max: W * 0.6 }));
      (txt(g, c.tag, nx - u, y + u * 6.6, u * 4.4, { align: "right", fill: c.b, line: D.dark, rot: -0.035, lw: 0.1 }), g.restore());
    },
    // two torn strips of paper
    paper(g, q, D_, c, a, z, y) {
      let strip = (yy, h, col, dir, s) => {
        let e = [],
          f = [],
          x = dir * (1 - a + z) * W * 1.2;
        for (let i = 0; i <= 26; i++)
          (e.push([W * (0.12 + (i / 26) * 0.76) + x, yy - h / 2 + (r(i + s) - 0.5) * u * 1.6]),
            f.unshift([W * (0.12 + (i / 26) * 0.76) + x, yy + h / 2 + (r(i + s + 40) - 0.5) * u * 1.6]));
        (poly(
          g,
          e.concat(f).map(([m, o]) => [m + u, o + u * 1.2]),
          "rgba(0,0,0,.35)",
        ),
          poly(g, e.concat(f), col));
        return x;
      };
      let x = strip(y - u * 2, u * 18, D.paper || "#fbf7ee", -1, 3);
      (prop(g, c.icon, W * 0.23 + x, y - u * 2, u * 21, -0.1),
        txt(g, c.who, W * 0.56 + x, y - u * 2, u * 13, { fill: D.dark, line: null, max: W * 0.5 }));
      x = strip(y + u * 11, u * 7, c.a, 1, 60);
      txt(g, c.tag, W * 0.5 + x, y + u * 11.2, u * 4.4, { fill: "#fff", line: null, max: W * 0.66 });
    },
    // a dialogue box out of an old game, typed out letter by letter
    pixel(g, q, D_, c, a, z, y) {
      let s = eOut(seg(q, 0, 0.15)) * (1 - z),
        w = W * 0.74,
        h = u * 26 * s,
        x = (W - w) / 2,
        e = u * 1.4;
      y = H * (inGame() ? 0.45 : 0.8);
      (box(g, x - e, y - h / 2 - e, w + e * 2, h + e * 2, 0, "#fff"), box(g, x, y - h / 2, w, h, 0, "#10131f"));
      if (s < 0.9) return;
      (box(g, x + e * 1.4, y - h / 2 + e * 1.4, h - e * 2.8, h - e * 2.8, 0, c.a), prop(g, c.icon, x + h / 2, y, h * 0.62));
      let k = Math.floor(seg(q, 0.15, 0.7) * c.who.length),
        m = Math.floor(seg(q, 0.7, 1.2) * c.tag.length);
      (txt(g, c.who.slice(0, k), x + h + u, y - u * 4, u * 10, { align: "left", line: null, max: w - h - u * 4 }),
        txt(g, c.tag.slice(0, m), x + h + u, y + u * 6, u * 5, { align: "left", line: null, fill: c.b, max: w - h - u * 4 }));
      Math.floor(sm * 3) % 2 &&
        poly(
          g,
          [
            [x + w - u * 5, y + h / 2 - u * 4],
            [x + w - u * 2, y + h / 2 - u * 4],
            [x + w - u * 3.5, y + h / 2 - u * 2],
          ],
          "#fff",
        );
    },
    // a neon sign that flickers on
    neon(g, q, D_, c, a, z, y) {
      let on = (q > 0.08 && q < 0.14) || (q > 0.22 && q < 0.27) || q > 0.34 ? 1 - z : 0.12;
      ((g.globalAlpha = 0.72 * (1 - z)), (g.fillStyle = "#05030c"), g.fillRect(0, y - u * 21, W, u * 42), (g.globalAlpha = on));
      [
        [0.25, 2.4, c.a],
        [1, 0.7, "#fff"],
      ].forEach(
        ([al, w, col]) => (
          (g.globalAlpha = on * al),
          g.beginPath(),
          g.roundRect(W * 0.16, y - u * 16, W * 0.68, u * 32, u * 5),
          (g.strokeStyle = col),
          (g.lineWidth = u * w),
          g.stroke()
        ),
      );
      (glow(g, W / 2, y, u * 60, c.a, 0.28 * on), (g.globalAlpha = on));
      (txt(g, c.who, W / 2, y - u * 3, u * 15, { fill: "#fff", line: rgba(c.a, 0.5), lw: 0.07, max: W * 0.6 }),
        txt(g, c.tag, W / 2, y + u * 9, u * 5, { fill: c.b, line: rgba(c.b, 0.3), lw: 0.08, max: W * 0.56 }),
        (g.globalAlpha = 1));
    },
    // the frame is cut in two and the halves slide apart
    blade(g, q, D_, c, a, z, y) {
      let o = u * 13 * eOut(seg(q, 0.12, 0.4)) * (1 - z),
        m = 0.12;
      (poly(
        g,
        [
          [0, y + W * m * 0.5 - o],
          [W, y - W * m * 0.5 - o],
          [W, y - W * m * 0.5 + o],
          [0, y + W * m * 0.5 + o],
        ],
        D.dark,
      ),
        swipe(g, -W * 0.05, y + W * m * 0.55 - o, W * 1.05, y - W * m * 0.55 - o, u * 1.4, "#fff", 0, seg(q, 0, 0.12)),
        o && swipe(g, -W * 0.05, y + W * m * 0.55 + o, W * 1.05, y - W * m * 0.55 + o, u * 1.4, c.a));
      if (o < u * 5) return;
      g.save();
      (g.translate(W / 2, y), g.rotate(-Math.atan(m)), g.beginPath(), g.rect(-W, -o, W * 2, o * 2), g.clip());
      (prop(g, c.icon, -W * 0.34 - q * u, 0, u * 21),
        txt(g, c.who, W * 0.07 + (1 - a) * W * 0.3 - q * u * 2, -u * 2.4, u * 15, { line: null, max: W * 0.56 }),
        txt(g, c.tag, W * 0.07 - (1 - a) * W * 0.3 + q * u * 2, u * 7.6, u * 4.6, { fill: c.a, line: null, max: W * 0.5 }),
        g.restore());
    },
    // flat blocks of colour, poster style
    block(g, q, D_, c, a, z, y) {
      let e = eIO(z);
      (box(g, -W * (1 - a) + W * e, y - u * 17, W * 0.66, u * 23, 0, c.a),
        box(g, W * 0.34 + W * (1 - a) - W * e, y + u * 6, W * 0.66, u * 11, 0, D.dark));
      (txt(g, c.who, W * 0.05 - W * (1 - a) + W * e, y - u * 5, u * 17, {
        align: "left",
        line: null,
        max: W * 0.57,
        fill: lum(c.a) > 0.6 ? D.dark : "#fff",
      }),
        txt(g, c.tag, W * 0.37 + W * (1 - a) - W * e, y + u * 11.8, u * 5.4, {
          align: "left",
          line: null,
          max: W * 0.58,
          fill: "#fff",
        }));
      prop(g, c.icon, W * 0.82 + W * (1 - a), y - u * 8, u * 25 * (1 - e), 0.08);
    },
  };
  const drawCut = (g) => {
    let q = sm - cut.t0,
      L = 1.9;
    if (q > L) return (cut = null);
    (g.save(),
      Card[D.card || "band"](g, q, D, cut, eOut(seg(q, 0, 0.24)), eIn(seg(q, L - 0.32, L)), H * (inGame() ? 0.45 : cut.busy ? 0.82 : 0.5)),
      g.restore());
  };
  // the corner credit every music video opens with
  const credits = (g) => {
    let q = re - 0.5;
    if (q < 0 || q > 6.4 || slam) return;
    let a = eOut(seg(q, 0, 0.5)) * (1 - seg(q, 5.8, 6.4)),
      x = W * 0.055 - (1 - a) * u * 8,
      y = H * (inGame() ? 0.4 : 0.74),
      [by, cast, album, label] = M.credit || ["Softwilly", null, "DONNA 2", "ETRNL Records"],
      f = '600 %px -apple-system, "Helvetica Neue", Arial, sans-serif',
      row = (s, yy, px, al = 1) => (
        (g.font = f.replace("%", u * px)),
        (g.globalAlpha = a * al * 0.75),
        (g.fillStyle = "#000"),
        g.fillText(s, x + u * 0.25, yy + u * 0.25),
        (g.globalAlpha = a * al),
        (g.fillStyle = "#fff"),
        g.fillText(s, x, yy)
      );
    if (D.px) {
      // too few pixels for small print
      (box(g, x - u * 3, y - u * 1.6, u * 1.4, u * 18 * a, 0, D.c[0]),
        [by, "\u201c" + M.name + "\u201d", album].forEach((s, i) =>
          txt(g, s, x, y + i * u * 7 + u, u * 6, { align: "left", line: D.dark, lw: 0.14, al: a }),
        ));
      return;
    }
    // a soft shade, so that the small print can be read in front of anything
    (g.save(), g.translate(x + u * 12, y + u * 5), g.scale(1, 0.48));
    let shade = g.createRadialGradient(0, 0, 0, 0, 0, u * 40);
    (shade.addColorStop(0, "rgba(0,0,0,.62)"), shade.addColorStop(0.5, "rgba(0,0,0,.4)"), shade.addColorStop(1, "rgba(0,0,0,0)"));
    ((g.globalAlpha = a), (g.fillStyle = shade), g.fillRect(-u * 40, -u * 40, u * 80, u * 80), g.restore());
    ((g.textAlign = "left"),
      (g.textBaseline = "middle"),
      (g.globalAlpha = a),
      box(g, x - u * 1.8, y - u * 2, u * 0.5, u * (cast === "" ? 12.4 : 18.6) * a, 0, D.c[0]));
    (row(by, y, 2.9),
      cast !== "" &&
        row(
          "with " +
            M.cast
              .replace(/\S+/g, (w) => (w.length > 4 || w === "PAIN" || w === "BIG" || w === "YUMI" ? w[0] + w.slice(1).toLowerCase() : w))
              .replace(/\bLEX\b/, "Lex"),
          y + u * 3.7,
          2,
          0.9,
        ),
      row("\u201c" + M.name + "\u201d", y + u * (cast === "" ? 4.6 : 7.6), 2.9),
      row(album, y + u * (cast === "" ? 8.6 : 11.4), 2, 0.9),
      row(label, y + u * 14.4, 2, 0.75),
      (g.globalAlpha = 1));
  };

  // ----- the song's title, full screen
  G.slam = (d = 1.7) => {
    ((slam = { t0: sm, d }), (cool.logo = sm), root.classList.add("gslam"));
    after(150, () => (hit(0.18), S.flash && S.flash(0.18), (X.cheer = 1), Finds.add("v_" + M.id, S.stats)));
  };
  const drawSlam = (g) => {
    let q = sm - slam.t0;
    if (q > slam.d) return ((slam = null), root.classList.remove("gslam"));
    (g.save(), D.logo(g, q, slam.d, seg(q, slam.d - 0.35, slam.d)), g.restore());
  };
  G.card = (i) => {
    let s = D.secs[i];
    s &&
      s.who &&
      (cut = {
        busy: S.lines.some((l) => l.words.some((w) => w.a > T.re - 0.2 && w.a < T.re + 1.5)),
        t0: sm,
        who: s.who,
        tag: s.tag || "",
        a: s.a,
        b: s.b,
        icon: s.icon || "star",
      });
  };

  // ----- words
  const sung = (w, el) => {
    let m = D.map[w];
    if (!m) return !1;
    let [key, move, o = {}] = m,
      b = rect(el),
      id = key + (move || "");
    G.seen && G.seen(id, w);
    if (key === "logo") return (ready("logo", o.every || 14) ? G.slam(o.d) : hit(0.09), !0);
    if (!ready(id, o.every || 0.8)) return (hit(0.05), !0);
    o.wc && cls(el, o.wc, 1600);
    try {
      D.fx && D.fx[key] ? D.fx[key](el, b, w) : Fx[key] ? Fx[key](el, b, w) : (hit(0.045), Do[move || "pop"](key, b, { ...o, el }));
    } catch (e) {
      console.error("video effect: " + e.message);
    }
    return !0;
  };
  G.word = (y, el) => {
    if (!G.on || !D) return !1;
    (n++, kick < 0.02 && (kick = 0.02), D.onWord && D.onWord(bareWord(y.s), el));
    return sung(bareWord(y.s), el);
  };
  G.debug = (w) => {
    cool = {};
    if (w === "logo") return G.slam();
    let el = nowEl() || root.querySelector(".cam .w");
    el && sung(w, el);
  };
  G.list = () => {
    let seen = {};
    return Object.keys(D.map).filter((w) => ((w = D.map[w][0] + D.map[w][1]), !seen[w] && (seen[w] = 1)));
  };
  G.skip = new Set("laser sunrise skyline mountain crowd disco hypno hyper rainbow smile reel planet flood constel".split(" "));

  // ----- when each part starts, in this version of the song
  const loadTimes = () => {
    let same = Math.abs(S.dur - M.len) < 2 || (D.plan && !/sped|speed|slow|nightcore/i.test((S.meta || {}).track || "")),
      q = S.dur > 45 && !same ? S.dur / M.len : 1,
      sung = S.lines.filter((l) => l.words.length),
      plain = !!(window.__plain && window.__plain.on),
      // some songs plan their parts by what is sung
      own = D.plan && !plain && D.plan(sung, S.dur || M.len);
    G.q = q;
    if (own) {
      let old = D.secs.map((s) => s.id).join();
      D.secs = own;
      own.map((s) => s.id).join() === old || ((G.sec = -1), (wipe = null));
    }
    times = D.secs.map((s) => s.at * (own ? 1 : q));
    // lyrics without timing: every line is in the right order, so walk down the sheet and take the first match after the last one
    let from = 0;
    plain &&
      D.secs.forEach((s, i) => {
        if (!s.on || !i) return;
        let j = sung.findIndex((l, k) => k >= from && s.on.test(l.text || ""));
        j >= 0 && ((times[i] = sung[j].t - 0.08), (from = j + 1));
      });
    plain ||
      D.secs.forEach((s, i) => {
        if (!s.on || !i) return;
        let best = null;
        sung.forEach(
          (l) =>
            s.on.test(l.text || l.words.map((w) => w.s).join(" ")) &&
            (!best || Math.abs(l.t - times[i]) < Math.abs(best.t - times[i])) &&
            (best = l),
        );
        best && Math.abs(best.t - times[i]) < 12 && (times[i] = best.t - 0.08);
      });
    for (let i = 1; i < times.length; i++) times[i] = Math.max(times[i], times[i - 1] + 1.5);
    try {
      let m = (JSON.parse(localStorage.getItem("lyr_show") || "{}")[M.id] || {})[Math.round(S.dur || 0)];
      m && m.forEach((v, i) => v != null && (times[i] = v));
    } catch {}
    G.beat = null;
    if (!localStorage.getItem(S.tkey) && !window.__showForce) {
      let bpm = M.bpm / q,
        x = 0,
        y = 0;
      plain || sung.forEach((l) => ((x += Math.cos((l.t * bpm * TAU) / 60)), (y += Math.sin((l.t * bpm * TAU) / 60))));
      G.beat = S.beat = { bpm, off: ((Math.atan2(y, x) / TAU) * 60) / bpm, r: 1 };
    }
    // room for a title before the singing starts?
    let first = sung.length ? sung[0].t : 0;
    ((G.first = first), (G.titleAt = first > 4.5 && !plain ? Math.max(1.2, first - 2.6) : null));
  };
  G.next = () => {
    let i = Math.min(D.secs.length - 1, G.sec + 1);
    times[i] = Math.max(0.1, T.re - 0.15);
    for (let j = i + 1; j < times.length; j++) times[j] = Math.max(times[j], times[j - 1] + 2);
    try {
      let all = JSON.parse(localStorage.getItem("lyr_show") || "{}");
      (((all[M.id] = all[M.id] || {})[Math.round(S.dur || 0)] = times), localStorage.setItem("lyr_show", JSON.stringify(all)));
    } catch {}
  };
  G.load = (id) => {
    ((M = D2.find((d) => d.id === id)), (D = Songs[id]()), (F = D.font), (st = D.st), (D.c = [D.secs[0].a, D.secs[0].b]));
    let map = {};
    [Common, D.words].forEach((L) => L.forEach(([ws, key, move, o]) => ws.split(" ").forEach((w) => (map[w] = [key, move || "", o]))));
    ((D.map = map), (G.label = M.name), (G.id = id));
  };
  G.start = () => {
    ((G.on = !0),
      (n = 0),
      (items = []),
      (cool = {}),
      (mem = {}),
      (G.sec = -1),
      (cut = slam = wipe = glide = null),
      (G.lines = null),
      (bo = null),
      (kick = 0),
      (prevRe = 0),
      (tone = {}));
    (root.classList.add("show", "sh-" + M.id), root.classList.toggle("shpx", !!D.px), (window.__songOwn = !0));
    root.style.setProperty("--sf", D.font);
  };
  G.stop = () => {
    if (!G.on) return;
    ((G.on = !1),
      root.classList.remove("show", "shpx", "gslam", "sh-" + M.id),
      (window.__songOwn = !1),
      D.secs.forEach((s) => root.classList.remove("p-" + s.id)));
    [bk, fg].forEach((c) => c && ((c.style.opacity = 0), (c.width = c.height = 2)));
    (["--g1", "--g2", "--gk", "--sf"].forEach((v) => root.style.removeProperty(v)), (tone = {}));
  };
  const paint = (g, q) => {
    g.save();
    try {
      q.draw(g, (sm - q.t0) / q.d, sm - q.t0, q);
    } catch (e) {
      ((q.d = 0), console.error("video effect: " + e.message));
    }
    g.restore();
  };
  const size = (c) => {
    let q = D.px ? 1 / Math.max(1, Math.round(innerHeight / D.px)) : Gfx.cv(),
      w = Math.round(innerWidth * q),
      h = Math.round(innerHeight * q);
    (c.width !== w || c.height !== h) && ((c.width = w), (c.height = h));
    let g = c.getContext("2d");
    (g.setTransform(q, 0, 0, q, 0, 0),
      g.clearRect(0, 0, innerWidth, innerHeight),
      (g.globalAlpha = 1),
      (g.globalCompositeOperation = "source-over"),
      (g.imageSmoothingEnabled = !D.px));
    return g;
  };
  // the camera: a list of framings per section. It glides to the next one every few beats and never stops drifting
  const Shots = [
    [1.06, 1.12, 0, 0, 0],
    [1.24, 1.3, -0.08, 0.05, -0.014],
    [1.12, 1.06, 0, 0.02, 0.01],
    [1.3, 1.24, 0.09, -0.03, 0.016],
  ];
  const camera = (s) => {
    // [zoom from, zoom to, x, y, tilt]
    let L = s.cam || D.cam || Shots,
      per = s.per || D.per || 16,
      b = Math.max(0, bt - (G.secBt || 0)),
      i = Math.floor(b / per),
      p = (b / per) % 1,
      A = L[i % L.length],
      B = L[(i + L.length - 1) % L.length],
      e = i ? eIO(Math.min(1, (p * per) / 3)) : 1,
      z = mix(B[1], mix(A[0], A[1], p), e) + kick * 0.25,
      a = mix(B[4], A[4], e),
      x = mix(B[2], A[2], e) + Math.sin(sm * 0.31) * 0.006,
      y = mix(B[3], A[3], e) + Math.cos(sm * 0.27) * 0.006,
      need = Math.max(1.02, 1 + Math.abs(a) * 1.9);
    z = Math.max(z, need);
    let room = (z / need - 1) / 2 / z + 0.004;
    return [z, a, Math.max(-room, Math.min(room, x)), Math.max(-room, Math.min(room, y))];
  };
  const scene = (g, i, own) => {
    let s = D.secs[i];
    g.save();
    if (!D.still) {
      let [z, a, x, y] = camera(s);
      (g.translate(W / 2, H / 2), g.rotate(a), g.scale(z, z), g.translate(-W / 2 - x * W, -H / 2 - y * H));
    }
    let a = q0,
      b = k0;
    own || ((q0 = sm - (G.oldAt || 0)), (k0 = 1));
    try {
      D.scene[s.scene || s.id](g, s);
    } catch (e) {
      mem.err || ((mem.err = 1), console.error("video scene " + M.id + "/" + s.id + ": " + e.message));
    }
    ((q0 = a), (k0 = b), g.restore());
  };
  G.tick = (tk) => {
    T = tk;
    G.beat && S.beat !== G.beat && !(S.taps && S.taps.length > 3) && (S.beat = G.beat);
    ((W = innerWidth),
      (H = innerHeight),
      (u = H / 100),
      (re = T.re),
      (sm = T.now / 1e3),
      (t = Math.floor(sm * (D.fps || 14)) / (D.fps || 14)));
    if (G.lines !== S.lines || G.dur !== S.dur) {
      let on = G.lines && G.dur === S.dur && Math.abs(re - prevRe) < 2.5 ? G.sec : -1;
      ((G.lines = S.lines), (G.dur = S.dur), loadTimes());
      on >= 0 && (stayOn(times, on, re), (glide = { from: k0, t0: sm, sec: on }));
    }
    root.classList.contains("show") || root.classList.add("show", "sh-" + M.id);
    let art = window.__np && window.__np.art;
    art && (!artImg || artImg._s !== art) && ((artImg = new Image()), (artImg._s = art), (artImg.src = art));
    // count beats at the song's own tempo, lined up with whatever beat the app is hearing
    let bpm = M.bpm / (G.q || 1),
      x = (re * bpm) / 60,
      f = T.bpm / bpm,
      ph = Math.abs(f - 0.5) < 0.04 ? (T.phase * 2) % 1 : T.phase,
      d = ph - (x - Math.floor(x));
    ((d -= Math.round(d)),
      bo == null || Math.abs(re - prevRe) > 2 ? (bo = d) : ((d -= bo), (d -= Math.round(d)), (bo += d * (1 - Math.exp(-T.dt * 5)))));
    bt = Math.max(0, x + bo);
    beat = T.playing ? Math.exp(-(bt % 1) * 5) : 0;
    // where are we?
    let i = 0;
    while (i + 1 < times.length && re >= times[i + 1]) i++;
    G.force != null && (i = Math.min(G.force, D.secs.length - 1));
    let s = D.secs[i];
    if (i !== G.sec) {
      let from = G.sec,
        jumped = Math.abs(re - prevRe) > 2.5;
      ((G.oldAt = G.secAt),
        (G.sec = i),
        (G.secAt = sm),
        (G.secBt = Math.round(bt)),
        (D.c = [s.a, s.b]),
        (G.cols = [s.a, s.b, "#fff4e0"].map((h) => rgb(h).map((v) => v / 255))),
        (G.tint = s.tint || s.a));
      D.secs.forEach((q, j) => root.classList.toggle("p-" + q.id, j === i));
      (root.style.setProperty("--g1", s.a), root.style.setProperty("--g2", s.b), root.style.setProperty("--gk", D.dark));
      if (from >= 0) {
        ((wipe = { from, t0: sm, how: s.wipe || D.wipe || "slash" }), hit(0.1));
        if (!jumped)
          (s.logo ? (G.slam(), after(1720, () => G.card(i))) : G.card(i), s.drop && X.drop && ((X.dropAt = -1e9), X.drop(s.drop)));
      }
      D.onSec && D.onSec(s, i, jumped);
    }
    // some of these alphabets are wide: shrink a line that would leave the frame
    let line = root.querySelector(".cam .shot:not(.out)");
    if (line && line !== G.fitted) {
      G.fitted = line;
      let L = 1e9,
        R = -1e9,
        top = 1e9,
        bot = -1e9;
      line
        .querySelectorAll(".w")
        .forEach(
          (w) => (
            (L = Math.min(L, w.offsetLeft)),
            (R = Math.max(R, w.offsetLeft + w.offsetWidth)),
            (top = Math.min(top, w.offsetTop)),
            (bot = Math.max(bot, w.offsetTop + w.offsetHeight))
          ),
        );
      let k = Math.min((W * (D.wide || 0.8)) / Math.max(1, R - L), (H * 0.7) / Math.max(1, bot - top));
      k < 1 && (line.style.fontSize = parseFloat(getComputedStyle(line).fontSize) * k + "px");
    }
    q0 = sm - (G.secAt || 0);
    k0 = seg(re, times[i], i + 1 < times.length ? times[i + 1] : S.dur || times[i] + 20);
    // the lines moved: whatever travels with the length of this part eases over to its new place
    if (glide)
      glide.sec === i && sm - glide.t0 < 1.6
        ? (k0 = glide.from + (k0 - glide.from) * eIO(seg(sm, glide.t0, glide.t0 + 1.6)))
        : (glide = null);
    if (G.titleAt != null && prevRe < G.titleAt && re >= G.titleAt && re - prevRe < 1)
      (sm - (cool.logo || -99) > 8 && G.slam(2.2), (G.titleAt = null));
    prevRe = re;
    kick *= Math.pow(0.006, T.dt);
    X.kick = Math.max(X.kick || 0, kick * 0.7, (s.bounce || 0.014) * beat);
    G.crowd = sm < (G.crowdUntil || 0) ? 1 : 0;
    D.tick && D.tick(T.dt, s);
    D.stat && S.stats && (S.stats.show = D.stat());

    let g = size(bk);
    bk.style.opacity = 1;
    let k = wipe ? seg(sm - wipe.t0, 0, 0.75) : 1;
    if (k < 1) {
      scene(g, wipe.from, !1);
      g.save();
      Wipe[wipe.how](g, k, () => scene(g, i, !0));
      g.restore();
    } else ((wipe = null), scene(g, i, !0));
    // keep the words readable whatever is behind them
    let v = s.veil == null ? 0.26 : s.veil;
    if (v) {
      let e = g.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, W * 0.46),
        c = D.veil || "#04020a";
      (e.addColorStop(0, rgba(c, v)),
        e.addColorStop(0.6, rgba(c, v * 0.7)),
        e.addColorStop(1, rgba(c, 0)),
        (g.fillStyle = e),
        g.fillRect(0, 0, W, H));
    }
    items = items.filter((q) => sm - q.t0 < q.d);
    items.forEach((q) => q.f || paint(g, q));
    D.under && (g.save(), D.under(g), g.restore());

    g = size(fg);
    fg.style.opacity = 1;
    if (!slam && k === 1 && D.front && D.front[s.id]) {
      g.save();
      try {
        D.front[s.id](g, s);
      } catch (e) {
        mem.ferr || ((mem.ferr = 1), console.error("video front " + M.id + "/" + s.id + ": " + e.message));
      }
      g.restore();
    }
    items.forEach((q) => q.f && paint(g, q));
    slam && drawSlam(g);
    cut && !slam && drawCut(g);
    credits(g);
    D.over && (g.save(), D.over(g), g.restore());
  };
  G.info = () => ({ sec: G.sec, times, beat: bt, id: M && M.id, secs: D && D.secs.map((s) => s.id) });
  return G;
};
