// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Themes: Postcard, Treasure map, Blueprint, Recipe, Ticket, Crossword
Ways.put("postcard", {
  n: "Postcard",
  d: "Greetings from the song, with a stamp and a postmark",
  full: 1,
  need: ["paper wood", "Caveat,LX Script"],
  tag: {
    g: "folk indie latin country pop reggae jazz",
    m: "summer nostalgic romantic sweet lonely",
    e: [0, 0.65],
    no: "metal bass",
    w: 0.7,
    say: "beach island vacation holiday summer paris wish postcard travel sea ocean sunshine",
  },
  make(o) {
    let card = H("div.card6"),
      txt = H("div.tx6"),
      lines = [];
    Textures.on(card, "paper", 70);
    let desk = H("div.desk6");
    Textures.on(desk, "wood", 90);
    let hue = o.r() * 40;
    o.box.append(
      desk,
      H("div.pic6", {
        style: { filter: `hue-rotate(${hue}deg)` },
        html: svgBox(
          140,
          92,
          '<defs><linearGradient id="pcs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff7a59"/><stop offset=".6" stop-color="#ffd27a"/></linearGradient></defs><rect width="140" height="92" fill="url(#pcs)"/><circle cx="92" cy="48" r="15" fill="#fff3c4"/><rect y="56" width="140" height="36" fill="#1f7f9a"/><path d="M80 60h24M76 66h32M84 72h16M70 79h44" stroke="#ffe9a8" stroke-width="1.600"/><path d="M-4 92C10 66 30 62 48 72S70 90 74 92Z" fill="#1c3a34"/><path d="M24 74C26 52 22 40 30 24" stroke="#1c3a34" stroke-width="3" fill="none"/><path d="M30 24C20 14 10 18 6 26c10-6 16-4 24-2Zm0 0C28 10 38 4 48 8c-10 2-14 8-18 16Zm0 0c12-6 22 0 24 8-8-6-16-6-24-8Zm0 0C20 24 14 32 14 40c4-8 10-12 16-16Z" fill="#1c3a34"/>',
        ),
      }),
      card,
    );
    card.append(
      H("div.l6", {}, H("small", {}, "Greetings from"), H("h3", {}, o.song), txt),
      H(
        "div.r6",
        {},
        H("div.stamp6", {
          html: svgBox(
            30,
            36,
            '<rect width="30" height="36" fill="#e8574c"/><path d="M15 27 6.500 18a5 5 0 0 1 8.500-5 5 5 0 0 1 8.500 5Z" fill="#fff4e2"/><text x="3" y="7" font-size="5" font-weight="700" fill="#fff4e2" font-family="sans-serif">1</text>',
          ),
        }),
        H("i.mark6", {
          html: svgBox(
            80,
            40,
            '<g fill="none" stroke="#2a2a3a" stroke-width="1.200" opacity=".7"><circle cx="20" cy="20" r="16"/><circle cx="20" cy="20" r="11"/><path d="M38 10q6-4 12 0t12 0 12 0M38 17q6-4 12 0t12 0 12 0M38 24q6-4 12 0t12 0 12 0M38 31q6-4 12 0t12 0 12 0"/></g>',
          ),
        }),
        H("p", {}, "To you"),
        H("p", {}, o.who),
        H("p", {}, "Heart Street 7"),
        H("p", {}, "The whole world"),
      ),
    );
    return {
      line(i) {
        let e = H("p");
        lines.push(e);
        lines.length > 3 && lines.shift().remove();
        lines.forEach((l, k) => l.classList.toggle("now6", l === e));
        txt.append(e);
        o.typed(e, i, !0);
        for (let f = 8.4; f > 3.4; f -= 0.5) {
          txt.style.fontSize = uu(f);
          if (txt.scrollHeight <= txt.clientHeight + 1) break;
        }
      },
    };
  },
});

Ways.put("treasure", {
  come: "iris",
  n: "Treasure map",
  d: "A dotted path runs from word to word, and the cross is at the end",
  full: 1,
  need: ["paper", "LX Folk,LX Typewriter"],
  tag: {
    g: "folk rock indie country kids latin",
    m: "epic uplifting storm nostalgic eerie",
    e: [0.1, 0.85],
    no: "bass edm",
    w: 0.6,
    say: "gold treasure map pirate ship sail sailing island journey adventure north south compass road path",
  },
  make(o) {
    let map = H("div.map6"),
      way = H("div.way6x"),
      W = 160,
      Hh = 84;
    Textures.on(map, "paper", 60, "radial-gradient(ellipse at 50% 50%, transparent 55%, rgba(110,60,10,.55))");
    let r = o.r,
      isle = (x, y, s) => {
        let p = Array.from({ length: 12 }, (_, k) => {
          let a = (k / 12) * 6.283,
            q = s * (0.7 + r() * 0.5);
          return [x + Math.cos(a) * q * 1.6, y + Math.sin(a) * q];
        });
        return "M" + p.map((q) => q.map((v) => v.toFixed(1)).join(" ")).join("L") + "Z";
      };
    o.box.append(H("i.sea6"), map);
    map.append(
      H("div.art6", {
        html: svgBox(
          W,
          Hh,
          `<g fill="#c79a55" fill-opacity=".45" stroke="#5a3413" stroke-width=".7">${[
            [30, 24, 15],
            [84, 58, 19],
            [132, 26, 16],
            [24, 68, 9],
          ]
            .map((q) => `<path d="${isle(...q)}"/>`)
            .join(
              "",
            )}</g><g stroke="#5a3413" stroke-width=".6" fill="none"><path d="M118 62l4-8 4 8M126 64l5-10 5 10M70 18l4-7 4 7"/><path d="M52 40q2-2 4 0t4 0M100 12q2-2 4 0t4 0M60 74q2-2 4 0t4 0"/></g><g transform="translate(146 70)" stroke="#5a3413" stroke-width=".6"><circle r="8" fill="#e9cd90"/><path d="M0-8 1.800 0 0 8-1.800 0Z" fill="#8a2a1a"/><path d="M-8 0 0 1.500 8 0 0-1.500Z" fill="#5a3413"/><text y="-9.500" font-size="4" text-anchor="middle" fill="#5a3413" stroke="none">N</text></g>`,
        ),
      }),
      H("b.ttl6", {}, o.song),
      way,
    );
    let spots = [],
      cross = null;
    return {
      line(i, quick) {
        let L = o.words(i),
          n = L.length,
          flip = i % 2,
          rows = n > 9 ? 3 : n > 4 ? 2 : 1,
          per = Math.ceil(n / rows);
        way.replaceChildren();
        spots = L.map((w, j) => {
          let row = Math.floor(j / per),
            k = (j % per) + 0.5,
            cols = Math.min(per, n - row * per),
            x = 13 + (row % 2 ? 1 - k / cols : k / cols) * 130,
            y = (rows === 1 ? 46 : 26 + (row * 42) / (rows - 1)) + Math.sin(j * 1.9 + flip) * 5;
          return [x, y];
        });
        let d = "M" + spots.map((p) => p.map((v) => v.toFixed(1)).join(" ")).join("L");
        way.append(
          H("div", {
            className: "pth6" + (quick ? " all6" : ""),
            html: svgBox(
              W,
              Hh,
              `<path d="${d}" fill="none" stroke="#a3301c" stroke-width="1.100" stroke-dasharray="2.600 2.200" stroke-linecap="round"/>`,
            ),
          }),
        );
        let size = Math.min(13, 150 / Math.max(4, ...L.map((w) => w.length)) / Math.max(1, per * 0.5));
        L.forEach((w, j) =>
          way.append(
            H(
              "span",
              {
                className: "w" + (quick ? " on" : ""),
                style: { left: uu(spots[j][0]), top: uu(spots[j][1]), fontSize: uu(Math.max(5, size)), rotate: ((j * 53) % 9) - 4 + "deg" },
              },
              w,
            ),
          ),
        );
        cross = null;
      },
      word(i, j) {
        let e = way.querySelectorAll(".w")[j],
          p = way.querySelector(".pth6");
        e && e.classList.add("on");
        // (the path is uncovered up to the word that is sung)
        p && p.style.setProperty("--p", spots.length > 1 ? (j + 1) / spots.length : 1);
      },
      done() {
        let p = spots[spots.length - 1];
        p && !cross && way.append((cross = H("i.x6", { style: { left: uu(p[0]), top: uu(p[1] + 10) } })));
      },
    };
  },
});

Ways.put("blueprint", {
  come: "up",
  n: "Building plan",
  d: "White lines on blue paper, and every word is measured",
  full: 1,
  need: ["", "LX Modern,LX Terminal"],
  tag: {
    g: "edm synth indie rock hiphop pop",
    m: "uplifting cosmic anthem chill moody",
    e: [0.15, 0.9],
    no: "gospel country",
    w: 0.6,
    say: "build building built plan plans house home room walls tower machine design architect",
  },
  make(o) {
    let sheet = H("div.sh6"),
      next = WayLine(o, sheet, "tx6", 1);
    o.box.append(
      sheet,
      H(
        "div.tb6",
        {},
        H("b", {}, o.song),
        H("span", {}, o.who),
        H("span", {}, "Scale 1:1"),
        H("span", {}, "Sheet ", H("i.no6"), ` of ${o.T.length}`),
      ),
      H("div.fig6", {
        html: svgBox(
          60,
          60,
          '<g fill="none" stroke="#cfe6ff" stroke-width=".5"><circle cx="30" cy="30" r="22"/><circle cx="30" cy="30" r="14"/><circle cx="30" cy="30" r="4"/><path d="M2 30h56M30 2v56M14 14l32 32M46 14 14 46" stroke-dasharray="3 1.500 .8 1.500"/><path d="M30 8a22 22 0 0 1 22 22" stroke-width="1.200"/></g>',
        ),
      }),
    );
    let no = o.box.querySelector(".no6");
    return {
      line(i) {
        no.textContent = i + 1;
        let e = next(i, (e) => o.put(e, i));
        o.fit(e, o.U * 132, o.U * 40, o.U * 19, o.U * 6);
        e.querySelectorAll(".w").forEach((w, j) => {
          let T = o.T[i].words[j];
          w.dataset.m = Math.max(0.1, (T.b || T.a + 0.3) - T.a).toFixed(2) + " s";
        });
      },
      tick(x) {
        o.box.lastChild.style.rotate = ((x.now / 60) % 360).toFixed(1) + "deg";
      },
    };
  },
});

Ways.put("recipe", {
  come: "drop",
  n: "Recipe",
  d: "Step by step, with a cup of longing and a pinch of night",
  full: 1,
  tall: 118,
  need: ["paper wood", "Caveat,LX Script"],
  tag: {
    g: "folk soul jazz latin country kids pop",
    m: "sweet romantic summer nostalgic serene party",
    e: [0, 0.7],
    no: "metal bass",
    w: 0.55,
    say: "sugar honey sweet kitchen cake coffee salt taste cook cooking bake dinner breakfast recipe spice lemon butter",
  },
  make(o) {
    let list = H("div.st6"),
      has = H("ul"),
      seen = new Set(),
      card = H(
        "div.card6",
        {},
        H("h3", {}, o.song),
        H("small", {}, "From the kitchen of " + o.who),
        H("div.two6", {}, H("div.in6", {}, H("b", {}, "You need"), has), list),
      ),
      M = ["2 cups of", "a pinch of", "one spoon of", "a little", "half a pound of", "a drop of", "three slices of"],
      cloth = H("div.cloth6"),
      rows = [];
    Textures.on(card, "paper", 66);
    o.box.append(
      cloth,
      H("i.bowl6", {
        html: svgBox(
          60,
          60,
          '<path d="M4 30h52a26 26 0 0 1-52 0Z" fill="#d9573f"/><path d="M4 30h52v4H4Z" fill="#f2836b"/><ellipse cx="30" cy="30" rx="25" ry="5" fill="#fff1cf"/><path d="M36 30 54 4" stroke="#b98a55" stroke-width="4" stroke-linecap="round"/>',
        ),
      }),
      card,
    );
    return {
      line(i) {
        let e = H("p", {}, H("i", {}, String(i + 1)), H("span"));
        rows.forEach((r) => r.classList.add("old6"));
        rows.push(e);
        rows.length > 3 && rows.shift().remove();
        list.append(e);
        o.put(e.lastChild, i);
        for (let f = 9; f > 4; f -= 0.5) {
          list.style.fontSize = uu(f);
          if (list.scrollHeight <= o.U * 56 && list.scrollWidth <= list.clientWidth + 1) break;
        }
      },
      done(i) {
        let w = o
          .words(i)
          .map((x) => x.replace(/[^\p{L}\p{N}']/gu, ""))
          .filter((x) => x.length > 3 && !seen.has(x.toLowerCase()))
          .sort((a, b) => b.length - a.length)[0];
        if (!w || seen.size > 6) return;
        seen.add(w.toLowerCase());
        has.append(H("li", {}, M[seen.size % M.length] + " " + w.toLowerCase()));
      },
    };
  },
});

Ways.put("ticket", {
  come: "side",
  n: "Ticket",
  d: "One ticket for every line, and a stamp when it is over",
  full: 1,
  need: ["paper", "LX Deco,LX Poster,LX Terminal"],
  tag: {
    g: "rock pop kpop indie edm punk",
    m: "anthem euphoric party hyper nostalgic",
    e: [0.3, 1],
    no: "classic lofi",
    w: 0.6,
    say: "ticket tickets concert row seat seats front tonight entrance movie circus",
  },
  make(o) {
    let host = H("div.pile6"),
      next = WayLine(o, host, "tk6", 2),
      no = 1000 + Math.floor(o.r() * 8000),
      cur = null;
    o.box.append(H("i.bg6"), host);
    return {
      line(i) {
        let t = H("div.tx6"),
          d = new Date();
        cur = next(i, (e) => {
          e.style.setProperty("--t", (((i * 37) % 7) - 3) * 0.9 + "deg");
          e.dataset.c = i % 3;
          e.append(
            H("div.stub6", {}, H("b", {}, "Admit one")),
            H(
              "div.mid6",
              {},
              H("small", {}, o.who + " presents"),
              t,
              H(
                "div.inf6",
                {},
                H("span", {}, "Row ", H("b", {}, String.fromCharCode(65 + (i % 12)))),
                H("span", {}, "Seat ", H("b", {}, String(1 + ((i * 17) % 40)))),
                H("span", {}, d.toLocaleDateString("en-US", { month: "short", day: "numeric" })),
                H("span", {}, "No. " + (no + i)),
              ),
            ),
            H("i.bar6"),
          );
          o.put(t, i);
        });
        o.fit(t, o.U * 104, o.U * 41, o.U * 17, o.U * 5);
      },
      done() {
        cur && cur.append(H("i.seal6", {}, "Used"));
      },
    };
  },
});

Ways.put("crossword", {
  come: "iris",
  n: "Crossword",
  d: "The line fills the squares, letter by letter",
  full: 1,
  need: ["paper", "Caveat,LX Classic"],
  tag: {
    g: "indie jazz lofi folk pop",
    m: "chill nostalgic moody lonely sweet",
    e: [0, 0.65],
    no: "metal bass",
    w: 0.55,
    say: "word words letters puzzle riddle clue question answer game morning coffee sunday spell",
  },
  make(o) {
    let COL = 17,
      ROW = 8,
      s = 9.4,
      g = o.canvas(COL * s, ROW * s, "grid6", 1),
      cells = [],
      at = [],
      hint = H("p.cl6"),
      sheet = H("div.sh6"),
      face = '"Caveat", "LK Hand", cursive',
      box = (c, r, ch, fresh, no) => {
        ((g.fillStyle = "#1d1a22"), g.fillRect(c * s, r * s, s, s));
        if (ch == null) return;
        ((g.fillStyle = fresh ? "#fff2b8" : "#fffdf6"), g.fillRect(c * s + 0.25, r * s + 0.25, s - 0.5, s - 0.5));
        no &&
          ((g.fillStyle = "#55505e"),
          (g.font = "600 2.1px sans-serif"),
          (g.textAlign = "left"),
          (g.textBaseline = "top"),
          g.fillText(no, c * s + 0.8, r * s + 0.8));
        ch &&
          ((g.fillStyle = "#23357e"),
          (g.font = `700 ${s * 0.86}px ${face}`),
          (g.textAlign = "center"),
          (g.textBaseline = "middle"),
          g.fillText(ch, c * s + s / 2, r * s + s * 0.58));
      },
      shown = 0;
    Textures.on(sheet, "paper", 60);
    o.box.append(H("i.tbl6"), sheet);
    sheet.append(H("div.hd6", {}, H("b", {}, "The daily puzzle"), H("span", {}, o.song)), g.el, hint);
    document.fonts && document.fonts.load(`700 20px "Caveat"`, "A").catch(() => {});
    return {
      line(i) {
        let c = 0,
          r = 0,
          rows = [[]];
        o.words(i).forEach((w, j) => {
          let L = [...w.toUpperCase().replace(/[^\p{L}\p{N}]/gu, "")].slice(0, COL);
          if (!L.length) return;
          if (c && c + 1 + L.length > COL) (r++, (c = 0), rows.push([]));
          c && c++;
          rows[r].push([c, L, j]);
          c += L.length;
        });
        let top = Math.max(0, Math.floor((ROW - rows.length) / 2));
        cells = [];
        at = [];
        shown = 0;
        for (let y = 0; y < ROW; y++) for (let x = 0; x < COL; x++) (x * 7 + y * 5 + i * 3) % 11 < 4 ? box(x, y) : box(x, y, "");
        rows.slice(0, ROW).forEach((l, k) => {
          let y = top + k,
            used = new Set();
          l.forEach(([x, L, j]) => {
            box(x - 1, y);
            L.forEach(
              (ch, q) => (
                used.add(x + q),
                box(x + q, y, "", !1, q ? 0 : String(j + 1)),
                cells.push([x + q, y, ch, j, q ? 0 : String(j + 1)])
              ),
            );
            box(x + L.length, y);
          });
          for (let x = 0; x < COL; x++) used.has(x) || box(x, y);
        });
        let l = o.words(i).length;
        hint.textContent = `${i + 1} across: ${l} ${l === 1 ? "word" : "words"}, ${cells.length} letters. What is sung here?`;
      },
      type(i, n) {
        this.to(n, o.text(i));
      },
      to(n, text) {
        // (spaces and signs have no square)
        let k = [...text.slice(0, n)].filter((ch) => /[\p{L}\p{N}]/u.test(ch)).length;
        for (; shown < k && shown < cells.length; shown++) {
          let [x, y, ch, , no] = cells[shown];
          box(x, y, ch, !0, no);
          let p = cells[shown - 2];
          p && box(p[0], p[1], p[2], !1, p[4]);
        }
      },
      word(i, j) {
        // everything up to this word
        let L = o.words(i),
          n = L.slice(0, j).join(" ").length + (j ? 1 : 0);
        this.to(n + (o.quick() || o.still ? L[j].length : Math.min(1, L[j].length)), o.text(i));
        o.quick() || o.still || [...L[j]].forEach((_, q) => o.later(() => this.to(n + q + 1, o.text(i)), q * 38));
      },
      done(i) {
        this.to(1e4, o.text(i));
      },
    };
  },
});
