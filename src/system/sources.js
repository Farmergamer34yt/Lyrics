// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Where the music comes from: players on this computer, players in the browser, the demo
// ---------- where the music comes from: the Spotify and Music apps, a player in the browser, or the demo ----------
// What runs inside the tab of a music site. It only reads what is playing and presses play, pause, next or a spot on the time line.
// Chrome runs it beside the page and not in it: what the page shows can be read, the page's own variables cannot.
var readPage = function (cmd, val) {
  try {
    var D = document,
      q = function (s) {
        return D.querySelector(s);
      },
      tx = function (s) {
        var e = q(s);
        return e ? (e.textContent || "").trim() : "";
      },
      at = function (s, a) {
        var e = q(s);
        return e ? e.getAttribute(a) || "" : "";
      },
      sec = function (s) {
        var m = String(s).match(/(?:(\d+):)?(\d+):(\d+)/);
        return m ? (m[1] ? m[1] * 3600 : 0) + m[2] * 60 + +m[3] : null;
      },
      tap = function (s) {
        var e = q(s);
        return e ? (e.click(), 1) : 0;
      },
      h = location.hostname,
      M = [].slice
        .call(D.querySelectorAll("video,audio"))
        .filter(function (m) {
          return m.duration > 20 && isFinite(m.duration);
        })
        .sort(function (a, b) {
          return a.paused - b.paused || b.currentTime - a.currentTime;
        })[0],
      S = navigator.mediaSession,
      I = S && S.metadata,
      Z = window.dzPlayer,
      K = null;
    try {
      K = window.MusicKit && window.MusicKit.getInstance();
    } catch (e) {}
    if (cmd) {
      if (cmd === "seek") {
        if (M && !/spotify/.test(h)) return ((M.currentTime = val), "ok");
        if (K && K.seekToTime) return (K.seekToTime(val), "ok");
        if (Z && Z.control) return (Z.control.seek(val / Z.getDuration()), "ok");
        return "no";
      }
      if (cmd === "playpause") {
        if (Z && Z.control) return (Z.control.togglePause(), "ok");
        if (
          tap(
            '[data-testid="control-button-playpause"],.playControl,[data-test="pause"],[data-test="play"],[data-qa="pause_button"],[data-qa="play_button"]',
          )
        )
          return "ok";
        if (M) return (M.paused ? M.play() : M.pause(), "ok");
        return "no";
      }
      if (cmd === "next") {
        if (Z && Z.control) return (Z.control.nextSong(), "ok");
        if (K && K.skipToNextItem) return (K.skipToNextItem(), "ok");
        return tap(
          'ytmusic-player-bar .next-button,.ytp-next-button,[data-testid="control-button-skip-forward"],.skipControl__next,[data-test="next"],[data-qa="skip_button"],.nextbutton',
        )
          ? "ok"
          : "no";
      }
      if (K && K.skipToPreviousItem) return (K.skipToPreviousItem(), "ok");
      if (Z && Z.control) return (Z.control.prevSong(), "ok");
      return tap(
        'ytmusic-player-bar .previous-button,[data-testid="control-button-skip-back"],.skipControl__previous,[data-test="previous"],.prevbutton',
      )
        ? "ok"
        : "no";
    }
    var r = {
      t: I ? I.title || "" : "",
      a: I ? I.artist || "" : "",
      c: I && I.artwork && I.artwork.length ? I.artwork[I.artwork.length - 1].src : "",
      p: M ? M.currentTime : null,
      d: M ? M.duration : null,
      on: M ? !M.paused : !!S && S.playbackState === "playing",
      x: 0, // 1: only whole seconds are known
      n: Date.now(),
    };
    if (/music\.youtube/.test(h)) {
      var v = +at("#progress-bar", "aria-valuenow"),
        w = +at("#progress-bar", "aria-valuemax");
      if (w > 0) ((r.d = w), (r.p == null || Math.abs(r.p - v) > 2.5) && ((r.p = v), (r.x = 1)));
      r.t = tx("ytmusic-player-bar .title") || r.t;
      r.a = r.a || tx("ytmusic-player-bar .byline a");
    } else if (/open\.spotify/.test(h)) {
      r.t = tx('[data-testid="context-item-link"]') || r.t;
      r.a =
        [].slice
          .call(D.querySelectorAll('[data-testid="context-item-info-artist"]'))
          .map(function (e) {
            return e.textContent;
          })
          .join(", ") || r.a;
      r.p = sec(tx('[data-testid="playback-position"]'));
      r.d = sec(tx('[data-testid="playback-duration"]'));
      r.on = (S && S.playbackState === "playing") || /paus/i.test(at('[data-testid="control-button-playpause"]', "aria-label"));
      r.x = 1;
    } else if (/soundcloud/.test(h)) {
      r.t = at(".playbackSoundBadge__titleLink", "title") || r.t;
      r.a = at(".playbackSoundBadge__lightLink", "title") || r.a;
      if (r.p == null)
        ((r.p = sec(tx(".playbackTimeline__timePassed"))),
          (r.d = sec(tx(".playbackTimeline__duration"))),
          (r.x = 1),
          (r.on = !!q(".playControl.playing")));
    } else if (/deezer/.test(h) && Z && Z.getCurrentSong) {
      var z = Z.getCurrentSong() || {};
      ((r.t = z.SNG_TITLE || r.t), (r.a = z.ART_NAME || r.a), (r.p = Z.getPosition()), (r.d = Z.getDuration()), (r.on = !!Z.isPlaying()));
    } else if (/music\.apple/.test(h) && K && K.nowPlayingItem) {
      ((r.t = K.nowPlayingItem.title || r.t), (r.a = K.nowPlayingItem.artistName || r.a));
      if (r.p == null) ((r.p = K.currentPlaybackTime), (r.d = K.currentPlaybackDuration), (r.x = 1));
      r.on = !!K.isPlaying;
    } else if (/tidal/.test(h)) {
      r.t = tx('[data-test="footer-track-title"]') || r.t;
      r.a = tx('#footerPlayer [data-test="grid-item-detail-text-title-artist"]') || r.a;
      if (r.p == null) r.on = !!q('[data-test="pause"]');
    } else if (/bandcamp/.test(h)) {
      r.t = r.t || tx(".track_info .title") || tx(".trackTitle");
      r.a = r.a || tx("#band-name-location .title");
    }
    // the numbers beside the time line, for players that keep their sound to themselves
    if (r.p == null) {
      r.p = sec(tx('[data-test="current-time"],[data-testid="elapsed_time"],[data-qa="elapsed_time"],.slider-counter-current'));
      r.d = sec(tx('[data-test="duration"],[data-testid="remaining_time"],[data-qa="remaining_time"],.slider-counter-max'));
      r.x = 1;
    }
    return JSON.stringify(r);
  } catch (e) {
    return "";
  }
};
var WEB_PLAYERS =
  "music\\.youtube\\.com|(www|m)\\.youtube\\.com/watch|open\\.spotify\\.com|soundcloud\\.com|(www\\.)?deezer\\.com|(listen\\.)?tidal\\.com|music\\.apple\\.com|music\\.amazon\\.[a-z.]+|www\\.pandora\\.com|[^/]+\\.bandcamp\\.com|play\\.qobuz\\.com";
// What osascript runs: goes through the open tabs of the browsers that are running, and only touches the music sites above.
var browserScript =
  'function run(a){var o=[],c=a[0],R=new RegExp("^https?://("+a[1]+")"),only=a[2],n=a.slice(3);n.forEach(function(b){try{var A=Application(b);if(!A.running())return;var s=b==="Safari";A.windows().forEach(function(w){var U=[];try{U=w.tabs.url()}catch(e){return}for(var i=0;i<U.length;i++){if(!U[i]||!R.test(U[i])||(only&&only!==b+"|"+U[i].split("/")[2]))continue;var t=w.tabs[i],r={b:b,u:U[i]};try{r.v=(s?A.doJavaScript(c,{in:t}):t.execute({javascript:c}))||""}catch(e){r.e=(e.errorNumber||"")+" "+(e.message||e)}o.push(r)}})}catch(e){o.push({b:b,e:(e.errorNumber||"")+" "+(e.message||e),x:1})}});return JSON.stringify(o)}';
var BROWSERS = ["Google Chrome", "Safari", "Arc", "Microsoft Edge", "Brave Browser", "Vivaldi", "Opera"];
var siteName = (u) => {
  let h = (String(u).split("/")[2] || "").replace(/^(www|m)\./, "");
  return /music\.youtube/.test(h)
    ? "YouTube Music"
    : /youtube/.test(h)
      ? "YouTube"
      : /spotify/.test(h)
        ? "Spotify"
        : /soundcloud/.test(h)
          ? "SoundCloud"
          : /deezer/.test(h)
            ? "Deezer"
            : /tidal/.test(h)
              ? "TIDAL"
              : /apple/.test(h)
                ? "Apple Music"
                : /amazon/.test(h)
                  ? "Amazon Music"
                  : /pandora/.test(h)
                    ? "Pandora"
                    : /bandcamp/.test(h)
                      ? "Bandcamp"
                      : /qobuz/.test(h)
                        ? "Qobuz"
                        : h;
};
// video titles carry more than the name of the song
var tidyTitle = (t, a, u) => {
  t = String(t || "").trim();
  a = String(a || "").trim();
  if (/youtube\.com\/watch/.test(u || "")) {
    t = t.replace(/\s*[\[(][^\])]*(official|video|audio|lyric|visuali[sz]er|remaster|\bhd\b|\b4k\b|\bmv\b|m\/v)[^\])]*[\])]/gi, "").trim();
    let m = /^(.{1,60}?)\s+[-\u2013\u2014|]\s+(.+)$/.exec(t);
    m ? ((a = m[1]), (t = m[2])) : (a = a.replace(/\s*-\s*Topic$|VEVO$|\s+Official$/i, "").replace(/([a-z])([A-Z])/g, "$1 $2"));
  }
  return [t.trim(), a.trim()];
};
// the same for a video in a browser when nobody says which site it is: only names that are clearly those of a video are changed
var tidyVideo = (t, a) => {
  let marks = /[\[(][^\])]*\b(official|lyrics?|visuali[sz]er|audio|video|mv|m\/v)\b[^\])]*[\])]/i.test(t || ""),
    channel = /VEVO$|\s-\s*Topic$/.test(a || "");
  let out = marks || channel ? tidyTitle(t, a, "https://www.youtube.com/watch") : [t, a];
  NightSongs.hear(t, out);
  return out;
};
var Webs = {
  state: null, // what the tab said last: { t, a, c, p, d, on, at, b, u }
  status: {}, // per browser: "ok", "off" (its one switch is off), "no" (macOS said no), "idle" (no music tab)
  quiet: 0,
  get on() {
    return !!Store("lyr_web");
  },
  set on(v) {
    Store("lyr_web", v ? 1 : null);
    v ? Webs.loop() : ((Webs.state = null), clearTimeout(Webs.timer));
  },
  shell: (code, only) => Sys.tabs(BROWSERS, browserScript, code, WEB_PLAYERS, only),
  // tabs that show only whole seconds: every look narrows down where the song really is
  clock(key, n, at, on) {
    let c = Webs.ck;
    if (!c || c.key !== key || !on || n + 1 - at <= c.lo + 0.02 || n - at >= c.hi - 0.02) c = Webs.ck = { key, lo: n - at, hi: n + 1 - at };
    else ((c.lo = Math.max(c.lo, n - at)), (c.hi = Math.min(c.hi, n + 1 - at)));
    return on ? at + (c.lo + c.hi) / 2 : n + 0.5;
  },
  read(list, at) {
    let best = null;
    Webs.status = {};
    (list || []).forEach((r) => {
      if (r.e) {
        Webs.status[r.b] = /1743|[Nn]ot authori[sz]ed/.test(r.e)
          ? "no"
          : /^(8|12) |turned off|Allow JavaScript|enable.*JavaScript/i.test(r.e)
            ? "off"
            : Webs.status[r.b] || "idle";
        return;
      }
      let v = null;
      try {
        v = JSON.parse(r.v);
        typeof v === "string" && (v = JSON.parse(v));
      } catch {}
      Webs.status[r.b] = "ok";
      if (!v || !v.t || v.p == null) return;
      let [t, a] = NightSongs.hear(v.t, tidyTitle(v.t, v.a, r.u)),
        key = a + " - " + t,
        // the tab says when it looked, by the same clock as this page
        then4 = v.n ? performance.now() - (Date.now() - v.n) : at,
        s = {
          t,
          a,
          c: /^https?:/.test(v.c || "") ? v.c : "",
          d: v.d || 0,
          on: !!v.on,
          at: Math.abs(then4 - at) < 8e3 ? then4 : at,
          b: r.b,
          u: r.u,
          key,
        };
      if (v.x) {
        // some sites do not say whether they play, but their seconds move or stand still
        let l = Webs.last;
        if (l && l.key === key && s.at - l.at > 900) s.on = v.p !== l.p ? !0 : s.at - l.at > 1200 ? !1 : s.on;
        (!l || l.key !== key || l.p !== v.p) && (Webs.last = { key, p: v.p, at: s.at });
      }
      s.p = v.x ? Webs.clock(key, v.p, s.at / 1e3, s.on) : v.p;
      if (!best || (s.on && !best.on) || (s.on === best.on && Webs.state && Webs.state.u === s.u)) best = s;
    });
    return best;
  },
  async look() {
    let t0 = performance.now(),
      out = "";
    try {
      out = await Webs.shell(`(${readPage})()`);
    } catch {}
    let list = null;
    try {
      list = JSON.parse(
        String(out || "")
          .trim()
          .split("\n")
          .pop() || "[]",
      );
    } catch {
      /1743|[Nn]ot authori[sz]ed/.test(out) && (Webs.status = { any: "no" });
    }
    let was = Webs.state;
    Webs.state = Webs.read(list, (t0 + performance.now()) / 2) || (was && performance.now() - was.at < 6e3 ? was : null);
    window.dispatchEvent(new CustomEvent("players"));
    return Webs.state;
  },
  loop() {
    clearTimeout(Webs.timer);
    if (!Webs.on || !Sys.can.tabs) return;
    // nothing to look for while the Spotify or Music app is playing
    let busy = !window.__showing || (Source.native && Source.native.on);
    (busy ? Promise.resolve() : Webs.look()).then(() => {
      let s = Webs.state;
      // (looking through the tabs is work for the browser, too. At the end of a song it looks right when the next one begins)
      let left = s && s.on && s.d ? (s.d - s.p) * 1e3 - (performance.now() - s.at) : 9e9,
        key = s ? s.key + s.on : "";
      key !== Webs.was && ((Webs.was = key), window.__nowSoon && window.__nowSoon());
      Webs.timer = setTimeout(Webs.loop, busy ? 4e3 : !s ? 4e3 : !s.on ? 2200 : left > 400 && left < 2500 ? left + 250 : 2000);
    });
  },
  send(cmd, val) {
    let s = Webs.state;
    if (!s) return Promise.resolve("");
    let c = cmd === "playpause" ? "playpause" : /next/.test(cmd) ? "next" : /prev/.test(cmd) ? "prev" : "seek";
    if (c === "seek") val = +(/([\d.]+)/.exec(cmd) || [0, 0])[1];
    // show it at once; the next look corrects it
    if (c === "playpause") ((s.p += s.on ? (performance.now() - s.at) / 1e3 : 0), (s.at = performance.now()), (s.on = !s.on));
    if (c === "seek") ((s.p = val), (s.at = performance.now()), (Webs.ck = null));
    return Webs.shell(`(${readPage})(${JSON.stringify(c)},${+val || 0})`, s.b + "|" + s.u.split("/")[2]).then(
      (r) => (setTimeout(Webs.loop, 250), r),
    );
  },
};
// a song without sound, written for this app, to see what it does before anything is linked
var Demo = {
  on: !1,
  track: "Paper City Lights",
  artist: "The demo",
  genre: "Synthwave",
  file: "paper-city-lights",
  list: {},
  // Words, tune and sound of both demo songs were made for this app: see tools/music.py
  start(kind) {
    Demo.list.one = Demo.list.one || { track: Demo.track, artist: Demo.artist, genre: Demo.genre, file: Demo.file, ways: Demo.ways };
    let d = kind === "kpop" ? KpopDemo : Demo.list.one;
    Demo.hush();
    Object.assign(Demo, d, DemoSongs[d.file], { on: !0, pos: 0, at: performance.now(), play: !0 });
    Demo.sing();
    window.dispatchEvent(new CustomEvent("players"));
  },
  // the notes for Hit the beat, made with the tune
  notes() {
    let d = DemoSongs[Demo.file];
    d.q = d.q || {
      m: { id: "demo" },
      dir: Demo.file,
      title: Demo.track,
      artist: Demo.artist,
      by: "",
      map: Object.assign(MapText.read(`title: ${Demo.track}\nartist: ${Demo.artist}\n` + d.map), { id: Demo.file, by: "" }),
    };
    return d.q;
  },
  // the music. Where it cannot be played the words still run, on a clock
  sound: null,
  wait: 0,
  async sing() {
    let url = `demo/${Demo.file}.mp3`,
      el = (Demo.sound = new Audio()),
      mine = () => Demo.sound === el && Demo.on,
      go = async (src) => {
        ((el.src = src), await el.play());
        if (!mine()) return el.pause();
        ((Demo.wait = 0), Demo.look());
        Demo.play || el.pause();
      };
    el.volume = 0.85;
    // (the words wait for the first sound, but not for long)
    Demo.wait = performance.now() + 4000;
    try {
      // (a page from a file may play a sound, but not look into it: led through the listener it would be silent)
      location.protocol === "file:" || (await Promise.race([WebPlayer.through(el), new Promise((r) => setTimeout(r, 1200))]));
      // app windows play best what is already in their memory; a page on the web can begin before everything is loaded
      let whole = async () => go(URL.createObjectURL(await (await fetch(url)).blob())),
        ways = Sys.name !== "web" && location.protocol !== "file:" ? [whole, () => go(url)] : [() => go(url), whole];
      await ways[0]().catch((e) => {
        if (mine()) return ways[1]();
        throw e;
      });
    } catch {
      if (!mine()) return;
      ((Demo.sound = null), Object.assign(Demo, { wait: 0, pos: 0, at: performance.now() }));
    }
  },
  hush() {
    let el = Demo.sound;
    Demo.sound = null;
    el && (el.pause(), el.removeAttribute("src"), el.load());
  },
  // where the music is right now
  look() {
    let el = Demo.sound;
    if (Demo.wait > performance.now()) Object.assign(Demo, { pos: 0, at: performance.now() });
    else if (el && Demo.play && !el.paused) Object.assign(Demo, { pos: el.currentTime, at: performance.now() });
  },
  stop() {
    Demo.on = !1;
    Demo.hush();
    window.dispatchEvent(new CustomEvent("players"));
  },
  now: () => (Demo.look(), Demo.pos + (Demo.play ? (performance.now() - Demo.at) / 1e3 : 0)),
  send(cmd) {
    let p = Demo.now(),
      m = /position to ([\d.]+)/.exec(cmd),
      el = Demo.sound;
    Object.assign(Demo, {
      pos: m ? +m[1] : /next|prev/.test(cmd) ? 0 : p,
      at: performance.now(),
      play: cmd === "playpause" ? !Demo.play : Demo.play,
    });
    if (el) {
      (m || /next|prev/.test(cmd)) && (el.currentTime = Demo.pos);
      Demo.play ? el.paused && el.play().catch(() => 0) : el.pause();
    }
    return Promise.resolve("");
  },
};
// picks the one that plays; the apps come first, then the browser, then the demo
var Source = {
  native: null,
  kind: "",
  pick(row, mid) {
    // (some systems list the sound of this window as one more player: the demo song must not make way for itself)
    if (row[1] === document.title && !row[2]) row.length = 0;
    let ok = row.length >= 6 && row[1],
      on = ok && row[0] === "playing";
    Source.native = ok ? { on, t: row[1], a: row[2] } : null;
    // an app that says what it plays is linked; Music sometimes plays without saying what (a fault of some macOS 26 versions)
    let k = window.__player === "music" ? "music" : "spotify",
      st = !Sys.can.apps ? "" : ok ? "ok" : row.length >= 6 && row[0] === "playing" ? "dumb" : "";
    // (other systems leave out by themselves what is not linked)
    if (ok && Sys.can.apps && Links.only && !Links.is(k)) ((ok = on = !1), (Source.native = null), (row.length = 0));
    if (st && Apps[k].state !== st)
      ((Apps[k].state = st), ok && Store("lyr_app_" + k, 1), window.dispatchEvent(new CustomEvent("players")));
    let w = Webs.state;
    if (w && Links.only && !Links.is(serviceAt(w.u))) w = null;
    if (on && Demo.on) Demo.stop();
    if (Demo.on) {
      if (Demo.now() >= Demo.dur - 0.2) Demo.stop();
      else
        return (
          (Source.kind = "demo"),
          [
            Demo.play ? "playing" : "paused",
            Demo.track,
            Demo.artist,
            "",
            String(Demo.pos + (Demo.play ? (mid - Demo.at) / 1e3 : 0)),
            String(Demo.dur),
          ]
        );
    }
    // players that mods have added
    let q = ModShelf.players.filter((x) => x.state),
      p = q.find((x) => x.first && x.state.on) || (!on && !(w && w.on) && (q.find((x) => x.state.on) || (!ok && !w && q[0])));
    if (p) {
      let s = p.state;
      ((Source.kind = "mod"), (Source.mod = p));
      return [s.on ? "playing" : "paused", s.t, s.a, s.c, String(s.p + (s.on ? (mid - s.at) / 1e3 : 0)), String(s.d)];
    }
    if (!on && w && (w.on || !ok || Source.kind === "web"))
      return (
        (Source.kind = "web"),
        [w.on ? "playing" : "paused", w.t, w.a, w.c, String(w.p + (w.on ? (mid - w.at) / 1e3 : 0)), String(w.d)]
      );
    return ((Source.kind = ok ? "app" : ""), null);
  },
  // commands go to whatever is playing
  send(cmd) {
    if (Source.kind === "mod" && Source.mod) {
      let to = /seek|position/.test(cmd) ? +(/([\d.]+)\s*$/.exec(cmd) || [0, 0])[1] : 0,
        s = Source.mod.state,
        what = cmd === "playpause" ? "toggle" : /next/.test(cmd) ? "next" : /prev/.test(cmd) ? "previous" : "seek";
      // shown at once; the next answer of the player corrects it
      if (s && what === "toggle") ((s.p += s.on ? (performance.now() - s.at) / 1e3 : 0), (s.at = performance.now()), (s.on = !s.on));
      if (s && what === "seek") ((s.p = to), (s.at = performance.now()));
      return Promise.resolve(Source.mod.control && Source.mod.control(what, to));
    }
    return Source.kind === "web" ? Webs.send(cmd) : Source.kind === "demo" ? Demo.send(cmd) : null;
  },
};
// the two apps on this Mac
var Apps = {
  spotify: { n: "Spotify", app: "Spotify", state: "" },
  music: { n: "Apple Music", app: "Music", state: "" },
  // "missing", "closed", "ask" (macOS has not been asked yet or said no), "ok"
  async check(k, ask) {
    let a = Apps[k],
      out = await Sys.app(k, ask || !!Store("lyr_app_" + k));
    out = String(out).trim();
    a.asked = a.asked || ask;
    a.state = /^(playing|paused|stopped|fast forwarding|rewinding)$/i.test(out)
      ? a.state === "dumb"
        ? "dumb"
        : "ok"
      : /1743|not authori[sz]ed/i.test(out)
        ? "no"
        : ["missing", "closed", "ask"].includes(out)
          ? out
          : out
            ? "ask"
            : "missing";
    a.state === "ok" && Store("lyr_app_" + k, 1);
    window.dispatchEvent(new CustomEvent("players"));
    return a.state;
  },
  async open(k) {
    let a = Apps[k];
    await Sys.openApp(k);
    for (let i = 0; i < 12; i++) {
      await new Promise((r) => setTimeout(r, 700));
      if ((await Apps.check(k, i > 1)) === "ok") break;
    }
    return a.state;
  },
  // the playlists of the Music library
  async playlists() {
    try {
      return (await Sys.playlists()) || [];
    } catch {
      return [];
    }
  },
  playlist: (n) => Sys.playlist(n),
  // "https://open.spotify.com/playlist/ID?si=..." or "spotify:playlist:ID"
  link(s) {
    let m =
      /open\.spotify\.com\/(?:intl-[a-z-]+\/)?(track|album|playlist|artist)\/([A-Za-z0-9]{8,40})/.exec(s) ||
      /^spotify:(track|album|playlist|artist):([A-Za-z0-9]{8,40})$/.exec(String(s).trim());
    return m ? { kind: m[1], uri: `spotify:${m[1]}:${m[2]}` } : null;
  },
  // (on the device where the music plays, when the account is linked and the app on this computer is quiet)
  async playLink(uri) {
    if (!/^spotify:(track|album|playlist|artist):[A-Za-z0-9]+$/.test(uri)) return "";
    let p = Accounts.player("spotify");
    if (p && p.state && !(Source.native && window.__player === "spotify"))
      try {
        return await Accounts.play(uri);
      } catch {}
    return Sys.playLink(uri);
  },
};
// songs that were shown before, newest first
var Past = {
  list: () => Store("lyr_past") || [],
  async add(np, dur) {
    if (!np || !np.title || Source.kind === "demo") return;
    let mod = Source.kind === "mod" && Source.mod,
      kind = Source.kind === "web" ? "web" : mod ? (mod.account === "spotify" ? "spotify" : "other") : window.__player || "spotify",
      e = {
        t: np.title,
        a: np.artist,
        c: /^https?:/.test(np.art || "") ? np.art : "",
        k: kind,
        u: kind === "web" ? (Webs.state || {}).u : (mod && mod.state && mod.state.u) || "",
        at: Date.now(),
        d: Math.round(dur || 0),
      };
    // a cover that only this window has: a small copy is kept
    if (/^\/cover\//.test(np.art || "")) e.c = await Past.small(np.art);
    if (kind === "spotify" && !e.u) {
      let u = await Sys.songLink();
      (window.__np || {}).title === e.t && /^spotify:track:/.test(u) && (e.u = u);
    }
    let l = Past.list().filter((x) => x.t !== e.t || x.a !== e.a);
    (l.unshift(e), Store("lyr_past", l.slice(0, 60)), window.dispatchEvent(new CustomEvent("players")));
  },
  small: (src) =>
    new Promise((ok) => {
      let i = new Image();
      i.onerror = () => ok("");
      i.onload = () => {
        let c = document.createElement("canvas"),
          s = Math.min(i.naturalWidth, i.naturalHeight);
        c.width = c.height = 88;
        try {
          c.getContext("2d").drawImage(i, (i.naturalWidth - s) / 2, (i.naturalHeight - s) / 2, s, s, 0, 0, 88, 88);
          ok(c.toDataURL("image/jpeg", 0.72));
        } catch {
          ok("");
        }
      };
      i.src = src;
    }),
  async play(e) {
    let go = (r) => (toast("Playing " + e.t), r);
    if (/^https:\/\//.test(e.u || "")) return go(Sys.open(e.u));
    if (/^spotify:/.test(e.u || "")) return go(Apps.playLink(e.u));
    if (e.k === "music" && Sys.can.apps) return go(Sys.playSong(e.t, e.a));
    if (Sys.can.web && (await Sys.playSong(e.t, e.a))) return go("");
    return Links.search(e.k, e.t, e.a);
  },
};
