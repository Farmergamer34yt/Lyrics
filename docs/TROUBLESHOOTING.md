# When something does not work

Start with the first point that fits. If nothing helps, open **Settings**, **About**, **Report a problem**.

## No words

- The song is not in the open library that Lyrics asks ([LRCLIB](https://lrclib.net)). Open **Now playing**, **Look for other lyrics**: sometimes they are there under another name. Everybody can add songs to the library, and a [mod](MODDING.md#a-place-for-words) can bring another one.
- Live versions, remixes and sped-up versions often have a name that nobody knows. The same button helps.
- Is there a connection to the internet? Words of songs that you have played before are remembered.

## The download is called dangerous

- macOS: *Apple could not verify*. Windows: *Windows protected your PC*. Browser: *not commonly downloaded*. All three only say that the maker is new to them. [Where to click, and why it happens](INSTALL.md#why-macos-and-windows-warn)
- [One line for the terminal](INSTALL.md#with-one-line) installs the same app without the warning.
- A virus scanner names a virus? Compare the file with its checksum in `SHA256SUMS.txt` first. When it is the same, it is a false alarm: tell the maker of the scanner, and [report it](#tell-us-about-it).

## Nothing happens when a song plays

**On every system**: open **Players** and look at *Which players count?* With **Only linked ones**, all others are left out.

**On a Mac**: open **Players** and press **Link** next to the app or the browser that you use. If you have pressed No when macOS asked, open System Settings, Privacy & Security, **Automation**, and switch the player on for Lyrics.

For music sites in a browser, one switch is needed in the browser itself. *Chrome, Edge, Brave, Arc*: in the menu bar **View**, **Developer**, **Allow JavaScript from Apple Events**. *Safari*: Settings, Advanced, **Show features for web developers**, then **Developer**, **Allow JavaScript from Apple Events**. Firefox does not have this switch, so it cannot be read on a Mac.

**On Windows**: press the volume keys or open the quick settings next to the clock. If Windows does not show the song there, it does not know about it, and neither does Lyrics. In Spotify: Settings, Display, **Show desktop overlay when using media keys**. The old iTunes does not tell Windows about its songs, but the app *Apple Music* from the Microsoft Store does. In Firefox: `media.hardwaremediakeys.enabled` in `about:config` has to be true.

**On Android**: is the switch on the home screen on? Greyed out, or gone? [Here are the steps](INSTALL.md#android). Some phones end apps in the background to save power: Settings of the phone, Apps, Lyrics, Battery, **Unrestricted**.

**On Linux**: `playerctl metadata` shows what your desktop knows. Players from a Flatpak or a Snap are seen as well, as long as they are allowed to talk to the session bus.

## No beat, no band, no Auto sync

- Is **Listen to the music** on, under Settings, Sound? *What it hears now* shows whether something arrives.
- **Mac**: System Settings, Privacy & Security, **Screen & System Audio Recording**, lower list, Lyrics has to be on. Then quit Lyrics and open it again.
- **Windows**: Lyrics hears the device that is set as the output of Windows. A player that takes the device for itself (*exclusive mode*, often in programs for hi-fi) cannot be heard.
- **Linux**: Lyrics needs PulseAudio or PipeWire with `pipewire-pulse`. In `pavucontrol`, **Recording**, Lyrics should listen to the *Monitor* of your speakers.
- **Android**: the phone listens through its microphone. With headphones it hears nothing.
- Music that plays on another device (a phone, a speaker in the next room) does not go through this computer. The words still come in time, but there is nothing to hear.

## The words are early or late

- Play the song once from the start to the end with Auto sync on. The second time they sit.
- Move the timing under **Now playing**, or press `K` right when a line begins.
- Late with wireless headphones, for every song? Set *Sound arrives later* under Now playing.

## It stutters

- Settings, **Graphics** says when something is wrong with the computer, and what helps:
  - *The graphics card is not used.* Install its newest driver and start the computer again. Over a remote desktop it cannot be used.
  - *Two graphics cards, and the slower one is used.* Windows: Settings, System, Display, Graphics. Add `msedgewebview2.exe` (it is in `C:\Program Files (x86)\Microsoft\EdgeWebView\Application`, in the folder with the highest number) and choose *High performance*. On a desktop computer, also look where the cable of the screen goes: it belongs into the card, not into the board.
  - *This screen only shows 30 pictures per second.* Windows: Settings, System, Display, Advanced display. If 60 Hz is missing there, the cable or the plug is too slow for 4K. With HDMI, both plugs need HDMI 2.0 or newer and the cable should say *Premium High Speed*. DisplayPort is fine as it is.
- **Auto**, **Test again**, or a lower level by hand.
- Close games and other programs that draw a lot. They share the graphics card with the show.
- A laptop on battery slows itself down. Plug it in to see whether that is it.
- Still slow? Let the show run for a minute, press **Copy these numbers** on the same page, and paste them into a report.
- **Linux**: install Chromium, Chrome, Brave, Edge or Vivaldi, and Lyrics uses it to draw the show ([why](INSTALL.md#get-it-fast)). *Settings, Graphics, Engine* shows what is used, `lyrics --check` names cards and drivers. NVIDIA cards need the driver from NVIDIA, with nouveau they are slow.

## The window stays black or empty

- **Linux**: wait a moment. When nothing is drawn for 14 seconds, Lyrics tries the next way by itself and remembers it. To choose one yourself:
  - `lyrics --engine own` uses the engine that is built in, `lyrics --engine browser` the browser, `lyrics --engine auto` lets Lyrics decide again
  - `LYRICS_BROWSER_ARGS=--ozone-platform=x11 lyrics` puts the browser onto X11, if its window flickers on Wayland
  - `WEBKIT_DISABLE_DMABUF_RENDERER=1 lyrics --engine own` is the slow way that always works
- **Windows**: update *Microsoft Edge WebView2 Runtime*, and the driver of the graphics card.
- Start with all mods off: on the page Mods, or rename the folder `Mods`.

## The update does not work

- *This version is still being put together*: GitHub needs about half an hour for a new version. Try it again later.
- *GitHub does not answer*: is the computer online? A company or a school may block GitHub.
- *This desktop has no window that asks for your password* (Linux): small desktops such as Hyprland or Sway need a program for that, a polkit agent, for example `hyprpolkitagent` or `polkit-gnome`. Or take the line that Lyrics shows you.
- *Move Lyrics to the folder Applications first* (Mac): the app was opened from the folder Downloads or from the disk image.
- *Lyrics was prevented from modifying apps on your Mac*: open **System Settings**, **Privacy & Security**, **App Management**, switch Lyrics on, and press **Update** once more.
- *Android did not install it*: allow Lyrics to install apps when Android asks, or get the file from the page of the project.
- Whatever it is, on a computer [the line for the terminal](INSTALL.md#with-one-line) works. Nothing is lost: the old version stays complete until the new one is in its place.

## The keys that work everywhere do not work

Another program may use the same keys. On Windows and Linux [you can change them](USING.md#keys-that-work-everywhere). On Wayland no program may do this: put `lyrics --toggle` onto a key in the settings of your desktop.

## A controller does not react

- Press a button once. Browsers and the windows of the app only see a controller after that.
- **Mac**: Xbox and PlayStation controllers work over Bluetooth and by cable. Older ones for the Xbox 360 do not.
- **Linux**: your user needs access to the device. Installing `steam-devices` sets that up on most systems.
- Buttons in the wrong places can be set anew in the game: **Controls**, press the lane, then the button.

## A mod does not do anything

[When something does not work](MODDING.md#when-something-does-not-work) in the guide for mods.

## Tell us about it

A report with these three things is easy to work with:

- what you did, what happened, and what you expected,
- the version (Settings, About) and your system,
- on Windows and Linux what `lyrics --check` prints. It looks for players and sound and says what it found, nothing else,
- when the picture stutters, also what `lyrics --try` prints. It opens a window, plays the demo for about twenty seconds, and counts the pictures.

On Windows, open Terminal and type `& "$env:LOCALAPPDATA\Programs\Lyrics\Lyrics.exe" --try | Out-Host`.

With `LYRICS_LOG=1` in front of the command, the app writes down what it does.
