# The show

Play a song in any player. Lyrics finds out what is on, looks up the words, listens along, and builds a show for this song. You do not have to do anything. This page is for when you want to. New here? [First steps](FIRST-STEPS.md) shows it one by one.

![A line of a song in front of northern lights](pictures/show.jpg)

## The first song

1. Open **Menu**, **Players** once and press **Link** next to the service you use. [Link your players](PLAYERS.md) has the details for every system.
2. Start a song. After a few seconds the title appears, and then the first line.
3. Move the mouse: a bar with the controls comes up at the bottom. **Menu** has everything else. In a game the bar is a small dock in a corner.
4. Let it play to the end. The first time, Lyrics listens to all of it and learns when each word is sung. The next time every word sits exactly.

## Keys in the show

| Key | What it does |
|---|---|
| `M` | the menu |
| `G` | the games |
| `Space` | play or pause |
| `Enter` | type anything, and the show performs it |
| `R` | surprise me |
| `W` | another theme for this part |
| `H` | a drop |
| `S` | lines, rides or both |
| `T` | tap the beat, four times or more |
| `V` | the next visualizer |
| `C` | the crowd in front |
| `P` | [a picture of the line](#pictures-and-clips) that is sung |
| `A` | all the words on one side, [see below](#all-the-words) |
| `←` `→` | five seconds back or on. With `Shift` the song before, or the next one |
| `↑` `↓` | larger or smaller words |
| `F` | full screen. `F11` does the same in the app |
| `Ctrl K`, on a Mac `⌘K` | find anything: a setting, a page, a game, a theme, a song from before, or something to do |
| `1` to `8` | classic pictures. `0` is Auto |
| `\` | Auto sync on or off |
| <code>&#124;</code> | listen to this song again |
| `[` and `]` | the words come later or earlier |
| `K` | the next line starts right now. With `Shift` this line does, with `Alt` it is taken back |
| `Esc` | leave |

You can also drag a word through the picture, or hold the mouse and let go. Mods can add keys of their own. They are listed under Help.

## With your fingers

On a phone, a tablet or a computer with a touch screen:

| | |
|---|---|
| Tap | the controls come, or go |
| Tap twice at the left or right | ten seconds back or on |
| Tap twice in the middle | play or pause |
| Swipe left or right | the next song, or the one before |
| Swipe up | all the words, over the whole screen |
| Swipe down | another look |
| Two fingers | larger or smaller words |
| Hold | a picture of the line that is sung |

In the games: [Hit the beat](GAMES.md#on-a-phone) takes as many fingers as it has lanes, and the others take taps and swipes.

## With a controller

| Button | What it does |
|---|---|
| the menu button | opens the menu, and closes it |
| `A` | chooses, or play and pause |
| `B` | back |
| `Y` | the games |
| `X` | surprise me |
| the shoulder buttons | other songs, and other pages in the menu |

The names on the screen are the ones of your controller.

## All the words

`A` opens the whole text of the song on the right side. It follows the song, and the line that is sung stands out.

- **Choose a line** to go there.
- **Sing it again and again:** press the two arrows next to a line. Press them on a later line as well, and everything from the first to the second one is repeated. Press them once more inside of that part, or **Go on with the song**, and it ends. This is good for learning a verse.

`A` or `Esc` closes it.

## Keys that work everywhere

These also work while another app is in front.

| | macOS | Windows and Linux |
|---|---|---|
| Show or hide Lyrics | `⌥⌘L` | `Ctrl Alt Shift L` |
| Small window in a corner | `⌃⌥⌘M` | `Ctrl Alt Shift M` |
| Save a picture | `⌃⌥⌘S` | `Ctrl Alt Shift S` |
| Play or pause | `⌃⌥⌘P` | `Ctrl Alt Shift P` |
| Previous and next song | `⌃⌥⌘←` `⌃⌥⌘→` | `Ctrl Alt Shift ←` `→` |
| The next display | `⌃⌥⌘D` | `Ctrl Alt Shift D` |
| Record a clip | `⌥⌘R` | |

To change them on Windows and Linux:

1. Quit Lyrics.
2. Open the file `window.json` in the folder of the app: `%LOCALAPPDATA%\Lyrics` or `~/.local/share/lyrics`.
3. Add for example `"keys": { "toggle": "Ctrl+Alt+K" }`. The names are `toggle`, `mini`, `snapshot`, `playpause`, `next`, `previous` and `display`.
4. Save it and open Lyrics.

**On Wayland** (Linux) no program may listen to keys everywhere. Put the commands below onto keys in the settings of your desktop:

1. Open the keyboard settings of your desktop, **Shortcuts**, **Custom** or **Commands**. In Hyprland it is a line in `hyprland.conf`, for example `bind = CTRL ALT, L, exec, lyrics --toggle`. In Sway it is `bindsym Ctrl+Alt+l exec lyrics --toggle`.
2. Add a new one with the command `lyrics --toggle` and the keys you like.
3. Do the same for `lyrics --playpause`, `lyrics --mini` and whatever else you need.

## Commands

On Windows and Linux Lyrics takes commands, so you can put them on any key, into a script or onto a stream deck. If it is running already, they go to the one that runs.

```
lyrics --toggle            show or hide it
lyrics --full  --mini      full screen, small window in a corner
lyrics --playpause  --next  --previous
lyrics --snapshot          save a picture of the show
lyrics --page Games        open a page of the menu
lyrics --check             look for players, sound and graphics, and say what was found
lyrics --try               play the demo for some seconds, and say how fast this computer draws
lyrics --engine browser    what draws the show on Linux: auto, browser or own
lyrics --quit
lyrics song.lyrpack        add a song or a mod
```

On Windows the program is `Lyrics.exe` in `%LOCALAPPDATA%\Programs\Lyrics`.

## How the show is made

- **Mood.** Lyrics reads the words and listens to the sound. A song can start wild and turn dark: then the look turns with it. *Now playing* shows the moods of the song as a line, and lets you pick another one.
- **Kind of music.** The music store says what kind of music it is. Each of the 23 kinds has pictures, letterings, rides and moves of its own. A fast rap gets fast cars, a folk song a campfire.
- **Words that set something off.** About 1,900 words have a scene, and more make a single word move. Sing about rain and it rains. English works best, and there are many words in Korean and Spanish. [All of them](names.md) are in a list.
- **Themes.** For one part of a song the words show up inside a little world: a chat, a newspaper, a jukebox, a treasure map, a crossword. There are 53.
- **Rides.** A car, a train, a dragon or a lift carries the lines past.
- **The band.** Lyrics hears which instruments play and puts them on a stage behind the words: a pianist, strings, a big band. K-pop songs get a dance group instead.
- **After closing.** Fan songs about *Five Nights at Freddy's* play in a pizza parlor that closed long ago. [More about it](#after-closing)
- **Some songs have a show of their own**, drawn for just that song.

The same song always gets the same show. **Surprise me** makes another one.

### After closing

![A dark pizza parlor with a checkered floor, the words on the menu board](pictures/parlor.jpg)

Songs about the *Five Nights at Freddy's* games are recognized, and get a show that suits them:

- **Pizza parlor.** The words stand on the menu board above a checkered floor. The lamp stutters, on some lines the power goes out, and now and then a steel claw takes a slice of the pizza.
- **Kitchen shutter.** A steel shutter comes down with every line. On some of them the claw holds it open, and slowly loses.
- **Missing posters.** Every line is on a new notice, in the beam of a flashlight. The old ones come loose.
- **Talking board** and **Dead channel**, an old TV between two stations.
- **Doors** slam shut before most of these, and two claws pull them open again.
- **The checkered parlor** is also a background, with lamps that flicker over an empty floor.
- **In Hit the beat** there is the skin *After closing*. With *Every song* switched on, these songs bring it along.

While a game is played, or with *Always calm*, the doors, shakes and flickers stay away.

How a song is recognized:

1. Lyrics knows more than 180 of these songs by their title and singer. Another song that only has the same title stays as it is.
2. Every title that says FNAF, Five Nights at Freddy's or Sister Location counts, too. So do videos in the browser.
3. One is missing? Open the menu, **Now playing**, and choose **After closing** as the kind of music. It works with any song, and Lyrics remembers it.

To leave it out for a song, choose another kind of music there.

The parlor, the claw and everything else in it were drawn for Lyrics. The posters show nobody: they are shapes without a face. The characters, logos and sounds of the games are not in the app. Lyrics is not made by, or connected to, the makers of Five Nights at Freddy's.

## The menu

![The page Now playing](pictures/menu.jpg)

The pages stand at the left, and on a phone at the bottom. The search above them (`Ctrl K`, on a Mac `⌘K`) finds every page, setting, game and song. The small player at the foot of the menu shows the song that is on, on every page.

| Page | What is there |
|---|---|
| Now playing | all the words, surprise me, play a game. Below: other lyrics, timing, mood, themes, kind of music |
| Styles | everything the show can use, to look at and to pick: themes, pictures, letterings, rides, scenes, moves. What you do not like, you can leave out |
| Games | [eight games](GAMES.md) made from the song that plays |
| Songs | [your own songs and notes](SHARING.md), and files from friends |
| Mods | [changes to the app](MODDING.md), made by others or by you |
| Players | link Spotify, Apple Music and others, choose which ones count, and the last songs |
| Settings | [everything that can be changed](SETTINGS.md). The field at the top finds any setting |
| Help | keys and answers |

[Every setting](SETTINGS.md) has a page of its own.

### Change how a song looks

1. Play it and open **Menu**, **Now playing**. The mood and the kind of music that were found are on this page. Another **Kind of music** changes the whole look, for this song or **for everything by this artist**.
2. Open **Styles** and pick what you like: themes, pictures, letterings, rides, scenes, moves, and how words come and go.
3. Open **Songs** and press **Keep this look**, if it should always look like this.

## Graphics

**Auto** tests the computer once, in less than a second, and picks one of six levels. When a song is too much, it steps down by itself. **Potato** needs no graphics chip at all. **Extreme** draws more than any screen shows today.

**4K screens**: every level has a limit for the dots of the moving picture and of the drawings on it, so a bigger window hardly means more work. *Ultra* draws the picture with 2560 by 1440 dots there and brings its edges out, and the words are always as sharp as the screen. *Extreme* draws every dot of 4K and wants a big graphics card.

**Fast screens**: a picture lasts for one, two or three changes of the screen. With 144 Hz the show runs at 144, or at a steady 72 when the level asks for 60 or the computer needs more time.

The page also shows how the last minutes went. When something is wrong with the computer itself, for example when the graphics card is not used, it says so and what helps. **Copy these numbers** puts everything into one text, for a question or a report.

If it stutters, look at the *frame rate* and the *sharpness of the picture* first. They cost the most.

## Words that come too early or too late

1. Let the song play from the start to the end with **Listen to the music** switched on. **Auto sync** puts every word where it belongs.
2. Still off? Open **Now playing** and move the timing, or press `K` right when a line begins.
3. Late for every song, with wireless headphones? Lyrics knows from the system how late they are. If a pair does not tell the truth, **Sound arrives later** sets it by hand.
4. Wrong words? **Look for other lyrics** shows what else the library has.

## Pictures and clips

`P` makes a small poster of the line that is sung. Choose the line, up to three of them, a lettering, colors and a shape: square, tall for a phone, or wide. **Save the picture** puts it into your *Downloads*. On a phone it opens the sheet for sending.

![A line of a song as a small poster](pictures/line.jpg)

**Save what you see** under Settings, Window takes a picture. On a Mac it also records clips with sound. They land in *Movies, Lyrics Clips* on a Mac and in *Pictures, Lyrics* on other systems.

## Your music in numbers

The page **Songs** shows how long you have listened, how many songs and artists it were, the last 14 days, and the songs you hear the most. **Make a picture** turns it into a poster to send. A song counts after half a minute. All of it is counted on your device and stays there; Settings, Data switches it off.

**A year of music** below it has a square for every day of the last year. The brighter it is, the more you have heard. Next to it are your records, the hour at which you listen most, and ten badges.

**Save as a table** writes the titles, the artists, how often and how long you heard them into a `.csv` file that Excel, Numbers and Google Sheets open.

![A year of music](pictures/year.jpg)

## The words as a file

Under **Now playing**, **Words**:

- **Save the words** writes them into a file, with the times that Auto sync has found.

  | | |
  |---|---|
  | Lines with times (.lrc) | for players and other lyrics apps |
  | Words with times (.lrc) | every word has its own time, for karaoke |
  | Subtitles (.srt) | for a video |
  | Only the text (.txt) | to read or to print |

- **Words of your own** takes an `.lrc`, `.srt`, `.vtt` or `.txt` file for the song that plays. It is used from then on, before any library. Without times in it, Auto sync finds them. **Remove mine** goes back to the library.

Words belong to whoever wrote them, so keep these files to yourself.

## With a screen reader

The show is a picture. **Settings**, **Words**, **Lines for a screen reader** puts each line where VoiceOver, NVDA, TalkBack and others find it, in the moment it is sung.

When your system asks for less motion, the show leaves out flashes and shakes from the start. **Effects** on the page Games has the last word: *Everything* brings them back.

## At the end of the year

When the show is open on December 31, the last minute counts down on top of it, and at midnight there are fireworks. It waits while you play a game.

## Another language

Every text of the menu can be translated with a mod: **Mods**, **Make a mod**, **A language**. As soon as there is one, **Settings**, **Show** has a choice of languages. The words of songs are never translated.
