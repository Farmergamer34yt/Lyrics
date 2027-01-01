// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Page: Help
Menu.tab9 = "The show";
var HelpTabs = (() => {
  let keys = (l) =>
      H(
        "div.key4",
        {},
        l.map(([k, t]) => H("div", {}, H("kbd", {}, k), H("span", {}, t))),
      ),
    p = (...t) => H("p", {}, t),
    h = (t) => H("h2", {}, t),
    go = (text, page, first) =>
      H(
        "div.row4.go9",
        {},
        button(text, () => ((Menu.page = page), Menu.show()), first),
      ),
    pad = (i) => PadName.of(Pad.pad, i);
  return {
    "The show": () => [
      p(
        "Play a song and its words appear by themselves. The app looks up the words, the genre and the mood, builds a show from them and listens along so that every line comes on time.",
      ),
      Touch.is && [
        h("With your fingers"),
        keys([
          ["Tap", "The controls come and go"],
          ["Tap twice", "At the left or right: ten seconds back or on. In the middle: play or pause"],
          ["Swipe \u2190 \u2192", "The next song, the song before"],
          ["Swipe \u2191", "All the words"],
          ["Swipe \u2193", "Another look"],
          ["Two fingers", "Larger or smaller words"],
          ["Hold", "A picture of the line that is sung"],
        ]),
      ],
      h(Touch.is ? "With a keyboard" : "Keys"),
      keys([
        ["M", "Open this menu"],
        ["G", "Games"],
        ["Space", "Play or pause"],
        [AppleMusic ? "Return" : "Enter", "Type anything and the show performs it"],
        ["R", "Surprise me"],
        ["\u2190 \u2192", "Five seconds back or on. With Shift: the song before, the next one"],
        ["\u2191 \u2193", "Larger or smaller words"],
        ["[ ]", "The words later or earlier, when they do not fit the song"],
        ["W", "Another theme for this part"],
        ["H", "Drop"],
        ["S", "Lines, rides or both"],
        ["T", "Tap the beat, four times or more"],
        ["V", "Next visualizer"],
        ["C", "Crowd in front"],
        ["P", "Make a picture of the line that is sung"],
        ["A", "All the words. Go to a line, or sing it again and again"],
        ["F", "Full screen"],
        [AppleMusic ? "\u2318 K" : "Ctrl K", "Find anything"],
        ["1 to 8", "Classic pictures, 0 is Auto"],
        ["Esc", "Leave"],
        ["Drag a word", "Throw it around"],
        ["Hold the mouse", "Charge up and let go"],
      ]),
      ModShelf.keys.length > 0 && [
        h("Keys from your mods"),
        keys(ModShelf.keys.map((x) => [x.key.length < 2 ? x.key.toUpperCase() : capital(x.key), x.name])),
      ],
      h("On a controller"),
      keys([
        [pad(9), "Open the menu, and close it"],
        [pad(0), "Choose, or play and pause"],
        [pad(1), "Back"],
        [pad(3), "Games"],
        [pad(2), "Surprise me"],
        [pad(4) + " " + pad(5), "Songs, and pages in the menu"],
      ]),
      h("The band and the dance group"),
      p(
        "The app listens for instruments and puts the players it hears on a stage behind the words: a pianist, a string section, a big band with horns. In breaks they step forward. K-pop songs get a dance group instead. Settings, Show switches them off or keeps them there all the time.",
      ),
    ],
    Games: () => [
      p("Every game is made from the song that plays. While you play, everything that shakes, flashes or gets in the way is left out."),
      h("Hit the beat"),
      Touch.is &&
        p("Tap the lanes with your thumbs or with all fingers, and hold the long notes. Tap the big circle for overdrive when it glows."),
      keys([
        ["D F J K L", "The five lanes"],
        ["Space", "Overdrive, when the bar is full"],
        ["P", "Pause"],
        ["Hold R", "Start over"],
        ["\u2191 \u2193", "Level"],
        ["Esc", "Leave"],
      ]),
      p(
        "On a controller it is \u2190 \u2192 " +
          [2, 3, 1].map(pad).join(" ") +
          ". All keys and buttons can be changed in the settings of the game, and there are lessons for the start.",
      ),
      h("Together"),
      p(
        "Choose Play together. Everybody presses a button on a controller of their own, or a key: two people can share a keyboard, the left one with A S D F G and the right one with H J K L and the key next to it. Up to four can play, against each other, as one band, or in a battle. The computer fills in when somebody is missing.",
      ),
      h("Cut the words"),
      p(
        "Draw through a word with the mouse or a finger when it is sung. The arrow keys cut as well, and so does a stick. The bombs stay whole.",
      ),
      h("Night ride"),
      keys([
        ["\u2190 \u2192", "Change the lane"],
        ["\u2191", "Jump over a barrier"],
        ["\u2193", "Duck under a beam"],
      ]),
      h("Type along"),
      p(
        Touch.is
          ? "Tap the next letter of the word. There are four to choose from."
          : "Type the words before they reach the line, and begin with any of them. Space makes a break. On a controller you pick the next letter with the cross.",
      ),
      h("Fill the gaps, Name that song"),
      p("Answer with 1 2 3 4, with D F J K, with the mouse, or with the four buttons of a controller."),
      go("Open the games", "Games", !0),
    ],
    "Your songs": () => [
      p(
        "On the page Songs you keep songs that you have worked on: the words and their timing, the notes for Hit the beat, a look of their own, a score that others have to beat.",
      ),
      h("Notes of your own"),
      p(
        "Play a song, open Songs and choose Make my own notes. You can let the app suggest notes, tap them along with the music, or put them one by one. They are used whenever that song plays.",
      ),
      h("Send a song to somebody"),
      p(
        "Choose Share this song. You get one file that ends in .lyrpack. Whoever opens it, or drops it onto the window, plays exactly the same song: the same notes, the same words, the same look, with your score to beat.",
      ),
      p(
        "The music travels along only when it is a file of yours and you say so. Otherwise the file knows the name of the song, and the other person plays it in the player they use.",
      ),
      go("Open the songs", "Songs", !0),
    ],
    Mods: () => [
      p(
        "A mod can change anything in here: backgrounds, letters, what words set off, how one line turns into the next, themes, skins, sounds, whole games.",
      ),
      h("Make one"),
      p(
        "Open Mods and choose Make a mod. Pick what you want to change, or Everything to see it all. You get a mod that works from the first moment, with notes in it that say what each line does. Change something, save, and it happens in the show.",
      ),
      p(
        "Most of it needs no code at all. Names and numbers in a small file are enough, and mistakes are explained in plain words, with the line they are in.",
      ),
      h("Share one"),
      p(
        "Share on the card of a mod puts it into one .lyrpack file. Whoever opens it is asked first, and once more when there is code inside.",
      ),
      H(
        "div.row4.go9",
        {},
        button("Open the mods", () => ((Menu.page = "Mods"), Menu.show()), !0),
        button("Read the guide", () => ((Menu.page = "Mods"), Menu.show(), Mods.guide())),
      ),
    ],
    Timing: () => [
      p("Auto sync listens to the singing and puts every line where it belongs. It learns a song once and remembers it."),
      keys([
        ["\\", "Auto sync on or off"],
        ["|", "Listen to this song again"],
        ["[ and ]", "Words later or earlier"],
        ["K", "The next line starts right now"],
        ["Shift K", "This line starts right now"],
        [AppleMusic ? "Option K" : "Alt K", "Undo what K did"],
      ]),
    ],
    "If something is wrong": () => [
      h("No words"),
      p("Open Now playing and look for other lyrics. Not every song is in the open library."),
      h(Browser.own() ? "Nothing happens when a tab plays" : "Nothing happens when a song plays"),
      p(
        Browser.own()
          ? "Share the tab again and switch on its sound in the same window. Chrome and Edge on a computer can do that. Then tell the app which song it is and start it from the beginning."
          : "Open Players and link the app or the browser you use. The system asks once whether Lyrics may read it.",
      ),
      Droid.is && [
        h("Android says the setting is restricted"),
        p("That happens with apps that did not come out of a store. Nothing is wrong with the file. Do this once:"),
        H(
          "ol.steps82",
          {},
          H("li", {}, "Press Switch it on, and tap the switch that is greyed out. Close the message."),
          H("li", {}, "Open the page of this app in the settings of the phone, with the button below."),
          H("li", {}, "Tap the three dots at the top right, then Allow restricted settings."),
          H("li", {}, "Come back and press Switch it on again."),
        ),
        H(
          "div.row4.go9",
          {},
          button("Page of this app", () => Sys.window("app")),
          button("Switch it on", () => Sys.allow()),
        ),
      ],
      h("Late or early words"),
      p("Open Now playing and drag the timing, or let Auto sync listen."),
      h("No beat and no band"),
      p(
        "Open Settings, Sound and switch on Listen to the music." +
          (Droid.is ? " The phone listens through its microphone, so it hears nothing from headphones." : ""),
      ),
      h("The picture stutters"),
      p(
        "Open Settings, Graphics. Auto tests this computer and picks one of six levels from Potato to Extreme, and it steps down by itself when a song is too much. Potato needs no graphics chip at all.",
      ),
      h("Something looks odd since a mod is on"),
      p("Switch it off on the page Mods. Everything it brought goes with it."),
      Updates.at && [
        h("Something else"),
        p("Every problem and its answer is in the guide on the web. If yours is not there, tell the people who make the app."),
        H(
          "div.row4.go9",
          {},
          button("Open the guide", () => Sys.open(Updates.site + "troubleshooting/")),
          button("Report a problem", Updates.report),
        ),
      ],
    ],
  };
})();
// tabs that change what is below them; also used by the settings
var tabRow = (names, cur, go) => {
  let nav = H(
    "div.tabs5",
    { role: "tablist" },
    names.map((k) =>
      H(
        "button",
        { type: "button", role: "tab", "data-tab": k, "aria-selected": String(k === cur), onClick: () => (nav.pick(k), go(k)) },
        k,
      ),
    ),
  );
  nav.pick = (k) => [...nav.children].forEach((b) => b.setAttribute("aria-selected", String(b.dataset.tab === k)));
  return nav;
};
Menu.pages.Help = () => {
  let body = H("div.sec5.help9"),
    put = (k) => ((Menu.tab9 = k), body.replaceChildren(...HelpTabs[k]().flat(9).filter(Boolean)));
  put(Menu.tab9);
  return [H("h1", {}, "Help"), tabRow(Object.keys(HelpTabs), Menu.tab9, put), body];
};
