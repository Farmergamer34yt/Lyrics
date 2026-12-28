// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Game: Name that song
// ----- name that song: the generator performs lines of a song, you say which one it is
var NameSong = {
  MIX: [
    "Queen",
    "ABBA",
    "Michael Jackson",
    "Madonna",
    "Whitney Houston",
    "The Beatles",
    "Fleetwood Mac",
    "Elton John",
    "Bon Jovi",
    "Coldplay",
    "Rihanna",
    "Beyonc\u00e9",
    "Taylor Swift",
    "Ed Sheeran",
    "Adele",
    "Bruno Mars",
    "The Weeknd",
    "Katy Perry",
    "Lady Gaga",
    "Eminem",
    "Kendrick Lamar",
    "Drake",
    "OutKast",
    "Green Day",
    "Nirvana",
    "Linkin Park",
    "The Killers",
    "Imagine Dragons",
    "Billie Eilish",
    "Dua Lipa",
    "Shakira",
    "Bad Bunny",
    "Dolly Parton",
    "Johnny Cash",
    "Backstreet Boys",
    "Britney Spears",
    "Avicii",
    "Daft Punk",
    "U2",
    "Oasis",
  ],
  KMIX: [
    "BTS",
    "BLACKPINK",
    "TWICE",
    "Stray Kids",
    "NewJeans",
    "aespa",
    "IVE",
    "LE SSERAFIM",
    "SEVENTEEN",
    "ENHYPEN",
    "TOMORROW X TOGETHER",
    "Red Velvet",
    "EXO",
    "SHINee",
    "BIGBANG",
    "2NE1",
    "Girls' Generation",
    "ITZY",
    "(G)I-DLE",
    "ATEEZ",
    "MAMAMOO",
    "GOT7",
    "MONSTA X",
    "NCT 127",
    "NCT DREAM",
    "Super Junior",
    "TXT",
    "NMIXX",
    "STAYC",
    "KISS OF LIFE",
    "ILLIT",
    "BABYMONSTER",
    "RIIZE",
    "ZEROBASEONE",
    "KARD",
    "EVERGLOW",
    "fromis_9",
    "OH MY GIRL",
    "Apink",
    "SISTAR",
    "f(x)",
    "Wonder Girls",
    "KARA",
    "T-ARA",
    "WINNER",
    "iKON",
    "DAY6",
    "TREASURE",
    "PSY",
    "IU",
    "Taeyeon",
    "CHUNG HA",
    "Sunmi",
    "HyunA",
    "Jessi",
    "Zico",
    "DEAN",
    "Crush",
    "BIBI",
  ],
  start() {
    Object.assign(NameSong, {
      state: "menu",
      pool: [],
      round: 0,
      score: 0,
      right: 0,
      log: [],
      cur: null,
      fast: Store("lyr_name_fast") ? 1 : 0,
    });
    NameSong.el = H("div.name4");
    document.body.append(NameSong.el);
    document.body.classList.add("quiz4");
    NameSong.menu();
  },
  stop() {
    (NameSong.el && NameSong.el.remove(), (NameSong.el = null), (NameSong.state = ""));
    document.body.classList.remove("quiz4");
    let L = window.__lyr,
      c = document.querySelector("#w .ls .nm4");
    (c && c.remove(), L && (L.idleStyle = null));
  },
  menu(note) {
    NameSong.state = "menu";
    let best = Store(NameSong.fast ? "lyr_name_minute" : "lyr_name") || 0,
      n = Past.list().length,
      f = H("input", {
        type: "text",
        placeholder: "An artist, or a few with commas between them",
        "aria-label": "Artists",
        onKeyDown: (e) => (e.stopPropagation(), e.key === "Enter" && f.value.trim() && NameSong.begin("artist", f.value)),
      });
    NameSong.el.replaceChildren(
      H(
        "div.end4.wide",
        {},
        H("h1", {}, "Name that song"),
        H("p", {}, "Lines of a song appear one by one. The sooner you know it, the more it is worth."),
        segments(
          ["Ten songs", "One minute"],
          NameSong.fast,
          (i) => ((NameSong.fast = i), Store("lyr_name_fast", i || null), NameSong.menu(note)),
        ),
        H(
          "p.sub77",
          {},
          NameSong.fast
            ? "As many songs as you can in sixty seconds. A right answer gives two seconds back, a wrong one takes four."
            : "Three in a row and the points grow. You have three jokers, each of them once.",
        ),
        note && H("p.new", {}, note),
        H(
          "div.row4",
          {},
          f,
          button("Play these", () => f.value.trim() && NameSong.begin("artist", f.value), !0),
        ),
        H(
          "div.row4",
          {},
          button("A mix of well-known ones", () => NameSong.begin("mix")),
          button("A K-pop mix", () => NameSong.begin("kpop")),
          n > 3 && button(`Songs I played (${n})`, () => NameSong.begin("past")),
          button("Leave", () => setPref({ party: 0 })),
        ),
        best > 0 && H("p", {}, `Your best: ${best.toLocaleString("en-US")}`),
      ),
    );
  },
  // songs with lines that can be asked for
  async find(kind, text) {
    let out = [],
      seen = new Set(),
      take = (x) => {
        let raw = x && !x.instrumental && (x.plainLyrics || x.syncedLyrics || "").replace(/^\s*\[[^\]]*\]\s*/gm, "");
        if (!raw) return;
        let t = String(x.trackName || "")
            .replace(/\s*[\[(][^\])]*[\])]|\s+-\s+.*$/g, "")
            .trim(),
          k = plainName(t),
          bad = k.split(" ").filter((w) => w.length > 3),
          lines = [...new Set(raw.split(/\r?\n/).map((l) => l.replace(/\([^)]*\)/g, "").trim()))].filter((l) => {
            let n = l.split(/\s+/).length,
              p = plainName(l);
            return n >= 4 && n <= 10 && l.length < 62 && !(k && p.includes(k)) && !bad.some((w) => p.split(" ").includes(w));
          });
        if (
          !t ||
          !k ||
          seen.has(k) ||
          lines.length < 4 ||
          /karaoke|instrumental|tribute|cover/i.test(x.trackName + x.artistName + (x.albumName || ""))
        )
          return;
        (seen.add(k), out.push({ t, a: x.artistName, lines }));
      },
      same = (x, a) => plainName(x.artistName).includes(plainName(a)),
      ask = async (a) =>
        (
          (await LyricFinder.ask("search", [
            ["artist_name", a],
            ["q", a],
          ])) || []
        )
          .filter((x) => same(x, a))
          .forEach(take);
    if (kind === "past") {
      for (let e of Quiz.mix(Past.list()).slice(0, 16)) {
        let had = Store("lyr_lrc:" + songId(e.a, e.t)),
          raw = (had && had.x) || (await LyricFinder.lrclib(e.a, e.t, e.d));
        raw && take({ trackName: e.t, artistName: e.a, plainLyrics: raw.replace(/^PLAIN::/, "") });
      }
    } else
      await Promise.all(
        (kind === "mix" || kind === "kpop"
          ? Quiz.mix(kind === "mix" ? NameSong.MIX : NameSong.KMIX).slice(0, 7)
          : text
              .split(",")
              .map((s) => s.trim())
              .filter(Boolean)
              .slice(0, 8)
        ).map(ask),
      );
    return Quiz.mix(out);
  },
  async begin(kind, text) {
    NameSong.state = "load";
    let w = fillBar("h1", "Picking songs");
    NameSong.el.replaceChildren(H("div.end4", {}, w));
    setTimeout(() => w.style.setProperty("--k4", 90), 60);
    let me = (NameSong.job = {}),
      list = await NameSong.find(kind, text);
    if (NameSong.job !== me || NameSong.state !== "load") return;
    if (list.length < 4)
      return NameSong.menu(
        list.length
          ? "That gave only " + list.length + " songs. Add another artist."
          : "No songs came back. Check the name or the internet connection.",
      );
    Object.assign(NameSong, {
      pool: list,
      round: 0,
      score: 0,
      right: 0,
      row: 0,
      top: 0,
      log: [],
      again: [kind, text],
      jokers: { two: 1, line: 1, time: 1 },
      end: performance.now() + 6e4,
    });
    NameSong.next();
  },
  next() {
    let n = NameSong.fast ? 1e3 : Math.min(10, NameSong.pool.length);
    if (NameSong.round >= n || (NameSong.fast && performance.now() >= NameSong.end)) return NameSong.finish(NameSong.log.length);
    // (in one minute the songs may come round again, in another order)
    NameSong.round > 0 && NameSong.round % NameSong.pool.length === 0 && (NameSong.pool = Quiz.mix(NameSong.pool));
    let s = NameSong.pool[NameSong.round++ % NameSong.pool.length],
      // same artist first: that makes good wrong answers
      rest = Quiz.mix(NameSong.pool.filter((x) => x !== s))
        .sort((a, b) => (b.a === s.a) - (a.a === s.a) + (Math.random() - 0.5) * 0.6)
        .slice(0, 3),
      list = Quiz.mix([s].concat(rest)),
      many4 = new Set(list.map((x) => plainName(x.a))).size > 1,
      at = Math.floor(Math.random() * Math.max(1, s.lines.length - 4));
    NameSong.cur = {
      s,
      list,
      right: list.indexOf(s),
      clues: [s.lines[at], s.lines[Math.min(s.lines.length - 1, at + 2)], s.lines[(at + 4) % s.lines.length]].filter(
        (x, i, l) => l.indexOf(x) === i,
      ),
      shown: 0,
      t0: performance.now(),
      done: !1,
      look: NameSong.round,
    };
    NameSong.state = "play";
    let c = NameSong.cur;
    c.bar = H("i.time");
    c.ans = Quiz.buttons(
      list.map((x) => (many4 ? x.t + ", " + x.a : x.t)),
      NameSong.pick,
    );
    c.worth = H("span.mul", {}, "");
    c.left = H("span.lv", {}, NameSong.fast ? "" : `${NameSong.round} of ${n}`);
    c.help = H(
      "div.jk77",
      {},
      NameSong.fast
        ? []
        : NameSong.JOKERS.map(([k, t, key]) =>
            H(
              "button",
              { type: "button", disabled: !NameSong.jokers[k], onClick: (e) => (e.currentTarget.blur(), NameSong.joker(k)) },
              H("kbd", {}, key),
              t,
            ),
          ),
    );
    NameSong.el.replaceChildren(
      H("div.hud4", {}, H("b.pts", {}, NameSong.score.toLocaleString("en-US")), c.worth, c.left),
      H("div.box4.on", {}, H("div.tm", {}, c.bar), c.ans, c.help),
    );
    NameSong.style();
    NameSong.clue();
  },
  // every round gets its own picture and lettering, the way a real song would
  style() {
    let c = NameSong.cur,
      show = Home.show[Math.floor(castHash(c.s.t + c.s.a) * Home.show.length)],
      L = window.__lyr,
      m = (Styles[show[0]].m || "").split(" ")[0];
    c.show = show;
    if (!L) return;
    L.idleStyle = { id: show[0], fx: GenFx[NameSong.round % GenFx.length], cols: Inks(DEFAULT_INKS, m, "", NameSong.round) };
    let root = document.querySelector("#w .ls");
    root && ["a", "b", "c"].forEach((k, i) => root.style.setProperty("--" + k, rgbText(L.idleStyle.cols[i])));
  },
  clue() {
    let c = NameSong.cur,
      root = document.querySelector("#w .ls"),
      text = c.clues[c.shown++];
    if (!text || !root) return;
    let box = root.querySelector(".nm4") || root.appendChild(H("div.nm4")),
      words = text.split(/\s+/),
      long = Math.max(4, ...words.map((w) => w.length)),
      shot = H(
        "div.shot.go.e-" + c.show[2] + ".k-" + c.show[1] + ".m-still",
        {
          style: {
            fontFamily: '"Avenir Next Condensed", sans-serif',
            fontSize: `min(${Math.min(88 / long, 9)}vw, ${words.length > 6 ? 10 : 12.5}vh)`,
          },
        },
        words.map((w) =>
          H(
            "span.w",
            {},
            [...w].map((l, j) => H("span.l", { style: { "--j": j } }, l)),
          ),
        ),
      );
    [...box.children].forEach((e) => (e.classList.add("out", "x-riseaway"), setTimeout(() => e.remove(), 400)));
    setTimeout(
      () => (
        box.append(shot),
        [...shot.children].forEach((w, i) =>
          setTimeout(
            () => ((w.dataset.s = "now"), w.previousElementSibling && (w.previousElementSibling.dataset.s = "sung")),
            60 + i * 210,
          ),
        )
      ),
      box.children.length ? 340 : 30,
    );
  },
  SPAN: 24, // seconds per round
  JOKERS: [
    ["two", "Take two away", "H"],
    ["line", "Another line", "N"],
    ["time", "Ten more seconds", "T"],
  ],
  joker(k) {
    let c = NameSong.cur;
    if (NameSong.state !== "play" || NameSong.fast || !c || c.done || !NameSong.jokers[k]) return;
    if (k === "line" && c.shown >= c.clues.length) return toast("All lines are out already");
    NameSong.jokers[k] = 0;
    c.help.children[NameSong.JOKERS.findIndex((x) => x[0] === k)].disabled = !0;
    if (k === "two")
      Quiz.mix([0, 1, 2, 3].filter((i) => i !== c.right))
        .slice(0, 2)
        .forEach((i) => c.ans.children[i] && (c.ans.children[i].disabled = !0));
    else if (k === "line") NameSong.clue();
    else c.t0 = Math.min(performance.now(), c.t0 + 1e4);
  },
  // three in a row: half as much again; five: double
  mul: () => (NameSong.row >= 5 ? 2 : NameSong.row >= 3 ? 1.5 : 1),
  pick(i) {
    let c = NameSong.cur;
    if (NameSong.state === "menu") return;
    if (NameSong.state !== "play" || !c || c.done) return;
    if (i != null && c.ans.children[i] && c.ans.children[i].disabled) return;
    c.done = !0;
    c.at = performance.now();
    let left = clamp01(1 - (c.at - c.t0) / 1e3 / NameSong.SPAN),
      ok = i === c.right,
      mul = (NameSong.row = ok ? NameSong.row + 1 : 0) && NameSong.mul(),
      pts = ok ? Math.round((NameSong.fast ? 300 : 100 + 900 * left) * mul) : 0;
    NameSong.top = Math.max(NameSong.top, NameSong.row);
    NameSong.fast && (NameSong.end += ok ? 2e3 : -4e3);
    ok && (NameSong.right++, (NameSong.score += pts));
    NameSong.log.push({ s: c.s, ok, pts });
    Quiz.mark(c.ans, c.right, i);
    c.worth.textContent = ok ? "+" + pts + (mul > 1 ? `, ${NameSong.row} in a row` : "") : i == null ? "Time is up" : "Not this one";
    NameSong.el.querySelector(".pts").textContent = NameSong.score.toLocaleString("en-US");
    let L = window.__lyr;
    ok && L && L.extra && ((L.extra.cheer = 1), L.extra.drop && NameSong.right % 3 === 0 && L.extra.drop(0.6));
  },
  key: (e) =>
    NameSong.state === "play" && { KeyH: 1, KeyN: 1, KeyT: 1 }[e.code] && !NameSong.fast
      ? (e.repeat || NameSong.joker({ KeyH: "two", KeyN: "line", KeyT: "time" }[e.code]), !0)
      : NameSong.state === "play" && Quiz.KEY[e.code] != null
        ? (e.repeat || NameSong.pick(Quiz.KEY[e.code]), !0)
        : e.key === " " || e.key === "Enter"
          ? NameSong.state === "play"
          : !1,
  tick() {
    let c = NameSong.cur,
      now = performance.now();
    if (NameSong.state !== "play" || !c) return;
    // (the clock stands while the menu is open)
    let gone = now - (NameSong.saw || now);
    NameSong.saw = now;
    if (Menu.isOpen && !c.done) return void ((c.t0 += gone), (NameSong.end += gone));
    let s = (now - c.t0) / 1e3,
      left = (NameSong.end - now) / 1e3;
    if (NameSong.fast) {
      c.left.textContent = Math.max(0, Math.ceil(left)) + " seconds left";
      c.bar.style.transform = `scaleX(${clamp01(left / 60).toFixed(4)})`;
      if (c.done) return void (now - c.at > 750 && NameSong.next());
      c.worth.textContent = NameSong.row > 2 ? `${NameSong.row} in a row` : "";
      c.shown < c.clues.length && s > c.shown * 3.5 && NameSong.clue();
      left <= 0 && NameSong.finish(NameSong.log.length);
      return;
    }
    if (c.done) return void (now - c.at > 2100 && NameSong.next());
    c.bar.style.transform = `scaleX(${clamp01(1 - s / NameSong.SPAN).toFixed(4)})`;
    c.worth.textContent = Math.round(100 + 900 * clamp01(1 - s / NameSong.SPAN)) + " points";
    c.shown < c.clues.length && s > c.shown * 7 && NameSong.clue();
    s >= NameSong.SPAN && NameSong.pick(null);
  },
  finish(n) {
    NameSong.state = "end";
    let store = NameSong.fast ? "lyr_name_minute" : "lyr_name",
      best = Store(store) || 0,
      xp = NameSong.right ? Club.add(NameSong.score / 40) : 0,
      c = document.querySelector("#w .ls .nm4");
    c && c.remove();
    NameSong.score > best && Store(store, NameSong.score);
    NameSong.el.replaceChildren(
      Quiz.end({
        title: NameSong.fast
          ? `${NameSong.right} songs in a minute`
          : NameSong.right === n
            ? "You know them all"
            : `${NameSong.right} of ${n} songs`,
        stars: Math.max(
          NameSong.right ? 1 : 0,
          Math.min(5, Math.round((NameSong.fast ? NameSong.right / 14 : NameSong.score / (n * 950)) * 5)),
        ),
        score: NameSong.score,
        text: NameSong.top > 2 ? `${NameSong.top} in a row at best.` : "The sooner you know it, the more points you get.",
        best: NameSong.score > best && best ? "A new best" : "",
        more: [
          xp > 0 && H("div.xp77", {}, Club.bar(), H("small", {}, "+" + xp)),
          H(
            "ul.lst4",
            {},
            NameSong.log.map((x) =>
              H(
                "li",
                {},
                H(
                  "button",
                  { type: "button", title: "Look it up in Spotify", onClick: () => Sys.search(x.s.t, x.s.a) },
                  H("i.dot4" + (x.ok ? ".on" : "")),
                  H("span", {}, H("b", {}, x.s.t), H("em", {}, x.s.a)),
                ),
              ),
            ),
          ),
        ],
        buttons: [
          button("Again", () => NameSong.begin(...NameSong.again), !0),
          button("Other songs", () => NameSong.menu()),
          button("Leave", () => setPref({ party: 0 })),
        ],
      }),
    );
  },
};
