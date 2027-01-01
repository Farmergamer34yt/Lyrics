// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Game: Type along. The words fall towards a row of keys, and each one has to be typed before it is sung
Arcade.put("type", {
  n: "Type along",
  s: "Type every word before it is sung",
  d: "The words of the song fall, and you type them before they reach the line. Begin with any word you see. Capital letters, accents and signs do not matter, and Korean is typed the way it sounds. With a finger or a controller you pick the next letter out of four.",
  goals: [
    ["Type 40 words", (G) => G.typed >= 40],
    ["20 words without a wrong key", (G) => G.clean >= 20],
    ["15 words with time to spare", (G) => G.early >= 15],
    ["40 words a minute", (G) => G.typed >= 20 && Arcade.list.type.speed(G) >= 40],
  ],
  swipe: !1,
  see: [5.4, 4.1, 3.1], // how long a word falls, in seconds
  cps: [2.3, 4, 6.4], // how many letters a second the song may ask for
  SAME: { ß: "s", ø: "o", đ: "d", ð: "d", ł: "l", æ: "a", œ: "o", ı: "i", þ: "t" },
  // what has to be pressed for a letter: no capitals, no accents. "" for a sign that is skipped
  norm(c) {
    c = Finder.plain(c);
    c = this.SAME[c] || c;
    return /^[a-z0-9\u0370-\u03ff\u0400-\u04ff]$/.test(c) ? c : "";
  },
  // a word as something that can be typed, or null (Chinese, Thai ... need more than one key for a sign)
  make(s) {
    let sub = "";
    if (/[\uac00-\ud7a3]/.test(s)) ((sub = s), (s = romanize(s).toLowerCase()));
    let show = [...s],
      keys = show.map((c) => this.norm(c));
    if (show.some((c, i) => !keys[i] && /[\p{L}\p{N}]/u.test(c))) return null;
    return keys.some(Boolean) ? { show, keys, sub, n: keys.filter(Boolean).length } : null;
  },
  start(G) {
    Object.assign(G, {
      things: [],
      bits: [],
      plan: [],
      at: 0,
      cur: null,
      last: null,
      typed: 0,
      clean: 0,
      early: 0,
      typos: 0,
      letters: 0,
      busy: 0,
      free: 0,
      shake: 0,
      soft: Touch.is || G.dev === "pad",
    });
    document.fonts && document.fonts.load('60px "Lilita One"', "Ag").catch(() => {});
    G.first = performance.now();
  },
  preview(G) {
    let w = (s, x, t, c, i = 0) => Object.assign(this.make(s), { x, t: 40 + t, c, i, born: 38, w: {} });
    Object.assign(G, { u: G.u * 1.3, still: 1, soft: !1 });
    G.things = [w("midnight", 0.5, 1.5, 0, 4), w("river", 0.2, 2.8, 1), w("gold", 0.8, 3.3, 2)];
    G.cur = G.things[0];
  },
  notes(G) {
    let cps = this.cps[G.level] * (G.soft ? 0.5 : 1) * (G.fast ? 1.25 : 1),
      out = [];
    G.none = G.words.length > 0;
    G.words.forEach((w) => {
      let m = this.make(w.s);
      if (!m) return;
      G.none = !1;
      if (w.t < G.t + 1 || w.up || (m.n < 2 && !w.key)) return;
      let l = out[out.length - 1],
        need = m.n / cps + 0.2;
      if (!l || w.t - l.w.t >= need) out.push({ w, m });
      // a better word than the one before it, when there is time for it
      else if ((w.key && !l.w.key) || (m.n > l.m.n + 2 && !l.w.key)) {
        let b = out[out.length - 2];
        if (!b || w.t - b.w.t >= need) out[out.length - 1] = { w, m };
      }
    });
    G.plan = out;
    G.at = 0;
  },
  speed: (G) => (G.busy > 3 ? Math.round(G.letters / 5 / (G.busy / 60)) : 0),
  // which one comes next: the one that is begun, or the one that is due first
  next: (G) => G.cur || G.things.filter((o) => !o.gone).sort((a, b) => a.t - b.t)[0] || null,
  // four letters to pick from, for fingers and controllers. They stay the same until one is picked
  four(G, o) {
    while (o.i < o.keys.length && !o.keys[o.i]) o.i++;
    let id = o.t + "|" + o.i;
    if (G.fourOf === id) return G.fourIs;
    let r = Arcade.rnd(G, o.t + o.i * 0.37),
      want = o.keys[o.i],
      from = /[\u0400-\u04ff]/.test(want) ? "аеиостнрвлкм" : /[\u0370-\u03ff]/.test(want) ? "αειοστνρλκμπ" : /\d/.test(want) ? "0123456789" : "aeiosrtnlhdmcu",
      l = [want];
    while (l.length < 4) {
      let c = from[Math.floor(r() * from.length)];
      l.includes(c) || l.push(c);
    }
    for (let i = 3; i > 0; i--) {
      let j = Math.floor(r() * (i + 1));
      [l[i], l[j]] = [l[j], l[i]];
    }
    G.fourOf = id;
    return (G.fourIs = l);
  },
  // a key with a letter on it was pressed
  letter(G, c) {
    c = this.norm(c);
    if (!c) return;
    let open = G.things.filter((o) => !o.gone).sort((a, b) => a.t - b.t),
      ready = (o) => {
        while (o.i < o.keys.length && !o.keys[o.i]) o.i++;
        return o.keys[o.i] === c;
      },
      o = G.cur ? (ready(G.cur) ? G.cur : null) : open.find(ready);
    if (!o) {
      if (!open.length) return;
      (G.cur || open[0]).dirty = 1;
      G.typos++;
      G.shake = 1;
      G.level && !G.has("shield") && (G.energy = Math.max(0.02, G.energy - 0.012 * G.level));
      return;
    }
    if (!G.cur) ((G.cur = o), (o.from = Math.max(o.born, G.free)));
    o.i++;
    G.letters++;
    G.score += 3 * G.multi();
    G.press = { c, t: G.t };
    while (o.i < o.keys.length && !o.keys[o.i]) o.i++;
    // (a magnet writes the rest of a word by itself)
    if (o.i >= o.keys.length || (G.has("magnet") && o.i > 1)) this.done(G, o);
  },
  done(G, o) {
    let left = (o.t - G.t) / (o.t - o.born),
      early = left > 0.4,
      rush = window.__lyr && window.__lyr.chorus ? 1.5 : 1,
      pts = G.gain((45 + 14 * o.n) * (o.w.key ? 1.5 : 1) * (o.dirty ? 1 : 1.3) * (early ? 1.2 : 1) * rush, 0.03);
    o.gone = 1;
    o.w.got = 1;
    G.typed++;
    o.dirty || G.clean++;
    early && G.early++;
    G.busy += Math.max(0.15, G.t - (o.from || o.born));
    G.free = G.t;
    G.cur = null;
    G.last = { o, t: G.t };
    G.rumble(0.3, 45);
    o.gift && G.give(o.gift);
    let [x, y] = this.place(G, o);
    G.bits.push({ tx: "+" + pts, x, y: y - G.u * 5, vy: -G.u * 8, life: 0.8, col: o.dirty ? "#fff3e2" : "#ffe27a" });
    for (let i = 0; i < (Gfx.v.game ? 16 : 8); i++) {
      let a = Math.random() * 6.2832,
        v = G.u * (14 + Math.random() * 40);
      G.bits.push({
        x: x + (Math.random() - 0.5) * G.u * o.n * 3,
        y,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v,
        r: G.u * (0.35 + Math.random() * 0.7),
        life: 0.35 + Math.random() * 0.35,
        col: i % 4 ? G.cols[o.c] : "#fff",
      });
    }
  },
  typed(G, c) {
    if (G.soft) ((G.soft = !1), this.again(G));
    this.letter(G, c);
  },
  press(G, w) {
    if (G.dev === "keys") return void (w === "ok" && window.__lyr && window.__lyr.playpause());
    if (!G.soft) ((G.soft = !0), this.again(G));
    let i = { left: 0, up: 1, down: 2, right: 3 }[w],
      o = this.next(G);
    i != null && o && this.pick(G, o, i);
  },
  pick(G, o, i) {
    // (the letter is meant for the word that is shown, not for another one that begins with it)
    if (!G.cur) ((G.cur = o), (o.from = Math.max(o.born, G.free)));
    this.letter(G, this.four(G, o)[i]);
  },
  move(G, p, first) {
    if (!first) return;
    if (p.touch && !G.soft) ((G.soft = !0), this.again(G));
    let o = this.next(G),
      i = Math.floor(((p.x - G.W / 2) / this.wide(G) + 0.5) * 4);
    G.soft && o && p.y > G.H * 0.72 && i >= 0 && i < 4 && this.pick(G, o, i);
  },
  wide: (G) => Math.min(G.W * 0.94, G.u * 92),
  // fingers are slower than ten of them on a keyboard: other words, from here on
  again(G) {
    G.words.forEach((w) => w.t > G.t + 2 && !G.things.some((o) => o.w === w) && (w.up = 0));
    this.notes(G);
  },
  floor: (G) => G.H * 0.68,
  place(G, o) {
    let k = 1 - (o.t - G.t) / (o.t - o.born);
    return [G.W * o.x, G.H * 0.13 + (this.floor(G) - G.H * 0.13) * Math.max(0, k)];
  },
  frame(G, g) {
    let { W, H: Hh, u, t, dt } = G,
      D = this.see[G.level] * (G.soft ? 1.15 : 1) * G.pace,
      playing = G.playing && !G.over,
      floor = this.floor(G),
      font = '"Lilita One", "Bagel Fat One", ui-rounded, system-ui, sans-serif',
      cols = G.cols;
    if (G.jump) ((G.things = []), (G.cur = null), G.words.forEach((w) => (w.up = 0)), this.notes(G));
    // ----- what comes next
    while (playing && G.at < G.plan.length && G.plan[G.at].w.t < t + D) {
      let { w, m } = G.plan[G.at++];
      if (w.t < t + 0.7 || w.up) continue;
      w.up = 1;
      let r = Arcade.rnd(G, w.t * 1.7),
        // three columns, never the same one twice
        col = (G.col = ((G.col ?? 1) + 1 + Math.floor(r() * 2)) % 3);
      G.things.push(
        Object.assign({}, m, {
          w,
          t: w.t + 0.25,
          born: t,
          i: 0,
          x: W < Hh ? 0.5 + (col - 1) * 0.12 : 0.23 + col * 0.27 + (r() - 0.5) * 0.06,
          c: (G.count = (G.count || 0) + 1) % 3,
          gift: G.gift(w.t),
        }),
      );
    }
    // ----- the picture: dark above, a line, and the keys below it
    let v = g.createLinearGradient(0, 0, 0, Hh);
    (v.addColorStop(0, "rgba(9,6,18,.62)"), v.addColorStop(0.6, "rgba(9,6,18,.86)"), v.addColorStop(1, "rgba(5,3,10,.97)"));
    ((g.fillStyle = v), g.fillRect(0, 0, W, Hh));
    let l = g.createLinearGradient(0, 0, W, 0);
    (l.addColorStop(0, Arcade.alpha(cols[0], 0)), l.addColorStop(0.3, cols[0]), l.addColorStop(0.7, cols[1]), l.addColorStop(1, Arcade.alpha(cols[1], 0)));
    ((g.fillStyle = l), (g.globalAlpha = 0.55 + 0.4 * G.beat), g.fillRect(0, floor + u * 4, W, u * 0.5), (g.globalAlpha = 1));
    G.shake = Math.max(0, G.shake - dt * 5);
    let cur = this.next(G),
      kx = W / 2 + (Calm.on ? 0 : Math.sin(t * 70) * G.shake * u * 0.8);
    // a beam from the keys to the word that is being typed
    if (G.cur && !G.cur.gone) {
      let [x, y] = this.place(G, G.cur),
        b = g.createLinearGradient(0, floor + u * 8, 0, y);
      (b.addColorStop(0, Arcade.alpha(cols[G.cur.c], 0.34)), b.addColorStop(1, Arcade.alpha(cols[G.cur.c], 0)));
      ((g.fillStyle = b), g.beginPath(), g.moveTo(W / 2 - u * 15, Hh * 0.76), g.lineTo(W / 2 + u * 15, Hh * 0.76));
      (g.lineTo(x + u * 7, y), g.lineTo(x - u * 7, y), g.closePath(), g.fill());
    }
    // ----- the words
    ((g.textBaseline = "middle"), (g.textAlign = "left"), (g.lineJoin = "round"));
    for (let o of G.things.filter((o) => !o.gone).sort((a, b) => (a === cur) - (b === cur) || b.t - a.t)) {
      let [x, y] = this.place(G, o),
        on = o === cur,
        near = 1 - Math.min(1, Math.max(0, (o.t - t) / (o.t - o.born))),
        size = u * (on ? 7.4 : 5.8);
      g.font = `${size}px ${font}`;
      let ws = o.show.map((c) => g.measureText(c).width),
        all = ws.reduce((a, b) => a + b, 0),
        k = Math.min(1, (W * 0.84) / all);
      g.save();
      g.translate(Math.min(W - (all * k) / 2 - u * 2, Math.max((all * k) / 2 + u * 2, x)), y);
      g.scale(k, k);
      g.globalAlpha = Math.min(1, (t - o.born) * 4) * (on ? 1 : 0.8);
      let at = -all / 2;
      ((g.lineWidth = size * 0.2), (g.strokeStyle = "rgba(10,5,18,.85)"));
      o.show.forEach((c, i) => (g.strokeText(c, at, 0), (at += ws[i])));
      at = -all / 2;
      o.show.forEach((c, i) => {
        g.fillStyle = i < o.i ? cols[o.c] : near > 0.8 ? "#ff8f7a" : o.w.key ? "#ffe27a" : "#fff3e2";
        g.fillText(c, at, 0);
        if (on && i === o.i) g.fillRect(at, size * 0.56, ws[i], size * 0.09);
        at += ws[i];
      });
      if (o.sub)
        ((g.font = `700 ${size * 0.42}px system-ui, sans-serif`),
          (g.textAlign = "center"),
          (g.fillStyle = "#d8cfe0"),
          g.fillText(o.sub, 0, -size * 0.82),
          (g.textAlign = "left"));
      if (o.gift) g.drawImage(Arcade.giftArt(o.gift), all / 2 + u, -u * 4, u * 8, u * 8);
      g.restore();
      // ----- it was sung before it was typed
      if (playing && t > o.t) {
        o.gone = 1;
        o.w.got = -1;
        G.cur === o && (G.cur = null);
        G.free = t;
        G.lose(0.09);
      }
    }
    G.things = G.things.filter((o) => !o.gone);
    // ----- the keys: the word that is next, or four letters to pick from
    let key = (x, y, s, c, col, down, small) => {
      let d = down ? s * 0.03 : s * 0.13;
      ((g.fillStyle = Arcade.mixed(col, 0.62)), g.beginPath(), g.roundRect(x - s / 2, y - s / 2 + s * 0.13, s, s, s * 0.2), g.fill());
      ((g.fillStyle = Arcade.mixed(col, down ? 0.1 : 0.3)), g.beginPath(), g.roundRect(x - s / 2, y - s / 2 + s * 0.13 - d, s, s * 0.94, s * 0.2), g.fill());
      ((g.fillStyle = "#fff"), (g.font = `${s * 0.56}px ${font}`), (g.textAlign = "center"));
      g.fillText(c.toUpperCase(), x, y + s * 0.13 - d);
      small && ((g.font = `700 ${s * 0.2}px system-ui, sans-serif`), g.fillText(small, x + s * 0.34, y - s * 0.3));
      g.textAlign = "left";
    };
    if (cur && !cur.gone) {
      if (G.soft) {
        let w = this.wide(G),
          s = Math.min(w / 4.5, Hh * 0.17);
        this.four(G, cur).forEach((c, i) => key(kx + w * ((i + 0.5) / 4 - 0.5), Hh * 0.85, s, c, cols[i % 3], !1, G.dev === "pad" ? "\u2190\u2191\u2193\u2192"[i] : ""));
      } else {
        let l = cur.show.map((c, i) => [c, i]).filter(([, i]) => cur.keys[i]),
          s = Math.min(u * 9, (W * 0.92) / l.length / 1.12);
        l.forEach(([c, i], j) => {
          g.globalAlpha = i < cur.i ? 0.45 : 1;
          key(kx + (j - (l.length - 1) / 2) * s * 1.12, Hh * 0.83, s, c, cols[cur.c], i < cur.i);
        });
        g.globalAlpha = 1;
      }
    }
    // ----- sparks and points
    G.bits = G.bits.filter((b) => (b.life -= dt) > 0);
    G.bits.forEach((b) => {
      g.globalAlpha = Math.min(1, b.life * 3);
      ((b.x += (b.vx || 0) * dt), (b.y += b.vy * dt));
      g.fillStyle = b.col;
      if (b.tx) ((g.font = `${u * 3.4}px ${font}`), (g.textAlign = "center"), g.fillText(b.tx, b.x, b.y), (g.textAlign = "left"));
      else (g.beginPath(), g.arc(b.x, b.y, b.r * Math.min(1, b.life * 3), 0, 6.2832), g.fill());
    });
    g.globalAlpha = 1;
    G.still || Arcade.line(G, g, Hh * 0.965, 2.9);
    G.tip = G.none
      ? "The words of this song cannot be typed letter by letter. Try another song"
      : G.typed < 2 && G.things.length && performance.now() - G.first < 14000
        ? G.dev === "pad"
          ? "Pick the next letter with the cross"
          : G.soft
            ? "Tap the next letter of the word"
            : "Type the words before they reach the line"
        : "";
  },
  result(G) {
    return [
      ["Words", G.typed],
      ["Words a minute", this.speed(G) || "\u2013"],
      ["Wrong keys", G.typos],
    ];
  },
});
// (the number of a game is its place in this list, and the ones of mods come after it)
Options.party[Arcade.IDS.push("type") - 1] = "Type along";
Club.TODAY.push(["type", "20 words without a wrong key", (G) => G.clean >= 20], ["type", "a combo of 30", (G) => G.best >= 30]);
