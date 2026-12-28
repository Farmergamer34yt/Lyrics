// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Everything that talks to the computer goes through here: what is playing, play and pause, files, window, translation
// ---------- the system under the app ----------
// Everything that depends on the computer goes through Sys, so the rest of the app is the same everywhere.
// Three ways to answer: a shell around the page that sets window.LyricsHost (see docs/PORTING.md), the Mac shell, or the page itself in a browser.
var Sys = (() => {
  let quote = (s) => "'" + String(s == null ? "" : s).replace(/'/g, "'\\''") + "'",
    // The window around the page runs commands, but only with the key it handed over at the very start (see system/lock.js).
    // Both are taken before anything else runs, so that a mod can neither read the key nor get in between.
    way = Object.fromEntries(
      ["run", "ui"].map((n) => {
        let h = window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers[n];
        if (!h) return [n, null];
        let post = h.postMessage.bind(h);
        return [n, { postMessage: (c) => post(KEY ? { k: KEY, c } : c) }];
      }),
    ),
    pipe = (n) => way[n],
    text = (r) => (r == null ? "" : String(r)),
    sh = (c) => (way.run ? way.run.postMessage(c).then(text) : Promise.reject(Error("no shell"))),
    home = "$HOME/Library/Application Support/LyricsApp/Scripts",
    BASE = '"$HOME/Library/Application Support/LyricsApp"',
    MODS = '"$HOME/Library/Application Support/LyricsApp/Mods"',
    // writes a file in pieces that fit into a command, and only when all of it has arrived it takes the place of the old one
    put = async (f, d) => {
      let blob = d instanceof Blob ? d : new Blob([d]),
        b = await Depot.b64(blob),
        step = 96000,
        n = Math.max(1, Math.ceil(b.length / step)),
        o = "";
      for (let i = 0; i < n; i++)
        o = await sh(
          (i ? "" : `mkdir -p "$(dirname ${f})" && `) +
            `printf %s ${quote(b.slice(i * step, (i + 1) * step))} | base64 -D ${i ? ">>" : ">"} ${f}.part` +
            (i < n - 1 ? "" : ` && [ "$(wc -c < ${f}.part | tr -d ' ')" = ${blob.size} ] && mv -f ${f}.part ${f} && echo ok`),
        );
      if (!/ok/.test(o)) throw Error("The file could not be saved. Is the disk full?");
    },
    // a path inside the folder for mods: a file of a kind that mods may have, or the folder of a mod
    inside = (p, folder) => {
      p = String(p);
      let s = Depot.safe(p);
      if (s || (folder && /^[\w-]+$/.test(p))) return s || p;
      throw Error(p + " is not a file that a mod can have");
    },
    js = (code, ...a) => `osascript -l JavaScript -e ${quote(code)} ${a.map(quote).join(" ")}`,
    BUNDLE = { spotify: ["com.spotify.client", "Spotify"], music: ["com.apple.Music", "Music"] },
    dirs = null, // where the listener lives and where it keeps its notes
    Mac = {
      name: "mac",
      can: { sound: 1, apps: 1, tabs: 1, window: 1, own: 1 },
      now: () => sh("__NOWPLAYING__"),
      // (Nothing goes into a command that was not checked here first. Code of mods runs in the same page, and it can call
      // most parts of the app with whatever it likes. String(x) comes first, so that a thing cannot be one text now and another one later.)
      player(e, app) {
        let to = Number(e.to),
          what =
            e.do === "seek" && isFinite(to)
              ? "set player position to " + to.toFixed(3)
              : { playpause: "playpause", next: "next track", previous: "previous track" }[e.do];
        if (!what) return Promise.resolve("");
        return sh(`osascript -e 'tell application "${app === "music" ? "Music" : "Spotify"}" to ${what}'`);
      },
      get: (url, args = {}, wait = 9) =>
        sh(
          `curl -s -G --max-time ${Number(wait) || 9} -A "Lyrics" ${quote(url)} ${Object.keys(args)
            .map((k) => "--data-urlencode " + quote(k + "=" + args[k]))
            .join(" ")}`,
        ),
      open: (url) => ((url = String(url || "")), /^https?:\/\//.test(url) ? sh(`open ${quote(url)}`) : Promise.resolve("")),
      search: (t, a) => sh(`open ${quote("spotify:search:" + encodeURIComponent(t + " " + a))}`),
      // where the person says which apps may be read
      allow: () => sh('open "x-apple.systempreferences:com.apple.preference.security?Privacy_Automation"'),
      copy: (t) => sh(`printf %s ${quote(t)} | pbcopy`),
      paste: () => sh("pbpaste | head -c 4000"),
      // "missing", "closed", "ask" (nobody has said yes yet), "no", or what it does: "playing", "paused"
      app(k, ask) {
        let [id, n] = BUNDLE[k];
        return sh(
          `d=$(mdfind "kMDItemCFBundleIdentifier == '${id}'" 2>/dev/null | head -1); [ -z "$d" ] && for p in "/Applications/${n}.app" "/System/Applications/${n}.app" "$HOME/Applications/${n}.app"; do [ -d "$p" ] && d="$p"; done; [ -z "$d" ] && { echo missing; exit; }; pgrep -x "${n}" >/dev/null || { echo closed; exit; }; ${ask ? `osascript -e 'tell application "${n}" to player state as string' 2>&1` : "echo ask"}`,
        ).then((o) => (/1743|not authori[sz]ed/i.test(o) ? "no" : o.trim()));
      },
      openApp: (k) => sh(`open -a "${BUNDLE[k][1]}"`),
      players: async () => [],
      services: async () => [],
      // a question with a ticket. Only to Spotify, whatever somebody asks for
      send(url, o = {}) {
        let q = (s) => '"' + String(s).replace(/[\\"]/g, "\\$&") + '"',
          m = String(o.method || "GET"),
          l = [`url = ${q(url)}`, `request = ${q(m)}`, 'write-out = "\\n%{http_code}"'];
        o.token && l.push(`header = ${q("Authorization: Bearer " + o.token)}`);
        o.json && l.push('header = "Content-Type: application/json"', `data = ${q(o.json)}`);
        o.form && l.push(`data = ${q(o.form)}`);
        m === "GET" || o.json || o.form || l.push('header = "Content-Length: 0"');
        if (
          !/^https:\/\/(accounts|api)\.spotify\.com\/[^\s]*$/.test(url) ||
          !/^(GET|POST|PUT)$/.test(m) ||
          l.some((x) => /[\r\n\0]/.test(x))
        )
          return Promise.reject(Error("not allowed"));
        return sh(`curl -s --max-time 9 -K - <<'LYRICS_END'\n${l.join("\n")}\nLYRICS_END`).then((t) => {
          let m = /^([\s\S]*)\n(\d{3})\s*$/.exec(t) || [0, "", 0];
          return { text: m[1], status: +m[2], wait: 0 };
        });
      },
      // the way back after signing in on a page of the browser: answers one address on this computer, for ten minutes at most
      door(what) {
        let turn = Date.now(),
          t = "${TMPDIR:-/tmp}/lyrics-door",
          page =
            "<!doctype html><meta charset=utf-8><title>Lyrics</title><body style='margin:0;min-height:100vh;display:grid;place-content:center;background:#17131f;color:#fff;font:600 28px system-ui;text-align:center'>Done. You can close this page and go back to Lyrics.",
          head = (s, n) =>
            `HTTP/1.1 ${s}\\r\\nContent-Type: text/html; charset=utf-8\\r\\nContent-Length: ${n}\\r\\nCache-Control: no-store\\r\\nReferrer-Policy: no-referrer\\r\\nConnection: close\\r\\n\\r\\n`;
        if (what === "close") return sh(`echo ${turn} > "${t}.turn"`);
        return sh(
          `t="${t}"; echo ${turn} > "$t.turn"; mine() { [ "$(cat "$t.turn" 2>/dev/null)" = ${turn} ] && [ $SECONDS -lt 600 ]; }
while mine; do
  rm -rf "$t.${turn}"; mkdir -m 700 "$t.${turn}" || exit; f="$t.${turn}"; mkfifo "$f/in"; : > "$f/out"
  nc -l 127.0.0.1 8943 <>"$f/in" >"$f/out" 2>/dev/null & p=$!
  while mine && kill -0 $p 2>/dev/null && ! grep -q . "$f/out"; do sleep 0.2; done
  l=$(head -1 "$f/out" | tr -d '\r'); q=
  case "$l" in
    "GET /callback?"*) q=\${l#GET /callback?}; q=\${q%% *}; printf '${head("200 OK", page.length)}' > "$f/r"; printf %s ${quote(page)} >> "$f/r";;
    *) printf '${head("404 Not Found", 0)}' > "$f/r";;
  esac
  [ -n "$l" ] && { cat "$f/r" > "$f/in" & w=$!; sleep 0.7; kill $w 2>/dev/null; }
  kill $p 2>/dev/null; wait $p 2>/dev/null; rm -rf "$f"
  [ -n "$q" ] && { printf %s "$q"; exit; }
  [ -n "$l" ] || sleep 0.3
done`,
        ).then((o) => (o ? o : Promise.reject(Error("nobody came back"))));
      },
      playlists: () =>
        sh(`pgrep -x Music >/dev/null && ${js('JSON.stringify(Application("Music").userPlaylists.name())')} 2>/dev/null`).then((o) =>
          JSON.parse(o || "[]"),
        ),
      playlist: (n) => sh(js("function run(a){Application('Music').userPlaylists.byName(a[0]).play()}", n)),
      playSong: (t, a) =>
        sh(
          js(
            "function run(a){var m=Application('Music');m.libraryPlaylists[0].tracks.whose({_and:[{name:a[0]},{artist:a[1]}]})[0].play()}",
            t,
            a,
          ),
        ),
      playLink: (uri) =>
        // (links come from other people, too)
        ((uri = String(uri)), 1) &&
        /^spotify:(track|album|playlist|episode):[A-Za-z0-9]{10,40}$/.test(uri) &&
        sh(
          `open -g -a Spotify; for i in 1 2 3 4 5 6 7 8; do pgrep -x Spotify >/dev/null && break; sleep 0.5; done; osascript -e 'tell application "Spotify" to play track "${uri}"'`,
        ),
      songLink: () => sh(`osascript -e 'tell application "Spotify" to get spotify url of current track' 2>/dev/null`).then((o) => o.trim()),
      tabs: (browsers, runner, code, sites, only) =>
        sh(
          `set --; for b in ${browsers.map(quote).join(" ")}; do pgrep -x "$b" >/dev/null && set -- "$@" "$b"; done; [ $# -gt 0 ] && osascript -l JavaScript -e ${quote(runner)} ${quote(code)} ${quote(sites)} ${quote(only || "")} "$@" 2>&1`,
        ),
      // the person's own scripts, if there are any (docs/PORTING.md, "Scripts of your own")
      ownLyrics: (artist, track) => sh(`[ -x "${home}/lyrics.sh" ] && "${home}/lyrics.sh" ${quote(artist)} ${quote(track)}`),
      ownRules: (key) =>
        sh(`[ -x "${home}/rules.sh" ] && "${home}/rules.sh" ${quote(key)}`).then((o) => (o.trim() ? o : Promise.reject(Error("none")))),
      canTranslate: () => sh(`[ -x "${home}/translate.sh" ] && echo 1`).then((o) => /1/.test(o)),
      translate: (artist, track) => sh(`"${home}/translate.sh" ${quote(artist)} ${quote(track)}`),
      // the sound that is playing, on the clock of the sound card
      clock: () =>
        sh("__CLOCK__").then((o) => {
          let r = JSON.parse(o);
          r && r.dir && (dirs = r);
          return r;
        }),
      forget: (t) => sh("__FORGET__\t" + t.toFixed(3)),
      heard: (from, to, name) =>
        ((name = String(name)), !/^[\w.-]+$/.test(name))
          ? Promise.reject(Error("name"))
          : sh(`__HEARD__\t${from.toFixed(4)}\t${to.toFixed(4)}\t${name}`).then((o) => JSON.parse(o)),
      // the listener: "sync" finds words and notes, "ears" knows instruments. trim: how many notes of a kind are kept
      listen: (tool, id, job, o = {}) => {
        // (what goes into this command was put together from words of a song)
        let fresh = String(o.fresh || ""),
          trim = o.trim ? [String(o.trim[0]), Number(o.trim[1]) || 80] : null;
        id = String(id);
        job = String(job);
        if (!/^[\w.-]+$/.test(id) || ![fresh || "x", trim ? trim[0] : "x"].every((x) => /^[\w.* -]+$/.test(x)))
          return Promise.reject(Error("name"));
        return sh(
          `cd "${dirs.dir}" && ${fresh ? `rm -f ${fresh}; ` : ""}cat > ${id}.job <<'E'\n${job.replace(/^E$/gm, "E.")}E\n${tool === "ears" ? `"${dirs.res}/sync/ears" "${dirs.res}/sync/ears.bin"` : `"${dirs.res}/sync/lyricsync" "${dirs.res}/sync/model.bin"`} ${id}.job; rm -f ${id}.job ${id}.pcm${trim ? `; ls -t ${trim[0]} 2>/dev/null | tail -n +${trim[1]} | while read f; do rm -f "$f"; done` : ""}`,
        );
      },
      drop: (files) => {
        let l = files.map(String).filter((x) => /^[\w.-]+$/.test(x));
        return l.length ? sh(`cd "${dirs.dir}" && rm -f ${l.join(" ")}`) : Promise.resolve("");
      },
      window: (m) => pipe("ui") && pipe("ui").postMessage(m),
      get update() {
        return macUpdate;
      },
      // (the program of the system for this ends together with the app)
      awake: (on) =>
        sh(
          'f="${TMPDIR:-/tmp}/lyrics-awake"; p=$(cat "$f" 2>/dev/null); case "$(ps -o comm= -p "${p:-0}" 2>/dev/null)" in *caffeinate) kill "$p";; esac; rm -f "$f"' +
            (on ? '; caffeinate -d -w $PPID </dev/null >/dev/null 2>&1 & echo $! > "${TMPDIR:-/tmp}/lyrics-awake"' : ""),
        ),
      // mods and songs are kept in a folder that can be opened. No path leads out of it
      files: {
        kind: "folder",
        list: () =>
          sh(`mkdir -p ${MODS} && cd ${MODS} && find . -type f ! -path '*/.*' -exec stat -f '%z %m %N' {} + 2>/dev/null`).then((o) =>
            o
              .split("\n")
              .map((l) => /^(\d+) (\d+) \.\/(.+)$/.exec(l))
              .filter((m) => m && Depot.safe(m[3]))
              .map((m) => ({ path: m[3], size: +m[1], at: +m[2] * 1000 })),
          ),
        read: async (p) => {
          p = inside(p);
          let o = await sh(`base64 < ${MODS}/${quote(p)}`);
          return o ? new Blob([Depot.bytes(o)], { type: Depot.kind(p) }) : null;
        },
        write: async (p, d) => put(`${MODS}/${quote(inside(p))}`, d),
        remove: async (p) => sh(`rm -rf -- ${MODS}/${quote(inside(p, !0))}`),
        reveal: async (p) => sh(`mkdir -p ${MODS} && open ${MODS}${p ? "/" + quote(inside(p, !0)) : ""}`),
      },
      // a finished pack goes to the Downloads folder, and from there to a friend
      async give(name, blob) {
        name = String(name);
        if (!/^[^.\/\x00-\x1f][^\/\x00-\x1f]*\.(lyrpack|png)$/.test(name)) throw Error("That is not a name for a pack or a picture");
        let f = `"$HOME/Downloads"/${quote(name)}`;
        await put(f, blob);
        let at = (await sh(`printf %s ${f}`)).trim();
        KEY ? pipe("ui").postMessage("share\t" + at) : sh(`open -R ${quote(at)}`);
        return "Downloads";
      },
      // packs that were opened with a double click wait in this folder
      inbox: () =>
        sh(`cd ${BASE}/Inbox 2>/dev/null && ls -1 | head -20`).then(async (o) => {
          let l = [];
          for (let n of o.split("\n").filter((x) => /\.lyrpack$/i.test(x) && !/[\/\x00-\x1f]/.test(x))) {
            let t = await sh(`base64 < ${BASE}/Inbox/${quote(n)} && rm -f -- ${BASE}/Inbox/${quote(n)}`);
            t && l.push({ name: n.replace(/^\d+-/, ""), blob: new Blob([Depot.bytes(t)]) });
          }
          return l;
        }),
    },
    // A newer version, in place of this one. The page only says which version, and only a newer one gets through.
    // (LYRICS_FROM: a folder with the files of a release, to try it out)
    macUpdate = (() => {
      let D = '"${TMPDIR:-/tmp}/lyrics-update"',
        FILE = "Lyrics-macOS.dmg",
        repo = REPO,
        app = "",
        WHY = {
          none: "This version is still being put together. Try again in half an hour.",
          quiet: "GitHub does not answer. Is this computer online?",
          wrong: "The file is not the one that was published, so nothing was installed. Try again later.",
          disk: "The file could not be opened. Is the disk full?",
          copy: "The new version could not be put next to the old one. Is the disk full?",
        },
        newer = (a) => {
          let [x, y] = [a, VERSION].map((v) => v.split(".").map(Number));
          for (let i = 0; i < 6; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0);
          return !1;
        };
      return {
        async how() {
          let r = await Mac.clock();
          app = String((r && r.res) || "").replace(/\/Contents\/Resources\/?$/, "");
          let o = await sh(
              `a=${quote(app)}; [ -w "$a" ] && [ -w "$(dirname "$a")" ] && echo ok || echo no; head -c 200 ${BASE}/origin 2>/dev/null`,
            ),
            [ok, from = ""] = o.split("\n"),
            moved = /\/AppTranslocation\//.test(app);
          repo = repo || (/^[\w.-]+\/[\w.-]+$/.test(from.trim()) ? from.trim() : "");
          return {
            kind: "mac",
            file: FILE,
            asks: !1,
            repo,
            can: ok === "ok" && !moved && /\.app$/.test(app),
            why: moved ? "Move Lyrics to the folder Applications first, then it can update itself." : "",
          };
        },
        async get(v) {
          v = String(v);
          if (!/^\d+(\.\d+){0,4}$/.test(v) || !newer(v) || !/^[\w.-]+\/[\w.-]+$/.test(repo)) throw Error("That is not a newer version");
          await sh(`d=${D}; [ -f "$d/pid" ] && { pkill -P "$(cat "$d/pid")"; kill "$(cat "$d/pid")"; } 2>/dev/null; rm -rf "$d"; mkdir -m 700 "$d" || exit
u=https://github.com/${repo}/releases/download/v${v}; p==https
case "\${LYRICS_FROM:-}" in file://*) u=$LYRICS_FROM; p==https,file;; esac
( cd "$d" || exit
  get() { curl -fsSL --retry 2 --connect-timeout 20 --speed-limit 1000 --speed-time 45 --proto "$p" --proto-redir "$p" -A Lyrics -o "$2" "$u/$1"; r=$?
    case $r in 0) return 0;; 22|37) echo none > why;; 23) echo disk > why;; *) echo quiet > why;; esac; return 1; }
  get SHA256SUMS.txt sums && get ${FILE} ${FILE} || exit
  echo > checking
  awk '$2 == "${FILE}" || $2 == "*${FILE}" { print $1; exit }' sums > want
  [ -s want ] || { echo none > why; exit; }
  if [ "$(shasum -a 256 < ${FILE} | cut -d' ' -f1)" = "$(cat want)" ]; then echo > ready; else echo wrong > why; fi
) </dev/null >/dev/null 2>&1 &
echo $! > "$d/pid"`);
        },
        async state() {
          let o = await sh(
              `cd ${D} 2>/dev/null || exit; printf '%s\n%s\n' "$(cat why 2>/dev/null)" "$(stat -f %z ${FILE} 2>/dev/null)"; [ -f checking ] && echo checking; [ -f ready ] && echo ready`,
            ),
            [why = "", got = "", ...more] = o.trimEnd().split("\n");
          if (!o) return { step: "" };
          return why
            ? { step: "failed", why: WHY[why] || why, line: !1 }
            : { step: more.includes("ready") ? "ready" : more.includes("checking") ? "checking" : "getting", got: +got || 0 };
        },
        stop: () => sh(`d=${D}; p=$(cat "$d/pid" 2>/dev/null) && { pkill -P "$p"; kill "$p"; }; rm -rf "$d"`),
        // Everything that can go wrong happens while the old one still runs. Only then it closes, and a small script puts the new one in its place
        async install() {
          let o = await sh(`d=${D}; app=${quote(app)}; up=$(dirname "$app"); cd "$d" || exit
fail() { hdiutil detach -quiet "$d/disk" 2>/dev/null; rm -rf "$up/.Lyrics.new"; echo "$1"; exit; }
[ -f ready ] && [ "$(shasum -a 256 < ${FILE} | cut -d' ' -f1)" = "$(cat want)" ] || fail wrong
case "$(ps -o comm= -p $PPID)" in *"/$(basename "$app")/Contents/MacOS/"*) ;; *) fail place;; esac
mkdir -p disk; hdiutil attach -quiet -nobrowse -readonly -mountpoint "$d/disk" "$d/${FILE}" || fail disk
codesign --verify --deep --strict disk/Lyrics.app || fail wrong
rm -rf "$up/.Lyrics.new"; ditto disk/Lyrics.app "$up/.Lyrics.new" || fail copy
hdiutil detach -quiet disk
cat > swap.sh <<'LYRICS_END'
app=$1; pid=$2; quiet=$3; up=$(dirname "$app")
sleep 0.5; kill "$pid"
for i in $(seq 60); do kill -0 "$pid" 2>/dev/null || break; sleep 0.25; done
if ! kill -0 "$pid" 2>/dev/null; then
  rm -rf "$up/.Lyrics.old"
  if mv "$app" "$up/.Lyrics.old"; then
    if mv "$up/.Lyrics.new" "$app"; then rm -rf "$up/.Lyrics.old"; else rm -rf "$app"; mv "$up/.Lyrics.old" "$app"; fi
  fi
fi
rm -rf "$up/.Lyrics.new"
for i in 1 2 3 4; do
  if [ "$quiet" = 1 ]; then open -g "$app" --args --quiet && break; else open "$app" && break; fi
  sleep 1
done
cd /; rm -rf "$(dirname "$0")"
LYRICS_END
nohup bash "$d/swap.sh" "$app" $PPID ${showOpen ? 0 : 1} </dev/null >/dev/null 2>&1 &
echo ok`);
          if (/^ok/m.test(o)) return "";
          throw Error(WHY[o.trim()] || "This copy cannot be exchanged from here.");
        },
      };
    })(),
    // a shell made for another system answers questions as data: LyricsHost.ask(what, details) gives a promise.
    // LyricsHost.ops lists the questions it answers itself. The page takes care of all others, the way it does in a browser.
    Host = (h) => {
      let ask = async (op, d) => h.ask(op, d || {}),
        // (a shell that names nothing answers everything, except for what came later)
        mine = (op) => (h.ops ? h.ops.includes(op) : !/^(give|inbox|files|update)$/.test(op)),
        // (videos in a browser carry more in their names than the song, and a tab in a name would mix up the row)
        tidy = (n) =>
          (n.browser ? tidyVideo(n.title, n.artist) : [n.title, n.artist]).map((x) => String(x || "").replace(/[\t\n\x01]/g, " ")),
        link = "",
        all = {
          now: () =>
            ask("now", Links.wish()).then((n) => {
              link = (n && n.link) || "";
              Sys.from = n ? { name: n.name || "", browser: !!n.browser } : null;
              return n ? [n.state, ...tidy(n), n.cover || "", n.pos, n.dur].join("\t") + "\x01" + (n.app || "app") : "\x01";
            }),
          players: () => ask("players"),
          services: () => ask("services"),
          door: (what) => ask("door", { do: what }).then(text),
          player: (e, app) => ask("player", Object.assign({ app }, e)),
          get: (url, args = {}, wait = 9) =>
            ask("get", {
              url: url + (Object.keys(args).length ? (url.includes("?") ? "&" : "?") + new URLSearchParams(args) : ""),
              wait,
            }).then(text),
          open: (url) => ask("open", { url }),
          search: (t, a) => ask("search", { title: t, artist: a }),
          allow: () => ask("allow"),
          copy: (t) => ask("copy", { text: t }),
          paste: () => ask("paste").then(text),
          app: (k, a) => ask("app", { app: k, ask: !!a }).then(text),
          openApp: (k) => ask("openApp", { app: k }),
          playlists: () => ask("playlists").then((l) => l || []),
          playlist: (n) => ask("playlist", { name: n }),
          playSong: (t, a) => ask("playSong", { title: t, artist: a }),
          playLink: (uri) => ask("playLink", { uri }),
          songLink: () => ask("songLink").then(text),
          tabs: () => ask("tabs").then((l) => (typeof l === "string" ? l : JSON.stringify(l || []))),
          ownLyrics: (artist, track) => ask("ownLyrics", { artist, track }).then(text),
          ownRules: () => Promise.reject(Error("none")),
          canTranslate: () => Promise.resolve(false),
          translate: () => Promise.reject(Error("none")),
          clock: () => ask("clock"),
          forget: (t) => ask("forget", { before: t }),
          heard: (from, to, name) => ask("heard", { from, to, name }),
          listen: (tool, id, job, o = {}) => ask("listen", { tool, id, job, fresh: o.fresh || "", trim: o.trim || null }).then(text),
          drop: (files) => ask("drop", { files }),
          window: (m) => ask("window", { do: m }),
          // (paths were checked before they come here. data: base64)
          give: async (name, blob) => ask("give", { name, data: await Depot.b64(blob) }),
          inbox: () => ask("inbox").then((l) => (l || []).map((f) => ({ name: String(f.name), blob: new Blob([Depot.bytes(f.data)]) }))),
        },
        // mods in a folder that can be opened, instead of the storage of the page
        folder = {
          kind: "folder",
          list: () => ask("files", { do: "list" }).then((l) => (l || []).filter((f) => Depot.safe(f.path))),
          read: async (p) => {
            let d = await ask("files", { do: "read", path: inside(p) });
            return d ? new Blob([Depot.bytes(d)], { type: Depot.kind(p) }) : null;
          },
          write: async (p, d) => {
            await ask("files", { do: "write", path: inside(p), data: await Depot.b64(d instanceof Blob ? d : new Blob([d])) });
          },
          remove: (p) => ask("files", { do: "remove", path: inside(p, !0) }),
          reveal: (p) => ask("files", { do: "reveal", path: p ? inside(p, !0) : "" }),
        },
        api = {
          name: h.name || "app",
          graphics: h.graphics || null, // { cards: [[name, megabytes]], hz }, if the shell knows
          engine: (pick) => ask("engine", { pick }),
          can: Object.assign({ sound: 1, apps: 0, tabs: 0, window: mine("window") ? 1 : 0, own: 0, follow: 1 }, h.can),
        };
      Object.keys(all).forEach((k) => (api[k] = mine(k) ? all[k] : WebPlayer[k]));
      api.send = WebPlayer.send;
      // (some players say where their song lives on the web)
      if (mine("now") && !mine("songLink"))
        api.songLink = async () => {
          let m = /^https:\/\/open\.spotify\.com\/(?:intl-[a-z-]+\/)?track\/([A-Za-z0-9]+)/.exec(link);
          return m ? "spotify:track:" + m[1] : "";
        };
      if (mine("files")) api.files = folder;
      if (h.ops && mine("awake")) api.awake = (on) => ask("awake", { on: !!on });
      if (mine("update"))
        api.update = {
          how: () => ask("update", { do: "how" }),
          get: (v) => ask("update", { do: "get", v: String(v) }),
          state: () => ask("update", { do: "state" }),
          stop: () => ask("update", { do: "stop" }),
          install: () => ask("update", { do: "install" }),
        };
      // the page listens by itself: the shell only has to let it hear the computer
      if (!mine("heard")) {
        api.pageSound = WebPlayer.own;
        window.LyricsSound = (kind) => WebPlayer.own.open(kind || "tab").then(() => true);
      }
      return api;
    };
  let shell = window.LyricsHost,
    pick = () => (shell && shell.ask ? Host(shell) : pipe("run") ? Mac : WebPlayer);
  // (from now on only this part of the app talks to the shell)
  try {
    delete window.LyricsHost;
  } catch {}
  let me = pick(),
    had = null,
    LOAN = ["player", "ownLyrics"];
  // A song from a pack may bring its own sound. Then the page plays it, also inside of a window that otherwise only listens to other apps.
  // As soon as another app plays again, everything goes back to normal.
  me.borrow =
    me === WebPlayer
      ? () => {}
      : (on) => {
          if (on && !had) {
            had = { now: me.now, own: me.own };
            LOAN.forEach((k) => ((had[k] = me[k]), (me[k] = WebPlayer[k])));
            let { now, player } = had;
            Promise.resolve(now()).then(
              (n) => /^playing/.test(n) && player({ do: "playpause" }, String(n).split("\x01")[1] || "spotify"),
              () => {},
            );
            let since = performance.now();
            ((me.own = WebPlayer.own), (me.lent = !0));
            me.now = async () => {
              let a = await WebPlayer.now();
              if (/^playing/.test(a) || performance.now() - since < 6000) return a;
              let b = await now().catch(() => "");
              return /^playing/.test(b) ? (me.borrow(!1), b) : a;
            };
          } else if (!on && had) {
            for (let k in had) me[k] = had[k];
            had.own || delete me.own;
            ((me.lent = !1), (had = null));
          }
        };
  return me;
})();
// what plays, as [state, title, artist, cover, seconds, length]; looks at the apps, the browser and the demo
var nowRow = () => {
  let asked = performance.now();
  return Sys.now().then((n) => {
    let got = performance.now(),
      [r, o] = String(n).split("\x01");
    window.__player = o || "spotify";
    let i = r.split("\t"),
      alt = Source.pick(i, (asked + got) / 2);
    alt && (i = alt);
    if (!(i.length >= 6 && i[1])) return "";
    let l = i[2] + " - " + i[1];
    window.__np = { title: i[1], artist: i[2], art: i[3] };
    l !== window.__syncKey && ((window.__syncKey = l), window.dispatchEvent(new CustomEvent("sync-song")));
    SYNC.tick(l, i[0], +String(i[4]).replace(",", "."), asked, got);
    i[4] = String(+String(i[4]).replace(",", ".") + offsetFor(l) - SYNC.lag(l));
    return i.join("\t");
  });
};
var setWindow = (e) => Sys.window(e);
