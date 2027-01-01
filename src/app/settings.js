// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Page: Settings
// ---------- settings in tabs, with a search, a graphics page and a K-pop page ----------
Object.assign(Options, {
  band: ["In breaks and games", "All the time", "Off"],
  kdance: ["On", "Off"],
  sticks: ["On", "Off"],
  chant: ["On", "Off"],
  roman: ["On", "Off"],
  kconcept: ["Auto"].concat(Object.values(KpopConcepts).map((c) => c.n)),
  quality: ["Auto", "Ultra", "Medium", "Low", "Potato", "High", "Extreme", "Custom"],
});
OPTION_NAMES.band = ["In breaks", "Always", "Off"];
var hereName = () => "this computer";
// the level cards
var LEVEL_INFO = ["auto", "potato", "low", "medium", "high", "ultra", "extreme"];
var levelName = () => {
  let on = Gfx.auto ? "auto" : Gfx.level;
  return H(
    "div.lv5",
    { role: "group", "aria-label": "Graphics level" },
    LEVEL_INFO.map((k, i) =>
      H(
        "button" + (on === k ? ".cur" : ""),
        {
          type: "button",
          "aria-pressed": String(on === k),
          onClick: () => (setPref({ quality: Gfx.PREF.indexOf(k) }), setTimeout(Menu.again, 60)),
        },
        H("i", {
          html:
            k === "auto"
              ? '<svg viewBox="0 0 24 24"><path d="M12 2.5 14.2 9l6.8.4-5.3 4.2 1.8 6.6L12 16.4l-5.5 3.8 1.8-6.6L3 9.4 9.800 9Z"/></svg>'
              : `<svg viewBox="0 0 24 24">${[0, 1, 2, 3, 4, 5].map((q) => `<rect x="${2 + q * 3.5}" y="${17 - q * 2.7}" width="2.5" height="${4 + q * 2.7}" rx=".8" opacity="${q < i ? 1 : 0.22}"/>`).join("")}</svg>`,
        }),
        H("b", {}, k === "auto" ? "Auto" : Gfx.LEVEL[k].n),
        H(
          "small",
          {},
          k === "auto"
            ? Gfx.testing
              ? "Testing\u2026"
              : Gfx.mem.t
                ? "Picked " + Gfx.LEVEL[Gfx.auto ? Gfx.level : Gfx.mem.a || "medium"].n.toLowerCase()
                : "Tests " + hereName()
            : Gfx.LEVEL[k].d,
        ),
      ),
    ),
  );
};
var chipInfo = (n) => {
  n = String(n || "");
  if (/swiftshader|llvmpipe|softpipe|basic render/i.test(n)) return "none, the processor draws everything";
  // "ANGLE (Maker, Chip Direct3D11 vs_5_0, D3D11)" and its relatives
  let m = /^ANGLE \((.*)\)$/.exec(n),
    q = m ? m[1].split(", ")[1] || m[1] : n;
  return (
    q
      .replace(/^ANGLE Metal Renderer: /, "")
      .replace(/^Vulkan [\d.]+ \(/, "")
      .replace(/\s*(Direct3D|OpenGL|D3D1|\(0x).*$/, "")
      .replace(/\s*\((TM|R|[A-Z]{3} GT\d)\)?/g, "")
      .replace(/[,)\s]+$/, "")
      .trim() || "unknown"
  );
};
var SettingsTabs = {
  Show: () => {
    let s = window.__prefs || {};
    return [
      Tongue.list.length > 0 && [
        H("h2", {}, "Language"),
        settingRow(
          "Language of the app",
          "The words of the songs stay as they are.",
          dropdown(["English"].concat(Tongue.list.map((l) => l.name)), Tongue.now ? Tongue.list.indexOf(Tongue.now) + 1 : 0, (i) =>
            Tongue.set(i ? Tongue.list[i - 1].name : "English"),
          ),
        ),
      ],
      H("h2", {}, "The look"),
      PrefRow("genre", "Genre theme", "Pictures, letters, rides and moves that suit the music. Auto finds out what it is."),
      PrefRow("colors", "Colors", "Auto mixes the cover, the genre and the mood."),
      s.colors === 6 && SliderRow("hue", "My hue"),
      SliderRow("power", "Impact", "How hard beats and big words hit."),
      PrefRow(
        "ways",
        "Themes for the words",
        `Texting, news, letters and ${Object.keys(WayTag).length - 3} more: for one part of the song the words show up inside them.`,
      ),
      H("h2", {}, "On stage"),
      PrefRow("band", "The band", "The instruments that are heard in the song, played behind the words and behind the games."),
      PrefRow("crowd", "Crowd in front"),
      PrefRow("drops", "Chorus drops"),
      fold(
        "More about the look",
        PrefRow("mood", "Mood", "Auto reads it from the words and the sound."),
        PrefRow("arc", "Follow the mood", "When a song turns quiet, dark or wild, the look turns with it."),
        PrefRow("flow", "Lines and rides", "Rides carry the words past in a car, a train or a dragon."),
        PrefRow("way", "Which theme", "Auto picks what suits the part. Styles, Themes shows them all."),
        PrefRow("backdrop", "Background"),
        SliderRow("speed", "Speed of the background"),
        PrefRow(
          "keywords",
          "Scenes for words",
          "Fire, rain, crown and about 3,000 other words set something off, in English, Korean and Spanish.",
        ),
        PrefRow("moves", "Word moves", "Words that knock, sway or hop with the music."),
      ),
      fold(
        "More about the stage",
        PrefRow("dressing", "Stage lights"),
        PrefRow("viz", "Visualizer"),
        PrefRow("extras", "Giant words behind the chorus"),
        PrefRow("particles", "Particles"),
        PrefRow("atmo", "Weather over landscapes"),
      ),
      fold(
        "Extras",
        PrefRow("songs", "Specials for single songs"),
        PrefRow("tape", "Old tape look"),
        PrefRow("bars", "Film bars"),
        PrefRow("chaos", "Chaos", "Forget what fits and mix everything."),
      ),
    ];
  },
  Words: () => {
    let s = window.__prefs || {};
    return [
      H("h2", {}, "Size and reading"),
      settingRow(
        "How much at a time",
        null,
        segments(["Full lines", "Three words"], s.size ? 1 : 0, (i) => setPref({ size: i ? 3 : 0 })),
      ),
      SliderRow("scale", "Text size"),
      PrefRow("text", "Legibility", "Readable adds a fine outline and a soft shade behind the words."),
      PrefRow("roman", "Korean as it sounds", "Songs in Korean show how each line is said, in our letters."),
      Menu.canTranslate && PrefRow("translate", "Translation"),
      ReadOut.row(),
      H("h2", {}, "Style"),
      PrefRow("look", "Lettering"),
      PrefRow("enter", "Coming in"),
      Object.keys(Turns.list).length > 0 &&
        PrefRow("turns", "One line into the next", "Swipes, spins and cuts, the way short videos do it. They come from a mod."),
      PrefRow("motion", "Moving while they stand"),
      PrefRow("leave", "Leaving"),
    ];
  },
  Graphics: () => {
    let t = Gfx.mem.t,
      live = H("b.fps5", {}, "\u2026"),
      more = H("p", {}),
      bar = H("canvas.gr5", { width: 420, height: 60 }),
      bad = Gfx.trouble();
    clearInterval(SettingsTabs.iv);
    // (behind the menu the show draws fewer pictures on purpose, so this looks back at the time before)
    let look = () => {
      let hist = Gfx.log.slice(-60),
        s = FrameReport.sum(),
        g = bar.getContext("2d");
      live.textContent = s ? s.fps + " pictures per second" : "Not measured yet";
      more.textContent = !s
        ? "Close the menu for a few seconds while music plays."
        : s.fps >= s.goal * 0.95
          ? `As many as planned. The slowest second had ${s.low}.`
          : `${s.goal} were planned. The slowest second had ${s.low}.`;
      g.clearRect(0, 0, 420, 60);
      hist.forEach((x, i) => {
        let r = Math.min(1, x.fps / Math.max(10, x.goal));
        g.fillStyle = r > 0.9 ? "#3ee6a6" : r > 0.6 ? "#ffc22e" : "#ff4f7f";
        g.fillRect(i * 7, 60 - Math.max(2, r * 56), 5, Math.max(2, r * 56));
      });
    };
    look();
    SettingsTabs.iv = setInterval(() => (live.isConnected ? look() : clearInterval(SettingsTabs.iv)), 1000);
    return [
      levelName(),
      bad && H("div.bad5", { role: "note" }, H("b", {}, bad.t), H("p", {}, bad.how)),
      H(
        "div.pc5",
        {},
        H("div", {}, H("small", {}, "The show, in the last minutes"), live, more, bar),
        H(
          "div",
          {},
          H("small", {}, "This computer"),
          H(
            "p",
            {},
            (Engine.chip() ? `Graphics chip: ${chipInfo(Engine.chip())}. ` : "") +
              (t ? `The screen shows ${Gfx.hz || t.hz} pictures per second.` : "Not tested yet."),
          ),
          H(
            "p",
            {},
            `The window has ${Math.round(innerWidth * (devicePixelRatio || 1))} by ${Math.round(innerHeight * (devicePixelRatio || 1))} dots. The picture behind the words is drawn with ${Gfx.size((window.__lyr || {}).style || "liquid").join(" by ")}.`,
          ),
          button(Gfx.testing ? "Testing\u2026" : "Test again", async () => {
            let q = Gfx.test();
            Menu.again();
            await q;
            Menu.again();
            toast(
              "Tested. " +
                (Gfx.auto
                  ? "Auto picked " + Gfx.LEVEL[Gfx.level].n.toLowerCase()
                  : "Auto would pick " + Gfx.LEVEL[Gfx.mem.a].n.toLowerCase()),
            );
          }),
          button("Copy these numbers", () =>
            Sys.copy(FrameReport.text()).then(
              () => toast("Copied. Paste it where you ask for help"),
              () => toast("Copying did not work"),
            ),
          ),
        ),
      ),
      Gfx.auto &&
        H(
          "p.hint5",
          {},
          "Auto starts from the test. When a song is too much for a while, the pictures get softer first and then it goes one step down. It goes up again when there is room." +
            (Gfx.battery() ? " On battery it stays at medium or below." : ""),
        ),
      Engine.rows(),
      fold(
        "Fine tuning",
        H("p.hint5", {}, "Changing one of these makes the level your own."),
        Gfx.KEYS.map((k, i) => {
          let q = Gfx.KNOB[k],
            cur = (Gfx.row || [])[i] || 0,
            pick = (n) => (setPref({ quality: Gfx.knob(k, n) }), setTimeout(Menu.again, 60));
          return settingRow(q.n, null, q.l.length < 5 && q.l.join("").length < 36 ? segments(q.l, cur, pick) : dropdown(q.l, cur, pick));
        }),
      ),
      H("h2", {}, "Other"),
      settingRow(
        "Show the frame rate",
        "A small number in the corner.",
        segments(["Off", "On"], Store("lyr_fps") ? 1 : 0, (i) => (Store("lyr_fps", i ? 1 : null), SpeedMeter.show(i))),
      ),
    ];
  },
  "K-pop": () => [
    H("h2", {}, "K-pop songs"),
    PrefRow("kconcept", "Concept", "Every K-pop song gets one that fits its words and mood: colors, pictures, letters and outfits."),
    PrefRow("kdance", "Dance group", "In breaks, behind games and for the last pose. Off shows the band instead."),
    PrefRow("sticks", "Light sticks in the crowd"),
    PrefRow("chant", "Fan chant", "The crowd calls the name and the title in the breaks."),
    PrefRow("roman", "Korean as it sounds"),
    H("h2", {}, "More"),
    settingRow(
      "K-pop look for every song",
      "Uses the K-pop theme whatever is playing.",
      segments(["Off", "On"], (window.__prefs || {}).genre === GenreList.indexOf("kpop") + 2 ? 1 : 0, (i) =>
        setPref({ genre: i ? GenreList.indexOf("kpop") + 2 : 0 }),
      ),
    ),
    settingRow(
      "Try it without music",
      null,
      button("Play the K-pop demo", () => (Menu.close(), Demo.start("kpop"))),
    ),
    settingRow(
      "Hit the beat",
      "Ready-made skins: Comeback, Light sticks, Photocards, Cyber, Royal and Cherry blossom.",
      button("Open the games", () => ((Menu.page = "Games"), Menu.show())),
    ),
  ],
  Sound: () => {
    let sh = window.__shellInfo,
      Q = SYNC.state(),
      n = Ears.count(),
      b = window.__lyr && Ears.at(window.__lyr, (window.__lyr || {}).re || 0);
    return [
      H("h2", {}, "Listening"),
      sh && "audio" in sh
        ? settingRow(
            "Listen to the music",
            "Beats, drops, the band and Auto sync need it. Only the sound that is playing is used, never the microphone.",
            segments(["Off", "On"], sh.audio ? 1 : 0, () => (setWindow("audio"), setTimeout(Menu.again, 350))),
          )
        : Sys.sound5 && Sys.sound5(),
      sh &&
        sh.audioError &&
        settingRow(
          "The system blocks the sound",
          "Allow Lyrics to hear the system's sound in the privacy settings.",
          button("Open the settings", () => setWindow("privacy"), !0),
        ),
      sh && sh.audioTrouble && settingRow("Nothing can be heard", sh.audioTrouble),
      settingRow(
        "Auto sync",
        "Listens to the singing and puts every line where it belongs.",
        segments(["Off", "On"], Q.auto ? 1 : 0, () => (SYNC.toggle(), setTimeout(Menu.again, 60))),
      ),
      H("h2", {}, "In the evening"),
      Nap.row(),
      H("h2", {}, "What it hears now"),
      settingRow("Instruments", b && b.list.length ? playerNames(b) : n ? "Not sure yet" : "Nothing yet. Play a song."),
      settingRow("Beat", (window.__audio || {}).on ? Math.round(window.__audio.bpm) + " beats per minute" : "Nothing yet"),
    ];
  },
  Window: () => {
    let sh = window.__shellInfo,
      sw = (label, help, key, msg) =>
        sh &&
        key in sh &&
        settingRow(
          label,
          help,
          segments(["Off", "On"], sh[key] ? 1 : 0, () => (setWindow(msg), setTimeout(Menu.again, 350))),
        );
    return [
      H("h2", {}, "Window"),
      sw("Full screen", null, "full", "full"),
      sw("Small window in a corner", null, "mini", "mini"),
      sw("Words over other apps", "When you leave the app while a song plays, the words stay in a small window.", "float", "float"),
      sw("Stay on top of other windows", null, "onTop", "ontop"),
      sh &&
        sh.displays > 1 &&
        settingRow(
          "Display",
          null,
          button("Move to the next display", () => setWindow("display")),
        ),
      !sh &&
        settingRow(
          "Full screen",
          null,
          button("Switch", () =>
            document.fullscreenElement
              ? document.exitFullscreen()
              : document.documentElement.requestFullscreen && document.documentElement.requestFullscreen(),
          ),
        ),
      Awake.row(),
      Touch.rows(),
      sh && ("autoShow" in sh || "login" in sh) && H("h2", {}, "Starting"),
      sw("Open when music starts", null, "autoShow", "autoshow"),
      sw("Open when I log in", null, "login", "login"),
      sh &&
        ("recording" in sh || sh.pictures) && [
          H("h2", {}, "recording" in sh ? "Pictures and clips" : "Pictures"),
          settingRow(
            "Save what you see",
            "recording" in sh ? "They land in your movies folder." : "They land in the folder Lyrics, next to your pictures.",
            H(
              "div.row4",
              {},
              button("Take a picture", () => (Menu.close(), setTimeout(() => setWindow("snapshot"), 450))),
              "recording" in sh &&
                button(sh.recording ? "Stop recording" : "Record a clip", () => (Menu.close(), setTimeout(() => setWindow("record"), 450))),
              button("Open the folder", () => setWindow("clips")),
            ),
          ),
        ],
    ];
  },
  Data: () => [
    Backup.rows(),
    H("h2", {}, "What the app remembers"),
    Numbers.row(),
    settingRow(
      "Songs shown before",
      "The list on the home screen.",
      button("Clear the list", () => (Store("lyr_past", null), window.dispatchEvent(new CustomEvent("players")), toast("List cleared"))),
    ),
    settingRow(
      "Everything I left out",
      "Styles, letters and rides you switched off in the gallery.",
      button("Bring them back", () => (Store("lyr_skip", null), Skips.load(), toast("Everything is back in"))),
    ),
    settingRow(
      "Settings",
      "Everything on these pages. Scores and saved timings stay.",
      button(
        "Back to the start",
        () => (
          setPref(
            Object.assign(
              Object.fromEntries(
                Object.keys(Options)
                  .filter((k) => k !== "ids")
                  .map((k) => [k, 0]),
              ),
              { scale: 100, power: 100, speed: 100, hue: 200, size: 3, party: 0 },
            ),
          ),
          setTimeout(Menu.again, 60),
          toast("Settings are back to the start")
        ),
      ),
    ),
  ],
};
// what is new in this version, on the page About and once on the home screen
var LOGO = () =>
  `<svg viewBox="0 0 512 512"><rect width="512" height="512" rx="116" fill="#ff4f7d"/><path fill="#fff6ea" transform="translate(170 322)" d="${LineCard.MARK}"/><path fill="#1b1022" transform="translate(342 322)" d="${LineCard.MARK}"/></svg>`;
var News = {
  list: [
    ["Type along", "A new game: type every word before it is sung. With a finger or a controller you pick the letters.", "Games"],
    ["A year of music", "Every day as a square, your records, the hour you listen most, and ten badges.", "Songs"],
    ["The words as a file", "Save them as .lrc, .srt or text, or use a file of your own for a song.", "Now playing"],
    ["For more people", "Lines for a screen reader, and a calm show when your system asks for less motion.", "Settings"],
    ["Lyrics for Android", "An app for phones and tablets. It follows every player, and the words can stay over other apps."],
    [
      "Made for fingers",
      "Hit the beat with your thumbs, gestures in the show, and a phone that you can feel. On every touch screen.",
      "Games",
    ],
    ["Your music in numbers", "How long, how many, and which songs the most. It is counted here and stays here.", "Songs"],
    ["The new year", "On December 31 the last minute counts down over the show, and there are fireworks at midnight."],
    [
      "After closing",
      "Songs about Five Nights at Freddy's play in a dark pizza parlor with a checkered floor. All of it was drawn for this app.",
      "Styles",
    ],
    ["Doors and claws", "Steel doors slam between the scenes, a shutter comes down with the lines, and a claw tries to keep it open."],
    ["Missing posters", "Every line on a new notice, in the beam of a flashlight.", "Styles"],
    ["For any song", "More than 180 of these songs are recognized. For others choose After closing as the kind of music.", "Now playing"],
    ["A new skin", "After closing, for Hit the beat.", "Games"],
  ],
  // from the versions before
  past: [
    [
      "Hit the beat in 3D",
      "Notes with a body, from cubes to rubber ducks. Roads that bend, climb and turn over, and a world beside them.",
      "Games",
    ],
    [
      "32 new skins",
      "48 in all, with new shapes, roads, colors, pads, tails and hits. Surprise me picks one, or mixes everything.",
      "Games",
    ],
    [
      "Nothing is covered anymore",
      "In a game the bar is a small dock in a free corner, and it steps aside when a screen has buttons of its own.",
    ],
    [
      "Notes that wander",
      "In Hit the beat they can drift, switch lanes, grow or blink on their way. And every hit can make a sound.",
      "Games",
    ],
    [
      "Colors for the other games",
      "Cut the words, Night ride, Word tower and Orbit take any set of colors, and you choose what to collect.",
      "Games",
    ],
    ["A picture of a line", "P turns the words that are sung into a small poster, to keep or to send."],
    ["Always calm", "Leaves out flashes and shakes in the show, too. It is on the page Games, under Effects.", "Games"],
    ["A new icon", "Two marks of a quote. They are two notes as well."],
    [
      "A new look for everything around the show",
      "A quiet menu with a small player, cards, switches, and rare settings folded away. On phones, too.",
    ],
    ["Two new games", "Word tower: let go of every word in time. Orbit: catch the words around a record.", "Games"],
    ["More in every game", "Extras, fever, three goals for every song, a challenge every day, and one level for all of them.", "Games"],
    [
      "20 more themes for the words",
      "A jukebox, a treasure map, paper lanterns, a crossword, cross stitch, the beach. 48 in all.",
      "Styles",
    ],
    ["Themes in Hit the beat", "They play on a screen above the road. T switches them on and off."],
    ["The demo songs have music", "Written for this app, with notes for Hit the beat."],
    ["Better words", "The right song is found more often, and leftovers of lyrics files stay out of the show."],
    ["The arrow keys", "Left and right go through the song, up and down change the size of the words."],
    ["Updates from inside the app", "One button gets a new version, checks it, installs it and opens Lyrics again."],
    ["Find anything", "Ctrl K, or Command K on a Mac: settings, pages, games, themes, songs from before."],
    ["All the words", "A opens the whole text. Choose a line to go there, or sing a part again and again."],
    ["Everything in one file", "Settings, scores, songs and mods, to take along to another computer. It is on the page Data."],
    ["Good for the evening", "The music stops after this song or after a while, and the screen stays on for as long as it plays."],
    [
      "Link your players",
      "Spotify, Apple Music, YouTube Music and eight more, the same way on every system. With an account also on your phone or TV.",
      "Players",
    ],
    ["Quiet when nobody looks", "On Windows a window that is hidden or small in the task bar stops drawing, and gives memory back."],
    [
      "Install it with one line",
      "A line for the terminal gets the newest version, checks it and installs it, without a warning from the system.",
    ],
    [
      "Linux on the graphics card",
      "The show draws on the card, on Wayland and with NVIDIA too, and uses Chromium or another browser when one is installed.",
    ],
    ["Fast on big screens", "Ultra in 4K takes about half of the work, and the frame rate is steady on every screen."],
    ["What slows this computer down?", "The page Graphics shows the last minutes in numbers and says what helps."],
    ["Windows and Linux", "Lyrics is a real app there now, too: small, fast, and it follows every player."],
    ["Mods for everything", "Effects, rides, people for the band, kinds of music, moods, players, whole languages.", "Mods"],
    ["Play together", "Up to four players side by side in Hit the beat, each with a controller or half of the keyboard.", "Games"],
    ["Lines that swipe, spin and cut", "The way short videos do it. A mod that comes along and is on from the start.", "Mods"],
    ["Songs of your own", "Make notes for any song, and send it to friends in one file. They play exactly the same.", "Songs"],
    ["SaWaDiKa", "The song by LISA has a show of its own: Bangkok at night, drawn for this app."],
    ["Calm while you play", "What shakes, flashes or gets in front of a game is left out."],
    ["Controllers everywhere", "In every menu too, not only in the games."],
  ],
  rows: (l) => l.map(([a, b, page]) => settingRow(a, b, page && button("Open", () => ((Menu.page = page), Menu.show())))),
  fresh: () => Store("lyr_seen") !== VERSION,
  seen: () => Store("lyr_seen", VERSION),
  open: () => ((Menu.tab5 = "About"), Menu.open("Settings")),
};
SettingsTabs.About = () => {
  News.seen();
  return [
    H("div.about9", {}, H("i.logo78", { html: LOGO(), "aria-hidden": "true" }), H("b", {}, "Lyrics"), H("span", {}, "Version " + VERSION)),
    H("p", {}, "Turns the music you play into a show of words. Made by Joriel Fairbanks."),
    Updates.row(),
    H("h2", {}, "New in this version"),
    News.rows(News.list),
    fold("From the versions before", News.rows(News.past)),
    Updates.links(),
    H("h2", {}, "Made with"),
    H(
      "p.hint5",
      {},
      "React, Spleeter by Deezer, LyricsAlignment by Jiawen Huang, YAMNet by Google, and more than 40 open typefaces. Their names, makers and licenses are in the files NOTICES that come with the app. Words come from LRCLIB, covers and genres from the search of the iTunes Store.",
    ),
    H(
      "p.hint5",
      {},
      "The app sends nothing about you anywhere. It asks for the words and the cover of the song that plays, and once a day whether there is a new version. Everything else stays on this computer.",
    ),
  ];
};
var playerNames = (b) => {
  let l = b.list
      .map(
        (m) =>
          (b.big && { trumpet: "trumpets", trombone: "trombones", sax: "saxophones" }[m.k]) ||
          (m.k === "violin" && b.list.some((q) => q.k === "cello")
            ? "strings"
            : m.k === "cello" && b.list.some((q) => q.k === "violin")
              ? ""
              : Band.NAME[m.k]),
      )
      .filter(Boolean),
    t = l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " and " + l[l.length - 1];
  return t[0].toUpperCase() + t.slice(1);
};
Menu.tab5 = "Show";
Menu.pages.Settings = () => {
  let body = H("div.sec5"),
    nav,
    put = (l) => body.replaceChildren(...[l].flat(9).filter(Boolean)),
    go = (k) => {
      Menu.tab5 = k;
      nav.pick(k);
      put(SettingsTabs[k]());
    },
    find = H("input.find5", {
      type: "search",
      placeholder: "Find a setting",
      "aria-label": "Find a setting",
      onInput: (e) => {
        let q = e.target.value.trim().toLowerCase();
        if (!q) return go(Menu.tab5);
        // (with the name of the page they are on)
        let hit = Object.keys(SettingsTabs)
          .filter((k) => typeof SettingsTabs[k] === "function")
          .flatMap((k) => {
            let l = rowsIn(SettingsTabs[k]()).filter((x) => x.textContent.toLowerCase().includes(q));
            return l.length ? [H("h2", {}, k)].concat(l) : [];
          });
        put(hit.length ? hit : H("p.hint5", {}, "Nothing has that in its name. Try one word, such as crowd or color."));
      },
    });
  nav = tabRow(["Show", "Words", "Graphics", "K-pop", "Sound", "Window", "Data", "About"], Menu.tab5, (k) => ((find.value = ""), go(k)));
  let old = [H("div.top5", {}, H("h1", {}, "Settings"), find), nav, body];
  go(Menu.tab5);
  return old;
};
