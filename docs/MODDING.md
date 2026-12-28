# Make your own mod

A mod changes how Lyrics looks, sounds or plays. It is a folder with a few files in it, and you can make one inside the app.

## Your first mod in two minutes

1. Open the menu and go to **Mods**, then press **Make a mod**.
2. Pick what it should change and press **Make it**. You get a small working example of each thing, with every step explained.
3. Change something and press **Save and run**. The show changes right away.
4. **See it** closes the menu so that you can look. A button at the top brings you back.
5. When you like it, press **Share**. Your friend gets one file and opens it with a double click.

![The editor for mods](pictures/mods.jpg)

## The same with your own editor

1. Open **Mods** and press **Open the folder**. On Linux it is `~/.local/share/lyrics/Mods`, on Windows `%LOCALAPPDATA%\Lyrics\Mods`, on a Mac `~/Library/Application Support/LyricsApp/Mods`.
2. Make a folder in it, for example `pizza-night`.
3. Make a file `mod.json` in that folder, with the text from the next part.
4. Put a picture named `pizza.png` next to it.
5. Go back to Lyrics. The mod is on the page **Mods**. If it is off, switch it on.
6. Play a song about pizza. Or press `Enter` in the show, type *pizza*, and press `Enter` again.

From now on the app notices whenever you save one of the files. A mistake is shown on the page Mods, with its file and its line.

## What is in the folder

Only `mod.json` has to be there. It says what the mod adds:

```
{
  "name": "Pizza night",
  "author": "Me",
  "version": "1",
  "about": "Pizza rains when somebody sings about it",

  "words": [
    { "words": "pizza pizzas", "picture": "pizza.png", "move": "rain" }
  ]
}
```

This is a complete mod. You may write notes behind `//`, leave a comma at the end of a list, and leave the quotes away around names like `name:`. A mistake is shown on the page Mods, with its file and its line.

Pictures can be `png`, `jpg`, `webp`, `gif` or `svg`. Films can be `mp4`, `webm` or `mov`, sounds `mp3`, `m4a`, `wav` or `ogg`, and fonts `woff2`, `ttf` or `otf`.

### Where something fits

Backgrounds, letterings, entrances, transitions and themes are used by the show itself when they fit the song. You can say when that is:

| Name | What it means |
|---|---|
| `moods` | `"hyper party"`, `"melancholy dreamy"` and so on. The names are the ones under Settings, Mood |
| `genres` | `"pop hiphop kpop edm rock metal rnb country jazz classical latin indie"` |
| `energy` | `[0.5, 1]` means only when a lot is going on. 0 is quiet, 1 is wild |
| `how` | `"always"`, `"often"`, `"sometimes"`, or `"never"`: then it only shows up when somebody picks it |
| `only` | Like moods, but it never shows up anywhere else |

## Backgrounds

```
"backgrounds": [
  { "name": "My beach", "file": "beach.jpg", "move": "drift" },
  { "name": "Waves", "file": "waves.mp4" },
  { "name": "Candy", "file": "candy.glsl" },
  { "name": "Bubbles", "file": "bubbles.js" }
]
```

- **A picture**: `move` is `"zoom"`, `"pan"`, `"beat"`, `"drift"` or `"still"`. `dark` from 0 to 0.9 makes it darker, so that words are easy to read.
- **A film** plays in a loop without its sound.
- **A shader** (`.glsl`) works out the color of every point on the graphics card. It needs the function `vec3 S(vec2 u)`. The template explains all names it can use.
- **A drawing** (`.js`) is a function that draws on a canvas many times a second.

```
// bubbles.js
return {
  draw(g, t) {
    g.fillStyle = "#12071f";
    g.fillRect(0, 0, t.W, t.H);
    g.fillStyle = t.colors[0];
    g.beginPath();
    g.arc(t.W / 2, t.H / 2, (20 + 8 * t.beat) * t.u, 0, 7);
    g.fill();
  },
};
```

What `t` knows: `W` and `H` (the size), `u` (a hundredth of the height), `time` (the second of the song), `dt` (the time since the last picture), `beat` (1 on the beat, then falling to 0), `bpm`, `bass`, `level`, `spectrum`, `energy`, `chorus`, `mood`, `genre`, `colors`, `line`, `song`, `playing`, and `memory`, an empty box for whatever you want to remember.

## Letters and colors

```
"colors": [{ "name": "Mango soda", "colors": ["#ffb347", "#ff5e7a", "#fff3b0"] }],
"letterings": [{ "name": "Gummy", "style": "gummy.css", "font": "MyFont.woff2", "size": 0.9 }]
```

The style is ordinary CSS with simple names:

| Name | What it stands for |
|---|---|
| `.line` | the whole line |
| `.word` | each word |
| `.letters` | each letter |
| `.now` | the word that is sung right now |
| `.sung` and `.waiting` | the words before it and after it |
| `var(--a)`, `var(--b)`, `var(--c)` | the three colors of the song |
| `var(--long)` | how many letters the word has, so that a long word can grow less |
| `1u` | a hundredth of the height of the window |

`entrances`, `exits` and `motions` work the same way: how letters come in, how a line leaves, and how letters move in between.

## Words that set something off

```
"words": [
  { "words": "rocket rockets", "picture": "rocket.svg", "move": "fly" },
  { "words": "pop", "sound": "pop.wav", "volume": 0.6 },
  { "words": "gold money", "color": "#ffd700" },
  { "words": "monday", "effect": "Rain" }
]
```

`move` can be `"pop"`, `"rain"`, `"rise"`, `"fly"`, `"spin"`, `"grow"`, `"peek"` or `"burst"`. `effect` is any of the scenes and effects of the app, by the name you see under Styles. One entry can have a color, a sound and a picture at the same time.

`"with": "sky night"` waits for company: the effect only comes when one of these words is sung in the same line, too.

## Effects with a name

```
"effects": [
  { "name": "Paper stars", "file": "effects/paper-stars.js", "words": "star wish", "genres": "pop indie" },
  { "name": "Ducks", "picture": "duck.png", "move": "rain", "words": "duck pond" }
]
```

An effect shows up under **Styles, Scenes**, and every other mod and all code can set it off by its name. `genres` play it on big moments of that music. The file hands back a function that draws:

```
return {
  seconds: 3,
  draw(g, e) {
    g.fillStyle = e.colors[0];
    g.fillRect(e.x, e.y - e.t * 20 * e.u, 6 * e.u, 6 * e.u);
  },
};
```

What `e` knows: `t` (seconds since it began), `left` (seconds until it is over), `x` and `y` (where the word stands), `W`, `H`, `u`, `colors`, and `random(i)`, which stays the same for the same `i` while the effect runs.

## Rides

A ride carries the words past, the way the cars and the dragon do.

```
"rides": [
  { "name": "Snail", "picture": "snail.svg", "path": "hills", "width": 4.2, "height": 2.5, "genres": "folk lofi", "line": "#3f7d5a" }
]
```

| Name | What it means |
|---|---|
| `path` | `"road"`, `"flat"`, `"hills"`, `"air"` or `"sea"`. In the air there is no ground |
| `width`, `height` | how big the picture is, measured in letters |
| `above` | how far it stands above the line, about 0.7 |
| `line`, `dashes` | the colors of the ground and of the lines on it |
| `boxes` | `true` puts every word into a box, like the wagons of a train |
| `landscape` | one of the landscapes of the app behind it |

## A picture of the sound

```
"visualizers": [{ "name": "City lights", "file": "city-lights.js", "genres": "edm synth", "how": "often" }]
```

The file hands back `{ draw(g, t) { ... } }`. `t.bands` has 28 numbers from 0 to 1, from the bass to the cymbals. Everything else is the same as for a background. It comes in choruses that it fits, or always when somebody picks it under Settings, Graphics.

## Somebody for the band

```
"musicians": [
  { "name": "Triangle", "file": "triangle.js", "genres": "classic kids" },
  { "name": "Robot at the piano", "instead": "piano", "picture": "robot.png" }
]
```

With `instead` somebody who is there already gets another look. Without it a new instrument joins the music in `genres`. Everything is measured in people: somebody who stands on the stage is 1 high, the feet are at 0, 0, and up is minus. A picture bounces with the beat by itself. A file with code can do more: `play(e)` says how the person stands and draws what is `behind`, `between` and in `front`, and `draw(g, e)` draws all of it without a person. The template has an example with every name.

## Kinds of music and moods

```
"genres": [{
  "name": "Sea shanty", "stores": ["shanty", "maritime"], "like": "folk",
  "moods": "anthem party", "colors": ["#2ea6c9", "#ffb703", "#f4ead2"],
  "rides": "Surf", "effects": "Ship", "moves": "sway", "meanings": { "rum": "Bubbles" }
}],
"moods": [{
  "name": "Homesick", "like": "Nostalgic", "energy": 0.25, "brightness": 0.45,
  "words": "home mama porch kitchen", "colors": ["#e0a06a", "#6a7fb0", "#fff0d8"]
}]
```

`stores` are the names that music stores use for it. What you leave out is taken from the one in `like`. `meanings` tells which effect a word has in this music only. The `words` of a mood speak for it, and `energy` and `brightness` from 0 to 1 say how the music sounds that it goes with.

## Another language

```
"languages": [{ "name": "Deutsch", "file": "deutsch.json" }]
```

**Make a mod**, **A language** gives you a file with every text of the app. Write yours behind each one:

```
{
  "Now playing": "Läuft gerade",
  "{} moves. Some wait for a word.": "{} Bewegungen. Manche warten auf ein Wort."
}
```

`{}` is a number or a name that the app fills in. What stays empty stays English, so you can begin with the menu and go on from there. The words of songs are never touched. For a language that is written from right to left add `"direction": "right to left"`.

## Leave something out

```
"without": { "backgrounds": "Tunnel, Lava", "themes": "Receipt", "rides": "Surf", "words": "gold money" }
```

These things do not show up by themselves while the mod is on. `words` in this list set nothing off. The other names are `letterings`, `entrances` and `exits`.

## How one line turns into the next

```
"transitions": [{ "name": "Curtain", "style": "curtain.css", "ms": 600, "how": "often" }]
```

```
.old { animation: lift .4s ease-in forwards; }
.new { animation: reveal .6s ease-out both; }
@keyframes lift { to { transform: translateY(-60u); opacity: 0; } }
@keyframes reveal { from { clip-path: inset(0 50%); } to { clip-path: inset(0 -10%); } }
```

`.old` is the line that goes and `.new` the one that comes. `.picture` is what is behind them, `.stage` both lines together. `var(--dir)` is 1 for one line and -1 for the next, so that things can go left and right in turn. The mod **Reel lyrics** that comes with the app has fourteen of them. Press **Look inside** to get a copy.

## A world for the words

A theme draws the words in its own way: a chat, a newspaper, a video. It is a file with code:

```
return {
  name: "Notebook",
  about: "Somebody writes the song down",
  make(stage) {
    const page = Lyrics.element("div.page");
    stage.box.append(page);
    return {
      line(i) { page.textContent = ""; stage.write(page, i); },
      word(i, j) { /* word j of line i is sung */ },
      frame(t) { /* many times a second */ },
    };
  },
};
```

```
"themes": [{ "file": "notebook.js", "style": "notebook.css" }]
```

`soon(i, seconds)` comes a moment before a line, `over(i)` after it, `end()` when the theme leaves. The template explains everything `stage` can do.

## Songs with your own notes and look

The quick way: play the song, open the menu, go to **Songs** and press **Make my own notes**. Play along with the keys of the game while it records, then move the notes around until they feel right.

A song is a folder with a `song.json`:

```
{
  "title": "Paper Rocket",
  "artist": "The Template Band",
  "links": { "spotify": "https://open.spotify.com/track/..." },
  "map": "map.txt",
  "words": "words.lrc",
  "look": { "mood": "Uplifting", "background": "Galaxy" },
  "sections": [
    { "at": 41.5, "background": "Star warp", "size": 120 }
  ]
}
```

`look` counts for the whole song and `sections` from that second on. The names are the ones you see in the menu.

The notes are a text that is easy to read:

```
bpm: 120
first beat: 0.4

level: Hard
b8     2
b9     3   b2
b12    1+4
14.50  5
14.75  3   1.5   *
```

- `b8  2` is a note on beat 8 in lane 2. `14.50  5` is one at second 14.5 in lane 5. Use whichever you like.
- A length holds the note: `b2` for two beats, `1.5` for one and a half seconds.
- `1+4` are two notes at once. A `*` makes a note glow for the overdrive.
- Levels are Easy, Medium, Hard, Expert and Expert+. A level that is missing is made from the next harder one.

## Skins for Hit the beat

```
"skins": [{
  "name": "Jelly",
  "colors": ["#ff5d8f", "#ffb13d", "#6be675", "#4cc9ff", "#b48bff"],
  "notePicture": "jelly.svg",
  "roadPicture": "road.png",
  "hits": "Confetti",
  "font": "Bubble"
}]
```

Five colors, one for each lane. In a note picture the color of its lane shines through wherever the picture is clear.

The rest of the look can come along as well, with the names that the page *Skins* in the game shows:

| Name | What it is | For example |
|---|---|---|
| `shape`, `road` | a flat shape and a road of the app, when you have no pictures | `"Crowns"`, `"Lava"` |
| `body` | notes with a body | `"Rubber ducks"` |
| `turns`, `hops` | how they move | `"On the beat"`, `"On"` |
| `way`, `view` | where the road goes, and where you look from | `"Roller coaster"`, `"Low"` |
| `beside` | what stands beside the road | `"City"` |
| `pads`, `tails`, `streak` | the pads, long notes, and what a long streak does | `"3D buttons"`, `"Chain"`, `"Burning rails"` |

A name that does not exist is told on the page *Mods*, together with all that do.

## Settings that come with the mod

```
"settings": { "lettering": "Gummy", "transitions": "Curtain", "size": 110 }
```

They count while the mod is on, as long as nobody has picked something else.

## Code

`"code": "mod.js"` runs a file. In it, `Lyrics` is all you need.

**Hear what happens**

```
Lyrics.on("line", (line) => { if (/hello/i.test(line.text)) Lyrics.say("Hello to you, too"); });
```

| Event | What you get |
|---|---|
| `song` | `title`, `artist`, `cover`, `length` |
| `section` | `kind`, `chorus`, `mood`, `energy` |
| `line` | `text`, `words`, `start`, `number`, `element` |
| `word` | `text`, `start`, `end`, `element` |
| `beat` | `number`, `bar`, `first` (true on the first beat of a bar) |
| `mood` and `genre` | its name, when it turns |
| `drop` | the second at which it came |
| `instruments` | a list like `["piano", "drums"]`, when somebody joins or leaves |
| `play`, `pause` and `seek` | the song, or the second it went to |
| `game` | the name of the game that began, or an empty text when it is over |
| `setting` | all settings by their names, when one has changed |
| `frame` | the same `t` as for a background |
| `hit` and `miss` | a note in Hit the beat |

**Do things**

| Name | What it does |
|---|---|
| `Lyrics.now` | the song, the line, the beat, the mood and everything else about this moment |
| `Lyrics.say("Hi")` | shows a short message |
| `Lyrics.fire("Confetti")` | sets off an effect |
| `Lyrics.shake(0.5)`, `Lyrics.flash(0.5)` | shakes the picture, or lights it up |
| `Lyrics.play("pop.wav")` | plays a sound of the mod |
| `Lyrics.set({ mood: "Party" })` | changes a setting. `Lyrics.choices("mood")` lists what there is |
| `Lyrics.player.toggle()` | play and pause. Also `next()`, `previous()` and `seek(seconds)` |
| `Lyrics.save("x", 1)`, `Lyrics.load("x", 0)` | remembers something for the next time |
| `Lyrics.every(2, f)`, `Lyrics.after(2, f)` | calls f every two seconds, or once in two seconds |
| `Lyrics.element("div.box", {}, "text")` | makes an element for the page |
| `Lyrics.file("a.png")`, `Lyrics.text("a.txt")` | the address or the text of a file in the mod |
| `Lyrics.random("seed")` | a number from 0 to 1 that is always the same for the same seed |

**Add things**: everything that can stand in `mod.json` can also be added with code: `addBackground`, `addColors`, `addLettering`, `addFont`, `addEntrance`, `addExit`, `addMotion`, `addTransition`, `addWords`, `addEffect`, `addRide`, `addVisualizer`, `addMusician`, `addGenre`, `addMood`, `addTheme`, `addSkin`, `addSong`, `addLanguage`, `addStyle` and `without`. Each of them hands back a function that takes the thing away again. And some things only code can add:

| Name | What it does |
|---|---|
| `Lyrics.addLayer(draw)` | draws over the picture and behind the words. With `{ front: true, draw }` in front of them |
| `Lyrics.addMove({ name, words, run })` | makes the word itself move. `run(element, ms)` |
| `Lyrics.addOption({ key, name, choices })` | a choice on the page of your mod. `Lyrics.option(key)` reads it |
| `Lyrics.addPage({ name, draw })` | a page in the menu |
| `Lyrics.addGame({ name, start, frame, press, move })` | a whole game made from the words and the beat |
| `Lyrics.addShow({ title, artist, sections })` | a show of its own for one song |
| `Lyrics.addKey({ key, name, run })` | a key. It is listed in the help. With `games: true` it also works in games |
| `Lyrics.addButton({ name, run })` | a button in the bar at the bottom |
| `Lyrics.addPlayer({ name, now, control })` | follows music from somewhere else |
| `Lyrics.addLyrics({ name, find })` | another place to look for the words of a song |

You never have to clean up. When the mod is switched off, everything it added is taken away again.

### A game

```
Lyrics.addGame({
  name: "Word basket",
  about: "Catch the words",
  start(G) { G.x = 0.5; },
  notes(G) { /* G.words is there: text, start, end, line */ },
  frame(g, G) { /* draw. G.t is the second of the song */ },
  press(key, G) { /* "left", "right", "up", "down", "ok", "alt" */ },
  move(p, G) { G.x = p.x / G.W; },
});
```

`G.gain(100)` gives points, `G.lose()` costs energy, `G.say("Nice")` shows a word, `G.stick` has the sticks of the controller, `G.colors` the colors of the song. Score, combo, result, best scores, keys and controllers are taken care of. The game shows up on the page Games by itself.

### A show for one song

```
Lyrics.addShow({
  title: "Paper Rocket",
  artist: "The Template Band",
  sections: [
    { at: 0, draw(g, t) { /* the night before the start */ } },
    { at: 12, draw(g, t) { /* the countdown. t.since: seconds in this section, t.progress: 0 to 1 */ } },
  ],
  word(w) { if (w.text === "pop") Lyrics.flash(0.4); },
});
```

### A player

`now` is asked once a second and says what is playing, or nothing. `control` gets `"toggle"`, `"next"`, `"previous"` or `"seek"` with a second.

```
Lyrics.addPlayer({
  name: "The server at home",
  async now() {
    const r = await (await fetch("http://192.168.0.10:8096/now")).json();
    return r && { title: r.title, artist: r.artist, position: r.seconds, length: r.length, playing: r.on, cover: r.picture };
  },
  control: (what, second) => fetch(`http://192.168.0.10:8096/${what}?to=${second || 0}`),
});
```

The players of the computer go first. With `first: true` yours does. A page may only talk to servers that allow it (CORS), so a server of your own has to send `Access-Control-Allow-Origin: *`.

### A place for words

```
Lyrics.addLyrics({
  name: "My library",
  first: true,
  async find(song) {
    const r = await fetch(`https://words.example/${encodeURIComponent(song.artist)}/${encodeURIComponent(song.title)}`);
    return r.ok ? r.text() : "";
  },
});
```

`find` hands back a text with times like `[00:12.50]First line`, a plain text (Auto sync finds the times), a list of `{ text, start }`, or nothing. With `first: true` it is asked before the open library, otherwise when that does not know the song. Only use sources that allow it.

### Change anything

Every part of the app can be reached by the name it has in the source code:

```
Lyrics.change("Stage.confettigun.d", (seconds) => seconds * 2);
Lyrics.change("Arcade.LV", ["Relaxed", "Normal", "Mean"]);
Lyrics.parts.Moods.hyper.speed;
```

Is it a function, then `wrap` puts something around it. Your function gets the old one first, and then everything that it was called with:

```
Lyrics.wrap("moodText", (old, mood) => old(mood) + "!");
```

`change` and `wrap` put the old value back when the mod goes off, and a mistake in a wrapped function never stops the app: the old one is used. To find the names, look into `src/` in the source code: whatever stands there as `var Something = ` is `Lyrics.parts.Something`. The website has a list of all of them, with the file each one lives in, and `docs/ARCHITECTURE.md` says which file does what. `Lyrics.show` is the show that is running, with everything it knows at this moment.

Such changes can break when a new version of the app moves things around. The other ways above stay the same.

## Share it

**Share** makes one file that ends in `.lyrpack`. Others open it with a double click, drop it onto the window, or press **Add a mod**. Before anything is added they see what is in it.

A `.lyrpack` is an ordinary zip file. If you rename it to `.zip` you can look inside, and if you zip the folder of a mod and rename it, that works as well.

## When something does not work

- Look at the page **Mods**. Mistakes are listed there with file and line, and **Show me** jumps to the place.
- Nothing happens and there is no mistake? Set `"how": "always"`, or pick the thing yourself under Styles.
- A background is black: a shader has a mistake in it. The message says in which line.
- Code that fails again and again is left out until you save the mod the next time. The show goes on in any case.

## What is safe

A mod without code can only add pictures, styles, sounds, words and songs. A mod **with** code can change everything inside of Lyrics and can use the internet, so the app asks before it runs code from somebody else, and asks again when that code has changed. Code of a mod is kept away from your files and programs, and from the part of the app that talks to the computer. Still, only add code from people you trust.
