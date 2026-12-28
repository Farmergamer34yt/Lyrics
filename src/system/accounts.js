// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Accounts that say what plays on another device: Spotify, Last.fm, ListenBrainz
// ---------- accounts ----------
// The players of this computer need no account. These three are for music that plays somewhere else: on a phone, on a TV, on a
// speaker. They work in every version, in a browser too. What they need stays on this computer, and the app never sees a password.
var Accounts = (() => {
  let list = {
      spotify: { n: "Spotify", d: "Follows and controls the music on your phone, TV or speaker." },
      lastfm: { n: "Last.fm", d: "Follows every player that scrobbles, on any device." },
      listenbrainz: { n: "ListenBrainz", d: "The open one. It follows every player that sends listens to it." },
    },
    PORT = 8943,
    SCOPE = "user-read-playback-state user-modify-playback-state user-read-currently-playing playlist-read-private",
    API = "https://api.spotify.com/v1/",
    all = () => Store("lyr_accounts") || {},
    get = (k) => all()[k] || null,
    put = (k, v) => {
      let l = Object.assign({}, all());
      v ? (l[k] = v) : delete l[k];
      Store("lyr_accounts", Object.keys(l).length ? l : null);
      return v;
    },
    changed = () => (window.dispatchEvent(new CustomEvent("players")), window.__nowSoon && window.__nowSoon()),
    form = (o) => new URLSearchParams(o).toString(),
    // ---- SHA-256, because a page that comes from a file has no other way to it
    sha = (s) => {
      let rot = (x, n) => (x >>> n) | (x << (32 - n)),
        prime = (n) => {
          for (let i = 2; i * i <= n; i++) if (n % i === 0) return !1;
          return !0;
        },
        P = [];
      for (let n = 2; P.length < 64; n++) prime(n) && P.push(n);
      let part = (x) => ((x - Math.floor(x)) * 4294967296) | 0,
        K = P.map((p) => part(Math.cbrt(p))),
        h = P.slice(0, 8).map((p) => part(Math.sqrt(p))),
        d = [...s].map((c) => c.charCodeAt(0)),
        n = d.length;
      d.push(128);
      while (d.length % 64 !== 56) d.push(0);
      for (let i = 7; i >= 0; i--) d.push(i > 3 ? 0 : ((n * 8) >>> (i * 8)) & 255);
      for (let o = 0; o < d.length; o += 64) {
        let w = [],
          [a, b, c, e, f, g, i, j] = h;
        for (let t = 0; t < 64; t++) {
          if (t < 16) w[t] = (d[o + t * 4] << 24) | (d[o + t * 4 + 1] << 16) | (d[o + t * 4 + 2] << 8) | d[o + t * 4 + 3];
          else {
            let x = w[t - 15],
              y = w[t - 2];
            w[t] = (w[t - 16] + (rot(x, 7) ^ rot(x, 18) ^ (x >>> 3)) + w[t - 7] + (rot(y, 17) ^ rot(y, 19) ^ (y >>> 10))) | 0;
          }
          let t1 = (j + (rot(f, 6) ^ rot(f, 11) ^ rot(f, 25)) + ((f & g) ^ (~f & i)) + K[t] + w[t]) | 0,
            t2 = ((rot(a, 2) ^ rot(a, 13) ^ rot(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) | 0;
          [j, i, g, f, e, c, b, a] = [i, g, f, (e + t1) | 0, c, b, a, (t1 + t2) | 0];
        }
        h = h.map((x, t) => (x + [a, b, c, e, f, g, i, j][t]) | 0);
      }
      return h.flatMap((x) => [24, 16, 8, 0].map((q) => (x >>> q) & 255));
    },
    url64 = (b) =>
      btoa(String.fromCharCode(...b))
        .replace(/\+/g, "-")
        .replace(/\//g, "_")
        .replace(/=+$/, ""),
    chance = (n) => url64(crypto.getRandomValues(new Uint8Array(n))),
    // ---- where the page of Spotify sends the browser when it is done
    back = () =>
      Sys.can.web ? (/^https?:$/.test(location.protocol) ? location.origin + location.pathname : "") : `http://127.0.0.1:${PORT}/callback`,
    // one question to Spotify. Its answer, or why there is none
    ask = async (way, path, body) => {
      let a = get("spotify"),
        r = await Sys.send(path.startsWith("https:") ? path : API + path, {
          method: way,
          token: await token(),
          json: body ? JSON.stringify(body) : "",
        });
      if (r.status === 401 && a) {
        put("spotify", Object.assign({}, get("spotify"), { until: 0 }));
        throw Error("again");
      }
      if (r.status === 429) throw Object.assign(Error("slow"), { wait: Math.min(120, r.wait || 30) });
      if (r.status === 403) throw Error(/premium/i.test(r.text) ? "Spotify allows this only with Premium" : "Spotify said no");
      if (r.status === 404) throw Error("Open Spotify on one of your devices first");
      if (r.status >= 400 || !r.status) throw Error("Spotify did not answer");
      try {
        return r.text ? JSON.parse(r.text) : null;
      } catch {
        return null;
      }
    },
    // ---- the ticket that Spotify gives out. It is good for an hour, then there is a new one
    waiting = null,
    ticket = async (o) => {
      let r = await Sys.send("https://accounts.spotify.com/api/token", { method: "POST", form: form(o) }),
        v = null;
      try {
        v = JSON.parse(r.text);
      } catch {}
      if (!v || !v.access_token) {
        let e = Error(
          r.status === 400 || r.status === 401
            ? /client/i.test((v || {}).error || "")
              ? "Spotify does not know this Client ID"
              : "Spotify wants you to sign in again"
            : "Spotify did not answer",
        );
        e.gone = r.status === 400 || r.status === 401;
        throw e;
      }
      return { token: v.access_token, until: Date.now() + (v.expires_in || 3600) * 1000, refresh: v.refresh_token };
    },
    token = async () => {
      let a = get("spotify");
      if (!a) throw Error("not linked");
      if (a.token && a.until - 6e4 > Date.now()) return a.token;
      waiting =
        waiting ||
        ticket({ grant_type: "refresh_token", refresh_token: a.refresh, client_id: a.id })
          .then(
            (t) => put("spotify", Object.assign({}, get("spotify") || a, t, { refresh: t.refresh || a.refresh, lost: !1 })).token,
            (e) => {
              // (only when Spotify has said no. Without a network everything stays as it is)
              if (e.gone) (put("spotify", Object.assign({}, a, { token: "", until: 0, lost: !0 })), changed());
              throw e;
            },
          )
          .finally(() => (waiting = null));
      return waiting;
    },
    // ---- signing in
    connect = async (id, step) => {
      id = String(id || "").trim();
      if (!/^[0-9a-f]{32}$/i.test(id)) throw Error("A Client ID has 32 letters and digits. Copy it from the page of your app at Spotify");
      if (!back()) throw Error("Open Lyrics from the web for this, not from a file");
      let ask = { id, state: chance(18), secret: chance(48), back: back(), at: Date.now() },
        go =
          "https://accounts.spotify.com/authorize?" +
          form({
            response_type: "code",
            client_id: id,
            scope: SCOPE,
            redirect_uri: ask.back,
            state: ask.state,
            code_challenge_method: "S256",
            code_challenge: url64(sha(ask.secret)),
          });
      Store("lyr_signin", ask);
      if (Sys.can.web) return void location.assign(go);
      let door = Sys.door("open");
      await Sys.open(go);
      step && step("open");
      return finish(await door);
    },
    // what comes back, as "code=...&state=..." or as the whole address
    finish = async (text) => {
      let ask = Store("lyr_signin"),
        q = new URLSearchParams(
          String(text || "")
            .trim()
            .replace(/^[^?]*\?/, "")
            .replace(/[ #].*$/, ""),
        );
      if (!ask || !ask.state || Date.now() - ask.at > 36e5) throw Error("Start again: that took too long");
      if (q.get("state") !== ask.state) throw Error("That address does not belong to this sign-in");
      if (q.get("error")) throw (Store("lyr_signin", null), Error("Spotify was not linked"));
      let t = await ticket({
        grant_type: "authorization_code",
        code: q.get("code") || "",
        redirect_uri: ask.back,
        client_id: ask.id,
        code_verifier: ask.secret,
      });
      Store("lyr_signin", null);
      put("spotify", Object.assign({ id: ask.id }, t));
      start("spotify");
      changed();
      return !0;
    },
    // the browser version comes back to its own page
    returned = () => {
      let q = new URLSearchParams(location.search);
      if (!Sys.can.web || !q.get("state") || !Store("lyr_signin")) return;
      let text = location.search;
      history.replaceState(null, "", location.pathname + location.hash);
      finish(text).then(
        () => toast("Spotify is linked"),
        (e) => toast(e.message),
      );
    },
    // ---- players that an account stands behind. The rest of the app treats them like a player that a mod has added
    on = {},
    song = (p, s) => {
      p.state = s;
      let key = s ? s.t + "\n" + s.a + "\n" + s.on : "";
      key !== p.key && ((p.key = key), changed());
    },
    // sites that only say which song it is, not where in the song it is: the clock starts when the song turns up
    since = (p, t, a, c, d) => {
      let key = t + "\n" + a,
        now = performance.now();
      if (p.song !== key) ((p.began = p.song === undefined ? now : now - 2500), (p.song = key));
      let at = (now - p.began) / 1000;
      song(p, t ? { t, a, c, d, p: d && at > d + 20 ? d : at, on: !(d && at > d + 20), at: now, loose: !0 } : null);
    },
    pic = (u) => (/^https:\/\//.test(u || "") ? u : ""),
    look = {
      async spotify(p) {
        let t0 = performance.now(),
          r = await ask("GET", "me/player?additional_types=track"),
          i = r && r.item;
        p.device = (r && r.device && r.device.name) || "";
        song(
          p,
          i && i.name && r.currently_playing_type !== "ad"
            ? {
                t: String(i.name),
                a: (i.artists || (i.show ? [{ name: i.show.name }] : [])).map((x) => x.name).join(", "),
                c: pic((((i.album || i).images || [])[1] || ((i.album || i).images || [])[0] || {}).url),
                d: (i.duration_ms || 0) / 1000,
                p: (r.progress_ms || 0) / 1000,
                on: !!r.is_playing,
                at: (t0 + performance.now()) / 2,
                u: /^spotify:track:[A-Za-z0-9]+$/.test(i.uri || "") ? i.uri : "",
              }
            : null,
        );
        return p.state ? (p.state.on ? 3 : 6) : 10;
      },
      async lastfm(p, a) {
        let r = JSON.parse(
            await Sys.get("https://ws.audioscrobbler.com/2.0/", {
              method: "user.getrecenttracks",
              user: a.user,
              api_key: a.key,
              format: "json",
              limit: 1,
            }),
          ),
          l = (r.recenttracks || {}).track,
          s = Array.isArray(l) ? l[0] : l;
        if (r.error)
          throw Object.assign(Error(r.error === 10 || r.error === 26 ? "Last.fm does not know this key" : r.message || "Last.fm said no"), {
            gone: !0,
          });
        if (s && s["@attr"] && s["@attr"].nowplaying === "true")
          since(
            p,
            String(s.name || ""),
            String((s.artist || {})["#text"] || (s.artist || {}).name || ""),
            pic(((s.image || []).slice(-1)[0] || {})["#text"]),
            0,
          );
        else ((p.song = ""), song(p, null));
        return 5;
      },
      async listenbrainz(p, a) {
        let r = JSON.parse(await Sys.get(`https://api.listenbrainz.org/1/user/${encodeURIComponent(a.user)}/playing-now`));
        if (r.code === 404) throw Object.assign(Error("ListenBrainz does not know that name"), { gone: !0 });
        let s = (((r.payload || {}).listens || [])[0] || {}).track_metadata;
        if (s && s.track_name)
          since(
            p,
            String(s.track_name),
            String(s.artist_name || ""),
            "",
            ((s.additional_info || {}).duration_ms || 0) / 1000 || (s.additional_info || {}).duration || 0,
          );
        else ((p.song = ""), song(p, null));
        return 5;
      },
    },
    run = async (k) => {
      let p = on[k],
        wait = 15;
      if (!p) return;
      clearTimeout(p.timer);
      // nobody has to ask a site while the player on this computer says it better, or while the window is closed
      let rest = !p.now && ((Source.native && Source.native.on) || !window.__showing);
      p.now = !1;
      if (!rest) {
        try {
          wait = await look[k](p, get(k) || {});
          p.err !== "" && ((p.err = ""), changed());
        } catch (e) {
          wait = e.wait || (e.message === "again" ? 0.5 : e.gone ? 120 : 15);
          let say = e.message === "again" || e.message === "slow" ? p.err || "" : e.message;
          (say !== p.err && ((p.err = say), changed()), e.gone && song(p, null));
        }
      }
      if (on[k] === p) p.timer = setTimeout(run, wait * 1000, k);
    },
    // the next look comes right now
    soon = (k, ms = 0) => on[k] && ((on[k].now = !0), clearTimeout(on[k].timer), (on[k].timer = setTimeout(run, ms, k))),
    start = (k) => {
      stop(k);
      let p = (on[k] = { name: list[k].n, account: k, state: null, err: "", key: "", now: !0 });
      if (k === "spotify")
        p.control = async (what, to) => {
          let s = p.state,
            went =
              what === "seek"
                ? ["PUT", "me/player/seek?position_ms=" + Math.round(Math.max(0, to) * 1000)]
                : what === "next" || what === "previous"
                  ? ["POST", "me/player/" + what]
                  : // (the app has already turned its picture of the player around)
                    ["PUT", "me/player/" + (s && s.on ? "play" : "pause")];
          try {
            await ask(...went);
          } catch (e) {
            e.message === "again" ? await ask(...went).catch(() => {}) : toast(e.message);
          }
          soon(k, 700);
        };
      ModShelf.players.push(p);
      run(k);
    },
    stop = (k) => {
      let p = on[k];
      if (!p) return;
      clearTimeout(p.timer);
      delete on[k];
      let i = ModShelf.players.indexOf(p);
      i >= 0 && ModShelf.players.splice(i, 1);
    };
  return {
    list,
    back,
    connect,
    finish,
    sha,
    is: (k) => !!get(k),
    lost: (k) => !!(get(k) || {}).lost,
    who: (k) => (get(k) || {}).user || "",
    id: () => (get("spotify") || {}).id || "",
    player: (k) => on[k] || null,
    // a site that only needs a name
    async add(k, o) {
      let user = String(o.user || "").trim(),
        key = String(o.key || "").trim();
      if (!/^[\w.@ -]{2,60}$/.test(user)) throw Error("Type your user name there");
      if (k === "lastfm" && !/^[0-9a-f]{32}$/i.test(key)) throw Error("The key has 32 letters and digits");
      let p = { state: null };
      await look[k](p, { user, key });
      put(k, k === "lastfm" ? { user, key } : { user });
      start(k);
      changed();
    },
    remove(k) {
      (stop(k), put(k, null), k === "spotify" && Store("lyr_signin", null), changed());
    },
    // plays something on the device that is playing now
    async play(uri) {
      let one = /^spotify:(track|episode):/.test(uri);
      await ask("PUT", "me/player/play", one ? { uris: [uri] } : { context_uri: uri });
      soon("spotify", 900);
    },
    async playlists() {
      let r = await ask("GET", "me/playlists?limit=50");
      return ((r && r.items) || [])
        .filter((x) => x && /^spotify:playlist:[A-Za-z0-9]+$/.test(x.uri || ""))
        .map((x) => ({ n: String(x.name), u: x.uri }));
    },
    soon,
    start() {
      Object.keys(list).forEach((k) => get(k) && !get(k).lost && start(k));
      returned();
      document.addEventListener("visibilitychange", () => document.hidden || Object.keys(on).forEach((k) => soon(k)));
      window.addEventListener("hud-lyrics-open", () => Object.keys(on).forEach((k) => soon(k)));
      // linked or unlinked in another tab
      Sys.can.web &&
        window.addEventListener("storage", (e) => {
          if (e.key !== "lyr_accounts") return;
          Object.keys(list).forEach((k) => (get(k) && !get(k).lost ? on[k] || start(k) : stop(k)));
          changed();
        });
    },
  };
})();
