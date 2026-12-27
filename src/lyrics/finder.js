// Finds the words of a song
// ---------- lyrics: the person's own script if there is one, otherwise the open LRCLIB library ----------
var LyricFinder = {
  from: "", // "script", "lrclib", "demo", ""
  async get(artist, track, dur) {
    if (Demo.on && track === Demo.track) return ((LyricFinder.from = "demo"), Demo.lrc);
    let id = songId(artist, track),
      had = Store("lyr_lrc:" + id),
      mod = await LyricFinder.mods(artist, track, dur, !0);
    if (mod) return mod;
    if (had && had.x) return ((LyricFinder.from = had.s || "lrclib"), had.x);
    let own = await Sys.ownLyrics(artist, track).catch(() => "");
    if (own && own.trim()) return ((LyricFinder.from = "script"), own);
    let raw = await LyricFinder.lrclib(artist, track, dur);
    if (!raw && (mod = await LyricFinder.mods(artist, track, dur, !1))) return mod;
    raw && (Store("lyr_lrc:" + id, { x: raw, s: "lrclib" }), listedGenre("lyr_lrcs", "lyr_lrc:" + id, 60));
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
      return null;
    }
  },
  raw: (x) => (x && !x.instrumental ? x.syncedLyrics || (x.plainLyrics ? "PLAIN::" + x.plainLyrics : "") : ""),
  async lrclib(artist, track, dur) {
    let clean = (s) =>
        String(s)
          .replace(/\s*[\[(][^\])]*(feat|ft\.|with|remaster|version|edit|live|mono|stereo|deluxe|bonus)[^\])]*[\])]/gi, "")
          .replace(/\s+-\s+.*(remaster|version|edit|live|mix|mono|stereo).*$/i, "")
          .trim() || s,
      first = String(artist)
        .split(/,| & | feat| ft\.| x /i)[0]
        .trim(),
      ex = await LyricFinder.ask(
        "get",
        [
          ["artist_name", artist],
          ["track_name", track],
        ].concat(dur > 20 ? [["duration", Math.round(dur)]] : []),
      );
    if (ex && ex.syncedLyrics) return ex.syncedLyrics;
    let near = (l) =>
        (Array.isArray(l) ? l : [])
          .filter(
            (x) =>
              LyricFinder.raw(x) &&
              plainName(x.artistName)
                .split(" ")
                .some((w) => w.length > 2 && plainName(artist).includes(w)),
          )
          .map((x) => ({ x, d: dur > 20 && x.duration ? Math.abs(x.duration - dur) : 4 }))
          .filter((y) => y.d < 14)
          .sort((p, q) => !!q.x.syncedLyrics - !!p.x.syncedLyrics || p.d - q.d)[0],
      hit =
        near(
          await LyricFinder.ask("search", [
            ["track_name", clean(track)],
            ["artist_name", first],
          ]),
        ) || near(await LyricFinder.ask("search", [["q", first + " " + clean(track)]]));
    return LyricFinder.raw(hit && hit.x) || LyricFinder.raw(ex);
  },
};
