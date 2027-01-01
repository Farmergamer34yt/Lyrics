# Parts of the app

Every name below is a part of the app that a mod can look at with `Lyrics.parts.Name` and change with `Lyrics.change("Name.field", value)` or `Lyrics.wrap("name", f)`. [Change anything](MODDING.md#change-anything) shows how. The file next to it is in `src/`.

These parts are the inside of the app, so a new version can move them. What is in [the reference](REFERENCE.md) stays.

The list is taken from the source by `tools/names.py`.

## src/app

| File | What it is | Names |
|---|---|---|
| `kit.js` | Building blocks for the screens: buttons, covers, thumbnails, short messages | `H`, `ICONS`, `setPref`, `earlyPrefs`, `nowInfo`, `fillBar`, `coverBox`, `moodText`, `button`, `toast`, `Thumbs`, `Skips` |
| `menu.js` | The menu and its rows | `MENU_ART`, `menuIcon`, `MiniPlayer`, `Menu`, `OPTION_NAMES`, `settingRow`, `fold`, `rowsIn`, `onOff`, `isOnOff`, `segments`, `dropdown`, `PrefRow`, `SliderRow` |
| `tongue.js` | The app in another language: exchanges the texts of menus and games, never the words of a song | `Tongue` |
| `gallery.js` | Page: Styles | `smallHead`, `wordTile`, `lookCss`, `modsHere`, `galleryItem`, `liveScene`, `sceneTile`, `sceneName`, `niceName` |
| `now-playing.js` | Page: Now playing | `quickTile` |
| `players.js` | Page: Players | `playerState`, `linkButton`, `webState`, `pastRow`, `ServiceCard`, `AccountCard` |
| `help.js` | Page: Help | `HelpTabs`, `tabRow` |
| `bar.js` | The bar at the bottom | `Bar` |
| `generator-card.js` | The card that says what is being made while a song starts | `GeneratorCard` |
| `home.js` | The home screen | `Home` |
| `settings.js` | Page: Settings | `hereName`, `LEVEL_INFO`, `levelName`, `chipInfo`, `SettingsTabs`, `LOGO`, `News`, `playerNames` |
| `updates.js` | Newer versions: is there one, and getting it without leaving the app. And the way to the project: the guide, and where problems | `Updates` |
| `speed-meter.js` | The small meter that shows pictures per second | `SpeedMeter` |
| `frame-report.js` | How fast the show runs on this computer, as a text to send along with a question | `FrameReport` |
| `engine.js` | Which program draws the page on Linux, whether it uses the graphics card, and what helps when it does not | `Engine` |
| `first-run.js` | The first start | `FirstRun` |
| `browser-pages.js` | Pages of the browser version: add music, listen, playlists | `Browser` |
| `start.js` | What happens once at the start | `startUp` |
| `games.js` | Page: Games, and the keys of the small games | `GameShelf` |
| `pad.js` | Controllers outside of the games: they walk through the menu, the home screen and every question | `PadName`, `Pad` |
| `fonts-elsewhere.js` | Letters for computers that do not have the first choice | `AppleMusic` |
| `awake.js` | The screen stays on while the words move, and the music can stop by itself in the evening | `Awake`, `Nap`, `fullScreen` |
| `whole-text.js` | All the words of the song on one side: to read ahead, to go to a line, and to sing a part again and again | `WholeText` |
| `words-file.js` | The words as a file: save them with the times that Auto sync has found, or use a file of your own for a song | `WordsFile` |
| `read-out.js` | For people who listen to their screen: the show is a picture, so the line that is sung stands in a place where a screen reader finds it | `ReadOut` |
| `line-card.js` | A picture of a line: the words that were just sung as a small poster, to keep or to send | `LineCard` |
| `backup.js` | Everything in one file: settings, scores, timings, songs and mods. For another computer, or for a rainy day | `Backup` |
| `find.js` | Find anything: Ctrl K (or Command K), or the button in the menu. Pages, settings, games, themes, songs from before, and things to do | `Finder` |
| `gate.js` | Opens and closes the show | `landCache`, `landCopies`, `Landscape`, `ShowGate`, `Root` |
| `styles.js` | Puts the styles on the page | `baseRules`, `baseFrames`, `baseStyle`, `polishCss`, `screenCss`, `extraFonts` |
| `sync-bar.js` | The small bar for the timing of the words | `syncBar`, `syncOffset`, `syncOffsetText`, `syncAuto`, `syncBarSay`, `STRIP_SPAN`, `STRIP_NOW`, `stripRaf`, `syncStrip`, `stripDraw`, `stripGrab` |
| `touch.js` | Phones and tablets: what fingers can do in the show, and a phone that you can feel | `Touch`, `touchStyle` |
| `numbers.js` | Your music in numbers: how long, how many songs, which ones the most. It is counted here and stays here | `Numbers` |
| `year.js` | A year of music: every day as a square, records, the time of the day, and badges. Made from what app/numbers.js has counted | `Year` |
| `new-year.js` | The last minute of the year: a countdown over the show, and fireworks at midnight | `NewYear` |
| `android.js` | What is different on Android: the button for back, the small window, what other apps share, and the access that shows what plays | `Droid` |
| `end.js` | Wakes the controls when the mouse moves, and the opening title | `awakeTimer`, `wakeUp`, `barStyle`, `splash`, `seekStyle` |

## src/band

| File | What it is | Names |
|---|---|---|
| `ear-data.js` | How instruments sound (data) | `EAR_DATA` |
| `ears.js` | Hears which instruments are playing | `Ears` |
| `figures.js` | The people on stage | `Figures` |
| `instruments.js` | Every instrument, drawn and played | `Instruments` |
| `dancers.js` | Dancers | `Dancers` |
| `band.js` | The band on stage: who stands where and what they do | `Band`, `KpopDemo` |

## src/games

| File | What it is | Names |
|---|---|---|
| `hit-the-beat.js` | Game: Hit the beat. Five lanes, holds, chords, overdrive, skins | `Fest`, `makeFest` |
| `beat-3d.js` | Hit the beat in three dimensions: notes that are real bodies, roads that bend, and a world at both sides of the road | `Solid` |
| `players.js` | Hit the beat with up to four players: who plays with what, everybody's own road, and one pause and one result for all | `PlayModes`, `makeRoom` |
| `quiz.js` | What Fill the gaps and Name that song share | `Quiz` |
| `fill-the-gaps.js` | Game: Fill the gaps | `Gaps` |
| `name-that-song.js` | Game: Name that song | `NameSong` |
| `club.js` | What all games have in common over the days: points that add up to a level, goals for every song, and the challenge of the day | `Club` |
| `arcade.js` | What the action games share: a canvas, the clock of the song, its words, keys, mouse, fingers and controllers, the score and the result. | `Arcade`, `clockPlaying` |

## src/landscapes

| File | What it is | Names |
|---|---|---|
| `parts.js` | Parts for landscapes: hills, trees, houses, water | `seeded`, `hillHeight`, `hillPath`, `rangePath`, `starField`, `cloudRow`, `houseRow`, `palmTree` |
| `moods-a.js` | A landscape for every mood | `landA` |
| `parts-2.js` | More parts for landscapes | `flowerRow`, `smallBoat`, `lampRow`, `cityBlock`, `bridge`, `peak`, `sunRays`, `forestLine`, `bareBranch`, `hotBalloon`, `waterGlints` |
| `moods-b.js` | A second landscape for every mood | `landB` |
| `season-words.js` | Words that say it is Christmas or Halloween | `SeasonText`, `SeasonWords` |
| `lands.js` | Landscapes that belong to a ride or a genre | `gx`, `svgPath`, `skylineArt`, `starsArt`, `glowArt`, `cloudArt`, `treeArt`, `Lands` |
| `seasons.js` | Winter and Halloween landscapes | `seasonOf`, `snowfall`, `stringLights`, `batFlock`, `pumpkin`, `gravestone`, `spookyTree`, `seasonLand` |

## src/lyrics

| File | What it is | Names |
|---|---|---|
| `clean.js` | Lyrics come from many hands. This brings every file into the same simple form, before anything else looks at it | `Lrc` |
| `rows.js` | From a lyric file to lines, words and moments | `buildRows` |
| `line-parts.js` | Keeps a line on screen when the next one is the same | `sameLine`, `stayLine` |

## src/mods

| File | What it is | Names |
|---|---|---|
| `names.js` | Names instead of numbers: how mods and song packs talk about the settings, and the numbers behind them | `Names` |
| `add.js` | What a mod can add, one function each. mod.json and mod.js both end up here. Every function hands back how to undo it | `AddMod`, `PictureShader`, `PictureMoves`, `Turns` |
| `more.js` | More things a mod can add: effects, rides, visualizers, musicians, genres, moods, players, places for words, languages, keys and buttons | `ModShelf`, `FineOrBase` |
| `songs.js` | Songs that came with a mod or a pack: their notes for Hit the beat, their words, their look, and how to play exactly this song | `Songs`, `MapText` |
| `show.js` | A show of its own for one song, made by a mod: sections that begin at a second, each with something to draw | `ModShow` |
| `api.js` | The word "Lyrics" inside of a mod: everything a mod can use. Written down for people in docs/MODDING.md | `LyricsFor` |
| `packs.js` | One file for everything that goes to a friend: a song with its notes and its look, a mod, a skin, a score to beat | `Packs` |
| `editor.js` | The editor for mods: the files on the left, the text on the right. Saving runs the mod right away | `Editor` |
| `maker.js` | The note maker: your own notes for Hit the beat, on top of the song that plays. | `Maker` |

## src/pictures

| File | What it is | Names |
|---|---|---|
| `engine.js` | The library every moving picture uses, and how one picture turns into the next | `GenLib`, `GenEnd`, `GenMix`, `PictureLift`, `GenFx`, `makeGen`, `Styles`, `Sty` |
| `classics.js` | The ten first pictures | `classic` |
| `cost.js` | How heavy each picture is for the computer (measured) | `StyleCost` |
| `draw.js` | Draws the moving pictures on the graphics card | `GenDown`, `GenBlur`, `GenFog`, `GenPost` |

## src/rides

| File | What it is | Names |
|---|---|---|
| `vehicles.js` | Drawn vehicles and their wheels | `artId`, `wheelArt`, `paint`, `shell`, `Art` |
| `letters.js` | How letters ride on things: tow bars, carriages, wings | `Rigs`, `measure`, `legible`, `splitRows`, `wholeLine`, `outQuint`, `outBack`, `makeTow`, `Keep` |
| `coaster.js` | The roller coaster and the wave | `coasterY`, `surfY`, `coasterBuddy`, `surfBuddy`, `pieceDeco` |
| `path.js` | Where a ride goes and where its words sit | `RideOrder`, `AIR_RIDES`, `planRide`, `RidePath`, `buddyOf`, `RideBuddies` |
| `rides.js` | More rides: cars, boats, bikes, rockets | `inkMix`, `wire`, `RideArt`, `roadArt`, `waterArt`, `Rides`, `RideTag`, `RideLand` |

## src/scenes

| File | What it is | Names |
|---|---|---|
| `brushes.js` | Brushes: small drawing helpers that every scene uses | `TAU`, `clamp`, `seg`, `eOut`, `eIn`, `eBack`, `softs`, `soft`, `puffs`, `puff`, `dot`, `hoop`, `trace`, `at`, `paths`, `shape`, `box`, `zapLine`, `bolt`, `blast`, `cracks`, `HEART` |
| `words-1.js` | What single words can set off, first set | `Stage` |
| `particles.js` | Bursts, falling things and small shapes | `many`, `blip`, `glow`, `csv`, `downs`, `ups`, `bursts`, `prop`, `sparkle`, `STAR`, `NOTE`, `gradient` |
| `metals.js` | Metal and neon colors for things that are drawn | `steel`, `gold`, `pairOf` |
| `kpop.js` | What words set off in K-pop songs | `KF`, `ktext`, `lampPost`, `HEART_TALL`, `starShape`, `crowdOf` |
| `stage.js` | Runs the scenes: which word starts which, and how many at once | `StageWords`, `StageFx`, `Quiet`, `makeStage` |

## src/show

| File | What it is | Names |
|---|---|---|
| `base.js` | Small helpers for words, and the oldest styles of the show | `showCss`, `toNumber`, `HOLD_WORDS`, `endSound`, `MOOD_NUMBER`, `CAR_COLORS`, `BALLOON_COLORS`, `Props`, `PROP_TIME`, `propsCss` |
| `calm.js` | While a game is played, whatever would get in its way waits: shakes, flashes, turns, slow motion, things in front | `Calm` |
| `moves.js` | Word moves: how a single word can jump, melt, burn or fly | `spin`, `letters`, `Moves`, `MoveOf`, `NUM` |
| `combos.js` | Two words that meet in a line and make something bigger | `Combos`, `Finds` |
| `director.js` | The show director: moves, combos, crowd, drops, party games | `makeExtra` |
| `moves-2.js` | Word moves, second set | `WM`, `CM`, `OM`, `offCanvas`, `drawOn`, `placeAt` |
| `recap.js` | End card, what to draw in instrumental breaks, and small helpers | `RIDE_KINDS`, `PAINT_COLORS`, `recap`, `grade`, `NICE`, `BREAK_KINDS`, `BreakVisual`, `HOLD_STYLES`, `bareWord`, `playerCommand`, `songBefore`, `readPrefs` |
| `options.js` | Every choice in the settings | `Options`, `Visualizers`, `SLIDERS`, `PALETTES`, `hueToRgb`, `optionName`, `OPTION_TITLES` |
| `triggers.js` | Which words set off which effect | `EffectWords`, `EffectOf`, `NewWords` |
| `korean.js` | Trigger words and reading help for Korean | `KoreanWords`, `KoreanColors`, `WordColors`, `ASIAN`, `ModWords`, `effectForWord` |
| `words.js` | Letters, word classes and what rides and grades fit a mood | `EffectParts`, `HANGUL_FIRST`, `HANGUL_MIDDLE`, `HANGUL_LAST`, `HANGUL_LINK`, `hangulIndex`, `romanize`, `glyphs`, `wordLetters`, `wordClass`, `wordColor` |
| `moods.js` | Moods: colors, looks and pace | `MoodRides`, `CAMERA_MOVES`, `MoodGrades`, `BASE_MOODS`, `Moods`, `FeelingText`, `FeelingWords`, `FineMoods`, `FineMoodWords`, `moodFamily` |
| `genres.js` | Genres and what fits them | `Genres`, `GenreList`, `GenreRe`, `MoodAt`, `MoodInk`, `Feel`, `FeelSet` |
| `casting.js` | Which lettering, entrance, exit and motion fits which mood and genre | `LookTag`, `EnterTag`, `LeaveTag`, `MotionTag`, `castHash`, `hasKey`, `fits`, `castFrom` |
| `guess.js` | Guesses the mood and finds the sections of a song | `SOFT_MOODS`, `seasonMood`, `refineMood`, `guessMood`, `pick`, `mixRgb`, `tintForBase`, `tintForMood`, `findSections`, `RunnerBuddy` |
| `show.js` | The show itself: one component that brings everything on screen | `LINE_LAYOUTS`, `SHOW_FONTS`, `rgbText`, `DEFAULT_INKS`, `coverColors`, `guessBeat`, `Show` |
| `chapters.js` | Chapters: how the mood changes inside a song | `clamp01`, `MoodSets`, `moodSets`, `inSet`, `Arc`, `Ear` |
| `colors.js` | Colors that fit the cover, the mood and each other | `hexRgb`, `toLab`, `fromLab`, `hueMix`, `Inks` |
| `genre-finder.js` | Finds out which genre a song has | `GenreOrder`, `genreOf`, `songId`, `plainName`, `Store`, `listedGenre`, `GenreFind` |
| `kpop.js` | K-pop concepts, rides and landscapes | `KpopConcepts`, `Kpop` |
| `plan.js` | The plan of a song: which picture, lettering, colors and rides when | `OldScenes`, `StyleIds`, `capital`, `LookW`, `NiceNames`, `indexOfOption`, `MoodFx`, `Plan4`, `rideFor`, `castE`, `InkLooks`, `CastSong`, `SongMood`, `nameMood`, `autoMove`, `fitLine`, `chorusLines`, `spec16` |
| `extras.js` | Palettes, combos and small shapes that came later | `litGlow`, `glyphPics`, `glyphArt`, `coinArt` |
| `quality.js` | Graphics levels, and Auto, which finds the right one | `Gfx` |
| `soft-box.js` | A soft shadow or glow that costs nothing | `softBox` |

## src/songs

| File | What it is | Names |
|---|---|---|
| `grunk.js` | The show for GRUNK | `isGrunk`, `stayOn`, `GFONT`, `JFONT`, `GP`, `GSEC`, `GHITS`, `GWORD`, `GSFX`, `eIO`, `makeGrunk` |
| `videos.js` | Songs with a music video of their own, and the engine that plays them | `D2`, `D2WHO`, `showOf`, `makeShows` |
| `night-songs.js` | Songs that fans have written about the games of Five Nights at Freddy's: how the app knows them, and the haunted look they get | `NightSongs` |

## src/sync

| File | What it is | Names |
|---|---|---|
| `pronunciation.js` | How words sound in many languages (data) | `SAY` |
| `beat.js` | Finds the beat and the notes in the sound | `BEAT` |
| `reader.js` | Hears which word is being sung | `reader` |
| `sync.js` | Auto sync: puts every word at the moment it is sung | `SYNC` |
| `chart.js` | Turns the heard sound into notes for the games | `CHART` |

## src/themes

| File | What it is | Names |
|---|---|---|
| `engine.js` | Themes for the words: a chat, a newspaper, a karaoke room. This is the engine | `uu`, `cssUnits`, `wordTimes`, `longPause`, `Textures`, `Ways` |
| `letters.js` | Small pictures the themes share | `personSvg`, `svgBox`, `clockText`, `HEART_SVG` |
| `pixels.js` | Pixel figures for the two old video games | `Pixels` |
| `more-objects.js` | Themes: Television, Mixtape, Museum, Theater, Bus sign | `WayLine`, `WayDots` |
| `haunted.js` | Themes: Pizza parlor, Talking board, Dead channel, Missing posters, Kitchen shutter | `CLAW`, `NobodyShapes` |
| `plan.js` | Which theme fits which song and which line | `WayTag`, `WaySay` |
| `gallery.js` | The themes in the settings and in the styles page | `rollUp`, `Hint`, `themeDemo`, `themeSheet`, `themePicture`, `themesTab` |
