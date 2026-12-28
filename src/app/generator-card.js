// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// The card that says what is being made while a song starts
// ----- the generator card: what is being found out about the song that just started
var GeneratorCard = {
  build() {
    GeneratorCard.el = H("div.gen4", { role: "status" });
    document.body.appendChild(GeneratorCard.el);
    setInterval(GeneratorCard.tick, 220);
  },
  start(np) {
    let step = () => H("span.kf4");
    Object.assign(GeneratorCard, {
      t0: performance.now(),
      done: 0,
      band: 0,
      song: np.artist + " - " + np.title,
      mood: "",
      st: { words: step(), genre: step(), mood: step(), style: step() },
    });
    GeneratorCard.el.className = "gen4 on";
    GeneratorCard.el.replaceChildren(
      H("div.hd", {}, coverBox(np.art), H("span", {}, H("b", {}, np.title), H("em", {}, np.artist))),
      H("div.st", {}, Object.values(GeneratorCard.st)),
    );
  },
  say(k, text, full) {
    let e = GeneratorCard.st[k];
    e.textContent !== text && (e.textContent = text);
    e.style.setProperty("--k4", full);
  },
  tick() {
    let L = nowInfo(),
      G4 = GeneratorCard,
      now = performance.now();
    if (!L || !G4.st || G4.song !== L.meta.artist + " - " + L.meta.track) return;
    if (G4.done) {
      // the song took a turn
      if (G4.mood && L.mood !== G4.mood && !window.__songOwn) {
        let n = moodText(L.mood),
          e = fillBar("span", "The mood turns: " + n);
        ((G4.mood = L.mood),
          (G4.el.className = "gen4 turn on"),
          G4.el.replaceChildren(H("div.st", {}, e)),
          setTimeout(() => e.style.setProperty("--k4", 100), 40),
          (G4.done = now));
      }
      now - G4.done > (G4.el.classList.contains("turn") ? 3200 : 4600) && G4.el.classList.remove("on");
      if (!G4.band && now - G4.done > 5200 && !G4.el.classList.contains("on") && Ears.count() > 9) {
        let b = Ears.at(L, L.re || 0);
        if (b && b.list.length) {
          let e = fillBar("span", "In the band: " + playerNames(b).replace(/^./, (c) => c.toLowerCase()));
          ((G4.band = 1),
            (G4.el.className = "gen4 turn on"),
            G4.el.replaceChildren(H("div.st", {}, e)),
            setTimeout(() => e.style.setProperty("--k4", 100), 40),
            (G4.done = now));
        }
      }
      return;
    }
    let age = (now - G4.t0) / 1e3,
      n = (L.lines || []).filter((l) => l.words.length).length,
      has = L.raw !== null || n > 0,
      g = L.genre || {};
    if (!has && age < 14) return void G4.say("words", "Finding the words", Math.min(80, 12 + age * 16));
    G4.say(
      "words",
      n ? (window.__plain && window.__plain.on ? "Words found, timing them by ear" : "Words found") : "No words for this one",
      100,
    );
    if (window.__songOwn && L.extra && L.extra.song) G4.say("genre", L.extra.song.id ? "Its own video" : "Its own show", 100);
    else {
      if (!g.g && g.by !== "off" && age < 4) return void G4.say("genre", "Listening for the genre", Math.min(80, age * 24));
      G4.say("genre", g.g ? Genres[g.g].n : g.by === "off" ? "Genre theme is off" : "Any genre", 100);
      if (age < 1.4) return void G4.say("mood", "Reading the mood", 40);
      G4.say("mood", moodText(L.mood) + " mood", 100);
      G4.say(
        "style",
        L.stairs && RideTag[L.stairs.kind]
          ? RideTag[L.stairs.kind].n
          : L.landOn
            ? L.landName || "Landscape"
            : (Styles[L.style] || {}).n || "",
        100,
      );
    }
    ((G4.done = now), (G4.mood = L.mood));
  },
};
