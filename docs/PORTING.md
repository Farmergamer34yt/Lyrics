# How the app sits on a system

Lyrics is one web page (`web/`, after `python3 build.py`) and a small native window around it. The page draws everything, runs the games, finds the words and keeps the settings. It never talks to the system directly: every question goes through one object, `Sys` in `src/system/system.js`.

| | Window | What plays | Sound | Size |
|---|---|---|---|---|
| `ports/macos` | Swift, WKWebView | Spotify and Music, music sites in the browser | Core Audio | about 20 MB with everything |
| `ports/windows` | Rust, WebView2 | the media controls of Windows: every player | WASAPI | about 16 MB |
| `ports/linux` | Rust, a Chromium browser that is installed, or WebKitGTK | MPRIS: every player | PulseAudio or PipeWire | about 16 MB |
| `ports/android` | Java, the WebView of Android | the media sessions of Android: every player | the page listens through the microphone | about 20 MB |
| none | any browser | its own player, another tab, the room | the page listens by itself | |

None of them brings a browser along, the way Electron does. They use what is part of the system or installed anyway, so they are small, start quickly, and need little memory. What costs time runs as native code: finding the beat, hearing the singing and the instruments.

## A new port with Rust

Windows and Linux share nearly everything: `ports/shared` has the window, the keys that work everywhere, the symbol next to the clock, the bridge to the page, folders, settings, the beat, and the two listeners. A port for another system only fills in one trait, `Platform` in `ports/shared/src/lib.rs`:

| Function | What it does |
|---|---|
| `players` | gives something that says what plays (`now`, `all`), controls it (`control`), and speaks up when something changes (`watch`) |
| `installed`, `start` | which music services have a program here, and opens one |
| `hear` | hands over the sound of the computer until it is told to stop |
| `latency` | seconds from the sound clock to the ear |
| `open`, `reveal` | opens an address or a folder, shows a file in its folder |
| `power` | is it plugged in? |
| `login`, `set_login` | start together with the computer |
| `view` | builds the web view inside of the window |
| `picture` | saves what the page shows |
| `post` | hands news about the sound to the page as data. Without it they go as scripts |
| `seen`, `tend` | the window is seen or not; twice a minute a look at the programs behind the web view |
| `has` | which of the extras work here: symbol, keys, staying on top |
| `tell` | a message without the window |
| `kind`, `install` | how this copy was installed, and what puts a newer version in its place |
| `awake` | keeps the screen on |
| `stage` | another kind of window, if there is a better one than a web view. Linux has one: `browser.rs` |

`shared/src/stage.rs` is the line between the app and its window: show, hide, place, picture, screens, and what happens in it. `own.rs` is the window with the web view of the system.

**Linux has two engines.** `browser.rs` starts an installed Chromium browser with `--app` and a profile of its own, talks to it through a pipe (`--remote-debugging-pipe`, so no other program can get in), and hands it the page from a server that only listens on this computer and only answers to its own name. It asks the browser whether the graphics card does the work, and tries X11 when it does not on Wayland. `graphics.rs` does the same for WebKitGTK: the fast way first, a second process that looks after it, and the next way when nothing is drawn. `storage.rs` carries what the page has stored from one engine to the other.

`ports/linux/src/desktop.rs`, `players.rs` and `sound.rs` are a good place to look. FreeBSD should need only a new `sound.rs`.

The pieces: [wry](https://github.com/tauri-apps/wry) for the web view, [tao](https://github.com/tauri-apps/tao) for the window. With a web view the page is served from the program itself, without a server.

```
cd ports
cargo test                      # the clock, the beat, the folders, the bridge
cargo run -p lyrics             # Linux, after python3 build.py
cargo run -p lyrics -- --check
cargo run -p lyrics -- --try    # opens the window, plays the demo, and measures
```

`LYRICS_FROM=file:///some/folder` takes new versions from a folder with the files of a release, to try the update. `LYRICS_LOG=1` prints what happens, `LYRICS_DATA` puts settings and mods into another folder, `LYRICS_HOME` takes the page from another folder. On Linux `LYRICS_ENGINE` picks the engine for one start, `LYRICS_BROWSER` is the path of another browser, and `LYRICS_BROWSER_ARGS` are switches for it.

## A window of your own: three answers

Any web view with a current Chromium, WebKit or Gecko will do. Before the page loads, set this:

```js
window.LyricsHost = {
  name: "Lyrics for my system",
  // what this shell answers itself; the page takes care of the rest
  ops: ["now", "player", "get"],
  can: {},
  // the graphics cards with their memory in megabytes, and how often the screen changes. Leave it out if you don't know
  graphics: { cards: [["Some card", 8192]], hz: 144 },
  async ask(op, d) {
    if (op === "now") return myNowPlaying();         // see below, or null when nothing plays
    if (op === "player") return myPlayer(d);         // d.do: "playpause", "next", "previous" or "seek" with d.to in seconds
    if (op === "get") return myDownload(d.url, d.wait); // the text behind an address, at most d.wait seconds
  },
};
```

`now` is asked about once a second and answers

```js
{ state: "playing", title: "Song", artist: "Artist", cover: "https://…", pos: 12.345, dur: 214, app: "spotify", name: "Spotify", browser: false, link: "https://…" }
```

`state` is `playing` or `paused`, `pos` and `dur` are seconds. `app` is the name of a service from `src/system/services.js` when it is one of them, otherwise anything short. `name`, `browser` (it plays in a browser) and `link` (where the song lives on the web) can be left out. The question carries `{ linked: ["spotify", "browser"], only: false }`: linked players come first when several play, and with `only` no other one counts. When something changes, call `window.__nowSoon()`, and the page asks at once instead of in the next second. Most systems have one place that knows this for all players. On Android it is the media session.

`get` is only needed when the web view does not allow requests to other sites. Leave it out of `ops` otherwise. The app asks `lrclib.net` for lyrics, `itunes.apple.com` for genre and cover, and `api.github.com` for new versions.

For beats, the band and Auto sync the page has to hear the computer. Call `LyricsSound()` once, after a click or with a simulated one. It opens the shared sound of the system (`getDisplayMedia`), so the web view has to answer that request with the loopback device. `LyricsSound("mic")` uses the default input instead. It gives a promise.

The page takes `LyricsHost` when it starts and removes it from the window right away, so code of a mod cannot reach your shell. Set it before the page loads, for example in a script that the web view runs at the start of every document. That is a complete port. `web/listen` holds the two listeners as WebAssembly and what they have learned.

## The full way: the shell listens

A native listener is about three times faster than the one in the page, and the page then needs no sound at all. List these in `ops` as well.

| op | gets | gives |
|---|---|---|
| `clock` | | `{ t, lat, on, from }`: the time of the sound clock in seconds, how long a sound still takes from there to the ear, whether sound is coming in, and the time of the oldest sound that is still in memory |
| `forget` | `before` | nothing. Drops sound older than that time |
| `heard` | `from`, `to`, `name` | writes that piece of sound to the file `name` (16 bit, interleaved) and gives `{ rate, ch, n, marks }`. `marks` is a list of `[frame, time]`, one for the start and one after every gap |
| `listen` | `tool`, `id`, `job`, `fresh`, `trim` | writes `job` to `id.job`, deletes the file `fresh` if there is one, runs the listener on the job in the folder of the sound files and gives what it prints. Then it deletes the job and the sound. `trim` is `[pattern, n]`: keep the newest `n` files of that kind |
| `drop` | `files` | nothing. Deletes files |

`tool` is `sync` for `lyricsync model.bin job` or `ears` for `ears ears.bin job`. Both are single C files that need no library:

```
cc -O3 -ffast-math -o ears listeners/ears.c -lm
cc -O3 -o lyricsync listeners/lyricsync.c -lm -lpthread
```

`python3 listeners/unpack.py` writes `model.bin` and `ears.bin` next to them.

For the beat the shell calls `window.__audioIn({ on, bpm, bass, level, beatAge, drop, spec, raw })` about 30 times a second: beats per minute, bass and loudness from 0 to 1, milliseconds since the last beat, a counter of drops, and 28 bands of the spectrum, scaled and unscaled. `ports/shared/src/beat.rs` and `src/system/browser-player.js` have the whole calculation.

## Everything else a shell can answer

| op | gets | gives |
|---|---|---|
| `open` | `url` | opens an address in the browser |
| `players` | | every player that runs: `[{ app, name, browser, playing, title, artist }]` |
| `services` | | the services that have a program on this computer: `["spotify", "music"]` |
| `openApp` | `app` | opens the program of a service, and gives `false` when there is none |
| `playLink` | `uri` | plays or opens a `spotify:` link. The shell checks once more that it is one |
| `door` | `do`: `open`, `close` | waits until the browser comes back to `http://127.0.0.1:8943/callback?…` after signing in to a service, and gives what stands behind the question mark. `ports/shared/src/door.rs` is a small example |
| `search` | `title`, `artist` | shows a song in the player |
| `engine` | `pick`: `auto`, `browser`, `own` | starts again with another engine. Only asked when `__shell` told the page about `engine` |
| `copy`, `paste` | `text` | the clipboard |
| `window` | `do` | `full`, `windowed`, `mini`, `ontop`, `hide`, `display`, `snapshot`, `record`, `clips`, `privacy`, `audio`, `autoshow`, `login`, `state` |
| `ownLyrics` | `artist`, `track` | lyrics from somewhere else in LRC form, or an empty text |
| `files` | `do`: `list`, `read`, `write`, `remove`, `reveal`; `path`, `data` (base64) | mods in a folder that people can open. `list` gives `[{ path, size, at }]`. The page checks every path, and the shell has to check it once more |
| `give` | `name`, `data` (base64) | takes a finished `.lyrpack` file and puts it where people find it, or opens a window for sending things. Gives the name of the place, such as `Downloads` |
| `awake` | `on` | keeps the screen from going dark while `on` is true. Without it the page asks the browser |
| `update` | `do`: `how`, `get` (with `v`), `state`, `stop`, `install` | a newer version of the app in place of this one. `how` gives `{ kind, file, can, asks, repo }`: the file in a release that this copy needs, whether it can do it by itself, and whether the system asks for a password. `get` begins to load version `v` and comes back at once, `state` gives `{ step, got, why, line }` with the steps `getting`, `checking`, `ready`, `installing` and `failed`. The shell only takes higher versions, only from the releases of its own project, and only when the checksum is right. `ports/shared/src/update.rs` does all of it, and a port adds how a file is installed |
| `playSong`, `songLink`, `playlists`, `playlist` | see `Host` in `src/system/system.js` | only useful with one certain player |

The page tells nobody about its window. A shell with a window of its own calls `window.__shell({ full, mini, onTop, autoShow, login, audio, displays, recording, pictures, audioTrouble })` after start and after every change, and the settings show a switch for every one of these that is there. `audioTrouble` is a sentence that says why nothing can be heard. A shell with more than one engine adds `engine: { kind, name, way, used, chip, pick, browser, get }`, and the page about graphics shows it. `window.__power(true)` means the computer is plugged in, `false` that it runs on battery, and the automatic graphics level stays lower then.

## Files that people open

A `.lyrpack` is a song or a mod that somebody has sent ([Songs for others](SHARING.md)). When your system hands one to your shell, keep it for a moment and tell the page:

```js
window.__inbox();                                    // something has arrived
// the page then asks: inbox
[{ name: "Paper Rocket.lyrpack", data: "UEsDB…" }]   // data: base64. Hand out every file only once
```

List `inbox` in `ops` for that. The page also asks once at the start, so nothing gets lost when a double click opens the app. It shows what is in the file and asks before it adds anything.

Without `files`, mods and songs are kept in the storage of the web view. It has to be a storage that stays: a profile folder in Chromium based views, a data directory elsewhere.

## Keep mods away from the system

Code of mods runs in the page. So whatever your shell can do has to be out of its reach:

- Give the page a secret once, before anything else runs, and ask for it with every message. `ports/shared/src/bridge.rs` does it that way.
- Answer questions as data. Never put a text from the page into a command.
- Check names and paths again, even though the page has done it.

## The Mac

`ports/macos/main.swift` is one file. Its page asks it to run small scripts, because that is how a Mac asks other apps what they play. The same key keeps mods away from it, and `src/system/system.js` checks everything that goes into a script.

**Scripts of your own** (Mac only): when there is an executable file `lyrics.sh` in `~/Library/Application Support/LyricsApp/Scripts`, it is asked first for the words of a song. It gets the artist and the title and prints lines like `[00:12.50]First line`. `translate.sh` works the same way and prints a translation, line for line.

## As an app from a web server

Put `web/` on any server with https. Browsers then offer to install it: Chrome and Edge on Windows, Linux, Chromebooks and Android, Safari on iPhone and iPad through Add to Home Screen. It starts without a connection after the first visit. Installed like that it also opens `.lyrpack` files with a double click (Chrome and Edge on computers) and takes them from other apps through Share (Android).

## Letters

The letterings of the show are font files in `web/fonts/lx`, so the web view has to let the page read the files next to it. Opening `index.html` as a file, from a web server or through a scheme of your own all work. Fonts that some systems lack come along in `web/fonts/any`. If they are installed, the installed ones are used.
