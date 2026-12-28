# Install Lyrics

There are two ways. Both end with the same app.

- **One line for the terminal.** The quickest way, and macOS and Windows do not warn.
- **A file from the page [Releases](../../../releases/latest).** You open it like any other download.

## With one line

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

## With a file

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
| Phone, tablet, Chromebook, or just to try it | the version in the browser, see below |

Linux computers with an ARM chip take the files with `arm64` in their name.

## macOS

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

## Windows

1. Open `Lyrics-Windows-setup.exe`.
2. Your browser or Windows may warn you, because they have not seen this file often. In the browser: **Keep**. In the blue window: **More info**, then **Run anyway**.
3. Go through the installer. It installs for you alone and needs no administrator.
4. Open Lyrics from the Start menu. It is also a small symbol next to the clock.
5. Play a song in Spotify, Apple Music, a browser or any other player that shows up in the media controls of Windows. [Link your players](PLAYERS.md) says how to choose between them.

Step 2 falls away when you install it [with one line](#with-one-line).

Lyrics draws with WebView2, which is part of Windows 11 and of nearly every Windows 10. If it is missing, Lyrics says so and opens the download.

*To remove it*, open Settings, Apps, Lyrics. Mods and songs stay in `%LOCALAPPDATA%\Lyrics`.

For many computers at once: `Lyrics-Windows-setup.exe /S` installs without questions.

## Why macOS and Windows warn

They mark every file that comes from a browser, and ask before a marked program runs for the first time. The question goes away when the maker of the program is known: on a Mac with a certificate from Apple that costs 99 dollars a year, on Windows with a signature and enough people who have installed the file. This project is made by people in their free time and has neither, unless the page Releases says otherwise.

The warning does not mean that something was found in the file. What you can do to be sure:

- The code is open, and GitHub builds the files from it, in front of everybody.
- `SHA256SUMS.txt` on the page Releases has a checksum for every file.
- `gh attestation verify Lyrics-Windows-setup.exe --repo <owner>/<project>` proves that a file was built by GitHub from this code.
- Files from the terminal are not marked, so [the line above](#with-one-line) does not lead to a warning. It checks the file against its checksum instead.

Linux does not ask. The package manager only says that the file does not come from its own sources.

Makers of the app find out how to get rid of the warning under [Downloads without a warning](PUBLISHING.md#downloads-without-a-warning).

## Linux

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

### Get it fast

Lyrics has two engines on Linux and picks the better one by itself:

- **A browser that is installed**: Chromium, Chrome, Brave, Edge or Vivaldi. The show opens in a window of it, without tabs, with a profile of its own that has nothing to do with your other tabs. In our tests this was two to four times as fast as the other one. Browsers from Snap or Flatpak live in a cage and cannot be used for this.
- **WebKitGTK**, which comes with the package. It is always there and needs no browser.

Step by step:

1. Install one of these browsers, if none is there. Arch: `sudo pacman -S --needed chromium`. Debian: `sudo apt install chromium`. Fedora: `sudo dnf install chromium`. Ubuntu: the `.deb` from [google.com/chrome](https://www.google.com/chrome/).
2. With an NVIDIA card, use the driver from NVIDIA, not nouveau. On Arch that is `nvidia-open`.
3. Quit Lyrics and open it again.
4. Look at **Settings**, **Graphics**, **Engine**. It says what draws the show, and whether the graphics card is used. There you can also pick one of the two yourself.
5. Not the graphics card? `lyrics --check` in a terminal names the cards, their drivers and the engine. [What to do then](TROUBLESHOOTING.md#it-stutters)

Lyrics follows every player that speaks MPRIS: Spotify, Firefox, Chrome, VLC, Rhythmbox, Strawberry, mpv with its plugin and most others. It hears the sound through PulseAudio or PipeWire. Two things depend on your desktop:

- The **symbol in the bar** needs a desktop that shows such symbols. On GNOME that is the extension AppIndicator.
- **Keys that work everywhere** are not allowed on Wayland. Put `lyrics --toggle`, `lyrics --playpause` and so on onto keys in the settings of your desktop instead.

Mods and songs are in `~/.local/share/lyrics`.

## In the browser

1. Open the website of this project and press **Try it in the browser**.
2. Press **Play the demo**, or **Choose music** for files of your own. In Chrome and Edge on a computer it can also listen to another tab.

Nothing is installed, and it works on every system.

Chrome, Edge and Safari can keep it like an app: **Install** in the address bar, or on an iPhone **Share**, **Add to Home Screen**. It then also starts without internet.

What a browser cannot do: see what other apps play, stay on top of other windows, and open `.lyrpack` files with a double click (Chrome and Edge can do that once it is installed).

## New versions

Lyrics looks once a day whether there is a new version and tells you on the home screen and under Settings, About. Nothing is installed by itself.

1. Quit Lyrics (on Linux `lyrics --quit`).
2. Take the new file from the page Releases.
3. Install it over the old one, the same way as the first time. Settings, mods, songs and scores stay.

## Is the file real?

Every release has a file `SHA256SUMS.txt` with the checksums. And GitHub signs what it has built, so you can check where a file comes from:

```
gh attestation verify Lyrics-macOS.dmg --repo owner/project
```

## Build it yourself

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

Lyrics for Windows can also be built on Linux: `sudo apt install gcc-mingw-w64-x86-64 nsis`, then `python3 ports/windows/package.py`.

To try changes to the page you need none of this, only Python: `python3 build.py --serve`.
