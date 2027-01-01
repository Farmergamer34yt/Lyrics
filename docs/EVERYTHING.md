# Everything on one page

All guides in one file, to read from the start to the end, to print, or to search with `Ctrl F`. It is made from the single guides by `tools/everything.py`, so changes belong into those.

## Contents

**Start**

- [First steps](#first-steps)
- [Install Lyrics](#install-lyrics)
- [When something does not work](#when-something-does-not-work)
- [Questions and answers](#questions-and-answers)

**Use**

- [The show](#the-show)
- [Link your players](#link-your-players)
- [Every setting](#every-setting)
- [Games](#games)
- [Songs and mods for others: .lyrpack](#songs-and-mods-for-others-lyrpack)

**Make**

- [Make your own mod](#make-your-own-mod)
- [Everything a mod can use](#everything-a-mod-can-use)
- [Lists of names](#lists-of-names)
- [Parts of the app](#parts-of-the-app)

**Build**

- [How it all fits together](#how-it-all-fits-together)
- [How the app sits on a system](#how-the-app-sits-on-a-system)
- [Working on Lyrics](#working-on-lyrics)
- [Put this project on GitHub](#put-this-project-on-github)

**About**

- [What is new](#what-is-new)
- [Privacy](#privacy)
- [Security](#security)

---

## First steps

From nothing to your first game, step by step. It takes about ten minutes.

![The home screen](pictures/home.jpg)

### 1. Install Lyrics

The quickest way is [one line for the terminal](#with-one-line). With a file it goes like this:

1. Open the page **Releases** of this project. It is on the right side of the front page.
2. Take the file for your computer: `Lyrics-macOS.dmg`, `Lyrics-Windows-setup.exe`, `Lyrics-Android.apk`, or one of the files with `Linux` in the name.
3. Open it and follow what it says. [Install](#install-lyrics) has every step for every system.

On Linux, also install Chromium, Chrome, Brave, Edge or Vivaldi if none of them is there. Lyrics then draws two to four times as fast.

### 2. See what it does, without any music

1. Open Lyrics.
2. Press **Play the demo**. Its words were written for it, and nothing has to be set up.
3. Press `Esc` when you have seen enough.

### 3. Play a song of your own

1. Open **Menu**, **Players**, and press **Link** next to the service you always use: Spotify, Apple Music, YouTube Music or another one. On a Mac, macOS asks once whether Lyrics may read it. Press **OK**.
2. Start a song there.
3. Go back to Lyrics. The title appears after a few seconds, then the first line.

Music on your phone or TV? [An account](#music-on-another-device) tells Lyrics about it.

Nothing happens? [This page](#nothing-happens-when-a-song-plays) has the answer for every system.

### 4. Let it listen

The beat, the band on the stage, the games and Auto sync are made from the sound.

1. Open **Menu**, **Settings**, **Sound**.
2. Switch on **Listen to the music**. On a Mac, macOS asks once for the permission.
3. Look at **What it hears now** on the same page. After a few seconds it shows the beat.
4. Let one song play from the start to the end. From now on Lyrics knows when each word of it is sung.

Only the sound that your computer plays is used, never the microphone. It stays on your computer.

### 5. Learn five keys

| Key | What it does |
|---|---|
| `M` | opens the menu |
| `G` | opens the games |
| `R` | surprise me: another show for the same song |
| `Space` | play or pause |
| `Esc` | leaves whatever is open |

Move the mouse, and a bar with the same things comes up at the bottom. [All keys](#keys-in-the-show)

### 6. Make it look the way you like

1. Open **Menu**, **Styles**.
2. Move the mouse over a tile to see it, and click to pick it.
3. Something you never want to see again? **Leave it out**, the small button on its tile, keeps it away.
4. **Back to Auto** gives the choice back to Lyrics.

![The page Styles](pictures/styles.jpg)

### 7. Play your first game

1. Start a song and press `G`.
2. Press **Play alone** under **Hit the beat**.
3. Press **New here? Learn to play**, and start with **The first notes**. The lessons work without a song.
4. Go back, set the level to **Easy**, and press **Play**. The keys are `D` `F` `J` `K` `L`.

A controller works, too. Press any button once, and Lyrics knows it. [Everything about the games](#games)

![Hit the beat](pictures/beat.jpg)

### 8. Make something of your own

1. Open **Menu**, **Mods**, and press **Make a mod**.
2. Pick **Effects for words** and press **Make it**. A small working example opens.
3. Change the word in it to one that is in your song.
4. Press **Save and run**, and wait for the word.

[The guide for mods](#make-your-own-mod) goes on from here, up to whole games.

### 9. Send it to a friend

1. Press **Share** on the card of the mod, or **Share this song** on the page **Songs**.
2. Send the file that lands in your downloads. It ends in `.lyrpack`.
3. Your friend opens it with a double click and has exactly the same.

### Where to go now

- [The show](#the-show): how it is made, and what every page of the menu is for
- [Every setting](#every-setting)
- [Songs for others](#songs-and-mods-for-others-lyrpack): notes that you make yourself
- [Questions and answers](#questions-and-answers)

---

## Install Lyrics

There are two ways. Both end with the same app.

- **One line for the terminal.** The quickest way, and macOS and Windows do not warn.
- **A file from the page [Releases](../../../releases/latest).** You open it like any other download.

### What your computer needs

| | At least | Better | For *Ultra* in 4K |
|---|---|---|---|
| System | macOS 15, Windows 10 (64-bit, version 1809), Ubuntu 22.04, Debian 12, or a current Fedora or Arch | macOS 15 or newer, Windows 11, a current Linux | the same |
| Processor | 2 cores, 64-bit | 4 cores from about 2018 on: Core i5 of the 8th generation, Ryzen 5 2600, any Apple M chip | 6 cores: Ryzen 5 5600, Core i5 of the 12th generation, Apple M Pro |
| Graphics | none, with the level *Potato* | what is built into a processor from 2018 on, or any Apple M chip | RTX 3060, RX 6600 XT or better |
| Memory | 4 GB | 8 GB | 16 GB |
| Free disk space | 300 MB | 1 GB | 1 GB |
| Phone | Android 10, 3 GB of memory | Android 12 or newer, 6 GB | |
| Internet | to find the words | the same | the same |

On Windows it also needs Microsoft WebView2. Windows 11 and most computers with Windows 10 have it, and where it is missing, Lyrics offers the free download. There is no version for Windows on ARM chips.

With the first column expect the levels *Potato* or *Low*, with the second *Medium* or *High* on a Full HD screen. You do not have to know any of this: [Auto](#graphics-1) tests the computer and picks the level.

These are estimates. They come from how much every level draws and from tests on a computer without a graphics card, where the app took about 600 MB of memory. If yours does better or worse, [tell us](#tell-us-about-it) what **Settings**, **Graphics** says.

The version in the browser runs on any computer or phone from the last few years with an up-to-date browser. Only Chrome and Edge on a computer can listen to another tab.

### With one line

**Mac**: open **Terminal** (press `Cmd` and `Space`, type `terminal`, press Enter), paste this line and press Enter:

```
curl -fsSL https://farmergamer34yt.github.io/Lyrics/install.sh | bash
```

**Windows**: open **Terminal** or **PowerShell** from the Start menu, paste this line and press Enter:

```
irm https://farmergamer34yt.github.io/Lyrics/install.ps1 | iex
```

**Linux**: the same line as on a Mac. It takes the right package for your system, and asks for your password to install it.

The line gets the newest version from the releases of this project, compares it with the published checksum, and installs it. Nothing is installed when the two are not the same. Use the same line later for a new version: your settings, mods and scores stay. You can read both scripts before you run them: [install.sh](../site/install.sh), [install.ps1](../site/install.ps1).

### With a file

1. Open the page **[Releases](../../../releases/latest)** of this project, or its website.
2. Take the file for your computer from this table.
3. Follow the steps for your system below.

Everything the app needs is in the file, except for a few system libraries on Linux.

| Your computer | File |
|---|---|
| Mac with macOS 15 or newer, Apple chip or Intel | `Lyrics-macOS.dmg` |
| Windows 10 or 11 | `Lyrics-Windows-setup.exe` |
| Windows, without installing anything | `Lyrics-Windows-portable.zip` |
| Ubuntu, Debian, Mint, Pop!_OS | `Lyrics-Linux-x86_64.deb` |
| Fedora, openSUSE | `Lyrics-Linux-x86_64.rpm` |
| Arch, Manjaro, EndeavourOS, CachyOS | `Lyrics-Linux-x86_64.pkg.tar.zst` |
| Any other Linux | `Lyrics-Linux-x86_64.tar.gz` |
| Phone or tablet with Android 10 or newer | `Lyrics-Android.apk` |
| iPhone, iPad, Chromebook, or just to try it | the version in the browser, see below |

Linux computers with an ARM chip take the files with `arm64` in their name.

### macOS

1. Open `Lyrics-macOS.dmg` and drag **Lyrics** onto **Applications**.
2. Open Lyrics. The first time, macOS says that it could not check the app. Press **Done**.
3. Open **System Settings**, **Privacy & Security**, and scroll down to **Security**.
4. Press **Open Anyway** next to Lyrics, and confirm it. You do this once.
5. Lyrics opens. Play a song, open **Menu**, **Players**, and press **Link** next to your player.

Steps 2 to 4 fall away when you install it [with one line](#with-one-line), or when you [build it yourself](#build-it-yourself).

Lyrics then asks for two things:

- **Control Spotify, Music or your browser.** That is how it knows which song is on, and how the play button works.
- **Hear the sound of your Mac.** For the beat, the band and Auto sync. Nothing is recorded, and nothing leaves the computer.

If you have pressed No by mistake: System Settings, Privacy & Security, **Automation** and **Screen & System Audio Recording**.

*To remove it*, move Lyrics from Applications to the bin. Mods and songs are in `~/Library/Application Support/LyricsApp`.

### Windows

1. Open `Lyrics-Windows-setup.exe`.
2. Your browser or Windows may warn you, because they have not seen this file often. In the browser: **Keep**. In the blue window: **More info**, then **Run anyway**.
3. Go through the installer. It installs for you alone and needs no administrator.
4. Open Lyrics from the Start menu. It is also a small symbol next to the clock.
5. Play a song in Spotify, Apple Music, a browser or any other player that shows up in the media controls of Windows. [Link your players](#link-your-players) says how to choose between them.

Step 2 falls away when you install it [with one line](#with-one-line).

Lyrics draws with WebView2, which is part of Windows 11 and of nearly every Windows 10. If it is missing, Lyrics says so and opens the download.

*To remove it*, open Settings, Apps, Lyrics. Mods and songs stay in `%LOCALAPPDATA%\Lyrics`.

For many computers at once: `Lyrics-Windows-setup.exe /S` installs without questions.

### Why macOS and Windows warn

They mark every file that comes from a browser, and ask before a marked program runs for the first time. The question goes away when the maker of the program is known: on a Mac with a certificate from Apple that costs 99 dollars a year, on Windows with a signature and enough people who have installed the file. This project is made by people in their free time and has neither, unless the page Releases says otherwise.

The warning does not mean that something was found in the file. What you can do to be sure:

- The code is open, and GitHub builds the files from it, in front of everybody.
- `SHA256SUMS.txt` on the page Releases has a checksum for every file.
- `gh attestation verify Lyrics-Windows-setup.exe --repo <owner>/<project>` proves that a file was built by GitHub from this code.
- Files from the terminal are not marked, so [the line above](#with-one-line) does not lead to a warning. It checks the file against its checksum instead.

Linux does not ask. The package manager only says that the file does not come from its own sources.

Makers of the app find out how to get rid of the warning under [Downloads without a warning](#downloads-without-a-warning).

### Linux

1. Open a terminal in the folder with the file, usually `cd ~/Downloads`.
2. Type the command for your system.
3. Open **Lyrics** from the menu of your desktop, or type `lyrics`.
4. Open **Settings**, **Graphics**, **Engine**, and see whether it names your graphics card. If not, [get it fast](#get-it-fast).

**Ubuntu, Debian, Mint, Pop!_OS** (from Ubuntu 22.04 and Debian 12 on)

```
sudo apt install ./Lyrics-Linux-x86_64.deb
```

**Fedora**

```
sudo dnf install ./Lyrics-Linux-x86_64.rpm
```

**openSUSE**

```
sudo zypper install --allow-unsigned-rpm ./Lyrics-Linux-x86_64.rpm
```

**Arch, Manjaro, EndeavourOS, CachyOS**

```
sudo pacman -U ./Lyrics-Linux-x86_64.pkg.tar.zst
sudo pacman -S --needed chromium
```

The second line is optional and makes the show much faster, see below.

**Everything else**

```
tar xzf Lyrics-Linux-x86_64.tar.gz
cd Lyrics-*/
./install.sh
```

It installs into `~/.local`, for you alone. When a library is missing, it says which one and how to get it.

*To remove it*:

| Installed with | Command |
|---|---|
| `apt` | `sudo apt remove lyrics` |
| `dnf` | `sudo dnf remove lyrics` |
| `zypper` | `sudo zypper remove lyrics` |
| `pacman` | `sudo pacman -R lyrics` |
| `./install.sh` | `./install.sh --uninstall`, or `python3 install.py --uninstall` in the source code |

Settings, mods and songs stay in `~/.local/share/lyrics`. Only have one of them at a time: before you change from `install.sh` to a package, take the old one away.

#### Get it fast

Lyrics has two engines on Linux and picks the better one by itself:

- **A browser that is installed**: Chromium, Chrome, Brave, Edge or Vivaldi. The show opens in a window of it, without tabs, with a profile of its own that has nothing to do with your other tabs. In our tests this was two to four times as fast as the other one. Browsers from Snap or Flatpak live in a cage and cannot be used for this.
- **WebKitGTK**, which comes with the package. It is always there and needs no browser.

Step by step:

1. Install one of these browsers, if none is there. Arch: `sudo pacman -S --needed chromium`. Debian: `sudo apt install chromium`. Fedora: `sudo dnf install chromium`. Ubuntu: the `.deb` from [google.com/chrome](https://www.google.com/chrome/).
2. With an NVIDIA card, use the driver from NVIDIA, not nouveau. On Arch that is `nvidia-open`.
3. Quit Lyrics and open it again.
4. Look at **Settings**, **Graphics**, **Engine**. It says what draws the show, and whether the graphics card is used. There you can also pick one of the two yourself.
5. Not the graphics card? `lyrics --check` in a terminal names the cards, their drivers and the engine. [What to do then](#it-stutters)

Lyrics follows every player that speaks MPRIS: Spotify, Firefox, Chrome, VLC, Rhythmbox, Strawberry, mpv with its plugin and most others. It hears the sound through PulseAudio or PipeWire. Two things depend on your desktop:

- The **symbol in the bar** needs a desktop that shows such symbols. On GNOME that is the extension AppIndicator.
- **Keys that work everywhere** are not allowed on Wayland. Put `lyrics --toggle`, `lyrics --playpause` and so on onto keys in the settings of your desktop instead.

Mods and songs are in `~/.local/share/lyrics`.

### Android

![Three phones: a song in the show, Hit the beat with wide lanes, all the words of a song](pictures/phone.jpg)

For phones and tablets with Android 10 or newer.

1. On the phone, open the page **[Releases](../../../releases/latest)** or the website, and take `Lyrics-Android.apk`.
2. Open the file. The first time Android asks whether your browser may install apps. Press **Settings**, switch it on, and go back.
3. Press **Install**. Play Protect may say that it does not know the maker. Press **More details**, **Install anyway**.
4. Open Lyrics and press **Switch it on**. On the page that opens, allow Lyrics. Android calls this *access to notifications*, because it is the only way for an app to see which song another app plays. Lyrics does not read notifications.
5. Start a song in Spotify, YouTube Music or any other app, and go back to Lyrics.

**The switch is greyed out?** Since Android 13 that is so for apps that did not come out of a store:

1. Tap the greyed out switch once, and close the message.
2. Open the settings of the phone, **Apps**, **Lyrics**.
3. Tap the three dots at the top right, **Allow restricted settings**. (The three dots only appear after the first step.)
4. Go back to Lyrics and press **Switch it on** again.

**Words over other apps:** go to the home screen while a song plays, and the show stays in a small window. Drag it where you like. Settings, Window switches this off.

**Beats and Auto sync:** press **Listen** under Settings, Sound. A phone hears the music through its microphone, so it has to come out of a speaker. Without it the words still come in time with the player.

**Good to know:** Google is changing how apps from outside of its store are installed. In more and more countries a phone wants a setup with a wait of one day first, unless the maker of the app has registered with Google. [What that means for a project of your own](#android-the-signature)

### In the browser

1. Open the website of this project and press **Try it in the browser**.
2. Press **Play the demo**, or **Choose music** for files of your own. In Chrome and Edge on a computer it can also listen to another tab.

Nothing is installed, and it works on every system.

Chrome, Edge and Safari can keep it like an app: **Install** in the address bar, or on an iPhone **Share**, **Add to Home Screen**. It then also starts without internet.

What a browser cannot do: see what other apps play, stay on top of other windows, and open `.lyrpack` files with a double click (Chrome and Edge can do that once it is installed).

### New versions

Lyrics looks once a day whether there is a new version. When there is one, a dot stands next to **Settings** in the menu, and the home screen has a button.

1. Open **Settings**, **About**.
2. Press **Update**. Lyrics gets the file, compares it with the published checksum and installs it.
3. It closes and opens again by itself. Settings, mods, songs and scores stay.

| | Good to know |
|---|---|
| macOS | macOS may ask once more whether Lyrics may hear the sound and control your players. That is because the app has changed. Lyrics has to be in the folder *Applications*. When macOS says that it *was prevented from modifying apps*, [allow it](#the-update-does-not-work) |
| Windows | Works for the version from the installer. The one from the zip file and the one from the Microsoft Store get theirs the usual way |
| Linux, `.deb`, `.rpm` and Arch | Your desktop asks for your password, because the package belongs to the system |
| Linux, `.tar.gz` | No password, when it was installed for you alone |
| Browser | It loads new versions by itself. When one is ready while you use it, **Settings**, **About** has a button |

**Without asking.** With **Look for new versions**, **By themselves**, Lyrics installs new versions while nothing plays and nobody uses it. That works wherever no password is needed. **Off** never asks GitHub at all.

**The other way** always works: use [the line](#with-one-line) again, or take the new file from the page Releases and install it over the old one. Versions up to 7.5 only have this way.

### Is the file real?

Every release has a file `SHA256SUMS.txt` with the checksums. And GitHub signs what it has built, so you can check where a file comes from:

```
gh attestation verify Lyrics-macOS.dmg --repo owner/project
```

### Build it yourself

1. Get the source code: **Code**, **Download ZIP** on the front page, or `git clone`.
2. Get Python 3.8 or newer, and what stands below for your system.
3. Open a terminal in the folder of the project and type:

```
python3 install.py
```

It builds Lyrics and installs it for you alone. Some downloads bring a finished package along in the folder `dist`. Then nothing is built and nothing else is needed, except on a Mac. `--build` builds it in any case.

`python3 install.py --package` makes the files for a release instead and puts them into `dist/`.

| System | What you need |
|---|---|
| macOS 15 or newer | Apple's command line tools. The installer asks for them when they are missing |
| Linux | [Rust](https://rustup.rs) and a few libraries. When one is missing, the installer tells you the command that gets them |
| Windows | [Rust](https://rustup.rs), `winget install BrechtSanders.WinLibs.POSIX.UCRT`, `winget install NSIS.NSIS`, then a new window and `python install.py` |

For Android it takes Java 17 and the Android SDK, which [Android Studio](https://developer.android.com/studio) brings along: `python3 ports/android/package.py`. With `--install` it also goes onto the phone that is connected.

Lyrics for Windows can also be built on Linux: `sudo apt install gcc-mingw-w64-x86-64 nsis`, then `python3 ports/windows/package.py`.

To try changes to the page you need none of this, only Python: `python3 build.py --serve`.

---

## When something does not work

Start with the first point that fits. If nothing helps, open **Settings**, **About**, **Report a problem**.

### No words

- The song is not in the open library that Lyrics asks ([LRCLIB](https://lrclib.net)). Open **Now playing**, **Look for other lyrics**: sometimes they are there under another name. Everybody can add songs to the library, and a [mod](#a-place-for-words) can bring another one.
- Live versions, remixes and sped-up versions often have a name that nobody knows. The same button helps.
- Is there a connection to the internet? Words of songs that you have played before are remembered.

### The download is called dangerous

- macOS: *Apple could not verify*. Windows: *Windows protected your PC*. Browser: *not commonly downloaded*. All three only say that the maker is new to them. [Where to click, and why it happens](#why-macos-and-windows-warn)
- [One line for the terminal](#with-one-line) installs the same app without the warning.
- A virus scanner names a virus? Compare the file with its checksum in `SHA256SUMS.txt` first. When it is the same, it is a false alarm: tell the maker of the scanner, and [report it](#tell-us-about-it).

### Nothing happens when a song plays

**On every system**: open **Players** and look at *Which players count?* With **Only linked ones**, all others are left out.

**On a Mac**: open **Players** and press **Link** next to the app or the browser that you use. If you have pressed No when macOS asked, open System Settings, Privacy & Security, **Automation**, and switch the player on for Lyrics.

For music sites in a browser, one switch is needed in the browser itself. *Chrome, Edge, Brave, Arc*: in the menu bar **View**, **Developer**, **Allow JavaScript from Apple Events**. *Safari*: Settings, Advanced, **Show features for web developers**, then **Developer**, **Allow JavaScript from Apple Events**. Firefox does not have this switch, so it cannot be read on a Mac.

**On Windows**: press the volume keys or open the quick settings next to the clock. If Windows does not show the song there, it does not know about it, and neither does Lyrics. In Spotify: Settings, Display, **Show desktop overlay when using media keys**. The old iTunes does not tell Windows about its songs, but the app *Apple Music* from the Microsoft Store does. In Firefox: `media.hardwaremediakeys.enabled` in `about:config` has to be true.

**On Android**: is the switch on the home screen on? Greyed out, or gone? [Here are the steps](#android). Some phones end apps in the background to save power: Settings of the phone, Apps, Lyrics, Battery, **Unrestricted**.

**On Linux**: `playerctl metadata` shows what your desktop knows. Players from a Flatpak or a Snap are seen as well, as long as they are allowed to talk to the session bus.

### No beat, no band, no Auto sync

- Is **Listen to the music** on, under Settings, Sound? *What it hears now* shows whether something arrives.
- **Mac**: System Settings, Privacy & Security, **Screen & System Audio Recording**, lower list, Lyrics has to be on. Then quit Lyrics and open it again.
- **Windows**: Lyrics hears the device that is set as the output of Windows. A player that takes the device for itself (*exclusive mode*, often in programs for hi-fi) cannot be heard.
- **Linux**: Lyrics needs PulseAudio or PipeWire with `pipewire-pulse`. In `pavucontrol`, **Recording**, Lyrics should listen to the *Monitor* of your speakers.
- **Android**: the phone listens through its microphone. With headphones it hears nothing.
- Music that plays on another device (a phone, a speaker in the next room) does not go through this computer. The words still come in time, but there is nothing to hear.

### The words are early or late

- Play the song once from the start to the end with Auto sync on. The second time they sit.
- Move the timing under **Now playing**, or press `K` right when a line begins.
- Late with wireless headphones, for every song? Set *Sound arrives later* under Now playing.

### It stutters

- Settings, **Graphics** says when something is wrong with the computer, and what helps:
  - *The graphics card is not used.* Install its newest driver and start the computer again. Over a remote desktop it cannot be used.
  - *Two graphics cards, and the slower one is used.* Windows: Settings, System, Display, Graphics. Add `msedgewebview2.exe` (it is in `C:\Program Files (x86)\Microsoft\EdgeWebView\Application`, in the folder with the highest number) and choose *High performance*. On a desktop computer, also look where the cable of the screen goes: it belongs into the card, not into the board.
  - *This screen only shows 30 pictures per second.* Windows: Settings, System, Display, Advanced display. If 60 Hz is missing there, the cable or the plug is too slow for 4K. With HDMI, both plugs need HDMI 2.0 or newer and the cable should say *Premium High Speed*. DisplayPort is fine as it is.
- **Auto**, **Test again**, or a lower level by hand.
- Close games and other programs that draw a lot. They share the graphics card with the show.
- A laptop on battery slows itself down. Plug it in to see whether that is it.
- Still slow? Let the show run for a minute, press **Copy these numbers** on the same page, and paste them into a report.
- **Linux**: install Chromium, Chrome, Brave, Edge or Vivaldi, and Lyrics uses it to draw the show ([why](#get-it-fast)). *Settings, Graphics, Engine* shows what is used, `lyrics --check` names cards and drivers. NVIDIA cards need the driver from NVIDIA, with nouveau they are slow.

### The window stays black or empty

- **Linux**: wait a moment. When nothing is drawn for 14 seconds, Lyrics tries the next way by itself and remembers it. To choose one yourself:
  - `lyrics --engine own` uses the engine that is built in, `lyrics --engine browser` the browser, `lyrics --engine auto` lets Lyrics decide again
  - `LYRICS_BROWSER_ARGS=--ozone-platform=x11 lyrics` puts the browser onto X11, if its window flickers on Wayland
  - `WEBKIT_DISABLE_DMABUF_RENDERER=1 lyrics --engine own` is the slow way that always works
- **Windows**: update *Microsoft Edge WebView2 Runtime*, and the driver of the graphics card.
- Start with all mods off: on the page Mods, or rename the folder `Mods`.

### The update does not work

- *This version is still being put together*: GitHub needs about half an hour for a new version. Try it again later.
- *GitHub does not answer*: is the computer online? A company or a school may block GitHub.
- *This desktop has no window that asks for your password* (Linux): small desktops such as Hyprland or Sway need a program for that, a polkit agent, for example `hyprpolkitagent` or `polkit-gnome`. Or take the line that Lyrics shows you.
- *Move Lyrics to the folder Applications first* (Mac): the app was opened from the folder Downloads or from the disk image.
- *Lyrics was prevented from modifying apps on your Mac*: open **System Settings**, **Privacy & Security**, **App Management**, switch Lyrics on, and press **Update** once more.
- *Android did not install it*: allow Lyrics to install apps when Android asks, or get the file from the page of the project.
- Whatever it is, on a computer [the line for the terminal](#with-one-line) works. Nothing is lost: the old version stays complete until the new one is in its place.

### The keys that work everywhere do not work

Another program may use the same keys. On Windows and Linux [you can change them](#keys-that-work-everywhere). On Wayland no program may do this: put `lyrics --toggle` onto a key in the settings of your desktop.

### A controller does not react

- Press a button once. Browsers and the windows of the app only see a controller after that.
- **Mac**: Xbox and PlayStation controllers work over Bluetooth and by cable. Older ones for the Xbox 360 do not.
- **Linux**: your user needs access to the device. Installing `steam-devices` sets that up on most systems.
- Buttons in the wrong places can be set anew in the game: **Controls**, press the lane, then the button.

### A mod does not do anything

[When something does not work](#when-something-does-not-work-1) in the guide for mods.

### Tell us about it

A report with these three things is easy to work with:

- what you did, what happened, and what you expected,
- the version (Settings, About) and your system,
- on Windows and Linux what `lyrics --check` prints. It looks for players and sound and says what it found, nothing else,
- when the picture stutters, also what `lyrics --try` prints. It opens a window, plays the demo for about twenty seconds, and counts the pictures.

On Windows, open Terminal and type `& "$env:LOCALAPPDATA\Programs\Lyrics\Lyrics.exe" --try | Out-Host`.

With `LYRICS_LOG=1` in front of the command, the app writes down what it does.

---

## Questions and answers

### About the app

**What does it cost?**
Nothing. There are no ads, no account and nothing to buy.

**Do I need Spotify Premium?**
Not for music on this computer: Lyrics looks at what it plays, and how you pay makes no difference. Only a linked Spotify *account*, for music on your phone or TV, needs Premium. That is a rule of Spotify.

**Which players work?**
Spotify, Apple Music, YouTube Music, YouTube, TIDAL, Deezer, Amazon Music, SoundCloud, Qobuz, Pandora and Bandcamp, on every system. On Windows and Linux also every other player that shows up in the media controls. [Link your players](#link-your-players) says how for each of them.

**Does it follow my phone or my TV?**
With an account it does: Spotify, Last.fm or ListenBrainz. [Music on another device](#music-on-another-device)

**Does it work without internet?**
Songs that you have played before keep their words. New ones need a connection for a moment. The demo, the lessons, mods and songs with their own sound work without it.

**Does it work on a phone?**
On Android there is [an app](#android). It follows Spotify, YouTube Music and every other player, and the words can stay in a small window over other apps. On an iPhone the version in the browser works, with files of your own or with what it hears in the room. There is no app in the stores of Apple and Google.

**Is it safe?**
The code is open, and GitHub builds the files from it. [What the app does and does not do](#security)

**How do I get a new version?**
Settings, About, **Update**. Lyrics gets it, checks it, installs it and opens again. [More about it](#new-versions)

**Can I take everything along to another computer?**
Yes. Settings, Data, **Save to a file** puts settings, scores, timings, songs and mods into one file. On the other computer drop it onto the window of Lyrics.

**What does Lyrics know about me?**
Nothing leaves your device about you. To find words and covers it asks public services for the song. [The whole privacy statement](#privacy)

**Why do macOS and Windows warn about the download?**
Because its maker has no certificate that costs money every year, not because something was found. [Installing with one line](#with-one-line) goes without the warning, and [this part](#why-macos-and-windows-warn) explains it.

### About songs

**Where do the words come from?**
From [LRCLIB](https://lrclib.net), an open library that everybody can add to. No words are part of this project.

**A song has no words. What can I do?**
1. Open **Now playing** and press **Look for other lyrics**.
2. Nothing there? Add the song on [lrclib.net](https://lrclib.net). It takes effect when you play it the next time.
3. Or keep words of your own in a [song pack](#words-of-your-own).

**The words are wrong.**
Same button. It shows all versions that the library has.

**Why are the words better the second time?**
The first time Lyrics listens. After that it knows when every word is sung, and when the song turns.

**Can it translate?**
Not by itself. Songs in Korean show how they sound in Latin letters. A [mod](#make-your-own-mod) can add more.

### About speed

**Which computer do I need?**
Nearly any from the last ten years. There are six levels, and *Potato* needs no graphics chip. [What is needed at least, and what is better](#what-your-computer-needs) has the details.

**It is slow on Linux.**
1. Install a browser it can use. Arch: `sudo pacman -S --needed chromium`. Debian: `sudo apt install chromium`. Fedora: `sudo dnf install chromium`. Ubuntu: the `.deb` from [google.com/chrome](https://www.google.com/chrome/). Browsers from Snap and Flatpak don't count.
2. Open **Settings**, **Graphics**, **Engine**. It has to name your graphics card.
3. NVIDIA: install the driver from NVIDIA (`nvidia-open` on Arch), not nouveau.
4. Still slow? `lyrics --check` in a terminal shows what is used.

**It is slow in 4K.**
Take *Ultra*, not *Extreme*. *Ultra* is made for 4K. [More](#graphics)

### About making things

**Do I have to know how to program?**
No. Most mods are a few names and numbers in a small file, and the app has a working example of each kind.

**Can I use a picture from the internet?**
Only when its maker allows it. The same goes for sounds and fonts, above all when you share the mod.

**Can I change the app itself?**
Yes, and publish your version, too. [How to begin](#working-on-lyrics), and [what to keep in mind](#your-own-version-of-the-app).

**How do I put it on GitHub?**
One command: `python3 publish.py`. [Every step](#put-this-project-on-github)

---

## The show

Play a song in any player. Lyrics finds out what is on, looks up the words, listens along, and builds a show for this song. You do not have to do anything. This page is for when you want to. New here? [First steps](#first-steps) shows it one by one.

![A line of a song in front of northern lights](pictures/show.jpg)

### The first song

1. Open **Menu**, **Players** once and press **Link** next to the service you use. [Link your players](#link-your-players) has the details for every system.
2. Start a song. After a few seconds the title appears, and then the first line.
3. Move the mouse: a bar with the controls comes up at the bottom. **Menu** has everything else. In a game the bar is a small dock in a corner.
4. Let it play to the end. The first time, Lyrics listens to all of it and learns when each word is sung. The next time every word sits exactly.

### Keys in the show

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

### With your fingers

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

In the games: [Hit the beat](#on-a-phone) takes as many fingers as it has lanes, and the others take taps and swipes.

### With a controller

| Button | What it does |
|---|---|
| the menu button | opens the menu, and closes it |
| `A` | chooses, or play and pause |
| `B` | back |
| `Y` | the games |
| `X` | surprise me |
| the shoulder buttons | other songs, and other pages in the menu |

The names on the screen are the ones of your controller.

### All the words

`A` opens the whole text of the song on the right side. It follows the song, and the line that is sung stands out.

- **Choose a line** to go there.
- **Sing it again and again:** press the two arrows next to a line. Press them on a later line as well, and everything from the first to the second one is repeated. Press them once more inside of that part, or **Go on with the song**, and it ends. This is good for learning a verse.

`A` or `Esc` closes it.

### Keys that work everywhere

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

### Commands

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

### How the show is made

- **Mood.** Lyrics reads the words and listens to the sound. A song can start wild and turn dark: then the look turns with it. *Now playing* shows the moods of the song as a line, and lets you pick another one.
- **Kind of music.** The music store says what kind of music it is. Each of the 23 kinds has pictures, letterings, rides and moves of its own. A fast rap gets fast cars, a folk song a campfire.
- **Words that set something off.** About 1,900 words have a scene, and more make a single word move. Sing about rain and it rains. English works best, and there are many words in Korean and Spanish. [All of them](#lists-of-names) are in a list.
- **Themes.** For one part of a song the words show up inside a little world: a chat, a newspaper, a jukebox, a treasure map, a crossword. There are 53.
- **Rides.** A car, a train, a dragon or a lift carries the lines past.
- **The band.** Lyrics hears which instruments play and puts them on a stage behind the words: a pianist, strings, a big band. K-pop songs get a dance group instead.
- **After closing.** Fan songs about *Five Nights at Freddy's* play in a pizza parlor that closed long ago. [More about it](#after-closing)
- **Some songs have a show of their own**, drawn for just that song.

The same song always gets the same show. **Surprise me** makes another one.

#### After closing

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

### The menu

![The page Now playing](pictures/menu.jpg)

The pages stand at the left, and on a phone at the bottom. The search above them (`Ctrl K`, on a Mac `⌘K`) finds every page, setting, game and song. The small player at the foot of the menu shows the song that is on, on every page.

| Page | What is there |
|---|---|
| Now playing | all the words, surprise me, play a game. Below: other lyrics, timing, mood, themes, kind of music |
| Styles | everything the show can use, to look at and to pick: themes, pictures, letterings, rides, scenes, moves. What you do not like, you can leave out |
| Games | [eight games](#games) made from the song that plays |
| Songs | [your own songs and notes](#songs-and-mods-for-others-lyrpack), and files from friends |
| Mods | [changes to the app](#make-your-own-mod), made by others or by you |
| Players | link Spotify, Apple Music and others, choose which ones count, and the last songs |
| Settings | [everything that can be changed](#every-setting). The field at the top finds any setting |
| Help | keys and answers |

[Every setting](#every-setting) has a page of its own.

#### Change how a song looks

1. Play it and open **Menu**, **Now playing**. The mood and the kind of music that were found are on this page. Another **Kind of music** changes the whole look, for this song or **for everything by this artist**.
2. Open **Styles** and pick what you like: themes, pictures, letterings, rides, scenes, moves, and how words come and go.
3. Open **Songs** and press **Keep this look**, if it should always look like this.

### Graphics

**Auto** tests the computer once, in less than a second, and picks one of six levels. When a song is too much, it steps down by itself. **Potato** needs no graphics chip at all. **Extreme** draws more than any screen shows today.

**4K screens**: every level has a limit for the dots of the moving picture and of the drawings on it, so a bigger window hardly means more work. *Ultra* draws the picture with 2560 by 1440 dots there and brings its edges out, and the words are always as sharp as the screen. *Extreme* draws every dot of 4K and wants a big graphics card.

**Fast screens**: a picture lasts for one, two or three changes of the screen. With 144 Hz the show runs at 144, or at a steady 72 when the level asks for 60 or the computer needs more time.

The page also shows how the last minutes went. When something is wrong with the computer itself, for example when the graphics card is not used, it says so and what helps. **Copy these numbers** puts everything into one text, for a question or a report.

If it stutters, look at the *frame rate* and the *sharpness of the picture* first. They cost the most.

### Words that come too early or too late

1. Let the song play from the start to the end with **Listen to the music** switched on. **Auto sync** puts every word where it belongs.
2. Still off? Open **Now playing** and move the timing, or press `K` right when a line begins.
3. Late for every song, with wireless headphones? Lyrics knows from the system how late they are. If a pair does not tell the truth, **Sound arrives later** sets it by hand.
4. Wrong words? **Look for other lyrics** shows what else the library has.

### Pictures and clips

`P` makes a small poster of the line that is sung. Choose the line, up to three of them, a lettering, colors and a shape: square, tall for a phone, or wide. **Save the picture** puts it into your *Downloads*. On a phone it opens the sheet for sending.

![A line of a song as a small poster](pictures/line.jpg)

**Save what you see** under Settings, Window takes a picture. On a Mac it also records clips with sound. They land in *Movies, Lyrics Clips* on a Mac and in *Pictures, Lyrics* on other systems.

### Your music in numbers

The page **Songs** shows how long you have listened, how many songs and artists it were, the last 14 days, and the songs you hear the most. **Make a picture** turns it into a poster to send. A song counts after half a minute. All of it is counted on your device and stays there; Settings, Data switches it off.

**A year of music** below it has a square for every day of the last year. The brighter it is, the more you have heard. Next to it are your records, the hour at which you listen most, and ten badges.

**Save as a table** writes the titles, the artists, how often and how long you heard them into a `.csv` file that Excel, Numbers and Google Sheets open.

![A year of music](pictures/year.jpg)

### The words as a file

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

### With a screen reader

The show is a picture. **Settings**, **Words**, **Lines for a screen reader** puts each line where VoiceOver, NVDA, TalkBack and others find it, in the moment it is sung.

When your system asks for less motion, the show leaves out flashes and shakes from the start. **Effects** on the page Games has the last word: *Everything* brings them back.

### At the end of the year

When the show is open on December 31, the last minute counts down on top of it, and at midnight there are fireworks. It waits while you play a game.

### Another language

Every text of the menu can be translated with a mod: **Mods**, **Make a mod**, **A language**. As soon as there is one, **Settings**, **Show** has a choice of languages. The words of songs are never translated.

---

## Link your players

Lyrics follows Spotify, Apple Music, YouTube Music and most other services, in every version of the app. Everything is on one page: open **Menu**, **Players**.

1. Find your service in the list. **More services** shows all of them.
2. Press **Link**, or **Open and link** when its player is not open yet.
3. Press play there. The song shows up at the top of the page, and the show begins.

You stay signed in where you already are. Lyrics never asks for the password of a service.

![The page Players with linked services](pictures/players.jpg)

### Which way for which service

| Service | macOS | Windows | Linux | In the browser |
|---|---|---|---|---|
| Spotify | its app, or its web player | its app, or its web player | its app, or its web player | its web player in another tab, or your account |
| Apple Music | the app Music, or its web player | its app, or its web player | its web player, or Cider | its web player in another tab |
| YouTube Music, YouTube | in your browser | in your browser, or as an installed page | in your browser, or as an app | in another tab |
| TIDAL, Deezer, Amazon Music, Qobuz | in your browser | their apps, or in your browser | their apps, or in your browser | in another tab |
| SoundCloud, Pandora, Bandcamp | in your browser | in your browser | in your browser | in another tab |
| Any other player | with an account, see below | when Windows shows it next to the clock | when the desktop shows it | with an account, or its sound |

**macOS** asks once whether Lyrics may control the player or the browser. Press **OK**. A browser also needs one switch of its own, and the page Players says which one.

**Windows and Linux** tell Lyrics about every player that runs. Nothing has to be allowed. A linked player comes first when several play at once, for example Spotify and a video.

**Android** tells Lyrics about every music app, once you have switched that on: **Switch it on** on the home screen, [step by step](#android). You can also share a song from Spotify to Lyrics, and it opens there.

**In the browser** Lyrics hears the tab that you share with it. Press **Open and link**, start a song in the new tab, come back and press **Listen to it**. Choose the tab, and switch on its sound in the same window. Then say which song it is, or link an account, which does that by itself.

### Only some of your players

**Which players count?** on the same page has two choices:

- **Every player** follows whatever plays. Linked ones come first.
- **Only linked ones** leaves everything else alone: videos, games, the news.

### Music on another device

Your phone, a TV, a speaker in the kitchen: the computer does not know about them, but your account does. These three can be linked under **Music on another device**, in every version of the app.

| | Knows the song | Knows where in the song you are | Play, pause, next | What it takes |
|---|---|---|---|---|
| **Spotify account** | yes | yes | yes | Spotify Premium and five minutes, once |
| **Last.fm** | yes | no | no | an account there, and a free key |
| **ListenBrainz** | yes | no | no | an account there |

Where the spot in the song is not known, the words start when the song turns up. Press `K` when a line begins, and the rest falls into place.

#### Spotify account, step by step

Spotify gives every project like this one only a few places, so everybody uses an ID of their own. It is free, but Spotify gives it only to people with Premium.

1. In Lyrics, open **Menu**, **Players** and press **Link** next to **Spotify account**. Leave the page open.
2. Press **Open the page**, and sign in to Spotify there.
3. Press **Create app**. *App name* and *App description* can be anything, for example `Lyrics at home`.
4. Copy the address that Lyrics shows, paste it into **Redirect URIs**, and press **Add**.
5. Tick **Web API**, agree to the rules, and press **Save**.
6. Copy the **Client ID** from the page of your new app. The *Client secret* is not needed: do not copy it anywhere.
7. Paste the ID into Lyrics and press **Link**. Your browser asks whether your app may see what you play. Say yes.

The page then says *Done*, and Lyrics shows what plays and on which device. Your Spotify playlists are on the page Players, too.

When the browser says that the page cannot be opened, copy its whole address from the top of the window, and paste it into the field that Lyrics shows below the steps.

*INVALID_CLIENT: Invalid redirect URI* means that the address from step 4 is missing in your app at Spotify, or has another letter in it.

#### Last.fm

1. Connect your player with Last.fm, if it is not yet. Spotify does it by itself: [last.fm/settings/applications](https://www.last.fm/settings/applications).
2. Press **Link** next to **Last.fm**, then **Get a key**. Any name will do on that page.
3. Paste your user name and the key.

#### ListenBrainz

Press **Link** and type your user name. Your player has to send what it plays to [ListenBrainz](https://listenbrainz.org).

#### Why there is no Apple Music account

Apple only lets apps look into an account when their maker pays for a membership, and even then not at what plays right now. Use the app Music on a Mac or on Windows, or the web player. For an iPhone, connect it with Last.fm.

### What Lyrics keeps

- Which services you have linked, on this computer.
- For a Spotify account a ticket that lets Lyrics see and control what plays, and see your playlists. It cannot see your password or your payments. **Unlink** throws it away. You can also take it back on [spotify.com/account/apps](https://www.spotify.com/account/apps/).
- For Last.fm and ListenBrainz the name that you have typed, and the key.

All of it stays on your computer and goes to nobody but the service itself. Mods with code run in the same page and could read it, so only add those that you trust.

---

## Every setting

Open **Menu**, **Settings**, or press `M` and choose it. Everything counts right away and is remembered. The field at the top finds a setting by any word in it.

You can leave all of it alone. **Auto** picks what suits the song.

What is changed most often is open. The rest is folded away under names like **More about the look**: click one to open it. The search looks inside of them, too.

### Show

| Setting | Choices | What it does |
|---|---|---|
| Language of the app | English, and the languages of your mods | It is only there when a mod brings a language. The words of songs stay as they are |
| Genre theme | Auto, off, or one of 23 kinds of music | Pictures, letters, rides and moves that suit the music |
| Follow the mood | On, off | When a song turns quiet, dark or wild, the look turns with it |
| Mood | Auto, or one of 33 | Auto reads it from the words and the sound |
| Lines and rides | Mix, lines only, rides only | Rides carry the words past in a car, a train or a dragon |
| Themes for the words | Often, now and then, all the time, when the words ask for it, never | For one part of a song the words show up inside a chat, a newspaper, a karaoke room |
| Which theme | Auto, or one of 53 | *Styles, Themes* shows them all |
| Background | Auto, styles, landscapes | |
| Scenes for words | On, off | Fire, rain, crown and thousands of other words set something off, in English, Korean and Spanish |
| Word moves | On, off | Words that knock, sway or hop with the music |
| The band | In breaks, always, off | The instruments that are heard in the song, played behind the words and behind the games |
| Crowd in front | Auto, off, always | |
| Stage lights | Auto, off, lasers, equalizer, spotlights, orbit, everything | |
| Visualizer | Auto, off, ring, ridges, ribbons, orb, and those of your mods | |
| Chorus drops | On, off | The big moment when the chorus begins |
| Giant words behind the chorus | On, off | |
| Colors | Auto, album only, my hue, or one of 11 sets | Auto mixes the cover, the genre and the mood |
| Impact | 0 to 200 | How hard beats and big words hit |
| Speed of the background | 10 to 300 | |
| Specials for single songs | On, off | The shows that were drawn for one song only |
| Particles | Auto, off, confetti, hearts, snow, embers, bubbles | |
| Weather over landscapes | On, off | |
| Old tape look | Off, VHS | |
| Film bars | On, off | |
| Chaos | Off, on | Forget what fits and mix everything |

### Words

| Setting | Choices | What it does |
|---|---|---|
| How much at a time | Full lines, three words | |
| Text size | 50 to 170 | |
| Legibility | Readable, glowing | *Readable* adds a fine outline and a soft shade behind the words |
| Korean as it sounds | On, off | Songs in Korean show how each line is said, in Latin letters |
| Translation | Off, English, romanized, both | Only there when a script of your own translates (Mac) |
| Lines for a screen reader | Off, on | VoiceOver, NVDA, TalkBack and others read each line when it is sung |
| Lettering | Auto, or one of about 45 | Neon, chrome, fire, gold, graffiti, handwritten ... |
| Coming in | Auto, or one of 28 | How the letters arrive |
| One line into the next | Often, now and then, every line, off, or one of 14 | Swipes, spins and cuts. They come from the mod *Reel lyrics* |
| Moving while they stand | Auto, or one of 11 | |
| Leaving | Auto, or one of 16 | |

### Graphics

![The page Graphics](pictures/graphics.jpg)

| Level | For |
|---|---|
| Auto | tests this computer and picks one of the others. When a song is too much for a while, the pictures get softer first, and then it goes one level down. It goes up again when there is room |
| Potato | old or very slow computers. Needs no graphics chip |
| Low | older laptops |
| Medium | most laptops, or to save battery |
| High | newer computers |
| Ultra | fast graphics, also in 4K |
| Extreme | big graphics cards. Draws every dot of a 4K screen |

**The show, in the last minutes** says how many pictures per second were drawn and how many were planned. When something is wrong with the computer itself, a note says what it is and what helps. **Test again** repeats the test. **Copy these numbers** puts everything into one text for a question or a report.

**What draws the show** (only on Linux): *Auto*, *Browser* or *Built in*. [Why there are two](#get-it-fast)

**Fine tuning** makes a level of your own:

| Setting | From | To |
|---|---|---|
| Frame rate | 20 per second | as fast as it goes |
| Sharpness of the picture | very soft | extra sharp |
| Background pictures | plain colors | all of them |
| Picture moves on | every third frame | every frame |
| Light and film effects | off | all, with light rays |
| Word effects | simple | rich |
| Sparks and particles | none | lots |
| Band on stage | off | full |
| Crowd | off | huge |
| Landscapes and rides | off | on |
| Scenes and visualizers | off | on |
| Changes between pictures | a simple fade | all of them |
| Camera moves | off | on |
| The show behind the menu | off, everything rests while the menu is open | on |
| Game road | simple | full |

The first two cost the most. Change them first when it stutters.

**Show the frame rate** puts a small number into the corner.

### K-pop

| Setting | Choices | What it does |
|---|---|---|
| Concept | Auto, or one of 13 | Colors, pictures, letters and outfits: fresh, girl crush, cyber, royal, Y2K, street, dreamy, school days, city lights, summer, noir, festival, ballad |
| Dance group | On, off | In breaks, behind games and for the last pose. *Off* shows the band instead |
| Light sticks in the crowd | On, off | |
| Fan chant | On, off | The crowd calls the name and the title in the breaks |
| Korean as it sounds | On, off | |
| K-pop look for every song | Off, on | |

**Play the K-pop demo** shows all of it with a song that was made for it.

### Sound

| Setting | What it does |
|---|---|
| Stop the music | After this song, or in 15 minutes up to 2 hours. Good for the evening |
| Listen to the music | Beats, drops, the band, the games and Auto sync need it. Only the sound that is playing is used, never the microphone |
| Auto sync | Listens to the singing and puts every line where it belongs |
| What it hears now | The instruments and the beat, right at this moment. Good to see whether anything arrives |

*Sound arrives later*, for wireless headphones, is on the page **Now playing**.

### Window

| Setting | What it does |
|---|---|
| Full screen | |
| Small window in a corner | |
| Words over other apps | On Android: when you leave the app while a song plays, the show stays in a small window |
| Stay on top of other windows | Not on Wayland, where no program may do that by itself |
| Display | Moves to the next one, when there are several |
| Keep the screen on | When plugged in, always, off. While a song plays and the show can be seen, the screen does not go dark |
| Gestures in the show | On phones and tablets: [what fingers can do](#with-your-fingers) |
| Feel it | On phones: a short buzz when you hit, cut or catch something |
| Lean to steer | On phones: in Night ride the bike follows the phone |
| Open when music starts | |
| Open when I log in | |
| Save what you see | A picture of the show. On a Mac also a clip with sound |

What the system does not allow is not shown.

### Data

| Button | What it does |
|---|---|
| Save to a file | Settings, scores, timings, songs and mods in one file. Your accounts for music are not in it |
| Choose the file | Brings all of it back, here or on another computer. You can also drop the file onto the window |
| Count what I hear | For *Your music in numbers* and *A year of music* on the page Songs. **Start from zero** deletes it |
| Clear the list | The songs on the home screen |
| Bring them back | Everything that you have left out under **Styles** |
| Back to the start | All settings. Scores, saved timings, songs and mods stay |

### About

The version, what is new in it, and the way to report a problem. When there is a newer version, **Update** [gets and installs it](#new-versions).

| Look for new versions | |
|---|---|
| Off | never asks GitHub |
| Tell me | looks once a day, and you decide |
| By themselves | installs them while nothing plays and nobody uses the app. Only there where no password is needed |

### Where all of this is kept

| System | Folder |
|---|---|
| macOS | `~/Library/Application Support/LyricsApp`, and the settings in `~/Library/WebKit/app.lyrics.show` |
| Windows | `%LOCALAPPDATA%\Lyrics` |
| Linux | `~/.local/share/lyrics` |
| Android | in the app. Uninstalling it deletes everything, so use **Save to a file** first |

Mods and songs are ordinary folders in there. To take everything along to another computer with the same system, quit Lyrics on both and copy what the table names.

---

## Games

Every game is made from the song that plays: its words, its beat, its instruments. There is no list of songs to choose from, because every song works. While you play, everything that shakes, flashes or gets in the way is left out.

![The page Games](pictures/games.jpg)

### Start one

1. Play a song in your player.
2. Press `G`, or open **Menu**, **Games**.
3. Choose a game. Its card has the level, the extras and the goals for this song.
4. Press **Play**.
5. `Esc` leaves the game. The song goes on.

Two things have to be on for the notes to fit: **Listen to the music** and **Auto sync**, both under Settings, Sound. The first time a song plays, Lyrics listens along and makes the notes while you play. The next time all of them are there from the start. The same song always gets the same notes.

| Game | What you do | Needs music |
|---|---|---|
| [Hit the beat](#hit-the-beat) | press five lanes in time, alone or with up to four people | yes |
| [Cut the words](#cut-the-words) | cut every word when it is sung | yes |
| [Night ride](#night-ride) | ride a motorbike through the words | yes |
| [Word tower](#word-tower) | let go of every word in time, and build | yes |
| [Orbit](#orbit) | catch the words around a record | yes |
| [Type along](#type-along) | type the words before they are sung | yes |
| [Fill the gaps](#fill-the-gaps) | put missing words back | yes |
| [Name that song](#name-that-song) | say which song it is | no |
| [Finish the lyric](#finish-the-lyric) | shout the missing word, at a party | yes |

No music at hand? The demo song on the home screen has notes for every game.

**Effects** on the same page decides how calm it is while you play. *Calm in games* leaves out what shakes, flashes or turns the picture. *Always calm* does that in the show, too. It is meant for everybody whom flashes bother.

### Levels, goals and the challenge of the day

Everything you play adds to one **level**, from *Listener* to *Legend*. It is at the top of the page Games.

- **Three goals** for every song in every action game, for example *A combo of 50* or *Never hit anything*. The same song always has the same goals. They are on the card of the game, and each one is worth points for your level.
- **The challenge of the day** is one task with any song. Do it on several days in a row and it is worth more every time.

Cut the words, Night ride, Word tower, Orbit and Type along share some rules:

| | |
|---|---|
| Combo | eight in a row add one to the multiplier, up to 8× |
| Fever | a long combo fills the bar. Then everything counts double for a while |
| Extras | catch them like a word: double points, a shield against the next mistake, a magnet, energy |
| Your best run | a small line shows how far you are ahead of it, or behind |
| Faster | everything comes quicker, 25% more points |
| One life | the first mistake ends it, 50% more points |

On Easy the energy never runs out.

### Hit the beat

Notes roll towards you on a road with five lanes. Press the key of a lane when its note crosses the line. Hold the long ones until they end.

![Hit the beat](pictures/beat.jpg)

#### Learn it

1. Open **Hit the beat** and press **New here? Learn to play**.
2. Do the lessons from top to bottom. They have a beat of their own and take a minute each: the first notes, all the lanes, hold it, two at once, overdrive, twice as fast, off the beat, bursts.
3. Do the last one, **Set my timing**: tap along with the clicks. It finds out how late your screen, your ears and your keys are.
4. Play a song on **Easy**. When you hit nearly everything, go one level up.

Still too much? On the page **Learn** you can play with three or four lanes, let any key count, or let the app hold the long notes.

#### Controls

| | Keyboard | Controller |
|---|---|---|
| The five lanes | `D` `F` `J` `K` `L` | `←` `→` and the left, top and right button |
| Overdrive | `Space` | the right trigger |
| Pause | `P` | the menu button |
| Start over | hold `R` | hold the view button |
| Notes faster or slower | `+` `-` | |
| Level, before the start | `↑` `↓` | |

To change them:

1. Open **Settings, skins and more**, **Controls**.
2. Press the box of the lane you want to change.
3. Press the key or the button it should be. If that was taken, the two swap.

There are ready-made keys (`D F J K L`, `A S D F G`, `1 2 3 4 5`) and three layouts for controllers: *Buttons*, *Shoulders* and *Guitar*, for a plastic guitar from another game. With **Guitar strum** you hold the lanes and strum to play them.

#### On a phone

The road is as wide as the screen, upright or sideways.

- **Tap the lanes** with your thumbs, or with all fingers. Anywhere near the row of pads counts.
- **Hold** the long notes. Slide to the next lane, and it plays as well.
- **Overdrive:** tap the big circle when it glows.
- Three lanes are easier on a small screen: Settings of the game, **Lanes**.

#### Levels and parts

| Level | How it feels |
|---|---|
| Easy | the main beats, one at a time |
| Medium | twice as fast, now and then two at once |
| Hard | quick notes and many doubles |
| Expert | bursts of fast notes, with room to breathe in between |
| Expert+ | everything the song has |
| My level | your own, made with five sliders under **Challenge** |

**Follows me** (Learn, Level) goes up when you hit nearly everything, and down when you don't.

You can play the whole mix, or only the vocals, the drums, the bass or the lead.

#### Points

| Hit | Points |
|---|---|
| Perfect | 100 |
| Great | 75 |
| Good | 50 |

- **Streaks** multiply: 2× after 10 notes in a row, 3× after 20, 4× after 30.
- **Overdrive** doubles everything. Hit every note of a glowing stretch and a quarter of the bar fills up. From a quarter on you can start it.
- **Stars** come from your points, up to five. Above that they are gold.
- **Medals**: 32 of them, from the first song to a full combo on Expert+. They are on the page **You**.

#### Harder, and more points

| Setting under Challenge | What it does | Points |
|---|---|---|
| Judging | how close to the beat a hit has to be: relaxed, normal, strict, razor | -15%, 0, +8%, +20% |
| Wrong presses | break the streak, so no more mashing | +10% |
| Notes | fade out early, or appear late | +6% |
| Cover the road | hides the far end, from 30% on | +4% |
| On the way | notes that drift, switch lanes, grow or blink before they arrive. They always end up in their lane | +5% |
| Lanes | mirrored, or shuffled every time | |
| The song ends | never, when the crowd leaves, or on the first miss | |
| Goal | beat my best, 90%, 95%, full combo, five stars. When it is missed, the song can start over by itself | |

#### Practice

1. Open **Challenge** and set **Practice** to 4, 8 or 16 bars. The bars you just heard play over and over, without a score.
2. Or press a part of the **Song map** at the right edge.
3. Are the notes too close together to read? Raise **Speed**, or press `+` while you play. The song stays as fast as it is, only the notes are further apart.
4. After a song, **Practise the hardest part** jumps to where most went wrong.

**Watch how it is played** lets the app play.

#### Looks

![A 3D skin: cubes, a city and a road with neon lines](pictures/beat-3d.jpg)

Open **Settings, skins and more**, **Skins**. The road next to it shows every choice right away.

| Part | What is in it |
|---|---|
| Skins | 49 finished ones. **Surprise me** picks one, **Mix everything** throws the dice for every part. *Every song* gives you a new skin with every song |
| 3D | notes with a body, how they turn, where the road goes, where you look from, what stands beside the road, and 3D glasses |
| Notes | 25 flat shapes, 6 kinds of tails for long notes, the size, and words on the notes |
| Road | 22 roads, 6 kinds of pads, width, slope, height and darkness |
| Colors | 32 sets, and your own |
| Hits | 16 kinds of hits, what a long streak does to the road, and a sound for every hit |
| Screen | 17 letterings, and what else is on the screen |
| Saved | eight looks of your own. **Copy this look** turns yours into a short text for a friend |

**In three dimensions**

- **Notes with a body:** cubes, dice, cut gems, crystals, pyramids, balls, donuts, stars, hearts, drums, coins, rockets, rubber ducks, cats, planets and speakers. The ring on the road shows where they stand, so they are as easy to time as flat ones.
- **The road** can run in long bends, hairpins, hills, like a roller coaster or a corkscrew, or float. At the pads it always stays put. **How far** makes it gentle or wild.
- **You look from** the usual place, low, from above, from the left or the right, or drift from side to side.
- **Beside the road** there is room for a city, pillars of light, arches, a tunnel, speaker towers, crystals, dancing blocks, a forest, outer space or candy canes. They move with the beat.
- **3D glasses:** with paper glasses that have a red and a cyan side, the road and the notes stand out of the screen. This draws everything twice.

A [mod](#skins-for-hit-the-beat) can add more skins. On a slow computer straight roads with nothing beside them are the lightest.

#### Themes for the words

For parts of a song the words show up inside a little world: a jukebox, a newspaper, a treasure map. In this game it plays on a screen above the road. **Themes** in the panel at the left switches them on and off, and so does `T` while you play.

#### Together

![Four players side by side](pictures/together.jpg)

1. Press **Play together**.
2. Everybody presses a button on a controller of their own, or a key. Up to four can play.
3. Pick a name, a level, a part and a look with the arrows, and press the button for *ready*.
4. Pick the way to play, and start.

| | |
|---|---|
| Versus | everybody for themselves. The highest score wins |
| Together | one band, one score. Overdrives that start at the same moment count more |
| Battle | overdrive throws something at the others: fog on their road, tiny notes, a shaking stage |

Two people can share a keyboard: the left one has `A` `S` `D` `F` `G`, the right one `H` `J` `K` `L` and the key next to it. Everybody has a level of their own, so a child and a pro can play the same song. The computer fills in when somebody is missing.

#### Several people, one after the other

Under **You** up to six people can have a name each, with their own keys, skins, scores and medals. **Take turns** hands over after every song.

### Cut the words

![A word is cut in two](pictures/cut-the-words.jpg)

Every word flies up right when it is sung and hangs in the air for a moment.

1. Cut it with the mouse, a finger, the arrow keys or a stick, right when it is sung.
2. Leave the bombs alone. There are none on Easy.
3. Cut several in one move for *Triple cut* and more.

| | |
|---|---|
| Right on time | 160 points, less when it is early or late |
| Important words | count double |
| In the chorus | everything counts double |
| Hard words | have a thick rim and need two cuts |

Missed words and bombs cost energy, hits bring it back.

### Night ride

![Night ride](pictures/night-ride.jpg)

A fast bike, three lanes, and the words stand on the road exactly where they are sung.

| | Keyboard | Controller |
|---|---|---|
| Change the lane | `←` `→` | stick or cross |
| Jump over a barrier | `↑` | up |
| Duck under a beam | `↓` | down |

The mouse and swipes on a touch screen work as well. A word is worth 100 points, a note 25, a barrier that you got past 60. Important words and the chorus count double. Riding into something costs a fifth of your energy and the combo.

- **Ramps** throw you into the air. Up there a row of notes is waiting.
- **Close calls:** change the lane at the last moment, and it is worth extra.

### Word tower

![Word tower](pictures/word-tower.jpg)

Every word swings in on a crane. Let go of it right when it is sung.

1. Press `Space`, click, tap, or press any button of a controller.
2. What sticks out breaks off, and the next floor has less room. Right on time, nothing breaks off.
3. Several perfect floors in a row make the tower wider again.

The higher you build, the more a floor is worth. The town gets small below you, then come the clouds, and then the stars.

### Orbit

![Orbit](pictures/orbit.jpg)

A record turns in the middle, and the words fly at it from every side. Turn the shield to where the next one comes from.

| | |
|---|---|
| Turn | the mouse, a finger, `←` `→`, or a stick |
| On the beat | press `Space`, click or press a button in the moment a word arrives: more points |
| Stones | let them pass. They cost energy when they hit the shield |

### Type along

![Type along](pictures/type-along.jpg)

The words fall towards a line, and each one has to be typed before it is sung.

1. Begin with any word you see. The one that is due first has its letters on the keys below.
2. Capital letters, accents and signs do not matter: `Don't` is `dont`, and `Café` is `cafe`. Korean is typed the way it sounds, and it stands above the word.
3. `Space` makes a break, because `P` is a letter here.

| | |
|---|---|
| No wrong key in a word | 30% more points |
| Done with time to spare | 20% more points |
| Important words | are yellow and count half as much again |
| The magnet | writes the rest of a word after two letters |

**With a finger or a controller** you pick the next letter out of four, and fewer words come. On a controller the cross does it.

The level decides how fast you have to be. Songs in Chinese, Japanese or Thai cannot be typed letter by letter, so the game says so and waits for another one.

### The look of these games

*Cut the words*, *Night ride*, *Word tower*, *Orbit* and *Type along* share two choices on their page: **Colors**, from the song or any set of Hit the beat, and **Things to collect**, golden notes or something with a body, like coins or ducks.

### Fill the gaps

Words go missing from the song that plays. Put them back before they are sung.

1. Choose **Pick the word** (one of four) or **Type it** (more points).
2. Answer with `1` `2` `3` `4`, with `D` `F` `J` `K`, the mouse, or the four buttons of a controller.
3. Stuck? `H` takes two answers away, `Tab` shows the first letter. The word then counts half.

The faster, the more points. Four in a row add one to the multiplier, up to 4×. After five in a row it gets harder, up to level 6.

- **Golden words:** every sixth gap counts three times as much.
- **Safety net:** eight in a row earn one. Your next mistake then keeps the streak.
- **Three lives**, on the card of the game: the third mistake ends the round, and all points count half as much again.

At the end you see the words that you missed.

### Name that song

Lines of a song appear one by one, and you say which song it is. It needs no music.

1. Pick a mix, or type one or more artists with commas between them. There is also a round with the songs that you have heard lately.
2. Answer as soon as you know it: a round begins at 1,000 points and loses some every second.
3. After ten songs you see your score, and can look them up.

Three right answers in a row count half as much again, five count double. You have three jokers, each of them once: `H` takes two answers away, `N` shows another line, `T` gives you ten more seconds.

**One minute:** as many songs as you can. A right answer gives two seconds back, a wrong one takes four.

### Finish the lyric

For parties: now and then a word is missing, and the room shouts it. No points, no keys. Switch it on at the bottom of the page Games.

### Notes of your own

The notes of every song can be made by hand, and sent to friends in one file, with your score to beat. [Step by step](#make-your-own-notes)

### Your own game

A mod can add a whole game with about 40 lines of code. Score, combo, best scores, keys and controllers are taken care of. [How that works](#a-game)

### When something is not right

| | |
|---|---|
| All hits say *late* or *early* | do the lesson **Set my timing**, or move **Timing** under **Feel** |
| The notes don't fit the song | let it play once from the start to the end, with **Listen to the music** on |
| The controller does nothing | press one of its buttons first. [More](#a-controller-does-not-react) |
| It stutters | Settings, Graphics, one level lower, or **Game road** on *Simple* |

---

## Songs and mods for others: .lyrpack

A `.lyrpack` is one file with everything that belongs to a song, a mod, a skin or a look. Whoever opens it gets exactly the same.

### Make your own notes

Hit the beat makes its notes from what it hears. You can make better ones by hand.

![Making notes for a song](pictures/maker.jpg)

1. Play the song once from the start to the end, so that Lyrics knows its beat.
2. Open **Menu**, **Songs**, and press **Make my own notes**.
3. Pick a level at the top. Each level has notes of its own. A level without any is made from the next harder one.
4. Begin in one of three ways:
   - **Suggest notes** puts in the ones that the app would make. Then change what you don't like.
   - **Record**: play along on `D` `F` `J` `K` `L` while the song runs. Hold a key for a long note.
   - Click on the road to put a note. Pull it up to make it long. Click it again to take it away.
5. Do they sit beside the beat? Pick **Beats**, **Halves**, **Quarters**, **Eighths** or **Triplets**, and they snap to it. **Tap it** and **Beat 1 is here** put the beat itself right.
6. **Copy to** takes the notes over to another level. Leave a few out for an easier one.
7. Press **Try it**, and play them.
8. Press **Save**. From now on they count whenever this song plays.

`Space` plays and stops, `Ctrl Z` takes a step back. **Edit my notes** on the page Songs opens them again. When you would rather have the ones of the app: **Notes made by people**, **Use the ones of the app**.

### Keep a look for a song

1. Pick everything the way it should be: background, lettering, theme, colors.
2. Open **Songs** and press **Keep this look**.

The song looks like this from now on, and goes back to Auto when it is over.

### Send one

1. **A song**: play it, open **Songs** and press **Share this song**. **A mod**: open **Mods** and press **Share** on its card.
2. For a song, tick what goes along: the notes, the look, the words with their timing, your score to beat, and the sound if it is a file of your own.
3. Press **Make the file**. It lands in your downloads.
4. Send it the way you send any file.

### Open one

1. Double-click the file. Or drop it onto the window, or press **Add a song from a friend** on the page Songs. On an Android phone with the browser version it is **Share**, then Lyrics.
2. Look at what is in it. If there is code in it, the app asks whether you trust the person who made it.
3. Press **Add and play**.
4. Lyrics opens the song in your player, when it knows where it is. Otherwise pick the song there yourself. Its notes are ready.

A song from a pack plays exactly as it was made. When the pack has the sound in it, the app plays that. Otherwise it opens the song in your player: the pack knows its name, its artist, how long it is, and a link if there was one.

Another store or a video can have a version that starts a little earlier or later. The app hears that: it compares the notes with the sound and moves them to where they belong, usually after half a minute, or right away when it knows the song. **Notes of this song** on the page Songs shows how far they moved, and you can move them yourself.

### What is in the file

It is an ordinary zip file. Rename it to `.zip` and you can look inside:

```
pack.json              what it is and who made it
mod.json               the same file every mod has
songs/my-song/
  song.json            title, artist, links, look
  map.txt              the notes, one per line
  words.lrc            the words and when they are sung
  cover.jpg
  song.mp3             only when the sound travels along
```

`pack.json`:

```
{
  "format": 1,
  "kind": "song",            // "song", "mod" or "look"
  "name": "Paper Rocket",
  "by": "Kim",
  "app": "Lyrics 7.4",
  "made": "2026-12-26"
}
```

`song.json` and `map.txt` are explained in [MODDING.md](#songs-with-your-own-notes-and-look). A song can also carry a score to beat:

```
"best": { "by": "Kim", "score": 184200, "level": "Expert", "part": "Song" }
```

### Words of your own

When no library has the words of a song, or when you wrote it yourself, play it, open **Now playing** and press **Choose a file** next to **Words of your own**. That is all for your own device.

To send the words along with a song:

1. Play the song, open **Songs**, and press **Keep this look**. That makes a folder for the song.
2. Open **Mods**, **Open the folder**, and find the one with the name of the song.
3. Put a text file named `words.lrc` into it. One line for each line of the song. Times are welcome, but not needed: Auto sync finds them.
4. Write `"words": "words.lrc"` into its `song.json`.

```
[00:12.50]The first line
[00:16.20]The second line
```

### Make one by hand

1. Zip the folder of a mod, so that `mod.json` is at the top or in one folder.
2. Name the file something that ends in `.lyrpack`.

`pack.json` may be missing.

### For programs

- Text files are UTF-8. JSON may have notes behind `//`, commas at the end of a list, and names without quotes.
- Files are stored or packed with the normal zip method (deflate).
- Only files that a mod can have are taken over: pictures, films, sounds, fonts, texts, `js`, `css` and `glsl`. Names with `..` in them, hidden files and everything else are left out.
- Newer versions may add names. A program that reads packs should skip what it does not know.

Songs belong to the people who made them. Send the sound of a song only when it is yours to give.

---

## Make your own mod

A mod changes how Lyrics looks, sounds or plays. It is a folder with a few files in it, and you can make one inside the app.

### Your first mod in two minutes

1. Open the menu and go to **Mods**, then press **Make a mod**.
2. Pick what it should change and press **Make it**. You get a small working example of each thing, with every step explained.
3. Change something and press **Save and run**. The show changes right away.
4. **See it** closes the menu so that you can look. A button at the top brings you back.
5. When you like it, press **Share**. Your friend gets one file and opens it with a double click.

![The editor for mods](pictures/mods.jpg)

### The same with your own editor

1. Open **Mods** and press **Open the folder**. On Linux it is `~/.local/share/lyrics/Mods`, on Windows `%LOCALAPPDATA%\Lyrics\Mods`, on a Mac `~/Library/Application Support/LyricsApp/Mods`.
2. Make a folder in it, for example `pizza-night`.
3. Make a file `mod.json` in that folder, with the text from the next part.
4. Put a picture named `pizza.png` next to it.
5. Go back to Lyrics. The mod is on the page **Mods**. If it is off, switch it on.
6. Play a song about pizza. Or press `Enter` in the show, type *pizza*, and press `Enter` again.

From now on the app notices whenever you save one of the files. A mistake is shown on the page Mods, with its file and its line.

### What is in the folder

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

#### Where something fits

Backgrounds, letterings, entrances, transitions and themes are used by the show itself when they fit the song. You can say when that is:

| Name | What it means |
|---|---|
| `moods` | `"hyper party"`, `"melancholy dreamy"` and so on. The names are the ones under Settings, Mood |
| `genres` | `"pop hiphop kpop edm rock metal rnb country jazz classical latin indie"` |
| `energy` | `[0.5, 1]` means only when a lot is going on. 0 is quiet, 1 is wild |
| `how` | `"always"`, `"often"`, `"sometimes"`, or `"never"`: then it only shows up when somebody picks it |
| `only` | Like moods, but it never shows up anywhere else |

### Backgrounds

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

### Letters and colors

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

### Words that set something off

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

### Effects with a name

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

### Rides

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

### A picture of the sound

```
"visualizers": [{ "name": "City lights", "file": "city-lights.js", "genres": "edm synth", "how": "often" }]
```

The file hands back `{ draw(g, t) { ... } }`. `t.bands` has 28 numbers from 0 to 1, from the bass to the cymbals. Everything else is the same as for a background. It comes in choruses that it fits, or always when somebody picks it under Settings, Graphics.

### Somebody for the band

```
"musicians": [
  { "name": "Triangle", "file": "triangle.js", "genres": "classic kids" },
  { "name": "Robot at the piano", "instead": "piano", "picture": "robot.png" }
]
```

With `instead` somebody who is there already gets another look. Without it a new instrument joins the music in `genres`. Everything is measured in people: somebody who stands on the stage is 1 high, the feet are at 0, 0, and up is minus. A picture bounces with the beat by itself. A file with code can do more: `play(e)` says how the person stands and draws what is `behind`, `between` and in `front`, and `draw(g, e)` draws all of it without a person. The template has an example with every name.

### Kinds of music and moods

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

### Another language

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

### Leave something out

```
"without": { "backgrounds": "Tunnel, Lava", "themes": "Receipt", "rides": "Surf", "words": "gold money" }
```

These things do not show up by themselves while the mod is on. `words` in this list set nothing off. The other names are `letterings`, `entrances` and `exits`.

### How one line turns into the next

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

### A world for the words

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

### Songs with your own notes and look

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

### Skins for Hit the beat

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

### Settings that come with the mod

```
"settings": { "lettering": "Gummy", "transitions": "Curtain", "size": 110 }
```

They count while the mod is on, as long as nobody has picked something else.

### Code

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

#### A game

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

#### A show for one song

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

#### A player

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

#### A place for words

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

#### Change anything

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

### Share it

**Share** makes one file that ends in `.lyrpack`. Others open it with a double click, drop it onto the window, or press **Add a mod**. Before anything is added they see what is in it.

A `.lyrpack` is an ordinary zip file. If you rename it to `.zip` you can look inside, and if you zip the folder of a mod and rename it, that works as well.

### When something does not work

- Look at the page **Mods**. Mistakes are listed there with file and line, and **Show me** jumps to the place.
- Nothing happens and there is no mistake? Set `"how": "always"`, or pick the thing yourself under Styles.
- A background is black: a shader has a mistake in it. The message says in which line.
- Code that fails again and again is left out until you save the mod the next time. The show goes on in any case.

### What is safe

A mod without code can only add pictures, styles, sounds, words and songs. A mod **with** code can change everything inside of Lyrics and can use the internet, so the app asks before it runs code from somebody else, and asks again when that code has changed. Code of a mod is kept away from your files and programs, and from the part of the app that talks to the computer. Still, only add code from people you trust.

---

## Everything a mod can use

This is the complete list. [Make your own mod](#make-your-own-mod) explains the same things one after the other, with examples. All names of backgrounds, letterings, effects and so on are in [the lists of names](#lists-of-names), and all parts of the app that `Lyrics.change` can reach are in [the list of parts](#parts-of-the-app).

### mod.json

| Name | What it holds |
|---|---|
| `name`, `author` (or `by`), `version`, `about` | what the page Mods shows |
| `needs` | the oldest version of Lyrics that it works with, such as `"7.1"` |
| `settings` | settings that count while the mod is on: `{ "mood": "Party", "size": 110 }` |
| `options` | choices on the page of the mod: `key`, `name`, `choices` or `min` and `max`, `value`, `about` |
| `without` | things that the app leaves out: `backgrounds`, `letterings`, `entrances`, `exits`, `themes`, `rides`, `words` |
| `style` | a `.css` file for the whole app |
| `code` | a `.js` file, or a list of them |

These hold a list of things. Fields that nearly all of them know: `name`, `genres`, `moods`, `energy`, `how` and `only` ([where something fits](#where-something-fits)).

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

### Lyrics

In a mod, `Lyrics` is all you need. In the tools of the browser it is not there: it belongs to one mod, and everything it adds goes away with the mod.

#### Know

| Name | What it is |
|---|---|
| `Lyrics.now` | this moment, see below |
| `Lyrics.version` | the version of the app |
| `Lyrics.mod` | what stands in your `mod.json` |
| `Lyrics.show` | the show itself, with everything it knows. This can change with new versions |
| `Lyrics.choices("mood")` | all names for a setting |

`Lyrics.now` has `song` (`title`, `artist`, `cover`, `length`), `time`, `playing`, `bpm`, `beat`, `line`, `lines` (all lines with `text`, `start` and `words`), `mood`, `genre`, `energy`, `chorus`, `colors`, `instruments`, `game` and `settings`.

#### Hear

| Name | What it does |
|---|---|
| `Lyrics.on(event, f)` | calls `f` when something happens |
| `Lyrics.every(seconds, f)` | calls `f` again and again |
| `Lyrics.after(seconds, f)` | calls `f` once, later |

Events: `song`, `section`, `line`, `word`, `beat`, `drop`, `mood`, `genre`, `instruments`, `play`, `pause`, `seek`, `setting`, `game`, `hit`, `miss` and `frame`. [What each one brings along](#code).

#### Do

| Name | What it does |
|---|---|
| `Lyrics.say(text, seconds)` | shows a short message |
| `Lyrics.set({ name: value })` | changes settings |
| `Lyrics.fire(name, element)` | sets off an effect, at a word if you give one |
| `Lyrics.shake(strength)` | shakes the picture, from 0 to 1 |
| `Lyrics.flash(strength)` | lights it up |
| `Lyrics.play(file, { volume })` | plays a sound of the mod |
| `Lyrics.player` | `toggle()`, `next()`, `previous()`, `seek(second)` |

#### Add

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

#### Keep

| Name | What it does |
|---|---|
| `Lyrics.save(name, value)`, `Lyrics.load(name, otherwise)` | remembers something for the next time |
| `Lyrics.option(key)` | what somebody has chosen on the page of the mod |
| `Lyrics.file(name)` | the address of a file in the mod |
| `Lyrics.text(name)` | the text of a file in the mod |

#### Help with drawing

| Name | What it does |
|---|---|
| `Lyrics.element("div.box", { title: "Hi" }, "text")` | an element for the page |
| `Lyrics.random(seed)` | a number from 0 to 1, always the same for the same seed |
| `Lyrics.mix(a, b, k)` | from `a` to `b` |
| `Lyrics.clamp(v, a, b)` | keeps `v` between `a` and `b` |
| `Lyrics.ease.in(k)`, `Lyrics.ease.out(k)`, `Lyrics.ease.back(k)` | softer ways from 0 to 1 |

#### Change

| Name | What it does |
|---|---|
| `Lyrics.parts` | every part of the app, by its name in the source |
| `Lyrics.change("Name.field", value or f(old))` | puts something else in its place |
| `Lyrics.wrap("name", f(old, ...))` | puts something around a function |

### t: what drawings know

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

### Shaders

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

### stage: what themes work with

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

### G: what games work with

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

---

## Lists of names

These are the names that settings, mods and songs use. They are the same ones that you see in the menu, and it does not matter how you write them: `Lava lamp`, `lava lamp` and `lavalamp` are the same. Mods can add more.

The lists are taken from the app by `tools/names.py`.

### Backgrounds

`background` in settings, songs and `without`.

Auto, Tunnel, Liquid, Sunset, Warp, Kaleido, Galaxy, Lava lamp, City, Rainy, Clouds, Neon road, Laser hall, Hex tunnel, Circuit, Spectrum wall, Light leaks, Liquid chrome, Broken signal, Old screen, Hologram foil, Toxic slime, Strobe room, Brick wall, Night city, Smoke and lights, Black and gold, Flashbulbs, Fast lane, Neon signs, Embers, Molten rock, Thunderhead, Halftone poster, Scratched film, Stage lights, Speaker stack, Comic burst, Confetti, Mirror ball, Candy waves, Kaleido bloom, Glass bubbles, Glitter, 8-bit sky, Fiesta lights, Golden hour, Cabin light, Open sky, Rain on glass, Spinning vinyl, Velvet curtain, Noir blinds, Lantern night, Silk lines, Northern lights, Deep water, Nebula, Paper cut, Watercolor, Ink in water, Newsprint, Pencil sketch, Blueprint, Chalkboard, Stained glass, Contour lines, Tile mosaic, Palm shade, Folded paper, Harp strings, Cherry blossom, Snowy night, Desert dunes, Cathedral light, Misty peaks, Clockwork, Night jungle, Heart lights, Star warp, Low fog, Soft bokeh, Sun rays, Comeback stage, Light stick ocean, Neon alley, Hanok night, Dancheong, Rainbow bridge, Photocard foil, Glitter rush, Color set, Light frames, Chrome hearts, Y2K stars, Cotton sky, Black roses, Butterflies, Laser cage, Pool party, Finale, Rainbow sleeves, City hill, Halftone pop, Checker dream, Color smoke, Crystal hall, Moon gate, Sticker wall, Checkered parlor

### Letterings

`lettering`.

Auto, Neon, Chrome, Fire, Rainbow, 3D, Holo, Clean, Gold, Ice, Ink, Outline, Pastel, Elegant, Marker, Western, Blackletter, Stencil, Graffiti, Disco, Deco, Script, Typewriter, Sci-fi, Groovy, Cinema, Poster, Folk hand, Modern, Luxe, Terminal, Comic, Bubblegum, Pixel, Classic, Handwritten, Broken, Member colors, Photocard foil, Jelly, Sticker, LED wall, Glitter, Comeback, Liquid chrome, Soft light, Reel captions, Boxed captions, Yellow pop

### How words come in

`entrance`.

Auto, Slam, Flip, Scatter, Stretch, Spin, Drop, Glitch, Swing, Blur, Type, Rise, Fold, Unfold, Swipe, Ink, Snap, Drift, Bubble, Tumble, Flicker, Tracking, Typer, Zoom in, Skate, Stamp, Orbit, Smoke, Wave

### How they move while they stand

`motion`.

Auto, Still, Wave, Bounce, Jitter, Float, Breathe, Sway, Pulse, Shiver, Buzz, Tide

### How they leave

`exit`.

Auto, Zoom, Explode, Fall, Melt, Rise away, Sink, Swipe left, Swipe right, Blur out, Fold away, Shrink, Cut, Dust, Curtain, Drift apart, Stomp

### One line into the next

`transitions`. The first ones say how often.

Often, Now and then, Every line, Off, Swipe up, Whip pan, Punch in, Snap back, Spin cut, Flash cut, Shake cut, Slice, Smear, Glitch cut, Card flip, Photo stack, Soft swipe, Cross blur

### Themes for the words

`theme`.

Auto, Texting, Code, Letter, Breaking news, Adventure game, Movie, Cork board, Livestream, Typewriter, Departure board, Front page, Comic book, Neon sign, Karaoke room, End credits, Scrapbook, Home video, Posts, Search, Receipt, Chalkboard, Graffiti wall, Poster wall, Old computer, Jump and run, Metro map, Foggy window, Card section, Old television, Mixtape, Museum, Theater, Bus sign, Postcard, Treasure map, Building plan, Recipe, Ticket, Crossword, Skywriting, Beach, Paper lanterns, Space, Sheet music, Fridge magnets, Cross stitch, Magazine, Jukebox, Pizza parlor, Talking board, Dead channel, Missing posters, Kitchen shutter, Reels

### Rides

`ride`.

Auto, Stairs, Road trip, Skywriter, Night train, Balloons, Comet, Sleigh, Witch, Rollercoaster, Surf, Street race, Night rider, Lowrider, Graffiti train, Helicopter, Pickup truck, On horseback, Night sail, Starship, Dragon flight, Skateboard, Sky whale, Paper boat, Scooter for two, Fighter jet, Tour bus, Scooter

### Colors

`colors`.

Auto, Vapor, Toxic, Dusk, Ice, Mono, My hue, Album only, Candy, Gold, Forest, Ocean, Ember, Noir

### Moods

`mood`, and `moods` when something should fit a mood.

Auto, Hyper, Melancholy, Dreamy, Romantic, Fierce, Chill, Nostalgic, Uplifting, Christmas, Halloween, Euphoric, Party, Anthem, Summer, Heartbreak, Lonely, Rainy Day, Ethereal, Cosmic, Sweet, Sensual, Dark, Storm, Lo-fi, Retro, Cozy Christmas, Eerie, Midnight Drive, Moody, Flex, Rage, Groove, Serene

### Kinds of music

`genre`.

Auto, Off, Hip-hop, R&B, Electronic, Bass music, Synthwave, Rock, Metal, Punk, Indie, Country, Folk, Jazz & blues, Soul & funk, Latin, Reggae & Afro, K-pop & J-pop, Pop, Classical & film, Lo-fi & ambient, Gospel & worship, Holiday, Kids, After closing

### Pictures of the sound

`visualizer`.

Auto, Off, Ring, Ridges, Ribbons, Orb

### Typefaces

`font`.

Auto, Condensed, Futura, System, Didot, Marker

For `genres` in a mod there are short names:

`hiphop` (Hip-hop), `rnb` (R&B), `edm` (Electronic), `bass` (Bass music), `synth` (Synthwave), `rock` (Rock), `metal` (Metal), `punk` (Punk), `indie` (Indie), `country` (Country), `folk` (Folk), `jazz` (Jazz & blues), `soul` (Soul & funk), `latin` (Latin), `reggae` (Reggae & Afro), `kpop` (K-pop & J-pop), `pop` (Pop), `classic` (Classical & film), `lofi` (Lo-fi & ambient), `gospel` (Gospel & worship), `holiday` (Holiday), `kids` (Kids), `haunt` (After closing)

### Other settings

| Name | Choices |
|---|---|
| `themes` | Often, Now and then, All the time, When the words ask for it, Never |
| `rides` | Mix, Lines only, Rides only |
| `band` | In breaks, Always, Off |
| `crowd` | Auto, Off, Always |
| `lights` | Auto, Off, Lasers, Equalizer, Spotlights, Orbit, Everything |
| `particles` | Auto, Off, Confetti, Hearts, Snow, Embers, Bubbles |
| `bars` | On, Off |
| `tape` | Off, VHS |
| `effects` | On, Off |
| `moves` | On, Off |
| `drops` | On, Off |
| `landscapes` | Auto, Styles, Landscapes |
| `graphics` | Auto, Ultra, Medium, Low, Potato, High, Extreme, Custom |
| `size` | a number from 50 to 170 |
| `impact` | a number from 0 to 200 |
| `speed` | a number from 10 to 300 |

### Effects

`effect` in the words of a mod, `effects` of a kind of music, and `Lyrics.fire("Confetti")`. The words next to an effect set it off in the show.

| Effect | Words |
|---|---|
| Amp | amp, amps, distortion, feedback, guitar, guitarra, guitars, loudest, riff, riffs |
| Anchor | anchor, anchors, barco, captain, harbor, marinero, pirate, pirates, sail, sailing, sailor, sailors, sails, ship, ships |
| Angel | angel, angels, halo, heaven, wings |
| Anvil | acero, anvil, blacksmith, forge, forged, hammer, hammers, hierro, iron, metal, steel |
| Arcade | arcade, joystick, nintendo, pixel, pixels, retro, videogame |
| Arm heart | saranghae, saranghaeyo |
| Balloon | balloon, balloons, carnival, circus, fair |
| Balloon animals | clown, clowns, juguete, juguetes, payaso, playtime, poodle, toy, toys |
| Banjo | acoustic, banjo, bluegrass, fiddle, jamboree, mandolin, porch, serenade, serenata, ukulele |
| Bass drop | bassline, basslines, dubstep, subwoofer, wobble, woofer |
| Bees | bee, bees, buzz, buzzing, hive, sting, stung |
| Bells | bell, bells, christmas, jingle, merry, mistletoe, reindeer, santa, sleigh, xmas |
| Bicycle | bicicleta, bicycle, bike, bikes, childhood, cycling, pedal, playground, skateboard |
| Big drum | janggu |
| Big wave |  |
| Bills | bank, bill, bills, broke, bucks, cheque, dollar, dollars, paid, pay, paycheck, payday, treasure, wealth, wealthy |
| Black hole | abyss, blackhole, gravity, nothingness, singularity, void, vortex, wormhole |
| Blocks | abc, alphabet, blocks, classroom, counting, escuela, homework, numbers, school, teacher |
| Blood | bite, bled, bleed, bleeding, blood, bloody, scar, scars, vampire, vampires, wound, wounds |
| Bloom |  |
| Boat | boat, boats, cruise, sail, sailing, ship, ships, yacht, yachts |
| Bolts | electric, electricity, electrify, shock, shocked, shocking, spark, sparks, static, volt, voltage, volts |
| Boom | bam, bang, boom, hit, kill, killing, pow, shot |
| Boombox | blasting, boombox, breakdance, funk, ghettoblaster, hiphop, mixtapes |
| Boots | boot, boots, botas, hoedown, honkytonk, linedance, spurs, stomp, stomping |
| Bright | bright, glow, light, lights, sun, sunshine |
| Bubble tea | americano, boba, espresso, latte, smoothie |
| Bubbles | bubble, bubbles, champagne, fizzy, pop, soda |
| Bullets | bullet, bullets, gangster, gun, guns, gunshot, pistol, shoot, shooting, shots, trigger |
| Burning heart |  |
| Butterflies |  |
| Butterfly | butterflies, butterfly |
| Buzzing phone |  |
| Cake | birth, birthday, cake, candle, candles |
| Camera | camera, cameras, flash, paparazzi, photo, photos, picture, pictures, pose, selfie |
| Campfire | bonfire, campfire, camping, firelight, fogata, hoguera, marshmallow, marshmallows, tent |
| Candles | candle, candlelight, flicker, flickering, romance, shrine, vela, velas |
| Candy | candy, cherry, lollipop, strawberry, sugar, sweetie |
| Candy cane | cookie, cookies, eggnog, gingerbread, peppermint, stocking, stockings |
| Car | audi, benz, bmw, car, cars, chevy, drive, driving, drove, ford, highway, honda, jeep, lexus, mercedes, nissan, ride, riding, tesla, toyota, wheels, whip |
| Cards | ace, bluff, card, cards, jack, joker, king, poker, queen, solitaire |
| Cassette | cassette, cassettes, mixtape, radio, stereo, tape, tapes, walkman |
| Cat nap | afternoon, catnap, cozycat, gato, lazily, lazy, purr, purring, siesta |
| Center stage | center, iconic, leader, legend, spotlight |
| Chain | bling, cuban, drip, dripping, iced, icy, medallion, necklace, pendant |
| Cheers | beer, bottle, bottles, cheers, drinks, drunk, liquor, tequila, tipsy, toast, vodka, whiskey, wine |
| Chess | bishop, checkmate, chess, jaque, knight, knights, opponent, pawn, pawns, rival, rivals, rook, strategy |
| Choir | aleluya, alleluia, amen, choir, chorale, gospel, hallelujah, hosanna, hymn, hymns |
| Cinema | action, director, film, hollywood, movie, movies, scene, screen, starring |
| Clapper | director, oscar, oscars, scene, scenes, screenplay, script |
| Classroom | class, classroom, diploma, graduation, homework, school, student, students, teacher |
| Claw machine | claw, doll, dolls, plushie, teddy |
| Clock | clock, clocks, countdown, hour, hourglass, hours, minute, minutes, tick, ticking, tock |
| Code | algorithm, bug, code, coder, coding, computer, error, hack, hacker, hacking, laptop, matrix, program, programmer, system, terminal |
| Coffee | cafe, caffeine, coffee, espresso, latte, mug, tea |
| Conductor | aria, conductor, crescendo, harmonies, harmony, maestro, overture |
| Confetti | confetti, congrats, congratulations, hooray, hurray, popper, woohoo, yay |
| Constellation | constellation, constellations, horoscope, stargazing, starlight, zodiac |
| Countdown | comeback, countdown |
| Crowd | applause, audience, clap, clapping, concert, crowd, crowds, everybody, fans, hands |
| Crown | crown, king, prince, princess, queen, royal, throne |
| Cupid | arrow, arrows, cupid, soulmate, valentine, valentines |
| Curtain | broadway, curtain, curtains, drama, opera, showtime, stage, telon, theater, theatre |
| Dance | body, dance, dancing, groove, move, party |
| Dance crew | choreo, choreography, dancer, dancers, performance |
| Dancers |  |
| Dice | bet, bets, betting, casino, chance, dice, gamble, gambler, gambling, jackpot, luck, lucky, vegas |
| Disco | boogie, club, clubs, dancefloor, disco, discoball, funky, groovy, mirrorball, nightclub |
| DNA | chemistry, dna, evolution, experiment, formula-x, genetics, molecule, science, scientist |
| Doom | annihilation, doom, endgame, extinction, ragnarok |
| Door | door, doors, gate, gates, key, keys, open, opened, opening, unlock, unlocked |
| Doves | bird, birds, dove, doves, free, freedom, libertad, paloma, palomas, peace, seagull, seagulls, sparrow, swallow |
| Downpour |  |
| Dragon | beast, demon, demons, devil, dragon, dragons, godzilla, hell, hellfire, inferno, satan |
| Dream | dream, dreaming, dreams, fantasy, sleep |
| Drift | burnout, dashboard, racecar, rims, skrt, tire, tires, wheels |
| Drum kit | bateria, beats, cymbal, drum, drummer, drumming, drums, drumstick, drumsticks, percussion, snare, tambor, tambores |
| Dumbbell | gym, heavy, lift, lifting, muscle, muscles, strength, stronger, sweat, workout |
| Echo | echo, echoes, echoing, reverb, voices |
| Equalizer | amplifier, decibel, decibels, rhythm, ritmo, sound, sounds, soundwave, soundwaves, treble |
| Error windows | bug, bugs, corrupt, corrupted, crash404, error, errors, hack, hacked, hacker, malfunction, virus |
| Explode | blast, blow-up, bomb, bombs, detonate, dynamite, explode, explodes, exploding, explosion, explosions, grenade, tnt |
| Eyes | blink, eye, eyes, stare, stares, staring, vision, watching |
| Falling code |  |
| Falling stars |  |
| Fan banner | fandom, together |
| Fan dance | elegance, hanbok, tradition, traditional |
| Finger heart | adorable, aegyo, cute, cutie, fingerheart |
| Fire | burn, burnin, burning, fire, flame, flames, heat, hot, lit |
| Fire and ice |  |
| Fireflies | fireflies, firefly, glowing, lantern, lanterns, twinkle, twinkling |
| Fireworks | celebrate, celebrating, celebration, festejo, fourth, fuegos, holiday, july, newyear |
| Fish | aquarium, dolphin, fish, fishes, mermaid, reef, swim, swimming |
| Flag | checkered, drift, drifting, finish, formula, nascar, nitro, race, raced, racer, turbo |
| Flame jets | blaze, blazing, burner, fireball, flamethrower, fuego, incendio, pyro |
| Flames |  |
| Flashes | celebrities, celebrity, fame, famous, flash, flashes, flashing, glam, glamour, paparazzi |
| Floating hearts |  |
| Flowers | bloom, blooming, blossom, flower, flowers, garden, petal, petals, rose, roses, spring |
| Flying notes |  |
| Fruit rain | apple, apples, banana, bananas, coconut, coconuts, fresa, fruit, fruits, grape, grapes, lemon, lemons, limon, mango, mangoes, orange, oranges, peach, peaches, pineapple, sandia, watermelon |
| Funny car | beep, beetle, bumper, clunker, golfcart, honk, honking, jalopy, minivan, scooter, tractor, van |
| Gemstone | carat, emerald, flawless, gem, karat, priceless, ruby, sapphire |
| Ghost | boo, ghost, ghosts, haunted, scary, spooky |
| Ghosts |  |
| Gift | gift, gifts, present, presents, wish, wishes |
| Glass | crack, cracked, cracks, crash, crashed, crashing, crystal, fragile, glass, smash, smashed |
| Glow sticks | fan, fandom, fluorescent, glowstick, glowsticks, lightstick, lightsticks, neon |
| Gold rain | fortune, gems, jewelry, jewels, loot, platinum |
| Guitar solo | cuerdas, fender, gibson, hendrix, shred, shredding, solo, string, strings, strum, strumming |
| Hair bow | ballerina, bow, bows, coquette, ribbon, ribbons |
| Handwriting | book, books, chapter, escribir, libro, novel, page, pages, pen, pencil, poem, poems, poet, poetry, stories, story, word, words, write, writes, writing, written, wrote |
| Hats | cowboy, cowboys, cowgirl, cowgirls, fedora, gentleman, hat, hats, rodeo, sombrero |
| Heart hands | abrazo, adore, adored, adoring, affection, beso, besos, cuddle, cuddles, hug, hugging, hugs, kissing, smooch, xoxo |
| Heartbeat | adrenaline, alive, ekg, heartbeat, heartbeats, latido, latidos, pulse, pulses, vein, veins |
| Heartbreak | broken, heartbreak, heartbreaker, heartbroken, shatter, shattered |
| Hearts | babe, baby, crush, darling, heart, hearts, honey, kiss, kissed, kisses, love, loved, lovely, lover, lovers, lovin, loving |
| Heli | chopper, heli, helicopter |
| High water | drown, drowned, drowning, flood, flooding, sank, sink, sinking, submarine, underwater |
| Hoops | baller, ballin, basketball, court, curry, dunk, dunking, hoop, hoops, jordan, kobe, lebron, swish |
| Hourglass | hourglasses, patience, patiently, sand, wait, waiting |
| Hypno | addict, addicted, addiction, hypnotic, hypnotize, hypnotized, mesmerize, mesmerized, mesmerizing, obsessed, obsession, trance |
| Ice cream | cupcake, dessert, donut, donuts, helado, icecream, milkshake, popsicle, soda, sundae, vanilla |
| Idea | brain, brains, genius, idea, ideas, lightbulb, realize, smart, think, thinking |
| Infinity | destino, destiny, endless, eternal, eternity, eterno, fate, forevermore, infinite, infinito, infinity |
| Jail | arrested, cage, caged, cell, chain, chained, chains, handcuffs, jail, prison, prisoner |
| Jet | airport, flight, flights, jet, jets, pilot, plane, planes, takeoff |
| Karaoke | karaoke, singalong |
| Kite | breeze, brisk, cometa, kite, kites, meadow, soaring, spring, viento |
| Lantern | beacon, faro, guiding, lamp, lamplight, lamps, linterna |
| Laser | beam, beams, laser, lasers, lazer |
| Laser show | edm, festival, hardstyle, lightshow, rave, raving, techno |
| Leaves | autumn, forest, leaf, leaves, november, october, tree, trees, woods |
| Letter | dear, diary, ink, letter, letters, paper, pen, sincerely, write, writing, written, wrote |
| Letters | carta, cartas, envelope, envelopes, mailbox, postcard, stamp |
| Level up | arcade, boss, game, games, gaming, hero, level, pixel, play, player, quest, respawn |
| Levelup | boss, gamer, levels, player, quest, upgrade, upgraded |
| Light speed | hyperspace, interstellar, lightspeed, rocketship, warp, warpspeed |
| Light stick | concert, concerts, encore, lightstick, lightsticks |
| Lipstick | labios, lips, lipstick, makeup, mouth, perfume, tongue |
| Live hearts | chat, comments, followers, likes, live, online, stream, streaming, viral |
| Lotus lanterns | lanterns, prayer, wishes |
| Magic | abracadabra, enchant, enchanted, magic, magical, mystic, sorcery, spell, spells, wand, wizard |
| Maracas | bongo, bongos, carnaval, conga, cumbia, mambo, maracas, merengue, rumba, salsa, samba |
| Mask | disguise, facade, fake, mascara, mask, masks, masquerade, pretend, pretending |
| Meteor | asteroid, asteroids, comet, comets, falling-star, impact, meteor, meteors |
| Mic | encore, freestyle, karaoke, mic, microphone, perform, rapper, singer, spotlight |
| Moon rabbit | bunnies, bunny, rabbit, rabbits |
| Moto | ducati, harley, kawasaki, motorbike, motorcycle, motorcycles, wheelie, yamaha |
| Mountain | climb, climbing, everest, hill, hills, mountain, mountains, peak, summit |
| News | breaking, famous, gossip, headline, headlines, news, rumor, rumors, television, tv |
| Noise | antenna, broadcast, disconnected, frequency, glitching, interference, noise, offline, signal |
| Notes | beat, melody, music, sing, singing, song |
| Nuke | apocalypse, armageddon, atom, atomic, doomsday, nuclear, nuke, nukes, radioactive, warhead |
| Ocean | beach, ocean, sea, surf, tide, wave, waves |
| Ornaments | carol, carols, eve, mistletoe, navidad, noel, ornament, ornaments, tinsel |
| Palm trees | california, caribbean, havana, hawaii, isla, island, islands, miami, palm, palms, paradise, playa, tropical |
| Paper plane | airplane, airplanes, avion, flight, flights, journey, plane, planes, travel, traveling, viaje, wanderlust |
| Papers | gossip, headline, headlines, newspaper, newspapers, scandal |
| Paws | bark, cat, cats, dog, dogs, kitten, kitty, meow, paw, paws, puppy, woof |
| Petals | bouquet, daisy, lily, orchid, petals, rosebud, sunflower, sunflowers, tulip, tulips, violets |
| Phone | call, called, calling, dm, facetime, message, messages, phone, phones, ring, ringing, text, texted, texting, texts, voicemail |
| Photo booth | photobooth, selca, selfies |
| Photocards | bias, collect, collecting, photocard, photocards |
| Piano keys | chopin, keyboard, keys, melodia, pianist, piano, sonata |
| Pinned photos | forget, forgot, memories, memory, note, notes, remember, reminder |
| Pins and badges | anarchy, badge, badges, leather, mohawk, patch, patches, pins, riot |
| Planet | astronaut, cosmic, cosmos, earth, globe, jupiter, planet, planets, saturn, solar, space, world |
| Polaroids | fotos, memories, photograph, photographs, photos, polaroid, polaroids, recuerdos, snapshot, snapshots |
| Police | cop, cops, police, sheriff, siren, sirens |
| Portal | another-world, dimension, dimensions, multiverse, portal, portals, teleport |
| Presents | package, surprise, surprises, unwrap, unwrapping |
| Puzzle | maze, piece, pieces, puzzle, puzzles, riddle, solve |
| Quake | earthquake, quake, quakes, rumble, rumbling, shaking, shook, tremble, trembling |
| Rain | cried, cry, crying, rain, raining, tear, tears |
| Rainbow | colorful, colors, colour, colours, prism, rainbow, rainbows, spectrum |
| Raindrops | drizzle, lluvia, puddle, puddles, raindrop, raindrops, umbrella, umbrellas, ventana, window, windows |
| Ramyeon | hungry, noodle, noodles, ramen, ramyeon, ramyun, spicy |
| Ravens | bat, bats, crow, crows, cuervo, curse, cursed, omen, raven, ravens, vulture, vultures |
| Red thread | destiny, fate, fated, promise, promises, soulmate |
| Ring | bride, engaged, groom, husband, marriage, married, marry, proposal, propose, vows, wedding, wife |
| Ring light | beautiful, glam, glamour, gorgeous, makeup, pretty |
| River | agua, creek, lake, rio, river, rivers, stream, streams, water, waterfall |
| Rock hands | headbang, mosh, moshpit, punks, rebel, rebels, rocknroll, rockstar, rockstars, roquero |
| Rocket | astronaut, launch, liftoff, nasa, rocket, rockets, spaceship |
| Roller skates | patinar, patines, rollerskate, rollerskates, rollin, rolling, skate, skates, skating |
| Rooftop | rooftop, rooftops |
| Saxophone | blues, brass, horn, horns, jazz, sax, saxofon, saxophone, trombone, trompeta, trumpet |
| Shark | bait, jaws, predator, shark, sharks |
| Signpost | camino, caminos, crossroads, detour, direction, directions, sign, signs |
| Silk | lace, robe, satin, seda, sheets, silk, smooth, velvet |
| Skull | bone, bones, dead, death, die, died, dying, grave, graveyard, reaper, skeleton, skull, skulls, zombie, zombies |
| Skyline | angeles, brooklyn, cities, city, downtown, london, miami, seoul, skyline, skyscraper, streets, tokyo, york |
| Slash | blade, blades, cut, cuts, cutting, katana, ninja, razor, samurai, sharp, slash, slice, sliced, sword, swords |
| Smile | giggle, grin, haha, happiness, happy, joy, laugh, laughing, laughter, smile, smiles, smiling |
| Smoke rings | blunt, cigar, cigarette, cigarettes, fumes, hookah, humo, smoke, smoked, smoking, vape |
| Snake | poison, poisonous, python, serpent, snake, snakes, toxic, venom, venomous, viper |
| Sneakers | jays, kicks, laces, nikes, shoe, shoes, sneaker, sneakers, zapatos |
| Snow | cold, freeze, frozen, ice, snow, winter |
| Snowfall |  |
| Snowman | frosty, mittens, sled, snowball, snowballs, snowman, snowmen |
| Sparks | ember, embers, flare, friction, grind, grinding, ignite, ignited, welding |
| Speakers and records | album, bass, dj, headphones, playlist, record, records, remix, speaker, speakers, turntable, vinyl, volume |
| Sports car | aston, bentley, bugatti, ferrari, ferraris, koenigsegg, lambo, lamborghini, lambos, maserati, maybach, mclaren, pagani, porsche, rolls, royce, supercar, supercars |
| Spray | graffiti, paint, painted, painting, spray, spraypaint, tag, tagged |
| Stars | galaxy, moon, night, shine, shining, sky, star, stars, universe |
| Steam | boil, boiling, sauna, steam, steamy |
| Steps | footprints, footstep, footsteps, step, steps, walk, walked, walking, wander, wandering |
| Storm |  |
| Street food | bbq, bibimbap, dumpling, dumplings, kimbap, kimchi, snack, tteokbokki |
| Streetlight | alley, barrio, block, calle, corner, ghetto, hood, neighborhood, pavement, sidewalk, street |
| Subway door | commute, subway |
| Sunburst | halo, radiance, radiant, rays, sol, soleil, sonne, sunbeam, sunbeams, sunburst |
| Sunglasses | attitude, cool, coolest, gafas, lentes, shades, sunglasses, swag, swagger |
| Sunrise | dawn, dusk, horizon, morning, sunrise, sunset |
| Target | aim, aiming, android, cyborg, hunt, hunter, hunting, locked, machine, robot, robots, scan, scanner, sniper, target |
| Teacup | brew, cafecito, chocolate, cocoa, cozy, kettle, matcha, te, teatime |
| Thunder | electric, lightning, shock, storm, thunder |
| Tiger eyes | fearless, savage, tiger, tigers |
| Time | clock, forever, minute, second, time, tomorrow, tonight, yesterday |
| Tornado | cyclone, hurricane, tornado, twister, typhoon, whirlwind |
| Train | locomotive, railroad, railway, station, train, trains |
| Trophy | champion, champions, first-place, legend, legendary, medal, trophy, victorious, victory, win, winner, winners, winning, wins |
| Tumbleweed | desert, desierto, dust, dusty, ghosttown, nowhere, outlaw, outlaws, polvo, prairie, wasteland |
| Ufo | abduct, abducted, alien, aliens, mars, martian, spaceship, ufo |
| Umbrella | drizzle, umbrella, umbrellas |
| Up | fly, flying, high, higher, jump, rise, up |
| Violin | ballet, cello, orchestra, symphony, vals, violin, violins, waltz |
| Volcano | erupt, erupting, eruption, lava, magma, volcanic, volcano |
| Web | spider, spiderman, spiders, tangled, trap, trapped, web, webs |
| Whiskey | barrel, barrels, barstool, bartender, bourbon, gin, moonshine, ron, rum, saloon |
| Wine glass | cabernet, chardonnay, cocktail, cocktails, copa, copas, martini, merlot, vino |
| Wings |  |
| Wolf | howl, howling, werewolf, wolf, wolves |
| Zzz | asleep, bed, bedtime, exhausted, insomnia, nap, pillow, sleepy, tired, yawn |

### Moves of a single word

Those without words come on the beat when they suit the music.

| Move | Words |
|---|---|
| Alone | alone, lonely, lonesome, loneliness, solo, lone, isolated, abandoned, orphan, 혼자, 외로 |
| Apart | apart, separate, separated, separation, divided, divide, split, splitting, torn, rip, ripped, 멀어 |
| Blur | blur, blurry, blurred, blind, blinded, blinding, focus, hazy, haze, foggy, fog, unclear, numb, 흐릿 |
| Bounce | bounce, bounces, bouncing, bouncin, hop, hopping, hoppin, bunny, jumping, jumpin, jumped, trampoline, 뛰어 |
| Breathe | breathe, breath, breathing, breaths, inhale, exhale, oxygen |
| Circle | special, chosen, exactly, perfect, perfection, perfectly, unique, precious |
| Climb | stairs, stairway, staircase, ladder, steps-up, elevator, lift, lifted, uphill, ascend, 계단 |
| Closer | close, closer, closest, near, nearer, intimate, lean-in, 가까이 |
| Crane | above, overhead, heights, rooftop, rooftops, balcony |
| Crush | crush, crushed, crushing, squeeze, squeezed, squeezing, pressure, pressing, pressed, compress |
| Dark | dark, darker, darkest, darkness, blackout, dim, nightfall, lightless, pitch-black, 어둠 |
| Domino | domino, dominoes, collapse, collapsed, collapsing, topple, toppled, crumble, crumbling, crumbled |
| Drift | drifted, adrift, distance, distant, faraway, farther, further |
| Elastic | stretch, stretched, stretching, elastic, longer, wider, taller, extend |
| Fade | fade, fades, faded, fading, grey, gray, colorless, washed, pale, lifeless, hollow, empty, emptiness, 텅빈 |
| Far | far, faraway, distance, distant, farther, further, miles, horizon-x, leaving, leave, 멀리 |
| Flip | upside, upsidedown, flip, flipped, flipping, backflip, inverted, headstand, topsy, 거꾸로 |
| Float | weightless, hover, hovering, levitate, levitating, lighter, feather, feathers |
| Freefall | freefall, plummet, plunge, plunged, dive, dives, diving, parachute |
| Freeze | stop, stops, stopped, stopping, pause, paused, halt, motionless, statue, standstill, 멈춰 |
| Glowup | shiny, gleam, gleaming, polished, spotless, brilliant |
| Groove | grooving, grooves, vibe, vibes, vibing, vibin |
| Headbang | headbanging, thrash, thrashing, moshing |
| Headnod | nod, nodding, yes, yep, yessir, agree, agreed |
| Hips | hips, hip, waist, cintura, cadera, caderas, perreo, booty, twerk |
| Hit | punch, punched, punches, slam, slammed, slamming, hits |
| Hug | hug, hugs, hugging, embrace, embraced, cuddle, squeeze, tight, tighter, together, hold, held, 안아 |
| Huge | big, bigger, biggest, huge, giant, giants, massive, enormous, gigantic, titanic, colossal, grow, growing, 거대 |
| Jab | knockout, uppercut, boxing, boxer, jab, tyson, fists, fist, fighter |
| Jingle | jingling, ringing, rings, rang, ding, dong, chime, chimes |
| Jumpup | hop, hops, hopping, skip, skipping, leap, leaps, leaping, jumpin |
| Kcard | flip, flipping, 뒤집어, 뒤집, 반전 |
| Kfour | attack, 공격, 돌격, 집중 |
| Kglance | glance, wink, winking, 윙크, 힐끔, 눈짓 |
| Knock | knock, knocks, knocking, knockin, knocked, pound, pounding, thump, hammer, nail, stomp, stomping |
| Kpoint | point, pose, posing, 포즈, 포인트 |
| Kshutter | snapshot, fancam, 직캠, 찰칵찰칵 |
| Kwave | everybody, 물결처럼, 다함께, 떼창해 |
| Lasso | lasso, rope, ropes, tie, tied, ties, knot, knots, bound |
| Left | left, 왼쪽 |
| Letterwave | ripple, ripples, rippling, ola, olas |
| Longshadow | silhouette, silhouettes, shade, shaded, eclipse |
| Magnet | magnet, magnets, magnetic, attract, attracted, attraction, pull, pulls, pulling, pulled |
| Melt | melt, melts, melting, melted, drip, drips, dripping, drippin, honeydew, liquid, wax, 녹아 |
| Mono | grey, gray, greyscale, colorless, colorless, monochrome |
| Negative | opposite, opposites, negative, invert, inverted, inverse |
| Neonflick |  |
| Panorama | panorama, landscape |
| Peek | peek, peekaboo, hide, hides, hiding, hid, hidden, secret, secrets, seek |
| Pendulum | pendulum, metronome |
| Pile | stack, stacked, stacking, pile, piled, piles, piling, heap, towering |
| Pop | popping, popped, popcorn |
| Pump | pump, pumping, pumped, pumpin |
| Pushin | focus, focused, focusing, concentrate, zoom, zoomed, closeup |
| Retype | type, typing, typed, text, texting, message, messages, rewrite, rewritten, restart, reset |
| Rewind | rewind, rewinding, backwards, backward, reverse, reversed, undo, undone, unsaid, regret, regrets, 되돌려 |
| Right | right, 오른쪽 |
| Ring | revolve, revolving, circles, circling, cycle, cycles |
| Rise | rise, risen, rising, arise, arisen, ascending |
| Roll | roll, rolling, rollin, rolled, rolls, barrel, somersault, cartwheel, tumbling, 굴러 |
| Scatter | scatter, scattered, scattering, spread, spreading, spreads, split, splits, splitting, divide, divided, shattering |
| Scribble | scribble, scribbled, messy, mess, chaos, chaotic, disorder |
| Shake | nervous, shiver, shivers, shivering, shaken, anxious, anxiety, panic, paranoid |
| Shimmy | shake, shakes, shakin, shaker, shimmy, wiggle, twerk, jiggle, booty, hips, shiver, shivering, shivers |
| Silk | flowing, flows, fluid, graceful, elegant, elegance |
| Slide | slid, slides, glide, gliding, glides, smoothly, effortless |
| Slow | slow, slowly, slower, slowing, slowmotion, slowmo, patient, linger, lingering, 천천히 |
| Sparkle | sparkle, sparkles, sparkling, sparkly, glitter, glittering, glitters, shimmer, shimmering, shimmers, brillar, brilla |
| Spinword | spin, spinning, spins, spun, turnaround, carousel, dizzying |
| Sprint | sprint, sprinting, chase, chases, chasing, chased, escape, escaped, escaping, runaway, outrun, hurry, rushing |
| Stomp | stomp, stomping, march, marching, soldier, soldiers, army |
| Strike | wrong, mistake, mistakes, cancel, canceled, cancelled, deny, denied, false, delete, deleted, erase, erased |
| Strobe | strobe, strobes, strobelight, blinking, blinks |
| Swap | swap, swapped, switch, switched, switches, switching, change, changed, changes, changing, exchange, trade, traded, replace, replaced |
| Sway | sway, swaying, swayed, lullaby, cradle, hammock |
| Swayhands | handsup, reach, reaching, reached |
| Swing | swing, swings, swinging, sway, sways, swaying, pendulum, rock, rocking, rockin, lullaby, cradle, hammock, 흔들 |
| Swinglean | swinging, swung, jazzy, bebop, snazzy |
| Thump | throb, throbbing, thump, thumping, beating, thud |
| Tilt | sideways, tilt, tilted, lean, leaning, leans, slanted, crooked, slippery, slope |
| Tiltrow | uneven, bumpy, offbeat, quirky |
| Tiny | small, smaller, smallest, little, tiny, mini, microscopic, shrink, shrinking, ant, ants, bug, 작은 |
| Tiptoe | tiptoe, tiptoes, sneak, sneaking, sneaky, creep, creeping, creeps |
| Trip | psychedelic, trippy, acid, trip, tripping, hallucinate, hallucination, hallucinations, kaleidoscope |
| Tvoff | shutdown, powerdown, unplug, unplugged, blackout, outage, logout |
| Twirl | twirl, twirling, twirls, pirouette, ballerina, swirl, swirling, swirls, whirl, girar, vuelta, vueltas |
| Underline | truth, promise, promised, promises, swear, swore, important, serious, seriously, honest, honestly, verdad, promesa |
| Vanish | gone, disappear, disappeared, disappearing, vanish, vanished, vanishing, invisible, nowhere, evaporate, dust, ashes, ash, smoke, smoking, dissolve, 사라져 |
| Vertigo | vertigo, dizzy, woozy, tipping, nausea |
| Wake | wake, wakes, waking, woke, awake, awaken, awakened, woken, 깨어 |
| Warpjump |  |
| Widescreen | movie, movies, film, films, hollywood, cinematic, blockbuster, pelicula |
| Wobble | wobbly, jelly, jello, wiggle, wiggles, wiggling, wiggly, jiggle, bouncy |
| Zigzag | zigzag, dodge, dodging, twist, twisted, twisting, twists, curve, curves, bend, bending, bent, wavy |

---

## Parts of the app

Every name below is a part of the app that a mod can look at with `Lyrics.parts.Name` and change with `Lyrics.change("Name.field", value)` or `Lyrics.wrap("name", f)`. [Change anything](#change-anything) shows how. The file next to it is in `src/`.

These parts are the inside of the app, so a new version can move them. What is in [the reference](#everything-a-mod-can-use) stays.

The list is taken from the source by `tools/names.py`.

### src/app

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

### src/band

| File | What it is | Names |
|---|---|---|
| `ear-data.js` | How instruments sound (data) | `EAR_DATA` |
| `ears.js` | Hears which instruments are playing | `Ears` |
| `figures.js` | The people on stage | `Figures` |
| `instruments.js` | Every instrument, drawn and played | `Instruments` |
| `dancers.js` | Dancers | `Dancers` |
| `band.js` | The band on stage: who stands where and what they do | `Band`, `KpopDemo` |

### src/games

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

### src/landscapes

| File | What it is | Names |
|---|---|---|
| `parts.js` | Parts for landscapes: hills, trees, houses, water | `seeded`, `hillHeight`, `hillPath`, `rangePath`, `starField`, `cloudRow`, `houseRow`, `palmTree` |
| `moods-a.js` | A landscape for every mood | `landA` |
| `parts-2.js` | More parts for landscapes | `flowerRow`, `smallBoat`, `lampRow`, `cityBlock`, `bridge`, `peak`, `sunRays`, `forestLine`, `bareBranch`, `hotBalloon`, `waterGlints` |
| `moods-b.js` | A second landscape for every mood | `landB` |
| `season-words.js` | Words that say it is Christmas or Halloween | `SeasonText`, `SeasonWords` |
| `lands.js` | Landscapes that belong to a ride or a genre | `gx`, `svgPath`, `skylineArt`, `starsArt`, `glowArt`, `cloudArt`, `treeArt`, `Lands` |
| `seasons.js` | Winter and Halloween landscapes | `seasonOf`, `snowfall`, `stringLights`, `batFlock`, `pumpkin`, `gravestone`, `spookyTree`, `seasonLand` |

### src/lyrics

| File | What it is | Names |
|---|---|---|
| `clean.js` | Lyrics come from many hands. This brings every file into the same simple form, before anything else looks at it | `Lrc` |
| `rows.js` | From a lyric file to lines, words and moments | `buildRows` |
| `line-parts.js` | Keeps a line on screen when the next one is the same | `sameLine`, `stayLine` |

### src/mods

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

### src/pictures

| File | What it is | Names |
|---|---|---|
| `engine.js` | The library every moving picture uses, and how one picture turns into the next | `GenLib`, `GenEnd`, `GenMix`, `PictureLift`, `GenFx`, `makeGen`, `Styles`, `Sty` |
| `classics.js` | The ten first pictures | `classic` |
| `cost.js` | How heavy each picture is for the computer (measured) | `StyleCost` |
| `draw.js` | Draws the moving pictures on the graphics card | `GenDown`, `GenBlur`, `GenFog`, `GenPost` |

### src/rides

| File | What it is | Names |
|---|---|---|
| `vehicles.js` | Drawn vehicles and their wheels | `artId`, `wheelArt`, `paint`, `shell`, `Art` |
| `letters.js` | How letters ride on things: tow bars, carriages, wings | `Rigs`, `measure`, `legible`, `splitRows`, `wholeLine`, `outQuint`, `outBack`, `makeTow`, `Keep` |
| `coaster.js` | The roller coaster and the wave | `coasterY`, `surfY`, `coasterBuddy`, `surfBuddy`, `pieceDeco` |
| `path.js` | Where a ride goes and where its words sit | `RideOrder`, `AIR_RIDES`, `planRide`, `RidePath`, `buddyOf`, `RideBuddies` |
| `rides.js` | More rides: cars, boats, bikes, rockets | `inkMix`, `wire`, `RideArt`, `roadArt`, `waterArt`, `Rides`, `RideTag`, `RideLand` |

### src/scenes

| File | What it is | Names |
|---|---|---|
| `brushes.js` | Brushes: small drawing helpers that every scene uses | `TAU`, `clamp`, `seg`, `eOut`, `eIn`, `eBack`, `softs`, `soft`, `puffs`, `puff`, `dot`, `hoop`, `trace`, `at`, `paths`, `shape`, `box`, `zapLine`, `bolt`, `blast`, `cracks`, `HEART` |
| `words-1.js` | What single words can set off, first set | `Stage` |
| `particles.js` | Bursts, falling things and small shapes | `many`, `blip`, `glow`, `csv`, `downs`, `ups`, `bursts`, `prop`, `sparkle`, `STAR`, `NOTE`, `gradient` |
| `metals.js` | Metal and neon colors for things that are drawn | `steel`, `gold`, `pairOf` |
| `kpop.js` | What words set off in K-pop songs | `KF`, `ktext`, `lampPost`, `HEART_TALL`, `starShape`, `crowdOf` |
| `stage.js` | Runs the scenes: which word starts which, and how many at once | `StageWords`, `StageFx`, `Quiet`, `makeStage` |

### src/show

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

### src/songs

| File | What it is | Names |
|---|---|---|
| `grunk.js` | The show for GRUNK | `isGrunk`, `stayOn`, `GFONT`, `JFONT`, `GP`, `GSEC`, `GHITS`, `GWORD`, `GSFX`, `eIO`, `makeGrunk` |
| `videos.js` | Songs with a music video of their own, and the engine that plays them | `D2`, `D2WHO`, `showOf`, `makeShows` |
| `night-songs.js` | Songs that fans have written about the games of Five Nights at Freddy's: how the app knows them, and the haunted look they get | `NightSongs` |

### src/sync

| File | What it is | Names |
|---|---|---|
| `pronunciation.js` | How words sound in many languages (data) | `SAY` |
| `beat.js` | Finds the beat and the notes in the sound | `BEAT` |
| `reader.js` | Hears which word is being sung | `reader` |
| `sync.js` | Auto sync: puts every word at the moment it is sung | `SYNC` |
| `chart.js` | Turns the heard sound into notes for the games | `CHART` |

### src/themes

| File | What it is | Names |
|---|---|---|
| `engine.js` | Themes for the words: a chat, a newspaper, a karaoke room. This is the engine | `uu`, `cssUnits`, `wordTimes`, `longPause`, `Textures`, `Ways` |
| `letters.js` | Small pictures the themes share | `personSvg`, `svgBox`, `clockText`, `HEART_SVG` |
| `pixels.js` | Pixel figures for the two old video games | `Pixels` |
| `more-objects.js` | Themes: Television, Mixtape, Museum, Theater, Bus sign | `WayLine`, `WayDots` |
| `haunted.js` | Themes: Pizza parlor, Talking board, Dead channel, Missing posters, Kitchen shutter | `CLAW`, `NobodyShapes` |
| `plan.js` | Which theme fits which song and which line | `WayTag`, `WaySay` |
| `gallery.js` | The themes in the settings and in the styles page | `rollUp`, `Hint`, `themeDemo`, `themeSheet`, `themePicture`, `themesTab` |

---

## How it all fits together

Lyrics is one web page. `src/` holds it in about 160 small parts, `build.py` joins them into `web/app.js`, and everything else in `web/` is fonts and listeners. Around the page there is a small native window: Swift on a Mac, Rust on Windows and Linux, nothing in a browser. The windows are in `ports/`, and [How it sits on a system](#how-the-app-sits-on-a-system) explains them.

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

### Building

`src/parts.txt` lists the parts in the order they run. They share one scope: whatever one part defines with `var Name = ` can be used by all others under that name. A part that uses another one **while it loads** has to come after it. What is only used later may stand anywhere.

Two things are filled in on the way: `include("styles/show.css")` becomes the text of a style file, and `//@ include "songs/videos/*.js"` becomes the code of those files. `python3 build.py --check` tells whether something is missing.

There is no package manager, no bundler and nothing to install. React is in `src/vendor` as it came.

### From a song to a show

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

### Time

Players only say now and then where they are, and they are late. `sync/sync.js` measures how late, and keeps one clock that never jumps. With the sound at hand Auto sync goes further: `sync/reader.js` turns the words into sounds, the listener in C (`listeners/lyricsync.c`) finds them in the singing, and the result is kept for the next time.

`sync/beat.js` finds the beat. `sync/chart.js` makes the notes for the games out of beat, drums and melody.

### Graphics levels

`show/quality.js` has six levels and a test that picks one. Everything that costs time asks `Gfx.v`: how fine the picture is drawn, how many scenes may run, whether there is glow. The weight of every moving picture was measured, and stands in `pictures/cost.js`.

Three rules keep it fast on every screen:

- **Dots have a limit.** A canvas over the whole window takes its size from `Gfx.dots(want)`: what it wants, but never more than the level allows. All of them get the same size, so the browser can use the same memory to smooth their edges. `Gfx.size` and `Gfx.film` do the same for the background.
- **A picture lasts for whole changes of the screen.** `Gfx.due(now, last, cap)` says whether it is time. Never compare times yourself: 60 per second does not exist on a screen with 144 Hz, but 72 does.
- **What moves is not painted.** Code that moves something in every frame only sets `transform` or `opacity`, on an element with `will-change: transform`. Otherwise the browser paints it again for every step of a zoom.

When pictures come too slowly, `Gfx.tick` first takes every second change of a fast screen, then softer pictures, and with Auto a lower level. What did not help is taken back. `Gfx.trouble()` knows the reasons that are not the fault of the show, and `app/frame-report.js` makes a text out of the last minutes.

### Games

`games/hit-the-beat.js` holds the road. Its looks are lists: `games/beat-skins.js` fills them, and `games/beat-3d.js` has the bodies, the bends and the worlds. All of it is drawn on flat canvases: a body is turned and lit once for 20 sides, and after that every note is one picture. A road that bends is laid from strips of one picture. Every player gets a road of their own, and `games/players.js` puts up to four of them side by side with one lobby, one pause and one result.

`games/arcade.js` is the base of the other action games: a canvas, the clock of the song, its words, keys, mouse, fingers, controllers, score and result. A game on top of it only draws and reacts, see `games/night-ride.js`. Games in mods use the same base.

`games/quiz.js` carries the two word games. `games/club.js` keeps the level, the goals and the challenge of the day for all of them.

Hit the beat can show the themes for the words on a screen above the road: the game sets `Fest.ways`, and the show plans its themes as usual.

### Mods

`mods/host.js` finds mods and switches them on and off. `mods/add.js` has one function for everything a mod can add, and each hands back how to undo it. `mods/api.js` is the word `Lyrics` that code in a mod sees, `mods/show.js` runs shows for single songs, and `mods/packs.js` handles `.lyrpack` files.

What a mod draws or decides runs behind a guard: when it fails, the mistake lands on the page Mods with file and line, and after a few times the function rests.

#### What a mod can reach, and what not

The window can do things that a page cannot: control players, hear the computer, keep files. On a Mac it even runs small scripts, because that is how a Mac asks other apps what they play. Three things keep that away from mods:

- The window gives a key to the page once, before anything else runs. `system/lock.js`, the very first part, takes it and wipes it off the page. Messages without the key are ignored.
- Before the first code of a mod runs, the building blocks of the language are frozen, so nobody can swap a function that commands are made with.
- `system/system.js` checks everything that it passes on: file names, links, numbers. The windows for Windows and Linux check it once more, and know no commands at all. `Lyrics.parts` leaves this part out, and with it the player links and the finder.

A mod without code cannot run anything. Code from somebody else runs only after a yes, and once more after every change.

### What is remembered

Everything is in the local storage of the page. `hud_stage` has the settings, `lyr_fest` the scores of Hit the beat, `lyr_arcade`, `lyr_gaps` and `lyr_name` those of the other games, `lyrics_sync` the timing of each song, `lyr_gfx` the graphics test, `lyr_mods` which mods are on.

Mods and songs are files, in a folder `Mods`: under `~/Library/Application Support/LyricsApp` on a Mac, `%LOCALAPPDATA%\Lyrics` on Windows, `~/.local/share/lyrics` on Linux, and in the storage of the browser elsewhere.

Settings are kept as numbers, the place in a list of `show/options.js`. That is why those lists only grow at the end. Choices that belong to a mod are kept by name.

### Around the page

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

### All parts

#### `src/system/`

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

#### `src/sync/`

Words and notes in time.

| File | |
|---|---|
| `pronunciation.js` | How words sound in many languages (data) |
| `beat.js` | Finds the beat and the notes in the sound |
| `reader.js` | Hears which word is being sung |
| `sync.js` | Auto sync: puts every word at the moment it is sung |
| `chart.js` | Turns the heard sound into notes for the games |

#### `src/lyrics/`

The words.

| File | |
|---|---|
| `clean.js` | Lyrics come from many hands. This brings every file into the same simple form, and picks the right song from the library |
| `rows.js` | From a lyric file to lines, words and moments |
| `finder.js` | Finds the words of a song |
| `line-parts.js` | Keeps a line on screen when the next one is the same |

#### `src/show/`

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

#### `src/pictures/`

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

#### `src/landscapes/`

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

#### `src/rides/`

Rides: words that travel in cars, trains and dragons.

| File | |
|---|---|
| `vehicles.js` | Drawn vehicles and their wheels |
| `letters.js` | How letters ride on things: tow bars, carriages, wings |
| `coaster.js` | The roller coaster and the wave |
| `path.js` | Where a ride goes and where its words sit |
| `rides.js` | More rides: cars, boats, bikes, rockets |

#### `src/scenes/`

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

#### `src/band/`

The band and the dance group.

| File | |
|---|---|
| `ear-data.js` | How instruments sound (data) |
| `ears.js` | Hears which instruments are playing |
| `figures.js` | The people on stage |
| `instruments.js` | Every instrument, drawn and played |
| `dancers.js` | Dancers |
| `band.js` | The band on stage: who stands where and what they do |

#### `src/themes/`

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

#### `src/songs/`

Songs with a show of their own.

| File | |
|---|---|
| `grunk.js` | The show for GRUNK |
| `night-songs.js` | The songs for the parlor after closing time: how they are recognized, and their kind of music |
| `videos.js` | Songs with a music video of their own, and the engine that plays them |

#### `src/games/`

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

#### `src/mods/`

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

#### `src/app/`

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

---

## How the app sits on a system

Lyrics is one web page (`web/`, after `python3 build.py`) and a small native window around it. The page draws everything, runs the games, finds the words and keeps the settings. It never talks to the system directly: every question goes through one object, `Sys` in `src/system/system.js`.

| | Window | What plays | Sound | Size |
|---|---|---|---|---|
| `ports/macos` | Swift, WKWebView | Spotify and Music, music sites in the browser | Core Audio | about 20 MB with everything |
| `ports/windows` | Rust, WebView2 | the media controls of Windows: every player | WASAPI | about 16 MB |
| `ports/linux` | Rust, a Chromium browser that is installed, or WebKitGTK | MPRIS: every player | PulseAudio or PipeWire | about 16 MB |
| `ports/android` | Java, the WebView of Android | the media sessions of Android: every player | the page listens through the microphone | about 20 MB |
| none | any browser | its own player, another tab, the room | the page listens by itself | |

None of them brings a browser along, the way Electron does. They use what is part of the system or installed anyway, so they are small, start quickly, and need little memory. What costs time runs as native code: finding the beat, hearing the singing and the instruments.

### A new port with Rust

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

### A window of your own: three answers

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

### The full way: the shell listens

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

### Everything else a shell can answer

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

### Files that people open

A `.lyrpack` is a song or a mod that somebody has sent ([Songs for others](#songs-and-mods-for-others-lyrpack)). When your system hands one to your shell, keep it for a moment and tell the page:

```js
window.__inbox();                                    // something has arrived
// the page then asks: inbox
[{ name: "Paper Rocket.lyrpack", data: "UEsDB…" }]   // data: base64. Hand out every file only once
```

List `inbox` in `ops` for that. The page also asks once at the start, so nothing gets lost when a double click opens the app. It shows what is in the file and asks before it adds anything.

Without `files`, mods and songs are kept in the storage of the web view. It has to be a storage that stays: a profile folder in Chromium based views, a data directory elsewhere.

### Keep mods away from the system

Code of mods runs in the page. So whatever your shell can do has to be out of its reach:

- Give the page a secret once, before anything else runs, and ask for it with every message. `ports/shared/src/bridge.rs` does it that way.
- Answer questions as data. Never put a text from the page into a command.
- Check names and paths again, even though the page has done it.

### The Mac

`ports/macos/main.swift` is one file. Its page asks it to run small scripts, because that is how a Mac asks other apps what they play. The same key keeps mods away from it, and `src/system/system.js` checks everything that goes into a script.

**Scripts of your own** (Mac only): when there is an executable file `lyrics.sh` in `~/Library/Application Support/LyricsApp/Scripts`, it is asked first for the words of a song. It gets the artist and the title and prints lines like `[00:12.50]First line`. `translate.sh` works the same way and prints a translation, line for line.

### As an app from a web server

Put `web/` on any server with https. Browsers then offer to install it: Chrome and Edge on Windows, Linux, Chromebooks and Android, Safari on iPhone and iPad through Add to Home Screen. It starts without a connection after the first visit. Installed like that it also opens `.lyrpack` files with a double click (Chrome and Edge on computers) and takes them from other apps through Share (Android).

### Letters

The letterings of the show are font files in `web/fonts/lx`, so the web view has to let the page read the files next to it. Opening `index.html` as a file, from a web server or through a scheme of your own all work. Fonts that some systems lack come along in `web/fonts/any`. If they are installed, the installed ones are used.

---

## Working on Lyrics

### Change something and look at it

1. Get the code: `git clone` this project, or **Code**, **Download ZIP**.
2. Get Python 3.8 or newer. Nothing else is needed.
3. Open a terminal in the folder and type `python3 build.py --serve`. The app opens in the browser.
4. Press **Play the demo**. It needs no music.
5. Change a file in `src/`, for example a word in `src/app/home.js`, and save it. The app is built again.
6. Reload the page and look at it.

A small change often does not need the source at all: [a mod](#make-your-own-mod) can change every part of the app and is easier to hand to somebody.

### Try everything once

```
pip install playwright && playwright install chromium
python3 build.py && python3 tests/check.py
```

The checks start the app with a pretend player and a song that was made up for them. They open every page, run every game, draw every picture and switch every mod on and off. Any mistake on the page makes them fail. `python3 tests/check.py games` runs only one of them, and `--show` lets you watch.

`python3 tests/pictures.py` takes the pictures for the README again. After new names were added (a lettering, a scene ...), `python3 tools/names.py` writes the lists for the guide again.

For the windows of Windows and Linux: `cd ports && cargo test && cargo fmt`. `python3 install.py` builds and installs the app for your system, and `python3 tools/site.py --serve` shows the website.

### Send it

1. Press **Fork** on the front page of the project, and clone your copy.
2. Make a branch for one thing: `git switch -c better-rain`.
3. Change it, and try everything once (see above).
4. Commit and push: `git add -A`, `git commit -m "Rain falls slower"`, `git push -u origin better-rain`.
5. Open the page that git shows you and press **Create pull request**. Say what is different now, and how you have tried it. A picture says a lot.
6. GitHub tries everything, and the result is right there.

Texts and guides that become wrong through your change belong to the change.

By sending something you agree that it is published under the [MIT license](../LICENSE) of this project.

### How the code is written

- One file for one thing, with a first line that says what it is. A new file has to be listed in `src/parts.txt`, after everything it needs while it loads.
- All parts share one scope, so every name at the top of a file exists only once. Mods can reach these names, so a changed name can break somebody's mod.
- Lists of choices in `src/show/options.js` only grow at the end. Settings remember numbers.
- What people read in the app is in plain English: short, in sentence case, and it says what happens.
- Styles for the show use `u` as unit: `12u` is twelve hundredths of the height.
- Whatever goes to the computer goes through `src/system/system.js`, and is checked there. Never build a command from text without that.
- No words of songs, no logos, no likeness of real people. Scenes react to single words, and what they show is drawn for this project.
- Keep it light. A picture needs its time in `src/pictures/cost.js`, so that slow computers can leave it out.

### Common jobs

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

---

## Put this project on GitHub

Afterwards the page **Releases** has the app for macOS, Windows, Linux and Android, and there is a website with all guides. From then on GitHub does it by itself: with every new version it tries the app, builds it for all systems, and puts the files online. All of it is free for a public project.

There are two ways. Both end in the same place.

| | |
|---|---|
| [One command](#one-command) | for Linux, macOS and Windows. It does everything, and repairs a project that does not work |
| [By hand](#by-hand-with-github-desktop) | with GitHub Desktop and a few clicks on the website |

### One command

#### 1. Open a terminal in the folder of the project

The right folder is the one with `README.md` and `publish.py` in it.

| System | How |
|---|---|
| Linux | right click into the folder, **Open terminal here**. Or `cd ~/Downloads/Lyrics` |
| macOS | open **Terminal**, type `cd` and a space, drag the folder onto the window, press Enter |
| Windows | open the folder, click into the address bar, type `cmd`, press Enter |

#### 2. Start it

```
python3 publish.py
```

On Windows it is `python publish.py`.

#### 3. Get the tools, if they are missing

It needs `git` and `gh`, the command line tool of GitHub. When `gh` is missing, press Enter: it gets the tool from github.com and keeps it in this folder. Nothing else is installed.

`git` is part of Apple's free developer tools (`xcode-select --install`). On the other systems, or when you would rather have both the usual way:

| System | Command |
|---|---|
| Arch, Manjaro, EndeavourOS, CachyOS | `sudo pacman -S --needed git github-cli` |
| Ubuntu, Debian, Mint | `sudo apt install git gh` |
| Fedora | `sudo dnf install git gh` |
| macOS with Homebrew | `brew install git gh` |
| Windows | `winget install Git.Git GitHub.cli` |

#### 4. Sign in, the first time

1. Press Enter at each question. The usual answer is the right one.
2. A code with eight characters appears. Copy it.
3. Press Enter. GitHub opens in your browser. Sign in, or make a free account.
4. Paste the code, press **Continue**, then **Authorize**.
5. Go back to the terminal.

The password goes to GitHub alone. The command never sees it.

#### 5. Choose the project

- **Nothing on GitHub yet?** Type a name, or press Enter for `lyrics`.
- **Already there, but it does not work?** It shows the projects that have to do with lyrics. Type the number. That project becomes exactly this folder, and everything around it is repaired: the folder that was one level too deep, the website that was switched off, the main branch with another name. What was in it before stays in its history.

#### 6. Read what it is going to do, and say yes

It shows the number of files and what changes. Type `y` and press Enter. Until then nothing has happened on GitHub.

#### 7. Wait

It tells you when each part is ready:

| After about | What is there |
|---|---|
| 2 minutes | the code, and the finished versions for Windows and Linux on the page Releases |
| 5 minutes | the website, at `https://your-name.github.io/lyrics/`. On a Mac also the version for macOS, which is built on the spot |
| 30 minutes | the same files once more, built and tried by GitHub, and a few for other systems |

It says when all three versions are online. From then on you can close the window. GitHub goes on without you.

The finished versions for Windows and Linux are in the folder `dist` when the project came as a download with everything in it. A copy from GitHub does not have them. Then GitHub builds them.

#### 8. Look whether everything works

```
python3 publish.py --status
```

goes through all of it and says `ok` or `MISSING` for each part, and what to do.

### By hand, with GitHub Desktop

1. Get [GitHub Desktop](https://desktop.github.com) for macOS or Windows and sign in. On Arch it is `github-desktop-bin` in the AUR.
2. Press **File**, **Add Local Repository**, and choose the folder with `README.md` in it. Not the one around it.
3. It says that this is not a repository yet. Press **create a repository**, leave everything as it is, and press **Create Repository**.
4. Is there a list of files on the left? Write *First version* into the field below it, and press **Commit to main**.
5. Press **Publish repository**. Pick a name such as `lyrics`, and take the check mark away from **Keep this code private**. Press **Publish**.
6. Open the project on github.com: **Repository**, **View on GitHub**.
7. Press **Settings**, **Pages**. Under **Source** choose **GitHub Actions**.
8. Press **Actions**, **Website**, **Run workflow**, and the green button. After about two minutes the website is there.
9. Under **Actions**, **Release** has been at work since step 5. After about half an hour the files are on the page **Releases**.

#### Put the files into Releases by hand

When GitHub cannot build one of them, or when you don't want to wait:

1. The finished files are in the folder `dist`. `python3 install.py --package` builds the one for the system you are on: `Lyrics-macOS.dmg`, `Lyrics-Windows-setup.exe` or the ones for Linux.
2. Open your project on github.com and press **Releases** on the right, then **Draft a new release**. Is there one with this number already? Press the pencil next to it instead.
3. Press **Choose a tag**, type `v` and the number in the file `VERSION`, for example `v7.4`, and press **Create new tag**.
4. Type the title, for example *Lyrics 7.4*.
5. Drag the files onto the field **Attach binaries by dropping them here**, and wait until all of them are there.
6. Press **Publish release**.

#### Two things that do not work

- **Dropping the folder onto the website of GitHub.** It takes only 100 files at a time, and leaves out folders that begin with a dot. The part that builds the app is in one of those.
- **Choosing the folder around it.** Then `README.md` and `.github` lie one level too deep, and GitHub shows and builds nothing.

### What GitHub does

| On the page Actions | What it does |
|---|---|
| **Release** | tries the page, all games and all mods in a browser, builds the app for all systems, installs it on real ones (Windows, Ubuntu, Debian, Fedora, Arch) and lets it check itself. Then it puts the files online |
| **Website** | builds the website out of the guides and puts it online |
| **Check** | the same tests for every other branch and every pull request |

When one system fails, the others get their files all the same. **Re-run failed jobs** adds the rest.

### When something is red

| What you see | What to do |
|---|---|
| A part has failed | `python3 publish.py --again` starts only the failed parts once more. Machines have bad days |
| *It could not be built on this Mac* | nothing to do, GitHub builds it. The reason is in `mac-build-report.txt`. Often it is an old version of Apple's tools: **System Settings**, **General**, **Software Update** |
| It fails again | the file `github-report.txt` in the folder has the reason. Read its last lines, or send it to somebody who helps |
| *GitHub has not started anything* | open the page **Actions** of your project. If there is a green button, press it. Then **Release**, **Run workflow** |
| The website says 404 | it needs a few minutes the first time. After that: **Settings**, **Pages**, **Source** has to be **GitHub Actions**, and the project has to be public |
| *refusing to allow an OAuth App to create or update workflow* | `gh auth refresh --hostname github.com --scopes repo,workflow`, then start again |
| *Support for password authentication was removed* | you used `git push` with your password. Use `python3 publish.py`, which signs in the right way |
| The page **Releases** has no file for one system | that part has failed: `python3 publish.py --status` |
| Downloads on the front page lead nowhere | there is no release yet. Wait until **Release** is green |

### A new version

1. Change what you want. `python3 build.py --serve` shows it.
2. Write what is new into `CHANGELOG.md`, under a heading with the new number.
3. Put the same number into the file `VERSION`, for example `7.6`.
4. Type `python3 publish.py` once more. In GitHub Desktop: **Commit to main**, then **Push origin**.

A number without a release makes a release. Everybody who has the app sees that there is a new version as soon as all files are online, and gets it with **Settings**, **About**, **Update**. Without a new number, everything is tried and the website is brought up to date, and nothing else.

When something was changed on the website of GitHub in the meantime, `publish.py` brings it into your folder first.

### Make it yours

1. **A line about it**: the gear next to *About* on the front page. Tick **Use your GitHub Pages website**. `publish.py` has filled in both.
2. **A picture for links**: Settings, General, **Social preview**. `docs/pictures/show.jpg` fits.
3. **Discussions**: Settings, General, Features. A good place for mods that people have made.
4. **Protect the main branch**: Settings, Rules, when more people work on it. When a rule there asks for a pull request, `publish.py` makes one by itself: it uploads a branch, opens the pull request and merges it. Leave *Required approvals* at 0 when you work alone, because GitHub does not let you approve your own.

### Downloads without a warning

macOS and Windows warn about a file from a browser when its maker is new to them. That has nothing to do with GitHub, and no setting there takes it away. This table says what does:

| | macOS | Windows | Costs | Work for you |
|---|---|---|---|---|
| [The lines for the terminal](#with-one-line) | no warning | no warning | nothing | none: they are on the website and in the README already |
| [Microsoft Store](#windows-the-microsoft-store) | | no warning | nothing for one person | an evening, and a review by Microsoft |
| [Certificate from Apple](#macos-a-certificate-from-apple) | no warning | | 99 dollars a year | an hour |
| [Azure Artifact Signing](#windows-a-signature-for-the-files-on-github) | | your name instead of *Unknown publisher*. The blue window goes away when enough people have installed it | about 10 dollars a month | an evening |

Linux does not warn.

`python3 publish.py --sign` shows what is filled in already, asks for the values below, and hands them to GitHub. Secret ones go straight from you to the tool of GitHub. After that every release is signed by itself, and nothing else has to be changed. Never put any of these values into a file of the project.

#### Android: the signature

Android puts a new version in the place of an old one only when both carry the same signature. So this project needs a key of its own, and it has to stay the same forever.

`python3 publish.py` takes care of it the first time:

1. It makes the key on your computer.
2. It gives it to your project on GitHub as the two secrets `ANDROID_KEY` and `ANDROID_CERT`. Nobody can read them there anymore, but GitHub can sign with them.
3. It keeps a copy in `~/.config/lyrics/android-signing`. Save that folder somewhere safe, for example on a USB stick. Never put it into the project.

Without the two secrets GitHub still builds the app, but leaves it out of the release. When the key is lost, a new one works as well, but everybody then has to uninstall the app once.

**Google wants to know who makes an app.** Google is bringing in a rule for phones that come with its services: apps should be registered by their maker, also when they do not come from the Play Store. It began in a few countries in September 2026, and more follow in 2027. An app that is not registered can still be installed, but the phone asks for a one-time setup and one day of patience. To spare people that, sign up in the [Android Developer Console](https://developer.android.com/developer-verification) and register the name `app.lyrics.show` together with your key.

#### macOS: a certificate from Apple

1. Join the [Apple Developer Program](https://developer.apple.com/programs/enroll/). Apple looks at it for a day or two.
2. Open **Xcode**, **Settings**, **Accounts**. Add your Apple account, choose your team, then **Manage Certificates**, **+**, **Developer ID Application**.
3. Open **Keychain Access**, **My Certificates**. Right-click *Developer ID Application*, **Export**, and give the file a password.
4. On [account.apple.com](https://account.apple.com) open **Sign-In and Security**, **App-Specific Passwords**, and make one.
5. Start `python3 publish.py --sign`, choose **1**, and answer the questions.

GitHub then signs the app and lets Apple check it before every release.

*By hand:* Settings, Secrets and variables, Actions, **New repository secret**:

| Secret | What goes in |
|---|---|
| `APPLE_CERTIFICATE` | the `.p12` file as text: `base64 -i certificate.p12` |
| `APPLE_CERTIFICATE_PASSWORD` | the password you gave the file |
| `APPLE_SIGN_IDENTITY` | the name of the certificate, `Developer ID Application: Your Name (ABCDE12345)` |
| `APPLE_ID` | the address of your Apple account |
| `APPLE_TEAM_ID` | the ten letters and numbers of your team |
| `APPLE_APP_PASSWORD` | the app-specific password, not the one of your account |

#### Windows: the Microsoft Store

The Store signs every app by itself, so people who get Lyrics there never see a warning. The version there also brings itself up to date.

1. Sign up as a developer on [storedeveloper.microsoft.com](https://storedeveloper.microsoft.com). For one person it is free.
2. In the [Partner Center](https://partner.microsoft.com/dashboard), **Apps and games**, **New product**, **MSIX or PWA app**, reserve a name. *Lyrics* alone is probably taken, so think of one of your own.
3. Open **Product management**, **Product identity**. The first three values below are there.
4. Start `python3 publish.py --sign`, choose **2**, and paste them.
5. Make a release. The page of the run (**Actions**, **Release**) has a file `microsoft-store` at the bottom. Unpack it: inside is `Lyrics-Windows-store.msix`.
6. In the Partner Center press **Start submission**, upload that file under **Packages**, and fill in the rest: text, pictures (`docs/pictures`), age rating. When it asks why the app needs *runFullTrust*, write that it is a desktop app that reads the media controls and the sound of Windows.
7. For every new version, upload the new file in the same place.

*By hand:* Settings, Secrets and variables, Actions, **Variables**, **New repository variable**:

| Variable | What goes in |
|---|---|
| `STORE_NAME` | Package/Identity/Name |
| `STORE_PUBLISHER` | Package/Identity/Publisher, begins with `CN=` |
| `STORE_SELLER` | Package/Properties/PublisherDisplayName |
| `STORE_TITLE` | the name that you have reserved |

#### Windows: a signature for the files on GitHub

Microsoft signs files for people in the USA and Canada, and for companies in more countries. Before you pay: the signature shows your name right away, but the blue window only goes away when enough people have installed a file with it.

1. Make an account on [portal.azure.com](https://portal.azure.com) with a paid subscription. Your legal name and address have to stand in its billing account.
2. Search for **Artifact Signing Accounts**, press **Create**, and choose the plan *Basic*.
3. In the new account, **Access control (IAM)**, give yourself the role *Artifact Signing Identity Verifier*. Then **Identity validations**, **New**, **Public**, and follow the check of your ID.
4. **Certificate profiles**, **Create**, **Public Trust**, with the validated name.
5. Search for **App registrations**, **New registration**, any name. In it, **Certificates & secrets**, **Federated credentials**, **Add**, **GitHub Actions**: your name, the name of the project, *Branch*, `main`. So GitHub needs no password.
6. Back in the signing account, **Access control (IAM)**, give this app the role *Artifact Signing Certificate Profile Signer*.
7. Start `python3 publish.py --sign`, choose **3**, and paste the values.

*By hand,* in the same place:

| Variable | What goes in |
|---|---|
| `AZURE_TENANT_ID` | Directory (tenant) ID, from the page of the app registration |
| `AZURE_CLIENT_ID` | Application (client) ID, from the same page |
| `AZURE_SUBSCRIPTION_ID` | the ID of your subscription |
| `SIGN_ENDPOINT` | the account URI, for example `https://eus.codesigning.azure.net/` |
| `SIGN_ACCOUNT` | the name of the signing account |
| `SIGN_PROFILE` | the name of the certificate profile |

Projects with a free license can also ask [SignPath](https://signpath.org) for a signature that costs nothing. They look at every project by hand, and prefer those that many people use already.

### Nothing private

`python3 tools/private.py` looks through all files for keys, tokens, passwords, addresses of people and names of private folders. `publish.py` runs it first, and GitHub runs it before every release and stops when it finds something. Your commits carry an address of GitHub instead of your own.

When a real key was in a file that you have pushed, deleting it is not enough: make a new key.

### Your own version of the app

You may change it, give it another name and publish it ([LICENSE](../LICENSE)). Then please:

1. Change `ID` in `ports/common.py`, so that both apps can live on one computer.
2. Keep `LICENSE` and both `NOTICES.txt`. The parts that others have made ask for it.
3. Change the icon: draw a new `ports/icon.svg` and run `python3 tools/icon.py`. It makes every size for the app, the website and all three systems.

---

## What is new

### 7.9

**Type along, a new game**
- The words of the song fall, and you type each one before it is sung. Begin with any word you see.
- Capital letters, accents and signs do not matter. Korean is typed the way it sounds, and Greek and Cyrillic work with their own keyboards.
- With a finger or a controller you pick the next letter out of four.
- At the end it says how many words a minute you typed. It has goals for every song, and the challenge of the day can ask for it.

**A year of music, on the page Songs**
- Every day of the last year as a square, your records, and the hour at which you listen most.
- Ten badges, from the first song to a hundred hours.
- **Save as a table** writes all your songs into a file for Excel, Numbers or Google Sheets.

**The words as a file, on the page Now playing**
- Save the words of a song with the times that Auto sync has found: as `.lrc` by line or by word, as `.srt` subtitles, or as text.
- Use a file of your own for a song: `.lrc`, `.srt`, `.vtt` or plain text. It is used from then on, before any library.

**For more people**
- *Lines for a screen reader* (Settings, Words): VoiceOver, NVDA and TalkBack read each line when it is sung.
- When your system asks for less motion, the show is calm from the start. *Everything* under Effects brings the moves back.

**Fixed**
- `P` in Cut the words, Night ride, Word tower and Orbit paused and went on again at once. Now it pauses.
- A song that plays on repeat counts every time, not only once.
- Time is counted in full while the window is in the background.
- Days in a row no longer break when the clocks change.
- The link to the website on the front page of the project leads to the website.

### 7.8.2

**Lyrics for Android**
- An app for phones and tablets with Android 10 or newer. It follows Spotify, YouTube Music, Apple Music and every other player, with their covers.
- The words can stay in a small window over other apps.
- Songs and mods from friends open with a tap, a song can be shared from Spotify, and a long press on the icon goes right to the games.
- Updates from inside the app, checked before Android installs them.

**Made for fingers, on every phone, tablet and touch screen**
- Hit the beat takes as many fingers as it has lanes. On a phone the road is as wide as the screen.
- Gestures in the show: tap twice to go back or on, swipe for another song, for all the words or for another look, two fingers for the size, hold for a picture of the line.
- The phone taps along when you hit, cut or catch something, and in Night ride you can lean to steer.
- A larger bar, all the words over the whole screen, and menus that also fit a phone on its side.

**New everywhere**
- **Your music in numbers** on the page Songs: how long, how many, which ones the most, with a poster to send. It is counted on your device and stays there.
- **A countdown to the new year** over the show, with fireworks at midnight.
- A setting that is changed in the first moment after the start is no longer lost.

**After closing: a new show for FNAF songs**
- The haunted fair and its machines are gone. These songs now play in a dark pizza parlor with a checkered floor.
- **Pizza parlor:** the words on the menu board, a lamp that stutters, lines on which the power goes out, and a steel claw that steals pizza.
- **Kitchen shutter:** it slams down with every line, and the claw tries to hold it open.
- **Missing posters:** every line on a new notice, in the beam of a flashlight.
- Steel doors slam between the scenes, and claws pull them open.
- A new background, *Checkered parlor*, and the skin for Hit the beat is now called *After closing*.
- That makes 53 themes. The band is made of people again.

### 7.8.1

**The haunted fair, for FNAF songs**
- Lyrics recognizes fan songs about *Five Nights at Freddy's*: more than 180 by title and singer, and every title that names the games.
- They play at a fair that closed long ago. A fortune-telling owl, a cracked carousel horse, an octopus at the organ and a moth in a lantern sing the lines in turns.
- The band turns into the same four machines, with metal joints and eyes that flicker. In Hit the beat they play beside the road.
- Two more new themes: on the *Talking board* a pointer moves over the letters by candlelight, and *Dead channel* shows the words between the noise of an old TV. That makes 51.
- Dark pictures, colors, scenes and rides that suit it.
- A skin for Hit the beat, *Haunted fair*, with colors of its own. With *Every song* these songs bring it along.
- *Haunted fair* is also a kind of music in *Now playing*, so any song can have it.
- All of it was drawn for Lyrics. The characters and logos of the games are not in the app.

### Website, December 28, 2026

Only the website has changed. The app is still version 7.8, so nobody has to update.

- Three new videos with sound: how Lyrics works, Hit the beat in 3D, and singing along in Korean.
- Each of them names a song that is good to try it with.

### 7.8

**Hit the beat in three dimensions**
- **Notes with a body:** 16 of them, from cubes, dice and gems to rockets, cats and rubber ducks. They turn slowly, quickly or on the beat, and can hop.
- **Roads that go somewhere:** long bends, hairpins, hills, a roller coaster, a corkscrew. At the pads they stay put, so the timing reads the same.
- **Six views,** from low above the road to high over it.
- **A world beside the road:** a city, a tunnel, arches, speaker towers, a forest, outer space and more. All of it moves with the beat.
- **3D glasses** in red and cyan.

**More of everything for Hit the beat**
- 32 new skins, 48 in all. *Surprise me* picks one, *Mix everything* throws the dice for every part, and a new skin can come with every song.
- 13 new shapes, 12 roads, 16 sets of colors, 8 kinds of hits and 8 letterings. New are also 6 kinds of pads, 6 kinds of tails, and flames, lights or speed lines on a long streak.
- A sound for every hit, if you like: click, clap, drum or chime.
- Notes that drift, switch lanes, grow or blink on their way, for 5% more points.
- The page of the skins has parts now, and eight looks can be saved.

**Nothing covers anything anymore**
- In a game the bar at the bottom is a small dock in a free corner. It steps aside whenever a screen has buttons of its own, like *Who is playing?*, a break, the settings or a result. Before, it lay on top of them.
- On narrow windows four players stand two by two, the pages of the settings fit, and the words of *Night ride* no longer run through the energy.
- The page that is open in the settings of Hit the beat can be read again.
- A new check looks at every button on every screen of every game, on wide and on upright windows.

**New in the app**
- **A picture of a line:** `P` turns the words that are sung into a small poster to keep or to send.
- **Colors and things to collect** for *Cut the words*, *Night ride*, *Word tower* and *Orbit*.
- **Always calm:** no flashes and no shaking in the show, too. Games, Effects.
- **A new icon:** two marks of a quote that are two notes as well.
- *About* shows what is new in this version first, and folds the rest away.

**For people who build on it**
- Lyrics is made by Joriel Fairbanks. The license, every file of the source, the programs, *About* and the website say so.
- `ports/icon.svg` is the only drawing of the icon, `tools/icon.py` makes every size of it.
- Skins of mods can use all of the new parts.

### 7.7

**A new interface**
- The menu has a quiet list with icons at the side, in groups. A small player at its foot shows the song and controls it, on every page. On phones the pages stand at the bottom.
- Settings that belong together are one card. *Off* and *On* is one switch, and it answers to its whole name. What is rarely needed is folded away, and the search still finds it.
- *Now playing* begins with what people do most: all the words, surprise me, play a game.
- The page *Games* shows every game as a card. Open one for its level, its extras and the goals for the song that is on.
- The home screen has four large buttons, your players, and the songs from before.
- The bar at the bottom says what its buttons are, and has one for the words.

**Two new games, and more in the others**
- **Word tower:** every word swings in on a crane. Let go right when it is sung. One button is enough.
- **Orbit:** turn a shield around a record and catch the words from every side.
- **Extras** in the action games: double points, a shield, a magnet, energy. A long combo brings a **fever**, in which everything counts double. You see how you do against your best run.
- **Three goals** for every song in every game, a **challenge of the day**, and one **level** that grows with everything you play.
- *Cut the words* has hard words that need two cuts. *Night ride* has ramps with notes in the air, and pays for close calls. Both can be played *Faster* or with *One life* for more points.
- *Fill the gaps* has golden words, a safety net and, if you like, three lives. At the end it shows the words you missed.
- *Name that song* has three jokers, points that grow with every right answer in a row, and a round of one minute.

**20 more themes for the words, 48 in all**
- Old television, Mixtape, Museum, Theater, Bus sign, Postcard, Treasure map, Building plan, Recipe, Ticket, Crossword, Skywriting, Beach, Paper lanterns, Space, Sheet music, Fridge magnets, Cross stitch, Magazine, Jukebox.
- **Themes in Hit the beat:** they play on a screen above the road. *Themes* in the panel of the game or the key `T` switches them on and off.

**Sound for the demo, and videos on the website**
- Both demo songs have music now. Tune, words and sound were made for this app, by `tools/music.py`. They come with notes for Hit the beat.
- The website shows the app in three videos with sound.

**Better words**
- Lyrics files from many hands are put into one form first: several times in front of one line, a shift for the whole file, codes like `&amp;`, notes about who wrote the song, and marks like *[Chorus]* no longer show up on the stage.
- The library sometimes gave another song of the same artist, or a song with a similar name. Title, singer and length have to fit now.
- When the library does not answer, Lyrics asks again a little later, not only with the next song.
- Titles with *live*, *edit* or *mix* inside of another word are no longer cut (*Alive*, *Meditation*).
- Lines in Japanese, Chinese and Thai are cut into words. Before, a whole line was one giant word.

**Handy**
- `←` `→` go five seconds back and on, with `Shift` to another song. `↑` `↓` make the words larger and smaller.

**Smoother**
- While the menu is open, everything behind it rests. In our measurement the page *Settings* needs 40% less work than before.
- The page *Styles* draws only the themes that can be seen, and needs less than half of the work while it stands still, with 20 more of them.
- The strip with the timing draws a quarter of what it did.

**Repaired**
- A lone *0* on the page Help, and a list of best scores that grew without an end.

### 7.6

**Updates from inside the app**
- *Settings, About, Update* gets a new version, compares it with its checksum, installs it, and opens Lyrics again. On macOS, Windows and Linux. Settings, mods, songs and scores stay.
- It shows what is new before you decide, and says in plain words when something goes wrong. The old version stays complete until the new one is in its place.
- *By themselves* installs new versions while nothing plays and nobody uses the app, wherever no password is needed.
- The version in the browser says when a newer one is ready. Before, it showed the old one until it was opened twice.

**New and handy**
- **Find anything:** `Ctrl K`, on a Mac `⌘K`. Settings, pages, games, themes, songs from before, and things to do.
- **All the words:** `A` opens the whole text on one side. Choose a line to go there, or sing a part again and again.
- **Everything in one file:** *Settings, Data* saves settings, scores, timings, songs and mods, and brings them back on another computer.
- **Stop the music** after this song or after a while, in *Settings, Sound*.
- **The screen stays on** while a song plays, in *Settings, Window*.
- `F` and `F11` for the full screen.

**Smoother**
- Every visit to the page *Now playing* left a small drawing loop behind that never ended. After five visits that made about 97,000 drawing steps per second for nothing, until the app was closed. It is gone.
- The listener also went on working as if that page was still open. It rests again.
- On a Mac, Spotify and Apple Music now tell Lyrics when something changes. So it asks them less often while the music is paused, while the window is hidden, and once a song is synced.
- When nothing plays and nobody is there for three minutes, the home screen draws at a third of its speed.
- Words are fitted into the themes with fewer tries.

**Privacy and what your computer needs**
- A [privacy statement](#privacy), also on the website and under *Settings, About*.
- [What your computer needs](#what-your-computer-needs), at least and better.

### 7.5

**Link your players, in every version**
- *Menu, Players* is the same page on macOS, Windows, Linux and in the browser now. Spotify, Apple Music, YouTube Music, YouTube, TIDAL, Deezer, Amazon Music, SoundCloud, Qobuz, Pandora and Bandcamp each have their own row with a button that opens and links them.
- Linked players come first when several play at once. *Only linked ones* leaves videos and games alone.
- **Music on another device.** A Spotify account follows and controls your phone, your TV or a speaker, and brings your playlists along. Last.fm and ListenBrainz tell which song plays. They work in every version, and no password ever goes to Lyrics.
- Pause, play and the next song show up at once on Windows and Linux, not only in the next second.
- [Link your players](#link-your-players) explains it step by step.

**Windows, rebuilt**
- Apple Music for Windows works. It was not recognized before, and because it writes artist and album into one field, its songs never got their words.
- The window is quiet when it is small in the task bar or hidden: it stops drawing and gives memory back. Before, it went on drawing at full speed.
- Windows no longer slows the show down while you work in another window.
- The sound reaches the page as data. Before, the page had to read a new little program about thirty times a second.
- Players tell Lyrics when something changes, so it no longer asks for every title and cover all over again.
- The graphics driver gets the pictures ready while nothing plays, and keeps them for the next start.
- Covers show up in the bar and in the list of the last songs.

**Safe downloads**
- One line for the terminal installs the newest version on a Mac, on Windows and on Linux, checks it against its checksum, and does not lead to a warning. It is on the website and in the README.
- `python3 publish.py --sign` prepares downloads without any warning: a certificate from Apple, the Microsoft Store, or a signature for Windows.
- [Why macOS and Windows warn](#why-macos-and-windows-warn), and how to be sure about a file.

**For testers:** `lyrics --try` opens the window, plays the demo, and says how fast this computer draws.

**Fixed**
- Names of videos in a browser lose *(Official Video)* and the like, so that their words are found.
- *Play again* also works for songs that did not come from Spotify.

### 7.4

**The project on GitHub**
- `python3 publish.py` puts the project on GitHub with one command, or repairs one that does not work there: folders that are one level too deep, a website that is switched off, a release with files missing. `--status` says what works.
- On a Mac it builds the version for macOS on the spot. Together with the finished ones for Windows and Linux, all three are on the page Releases after a few minutes.
- When one system fails, the others get their files all the same.
- All guides have numbered steps now. New ones: *First steps*, *Every setting*, *Questions and answers*, and everything on one page.
- `python3 install.py` uses the finished package that comes with the download, so nothing has to be built.

**Fixed**
- Words of a song pack without times are used, too, and Auto sync finds the times.
- The word *false* no longer shows up in the note maker and in Fill the gaps.

### 7.3

**Linux on the graphics card**
- With the closed NVIDIA driver, Lyrics told its web view to draw with the processor, so the show crawled on the fastest card. That is gone. It now draws on the card, on Wayland as well, and watches itself: when the window stays empty, stands still or falls over, the next way gets its turn, and what works is remembered.
- **A second engine.** When Chromium, Chrome, Brave, Edge or Vivaldi is installed, the show opens in a window of it, without tabs and with a profile of its own. In our tests that was two to four times as fast as the engine of the desktop. Nothing is bundled or downloaded. Settings, scores and timings move along by themselves, in both directions.
- *Settings, Graphics, Engine* shows what draws the show and whether the card is used, and switches between the two. In a terminal: `lyrics --engine auto`, `browser` or `own`.
- When the card is not used, the same page says why and what to install. `lyrics --check` names cards, drivers, desktop and engine.

**Arch, Manjaro, EndeavourOS, CachyOS** get a package of their own: `sudo pacman -U Lyrics-Linux-x86_64.pkg.tar.zst`

**Fixed**
- Linux: a text copied in Lyrics stays on the clipboard, also on Wayland.
- Windows: the name of the graphics card has no stray characters behind it any more.

### 7.2

**Made for big screens**
- *Ultra* in 4K takes a third to two thirds of the work it took. Every drawing on top of the others had as many dots as the screen, and their memory was given back and asked for again all the time. Now each level has a limit for the dots, and the drawings share their memory. Words, notes and buttons are as sharp as before.
- The words are painted once and then only moved, also while the camera zooms.
- The menu takes half of the work. What shines through it is made from a few dots of the picture itself.
- Landscapes are a third smaller, and empty drawings are not laid over the window any more.
- Hit the beat draws its road with as many dots as it needs, and in step with the show.

**A steady frame rate on every screen**
- Screens with 75, 100, 144 or 165 Hz got an uneven 37 to 55 pictures per second on *High* and below. Now a picture lasts for one, two or three changes of the screen, so 144 Hz gives 72 or 144.
- When it is too much, first the number of pictures goes from 144 to 72, then the picture gets softer, and only then the level goes down. It no longer takes a slow computer for a slow screen, or a fast screen for a slow computer.
- When softer pictures don't help, they stay sharp, and the app says that something else keeps the computer busy.

**What slows this computer down?**
- *Settings, Graphics* shows how the last minutes of the show went, and says what is wrong when the graphics card is not used, when Windows picked the small one of two, or when the screen only gets 30 pictures per second.
- *Copy these numbers* puts everything somebody needs to help you into one text.
- Windows: Lyrics asks for the fast graphics card when there are two. `Lyrics.exe --check` names them.

### 7.1

**Windows and Linux**
- Lyrics is a real app on Windows and Linux now: a native window, every player of the computer, the sound of the computer for the beat and Auto sync, keys that work everywhere, a small window in a corner, pictures of the show, files that open with a double click.
- No browser comes along. The programs are 4 to 7 MB, and the rest is fonts and what the listeners have learned.
- Commands such as `lyrics --toggle` for scripts and for keys of your desktop.

**Mods for everything**
- New things to add: effects with a name, rides, pictures of the sound, people for the band, kinds of music, moods, players, places for words, languages, keys, buttons.
- Leave things out, react to words that come together, and put your own code around any part of the app.
- A template and an example for each of them, and the menu in another language with one file.

**The project**
- One folder for all systems. GitHub builds, tests and publishes it by itself.
- A website with all guides, a reference, lists of all names, and the app to try.
- The app says when there is a new version, and has a button to report a problem.

### 7.0

**Games**
- Hit the beat for up to four players side by side: versus, together or as a battle. Every controller is a player of its own, two people can share a keyboard, and the computer fills in.
- Cut the words: every word flies up and wants to be cut when it is sung.
- Night ride: a fast bike on a road where the words stand exactly where they are sung.
- While a game runs, everything that shakes, flashes, turns the picture or gets in front of it is left out.
- The result leaves a few seconds after the next song has started.

**Mods**
- Mods can change or add anything: backgrounds, letters, entrances, line transitions, words, themes, skins, sounds, songs, games, pages and code.
- A page to switch them on and off, an editor with mistakes in plain words, and a template that has one of everything.
- Reel lyrics, the first mod, is on from the start: 14 ways for one line to cut into the next, the way short videos do it, three caption styles and a theme.

**Songs**
- Notes of your own for any song: play along to record them, or put them one by one.
- Songs, mods, looks and scores travel as one `.lyrpack` file. The score of a friend runs along in the game until it is beaten.
- When somebody has another version of the song that starts earlier or later, the notes find their place by ear.
- SaWaDiKa by LISA has a show of its own.

**The app**
- Controllers work in every menu.
- The bar with the controls stays away while the mouse steers a game.
- A real menu bar, files that open with a double click, and a page that says what is new.
- Every lettering keeps its look while the words are sung, a long word stays clear of its neighbors, and Rainy, Clouds and Neon signs are drawn anew.
- The heaviest letterings run two to three times as fast on small computers.
- Mods cannot reach files or programs: only the app itself has the key to the window around it.
- The source is split into about 150 small parts, one script puts them together, and the installer leaves a copy that is ready for GitHub.

### 6.0

- 28 themes for the words: texting, code, letter and breaking news are back, and 20 are new.
- A new opening with cover and title, 13 pictures drawn anew, accents in every lettering.
- The 16 slowest pictures need less than half of the work.

### 5.0

- The band moved onto a stage behind the words, and the app hears far better which instruments play.
- Six graphics levels, and a test that picks one.
- A big K-pop pack: concepts, a dance group, light sticks, fan chants, Korean with reading help.
- A version for every browser, and a guide for bringing the app to other systems.

### 4.0

- Fill the gaps and Name that song.
- A menu, settings, a home screen, and links to music players.
- More than 350 new pictures, scenes, moves and letterings, a look for every genre, and shows that turn when the mood of a song turns.

### 3.0

- Auto sync is faster, and more accurate with odd lyrics.
- Skins, lessons, practice, medals and much more for Hit the beat.

### 2.0

- Expert became Expert+, and there is a new Expert between it and Hard.
- Keys that can be changed, and controllers.

---

## Privacy

*Last changed on December 31, 2026. It covers the Lyrics app for macOS, Windows, Linux and Android, the version that runs in the browser, and this website.*

**In short: Lyrics has no accounts, no ads and no tracking. The people who make it do not receive any data about you. What the app knows stays on your device. To find the words and the look of a song, it asks a few public services for that song, and nothing else.**

### What stays on your device

- **Your settings, scores, mods and songs**, the last 60 songs that were shown, the words that were found, and the timing that the app has worked out for them.
- **The sound.** With *Listen to the music* switched on, the app follows the sound that your device plays, to find the beat and the singing. It works this out on your device. Short pieces of sound are written to a temporary folder for that and deleted right after. No sound is kept, and none is sent anywhere. The versions for Android and for the browser use the microphone or the sound of another tab only when you choose that, and your phone or browser asks you first.
- **What you hear.** The app counts how long songs play, for *Your music in numbers* and *A year of music*, and at which hour of the day. That list stays on your device. *Settings*, *Data* switches it off and deletes it.
- **On Android** the app sees which song other apps play, once you have switched that on. Android calls this access to notifications. The app does not read, keep or send notifications. With *Listen to the music* it uses the microphone, as described above.
- **Linked players.** On this device the app only asks your players what is playing. It never sees your password.
- **Linked accounts** (Spotify, Last.fm, ListenBrainz), if you add one: the key that the service hands out, or the user name you typed. Lyrics never asks for the password of a service. **Unlink** deletes it.

### What is sent, and to whom

| When | To whom | What |
|---|---|---|
| A song plays | [LRCLIB](https://lrclib.net), an open library of lyrics | artist, title and length of the song |
| A song plays | Apple, the search of the iTunes Store | artist and title, to find the kind of music and a cover |
| A song has a cover | the service that your player names, for example Spotify | a request for that picture |
| Once a day | GitHub | a question for the number of the newest version. You can switch this off under *Settings*, *About* |
| You press *Update*, or new versions install themselves because you said so | GitHub | a request for the new version |
| You have linked an account | that service: Spotify, Last.fm or ListenBrainz | a question for what is playing, and your commands such as play and pause |
| You save a Spotify link | Spotify | that link, to find its name |

As with every request on the internet, these services see your IP address. The requests carry no name, no number that stands for you, and nothing else about you or your device beyond what every program or browser sends. What the services do with a request is written in their own privacy policies.

The app sends nothing else by itself: no statistics, no crash reports, no list of what you listen to.

### What only leaves your device when you want it

- **Files for friends.** When you share a song, a mod or a score, the file has in it what you see on the screen for it. You decide who gets it.
- **Save everything** puts your settings, scores, timings, songs and mods into a file on your device. The keys to linked accounts are not in it.
- **Report a problem** opens a form on GitHub in your browser, with the version of the app and your system filled in. You see everything before you send it. What you post there is public.
- **Mods** are made by other people. A mod with code in it can contact websites of its own and see what the app has stored. The app asks before it adds one. Only add those that you trust.

### This website

It sets no cookies, counts no visitors and loads nothing from other companies. The version of the app that you can try here keeps its settings in your browser, on your device. The website is hosted by GitHub Pages, and GitHub stores the IP addresses of visitors for security: [GitHub's privacy statement](https://docs.github.com/site-policy/privacy-policies/github-general-privacy-statement). GitHub shows the people who make Lyrics totals only, such as the number of downloads.

### The parts that draw the window

The app shows its window with the web view of your system: WebKit on macOS and Linux, Microsoft Edge WebView2 on Windows, Android System WebView on Android, or a Chromium browser that you have installed on Linux. These belong to Apple, Microsoft and others, and your system keeps them up to date. They may contact their makers the way they do for every other app. The privacy settings of your system apply to them.

### Children

Lyrics does not collect data from anybody, so it does not collect data from children either.

### Look at it or delete it

The people who make Lyrics have no data about you, so there is nothing that they could show you, correct, sell or delete. You have all of it yourself:

- **In the app:** *Settings*, *Data* clears the list of songs and the settings. *Players*, *Unlink* removes an account.
- **Everything:** remove the app and then its folder. [Where it is](#where-all-of-this-is-kept)
- **In the browser:** delete the data of this website in the settings of your browser.

### Changes and questions

When something in this statement changes, the date at the top changes with it, and [the history of this file](../../../commits/main/docs/PRIVACY.md) shows what was different before. The code of the app is open, so everybody can check what is written here.

Questions go to the page of the project on GitHub, under **Issues**. For something that should not be public, use **Security**, **Report a vulnerability**.

---

## Security

Please do not write about a security problem in a public issue. Open the page **Security** of this project on GitHub and choose **Report a vulnerability**. Only the people who make the app can read it. They answer within a week, and you are named in the notes of the version that fixes it, if you like.

The newest version is the one that gets fixes.

### What the app does to protect you

- **Code in mods** runs in the page, not on your computer. It cannot read files, start programs or see the key that the page uses to talk to the window around it. It can see what the page itself keeps: settings, scores, and the ticket of a linked account. The app asks before it adds a mod with code in it, so only say yes to those that you trust.
- **Linked players** are only asked what they play. A linked account ([which ones](#music-on-another-device)) gets no password from you: Spotify asks you in your own browser and hands the app a ticket that is good for looking at the player, controlling it and listing playlists, and for nothing else. It stays on your computer, goes only to Spotify, and **Unlink** throws it away.
- **Signing in** comes back through a small server that listens on this computer alone, only while you sign in, and only for one answer. An answer that does not belong to your sign-in is thrown away.
- **The window** of the Windows and the Linux port answers a short list of questions as data. It runs no commands. Paths and names are checked twice, in the page and in the window.
- **On Linux** the show may be drawn by a browser that you have installed. It gets a profile of its own, so it sees nothing of your tabs, passwords or history. Only Lyrics can talk to it, and the small server that gives it the page answers this computer alone and has nothing but the files of the app. A browser may also contact its maker when it starts, the way it always does.
- **The sound** of your computer is worked on in memory and on your own disk, and deleted right after. Nothing of it leaves the computer.
- **From the internet** the app asks for the words of the song ([LRCLIB](https://lrclib.net)), its cover and genre (the search of the iTunes Store), and once a day whether there is a new version (GitHub). The last one can be switched off under Settings, About. When you have linked an account, it also asks that service what is playing.
- **New versions** come only from the releases of the project that the app was built from, over an encrypted connection, and only when their checksum is the published one. The window decides that, not the page, so no mod can have something else installed. On Linux the package manager asks for your password as always.
- **Releases** are built by GitHub from the code that everybody can see. `gh attestation verify <file> --repo <owner>/<project>` proves it, and `SHA256SUMS.txt` has a checksum for every file.
- `tools/private.py` looks for keys, passwords and private data in the project after every push.
