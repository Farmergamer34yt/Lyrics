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
    Object.assign(NameSong, { state: "menu", pool: [], round: 0, score: 0, right: 0, log: [], cur: null });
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
    let best = Store("lyr_name") || 0,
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
        H("p", {}, "Lines of a song appear one by one. The sooner you know it, the more it is worth. Ten rounds."),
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
    Object.assign(NameSong, { pool: list, round: 0, score: 0, right: 0, log: [], again: [kind, text] });
    NameSong.next();
  },
  next() {
    let n = Math.min(10, NameSong.pool.length);
    if (NameSong.round >= n) return NameSong.finish(n);
    let s = NameSong.pool[NameSong.round++],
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
    NameSong.el.replaceChildren(
      H("div.hud4", {}, H("b.pts", {}, NameSong.score.toLocaleString("en-US")), c.worth, H("span.lv", {}, `${NameSong.round} of ${n}`)),
      H("div.box4.on", {}, H("div.tm", {}, c.bar), c.ans),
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
  pick(i) {
    let c = NameSong.cur;
    if (NameSong.state === "menu") return;
    if (NameSong.state !== "play" || !c || c.done) return;
    c.done = !0;
    c.at = performance.now();
    let left = clamp01(1 - (c.at - c.t0) / 1e3 / NameSong.SPAN),
      ok = i === c.right,
      pts = ok ? Math.round(100 + 900 * left) : 0;
    ok && (NameSong.right++, (NameSong.score += pts));
    NameSong.log.push({ s: c.s, ok, pts });
    Quiz.mark(c.ans, c.right, i);
    c.worth.textContent = ok ? "+" + pts : i == null ? "Time is up" : "Not this one";
    NameSong.el.querySelector(".pts").textContent = NameSong.score.toLocaleString("en-US");
    let L = window.__lyr;
    ok && L && L.extra && ((L.extra.cheer = 1), L.extra.drop && NameSong.right % 3 === 0 && L.extra.drop(0.6));
  },
  key: (e) =>
    NameSong.state === "play" && Quiz.KEY[e.code] != null
      ? (e.repeat || NameSong.pick(Quiz.KEY[e.code]), !0)
      : e.key === " " || e.key === "Enter"
        ? NameSong.state === "play"
        : !1,
  tick() {
    let c = NameSong.cur,
      now = performance.now();
    if (NameSong.state !== "play" || !c) return;
    if (Menu.isOpen && !c.done) return void (c.t0 += 16);
    let s = (now - c.t0) / 1e3;
    if (c.done) return void (now - c.at > 2100 && NameSong.next());
    c.bar.style.transform = `scaleX(${clamp01(1 - s / NameSong.SPAN).toFixed(4)})`;
    c.worth.textContent = Math.round(100 + 900 * clamp01(1 - s / NameSong.SPAN)) + " points";
    c.shown < c.clues.length && s > c.shown * 7 && NameSong.clue();
    s >= NameSong.SPAN && NameSong.pick(null);
  },
  finish(n) {
    NameSong.state = "end";
    let best = Store("lyr_name") || 0,
      c = document.querySelector("#w .ls .nm4");
    c && c.remove();
    NameSong.score > best && Store("lyr_name", NameSong.score);
    NameSong.el.replaceChildren(
      Quiz.end({
        title: NameSong.right === n ? "You know them all" : `${NameSong.right} of ${n} songs`,
        stars: Math.max(NameSong.right ? 1 : 0, Math.min(5, Math.round((NameSong.score / (n * 850)) * 5))),
        score: NameSong.score,
        text: "The sooner you know it, the more points you get.",
        best: NameSong.score > best && best ? "A new best" : "",
        more: H(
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
        buttons: [
          button("Again", () => NameSong.begin(...NameSong.again), !0),
          button("Other songs", () => NameSong.menu()),
          button("Leave", () => setPref({ party: 0 })),
        ],
      }),
    );
  },
};
