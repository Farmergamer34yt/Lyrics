# Everything a mod can use

This is the complete list. [Make your own mod](MODDING.md) explains the same things one after the other, with examples. All names of backgrounds, letterings, effects and so on are in [the lists of names](names.md), and all parts of the app that `Lyrics.change` can reach are in [the list of parts](parts.md).

## mod.json

| Name | What it holds |
|---|---|
| `name`, `author` (or `by`), `version`, `about` | what the page Mods shows |
| `needs` | the oldest version of Lyrics that it works with, such as `"7.1"` |
| `settings` | settings that count while the mod is on: `{ "mood": "Party", "size": 110 }` |
| `options` | choices on the page of the mod: `key`, `name`, `choices` or `min` and `max`, `value`, `about` |
| `without` | things that the app leaves out: `backgrounds`, `letterings`, `entrances`, `exits`, `themes`, `rides`, `words` |
| `style` | a `.css` file for the whole app |
| `code` | a `.js` file, or a list of them |

These hold a list of things. Fields that nearly all of them know: `name`, `genres`, `moods`, `energy`, `how` and `only` ([where something fits](MODDING.md#where-something-fits)).

| Name | Fields |
|---|---|
| `backgrounds` | `file` (picture, film, `.glsl` or `.js`), `move`, `dark`, `light` |
| `colors` | `name`, `colors` |
| `fonts` | `name`, `file` |
| `letterings` | `name`, `style`, `font`, `size` |
| `entrances`, `exits`, `motions` | `name`, `style` |
| `transitions` | `name`, `style`, `ms`, `hit` (when the new line lands, from 0 to 1) |
| `words` | `words`, `with`, `color`, `sound`, `volume`, `picture`, `move`, `effect`, `size`, `seconds`, `front` |
| `effects` | `name`, `file`, or `picture` with `move`; `words`, `seconds`, `front` |
| `rides` | `name`, `picture`, `path`, `width`, `height`, `above`, `line`, `dashes`, `boxes`, `landscape`, `wobble` |
| `visualizers` | `name`, `file` |
| `musicians` | `name`, `file` or `picture`, `instead`, `width`, `height`, `seat` |
| `genres` | `name`, `stores`, `like`, `moods`, `colors`, `rides`, `effects`, `moves`, `meanings` |
| `moods` | `name`, `like`, `energy`, `brightness`, `speed`, `words`, `colors`, `hue` |
| `themes` | `file`, `style`, `words` that call for it, `come` (how it appears), `tall` |
| `skins` | `name`, `colors`, `shape`, `notePicture`, `road`, `roadPicture`, `hits`, `font`, `glow`, `body`, `turns`, `hops`, `view`, `way`, `beside`, `pads`, `tails`, `streak` |
| `songs` | the folder of a song, or its fields: `title`, `artist`, `links`, `map`, `words`, `look`, `sections`, `sound`, `cover`, `score` |
| `languages` | `name`, `file`, `direction` |

## Lyrics

In a mod, `Lyrics` is all you need. In the tools of the browser it is not there: it belongs to one mod, and everything it adds goes away with the mod.

### Know

| Name | What it is |
|---|---|
| `Lyrics.now` | this moment, see below |
| `Lyrics.version` | the version of the app |
| `Lyrics.mod` | what stands in your `mod.json` |
| `Lyrics.show` | the show itself, with everything it knows. This can change with new versions |
| `Lyrics.choices("mood")` | all names for a setting |

`Lyrics.now` has `song` (`title`, `artist`, `cover`, `length`), `time`, `playing`, `bpm`, `beat`, `line`, `lines` (all lines with `text`, `start` and `words`), `mood`, `genre`, `energy`, `chorus`, `colors`, `instruments`, `game` and `settings`.

### Hear

| Name | What it does |
|---|---|
| `Lyrics.on(event, f)` | calls `f` when something happens |
| `Lyrics.every(seconds, f)` | calls `f` again and again |
| `Lyrics.after(seconds, f)` | calls `f` once, later |

Events: `song`, `section`, `line`, `word`, `beat`, `drop`, `mood`, `genre`, `instruments`, `play`, `pause`, `seek`, `setting`, `game`, `hit`, `miss` and `frame`. [What each one brings along](MODDING.md#code).

### Do

| Name | What it does |
|---|---|
| `Lyrics.say(text, seconds)` | shows a short message |
| `Lyrics.set({ name: value })` | changes settings |
| `Lyrics.fire(name, element)` | sets off an effect, at a word if you give one |
| `Lyrics.shake(strength)` | shakes the picture, from 0 to 1 |
| `Lyrics.flash(strength)` | lights it up |
| `Lyrics.play(file, { volume })` | plays a sound of the mod |
| `Lyrics.player` | `toggle()`, `next()`, `previous()`, `seek(second)` |

### Add

Each of these gives back a function that takes the thing away again. You only need it when something should go while the mod stays on.

| Name | What it adds |
|---|---|
| `Lyrics.addBackground(o)` | a moving picture: `{ name, draw(g, t) }`, `{ name, shader }` or `{ name, file }` |
| `Lyrics.addColors(o)` | a set of colors |
| `Lyrics.addFont(o)` | a typeface |
| `Lyrics.addLettering(o)` | a look for the letters |
| `Lyrics.addEntrance(o)`, `Lyrics.addExit(o)`, `Lyrics.addMotion(o)` | how words come, leave, and move while they stand |
| `Lyrics.addTransition(o)` | how one line turns into the next |
| `Lyrics.addWords(o)` | what words set off. With `run(element, info)` it can be anything |
| `Lyrics.addEffect(o)` | an effect with a name: `{ name, draw(g, e), seconds, words }` |
| `Lyrics.addMove(o)` | a move of the word itself: `{ name, words, run(element, ms), big, pause }` |
| `Lyrics.addRide(o)` | something that carries the words: `{ name, picture or draw, path }` |
| `Lyrics.addVisualizer(o)` | a picture of the sound: `{ name, draw(g, t) }` |
| `Lyrics.addMusician(o)` | somebody for the band |
| `Lyrics.addGenre(o)`, `Lyrics.addMood(o)` | a kind of music, a mood |
| `Lyrics.addTheme(o)` | a world for the words: `{ name, make(stage) }` |
| `Lyrics.addSkin(o)` | a look for Hit the beat |
| `Lyrics.addSong(o)` | a song with notes, words and a look |
| `Lyrics.addShow(o)` | a show for one song |
| `Lyrics.addGame(o)` | a game |
| `Lyrics.addPlayer(o)` | a source of music: `{ name, now(), control(what, second), every, first }` |
| `Lyrics.addLyrics(o)` | a source of words: `{ name, find(song), first }` |
| `Lyrics.addLanguage(o)` | a language: `{ name, texts, direction }` |
| `Lyrics.addLayer(o)` | draws on top: `{ draw(g, t), front, always }` |
| `Lyrics.addPage(o)` | a page in the menu: `{ name, draw(box) }` |
| `Lyrics.addOption(o)` | a choice on the page of the mod |
| `Lyrics.addKey(o)` | a key: `{ key, name, run, games }` |
| `Lyrics.addButton(o)` | a button in the bar: `{ name, run }` |
| `Lyrics.addStyle(css)` | a style for the whole app |
| `Lyrics.without(o)` | leaves things out |

### Keep

| Name | What it does |
|---|---|
| `Lyrics.save(name, value)`, `Lyrics.load(name, otherwise)` | remembers something for the next time |
| `Lyrics.option(key)` | what somebody has chosen on the page of the mod |
| `Lyrics.file(name)` | the address of a file in the mod |
| `Lyrics.text(name)` | the text of a file in the mod |

### Help with drawing

| Name | What it does |
|---|---|
| `Lyrics.element("div.box", { title: "Hi" }, "text")` | an element for the page |
| `Lyrics.random(seed)` | a number from 0 to 1, always the same for the same seed |
| `Lyrics.mix(a, b, k)` | from `a` to `b` |
| `Lyrics.clamp(v, a, b)` | keeps `v` between `a` and `b` |
| `Lyrics.ease.in(k)`, `Lyrics.ease.out(k)`, `Lyrics.ease.back(k)` | softer ways from 0 to 1 |

### Change

| Name | What it does |
|---|---|
| `Lyrics.parts` | every part of the app, by its name in the source |
| `Lyrics.change("Name.field", value or f(old))` | puts something else in its place |
| `Lyrics.wrap("name", f(old, ...))` | puts something around a function |

## t: what drawings know

Backgrounds, visualizers, layers and `frame` get `(g, t)`. `g` is an ordinary [canvas](https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D).

| Name | What it is |
|---|---|
| `t.W`, `t.H` | the size of the picture |
| `t.u` | one hundredth of its height. Multiply sizes with it, and they fit every window |
| `t.time` | the second of the song |
| `t.now` | seconds since the drawing began |
| `t.dt` | seconds since the last picture |
| `t.beat` | 1 on the beat, then falling to 0 |
| `t.phase` | from 0 to 1 between two beats |
| `t.bpm`, `t.bass`, `t.level` | tempo, bass and loudness |
| `t.spectrum` | 28 numbers from the bass to the cymbals. In a visualizer they are called `t.bands`, and are smoother |
| `t.colors` | three colors of the song |
| `t.energy`, `t.chorus`, `t.mood`, `t.genre`, `t.playing` | what goes on in the song |

An effect gets `e` instead: `t`, `left`, `x`, `y`, `W`, `H`, `u`, `colors` and `random(i)`.

## Shaders

A `.glsl` file has a function `vec3 S(vec2 u)` that gives the color of a point. `u.y` goes from -1 to 1, and `u.x` as far as the window is wide.

| Name | What it is |
|---|---|
| `T` | seconds, for everything that moves |
| `B` | 1 on the beat, then falling to 0 |
| `L`, `E` | how loud the bass is, and how much is going on, from 0 to 1 |
| `a`, `b`, `c` | the three colors of the song |
| `pal(x)` | any color between them, `x` from 0 to 1 |
| `eq(x)` | how loud the sound is at `x`, from 0 (low) to 1 (high) |
| `ns(p)`, `fb(p)` | soft noise from 0 to 1, and the same with more detail, like clouds |
| `rt(x)` | turns: `rt(.5) * u` |
| `R` | the size of the window |

Every number needs a point: `2.` and not `2`.

## stage: what themes work with

Sizes are in units: a hundred of them are as high as the picture.

| Name | What it is |
|---|---|
| `stage.box` | the element that everything goes into |
| `stage.song`, `stage.artist`, `stage.cover` | what plays |
| `stage.lines` | the lines of this part, with `text`, `start` and `words` |
| `stage.write(element, i)` | puts line `i` into an element, one span for every word. A word has the class `on` when it is sung and `was` afterwards |
| `stage.type(element, i)` | writes line `i` letter by letter |
| `stage.fit(element, width, height, max)` | makes the text as large as it fits |
| `stage.animate(element, frames, ms)`, `stage.later(f, seconds)` | movement, and something for later |
| `stage.canvas(width, height)` | a canvas in the right sharpness |
| `stage.width`, `stage.height`, `stage.unit`, `stage.upright` | the space there is |
| `stage.quality`, `stage.still`, `stage.quick` | how much the computer can do, whether it stands still, whether lines are only put back |
| `stage.random()`, `stage.pick(list)` | chance that is the same every time this song plays |
| `stage.paper(element, kind, size)` | paper, wood, cloth and other surfaces |

`make(stage)` gives back `soon(i, seconds)`, `line(i)`, `word(i, j)`, `letter(i, j)`, `over(i)`, `frame(t)` and `end()`, as many of them as you need.

## G: what games work with

A game has `start(G)`, `notes(G)`, `frame(g, G)`, `press(key, G)`, `move(point, G)`, `name`, `about` and `picture`, a file for the page Games.

| Name | What it is |
|---|---|
| `G.t`, `G.dt`, `G.dur`, `G.playing`, `G.jump` | the second of the song, the time since the last picture, the length, whether it plays, whether somebody jumped |
| `G.W`, `G.H`, `G.u` | the size, and one hundredth of the height |
| `G.words` | all words with `text`, `start`, `end` and `line` |
| `G.beats` | the beats where nobody sings |
| `G.beat`, `G.phase` | as in `t` |
| `G.colors` | the colors of the song |
| `G.level` | 0 easy, 1 normal, 2 hard |
| `G.gain(points)`, `G.lose(energy)` | the score with its combo, and a mistake |
| `G.score`, `G.combo`, `G.best`, `G.energy` | where things stand |
| `G.say(text, color)` | a word in the middle |
| `G.rumble(strength, ms)` | shakes the controller |
| `G.stick` | the two sticks as four numbers from -1 to 1 |
| `G.dev` | `"keys"`, `"mouse"`, `"touch"` or `"pad"` |

`press` gets `"left"`, `"right"`, `"up"`, `"down"`, `"ok"` and `"alt"`, whatever somebody plays with.
