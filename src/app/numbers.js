// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Your music in numbers: how long, how many songs, which ones the most. It is counted here and stays here
var Numbers = {
  KEEP: 400, // songs, and days
  all: null,
  load() {
    let a = Store("lyr_count");
    return (Numbers.all = a && a.d && a.s ? a : { d: {}, s: {} });
  },
  day(t = Date.now()) {
    let d = new Date(t);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  },
  on: () => Store("lyr_counts") !== !1,
  key: "",
  heard: 0,
  at: 0,
  was: 0,
  dirty: 0,
  tick() {
    let N = Numbers,
      L = window.__lyr,
      now = performance.now(),
      // (a window in the background is only woken once a minute. More than that, and the computer was asleep)
      gone = Math.min(75, (now - N.was) / 1000);
    N.was = now;
    if (!N.on() || !L || !L.meta || !L.meta.track || Source.kind === "demo" || !(L.isPlaying && L.isPlaying())) return;
    let a = N.all || N.load(),
      id = L.meta.track + "\n" + L.meta.artist,
      day = (a.d[N.day()] = a.d[N.day()] || [0, 0]); // seconds, songs
    if (N.key !== id) ((N.key = id), (N.heard = N.at = 0), (gone = Math.min(15, gone)));
    // the same song from the start again counts once more
    let re = L.re || 0;
    if (N.heard >= 30 && re < 20 && N.at - re > 30) N.heard = 0;
    N.at = re;
    let before = N.heard;
    N.heard += gone;
    day[0] += gone;
    (a.h = a.h || Array(24).fill(0))[new Date().getHours()] += gone;
    // [title, artist, how often, seconds, cover, last time]
    let s = (a.s[id] = a.s[id] || [L.meta.track, L.meta.artist, 0, 0, "", 0]);
    s[3] += gone;
    s[5] = Date.now();
    if (/^https:/.test(L.meta.art || "")) s[4] = L.meta.art;
    // (half a minute of it counts as heard)
    if (before < 30 && N.heard >= 30) (s[2]++, day[1]++);
    if (++N.dirty > 5) N.save();
  },
  save() {
    let N = Numbers,
      a = N.all;
    if (!a || !N.dirty) return;
    N.dirty = 0;
    let ids = Object.keys(a.s),
      days = Object.keys(a.d).sort();
    // (the ones that were heard the least and longest ago go first)
    if (ids.length > N.KEEP)
      ids
        .sort((x, y) => a.s[x][2] - a.s[y][2] || a.s[x][5] - a.s[y][5])
        .slice(0, ids.length - N.KEEP)
        .forEach((k) => delete a.s[k]);
    days.slice(0, Math.max(0, days.length - N.KEEP)).forEach((k) => delete a.d[k]);
    Store("lyr_count", a);
  },
  long: (s) => (s < 60 ? "under a minute" : s < 3600 ? `${Math.round(s / 60)} min` : `${(s / 3600).toFixed(s < 36000 ? 1 : 0)} h`),
  sum() {
    let a = Numbers.all || Numbers.load(),
      l = Object.values(a.s).filter((x) => x[2] > 0),
      by = {},
      days = Object.keys(a.d);
    l.forEach((x) => (by[x[1]] = by[x[1]] || [x[1], 0, 0]) && ((by[x[1]][1] += x[2]), (by[x[1]][2] += x[3])));
    // how many days in a row, up to today (or yesterday, when today has not begun)
    let row = 0,
      n = a.d[Numbers.day()] ? 0 : 1;
    while (a.d[Numbers.day(Year.back(n))] && row < 999) (row++, n++);
    return {
      time: days.reduce((n, k) => n + a.d[k][0], 0),
      plays: days.reduce((n, k) => n + a.d[k][1], 0),
      songs: l.sort((x, y) => y[2] - x[2] || y[3] - x[3]),
      artists: Object.values(by).sort((x, y) => y[1] - x[1] || y[2] - x[2]),
      row,
      since: days.sort()[0] || "",
      last: Array.from({ length: 14 }, (_, i) => Numbers.day(Year.back(13 - i))).map((k) => [k, (a.d[k] || [0])[0]]),
    };
  },
  section() {
    let N = Numbers,
      s = N.sum();
    if (!N.on()) return null;
    if (!s.songs.length)
      return [
        H("h2", {}, "Your music in numbers"),
        H("p", {}, "Play a few songs, and this shows what you hear the most. It is counted on this device and stays here."),
      ];
    let top = Math.max(...s.last.map((x) => x[1]), 60),
      name = (k) => new Date(k + "T12:00").toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" }),
      fact = (v, t) => H("div", {}, H("b", {}, v), H("span", {}, t));
    return [
      H("h2", {}, "Your music in numbers"),
      H(
        "div.num82",
        {},
        H(
          "div.num82-f",
          {},
          fact(N.long(s.time), "with Lyrics"),
          fact(String(s.plays), s.plays === 1 ? "song heard" : "songs heard"),
          fact(String(s.artists.length), s.artists.length === 1 ? "artist" : "artists"),
          fact(String(s.row), s.row === 1 ? "day in a row" : "days in a row"),
        ),
        H(
          "div.num82-d",
          { role: "img", "aria-label": "The last 14 days" },
          s.last.map(([k, v]) =>
            H(
              "i",
              { title: `${name(k)}: ${v ? N.long(v) : "nothing"}` },
              H("u", { style: { height: Math.max(v ? 6 : 2, (v / top) * 100) + "%" } }),
            ),
          ),
        ),
        H(
          "ol.num82-l",
          {},
          s.songs
            .slice(0, 5)
            .map((x) =>
              H("li", {}, H("span", {}, H("b", {}, x[0]), H("em", {}, x[1])), H("small", {}, x[2] === 1 ? "once" : x[2] + " times")),
            ),
        ),
        H("div.row4", {}, button("Make a picture", N.picture, !0)),
      ),
      Year.section(),
    ];
  },
  // the numbers as a poster, to keep or to send
  async picture() {
    let N = Numbers,
      s = N.sum(),
      [W, Hh] = [1080, 1920],
      cv = H("canvas", { width: W, height: Hh }),
      g = cv.getContext("2d"),
      fit = (t, font, size, wide) => {
        do g.font = `${size}px ${font}`;
        while (g.measureText(t).width > wide && (size -= 2) > 20);
        return size;
      },
      cut = (t, wide) => {
        if (g.measureText(t).width <= wide) return t;
        while (t.length > 1 && g.measureText(t + "\u2026").width > wide) t = t.slice(0, -1);
        return t.trim() + "\u2026";
      };
    await Promise.all(["LX Poster"].map((f) => document.fonts.load(`80px "${f}"`, "Ag0").catch(() => {})));
    g.fillStyle = "#1b1022";
    g.fillRect(0, 0, W, Hh);
    // the days as a wall of color
    let top = Math.max(...s.last.map((x) => x[1]), 60),
      cols = ["#ff4f7d", "#ffc931", "#2fb6a8", "#6d5bff", "#ff6b35"];
    s.last.forEach(([, v], i) => {
      let h = 26 + (v / top) * 420;
      g.fillStyle = cols[i % 5];
      g.fillRect(90 + i * 64.6, 900 - h, 50, h);
    });
    g.textBaseline = "alphabetic";
    g.fillStyle = "#fff6ea";
    g.font = '112px "LX Poster", Impact, sans-serif';
    g.fillText("My music", 88, 214);
    g.font = "500 38px system-ui, sans-serif";
    g.fillStyle = "#cdbfd6";
    g.fillText(
      `${N.long(s.time)}, ${s.plays} ${s.plays === 1 ? "song" : "songs"}, ${s.artists.length} ${s.artists.length === 1 ? "artist" : "artists"}`,
      90,
      280,
    );
    g.fillText("The last 14 days", 90, 960);
    let y = 1110;
    s.songs.slice(0, 5).forEach((x, i) => {
      g.fillStyle = cols[i];
      g.font = '84px "LX Poster", Impact, sans-serif';
      g.fillText(String(i + 1), 90, y + 34);
      g.fillStyle = "#fff6ea";
      g.font = "700 46px system-ui, sans-serif";
      g.fillText(cut(x[0], 640), 180, y);
      g.fillStyle = "#cdbfd6";
      g.font = "500 34px system-ui, sans-serif";
      g.fillText(cut(x[1], 640), 180, y + 46);
      g.textAlign = "right";
      g.fillText(x[2] === 1 ? "once" : x[2] + " times", W - 90, y + 16);
      g.textAlign = "left";
      y += 134;
    });
    g.fillStyle = "#cdbfd6";
    g.font = "500 30px system-ui, sans-serif";
    g.fillText("Counted by Lyrics", 90, Hh - 76);
    let blob = await new Promise((ok) => cv.toBlob(ok, "image/png"));
    try {
      let said = await Packs.give(blob, `My music ${N.day()}`, ".png", "image/png");
      said && toast(said);
    } catch (e) {
      toast(e.message);
    }
  },
  row: () =>
    settingRow(
      "Count what I hear",
      "For Your music in numbers, on the page Songs. Nothing leaves this device.",
      H(
        "div.row4",
        {},
        segments(["On", "Off"], Numbers.on() ? 0 : 1, (i) => (Store("lyr_counts", i ? !1 : null), Menu.again())),
        button("Start from zero", () => (Store("lyr_count", null), Numbers.load(), toast("The numbers start again"))),
      ),
    ),
};
Numbers.was = performance.now();
setInterval(Numbers.tick, 5e3);
window.addEventListener("pagehide", Numbers.save);
document.addEventListener("visibilitychange", () => document.hidden && Numbers.save());
