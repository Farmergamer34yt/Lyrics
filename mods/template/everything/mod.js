// Code can do everything the app can do. "Lyrics" is all you need to know, GUIDE.md lists what it can.
// Take out what you do not need. A mistake here never stops the show: it is told with its line on the page Mods.

// [code]
// ---- a choice on the page of your mod -----------------------------------------------------------
Lyrics.addOption({ key: "sparks", name: "Sparks on the beat", choices: ["Many", "Few", "None"] });

// ---- draw over the picture. t.beat goes from 1 to 0 after every beat ------------------------------
let sparks = [];
Lyrics.on("beat", () => {
  const many = { Many: 14, Few: 5, None: 0 }[Lyrics.option("sparks")];
  for (let i = 0; i < many; i++) sparks.push({ x: Math.random(), y: 1, speed: 0.3 + Math.random() * 0.5, life: 1 });
});
Lyrics.addLayer((g, t) => {
  sparks = sparks.filter((s) => (s.life -= t.dt) > 0);
  for (const s of sparks) {
    s.y -= s.speed * t.dt;
    g.globalAlpha = s.life;
    g.fillStyle = t.colors[2];
    g.beginPath();
    g.arc(s.x * t.W, s.y * t.H, 0.5 * t.u, 0, 7); // t.u is a hundredth of the height
    g.fill();
  }
});

// ---- hear what is sung ----------------------------------------------------------------------------
Lyrics.on("line", (line) => {
  if (line && /\bmod(s|ding)?\b/i.test(line.text)) Lyrics.say("Somebody sang about mods!");
});
Lyrics.on("song", (song) => {
  if (song) Lyrics.save("songs", Lyrics.load("songs", 0) + 1); // remembered for the next time
});

// ---- a page of your own in the menu -----------------------------------------------------------------
Lyrics.addPage({
  name: "My page",
  draw(box) {
    box.append(
      Lyrics.element("p", {}, `This mod has heard ${Lyrics.load("songs", 0)} songs.`),
      Lyrics.element("button.btn4", { onClick: () => Lyrics.fire("Confetti") }, "Confetti"),
    );
  },
});

// ---- change something that is already there -----------------------------------------------------------
// Lyrics.parts has every part of the app by the name it has in the source, and change() puts it back when the mod goes off.
// This one makes the confetti twice as long:
// Lyrics.change("Stage.confettigun.d", (seconds) => seconds * 2);

// [/code]
// [game]
// ---- a game made of the words -------------------------------------------------------------------------
// Catch the word that is sung: words fall in five columns, the basket follows the mouse, the keys or a controller.
Lyrics.addGame({
  name: "Word basket",
  about: "The words of the song fall from the sky. Catch them in time with the basket.",

  start(G) {
    G.x = 0.5; // where the basket is, from 0 to 1
  },
  // called when the words of the song are there, and again when their times have changed
  notes(G) {
    G.fall = G.words.map((w, i) => ({ text: w.text, at: w.start, x: 0.12 + 0.76 * Lyrics.random(i + w.text), done: w.start < G.t }));
  },

  // called for every picture. g is a canvas, G is the game: G.t the second of the song, G.dt the time since the last picture,
  // G.W and G.H the size, G.u a hundredth of the height, G.colors the colors of the song
  frame(g, G) {
    G.x = Lyrics.clamp(G.x + G.stick[0] * G.dt * 1.3); // the left stick of a controller
    const floor = G.H * 0.84;
    g.fillStyle = "rgba(12, 5, 24, .55)"; // the picture of the show stays visible, but darker
    g.fillRect(0, 0, G.W, G.H);
    g.textAlign = "center";
    g.font = `800 ${5 * G.u}px Fredoka, system-ui, sans-serif`;
    for (const w of G.fall) {
      const left = w.at - G.t; // seconds until it is sung
      if (left > 2 || left < -0.6) continue;
      const y = floor - (left / 2) * G.H * 0.9;
      if (!w.done && left <= 0) {
        w.done = true;
        w.hit = Math.abs(w.x - G.x) < 0.11;
        if (w.hit)
          G.gain(100); // points, more with a long combo
        else G.lose(0.08); // costs energy
      }
      g.globalAlpha = w.done ? Math.max(0, 1 + left * 2) : 1;
      g.fillStyle = w.hit ? "#ffe27a" : "#ffffff";
      g.fillText(w.text, w.x * G.W, w.hit ? floor + left * G.H * 0.4 : y);
    }
    g.globalAlpha = 1;
    g.fillStyle = "#ff7a59";
    g.beginPath();
    g.roundRect(G.x * G.W - 11 * G.u, floor + 2 * G.u, 22 * G.u, 9 * G.u, [2 * G.u, 2 * G.u, 6 * G.u, 6 * G.u]);
    g.fill();
  },

  // the mouse or a finger
  move(p, G) {
    G.x = p.x / G.W;
  },
  // "left", "right", "up", "down", "ok" or "alt", from the keys or a controller
  press(key, G) {
    if (key === "left") G.x = Math.max(0, G.x - 0.16);
    if (key === "right") G.x = Math.min(1, G.x + 0.16);
  },
});
// [/game]
// [player]
// ---- a player: music from somewhere else --------------------------------------------------------------------
// now() is asked once a second and says what is playing, or nothing. This one only pretends. A real one would ask a server
// at home:  const r = await (await fetch("http://my-server.local/status")).json();
// Switch it on with the choice on the page of your mod.
Lyrics.addOption({ key: "pretend", name: "Pretend to play a song", choices: ["No", "Yes"] });
let began = Date.now();
let paused = 0; // the second at which it was stopped
Lyrics.addPlayer({
  name: "Pretend player",
  now() {
    if (Lyrics.option("pretend") !== "Yes") return null;
    const position = paused || ((Date.now() - began) / 1000) % 120;
    return { title: "Paper Rocket", artist: "The Template Band", position, length: 120, playing: !paused, cover: "" };
  },
  // "toggle", "next", "previous" or "seek" with the second to go to
  control(what, second) {
    if (what === "toggle") paused = paused ? ((began = Date.now() - paused * 1000), 0) : ((Date.now() - began) / 1000) % 120;
    if (what === "seek") began = Date.now() - second * 1000;
  },
});
// [/player]
// [lyrics]
// ---- another place to look for the words of a song -----------------------------------------------------------------
// Hand back a text with times like "[00:12.50]First line", a plain text, or nothing. With  first: true  it is asked before the
// open library. Only use sources that allow it, and never put words that belong to somebody else into a mod.
Lyrics.addLyrics({
  name: "My own words",
  async find(song) {
    if (song.title !== "A song of mine") return "";
    return "[00:01.00]This is the first line\n[00:05.00]And this is the second one";
  },
});
// [/lyrics]
// [keys]
// ---- a key and a button ------------------------------------------------------------------------------------------------
Lyrics.addKey({ key: "j", name: "Throw paper stars", run: () => Lyrics.fire("Confetti") });
Lyrics.addButton({ name: "Surprise", run: () => Lyrics.set({ mood: "Party" }) });
// [/keys]
