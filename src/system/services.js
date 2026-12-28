// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// The music services: what they are called, where their web players are, and which of them are linked
// ---------- which players count ----------
// Every system has its own way to say what plays. Here they all have the same names, so the page Players looks the same everywhere.
// (own: there is a program for it, not only a web player)
var Services = {
  spotify: {
    own: 1,
    n: "Spotify",
    web: "https://open.spotify.com/",
    find: "https://open.spotify.com/search/%s",
    get: "https://www.spotify.com/download/",
  },
  music: { own: 1, n: "Apple Music", web: "https://music.apple.com/", find: "https://music.apple.com/search?term=%s" },
  ytmusic: { n: "YouTube Music", web: "https://music.youtube.com/", find: "https://music.youtube.com/search?q=%s" },
  youtube: { n: "YouTube", web: "https://www.youtube.com/", find: "https://www.youtube.com/results?search_query=%s" },
  tidal: { own: 1, n: "TIDAL", web: "https://tidal.com/", find: "https://tidal.com/search?q=%s" },
  deezer: { own: 1, n: "Deezer", web: "https://www.deezer.com/", find: "https://www.deezer.com/search/%s" },
  amazon: { own: 1, n: "Amazon Music", web: "https://music.amazon.com/", find: "https://music.amazon.com/search/%s" },
  soundcloud: { n: "SoundCloud", web: "https://soundcloud.com/", find: "https://soundcloud.com/search?q=%s" },
  qobuz: { own: 1, n: "Qobuz", web: "https://play.qobuz.com/" },
  pandora: { n: "Pandora", web: "https://www.pandora.com/" },
  bandcamp: { n: "Bandcamp", web: "https://bandcamp.com/", find: "https://bandcamp.com/search?q=%s" },
};
// the service behind an address on the web
var serviceAt = (u) => {
  let h = String(u).split("/")[2] || "";
  return /(^|\.)music\.youtube\.com$/.test(h)
    ? "ytmusic"
    : /(^|\.)music\.apple\.com$/.test(h)
      ? "music"
      : (/(?:^|\.)(spotify|youtube|tidal|deezer|soundcloud|qobuz|pandora|bandcamp)\.com$/.exec(h) || [])[1] ||
        (/(^|\.)music\.amazon\.[a-z.]+$/.test(h) ? "amazon" : "");
};
var Links = {
  // what runs and what is installed, as far as the system says it: [{ app, name, browser, playing, title, artist }] and ["spotify", ...]
  runs: [],
  has: [],
  // what the person has linked: { spotify: "app", ytmusic: "web" }
  all: () => Store("lyr_linked") || {},
  is: (k) => Links.all()[k] || "",
  set(k, how) {
    let l = Object.assign({}, Links.all());
    how ? (l[k] = how) : delete l[k];
    Store("lyr_linked", Object.keys(l).length ? l : null);
    window.dispatchEvent(new CustomEvent("players"));
  },
  // (before 7.5 the Mac kept this in another way)
  start() {
    if (!Sys.can.apps || Store("lyr_linked")) return;
    ["spotify", "music"].forEach((k) => Store("lyr_app_" + k) && Links.set(k, "app"));
  },
  // only players that are linked, or any player at all?
  get only() {
    return !!Store("lyr_only") && Object.keys(Links.all()).length > 0;
  },
  set only(v) {
    Store("lyr_only", v ? 1 : null);
    window.dispatchEvent(new CustomEvent("players"));
  },
  // the same for a window that asks the system by itself
  wish() {
    let l = Links.all(),
      k = Object.keys(l);
    // (most systems only say which browser plays, not which page)
    Object.values(l).includes("web") && k.push("browser");
    return { linked: k, only: Links.only };
  },
  async look() {
    let [a, b] = await Promise.all([Sys.players().catch(() => []), Sys.services().catch(() => [])]);
    Links.runs = Array.isArray(a) ? a : [];
    Links.has = Array.isArray(b) ? b : [];
    return Links;
  },
  // opens the program of a service, or its web player. Gives "app" or "web"
  async open(k) {
    let s = Services[k];
    if (Links.has.includes(k) || Links.runs.some((r) => r.app === k && !r.browser)) {
      if (await Sys.openApp(k).catch(() => false)) return "app";
    }
    await Sys.open(s.web);
    return "web";
  },
  // a song without a link: the service looks for it
  search(k, t, a) {
    let s = Services[k] && Services[k].find ? Services[k] : Services[Object.keys(Links.all()).find((x) => Services[x].find) || "spotify"];
    toast("Press play in " + s.n);
    return Sys.open(s.find.replace("%s", encodeURIComponent(`${t} ${a}`.trim())));
  },
};
