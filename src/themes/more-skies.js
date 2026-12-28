// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Themes: Skywriting, Beach, Paper lanterns, Space, Sheet music
Ways.put("sky", {
  come: "zoom",
  n: "Skywriting",
  d: "A little plane writes the line into the blue with white smoke",
  full: 1,
  need: ["", "LX Script,Caveat"],
  tag: {
    g: "pop indie folk country soul reggae",
    m: "summer uplifting euphoric romantic sweet dreamy serene",
    e: [0.05, 0.8],
    no: "metal bass",
    w: 0.7,
    say: "sky skies fly flying cloud clouds blue plane wings above heaven air breeze",
  },
  make(o) {
    let txt = H("div.tx6"),
      plane = H("i.pl6", {
        html: svgBox(
          40,
          20,
          '<path d="M2 11c6-4 20-5 30-3 4 .800 5 3 4 4-8 3-24 3-31 1Z" fill="#e23d3d"/><path d="M12 9 7 2h4l9 7Z" fill="#fff"/><path d="M15 12 9 19h5l9-7Z" fill="#c9d6e6"/><path d="M3 10 1 4h3l4 6Z" fill="#b32626"/><path d="M27 7.500c2-1.500 5-1 6 1Z" fill="#9fd8ff"/><path d="M37 5v11" stroke="#ffffffaa" stroke-width="1.600"/>',
        ),
      }),
      clouds = H("div.cl6"),
      cur = [],
      px = -30,
      py = 40,
      tx = 0,
      ty = 0;
    for (let i = 0; i < 6; i++)
      clouds.append(
        H("i", { style: { left: uu(i * 42 - 18 + o.r() * 16), top: uu(62 + o.r() * 24), scale: (0.7 + o.r() * 0.9).toFixed(2) } }),
      );
    o.box.append(H("i.sun6"), clouds, txt, plane);
    return {
      lead: 1,
      line(i) {
        let e = H("p");
        [...txt.children].forEach((x) => (x.classList.add("old6"), o.quick() || o.still ? x.remove() : setTimeout(() => x.remove(), 1500)));
        txt.append(e);
        cur = o.put(e, i);
        o.fit(e, o.U * 142, o.U * 52, o.U * 27, o.U * 8);
      },
      tick(x) {
        let e = cur[Math.max(0, x.j)];
        if (e && e.isConnected && x.i >= 0) {
          let a = o.box.getBoundingClientRect(),
            z = a.width / (o.box.offsetWidth || 1) || 1,
            b = e.getBoundingClientRect();
          tx = (b.left - a.left) / z + (b.width / z) * (x.j < 0 ? 0 : x.w) + 1.5 * o.U;
          ty = (b.top - a.top) / z + (b.height / z) * 0.5;
        }
        let k = x.dt ? 1 - Math.exp(-x.dt * 9) : 1;
        ((px += (tx - px) * k), (py += (ty - py) * k));
        plane.style.transform = `translate(${px.toFixed(1)}px, ${(py + Math.sin(x.now / 260) * 0.7 * o.U).toFixed(1)}px) rotate(${Math.max(-16, Math.min(16, (ty - py) * 0.12)).toFixed(1)}deg)`;
        clouds.style.translate = ((-x.now / 260) % (o.U * 42)).toFixed(1) + "px 0";
      },
    };
  },
});

Ways.put("beach", {
  come: "up",
  n: "Beach",
  d: "Written in the wet sand, until the next wave takes it",
  full: 1,
  need: ["paper", "LX Marker,Caveat"],
  tag: {
    g: "reggae latin pop indie folk country",
    m: "summer chill romantic nostalgic sweet serene",
    e: [0.05, 0.75],
    no: "metal bass classic",
    w: 0.7,
    say: "beach sand wave waves sea ocean shore tide water summer surf swim coast",
  },
  make(o) {
    let txt = H("div.tx6"),
      sand = H("div.sand6"),
      sea = H("div.sea6", {
        html: svgBox(
          200,
          60,
          '<path d="M0 0h200v38c-14 9-26-3-41 3s-24 9-41 1-25 8-42 3-23-8-38 1-24 2-38-3Z" fill="#fff" fill-opacity=".9"/><path d="M0 0h200v33c-14 9-26-3-41 3s-24 9-41 1-25 8-42 3-23-8-38 1-24 2-38-3Z" fill="#54c3c4"/><path d="M0 0h200v18c-20 8-40-4-66 2s-44 7-70 0-44 4-64 0Z" fill="#1f93a6"/>',
        ),
      }),
      wash = 0,
      want = 0,
      old = null;
    Textures.on(sand, "paper", 50);
    o.box.append(
      sand,
      txt,
      H("i.star6", {
        html: svgBox(
          40,
          40,
          '<path d="M20 2l5 12 13 1-10 9 4 13-12-7-12 7 4-13L2 15l13-1Z" fill="#f2784b" stroke="#c9552c" stroke-width="1.500" stroke-linejoin="round"/><g fill="#ffc9a3"><circle cx="20" cy="12" r="1"/><circle cx="20" cy="20" r="1.300"/><circle cx="28" cy="18" r="1"/><circle cx="12" cy="18" r="1"/><circle cx="26" cy="28" r="1"/><circle cx="14" cy="28" r="1"/></g>',
        ),
      }),
      H("i.shell6", {
        html: svgBox(
          40,
          34,
          '<path d="M20 32C8 26 2 18 4 10 8 0 32 0 36 10c2 8-4 16-16 22Z" fill="#ffe3d3" stroke="#d99a83" stroke-width="1.400"/><path d="M20 31V4M20 31 11 5M20 31 29 5M20 31 5 12M20 31l15-19" stroke="#d99a83" stroke-width="1.200" fill="none"/>',
        ),
      }),
      sea,
    );
    return {
      lead: 0.9,
      pre(i, left) {
        i > 0 && !o.quick() && (want = 1);
      },
      line(i) {
        want = 0;
        old && old.remove();
        let e = (old = H("p"));
        txt.append(e);
        o.put(e, i);
        o.fit(e, o.U * 136, o.U * 48, o.U * 24, o.U * 7.5);
      },
      tick(x) {
        wash += (want - wash) * (x.dt ? 1 - Math.exp(-x.dt * (want ? 4.2 : 2.6)) : 1);
        let y = -30 + Math.sin(x.now / 1100) * 3.5 + wash * 74;
        sea.style.transform = `translateY(${(y * o.U).toFixed(1)}px) translateX(${(Math.sin(x.now / 1700) * 3 * o.U).toFixed(1)}px)`;
        txt.style.opacity = (1 - wash * 0.8).toFixed(2);
      },
    };
  },
});

Ways.put("lanterns", {
  n: "Paper lanterns",
  d: "Every word rises over the lake on a lantern of its own",
  full: 1,
  need: ["", "LX Folk,LX Classic"],
  tag: {
    g: "folk classic kpop pop indie rnb soul",
    m: "romantic dreamy ethereal lonely serene nostalgic midnight",
    e: [0, 0.6],
    no: "metal punk",
    w: 0.65,
    say: "light lights lantern lanterns candle candles wish wishes float floating glow lake flame fire",
  },
  make(o) {
    let air = H("div.air6"),
      L = [],
      far = H("div.far6"),
      no = 0;
    for (let i = 0; i < 26; i++) {
      let s = 0.5 + o.r() * 1.6;
      far.append(
        H("i", {
          style: {
            left: (o.r() * 100).toFixed(1) + "%",
            top: (4 + o.r() * 58).toFixed(1) + "%",
            width: uu(s),
            height: uu(s * 1.25),
            animationDelay: (-o.r() * 14).toFixed(1) + "s",
          },
        }),
      );
    }
    o.box.append(
      far,
      H("i.hill6", {
        html: svgBox(178, 30, '<path d="M0 30V20l16-7 14 5 20-14 18 12 14-5 22 12 20-16 20 13 16-6 18 8v8Z" fill="#0b0d22"/>'),
      }),
      H("i.lake6"),
      air,
    );
    let add = (w, x, y, s) => {
      let b = H("b", {}, w),
        e = H("div.lt6", { style: { left: x.toFixed(2) + "%", fontSize: uu(s) }, "data-c": no++ % 3 }, H("i.rm6"), b, H("i.fl6"));
      air.append(e);
      return { e, y, v: 1 + o.r() * 0.5, p: o.r() * 6, t: 0, up: 0 };
    };
    return {
      line(i, quick) {
        // (those from before leave upward)
        L.forEach((q) => (q.go = 1));
        let W = o.words(i),
          n = W.length,
          len = Math.max(2, ...W.map((w) => [...w].length)),
          rows = n > 10 ? 3 : n > 4 ? 2 : 1,
          per = Math.ceil(n / rows),
          s = Math.min(15, (160 / per - 3) / (len * 0.42 + 1.1), 34 / rows);
        s = Math.max(3.4, s);
        W.forEach((w, j) => {
          let r = Math.floor(j / per),
            cols = Math.min(per, n - r * per),
            x = 50 + (((j % per) + 0.5) / cols - 0.5) * Math.min(90, cols * ((len * 0.42 + 1.1) * s + 6) * 0.58),
            q = add(w, x, (rows === 1 ? 32 : 9 + r * (70 / rows)) + Math.sin(j * 2.1) * 3, s);
          ((q.i = i), (q.j = j), quick && ((q.up = 1), q.e.classList.add("on")), L.push(q));
        });
      },
      word(i, j) {
        L.forEach((q) => q.i === i && q.j === j && ((q.up = 1), q.e.classList.add("on")));
      },
      tick(x) {
        let d = Math.min(0.05, x.dt || 0);
        L = L.filter((q) => {
          let to = q.go ? -60 : q.up ? 0 : 96;
          q.t += d;
          q.at = q.at == null ? (x.dt ? 96 : to) : q.at + (to - q.at) * (q.go ? d * 1.1 : 1 - Math.exp(-d * 5));
          if (q.go && (q.at < -45 || !q.up)) return (q.e.remove(), !1);
          q.e.style.transform = `translate(-50%, ${((q.y + q.at + Math.sin(q.t * 1.4 + q.p) * 1.1) * o.U).toFixed(1)}px) rotate(${(Math.sin(q.t * 1.1 + q.p) * 2.4).toFixed(2)}deg)`;
          return !0;
        });
      },
    };
  },
});

Ways.put("space", {
  come: "iris",
  n: "Space",
  d: "Words drift past the window of the ship while ground control reads along",
  full: 1,
  need: ["", "LX Scifi,LX Terminal"],
  tag: {
    g: "synth edm indie rock pop lofi",
    m: "cosmic dreamy lonely ethereal euphoric midnight",
    e: [0.05, 0.9],
    no: "country folk gospel",
    w: 0.7,
    say: "space star stars moon rocket galaxy universe planet planets mars orbit gravity astronaut earth cosmic alien",
  },
  make(o) {
    let g = o.canvas(178, 100, "sk6", 0.8),
      txt = H("div.tx6"),
      S = Array.from({ length: 130 }, () => [o.r() * 2 - 1, o.r() * 2 - 1, o.r()]),
      warp = 0,
      alt = H("b"),
      msg = H("span"),
      cur = null,
      M = ["Ground control reads you", "All systems singing", "Signal is clear", "Course set for the chorus", "Fuel: feelings, full"],
      grad = g.createRadialGradient(140, 82, 4, 140, 82, 46);
    (grad.addColorStop(0, "#ffd9a8"), grad.addColorStop(0.45, "#d9683f"), grad.addColorStop(1, "#3a1236"));
    o.box.append(g.el, txt, H("i.ship6"), H("div.hud6", {}, H("span", {}, "Speed ", alt), msg, H("span", {}, o.song)), H("i.ret6"));
    return {
      line(i, quick) {
        cur && cur.classList.add("old6");
        let gone = cur;
        gone && (quick || o.still ? gone.remove() : setTimeout(() => gone.remove(), 800));
        cur = H("p");
        txt.append(cur);
        o.put(cur, i);
        o.fit(cur, o.U * 132, o.U * 46, o.U * 19, o.U * 6);
        msg.textContent = M[i % M.length];
        warp = quick ? 0 : 1;
      },
      word(i, j) {
        (o.T[i].words[j].hold || o.T[i].words[j].punch) && !o.quick() && (warp = 1);
      },
      tick(x) {
        warp *= x.dt ? Math.exp(-x.dt * 1.7) : 0;
        let v = (0.05 + (x.bass || 0) * 0.08 + warp * 0.9) * (x.dt || 0);
        g.clearRect(0, 0, 178, 100);
        g.lineCap = "round";
        for (let q of S) {
          let z0 = q[2];
          q[2] -= v;
          if (q[2] <= 0.04) ((q[0] = o.r() * 2 - 1), (q[1] = o.r() * 2 - 1), (q[2] = 1), (z0 = 1));
          let px = 89 + (q[0] / q[2]) * 60,
            py = 46 + (q[1] / q[2]) * 40,
            l = 1 + warp * 0.35;
          if (px < -9 || px > 187 || py < -9 || py > 109) {
            q[2] = q[2] > 0.5 ? q[2] - 0.2 : 0;
            continue;
          }
          g.strokeStyle = `rgba(220,235,255,${Math.min(1, 1.25 - q[2]).toFixed(2)})`;
          g.lineWidth = 0.25 + (1 - q[2]) * 0.7;
          (g.beginPath(), g.moveTo(px, py), g.lineTo(89 + (px - 89) * l + 0.01, 46 + (py - 46) * l), g.stroke());
        }
        ((g.fillStyle = grad), g.beginPath(), g.arc(150, 92, 30, 0, 7), g.fill());
        g.save();
        (g.translate(150, 92),
          g.rotate(-0.35),
          g.scale(1, 0.24),
          (g.strokeStyle = "rgba(255,220,180,.55)"),
          (g.lineWidth = 4),
          g.beginPath(),
          g.arc(0, 0, 43, 3.3, 6.2 + 3.3, true),
          g.stroke(),
          g.restore());
        let s = Math.round(27400 + warp * 9000 + Math.sin(x.now / 700) * 40).toLocaleString("en-US") + " km/h";
        alt.textContent !== s && (alt.textContent = s);
        txt.style.transform = `translate(${(Math.sin(x.now / 2100) * 1.6 * o.U).toFixed(1)}px, ${(Math.cos(x.now / 1700) * 1.4 * o.U).toFixed(1)}px)`;
      },
    };
  },
});

Ways.put("score", {
  come: "side",
  n: "Sheet music",
  d: "Each word is a note on five lines, and a cursor plays along",
  full: 1,
  need: ["paper wood", "LX Classic,LX Luxe"],
  tag: {
    g: "classic jazz gospel folk soul indie",
    m: "serene romantic melancholy uplifting ethereal sweet",
    e: [0, 0.75],
    no: "bass metal",
    w: 0.65,
    say: "music note notes piano melody harmony play playing song orchestra violin chord chords tune",
  },
  make(o) {
    let sheet = H("div.sh6"),
      rows = [],
      cur = null,
      bar = H("i.go6"),
      clef =
        '<path d="M9 30c-6-1-7-10 0-11 6-.500 8 8 2 10M10 34C6 12 6 6 10 1c4 6 1 11-4 16-5 6-1 14 6 13" fill="none" stroke="#221d2a" stroke-width="1.300" stroke-linecap="round"/><circle cx="8.500" cy="34" r="1.600" fill="#221d2a"/>';
    Textures.on(sheet, "paper", 70);
    let wood = H("i.wd6");
    Textures.on(wood, "wood", 90);
    o.box.append(wood, sheet);
    sheet.append(H("h3", {}, o.song), H("small", {}, o.who));
    let host = H("div.rw6");
    sheet.append(host);
    host.append(bar);
    return {
      line(i, quick) {
        let W = o.words(i),
          n = W.length,
          t0 = o.T[i].t,
          stave = H("div.sv6", {
            html: svgBox(
              150,
              36,
              `<g stroke="#221d2a" stroke-width=".35">${[8, 12.5, 17, 21.5, 26].map((y) => `<path d="M0 ${y}h150"/>`).join("")}<path d="M150 8v18M0 8v18" stroke-width=".9"/></g><g transform="translate(3 1) scale(.95)">${clef}</g>`,
            ),
          }),
          tx = H("p");
        rows.push(stave);
        while (rows.length > 2) rows.shift().remove();
        rows.forEach((r) => r.classList.toggle("old6", r !== stave));
        host.append(stave);
        // (a long word gets more room)
        let last = 4,
          sum = 0,
          room = W.map((w) => [...w].length * (/[\u1100-\u11ff\u2e80-\uffdc]/.test(w) ? 1.9 : 1) + 1.6),
          all = room.reduce((a, b) => a + b, 0),
          spot = room.map((v) => ((sum += v), (sum - v / 2) / all));
        cur = W.map((w, j) => {
          // up and down like a voice: the same song always gets the same tune
          last = Math.max(0, Math.min(8, last + Math.round((o.r() - 0.5) * 5)));
          let q = o.T[i].words[j],
            long = (q.b || q.a + 0.3) - q.a > 0.7,
            x = 20 + spot[j] * 126,
            y = 8 + last * 2.25,
            up = last > 3,
            e = H(
              "div.nt6",
              { style: { left: uu(x), top: uu(y) }, className: "nt6" + (long ? " lg6" : "") + (up ? " up6" : "") + (quick ? " on" : "") },
              H("i"),
              H("b"),
            );
          stave.append(e);
          return { e, x, y };
        });
        let size = Math.min(8, 126 / Math.max(6, all * 0.52));
        W.forEach((w, j) => {
          let s = H("span", { className: "w" + (quick ? " on" : ""), style: { left: uu(cur[j].x), fontSize: uu(Math.max(3.2, size)) } }, w);
          tx.append(s);
          cur[j].s = s;
        });
        stave.append(tx);
        t0;
      },
      word(i, j) {
        let q = cur && cur[j];
        q && (q.e.classList.add("on"), q.s.classList.add("on"));
      },
      done() {
        cur && cur.forEach((q) => (q.e.classList.add("on"), q.s.classList.add("on")));
      },
      tick(x) {
        if (!cur || x.i < 0) return;
        let a = cur[Math.max(0, x.j)],
          b = cur[Math.max(0, x.j) + 1],
          v = (x.j < 0 ? 17 : a.x + ((b ? b.x : 149) - a.x) * x.w) * o.U,
          r = rows[rows.length - 1];
        bar.style.transform = `translate(${v.toFixed(1)}px, ${r.offsetTop}px)`;
      },
    };
  },
});
