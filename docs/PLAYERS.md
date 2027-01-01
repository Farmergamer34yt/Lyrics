# Link your players

Lyrics follows Spotify, Apple Music, YouTube Music and most other services, in every version of the app. Everything is on one page: open **Menu**, **Players**.

1. Find your service in the list. **More services** shows all of them.
2. Press **Link**, or **Open and link** when its player is not open yet.
3. Press play there. The song shows up at the top of the page, and the show begins.

You stay signed in where you already are. Lyrics never asks for the password of a service.

![The page Players with linked services](pictures/players.jpg)

## Which way for which service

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

**Android** tells Lyrics about every music app, once you have switched that on: **Switch it on** on the home screen, [step by step](INSTALL.md#android). You can also share a song from Spotify to Lyrics, and it opens there.

**In the browser** Lyrics hears the tab that you share with it. Press **Open and link**, start a song in the new tab, come back and press **Listen to it**. Choose the tab, and switch on its sound in the same window. Then say which song it is, or link an account, which does that by itself.

## Only some of your players

**Which players count?** on the same page has two choices:

- **Every player** follows whatever plays. Linked ones come first.
- **Only linked ones** leaves everything else alone: videos, games, the news.

## Music on another device

Your phone, a TV, a speaker in the kitchen: the computer does not know about them, but your account does. These three can be linked under **Music on another device**, in every version of the app.

| | Knows the song | Knows where in the song you are | Play, pause, next | What it takes |
|---|---|---|---|---|
| **Spotify account** | yes | yes | yes | Spotify Premium and five minutes, once |
| **Last.fm** | yes | no | no | an account there, and a free key |
| **ListenBrainz** | yes | no | no | an account there |

Where the spot in the song is not known, the words start when the song turns up. Press `K` when a line begins, and the rest falls into place.

### Spotify account, step by step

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

### Last.fm

1. Connect your player with Last.fm, if it is not yet. Spotify does it by itself: [last.fm/settings/applications](https://www.last.fm/settings/applications).
2. Press **Link** next to **Last.fm**, then **Get a key**. Any name will do on that page.
3. Paste your user name and the key.

### ListenBrainz

Press **Link** and type your user name. Your player has to send what it plays to [ListenBrainz](https://listenbrainz.org).

### Why there is no Apple Music account

Apple only lets apps look into an account when their maker pays for a membership, and even then not at what plays right now. Use the app Music on a Mac or on Windows, or the web player. For an iPhone, connect it with Last.fm.

## What Lyrics keeps

- Which services you have linked, on this computer.
- For a Spotify account a ticket that lets Lyrics see and control what plays, and see your playlists. It cannot see your password or your payments. **Unlink** throws it away. You can also take it back on [spotify.com/account/apps](https://www.spotify.com/account/apps/).
- For Last.fm and ListenBrainz the name that you have typed, and the key.

All of it stays on your computer and goes to nobody but the service itself. Mods with code run in the same page and could read it, so only add those that you trust.
