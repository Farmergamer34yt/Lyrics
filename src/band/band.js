// The band on stage: who stands where and what they do
// ---------- the band: what plays in the song stands on a stage behind the words and behind the games ----------
var Band = (() => {
  let { man, mixc, TAU } = Figures,
    cv = null,
    g = null,
    W = 0,
    H = 0,
    root = null,
    tag = null,
    cast = [],
    mode = "",
    shown = 0, // how far the lights are up, 0..1
    glow = 0,
    n = 0,
    ph0 = 0,
    nextPlan = 0,
    lastDraw = 0,
    spec = new Array(28).fill(0),
    ringAng = 0,
    drew = false,
    clear = true,
    tagText = "",
    bar = 0.09, // how much of the screen the black bar at the bottom takes
    dance = { on: false, seed: 0, start: 0 },
    // left to right on the stage
    SEAT = {
      piano: 0,
      organ: 0.6,
      synth: 1,
      keys: 1.2,
      harp: 2,
      choir: 2.4,
      violin: 3,
      cello: 4,
      acoustic: 4.4,
      banjo: 4.6,
      electric: 5,
      harmonica: 5.2,
      accordion: 5.4,
      drums: 5.5,
      percussion: 5.8,
      decks: 5.5,
      mallets: 6,
      bass: 6.5,
      winds: 7,
      sax: 8,
      trombone: 9,
      trumpet: 10,
    },
    BACK = { drums: 1, organ: 1, choir: 1, percussion: 1, decks: 1 },
    NAME = {
      piano: "piano",
      organ: "organ",
      synth: "synth",
      keys: "electric piano",
      harp: "harp",
      choir: "choir",
      violin: "violin",
      cello: "cello",
      acoustic: "acoustic guitar",
      banjo: "banjo",
      electric: "electric guitar",
      harmonica: "harmonica",
      accordion: "accordion",
      drums: "drums",
      percussion: "percussion",
      decks: "beats",
      mallets: "vibraphone",
      bass: "bass",
      winds: "flute",
      sax: "saxophone",
      trombone: "trombone",
      trumpet: "trumpet",
    },
    MANY = { violin: "strings", trumpet: "trumpets", trombone: "trombones", sax: "saxophones" },
    // who usually plays this kind of music. Only used while nothing has been heard yet, and never named
    USUAL = {
      hiphop: ["decks", "bass"],
      rnb: ["keys", "bass", "drums"],
      edm: ["decks", "synth"],
      bass: ["decks", "synth"],
      synth: ["synth", "drums", "bass"],
      rock: ["electric", "drums", "bass"],
      metal: ["electric", "drums", "bass"],
      punk: ["electric", "drums", "bass"],
      indie: ["electric", "acoustic", "drums"],
      country: ["acoustic", "violin", "drums"],
      folk: ["acoustic", "banjo", "violin"],
      jazz: ["sax", "trumpet", "piano", "bass", "drums"],
      soul: ["organ", "bass", "trumpet", "drums"],
      latin: ["acoustic", "percussion", "trumpet"],
      reggae: ["electric", "bass", "drums"],
      kpop: ["synth", "drums", "bass"],
      pop: ["synth", "drums", "acoustic"],
      classic: ["violin", "cello", "piano", "winds"],
      lofi: ["keys", "bass", "drums"],
      gospel: ["choir", "organ", "drums"],
      holiday: ["choir", "mallets", "violin"],
      kids: ["mallets", "winds", "acoustic"],
    },
    HAIRS = ["short", "bob", "messy", "tail", "bun", "long", "cap", "short", "hat"],
    rnd = Dancers.rnd,
    put = () => {
      if (cv && cv.isConnected) return true;
      cv = root.querySelector(".bnd5");
      if (!cv) return false;
      g = cv.getContext("2d");
      W = 0;
      return true;
    },
    size = (q) => {
      let k = Gfx.dots(q >= 3 ? Math.min(2, devicePixelRatio || 1) : q === 2 ? 1 : 0.6),
        w = Math.round(innerWidth * k),
        h = Math.round(innerHeight * k);
      if (w !== W || h !== H) {
        // whoever stands there already stays where they are
        let a = W ? w / W : 1,
          b = H ? h / H : 1;
        cast.forEach((c) => c.cx != null && ((c.cx *= a), (c.cy *= b), (c.ch *= b)));
        ((cv.width = W = w), (cv.height = H = h), (nextPlan = 0));
      }
    },
    say = (t) => {
      if (t === tagText) return;
      tagText = t;
      if (!tag || !tag.isConnected) {
        if (!t) return;
        tag = document.createElement("div");
        tag.className = "bnd5-t";
        root.appendChild(tag);
      }
      if (t) ((tag.textContent = t), tag.classList.add("on"));
      else tag.classList.remove("on");
    },
    list = (l) => (l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " and " + l[l.length - 1]);

  // who is on stage: [{ k, n (how many), solo, sure }]
  let lineup = (S, t, most) => {
    let f = window.__instForce;
    if (f)
      return { l: [].concat(f).map((k) => ({ k: { guitar: "electric", strings: "violin", flute: "winds" }[k] || k, s: 1 })), heard: false };
    let h = Ears.at(S, t);
    if (h) {
      let l = h.list.slice(0, most);
      return { l, heard: true, solo: h.solo, big: h.big };
    }
    let u = USUAL[S.gk] || USUAL.pop;
    return { l: u.slice(0, most).map((k) => ({ k, s: 0.4 })), heard: false };
  };

  // everybody gets a place; those who are not needed any more walk off
  let place = (want, split, big) => {
    let one = [],
      genreNow = (window.__lyr || {}).gk;
    want.forEach((m) => {
      let k = m.k,
        c =
          k === "choir"
            ? 3
            : big && (k === "trumpet" || k === "trombone" || k === "sax")
              ? 2
              : k === "violin" && want.some((q) => q.k === "cello")
                ? 2
                : 1;
      for (let i = 0; i < c; i++) one.push({ k, i, s: m.s, solo: m.solo && !i });
    });
    one.sort((a, b) => SEAT[a.k] - SEAT[b.k] || a.i - b.i);
    let base = H * (mode === "game" ? 0.735 : 0.985 - bar),
      tall = H * (mode === "break" ? 0.47 : mode === "game" ? 0.4 : 0.33),
      wid = (m) => Instruments[m.k].w * (m.k === "choir" ? 0.36 : m.i ? 0.62 : 0.86),
      spread = (l, x0, x1) => {
        let sum = l.reduce((a, m) => a + wid(m), 0) * tall,
          room = (x1 - x0) * W,
          q = Math.min(1, Math.max(split ? 0.74 : 0.62, room / Math.max(1, sum))),
          near = Math.min(1, room / Math.max(1, sum * q)), // when it is still too tight they stand closer together
          gap = Math.max(0, room - sum * q) / (l.length + 1),
          x = x0 * W + Math.max(0, (room - sum * q - gap * (l.length + 1)) / 2) + Math.min(gap, W * 0.05 + gap * (split ? 0.2 : 0.75));
        l.forEach((m) => {
          let w = wid(m) * tall * q * near,
            back = BACK[m.k] || (m.i && m.k !== "choir");
          m.x = x + w / 2;
          m.y =
            base - (back ? tall * 0.1 : 0) - (big && m.k === "trombone" ? tall * 0.13 : 0) - (big && m.k === "trumpet" ? tall * 0.26 : 0);
          m.h = tall * q * (back ? 0.88 : 1) * (m.solo ? 1.08 : 1);
          m.step = big && m.k === "trombone" ? 1 : big && m.k === "trumpet" ? 2 : 0;
          m.z = back ? 0 : m.solo ? 2 : 1;
          if (big && (m.k === "trumpet" || m.k === "trombone")) m.z = m.k === "trumpet" ? 0 : 0.5;
          x += w + Math.min(gap, W * 0.05 + gap * (split ? 0.2 : 0.75));
        });
      };
    if (split) {
      let half = one.reduce((a, m) => a + wid(m), 0) / 2,
        acc = 0,
        a = [],
        b = [];
      one.forEach((m) => ((acc += wid(m)), (acc - wid(m) / 2 <= half ? a : b).push(m)));
      if (mode === "game") (spread(a, 0.02, 0.37), spread(b, 0.63, 0.9));
      else (spread(a, 0.01, 0.34), spread(b, 0.66, 0.99));
    } else spread(one, 0.05, 0.95);
    // the old ones keep their looks and move to the new places
    let left = cast.slice();
    cast = one.map((m) => {
      let j = left.findIndex((c) => c.k === m.k && c.i === m.i && !c.dance),
        c = j >= 0 ? left.splice(j, 1)[0] : null,
        id = SEAT[m.k] * 7 + m.i * 3.1 + 1;
      return Object.assign(
        c || {
          a: 0,
          cx: m.x + (m.x < W / 2 ? -1 : 1) * W * 0.05,
          cy: m.y,
          ch: m.h,
          hair: HAIRS[Math.floor(rnd(id) * HAIRS.length)],
          v: m.i + Math.floor(rnd(id + 5) * 4),
          off: rnd(id + 9),
        },
        m.k === "bass" ? { v: ["jazz", "classic", "folk", "country", "holiday", "kids"].includes(genreNow) ? 1 : 0 } : null,
        { k: m.k, i: m.i, s: m.s, step: m.step, solo: m.solo, x: m.x, y: m.y, h: m.h, z: m.z, gone: false },
      );
    });
    left.forEach((c) => ((c.gone = true), cast.push(c)));
  };

  // a dance break: the group instead of a band
  let troupe = (count, split) => {
    let left = cast.filter((c) => !c.dance),
      old = cast.filter((c) => c.dance);
    left.forEach((c) => (c.gone = true));
    let wears = ["wide", "skirt", "short", "coat"],
      kind = Math.floor(rnd(dance.seed + 2) * 3);
    cast = left.concat(
      Array.from({ length: count }, (_, i) =>
        Object.assign(
          old[i] || {
            a: 0,
            hair: ["messy", "long", "short", "tail", "bob", "buns", "messy", "short", "long"][(i + Math.floor(dance.seed * 7)) % 9],
          },
          {
            dance: true,
            i,
            gone: false,
            wear: kind === 0 ? wears[i % 2 ? 0 : 1] : kind === 1 ? (i % 3 ? "wide" : "coat") : i % 2 ? "short" : "skirt",
            split,
          },
        ),
      ),
      old.slice(count).map((c) => ((c.gone = true), c)),
    );
  };

  // what the frame needs for drawing
  let paint = (T, S, q) => {
    let cols = T.cols.map((c) => c.map((v) => Math.min(255, v * 255))),
      hexA = `rgb(${cols[0].map(Math.round)})`,
      hexB = `rgb(${cols[1].map(Math.round)})`,
      lift = mixc(cols[0], [255, 255, 255], 0.35),
      lift2 = mixc(cols[1], [255, 255, 255], 0.35),
      inkc = mixc(mixc(cols[0], cols[1], 0.5), [8, 5, 12], 0.86),
      cloth = mixc(mixc(cols[0], cols[1], 0.3), [14, 9, 20], 0.74),
      lite = q < 2,
      floor = H * (mode === "game" ? 0.735 : 0.985 - bar);
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, W, H);
    clear = false;
    let big = mode === "break" ? glow : 0;
    if (big > 0.02 && q > 1) {
      // light on the stage
      g.globalCompositeOperation = "lighter";
      for (let i = 0; i < (q > 2 ? 4 : 2); i++) {
        let x = W * (q > 2 ? 0.14 + i * 0.24 : 0.25 + i * 0.5),
          a = Math.sin(T.now / 1900 + i * 1.9) * 0.22,
          L = H * 1.02,
          c = i % 2 ? cols[1] : cols[0],
          f = g.createLinearGradient(x, 0, x + Math.sin(a) * L, Math.cos(a) * L);
        f.addColorStop(0, `rgba(${c.map(Math.round)},${(0.26 + 0.12 * T.beat) * big})`);
        f.addColorStop(1, `rgba(${c.map(Math.round)},0)`);
        g.fillStyle = f;
        g.beginPath();
        g.moveTo(x - W * 0.008, 0);
        g.lineTo(x + Math.sin(a - 0.13) * L, Math.cos(a - 0.13) * L);
        g.lineTo(x + Math.sin(a + 0.13) * L, Math.cos(a + 0.13) * L);
        g.lineTo(x + W * 0.008, 0);
        g.fill();
      }
      let f = g.createRadialGradient(W / 2, floor, 0, W / 2, floor, W * 0.5);
      f.addColorStop(0, `rgba(${cols[0].map(Math.round)},${0.34 * big})`);
      f.addColorStop(1, "rgba(0,0,0,0)");
      g.save();
      g.translate(0, floor * 0.72);
      g.scale(1, 0.28);
      g.fillStyle = f;
      g.fillRect(0, 0, W, H * 2.2);
      g.restore();
      g.globalCompositeOperation = "source-over";
    }
    // the stage they stand on, and steps for the rows at the back
    let plate = (x0, x1, y, h, o) => {
      let f = g.createLinearGradient(0, y, 0, y + h);
      f.addColorStop(0, `rgba(${mixc(inkc, cols[0], 0.16)},${o})`);
      f.addColorStop(1, `rgba(${inkc},${mode === "game" ? 0 : o})`);
      g.fillStyle = f;
      g.fillRect(x0, y, x1 - x0, h);
      g.fillStyle = `rgba(${lift},${0.55 * o})`;
      g.fillRect(x0, y, x1 - x0, Math.max(1.5, H * 0.003));
    };
    for (let st of [2, 1]) {
      let l = cast.filter((c) => c.step === st && !c.gone && c.a > 0.2);
      if (!l.length) continue;
      let x0 = Math.min(...l.map((c) => c.cx - c.ch * 0.26)),
        x1 = Math.max(...l.map((c) => c.cx + c.ch * 0.26)),
        y = Math.max(...l.map((c) => c.cy)) + H * 0.004;
      g.globalAlpha = Math.min(1, l[0].a);
      plate(x0, st === 2 ? Math.max(x1, W * 0.97) : x1, y, floor - y + H * 0.02, 1);
      g.globalAlpha = 1;
    }
    if (mode === "game")
      for (let q of [0, 1]) {
        let l = cast.filter((c) => !c.gone && (c.cx > W / 2 ? 1 : 0) === q);
        if (!l.length) continue;
        let x0 = Math.min(...l.map((c) => c.cx - c.ch * 0.3)),
          x1 = Math.max(...l.map((c) => c.cx + c.ch * 0.3));
        plate(q ? x0 : 0, q ? W : x1, floor + H * 0.006, H * 0.09, 0.9);
      }
    let order = cast.slice().sort((a, b) => (a.dance ? a.cz || 0 : a.z || 0) - (b.dance ? b.cz || 0 : b.z || 0));
    for (let c of order) {
      if (c.a < 0.02) continue;
      g.globalAlpha = Math.min(1, c.a);
      let x = c.cx,
        y = c.cy,
        h = c.ch;
      if (!lite) {
        g.fillStyle = "rgba(0,0,0,.34)";
        g.beginPath();
        g.ellipse(x, y, h * (c.dance ? 0.17 : 0.13 + Instruments[c.k].w * 0.32), h * 0.028, 0, 0, TAU);
        g.fill();
      }
      if (c.dance) {
        let slow = T.bpm > 138 ? 0.5 : 1,
          b = (n + T.phase) * slow - dance.start,
          m = Dancers.at(dance.seed, b, c.i, { lag: Math.floor(b / 16) % 3 === 2 ? 0.12 : 0, mirror: Math.floor(b / 16) % 2 === 1 }),
          p = m.p,
          mid = c.i === 0;
        // the last picture of the show: everybody holds a pose and gets their breath back
        if (dance.end)
          ((p = Dancers.get(["end", "fheart", "~up", "peace", "heart", "salute", "~fheart"][c.i % 7]).slice()),
            (p[1] += 0.006 * Math.sin(T.now / 420 + c.i)),
            (p[5] += 0.004 * Math.sin(T.now / 420 + c.i)),
            (p[7] += 0.004 * Math.sin(T.now / 420 + c.i)));
        if (c.mv)
          ((p = p.slice()),
            (p[8] += 0.05 * Math.sin(b * 6.283)),
            (p[9] = -Math.max(0, Math.sin(b * 6.283)) * 0.06),
            (p[11] = -Math.max(0, -Math.sin(b * 6.283)) * 0.06));
        man(
          g,
          {
            x,
            y,
            s: h,
            slim: 1,
            lite,
            hair: c.hair,
            wear: c.wear,
            ink: `rgb(${inkc})`,
            cloth: `rgb(${mid ? mixc(cloth, cols[0], 0.5) : c.i % 2 ? cloth : mixc(cloth, cols[1], 0.22)})`,
            dye: `rgb(${mixc([hexA, hexB][c.i % 2] === hexA ? cols[0] : cols[1], c.i % 3 === 2 ? [255, 255, 255] : [20, 10, 26], c.i % 3 === 2 ? 0.55 : 0.35)})`,
            rim: [`rgb(${lift})`, `rgb(${lift2})`],
          },
          Dancers.pose(p, { wind: Math.sin(b * 3.14) * 0.3, sw: Math.sin(b * 3.14) * 0.03, tilt: p[2] * 0.6 }),
        );
      } else {
        let I = Instruments[c.k];
        if (!I) continue;
        let e = {
            t: T.now / 1000 + c.off * 9,
            n: n + (c.off > 0.5 ? 1 : 0),
            ph: T.phase,
            b: T.beat,
            lv: c.lv || 0,
            a: hexA,
            c: hexB,
            sp: spec,
            v: c.v,
            lite,
          },
          q5 = I.play(e),
          flip = x > W * 0.52 && !q5.whole && !BACK[c.k] && c.k !== "keys" && c.k !== "synth" && c.k !== "mallets" && c.k !== "accordion",
          loc = (fn, j) => {
            if (!fn) return;
            g.save();
            g.translate(x, y);
            g.scale(flip ? -h : h, h);
            fn(g, j);
            g.restore();
          };
        if (q5.whole) {
          loc(q5.whole);
          continue;
        }
        loc(q5.under);
        let j = man(
          g,
          {
            x,
            y,
            s: h,
            flip,
            lite,
            hair: q5.hair || c.hair,
            wear: q5.wear,
            ink: `rgb(${inkc})`,
            cloth: `rgb(${cloth})`,
            rim: [`rgb(${flip ? lift2 : lift})`, `rgb(${flip ? lift : lift2})`],
          },
          q5.pose,
          q5.mid,
        );
        loc(q5.over, j);
      }
    }
    g.globalAlpha = 1;
  };

  // the fans call the name and the title on the beat
  let chant = (T, S) => {
    let [who, what] = crowdOf(),
      w = (who + " " + what)
        .split(/\s+/)
        .filter((x) => x.length < 15)
        .slice(0, 7);
    if (!w.length || !T.playing) return;
    let slow = T.bpm > 138 ? 2 : 1,
      k = Math.floor(n / slow),
      f = slow > 1 ? ((n % 2) + T.phase) / 2 : T.phase,
      i = ((k % (w.length + 1)) + w.length + 1) % (w.length + 1);
    if (i >= w.length) return; // one beat to breathe
    let t = w[i].toUpperCase(),
      c = T.cols[k % 3].map((v) => Math.round(v * 255)),
      h = Math.min(H * 0.15, ((W * 0.5) / Math.max(3, t.length)) * 1.5) * (1.28 - 0.28 * Math.min(1, f * 6));
    g.save();
    g.globalAlpha = Math.max(0, 1 - Math.max(0, f - 0.55) * 2.2) * glow;
    g.translate(W / 2, H * (0.235 + bar * 0.5));
    g.rotate((k % 2 ? -1 : 1) * 0.02);
    ktext(g, t, 0, 0, h, "#fff", { line: `rgb(${c})`, lw: h * 0.13 });
    g.restore();
  };
  let bits = [];
  let party = (T) => {
    // paper and hearts over the last picture
    while (bits.length < (Gfx.v.parts > 1 ? 90 : 46))
      bits.push({
        x: Math.random(),
        y: -Math.random(),
        v: 0.1 + Math.random() * 0.14,
        a: Math.random() * 6,
        s: 0.5 + Math.random(),
        c: bits.length % 3,
        h: bits.length % 5 === 0,
      });
    bits.forEach((b) => {
      b.y += b.v * T.dt;
      b.a += T.dt * (1 + b.s * 2);
      if (b.y > 1.05) ((b.y = -0.05), (b.x = Math.random()));
      let x = (b.x + Math.sin(b.a) * 0.012) * W,
        y = b.y * H,
        r = H * 0.009 * b.s;
      g.fillStyle = `rgb(${T.cols[b.c].map((v) => Math.round(60 + v * 195))})`;
      g.save();
      g.translate(x, y);
      g.rotate(b.a);
      if (b.h) (g.scale(r / 7, r / 7), shape(g, HEART_TALL, "#ff5f97"));
      else (g.scale(1, Math.cos(b.a * 2)), g.fillRect(-r, -r * 0.6, r * 2, r * 1.2));
      g.restore();
    });
  };

  // songs without lyrics: a ring that moves with the music
  let ring = (T, q) => {
    let c = T.cols.map((v) => `rgb(${v.map((k) => Math.round(k * 255))})`),
      x = W / 2,
      y = H * 0.44,
      k = Math.min(W, H) * 0.2,
      b = T.live ? T.live.bass : T.beat * 0.5;
    ringAng += T.dt * (0.12 + b * 0.6);
    g.lineCap = "round";
    g.globalAlpha = 0.85 * shown;
    for (let i = 0; i < (q < 2 ? 56 : 112); i++) {
      let d = i % 56,
        f = spec[Math.floor(d < 28 ? d : 55 - d)] || 0,
        h = ringAng + (i / (q < 2 ? 56 : 112)) * TAU,
        r = k * (1 + b * 0.15);
      g.strokeStyle = c[i % 2];
      g.lineWidth = Math.max(1.5, k * 0.025);
      g.beginPath();
      g.moveTo(x + Math.cos(h) * r, y + Math.sin(h) * r);
      g.lineTo(x + Math.cos(h) * (r + k * 0.9 * f), y + Math.sin(h) * (r + k * 0.9 * f));
      g.stroke();
    }
    g.globalAlpha = 1;
  };

  let api = {
    cast: () => cast,
    mode: () => mode,
    names: () => tagText,
    usual: USUAL,
    NAME,
    reset: () => {
      ((cast = []), (nextPlan = 0), say(""), (dance.seed = 0));
    },
    frame: (S, T, el, quiet) => {
      let q = Gfx.v.band,
        set = S.prefs.band || 0, // 0 in breaks and behind games, 1 all the time, 2 off
        group = S.gk === "kpop" && !window.__instForce && (S.prefs.kdance || 0) !== 1;
      root = el;
      {
        let b = S.prefs.bars ? 0 : Math.max(0, Math.min(0.12, (S.extra || {}).bar || 0));
        Math.abs(b - bar) > 0.012 && ((bar = b), (nextPlan = 0));
      }
      if (T.phase < ph0 - 0.4) n++;
      ph0 = T.phase;
      let brk = !!el.querySelector(".xi .brk"),
        none = !!S.nolyr,
        nx = S.lines[(S.idx || 0) + 1],
        soon = nx && nx.t - T.re < 0.8,
        game = S.prefs.party === 2,
        want =
          !q || set === 2 || quiet || window.__songOwn
            ? ""
            : window.__instForce
              ? game
                ? "game"
                : "break"
              : game
                ? "game"
                : (brk && !soon) || none || (group && S.ending)
                  ? "break"
                  : set === 1 && !S.storyOn && !S.stairs && !S.readable && S.prefs.party !== 1 && S.prefs.party !== 4 && !S.ending
                    ? "back"
                    : "";
      if (S.home) want = "";
      let up = want ? 1 : 0;
      if (want && want !== mode) ((mode = want), (nextPlan = 0));
      let on6 = (want === "break" && !none) || (el.classList.contains("b5on") && !!el.querySelector(".brk"));
      el.classList.contains("b5on") !== on6 && el.classList.toggle("b5on", on6);
      el.classList.contains("b5game") !== game && el.classList.toggle("b5game", game);
      el.classList.contains("b5mute") !== !!S.nolyr && el.classList.toggle("b5mute", !!S.nolyr);
      // the group holds its last pose: the closing card makes room for it
      let pose = !!(group && S.ending && want);
      el.classList.contains("b5end") !== pose && el.classList.toggle("b5end", pose);
      shown += (up - shown) * (1 - Math.exp(-T.dt * (up ? 2.2 : 3.6)));
      glow += ((mode === "break" && up ? 1 : 0) - glow) * (1 - Math.exp(-T.dt * 1.6));
      if (shown < 0.012 && !up) {
        shown = 0;
        if (!clear && g) (g.setTransform(1, 0, 0, 1, 0, 0), g.clearRect(0, 0, W, H), (clear = true));
        if (drew && cv) ((drew = false), (cv.style.opacity = 0));
        cast.length && (cast = []);
        say("");
        return;
      }
      if (!put()) return;
      // the listener's bands, or something that looks like them
      for (let i = 0; i < 28; i++) {
        let v =
          T.live && T.live.spec
            ? T.live.spec[i] || 0
            : 0.34 + 0.3 * Math.sin((T.now / 1000) * (2 + i * 0.37) + i) + 0.3 * T.beat * (i < 6 ? 1 : 0.4);
        spec[i] += (v - spec[i]) * Math.min(1, T.dt * 16);
      }
      dance.end = !!S.ending;
      if (T.now > nextPlan) {
        nextPlan = T.now + 700;
        size(q);
        if (S.sKey !== dance.key)
          ((dance.key = S.sKey), (dance.seed = 1 + (castHash((S.sKey || "x") + "dance") || 0) * 90), (dance.start = 0));
        let kp = group,
          L = lineup(S, T.re, mode === "break" ? (q < 2 ? 3 : q < 3 ? 6 : 8) : q < 2 ? 2 : 4),
          solo = L.solo;
        if (kp) (troupe(mode === "break" ? (q < 2 ? 3 : q < 3 ? 5 : 7) : q < 2 ? 2 : 4, mode !== "break"), say(""));
        else {
          if (cast.some((c) => c.dance && !c.gone)) cast.forEach((c) => c.dance && (c.gone = true));
          L.l.forEach((m) => (m.solo = mode === "break" && solo === m.k));
          place(L.l, mode !== "break", L.big);
          let names = L.l
            .map(
              (m) =>
                (L.big && MANY[m.k]) ||
                (m.k === "violin" && L.l.some((q) => q.k === "cello")
                  ? "strings"
                  : m.k === "cello" && L.l.some((q) => q.k === "violin")
                    ? ""
                    : NAME[m.k]),
            )
            .filter(Boolean);
          say(
            mode === "break" && L.heard && !game && names.length
              ? solo
                ? NAME[solo][0].toUpperCase() + NAME[solo].slice(1) + " solo"
                : (names = list(names.slice(0, 4))) && names[0].toUpperCase() + names.slice(1)
              : "",
          );
        }
      }
      let k = 1 - Math.exp(-T.dt * 2.6),
        slow = T.bpm > 138 ? 0.5 : 1;
      cast.forEach((c) => {
        if (c.dance && !c.gone) {
          let count = cast.filter((m) => m.dance && !m.gone).length,
            p = dance.end
              ? Object.assign({ move: 0 }, { x: Dancers.FORM.v[c.i % 9][0], z: Dancers.FORM.v[c.i % 9][1] })
              : Dancers.spot(dance.seed, (n + T.phase) * slow - dance.start, c.i, count),
            tall = H * (mode === "break" ? 0.5 : mode === "game" ? 0.36 : 0.32),
            base = H * (mode === "game" ? 0.75 : 0.985 - bar),
            x = c.split ? (c.i % 2 ? 0.8 : 0.2) + p.x * 0.05 + (c.i > 1 ? (c.i % 2 ? 0.11 : -0.11) : 0) : 0.5 + p.x * 0.34;
          c.tx = x * W;
          c.cz = c.split ? (c.i > 1 ? 0 : 1) : p.z;
          c.ty = base - (1 - c.cz) * tall * 0.2;
          c.th = tall * (0.78 + 0.22 * c.cz);
          c.mv = p.move && !c.split;
        } else if (!c.dance) ((c.tx = c.x), (c.ty = c.y), (c.th = c.h));
        if (c.cx == null) ((c.cx = c.tx), (c.cy = c.ty), (c.ch = c.th));
        let kk = c.dance ? 1 - Math.exp(-T.dt * 12) : k;
        c.cx += (c.tx - c.cx) * kk;
        c.cy += (c.ty - c.cy) * kk;
        c.ch += (c.th - c.ch) * kk;
        c.a += ((c.gone ? 0 : 1) - c.a) * (1 - Math.exp(-T.dt * (c.gone ? 5 : 3)));
        let L = T.live ? Math.min(1, 0.25 + T.live.level * 0.9) : 0.55 + 0.2 * T.beat;
        c.lv =
          (c.lv || 0) +
          ((T.playing ? L * (c.solo ? 1.25 : 0.55 + 0.5 * Math.min(1, c.s || 0.5)) : 0) - (c.lv || 0)) * Math.min(1, T.dt * 9);
      });
      cast = cast.filter((c) => !c.gone || c.a > 0.02);
      let o = shown * (mode === "break" ? 1 : mode === "game" ? 0.72 : 0.6);
      cv.style.opacity = o.toFixed(3);
      drew = true;
      // on slow computers the band is drawn fifteen times a second
      if (T.now - lastDraw < (q < 2 ? 62 : q < 3 ? 30 : 11)) return;
      lastDraw = T.now;
      size(q);
      paint(T, S, q);
      if (group && mode === "break" && glow > 0.86) dance.end ? party(T) : (S.prefs.chant || 0) !== 1 && !none && chant(T, S);
      none && mode === "break" && !game && ring(T, q);
    },
  };
  // for mods: who can be on stage, what they are called, and who usually plays which kind of music
  api.tables = { seats: SEAT, names: NAME, usual: USUAL };
  api.forget = (k) => {
    cast = cast.filter((c) => c.k !== k);
    (delete Instruments[k], delete SEAT[k], delete NAME[k]);
    nextPlan = 0;
  };
  return api;
})();
var KpopDemo = {
  track: "Candy Moonlight",
  artist: "The demo group",
  dur: 104,
  genre: "K-Pop",
  moods: [
    [0, "party"],
    [22, "euphoric"],
    [45, "fierce"],
    [58, "dreamy"],
    [76, "hyper"],
  ],
  lrc: "[00:06.00]Three, two, one, the lights come down\n[00:09.20]\uc624\ub298 \ubc24 \uc6b0\ub9ac \ub458\uc774 \ub2ec\ube5b \uc544\ub798\n[00:12.60]Heart on fire, turn the music loud\n[00:15.90]\uc2ec\uc7a5\uc774 \ub450\uadfc\ub450\uadfc \ucda4\uc744 \ucdb0\n[00:19.20]\n[00:22.00]Candy stars are falling on the floor\n[00:25.30]\uaf43\uc78e\ucc98\ub7fc \ud769\ub0a0\ub824, give me more\n[00:28.60]Hands up high, we own the night\n[00:31.80]\ube5b\ub098\ub294 \ub108\uc640 \ub098, hold on tight\n[00:35.00]Saranghae, say it one more time\n[00:38.40]\uc0ac\ub791\ud574, everybody cross the line\n[00:41.80]\n[00:45.00]Queen of the city, crown on my head\n[00:47.40]\ud638\ub791\uc774 \ub208\ube5b, run instead\n[00:49.80]\uc704\ud5d8\ud574, danger, step to the side\n[00:52.20]Boom boom boom, enjoy the ride\n[00:55.00]\n[00:59.00]Rain on the window, \ub208\ubb3c\uc774 \ud758\ub7ec\n[01:02.60]\uc6b0\uc0b0 \ud558\ub098\ub85c \ub458\uc774 \uac78\uc5b4\n[01:06.20]Every photo smiles at me\n[01:09.60]\ucd94\uc5b5\uc740 \ubcc4\uc774 \ub418\uc5c8\uc9c0\n[01:13.00]\n[01:16.60]Candy stars are falling on the floor\n[01:19.80]\uaf43\uc78e\ucc98\ub7fc \ud769\ub0a0\ub824, give me more\n[01:23.00]Hands up high, we own the night\n[01:26.20]\ube5b\ub098\ub294 \ub108\uc640 \ub098, hold on tight\n[01:29.40]Saranghae, say it one more time\n[01:32.80]\uc0ac\ub791\ud574, everybody cross the line\n[01:36.40]",
};
{
  let e = document.createElement("style");
  e.textContent = include("styles/band.css");
  (document.head || document.documentElement).appendChild(e);
}
