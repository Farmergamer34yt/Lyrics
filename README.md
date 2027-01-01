# Lyrics

Play a song and its words become a show. Lyrics finds the words, listens to the music, works out the mood, and builds pictures, letters, scenes and a band on stage around every line. Then it turns the same song into games.

**[Download for macOS, Windows, Linux and Android](../../releases/latest)**, or **[watch it first, with sound](https://farmergamer34yt.github.io/Lyrics/)**

[![Release](../../actions/workflows/release.yml/badge.svg)](../../actions/workflows/release.yml)

![A line of a song in front of northern lights](docs/pictures/show.jpg)

| | |
|---|---|
| ![A line in the speech bubble of a comic book](docs/pictures/theme.jpg) | ![Four players side by side in Hit the beat](docs/pictures/together.jpg) |
| ![Night ride: a motorbike on a road, the words stand on it](docs/pictures/night-ride.jpg) | ![Cut the words: a word is cut in two](docs/pictures/cut-the-words.jpg) |
| ![Word tower: floors made of words](docs/pictures/word-tower.jpg) | ![A line on the glass of a jukebox](docs/pictures/jukebox.jpg) |
| ![Type along: words fall towards a row of keys](docs/pictures/type-along.jpg) | ![A year of music: every day as a square, and badges](docs/pictures/year.jpg) |
| ![The show for the song SaWaDiKa: a tuk-tuk in Bangkok at night](docs/pictures/song.jpg) | ![The editor for mods](docs/pictures/mods.jpg) |

## Get started

### The quick way

Open the terminal of your computer, paste one line, press Enter. It gets the newest version, checks it and installs it, and there is no warning from macOS or Windows.

**Mac and Linux**

```
curl -fsSL https://farmergamer34yt.github.io/Lyrics/install.sh | bash
```

**Windows** (Terminal or PowerShell)

```
irm https://farmergamer34yt.github.io/Lyrics/install.ps1 | iex
```

Then go on with [Play a song](#3-play-a-song). If you would rather have a file, take these steps:

### 1. Download it

Open **[Releases](../../releases/latest)** and take the file for your computer.

| Your computer | File |
|---|---|
| Mac with macOS 15 or newer | `Lyrics-macOS.dmg` |
| Windows 10 or 11 | `Lyrics-Windows-setup.exe` |
| Arch, Manjaro, EndeavourOS, CachyOS | `Lyrics-Linux-x86_64.pkg.tar.zst` |
| Ubuntu, Debian, Mint, Pop!_OS | `Lyrics-Linux-x86_64.deb` |
| Fedora, openSUSE | `Lyrics-Linux-x86_64.rpm` |
| Any other Linux | `Lyrics-Linux-x86_64.tar.gz` |
| Phone or tablet with Android 10 or newer | `Lyrics-Android.apk`, [step by step](docs/INSTALL.md#android) |

### 2. Install it

**macOS**

1. Open the file and drag **Lyrics** onto **Applications**.
2. Open Lyrics. macOS says that it could not check the app. Press **Done**.
3. Open **System Settings**, **Privacy & Security**, scroll down, and press **Open Anyway**.

**Windows**

1. Open the file. If Windows warns you, press **More info**, then **Run anyway**. [Why is that?](docs/INSTALL.md#why-macos-and-windows-warn)
2. Go through the installer.

**Arch and its relatives**

```
sudo pacman -U ./Lyrics-Linux-x86_64.pkg.tar.zst
sudo pacman -S --needed chromium
```

**Ubuntu, Debian, Mint**

```
sudo apt install ./Lyrics-Linux-x86_64.deb
```

**Fedora**

```
sudo dnf install ./Lyrics-Linux-x86_64.rpm
```

**Any other Linux**

```
tar xzf Lyrics-Linux-x86_64.tar.gz
./Lyrics-*/install.sh
```

On Linux the show runs two to four times as fast when Chromium, Chrome, Brave, Edge or Vivaldi is installed. [More about every system](docs/INSTALL.md)

### 3. Play a song

1. Open Lyrics, then **Menu**, **Players**, and press **Link** next to the service you use: Spotify, Apple Music, YouTube Music, TIDAL, Deezer and more. Start a song there.
2. Switch on **Listen to the music** under **Menu**, **Settings**, **Sound**. The beat, the band and the games are made from it.
3. Press `M` for the menu, `G` for the games, `R` for another show, `Esc` to leave.

[First steps](docs/FIRST-STEPS.md) goes on from here: your first game, your first mod, and how to send it to a friend.

## What it can do

- **The show.** More than 100 moving pictures, 53 themes in which the words turn into a chat, a jukebox or a treasure map, scenes for about 1,900 words, landscapes, rides, and a band that plays the instruments that are heard. It follows the mood when a song changes.
- **Your players.** Link Spotify, Apple Music, YouTube Music and eight more services, in every version. With an account it also follows your phone, your TV or a speaker.
- **Auto sync.** Listens to the singing and puts every word at the right moment. Everything happens on the computer itself.
- **Eight games.** Hit the beat with five lanes for one to four players, 49 skins and roads in 3D, Cut the words, Night ride, Word tower, Orbit, Type along, Fill the gaps and Name that song. With goals for every song and a challenge every day. Any controller works.
- **Mods for everything.** Pictures, letters, effects, rides, musicians, kinds of music, songs, games, whole languages. There is a template for each of them and an editor in the app.
- **A year of music.** Every day as a square, your records, ten badges, and a table of all your songs. It is counted on your device and stays there.
- **The words as a file.** Save them with their times as `.lrc` or `.srt`, or bring a file of your own.
- **For everybody.** Lines for a screen reader, a calm show for whoever wants less motion, and everything works with a keyboard, a controller or a finger.
- **Songs to share.** Make your own notes for a song and send them as one file. Whoever opens it plays exactly the same song.
- **Keeps itself up to date.** One button in the settings gets a new version, checks it and installs it. And one file takes your settings, scores, songs and mods to another computer.
- **Small and fast.** Native windows instead of a browser that comes along. Six graphics levels from Potato to Extreme, and a test that finds the right one.

## Guides

| | |
|---|---|
| **[First steps](docs/FIRST-STEPS.md)** | from nothing to your first game, in ten minutes |
| [Install](docs/INSTALL.md) | every step for every system, [what your computer needs](docs/INSTALL.md#what-your-computer-needs), updates, building it yourself |
| [The show](docs/USING.md) | keys, commands, the menu |
| [Link your players](docs/PLAYERS.md) | Spotify, Apple Music, YouTube Music and more, here and on your phone |
| [Every setting](docs/SETTINGS.md) | what each of them does |
| [Games](docs/GAMES.md) | rules, controls, points, playing together |
| [Songs for others](docs/SHARING.md) | your own notes, and `.lyrpack` files |
| [Make your own mod](docs/MODDING.md) | change or add anything. [The reference](docs/REFERENCE.md) lists it all |
| [When something does not work](docs/TROUBLESHOOTING.md) | and [questions and answers](docs/FAQ.md) |
| [How it all fits together](docs/ARCHITECTURE.md) | the code. [PORTING.md](docs/PORTING.md) is about the systems |
| [Put it on GitHub](docs/PUBLISHING.md) | your own copy with releases and a website, with one command |
| [Privacy](docs/PRIVACY.md) | what stays on your device, and what is sent to whom |
| **[Everything on one page](docs/EVERYTHING.md)** | all of these guides in one file |

The same guides are on the website of this project, together with a version of the app to try in the browser.

## Work on it

1. Get the code: **Code**, **Download ZIP**, or `git clone`.
2. Get Python 3. Nothing else is needed.
3. Open a terminal in the folder and type:

```
python3 build.py --serve
```

This puts the app together and opens it in the browser. While it runs, every change in `src/` builds it again. `python3 install.py` installs the real app on your computer. [CONTRIBUTING.md](CONTRIBUTING.md) has the rest.

| Folder | What is in it |
|---|---|
| `src/` | the app, in about 160 parts |
| `web/` | the finished page with its fonts |
| `ports/` | the windows for macOS (Swift), Windows and Linux (Rust) |
| `listeners/` | two small C programs that hear words and instruments |
| `mods/` | the mod that comes with the app, and the template for new ones |
| `docs/`, `site/` | the guides, and the website that is made from them |
| `tests/`, `tools/` | tries everything once, and helpers for releases |

## Where the words come from

The app asks [LRCLIB](https://lrclib.net), an open library, for the words of the song that plays, and the search of the iTunes Store for its genre and cover. No words of songs are part of this project, and none belong into it.

## License

Lyrics is made by **Joriel Fairbanks**. Copyright (c) 2026 Joriel Fairbanks, under the [MIT license](LICENSE): use it, change it and pass it on, and keep that line. The parts that were made by others keep their own licenses. They are listed in [NOTICES.txt](NOTICES.txt) and, for the windows of Windows and Linux, in [ports/NOTICES.txt](ports/NOTICES.txt). These files have to go wherever the app goes.

Lyrics is not made by, or connected to, any of the players, stores, artists and games that it mentions.
