# Songs and mods for others: .lyrpack

A `.lyrpack` is one file with everything that belongs to a song, a mod, a skin or a look. Whoever opens it gets exactly the same.

## Make your own notes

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

## Keep a look for a song

1. Pick everything the way it should be: background, lettering, theme, colors.
2. Open **Songs** and press **Keep this look**.

The song looks like this from now on, and goes back to Auto when it is over.

## Send one

1. **A song**: play it, open **Songs** and press **Share this song**. **A mod**: open **Mods** and press **Share** on its card.
2. For a song, tick what goes along: the notes, the look, the words with their timing, your score to beat, and the sound if it is a file of your own.
3. Press **Make the file**. It lands in your downloads.
4. Send it the way you send any file.

## Open one

1. Double-click the file. Or drop it onto the window, or press **Add a song from a friend** on the page Songs. On an Android phone with the browser version it is **Share**, then Lyrics.
2. Look at what is in it. If there is code in it, the app asks whether you trust the person who made it.
3. Press **Add and play**.
4. Lyrics opens the song in your player, when it knows where it is. Otherwise pick the song there yourself. Its notes are ready.

A song from a pack plays exactly as it was made. When the pack has the sound in it, the app plays that. Otherwise it opens the song in your player: the pack knows its name, its artist, how long it is, and a link if there was one.

Another store or a video can have a version that starts a little earlier or later. The app hears that: it compares the notes with the sound and moves them to where they belong, usually after half a minute, or right away when it knows the song. **Notes of this song** on the page Songs shows how far they moved, and you can move them yourself.

## What is in the file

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

`song.json` and `map.txt` are explained in [MODDING.md](MODDING.md#songs-with-your-own-notes-and-look). A song can also carry a score to beat:

```
"best": { "by": "Kim", "score": 184200, "level": "Expert", "part": "Song" }
```

## Words of your own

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

## Make one by hand

1. Zip the folder of a mod, so that `mod.json` is at the top or in one folder.
2. Name the file something that ends in `.lyrpack`.

`pack.json` may be missing.

## For programs

- Text files are UTF-8. JSON may have notes behind `//`, commas at the end of a list, and names without quotes.
- Files are stored or packed with the normal zip method (deflate).
- Only files that a mod can have are taken over: pictures, films, sounds, fonts, texts, `js`, `css` and `glsl`. Names with `..` in them, hidden files and everything else are left out.
- Newer versions may add names. A program that reads packs should skip what it does not know.

Songs belong to the people who made them. Send the sound of a song only when it is yours to give.
