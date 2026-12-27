# Working on Lyrics

## Change something and look at it

1. Get the code: `git clone` this project, or **Code**, **Download ZIP**.
2. Get Python 3.8 or newer. Nothing else is needed.
3. Open a terminal in the folder and type `python3 build.py --serve`. The app opens in the browser.
4. Press **Play the demo**. It needs no music.
5. Change a file in `src/`, for example a word in `src/app/home.js`, and save it. The app is built again.
6. Reload the page and look at it.

A small change often does not need the source at all: [a mod](docs/MODDING.md) can change every part of the app and is easier to hand to somebody.

## Try everything once

```
pip install playwright && playwright install chromium
python3 build.py && python3 tests/check.py
```

The checks start the app with a pretend player and a song that was made up for them. They open every page, run every game, draw every picture and switch every mod on and off. Any mistake on the page makes them fail. `python3 tests/check.py games` runs only one of them, and `--show` lets you watch.

`python3 tests/pictures.py` takes the pictures for the README again. After new names were added (a lettering, a scene ...), `python3 tools/names.py` writes the lists for the guide again.

For the windows of Windows and Linux: `cd ports && cargo test && cargo fmt`. `python3 install.py` builds and installs the app for your system, and `python3 tools/site.py --serve` shows the website.

## Send it

1. Press **Fork** on the front page of the project, and clone your copy.
2. Make a branch for one thing: `git switch -c better-rain`.
3. Change it, and try everything once (see above).
4. Commit and push: `git add -A`, `git commit -m "Rain falls slower"`, `git push -u origin better-rain`.
5. Open the page that git shows you and press **Create pull request**. Say what is different now, and how you have tried it. A picture says a lot.
6. GitHub tries everything, and the result is right there.

Texts and guides that become wrong through your change belong to the change.

By sending something you agree that it is published under the [MIT license](LICENSE) of this project.

## How the code is written

- One file for one thing, with a first line that says what it is. A new file has to be listed in `src/parts.txt`, after everything it needs while it loads.
- All parts share one scope, so every name at the top of a file exists only once. Mods can reach these names, so a changed name can break somebody's mod.
- Lists of choices in `src/show/options.js` only grow at the end. Settings remember numbers.
- What people read in the app is in plain English: short, in sentence case, and it says what happens.
- Styles for the show use `u` as unit: `12u` is twelve hundredths of the height.
- Whatever goes to the computer goes through `src/system/system.js`, and is checked there. Never build a command from text without that.
- No words of songs, no logos, no likeness of real people. Scenes react to single words, and what they show is drawn for this project.
- Keep it light. A picture needs its time in `src/pictures/cost.js`, so that slow computers can leave it out.

## Common jobs

| To add | Do this |
|---|---|
| a moving picture | `Sty("id", "Name", { g, m, e, fx }, shader)` in `src/pictures/pictures.js` |
| something that a word sets off | an entry in `src/scenes/words-4.js`: its words, how long it takes, and how it is drawn |
| a theme for the words | a file in `src/themes/`, with `Ways.put("id", { … })`, and its styles next to it |
| a lettering | a rule in `src/styles/letterings.css`, and where it fits in `src/show/casting.js` |
| a show for one song | a file in `src/songs/videos/` and a row in `src/songs/videos.js` |
| a game | `Arcade.put("id", { … })`, see `src/games/night-ride.js` |
| something new for mods | a function in `src/mods/more.js`, its line in `src/mods/api.js`, a row in `docs/REFERENCE.md`, an example in `mods/template/everything` |
| a page in the menu | `Menu.pages.Name = () => […]`, see `src/app/help.js` |

Most of these can be done in a mod as well, with fewer steps.
