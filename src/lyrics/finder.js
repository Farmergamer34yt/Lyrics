// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Finds the words of a song
// ---------- lyrics: the person's own script if there is one, otherwise the open LRCLIB library ----------
var LyricFinder = {
  from: "", // "script", "lrclib", "demo", ""
  broke: !1, // the library did not answer: worth another try
  async get(artist, track, dur) {
    LyricFinder.broke = !1;
    if (Demo.on && track === Demo.track) return ((LyricFinder.from = "demo"), Demo.lrc);
    let mine = WordsFile.own(artist, track);
    if (mine) return mine;
    let id = songId(artist, track),
      had = Store("lyr_lrc:" + id),
      mod = await LyricFinder.mods(artist, track, dur, !0);
    if (mod) return mod;
    // (what older versions have kept was looked up less carefully, so it only counts when there is no connection)
    if (had && had.x && had.v > 1) return ((LyricFinder.from = had.s || "lrclib"), had.x);
    let own = await Sys.ownLyrics(artist, track).catch(() => "");
    if (own && own.trim()) return ((LyricFinder.from = "script"), own);
    let raw = await LyricFinder.lrclib(artist, track, dur);
    if (!raw && (mod = await LyricFinder.mods(artist, track, dur, !1))) return mod;
    if (!raw && LyricFinder.broke && had && had.x) return ((LyricFinder.from = "lrclib"), had.x);
    raw && (Store("lyr_lrc:" + id, { x: raw, s: "lrclib", v: 2 }), listedGenre("lyr_lrcs", "lyr_lrc:" + id, 200));
    LyricFinder.from = raw ? "lrclib" : "";
    return raw || "";
  },
  // places that mods have added: before the open library, or when it does not know the song
  async mods(artist, track, dur, first) {
    for (let l of ModShelf.lyrics.filter((x) => x.first === first)) {
      try {
        let r = await l.find({ title: track, artist, length: dur || 0 });
        if (Array.isArray(r))
          r = r
            .map((x) =>
              typeof x === "string"
                ? x
                : `[${String(Math.floor(x.start / 60)).padStart(2, "0")}:${(x.start % 60).toFixed(2).padStart(5, "0")}]${x.text}`,
            )
            .join("\n");
        if (r && String(r).trim()) return ((LyricFinder.from = "mod"), /^\s*\[\d+:\d/m.test(r) ? String(r) : "PLAIN::" + r);
      } catch (e) {
        console.warn("lyrics", l.name, e);
      }
    }
    return "";
  },
  ask: async (path, args) => {
    try {
      return JSON.parse(await Sys.get("https://lrclib.net/api/" + path, Object.fromEntries(args)));
    } catch {
      // (a song that it does not know is an answer, too. This is none)
      LyricFinder.broke = !0;
      return null;
    }
  },
  async lrclib(artist, track, dur) {
    let song = { artist, track, dur },
      name = Lrc.title(track),
      first = Lrc.singer(artist),
      ex = await LyricFinder.ask(
        "get",
        [
          ["artist_name", artist],
          ["track_name", track],
        ].concat(dur > 20 ? [["duration", Math.round(dur)]] : []),
      );
    if (ex && ex.syncedLyrics && Lrc.timed(ex.syncedLyrics, dur)) return Lrc.raw(ex, dur);
    let near = async (...args) => Lrc.best(await LyricFinder.ask("search", args), song),
      hit = await near(["track_name", name], ["artist_name", first]);
    if (!hit || !hit.times) {
      let more = await near(["q", first + " " + name]);
      more && (!hit || more.cost < hit.cost) && (hit = more);
    }
    // names that are written another way: only the title, and then the length has to be right
    if (!hit && !(ex && ex.plainLyrics) && dur > 20) hit = await near(["track_name", name]);
    return Lrc.raw(hit && hit.x, dur) || Lrc.raw(ex, dur);
  },
};
