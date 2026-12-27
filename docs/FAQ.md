# Questions and answers

## About the app

**What does it cost?**
Nothing. There are no ads, no account and nothing to buy.

**Do I need Spotify Premium?**
No. Lyrics looks at what your computer plays. How you pay for the music, and where, makes no difference.

**Which players work?**
Windows and Linux: every player that shows up in the media controls of the system. Mac: Spotify, Apple Music, and music sites in Safari, Chrome, Edge, Brave, Arc, Vivaldi and Opera. In a browser without installing: files of your own, another tab, or the room.

**Does it work without internet?**
Songs that you have played before keep their words. New ones need a connection for a moment. The demo, the lessons, mods and songs with their own sound work without it.

**Does it work on a phone?**
The version in the browser does, with files of your own or with what it hears in the room. There is no app in the stores of Apple and Google.

**Is it safe?**
The code is open, and GitHub builds the files from it. [What the app does and does not do](../SECURITY.md)

## About songs

**Where do the words come from?**
From [LRCLIB](https://lrclib.net), an open library that everybody can add to. No words are part of this project.

**A song has no words. What can I do?**
1. Open **Now playing** and press **Look for other lyrics**.
2. Nothing there? Add the song on [lrclib.net](https://lrclib.net). It takes effect when you play it the next time.
3. Or keep words of your own in a [song pack](SHARING.md#words-of-your-own).

**The words are wrong.**
Same button. It shows all versions that the library has.

**Why are the words better the second time?**
The first time Lyrics listens. After that it knows when every word is sung, and when the song turns.

**Can it translate?**
Not by itself. Songs in Korean show how they sound in Latin letters. A [mod](MODDING.md) can add more.

## About speed

**Which computer do I need?**
Any. There are six levels, and *Potato* needs no graphics chip.

**It is slow on Linux.**
1. Install a browser it can use. Arch: `sudo pacman -S --needed chromium`. Debian: `sudo apt install chromium`. Fedora: `sudo dnf install chromium`. Ubuntu: the `.deb` from [google.com/chrome](https://www.google.com/chrome/). Browsers from Snap and Flatpak don't count.
2. Open **Settings**, **Graphics**, **Engine**. It has to name your graphics card.
3. NVIDIA: install the driver from NVIDIA (`nvidia-open` on Arch), not nouveau.
4. Still slow? `lyrics --check` in a terminal shows what is used.

**It is slow in 4K.**
Take *Ultra*, not *Extreme*. *Ultra* is made for 4K. [More](USING.md#graphics)

## About making things

**Do I have to know how to program?**
No. Most mods are a few names and numbers in a small file, and the app has a working example of each kind.

**Can I use a picture from the internet?**
Only when its maker allows it. The same goes for sounds and fonts, above all when you share the mod.

**Can I change the app itself?**
Yes, and publish your version, too. [How to begin](../CONTRIBUTING.md), and [what to keep in mind](PUBLISHING.md#your-own-version-of-the-app).

**How do I put it on GitHub?**
One command: `python3 publish.py`. [Every step](PUBLISHING.md)
