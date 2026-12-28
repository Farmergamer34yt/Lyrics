// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Small drawings the action games share: a word made of solid letters, a note, a bomb, paint, a blast, the line that is sung
Object.assign(Arcade, {
  // random numbers that come out the same for the same second of the same song
  rnd(G, x) {
    let h = castHash(G.key + "|" + x.toFixed(2)) * 4294967296;
    return () => (h = (h * 16807 + 11) % 2147483647) / 2147483647;
  },
  // a word as a picture. `q` is how much sharper it is than the screen
  sprite(G, s, col, size) {
    let q = Math.min(2, Math.max(1, devicePixelRatio || 1)),
      u = G.u * q,
      px = size ? size * q : Math.min(16, 100 / (s.length + 2.4)) * u,
      font = `${px}px "Lilita One", "Bagel Fat One", ui-rounded, "Arial Rounded MT Bold", system-ui, sans-serif`,
      key = [s, col, Math.round(px), document.fonts && document.fonts.check('20px "Lilita One"')].join("|");
    Arcade.sprites = Arcade.sprites || new Map();
    let c = Arcade.sprites.get(key);
    if (c) return c;
    c = document.createElement("canvas");
    let g = c.getContext("2d");
    g.font = font;
    let w = g.measureText(s).width,
      d = px * 0.11;
    c.width = Math.ceil(w + px * 0.7);
    c.height = Math.ceil(px * 1.55);
    c.q = q;
    ((g.font = font), (g.textAlign = "center"), (g.textBaseline = "middle"), (g.lineJoin = "round"));
    let x = c.width / 2,
      y = c.height / 2 - d * 0.35,
      [r1, g1, b1] = Arcade.rgb(col),
      mixC = (k, to) => `rgb(${[r1, g1, b1].map((v) => Math.round(v + (to - v) * k)).join(",")})`;
    // the depth of the letters, then their face with light from above
    ((g.lineWidth = px * 0.17), (g.strokeStyle = "rgba(14,7,24,.92)"));
    (g.strokeText(s, x, y), g.strokeText(s, x, y + d));
    g.fillStyle = mixC(0.52, 10);
    for (let i = Math.ceil(d); i > 0; i -= Math.max(1, d / 7)) g.fillText(s, x, y + i);
    let f = g.createLinearGradient(0, y - px * 0.42, 0, y + px * 0.42);
    (f.addColorStop(0, mixC(0.62, 255)), f.addColorStop(0.46, mixC(0.12, 255)), f.addColorStop(0.5, col), f.addColorStop(1, mixC(0.2, 20)));
    ((g.fillStyle = f), g.fillText(s, x, y));
    Arcade.sprites.size > 220 && Arcade.sprites.clear();
    Arcade.sprites.set(key, c);
    return c;
  },
  alpha: (c, a) => `rgba(${Arcade.rgb(c).join(",")},${a})`,
  rgb(c) {
    let m = /^#(..)(..)(..)$/.exec(c);
    return m ? m.slice(1).map((x) => parseInt(x, 16)) : (c.match(/\d+(\.\d+)?/g) || [255, 255, 255]).slice(0, 3).map(Number);
  },
  noteArt(G) {
    let q = Math.min(2, Math.max(1, devicePixelRatio || 1)),
      s = Math.round(G.u * 11 * q);
    let l = Arcade.look_ || (Arcade.look_ = Arcade.look()),
      body = l.thing ? Solid.LIST.findIndex((q) => q[0] === l.thing) : -1;
    if (body >= 0) return Solid.get(body, G.t / 4, "#ffc22e"); // something with a body, and it turns
    if (Arcade.note_ && Arcade.note_.width === s) return Arcade.note_;
    let c = document.createElement("canvas"),
      g = c.getContext("2d"),
      u = s / 100;
    ((c.width = c.height = s), (c.q = q));
    let gl = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    (gl.addColorStop(0, "rgba(255,226,122,.55)"), gl.addColorStop(1, "rgba(255,194,46,0)"), (g.fillStyle = gl), g.fillRect(0, 0, s, s));
    let path = () => {
      g.beginPath();
      (g.ellipse(33 * u, 70 * u, 14 * u, 11 * u, -0.35, 0, 6.2832), g.ellipse(70 * u, 62 * u, 14 * u, 11 * u, -0.35, 0, 6.2832));
      (g.moveTo(41 * u, 70 * u),
        g.lineTo(41 * u, 28 * u),
        g.lineTo(84 * u, 18 * u),
        g.lineTo(84 * u, 62 * u),
        g.lineTo(77 * u, 62 * u),
        g.lineTo(77 * u, 34 * u),
        g.lineTo(48 * u, 41 * u),
        g.lineTo(48 * u, 70 * u),
        g.closePath());
    };
    ((g.lineJoin = "round"), (g.lineWidth = 9 * u), (g.strokeStyle = "rgba(40,18,0,.85)"));
    (path(), g.stroke());
    let f = g.createLinearGradient(0, 18 * u, 0, 82 * u);
    (f.addColorStop(0, "#fff6cf"), f.addColorStop(0.5, "#ffd34d"), f.addColorStop(1, "#ff9d1f"), (g.fillStyle = f), g.fill());
    return (Arcade.note_ = c);
  },
  // three numbers from 0 to 1 that never change, for stars and houses
  fixed(i) {
    let all = (Arcade.fixed_ = Arcade.fixed_ || []);
    return (all[i] = all[i] || [1, 2, 3].map((k) => ((v) => v - Math.floor(v))(Math.sin((i + 1) * 12.9898 * k + k * 78.233) * 43758.5453)));
  },
  // a color, darker: k 1 is black
  mixed(col, k) {
    let [r, g, b] = Arcade.rgb(col);
    return `rgb(${Math.round(r * (1 - k) + 14 * k)},${Math.round(g * (1 - k) + 8 * k)},${Math.round(b * (1 - k) + 26 * k)})`;
  },
  // an extra: a bubble with a sign in it. r: half its size
  giftArt(k) {
    let all = (Arcade.gift_ = Arcade.gift_ || {});
    if (all[k]) return all[k];
    let c = (all[k] = document.createElement("canvas")),
      g = c.getContext("2d"),
      col = Arcade.GIFT[k][1];
    c.width = c.height = 200;
    g.translate(100, 100);
    let gl = g.createRadialGradient(0, 0, 50, 0, 0, 98);
    (gl.addColorStop(0, Arcade.alpha(col, 0.55)),
      gl.addColorStop(1, Arcade.alpha(col, 0)),
      (g.fillStyle = gl),
      g.fillRect(-100, -100, 200, 200));
    let f = g.createRadialGradient(-22, -28, 6, 0, 0, 66);
    (f.addColorStop(0, "#fff"), f.addColorStop(0.35, Arcade.alpha(col, 1)), f.addColorStop(1, "#241636"));
    ((g.fillStyle = f), g.beginPath(), g.arc(0, 0, 64, 0, 6.2832), g.fill(), (g.lineWidth = 6), (g.strokeStyle = "#fff"), g.stroke());
    ((g.fillStyle = g.strokeStyle = "#1a0d1c"), (g.lineCap = g.lineJoin = "round"));
    if (k === "double")
      ((g.font = '900 58px "Lilita One", system-ui, sans-serif'),
        (g.textAlign = "center"),
        (g.textBaseline = "middle"),
        g.fillText("2\u00d7", 0, 4));
    else if (k === "shield")
      (g.beginPath(),
        g.moveTo(0, -36),
        g.quadraticCurveTo(16, -24, 32, -24),
        g.quadraticCurveTo(34, 18, 0, 38),
        g.quadraticCurveTo(-34, 18, -32, -24),
        g.quadraticCurveTo(-16, -24, 0, -36),
        g.fill());
    else if (k === "magnet")
      ((g.lineWidth = 17),
        (g.lineCap = "butt"),
        g.beginPath(),
        g.moveTo(-22, -30),
        g.lineTo(-22, 4),
        g.arc(0, 4, 22, 3.1416, 0, !0),
        g.lineTo(22, -30),
        g.stroke(),
        (g.fillStyle = "#fff"),
        g.fillRect(-31, -32, 18, 13),
        g.fillRect(13, -32, 18, 13));
    else (g.beginPath(), g.moveTo(0, 34), g.bezierCurveTo(-62, -8, -26, -46, 0, -18), g.bezierCurveTo(26, -46, 62, -8, 0, 34), g.fill());
    return c;
  },
  bomb(g, r, t) {
    // a black ball with a burning fuse
    let l = 0.75 + 0.25 * Math.sin(t * 12);
    g.save();
    let gl = g.createRadialGradient(0, 0, r * 0.7, 0, 0, r * 1.9);
    (gl.addColorStop(0, `rgba(255,70,40,${0.5 * l})`),
      gl.addColorStop(1, "rgba(255,70,40,0)"),
      (g.fillStyle = gl),
      g.fillRect(-r * 2, -r * 2, r * 4, r * 4));
    g.rotate(Math.sin(t * 2.4) * 0.3);
    ((g.fillStyle = "#33273f"), g.beginPath(), g.roundRect(-r * 0.27, -r * 1.2, r * 0.54, r * 0.45, r * 0.1), g.fill());
    let f = g.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.05, 0, 0, r);
    (f.addColorStop(0, "#7c6a92"),
      f.addColorStop(0.25, "#362a45"),
      f.addColorStop(1, "#0d0815"),
      (g.fillStyle = f),
      g.beginPath(),
      g.arc(0, 0, r, 0, 6.2832),
      g.fill());
    ((g.strokeStyle = "#ff5a3c"), (g.lineWidth = r * 0.09), g.stroke());
    // two crossed bars: hands off
    ((g.lineWidth = r * 0.2), (g.lineCap = "round"), (g.strokeStyle = "#ff5a3c"));
    (g.beginPath(),
      g.moveTo(-r * 0.34, -r * 0.34),
      g.lineTo(r * 0.34, r * 0.34),
      g.moveTo(r * 0.34, -r * 0.34),
      g.lineTo(-r * 0.34, r * 0.34),
      g.stroke());
    ((g.strokeStyle = "#c9a37a"),
      (g.lineWidth = r * 0.11),
      g.beginPath(),
      g.moveTo(0, -r * 1.2),
      g.quadraticCurveTo(r * 0.1, -r * 1.65, r * 0.5, -r * 1.6),
      g.stroke());
    g.translate(r * 0.5, -r * 1.6);
    for (let i = 0; i < 7; i++) {
      let a = i * 0.9 + t * 9,
        n = r * (0.22 + 0.2 * Math.abs(Math.sin(t * 23 + i * 2)));
      ((g.strokeStyle = i % 2 ? "#ffd34d" : "#fff3c4"),
        (g.lineWidth = r * 0.06),
        g.beginPath(),
        g.moveTo(0, 0),
        g.lineTo(Math.cos(a) * n, Math.sin(a) * n),
        g.stroke());
    }
    g.restore();
  },
  splat(g, x, y, r, seed, a = 0) {
    let n = 13,
      R = (i) => {
        let v = Math.sin((i + 1) * 91.7 + seed * 13.3) * 43758.5453;
        return v - Math.floor(v);
      },
      at = (i, k) => [Math.cos((i / n) * 6.2832) * r * k, Math.sin((i / n) * 6.2832) * r * k];
    g.save();
    (g.translate(x, y), g.rotate(a), g.scale(1.5, 0.85));
    (g.beginPath(), g.moveTo(...at(0, 0.62 + R(0) * 0.5)));
    for (let i = 1; i <= n; i++) g.quadraticCurveTo(...at(i - 0.5, 0.42 + R(i + 40) * 0.16), ...at(i, 0.62 + R(i % n) * 0.5));
    g.fill();
    for (let i = 0; i < 6; i++) {
      let f = R(i + 70) * 6.2832,
        d = r * (1.05 + R(i + 80) * 0.7);
      (g.beginPath(), g.arc(Math.cos(f) * d, Math.sin(f) * d, r * (0.04 + R(i + 90) * 0.09), 0, 6.2832), g.fill());
    }
    g.restore();
  },
  blast(g, x, y, r, k) {
    let e = 1 - (1 - k) ** 3;
    g.save();
    g.translate(x, y);
    for (let [c, a, b] of [
      ["#ff5a1f", 1, 0.9],
      ["#ffb02e", 0.72, 0.75],
      ["#fff3c4", 0.42, 0.55],
    ]) {
      ((g.globalAlpha = Math.max(0, 1 - k / b)), (g.fillStyle = c), g.beginPath());
      for (let i = 0; i <= 22; i++) {
        let an = (i / 22) * 6.2832,
          d = r * a * e * (i % 2 ? 0.66 : 1);
        i ? g.lineTo(Math.cos(an) * d, Math.sin(an) * d) : g.moveTo(Math.cos(an) * d, Math.sin(an) * d);
      }
      g.fill();
    }
    ((g.globalAlpha = 1 - k),
      (g.strokeStyle = "#fff"),
      (g.lineWidth = r * 0.05 * (1 - k)),
      g.beginPath(),
      g.arc(0, 0, r * 1.5 * e, 0, 6.2832),
      g.stroke());
    g.restore();
  },
  // the line that is sung, small: words that were caught shine, missed ones stay gray
  line(G, g, y, size = 3.3) {
    let u = G.u,
      l = G.words,
      i = l.findIndex((w) => w.end > G.t - 0.2);
    if (i < 0 || l[i].t > G.t + 3.5) return;
    let ln = l[i].line,
      part = l.filter((w) => w.line === ln && Math.abs(w.t - l[i].t) < 14).slice(0, 18);
    g.save();
    g.font = `700 ${u * size}px ui-rounded, "SF Pro Rounded", -apple-system, "Segoe UI", system-ui, sans-serif`;
    let wide = part.map((w) => (w._w && w._wu === u ? w._w : ((w._wu = u), (w._w = g.measureText(w.s).width)))),
      gap = u * size * 0.32,
      all = wide.reduce((a, b) => a + b + gap, -gap),
      k = Math.min(1, (G.W * 0.9) / all),
      x = G.W / 2 - (all * k) / 2;
    ((g.textAlign = "left"),
      (g.textBaseline = "middle"),
      (g.lineJoin = "round"),
      (g.lineWidth = u * 0.7),
      (g.strokeStyle = "rgba(8,4,16,.75)"));
    (g.translate(x, y), g.scale(k, k));
    x = 0;
    part.forEach((w, j) => {
      let on = w.t <= G.t;
      g.globalAlpha = w.got === -1 ? 0.35 : on || w.got > 0 ? 1 : 0.55;
      g.strokeText(w.s, x, 0);
      g.fillStyle = w.got > 0 ? "#ffe27a" : on ? "#fff3e2" : "#d8cfe0";
      (g.fillText(w.s, x, 0), (x += wide[j] + gap));
    });
    g.restore();
  },
});
