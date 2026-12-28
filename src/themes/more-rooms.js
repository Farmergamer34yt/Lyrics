// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Themes: Fridge magnets, Cross stitch, Magazine, Jukebox
Ways.put("magnets", {
  come: "side",
  n: "Fridge magnets",
  d: "Colorful letters snap onto the fridge, a little crooked",
  full: 1,
  tall: 122,
  need: ["", "Fredoka,Caveat"],
  tag: {
    g: "kids pop kpop indie folk",
    m: "sweet party euphoric uplifting chill",
    e: [0.1, 0.85],
    no: "metal bass classic",
    w: 0.6,
    say: "home kitchen magnet magnets fridge hungry milk food eat mama mom baby cold",
  },
  make(o) {
    let door = H("div.door6"),
      txt = H("div.tx6"),
      C = ["#ff4d5e", "#2f8bff", "#ffb81c", "#20b26b", "#a259ff", "#ff7a2f"],
      note = H("div.no6", {}, H("b", {}, "To do"), H("p", {}, "Milk"), H("p", {}, "Eggs"), H("p", {}, "Play it again"));
    o.box.append(door, H("i.hnd6"), H("i.gap6"), note, H("div.ph6", {}, H("i"), H("span", {}, o.song)), txt);
    let ph = o.box.querySelector(".ph6 i");
    o.art && (ph.style.backgroundImage = `url("${o.art}")`);
    let cur = [],
      n = 0;
    return {
      line(i, quick) {
        txt.replaceChildren();
        let p = H("p");
        cur = o.words(i).map((w, j) => {
          let s = H(
            "span.wd6",
            {},
            ...[...w].map((ch) =>
              H(
                "i",
                { style: { color: C[(n++ * 5) % 6], rotate: ((n * 47) % 17) - 8 + "deg", translate: `0 ${(((n * 29) % 9) - 4) / 90}em` } },
                ch,
              ),
            ),
          );
          p.append(j ? " " : "", s);
          quick && s.classList.add("on");
          return s;
        });
        txt.append(p);
        o.fit(p, o.U * (o.up ? 103 : 118), o.U * 58, o.U * 26, o.U * 7);
      },
      word(i, j) {
        let s = cur[j];
        if (!s) return;
        s.classList.add("on");
        [...s.children].forEach((e, k) => (e.style.animationDelay = k * 28 + "ms"));
      },
    };
  },
});

Ways.put("stitch", {
  come: "zoom",
  n: "Cross stitch",
  d: "Little crosses of thread grow into words on a framed cloth",
  full: 1,
  need: ["", "LX Terminal"],
  tag: {
    g: "folk country indie jazz gospel lofi",
    m: "nostalgic sweet serene romantic lonely",
    e: [0, 0.6],
    no: "bass metal edm",
    w: 0.55,
    say: "sew sewing thread needle stitch home grandma patch cloth dress quilt string tie heart",
  },
  make(o) {
    let N = 150,
      R = 86,
      s = 1,
      g = o.canvas(N, R, "lin6", 1),
      linen = null,
      D = null,
      upto = -1,
      left = [],
      C = ["#c2283d", "#1f5f9e", "#2d7d46", "#b0591a", "#6f3a94"],
      col = C[0],
      ndl = H("i.ndl6", {
        html: svgBox(
          30,
          30,
          '<path d="M2 28 26 4" stroke="#e8ecf4" stroke-width="1.800" stroke-linecap="round"/><path d="M22 8l4-4" stroke="#7d8698" stroke-width=".9"/><path d="M25 5C32-2 34 12 26 14" fill="none" stroke="currentColor" stroke-width="1"/>',
        ),
      }),
      cross = (x, y, c) => {
        let a = x * s,
          b = y * s,
          e = s * 0.13;
        g.lineWidth = s * 0.3;
        g.lineCap = "round";
        g.strokeStyle = "rgba(60,30,20,.35)";
        (g.beginPath(),
          g.moveTo(a + e, b + e + 0.12),
          g.lineTo(a + s - e, b + s - e + 0.12),
          g.moveTo(a + s - e, b + e + 0.12),
          g.lineTo(a + e, b + s - e + 0.12),
          g.stroke());
        g.strokeStyle = c;
        (g.beginPath(),
          g.moveTo(a + e, b + e),
          g.lineTo(a + s - e, b + s - e),
          g.moveTo(a + s - e, b + e),
          g.lineTo(a + e, b + s - e),
          g.stroke());
      },
      cloth = () => {
        if (linen) return g.drawImage(linen, 0, 0, N, R);
        g.fillStyle = "#f3ead8";
        g.fillRect(0, 0, N, R);
        g.fillStyle = "rgba(120,90,60,.16)";
        for (let y = 0; y <= R; y++) for (let x = 0; x <= N; x++) g.fillRect(x - 0.12, y - 0.12, 0.24, 0.24);
        // a border: hearts and leaves
        let heart = ["01010", "11111", "11111", "01110", "00100"],
          leaf = ["00100", "01110", "10101", "00100", "00100"],
          put = (x, y, k) =>
            (k % 2 ? leaf : heart).forEach((r, v) =>
              [...r].forEach((q, u) => q === "1" && cross(x + u, y + v, k % 2 ? "#4d8a52" : "#d8475a")),
            );
        for (let k = 0; k < 15; k++) (put(5 + k * 9 + (k > 7 ? 3 : 0), 4, k), put(5 + k * 9 + (k > 7 ? 3 : 0), R - 9, k + 1));
        for (let k = 1; k < 8; k++) (put(5, 4 + k * 9 - 1, k), put(N - 10, 4 + k * 9 - 1, k + 1));
        linen = document.createElement("canvas");
        ((linen.width = g.el.width), (linen.height = g.el.height));
        linen.getContext("2d").drawImage(g.el, 0, 0);
      },
      at = [75, 43];
    o.box.append(H("i.cl6"), H("div.hoop6", {}, g.el), H("i.scr6"), ndl);
    cloth();
    return {
      line(i) {
        cloth();
        col = C[i % C.length];
        ndl.style.color = col;
        let L = o.words(i).map((w) => w.toUpperCase());
        for (let [rows, px] of [
          [30, 48],
          [20, 32],
          [11, 16],
        ]) {
          D = WayDots(L, rows, `400 ${px}px "LX Terminal", "LK Tech", monospace`, 124);
          if (D.H <= 64 && D.W <= 126) break;
        }
        D.x = Math.round((N - D.W) / 2);
        D.y = Math.round((R - D.H) / 2);
        // (from left to right, like a hand does it)
        D.dots.sort((a, b) => a[2] - b[2] || a[0] - b[0] || a[1] - b[1]);
        upto = -1;
        left = [];
      },
      word(i, j) {
        while (D && upto < j) (upto++, (left = left.concat(D.dots.filter((q) => q[2] === upto))));
        if (o.quick() || o.still) (left.forEach(([x, y]) => cross(x + D.x, y + D.y, col)), (left = []));
      },
      done() {
        (o.quick() || o.still) && (left.forEach(([x, y]) => cross(x + D.x, y + D.y, col)), (left = []));
      },
      tick(x) {
        let n = x.dt ? Math.ceil(left.length * Math.min(1, x.dt * 9) + (left.length ? 1 : 0)) : left.length;
        for (let k = 0; k < n && left.length; k++) {
          let [a, b] = left.shift();
          cross(a + D.x, b + D.y, col);
          at = [a + D.x + 0.5, b + D.y + 0.5];
        }
        ndl.style.transform = `translate(${((at[0] - N / 2) * s * o.U).toFixed(1)}px, ${((at[1] - R / 2) * s * o.U + Math.sin(x.now / 40) * (left.length ? 1 : 0) * o.U).toFixed(1)}px)`;
      },
    };
  },
});

Ways.put("magazine", {
  come: "up",
  n: "Magazine",
  d: "The song is on the cover, and the line is the big story",
  full: 1,
  tall: 84,
  need: ["", "LX Luxe,LX Modern"],
  tag: {
    g: "pop kpop hiphop rnb edm latin",
    m: "flex fierce sensual groove party sweet",
    e: [0.2, 0.95],
    no: "classic gospel folk",
    w: 0.65,
    say: "magazine cover model fashion style beautiful pretty star famous vogue dress shoes diamond diamonds photo pose",
  },
  make(o) {
    let S = [
        "Exclusive",
        "The interview",
        "Inside the chorus",
        "What the bass really said",
        "Seven looks for one verse",
        "The bridge: a love story",
        "Loud, louder, this one",
        "Who wrote it all down?",
      ],
      mast = (o.who.length <= 14 ? o.who : o.song.length <= 14 ? o.song : "Chorus").toLowerCase(),
      txt = H("div.tx6"),
      side = [H("p"), H("p"), H("p")],
      pic = H("i.pic6"),
      cov = H(
        "div.cov6",
        {},
        pic,
        H("h2", {}, mast),
        H(
          "div.iss6",
          {},
          H("span", {}, new Date().toLocaleDateString("en-US", { month: "long", year: "numeric" })),
          H("span", {}, "The " + o.song + " issue"),
        ),
        H("div.sd6", {}, ...side),
        txt,
        H("i.bar6"),
      ),
      n = 0;
    o.art && (pic.style.backgroundImage = `url("${o.art}")`);
    o.box.append(H("i.bg6"), H("i.b1"), H("i.b2"), cov);
    let h = cov.querySelector("h2");
    return {
      line(i, quick) {
        cov.dataset.c = i % 4;
        h.offsetWidth || 0;
        i || o.fit(h, o.U * 68, o.U * 16, o.U * 19, o.U * 6);
        txt.replaceChildren();
        let p = H("p");
        txt.append(p);
        o.put(p, i);
        o.fit(p, o.U * 64, o.U * 34, o.U * 14, o.U * 4.6);
        side.forEach((e, k) => (e.textContent = S[(n + k * 3) % S.length]));
        n++;
        quick || (cov.classList.remove("fl6"), void cov.offsetWidth, cov.classList.add("fl6"));
      },
    };
  },
});

Ways.put("jukebox", {
  come: "drop",
  n: "Jukebox",
  d: "The record drops, the tubes glow, and the line lights up on the glass",
  full: 1,
  tall: 112,
  need: ["", "LX Groovy,Tilt Neon,LX Disco"],
  tag: {
    g: "soul rock country jazz pop latin",
    m: "retro groove party nostalgic euphoric",
    e: [0.2, 0.95],
    no: "metal bass",
    w: 0.65,
    say: "jukebox coin quarter dance dancing diner fifties sixties rock roll twist record records boogie",
  },
  make(o) {
    let disc = H("i.dsc6"),
      txt = H("div.tx6"),
      tabs = H("div.tb6"),
      turn = 0,
      glow = 0;
    [o.song, ...[2, 5, 9].map((k) => o.text(k % o.T.length))].forEach((t, k) =>
      tabs.append(H("span", { className: k ? "" : "on6" }, H("b", {}, "ABCD"[k] + (k * 3 + 1)), t)),
    );
    o.box.append(
      H("i.wal6"),
      H("i.flr6"),
      H("div.jb6", {}, H("i.tu6"), H("i.tu6.t2"), H("i.tu6.t3"), H("div.gls6", {}, disc, H("i.arm6"), txt), tabs, H("i.gr6")),
    );
    o.art && disc.style.setProperty("--art", `url("${o.art}")`);
    let jb = o.box.querySelector(".jb6");
    return {
      line(i) {
        txt.replaceChildren();
        let p = H("p");
        txt.append(p);
        o.put(p, i);
        o.fit(p, o.U * 71, o.U * 35, o.U * 16, o.U * 5);
      },
      word() {
        glow = 1;
      },
      tick(x) {
        turn += (x.dt || 0) * 200;
        glow *= x.dt ? Math.exp(-x.dt * 5) : 0;
        disc.style.rotate = turn.toFixed(0) + "deg";
        jb.style.setProperty("--g", (0.65 + glow * 0.35).toFixed(2));
      },
    };
  },
});
