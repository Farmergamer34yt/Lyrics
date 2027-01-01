// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Finds out which genre a song has
// ---------- genre of the song: the music store knows, the words and the sound help out ----------
var GenreOrder =
  "holiday kids metal punk bass synth kpop latin reggae country gospel lofi hiphop rnb soul jazz classic folk indie edm rock pop".split(
    " ",
  );
var genreOf = (name) => GenreOrder.find((k) => GenreRe.find((x) => x[0] === k)[1].test(name || "")) || "";
var songId = (artist, track) => String(artist).trim().toLowerCase() + "|" + String(track).trim().toLowerCase();
var plainName = (s) =>
  String(s || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\(.*?\)|\[.*?\]|\s-\s.*$|feat\..*$|ft\..*$/g, " ")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
var Store = (k, v) => {
  try {
    if (v === undefined) return JSON.parse(localStorage.getItem(k) || "null");
    v === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v));
  } catch {}
  return v === undefined ? null : v;
};
// small lists that would otherwise grow forever
var listedGenre = (list, key, max) => {
  let l = (Store(list) || []).filter((k) => k !== key);
  (l.push(key), l.length > max && Store(l.shift(), null), Store(list, l));
};
// (older versions kept a note about every song here, and nobody ever read it)
setTimeout(() => {
  try {
    for (let k of Object.keys(localStorage)) k.startsWith("hud_song:") && localStorage.removeItem(k);
  } catch {}
}, 2e4);
var GenreFind = {
  // what is known without asking anyone: { g, by: "you" | "store", name }
  known(artist, track) {
    if (Demo.on && track === Demo.track) return { g: genreOf(Demo.genre), by: "demo", name: Demo.genre };
    let id = songId(artist, track),
      mine = (Store("lyr_genre_mine") || {})[id] || (Store("lyr_genre_mine") || {})["*" + plainName(artist)];
    if (mine) return { g: mine, by: "you" };
    let night = NightSongs.find(artist, track);
    if (night) return { g: "haunt", by: "list", name: Genres.haunt.n };
    let c = Store("lyr_gen:" + id);
    return c ? { g: genreOf(c.n) || c.g, by: "store", name: c.n } : null;
  },
  choose(artist, track, g, wholeArtist) {
    let all = Store("lyr_genre_mine") || {},
      key = wholeArtist ? "*" + plainName(artist) : songId(artist, track);
    (g ? (all[key] = g) : (delete all[key], delete all["*" + plainName(artist)]), Store("lyr_genre_mine", all));
    window.dispatchEvent(new CustomEvent("genre-set"));
  },
  async ask(artist, track) {
    let id = songId(artist, track),
      term = (plainName(artist) + " " + plainName(track)).trim(),
      out = await Sys.get("https://itunes.apple.com/search", { media: "music", entity: "song", limit: 8, term }, 8),
      list = [];
    try {
      list = JSON.parse(out).results || [];
    } catch {
      return null;
    }
    let a0 = plainName(artist),
      t0 = plainName(track),
      hit =
        list.find((r) => plainName(r.artistName).includes(a0.split(" ")[0]) && plainName(r.trackName).startsWith(t0.slice(0, 12))) ||
        list.find((r) => plainName(r.artistName) === a0) ||
        list.find((r) => a0 && plainName(r.artistName).includes(a0));
    if (!hit || !hit.primaryGenreName) return null;
    let v = { n: hit.primaryGenreName, d: Math.round((hit.trackTimeMillis || 0) / 1e3) };
    (Store("lyr_gen:" + id, v), listedGenre("lyr_gens", "lyr_gen:" + id, 1500));
    return { g: genreOf(v.n), by: "store", name: v.n };
  },
  // no answer from the store: judge by the words and how fast they come
  guess(T, bpm, prof) {
    if (Kpop.hangul(T)) return "kpop";
    let w = [];
    T.forEach((l) => l.words.forEach((x) => w.push(bareWord(x.s))));
    if (w.length < 16) return "";
    let sung = T.filter((l) => l.words.length),
      dur = Math.max(20, sung[sung.length - 1].t - sung[0].t),
      rate = w.length / dur,
      c = (l) => (w.filter((x) => (" " + l + " ").includes(" " + x + " ")).length / w.length) * 100,
      es = c("que de la el en y mi te los las por con una como para amor corazon noche baila esta quiero"),
      s = {
        hiphop:
          (rate - 2.6) * 1.6 +
          c(
            "money cash bitch bitches ho hoes gang block hood whip yeah ayy drip ice racks bands opps homie rap mic flow trap plug glock dope",
          ) *
            0.8,
        country:
          c("truck boots whiskey dirt road creek tailgate porch cowboy cowgirl beer mama daddy fields jesus tennessee texas georgia") *
          1.25,
        metal:
          c("blood death hell flames demons throne ashes doom darkness burn destroy slaughter grave gods war") * 0.75 +
          (bpm > 150 ? 0.4 : 0),
        latin: es * 0.16,
        gospel: c("lord jesus god holy hallelujah praise saviour savior worship grace amen glory") * 0.8,
        edm: (rate < 1.1 ? 0.6 : 0) + (bpm > 118 && bpm < 134 ? 0.5 : 0) + c("dancefloor drop bass rave dj club lights") * 0.6,
        lofi: rate < 1.2 && bpm < 92 ? 0.7 : 0,
        rnb: c("body tonight touch slow baby skin lips sheets bedroom") * 0.34,
      },
      best = Object.keys(s).reduce((x, k) => (s[k] > s[x] ? k : x), "hiphop");
    return s[best] > 1 ? best : "";
  },
};
