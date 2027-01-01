# Privacy

*Last changed on December 31, 2026. It covers the Lyrics app for macOS, Windows, Linux and Android, the version that runs in the browser, and this website.*

**In short: Lyrics has no accounts, no ads and no tracking. The people who make it do not receive any data about you. What the app knows stays on your device. To find the words and the look of a song, it asks a few public services for that song, and nothing else.**

## What stays on your device

- **Your settings, scores, mods and songs**, the last 60 songs that were shown, the words that were found, and the timing that the app has worked out for them.
- **The sound.** With *Listen to the music* switched on, the app follows the sound that your device plays, to find the beat and the singing. It works this out on your device. Short pieces of sound are written to a temporary folder for that and deleted right after. No sound is kept, and none is sent anywhere. The versions for Android and for the browser use the microphone or the sound of another tab only when you choose that, and your phone or browser asks you first.
- **What you hear.** The app counts how long songs play, for *Your music in numbers* and *A year of music*, and at which hour of the day. That list stays on your device. *Settings*, *Data* switches it off and deletes it.
- **On Android** the app sees which song other apps play, once you have switched that on. Android calls this access to notifications. The app does not read, keep or send notifications. With *Listen to the music* it uses the microphone, as described above.
- **Linked players.** On this device the app only asks your players what is playing. It never sees your password.
- **Linked accounts** (Spotify, Last.fm, ListenBrainz), if you add one: the key that the service hands out, or the user name you typed. Lyrics never asks for the password of a service. **Unlink** deletes it.

## What is sent, and to whom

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

## What only leaves your device when you want it

- **Files for friends.** When you share a song, a mod or a score, the file has in it what you see on the screen for it. You decide who gets it.
- **Save everything** puts your settings, scores, timings, songs and mods into a file on your device. The keys to linked accounts are not in it.
- **Report a problem** opens a form on GitHub in your browser, with the version of the app and your system filled in. You see everything before you send it. What you post there is public.
- **Mods** are made by other people. A mod with code in it can contact websites of its own and see what the app has stored. The app asks before it adds one. Only add those that you trust.

## This website

It sets no cookies, counts no visitors and loads nothing from other companies. The version of the app that you can try here keeps its settings in your browser, on your device. The website is hosted by GitHub Pages, and GitHub stores the IP addresses of visitors for security: [GitHub's privacy statement](https://docs.github.com/site-policy/privacy-policies/github-general-privacy-statement). GitHub shows the people who make Lyrics totals only, such as the number of downloads.

## The parts that draw the window

The app shows its window with the web view of your system: WebKit on macOS and Linux, Microsoft Edge WebView2 on Windows, Android System WebView on Android, or a Chromium browser that you have installed on Linux. These belong to Apple, Microsoft and others, and your system keeps them up to date. They may contact their makers the way they do for every other app. The privacy settings of your system apply to them.

## Children

Lyrics does not collect data from anybody, so it does not collect data from children either.

## Look at it or delete it

The people who make Lyrics have no data about you, so there is nothing that they could show you, correct, sell or delete. You have all of it yourself:

- **In the app:** *Settings*, *Data* clears the list of songs and the settings. *Players*, *Unlink* removes an account.
- **Everything:** remove the app and then its folder. [Where it is](SETTINGS.md#where-all-of-this-is-kept)
- **In the browser:** delete the data of this website in the settings of your browser.

## Changes and questions

When something in this statement changes, the date at the top changes with it, and [the history of this file](../../../commits/main/docs/PRIVACY.md) shows what was different before. The code of the app is open, so everybody can check what is written here.

Questions go to the page of the project on GitHub, under **Issues**. For something that should not be public, use **Security**, **Report a vulnerability**.
