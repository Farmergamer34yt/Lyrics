# Security

Please do not write about a security problem in a public issue. Open the page **Security** of this project on GitHub and choose **Report a vulnerability**. Only the people who make the app can read it. They answer within a week, and you are named in the notes of the version that fixes it, if you like.

The newest version is the one that gets fixes.

## What the app does to protect you

- **Code in mods** runs in the page, not on your computer. It cannot read files, start programs or see the key that the page uses to talk to the window around it. It can see what the page itself keeps: settings, scores, and the ticket of a linked account. The app asks before it adds a mod with code in it, so only say yes to those that you trust.
- **Linked players** are only asked what they play. A linked account ([which ones](docs/PLAYERS.md#music-on-another-device)) gets no password from you: Spotify asks you in your own browser and hands the app a ticket that is good for looking at the player, controlling it and listing playlists, and for nothing else. It stays on your computer, goes only to Spotify, and **Unlink** throws it away.
- **Signing in** comes back through a small server that listens on this computer alone, only while you sign in, and only for one answer. An answer that does not belong to your sign-in is thrown away.
- **The window** of the Windows and the Linux port answers a short list of questions as data. It runs no commands. Paths and names are checked twice, in the page and in the window.
- **On Linux** the show may be drawn by a browser that you have installed. It gets a profile of its own, so it sees nothing of your tabs, passwords or history. Only Lyrics can talk to it, and the small server that gives it the page answers this computer alone and has nothing but the files of the app. A browser may also contact its maker when it starts, the way it always does.
- **The sound** of your computer is worked on in memory and on your own disk, and deleted right after. Nothing of it leaves the computer.
- **From the internet** the app asks for the words of the song ([LRCLIB](https://lrclib.net)), its cover and genre (the search of the iTunes Store), and once a day whether there is a new version (GitHub). The last one can be switched off under Settings, About. When you have linked an account, it also asks that service what is playing.
- **New versions** come only from the releases of the project that the app was built from, over an encrypted connection, and only when their checksum is the published one. The window decides that, not the page, so no mod can have something else installed. On Linux the package manager asks for your password as always.
- **Releases** are built by GitHub from the code that everybody can see. `gh attestation verify <file> --repo <owner>/<project>` proves it, and `SHA256SUMS.txt` has a checksum for every file.
- `tools/private.py` looks for keys, passwords and private data in the project after every push.
