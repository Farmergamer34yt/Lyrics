// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Themes: Television, Mixtape, Museum, Theater, Bus sign
// what most of these share: every line gets a box of its own, the one before may stay for a while as "old"
var WayLine = (o, host, cls, keep = 1) => {
  let l = [];
  return (i, fill) => {
    let e = H("div." + cls + ".now6");
    l.forEach((x, k) => (x.classList.remove("now6"), x.classList.add("old6"), x.style.setProperty("--k", l.length - k)));
    host.append(e);
    fill(e);
    l.push(e);
    while (l.length > keep + 1) {
      let x = l.shift();
      o.quick() || o.still ? x.remove() : (x.classList.add("out6"), setTimeout(() => x.remove(), 700));
    }
    return e;
  };
};
// letters as dots in a grid, for signs and stitches: [x, y, which word]. Gives the grid as well
var WayDots = (words, rows, font, wide) => {
  let c = (WayDots.c = WayDots.c || document.createElement("canvas")),
    g = c.getContext("2d", { willReadFrequently: !0 }),
    lines = [[]],
    x = 0;
  g.font = font;
  let gap = Math.ceil(g.measureText(" ").width);
  words.forEach((w, j) => {
    let l = Math.ceil(g.measureText(w).width);
    x && x + gap + l > wide && (lines.push([]), (x = 0));
    x && (x += gap);
    lines[lines.length - 1].push([w, j, x, l]);
    x += l;
  });
  let W = Math.max(8, ...lines.map((l) => l[l.length - 1][2] + l[l.length - 1][3])) + 2,
    Hh = lines.length * rows,
    out = [];
  ((c.width = W), (c.height = Hh));
  ((g.font = font), (g.textBaseline = "middle"), (g.fillStyle = "#fff"));
  lines.forEach((l, r) => {
    let off = Math.round((W - (l[l.length - 1][2] + l[l.length - 1][3])) / 2);
    l.forEach(([w, j, a, len]) => {
      g.clearRect(0, 0, W, Hh);
      g.fillText(w, off + a, r * rows + rows / 2 + 0.5);
      let d = g.getImageData(0, r * rows, W, rows).data;
      for (let y = 0; y < rows; y++) for (let q = 0; q < W; q++) d[(y * W + q) * 4 + 3] > 110 && out.push([q, y + r * rows, j]);
    });
  });
  return { dots: out, W, H: Hh };
};

Ways.put("tube", {
  come: "cut",
  n: "Old television",
  d: "A set from long ago changes the channel for every line",
  full: 1,
  tall: 118,
  need: ["grain", "LX Poster,LX Terminal"],
  tag: {
    g: "indie rock synth soul pop hiphop",
    m: "retro nostalgic eerie moody lonely",
    e: [0.1, 0.9],
    no: "classic gospel",
    w: 0.6,
    say: "channel channels antenna screen static signal watch watching",
  },
  make(o) {
    let scr = H("div.scr6"),
      snow = H("i.snow6"),
      ch = H("b.ch6"),
      no = 2 + Math.floor(o.r() * 7),
      roll = 0,
      next = WayLine(o, scr, "tx6", 0);
    o.box.append(
      H("div.wall6"),
      H("i.ant6"),
      H("div.set6", {}, H("div.bez6", {}, scr), H("div.side6", {}, H("i.knob6"), H("i.knob6.b6"), H("i.grl6"))),
      H("i.legs6"),
    );
    scr.append(snow, ch, H("i.scan6"));
    Textures.on(snow, "grain", 40);
    return {
      line(i, quick) {
        no = (no % 12) + 1;
        ch.textContent = "CH " + String(no).padStart(2, "0");
        scr.dataset.c = no % 5;
        let e = next(i, (e) => o.put(e, i));
        o.fit(e, o.U * 76, o.U * 46, o.U * 21, o.U * 6);
        roll = quick ? 0 : 1;
      },
      tick(x) {
        roll *= x.dt ? Math.exp(-x.dt * 7) : 0;
        snow.style.opacity = (0.1 + roll * 0.9).toFixed(2);
        snow.style.backgroundPosition = `${Math.floor(Math.sin(x.now * 7.7) * 300)}px ${Math.floor(Math.cos(x.now * 5.3) * 300)}px`;
        scr.style.setProperty("--r", roll > 0.05 ? (Math.sin(x.now / 23) * roll * 5).toFixed(2) + "%" : "0%");
      },
    };
  },
});

Ways.put("mixtape", {
  come: "drop",
  n: "Mixtape",
  d: "The line is written on the label while the tape turns",
  full: 1,
  tall: 132,
  need: ["wood paper", "LX Marker,Caveat"],
  tag: {
    g: "lofi hiphop indie rnb rock pop soul",
    m: "nostalgic retro chill romantic groove",
    e: [0.05, 0.75],
    no: "classic gospel metal",
    w: 0.7,
    say: "tape tapes cassette mixtape rewind stereo radio playlist record",
  },
  make(o) {
    let a = H("i.reel6"),
      b = H("i.reel6.b6"),
      lab = H("div.lab6"),
      l1 = H("div.wr6.up6"),
      l2 = H("div.wr6"),
      turn = 0;
    let spokes = svgBox(
      40,
      40,
      '<circle cx="20" cy="20" r="18" fill="#efe9dc"/><g fill="#1b1720">' +
        [0, 60, 120, 180, 240, 300]
          .map((r) => `<rect x="18" y="3.500" width="4" height="7" rx="1" transform="rotate(${r} 20 20)"/>`)
          .join("") +
        '</g><circle cx="20" cy="20" r="10.500" fill="none" stroke="#b9b0a0"/>',
    ).replace(/00"/g, '"');
    ((a.innerHTML = spokes), (b.innerHTML = spokes));
    let desk = H("div.desk6");
    Textures.on(desk, "wood", 90);
    Textures.on(lab, "paper", 60);
    o.box.append(
      desk,
      H("div.cas6", {}, lab, H("div.win6", {}, a, H("i.tp6"), b), H("i.foot6"), H("i.s1"), H("i.s2"), H("i.s3"), H("i.s4")),
      H("i.pen6"),
    );
    lab.append(H("div.top6", {}, H("b", {}, "A"), H("span", {}, o.song), H("small", {}, o.who)), l1, l2);
    return {
      line(i) {
        l1.textContent = i ? o.text(i - 1) : "";
        i && o.fit(l1, o.U * 100, o.U * 6.4, o.U * 4.6, o.U * 2.4);
        l2.textContent = "";
        o.typed(l2, i);
        o.fit(l2, o.U * 104, o.U * 15, o.U * 13, o.U * 4.4);
      },
      tick(x) {
        turn += (x.dt || 0) * (90 + (x.beat || 0) * 60);
        a.style.rotate = b.style.rotate = turn.toFixed(1) + "deg";
      },
    };
  },
});

Ways.put("museum", {
  come: "side",
  n: "Museum",
  d: "Every line hangs in a golden frame, with a light above it",
  full: 1,
  need: ["", "LX Classic,LX Luxe"],
  tag: {
    g: "classic jazz indie soul rnb",
    m: "serene ethereal romantic melancholy moody sensual",
    e: [0, 0.65],
    no: "bass metal punk edm",
    w: 0.6,
    say: "art artist museum gallery masterpiece painting painted paint picture frame statue mona",
  },
  make(o) {
    let hall = H("div.hall6"),
      frames = [],
      x0 = 0,
      T6 = ["Oil on feelings", "Private collection", "Unknown master", "On loan", "Study in blue", "Gift of a friend"];
    o.box.append(H("i.wall6"), hall, H("i.floor6"), H("i.rope6"));
    let add = (i) => {
      if (frames[i]) return frames[i];
      let w = i % 3 === 1 ? 74 : 96,
        t = H("div.tx6"),
        e = H(
          "div.fr6",
          { style: { left: uu(x0), width: uu(w) }, "data-c": i % 4 },
          H("i.lamp6"),
          H("div.pic6", {}, t),
          H("div.pl6", {}, H("b", {}, o.song), H("span", {}, o.pick(T6) + ", " + (1890 + Math.floor(o.r() * 130)))),
        );
      hall.append(e);
      frames[i] = { e, t, x: x0 + w / 2, w };
      x0 += w + 34;
      return frames[i];
    };
    return {
      lead: 0.5,
      line(i) {
        let f = add(i);
        o.put(f.t, i);
        o.fit(f.t, o.U * (f.w - 14), o.U * 41, o.U * 14.5, o.U * 4.6);
        o.next(i) > 0 && add(i + 1);
        hall.style.transform = `translateX(${uu(-f.x)})`;
        frames.forEach((q, k) => q && q.e.classList.toggle("lit6", k === i));
        frames[i - 3] && (frames[i - 3].e.remove(), (frames[i - 3] = 0));
      },
    };
  },
});

Ways.put("theater", {
  come: "drop",
  n: "Theater",
  d: "Letters of cardboard come down on strings into the spotlight",
  full: 1,
  need: ["wood", "LX Deco,LX Luxe"],
  tag: {
    g: "classic jazz pop soul gospel latin rock",
    m: "anthem euphoric romantic heartbreak uplifting",
    e: [0.15, 0.9],
    no: "lofi bass",
    w: 0.55,
    say: "stage curtain curtains theater theatre drama act actor play role mask spotlight applause",
  },
  make(o) {
    let air = H("div.air6"),
      spot = H("i.spot6"),
      sway = 0,
      next = WayLine(o, air, "tx6", 0),
      floor = H("i.floor6");
    Textures.on(floor, "wood", 70);
    o.box.append(H("i.back6"), spot, floor, air, H("i.cur6"), H("i.cur6.r6"), H("i.val6"), H("i.lit6"));
    return {
      line(i) {
        let e = next(i, (e) => o.put(e, i));
        o.fit(e, o.U * 118, o.U * 44, o.U * 24, o.U * 7);
        e.querySelectorAll(".w").forEach((w, j) => w.style.setProperty("--d", ((j * 37) % 7) - 3));
      },
      tick(x) {
        sway = Math.sin(x.now / 900) * 1.2;
        air.style.setProperty("--s", sway.toFixed(2) + "deg");
        spot.style.translate = `${(Math.sin(x.now / 2300) * 5 * o.U).toFixed(1)}px 0`;
      },
    };
  },
});

Ways.put("dots", {
  come: "cut",
  n: "Bus sign",
  d: "Little yellow lamps spell the line on the last bus of the night",
  full: 1,
  need: ["", "LX Terminal"],
  tag: {
    g: "hiphop lofi indie edm rnb kpop",
    m: "midnight rainy lonely moody chill",
    e: [0.05, 0.8],
    no: "classic gospel",
    w: 0.6,
    say: "bus stop ride riding route driver home late",
  },
  make(o) {
    let CW = 176,
      CH = 46,
      P = 0.8,
      g = o.canvas(CW * P, CH * P, "sign6", 1),
      cur = null,
      upto = -1,
      dark = null,
      off = () => {
        if (!dark) {
          ((g.fillStyle = "#0c0b0a"), g.fillRect(0, 0, 999, 999));
          g.fillStyle = "#211b10";
          for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) g.fillRect(x * P + 0.12, y * P + 0.12, 0.56, 0.56);
          dark = document.createElement("canvas");
          ((dark.width = g.el.width), (dark.height = g.el.height));
          dark.getContext("2d").drawImage(g.el, 0, 0);
        } else g.drawImage(dark, 0, 0, CW * P, CH * P);
      },
      paint = (j) => {
        // (only what is new)
        for (let [x, y, w] of cur.dots) {
          if (w !== j) continue;
          let X = (x + cur.x) * P,
            Y = (y + cur.y) * P;
          ((g.fillStyle = "rgba(255,170,40,.24)"), g.fillRect(X - 0.12, Y - 0.12, 1.04, 1.04));
          ((g.fillStyle = "#ffc94a"), g.fillRect(X + 0.08, Y + 0.08, 0.64, 0.64));
        }
      },
      rain = H("i.rain6"),
      wip = H("i.wip6"),
      no = 1 + Math.floor(o.r() * 98);
    o.box.append(
      H("i.st6"),
      H(
        "div.bus6",
        {},
        H("div.hd6", {}, H("b", {}, String(no)), g.el),
        H("div.win6", {}, wip, H("i.dr6")),
        H("div.nose6", {}, H("i.l6"), H("span", {}, o.who), H("i.l6")),
      ),
      rain,
    );
    off();
    return {
      line(i) {
        let L = o.words(i).map((w) => w.toUpperCase()),
          D;
        // (this lettering is only clear at 16 and its multiples)
        for (let [rows, px] of [
          [44, 48],
          [22, 32],
          [11, 16],
          [9, 13],
        ]) {
          D = WayDots(L, rows, `400 ${px}px "LX Terminal", "LK Tech", monospace`, CW);
          if (D.H <= CH && D.W <= CW + 2) break;
        }
        off();
        ((cur = D), (cur.x = Math.floor((CW - D.W) / 2)), (cur.y = Math.max(0, Math.floor((CH - D.H) / 2))), (upto = -1));
      },
      word(i, j) {
        while (cur && upto < j) paint(++upto);
      },
      tick(x) {
        wip.style.rotate = (Math.sin(x.now / 640) * 38).toFixed(1) + "deg";
        rain.style.backgroundPosition = `${(-x.now / 9) % 400}px ${(x.now / 2.2) % 800}px`;
      },
    };
  },
});
