// A theme is a world of its own for the words. This one writes them into a squared notebook.
// The file hands back an object. make(stage) is called when the theme begins, and what it returns while the song goes on.
//
//   stage.box                      an empty element that fills the window: put your things in here
//   stage.lines                    the lines of this part of the song, each with text, start and words
//   stage.write(el, i)             puts the words of line i into el. They get the class "on" when they are sung, "was" afterwards
//   stage.type(el, i)              the same, letter by letter
//   stage.fit(el, w, h, most)      the largest letters with which el fits into w times h units
//   stage.song, artist, cover      stage.width, height (in units)     stage.upright: a phone or a tall window
//   stage.animate(el, [from, to], ms)     stage.later(f, seconds)     stage.random()     stage.pick([1, 2, 3])
return {
  name: "Notebook",
  about: "Somebody writes the song down during class",
  come: "side", // how it comes in: "zoom", "drop", "side", "iris", "cut" or "up"
  tall: 80, // an upright window shows it as if it were 80 units wide
  moods: "nostalgic chill sweet",
  words: "school class write paper pen notebook lesson",

  make(stage) {
    const el = Lyrics.element;
    const page = el("div.page");
    stage.box.append(el("div.sheet", {}, el("h1", {}, stage.song), page));

    return {
      line(i) {
        const row = el("div.row");
        page.append(row);
        stage.type(row, i);
        while (page.children.length > 5) page.firstChild.remove();
        stage.animate(page, [{ transform: "translateY(3u)".replace("3u", 3 * stage.unit + "px") }, { transform: "none" }], 300);
      },
      over(i) {
        // a wave under every fourth line
        if (i % 4 === 3) page.lastChild.classList.add("wave");
      },
    };
  },
};
