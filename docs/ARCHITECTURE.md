# How it all fits together

Lyrics is one web page. `src/` holds it in about 160 small parts, `build.py` joins them into `web/app.js`, and everything else in `web/` is fonts and listeners. Around the page there is a small native window: Swift on a Mac, Rust on Windows and Linux, nothing in a browser. The windows are in `ports/`, and [How it sits on a system](PORTING.md) explains them.

```mermaid
flowchart LR
  P[Player: an app, a tab, a file] --> S[system/]
  M[Sound that plays] --> S
  S --> L[lyrics/ finds the words]
  L --> Y[sync/ puts them in time]
  M --> Y
  M --> B[band/ hears instruments]
  L --> D[show/ guesses mood and genre, makes a plan]
  D --> V[show/show.js draws it]
  Y --> V
  B --> V
  Y --> G[games/ turn beat and words into notes]
  X[mods/] -.-> D & V & G
```

## Building

`src/parts.txt` lists the parts in the order they run. They share one scope: whatever one part defines with `var Name = ` can be used by all others under that name. A part that uses another one **while it loads** has to come after it. What is only used later may stand anywhere.

Two things are filled in on the way: `include("styles/show.css")` becomes the text of a style file, and `//@ include "songs/videos/*.js"` becomes the code of those files. `python3 build.py --check` tells whether something is missing.

There is no package manager, no bundler and nothing to install. React is in `src/vendor` as it came.

## From a song to a show

1. **What is playing?** `system/system.js` answers that about once a second, whatever stands behind it: the window around the page, or the page itself. Links to players are in `system/sources.js`.
2. **The words.** `lyrics/finder.js` finds them, `lyrics/rows.js` makes lines, words and the time of each out of them.
3. **What kind of song is it?** `show/guess.js` reads the mood out of the words and finds verses and choruses. `show/genre-finder.js` asks for the genre, `show/chapters.js` notices when a song turns.
4. **The plan.** `show/plan.js` and `show/casting.js` pick a picture, lettering, colors, rides and moves for every section. The same song always gets the same plan. `themes/plan.js` decides which part of the song gets a theme.
5. **The show.** `show/show.js` is one React component. It has everything on screen, from back to front:

   | Layer | What it shows |
   |---|---|
   | the first canvas | a moving picture, drawn on the graphics card (`pictures/`) |
   | `.land-bg` | a landscape (`landscapes/`) |
   | `.viz`, `.bnd5` | the visualizer and the band |
   | `.fxb`, `.fxf` | scenes (`scenes/`). There are two, so that one can fade while the next one starts, and some of them step in front of the words |
   | `.w6s` | a theme (`themes/`) |
   | `.lb` | film bars |
   | `.cam` | the lines: `.shot` is a line, `.w` a word, `.l` a letter |
   | `.fl` | flashes |
   | `.crowd`, `.xcv` | the crowd, and bursts in front of everything |

6. **The director.** `show/director.js` runs along with every picture: drops, combinations of words, moves, the camera. `show/calm.js` holds all of that back while a game is on.

## Time

Players only say now and then where they are, and they are late. `sync/sync.js` measures how late, and keeps one clock that never jumps. With the sound at hand Auto sync goes further: `sync/reader.js` turns the words into sounds, the listener in C (`listeners/lyricsync.c`) finds them in the singing, and the result is kept for the next time.

`sync/beat.js` finds the beat. `sync/chart.js` makes the notes for the games out of beat, drums and melody.

## Graphics levels

`show/quality.js` has six levels and a test that picks one. Everything that costs time asks `Gfx.v`: how fine the picture is drawn, how many scenes may run, whether there is glow. The weight of every moving picture was measured, and stands in `pictures/cost.js`.

Three rules keep it fast on every screen:

- **Dots have a limit.** A canvas over the whole window takes its size from `Gfx.dots(want)`: what it wants, but never more than the level allows. All of them get the same size, so the browser can use the same memory to smooth their edges. `Gfx.size` and `Gfx.film` do the same for the background.
- **A picture lasts for whole changes of the screen.** `Gfx.due(now, last, cap)` says whether it is time. Never compare times yourself: 60 per second does not exist on a screen with 144 Hz, but 72 does.
- **What moves is not painted.** Code that moves something in every frame only sets `transform` or `opacity`, on an element with `will-change: transform`. Otherwise the browser paints it again for every step of a zoom.

When pictures come too slowly, `Gfx.tick` first takes every second change of a fast screen, then softer pictures, and with Auto a lower level. What did not help is taken back. `Gfx.trouble()` knows the reasons that are not the fault of the show, and `app/frame-report.js` makes a text out of the last minutes.

## Games

`games/hit-the-beat.js` holds the road. Its looks are lists: `games/beat-skins.js` fills them, and `games/beat-3d.js` has the bodies, the bends and the worlds. All of it is drawn on flat canvases: a body is turned and lit once for 20 sides, and after that every note is one picture. A road that bends is laid from strips of one picture. Every player gets a road of their own, and `games/players.js` puts up to four of them side by side with one lobby, one pause and one result.

`games/arcade.js` is the base of the other action games: a canvas, the clock of the song, its words, keys, mouse, fingers, controllers, score and result. A game on top of it only draws and reacts, see `games/night-ride.js`. Games in mods use the same base.

`games/quiz.js` carries the two word games. `games/club.js` keeps the level, the goals and the challenge of the day for all of them.

Hit the beat can show the themes for the words on a screen above the road: the game sets `Fest.ways`, and the show plans its themes as usual.

## Mods

`mods/host.js` finds mods and switches them on and off. `mods/add.js` has one function for everything a mod can add, and each hands back how to undo it. `mods/api.js` is the word `Lyrics` that code in a mod sees, `mods/show.js` runs shows for single songs, and `mods/packs.js` handles `.lyrpack` files.

What a mod draws or decides runs behind a guard: when it fails, the mistake lands on the page Mods with file and line, and after a few times the function rests.

### What a mod can reach, and what not

The window can do things that a page cannot: control players, hear the computer, keep files. On a Mac it even runs small scripts, because that is how a Mac asks other apps what they play. Three things keep that away from mods:

- The window gives a key to the page once, before anything else runs. `system/lock.js`, the very first part, takes it and wipes it off the page. Messages without the key are ignored.
- Before the first code of a mod runs, the building blocks of the language are frozen, so nobody can swap a function that commands are made with.
- `system/system.js` checks everything that it passes on: file names, links, numbers. The windows for Windows and Linux check it once more, and know no commands at all. `Lyrics.parts` leaves this part out, and with it the player links and the finder.

A mod without code cannot run anything. Code from somebody else runs only after a yes, and once more after every change.

## What is remembered

Everything is in the local storage of the page. `hud_stage` has the settings, `lyr_fest` the scores of Hit the beat, `lyr_arcade`, `lyr_gaps` and `lyr_name` those of the other games, `lyrics_sync` the timing of each song, `lyr_gfx` the graphics test, `lyr_mods` which mods are on.

Mods and songs are files, in a folder `Mods`: under `~/Library/Application Support/LyricsApp` on a Mac, `%LOCALAPPDATA%\Lyrics` on Windows, `~/.local/share/lyrics` on Linux, and in the storage of the browser elsewhere.

Settings are kept as numbers, the place in a list of `show/options.js`. That is why those lists only grow at the end. Choices that belong to a mod are kept by name.

## Around the page

| Folder | What is in it |
|---|---|
| `ports/shared/` | What the windows for Windows and Linux have in common, in Rust: `window.rs` (window, symbol, keys, commands), `bridge.rs` (the questions of the page), `page.rs` (hands out `web/`), `store.rs` (folders and settings), `heard.rs` and `clock.rs` (sound with its time), `beat.rs`, `ears.rs`, `listen.rs` (the two listeners) |
| `ports/windows/`, `ports/linux/` | What is different there: players, sound, desktop, and `package.py`, which makes the files of a release |
| `ports/android/` | The window for phones in Java, `bridge.js`, which runs in the page before the app, `package.py`, which builds it without Gradle, and `try.sh`, which tries it on a phone |
| `ports/macos/` | The window for the Mac in one Swift file, and what builds the app and the disk image |
| `listeners/` | The two listeners in C. `web/listen/` has the same for browsers, and what they have learned |
| `site/`, `tools/site.py` | The website. It is made from these guides |
| `tools/` | `private.py` looks for private things, `names.py` collects all names for the guide, `notes.py` writes the text of a release, `publish.py` puts the project on GitHub, `licenses.py` collects the licenses of what is inside the windows |
| `.github/` | What GitHub does by itself: tests, releases, the website |

## All parts

### `src/system/`

The computer: players, sound, files, storage.

| File | |
|---|---|
| `demo-songs.js` | The words, times and notes of the demo songs. `tools/music.py` writes it together with the music in `web/demo` |
| `lock.js` | Keeps the way to the computer to the app itself. This has to stay the first part of the app |
| `browser-player.js` | The browser version: plays files and playlists, or listens to another tab or the microphone, when there is no app window around the page |
| `ears-worker.js` | Runs in a worker: turns sound into the numbers that the instrument and beat listeners need |
| `system.js` | Everything that talks to the computer goes through here: what is playing, play and pause, files, window, translation |
| `offsets.js` | How early or late the words come, per song |
| `sources.js` | Where the music comes from: players on this computer, players in the browser, the demo |
| `services.js` | The music services: what they are called, where their web players are, and which of them are linked |
| `accounts.js` | Accounts that say what plays on another device: Spotify, Last.fm, ListenBrainz |

### `src/sync/`

Words and notes in time.

| File | |
|---|---|
| `pronunciation.js` | How words sound in many languages (data) |
| `beat.js` | Finds the beat and the notes in the sound |
| `reader.js` | Hears which word is being sung |
| `sync.js` | Auto sync: puts every word at the moment it is sung |
| `chart.js` | Turns the heard sound into notes for the games |

### `src/lyrics/`

The words.

| File | |
|---|---|
| `clean.js` | Lyrics come from many hands. This brings every file into the same simple form, and picks the right song from the library |
| `rows.js` | From a lyric file to lines, words and moments |
| `finder.js` | Finds the words of a song |
| `line-parts.js` | Keeps a line on screen when the next one is the same |

### `src/show/`

Mood, genre, plan and the show itself.

| File | |
|---|---|
| `base.js` | Small helpers for words, and the oldest styles of the show |
| `calm.js` | While a game is played, whatever would get in its way waits: shakes, flashes, turns, slow motion, things in front |
| `moves.js` | Word moves: how a single word can jump, melt, burn or fly |
| `combos.js` | Two words that meet in a line and make something bigger |
| `director.js` | The show director: moves, combos, crowd, drops, party games |
| `moves-2.js` | Word moves, second set |
| `recap.js` | End card, what to draw in instrumental breaks, and small helpers |
| `options.js` | Every choice in the settings |
| `triggers.js` | Which words set off which effect |
| `korean.js` | Trigger words and reading help for Korean |
| `words.js` | Letters, word classes and what rides and grades fit a mood |
| `moods.js` | Moods: colors, looks and pace |
| `genres.js` | Genres and what fits them |
| `casting.js` | Which lettering, entrance, exit and motion fits which mood and genre |
| `guess.js` | Guesses the mood and finds the sections of a song |
| `show.js` | The show itself: one component that brings everything on screen |
| `chapters.js` | Chapters: how the mood changes inside a song |
| `colors.js` | Colors that fit the cover, the mood and each other |
| `genre-finder.js` | Finds out which genre a song has |
| `kpop.js` | K-pop concepts, rides and landscapes |
| `plan.js` | The plan of a song: which picture, lettering, colors and rides when |
| `extras.js` | Palettes, combos and small shapes that came later |
| `quality.js` | Graphics levels, and Auto, which finds the right one |
| `soft-box.js` | A soft shadow or glow that costs nothing |

### `src/pictures/`

Moving pictures behind the words.

| File | |
|---|---|
| `engine.js` | The library every moving picture uses, and how one picture turns into the next |
| `pictures.js` | Moving pictures behind the words. One entry each |
| `classics.js` | The ten first pictures |
| `kpop.js` | Pictures for K-pop |
| `parlor.js` | The checkered parlor |
| `cost.js` | How heavy each picture is for the computer (measured) |
| `draw.js` | Draws the moving pictures on the graphics card |

### `src/landscapes/`

Landscapes.

| File | |
|---|---|
| `parts.js` | Parts for landscapes: hills, trees, houses, water |
| `moods-a.js` | A landscape for every mood |
| `parts-2.js` | More parts for landscapes |
| `moods-b.js` | A second landscape for every mood |
| `season-words.js` | Words that say it is Christmas or Halloween |
| `lands.js` | Landscapes that belong to a ride or a genre |
| `seasons.js` | Winter and Halloween landscapes |

### `src/rides/`

Rides: words that travel in cars, trains and dragons.

| File | |
|---|---|
| `vehicles.js` | Drawn vehicles and their wheels |
| `letters.js` | How letters ride on things: tow bars, carriages, wings |
| `coaster.js` | The roller coaster and the wave |
| `path.js` | Where a ride goes and where its words sit |
| `rides.js` | More rides: cars, boats, bikes, rockets |

### `src/scenes/`

What single words set off.

| File | |
|---|---|
| `brushes.js` | Brushes: small drawing helpers that every scene uses |
| `words-1.js` | What single words can set off, first set |
| `particles.js` | Bursts, falling things and small shapes |
| `words-2.js` | What single words can set off, second set |
| `metals.js` | Metal and neon colors for things that are drawn |
| `words-3.js` | What single words can set off, third set |
| `words-4.js` | What single words can set off, fourth set |
| `kpop.js` | What words set off in K-pop songs |
| `stage.js` | Runs the scenes: which word starts which, and how many at once |

### `src/band/`

The band and the dance group.

| File | |
|---|---|
| `ear-data.js` | How instruments sound (data) |
| `ears.js` | Hears which instruments are playing |
| `figures.js` | The people on stage |
| `instruments.js` | Every instrument, drawn and played |
| `dancers.js` | Dancers |
| `band.js` | The band on stage: who stands where and what they do |

### `src/themes/`

Themes for the words.

| File | |
|---|---|
| `engine.js` | Themes for the words: a chat, a newspaper, a karaoke room. This is the engine |
| `letters.js` | Small pictures the themes share |
| `phone.js` | Theme: Texting. A chat that is typed and sent while the words are sung |
| `code.js` | Theme: Code. Typed into an editor, letter by letter, and run line by line |
| `letter.js` | Theme: Letter. Written by hand with a fountain pen, by candlelight |
| `news.js` | Theme: Breaking news. Live from the studio, with the line as the headline |
| `pixels.js` | Pixel figures for the two old video games |
| `rpg.js` | Theme: Adventure game. The song talks to you in the box of an old adventure |
| `cinema.js` | Theme: Movie. Big titles over a landscape, like the opening of a film |
| `board.js` | Theme: Cork board. Notes, photos and red thread, one pin after the other |
| `stream.js` | Theme: Livestream. Live captions, a singer in the corner and a chat that loses it |
| `typer.js` | Theme: Typewriter. An old typewriter hammers the line onto the paper |
| `flap.js` | Theme: Departure board. Little flaps rattle until the line stands there |
| `paper.js` | Theme: Front page. Extra, extra: every line is the headline of a new edition |
| `comic.js` | Theme: Comic book. Panel after panel, with speech bubbles and big sounds |
| `neon.js` | Theme: Neon sign. Glass tubes on a brick wall that flicker and light up |
| `karaoke.js` | Theme: Karaoke room. Two lines on the big screen and a ball that bounces along |
| `credits.js` | Theme: End credits. The lines roll by like the names after a great film |
| `album.js` | Theme: Scrapbook. Instant photos of the show, with the line written underneath |
| `camcorder.js` | Theme: Home video. An old tape with blocky captions, a date and a shaky hand |
| `feed.js` | Theme: Posts. Every line is a new post, and the likes climb with the beat |
| `search.js` | Theme: Search. The line is typed into a search box, and the answers show up below |
| `receipt.js` | Theme: Receipt. The line is printed, with a price for every feeling |
| `chalk.js` | Theme: Chalkboard. Written in chalk, with doodles, until the sponge comes |
| `graffiti.js` | Theme: Graffiti wall. Sprayed onto concrete, then painted over by the next line |
| `posters.js` | Theme: Poster wall. Every line is a poster, pasted next to the last one |
| `desktop.js` | Theme: Old computer. Windows pop up one after the other, and somebody clicks OK |
| `platform.js` | Theme: Jump and run. A little hero hops from word to word and collects coins |
| `metro.js` | Theme: Metro map. Every word is a stop, and the train runs right through the line |
| `fog.js` | Theme: Foggy window. A finger writes on the cold glass, and the city shines through |
| `cards.js` | Theme: Card section. A whole stadium turns its cards over to spell the words |
| `more-objects.js` | Themes: Old television, Mixtape, Museum, Theater, Bus sign, and what the newer themes share |
| `more-papers.js` | Themes: Postcard, Treasure map, Building plan, Recipe, Ticket, Crossword |
| `more-skies.js` | Themes: Skywriting, Beach, Paper lanterns, Space, Sheet music |
| `more-rooms.js` | Themes: Fridge magnets, Cross stitch, Magazine, Jukebox |
| `haunted.js` | Themes: Pizza parlor, Talking board, Dead channel, Missing posters, Kitchen shutter, and the claw |
| `plan.js` | Which theme fits which song and which line |
| `gallery.js` | The themes in the settings and in the styles page |
| `styles.js` | The styles of the themes |

### `src/songs/`

Songs with a show of their own.

| File | |
|---|---|
| `grunk.js` | The show for GRUNK |
| `night-songs.js` | The songs for the parlor after closing time: how they are recognized, and their kind of music |
| `videos.js` | Songs with a music video of their own, and the engine that plays them |

### `src/games/`

Games.

| File | |
|---|---|
| `hit-the-beat.js` | Game: Hit the beat. Five lanes, holds, chords, overdrive, skins |
| `beat-3d.js` | Hit the beat in three dimensions: notes that are real bodies, roads that bend, and a world at both sides of the road |
| `beat-skins.js` | Hit the beat: more colors, note shapes, roads, hits, letterings, and ready-made skins |
| `players.js` | Hit the beat with up to four players: who plays with what, everybody's own road, and one pause and one result for all |
| `club.js` | What all games have in common over the days: points that add up to a level, goals for every song, and the challenge of the day |
| `quiz.js` | What Fill the gaps and Name that song share |
| `fill-the-gaps.js` | Game: Fill the gaps |
| `name-that-song.js` | Game: Name that song |
| `arcade.js` | What the action games share: a canvas, the clock of the song, its words, keys, mouse, fingers and controllers, the score and the result. |
| `arcade-art.js` | Small drawings the action games share: a word made of solid letters, a note, a bomb, paint, a blast, the line that is sung |
| `cut-the-words.js` | Game: Cut the words. They fly up, hang in the air at the moment they are sung, and want to be cut in two |
| `word-tower.js` | Game: Word tower. Every word swings in on a crane and is dropped when it is sung |
| `orbit.js` | Game: Orbit. A shield turns around a record and catches the words |
| `type-along.js` | Game: Type along. The words fall and are typed, or their letters are picked with a finger or a controller |
| `night-ride.js` | Game: Night ride. A road at night, three lanes, and the words of the song stand on it exactly where they are sung |

### `src/mods/`

Mods, packs and songs.

| File | |
|---|---|
| `files.js` | Files of mods and song packs: reading easy JSON, packing and unpacking, and the place where they are kept |
| `names.js` | Names instead of numbers: how mods and song packs talk about the settings, and the numbers behind them |
| `host.js` | Mods: finds them, switches them on and off, tells them what happens, and keeps their mistakes away from the show |
| `add.js` | What a mod can add, one function each. mod.json and mod.js both end up here. Every function hands back how to undo it |
| `more.js` | More things a mod can add: effects, rides, visualizers, musicians, genres, moods, players, places for words, languages, keys and buttons |
| `songs.js` | Songs that came with a mod or a pack: their notes for Hit the beat, their words, their look, and how to play exactly this song |
| `show.js` | A show of its own for one song, made by a mod: sections that begin at a second, each with something to draw |
| `api.js` | The word "Lyrics" inside of a mod: everything a mod can use. Written down for people in docs/MODDING.md |
| `parts.js` | Every part of the app by the name it has in the source, for Lyrics.parts and Lyrics.change in mods. build.py fills in the list |
| `packs.js` | One file for everything that goes to a friend: a song with its notes and its look, a mod, a skin, a score to beat |
| `page.js` | Page: Mods. What is there, on and off, options, mistakes in plain words, and the way to make one |
| `editor.js` | The editor for mods: the files on the left, the text on the right. Saving runs the mod right away |
| `maker.js` | The note maker: your own notes for Hit the beat, on top of the song that plays. |
| `songs-page.js` | Page: Songs. The song that plays, everything people made for songs, and how to hand a song to a friend |

### `src/app/`

Menu, pages, home screen and start.

| File | |
|---|---|
| `kit.js` | Building blocks for the screens: buttons, covers, thumbnails, short messages |
| `menu.js` | The menu and its rows |
| `gallery.js` | Page: Styles |
| `now-playing.js` | Page: Now playing |
| `players.js` | Page: Players |
| `help.js` | Page: Help |
| `bar.js` | The bar at the bottom |
| `generator-card.js` | The card that says what is being made while a song starts |
| `home.js` | The home screen |
| `keys.js` | Keys of the show and the menu |
| `settings.js` | Page: Settings |
| `tongue.js` | The app in another language: exchanges the texts of menus and games, never the words of a song |
| `updates.js` | Newer versions: is there one, getting it from inside of the app, and the way to the project. The work itself is done by the window (`ports/shared/src/update.rs`), or on a Mac by the commands in `system/system.js`. |
| `touch.js` | What fingers can do in the show, vibration, and leaning to steer |
| `numbers.js` | Your music in numbers: counts what is heard, on this device only |
| `year.js` | A year of music: the days as squares, records, badges, and the table of all songs |
| `new-year.js` | The last minute of the year: a countdown and fireworks |
| `android.js` | What is different on Android: the button for back, the small window, the one switch |
| `awake.js` | The screen stays on, the music stops in the evening, and the keys for the full screen. |
| `whole-text.js` | All the words of the song on one side, and a part of it again and again. |
| `words-file.js` | The words as a file: saves them as .lrc, .srt or text, and reads a file of your own |
| `read-out.js` | The line that is sung, for screen readers |
| `line-card.js` | A picture of a line: the words that were just sung as a small poster, to keep or to send |
| `backup.js` | Everything in one file, for another computer. |
| `find.js` | Find anything: the list of everything there is, and the box for it. |
| `speed-meter.js` | The small meter that shows pictures per second |
| `engine.js` | Which program draws the page on Linux, whether it uses the graphics card, and what helps when it does not |
| `frame-report.js` | How fast the show runs on this computer, as a text to send along with a question |
| `first-run.js` | The first start |
| `browser-pages.js` | Pages of the browser version: add music, listen, playlists |
| `start.js` | What happens once at the start |
| `games.js` | Page: Games, and the keys of the small games |
| `pad.js` | Controllers outside of the games: they walk through the menu, the home screen and every question |
| `fonts-elsewhere.js` | Letters for computers that do not have the first choice |
| `fonts.js` | Loads the letters one after the other |
| `gate.js` | Opens and closes the show |
| `styles.js` | Puts the styles on the page |
| `run.js` | Starts everything |
| `sync-bar.js` | The small bar for the timing of the words |
| `end.js` | Wakes the controls when the mouse moves, and the opening title |

`src/songs/videos/` has one file for every song with a show of its own. `src/styles/` has the styles of the show, the menu and the games, and themes keep theirs next to the code.
