// The theme "Reels": every line is a short upright video, and the next line swipes it away.
//
// A theme is a file that hands back one object. The app calls make(stage) when the theme begins.
// What make gives back is called while the song goes on:
//   soon(i, seconds)   line i begins in a moment
//   line(i)            line i begins
//   word(i, j)         word j of line i is sung
//   frame(t)           for every picture. t.beat goes from 1 to 0 after each beat, t.progress from 0 to 1 through the line
//   end()              the theme is over
return {
  name: "Reels",
  about: "Every line is a short upright video, and the next one swipes it away",
  tall: 58, // an upright window shows it as large as if it were 58 units wide
  full: false, // the picture of the show stays visible at both sides
  come: "up",
  moods: "hyper party uplifting",
  genres: "pop hiphop kpop edm",
  how: "often",
  words: "video camera scroll viral post famous followers swipe filter selfie",

  make(stage) {
    const el = Lyrics.element;
    const W = stage.upright ? stage.width : 53;
    const H = stage.upright ? stage.height : 94;
    const feed = el("div.feed" + (stage.upright ? ".fill" : ""), { style: { width: `calc(var(--u) * ${W})`, height: `calc(var(--u) * ${H})` } });
    stage.box.append(el("div.side"), feed);

    const handle = "@" + (stage.artist.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "") || "artist");
    const icons = {
      heart: '<path d="M12 21C5 15.500 2.500 12 2.500 8.300 2.500 5.300 4.800 3 7.600 3c1.800 0 3.400.9 4.400 2.400C13 3.900 14.600 3 16.400 3c2.800 0 5.100 2.300 5.100 5.300 0 3.700-2.500 7.200-9.500 12.700Z"/>',
      talk: '<path d="M4 4h16a1.600 1.600 0 0 1 1.600 1.600v9.800A1.600 1.600 0 0 1 20 17h-7l-5 4.200V17H4a1.600 1.600 0 0 1-1.600-1.600V5.600A1.600 1.600 0 0 1 4 4Z"/>',
      send: '<path d="M21.500 3 2.600 10.200l7 3.200L13 21Z M9.600 13.400 21.500 3" />',
      keep: '<path d="M6 3h12v18l-6-4.600L6 21Z"/>',
    };
    const icon = (name) => el("i." + name, { html: `<svg viewBox="0 0 24 24">${icons[name]}</svg>` });
    const short = (n) => (n > 999999 ? (n / 1e6).toFixed(1) + "M" : n > 999 ? (n / 1000).toFixed(1) + "K" : String(Math.round(n)));

    let likes = 1200 + stage.random() * 9000;
    let speed = 1;
    let reel = null; // the one that is on screen
    let next = null; // the one that waits below

    // one bar for every line of this part of the song
    const bars = el("div.bars", {}, stage.lines.map(() => el("i", {}, el("b"))));
    feed.append(bars);

    // ----- the pictures behind the words: six kinds, one after the other, never the same twice in a row
    const backs = ["cover", "waves", "rings", "word", "dots", "split"].filter((k) => k !== "cover" || stage.cover);
    const back = (i) => {
      const kind = backs[(i + Math.floor(stage.lines[0].start)) % backs.length];
      const box = el("div.back." + kind, { style: { "--turn": i * 47 + "deg" } });
      if (kind === "cover") box.append(el("img", { src: stage.cover, alt: "" }));
      if (kind === "waves") for (let k = 0; k < 5; k++) box.append(el("i", { style: { "--k": k } }));
      if (kind === "rings") for (let k = 0; k < 7; k++) box.append(el("i", { style: { "--k": k } }));
      if (kind === "word") {
        const longest = stage.lines[i].words.map((w) => w.text).sort((a, b) => b.length - a.length)[0];
        for (let k = 0; k < 9; k++) box.append(el("b", { style: { "--k": k } }, `${longest} ${longest} ${longest} ${longest}`));
      }
      return box;
    };

    const build = (i) => {
      const text = el("div.words");
      const heart = icon("heart");
      const count = el("span", {}, short(likes));
      const tags = stage.lines[i].words.map((w) => w.text.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "")).filter((w) => w.length > 4).slice(0, 2);
      const card = el(
        "div.reel",
        {},
        back(i),
        el("div.shade"),
        text,
        el("div.tools", {}, el("div", {}, heart, count), el("div", {}, icon("talk"), el("span", {}, short(likes * 0.021))), el("div", {}, icon("keep"), el("span", {}, short(likes * 0.064))), el("div", {}, icon("send"))),
        el("div.about", {}, el("b", {}, handle), el("p", {}, stage.song, " ", tags.map((t) => el("em", {}, "#" + t + " "))), el("div.sound", {}, el("span", {}, `\u266a ${stage.song}, ${stage.artist}     \u266a ${stage.song}, ${stage.artist}     `))),
      );
      return { i, card, text, heart, count };
    };

    const swipe = (from, to) => {
      const curve = "cubic-bezier(.16, .92, .24, 1)";
      if (from) {
        const a = stage.animate(from.card, [{ transform: "none" }, { transform: "translateY(-101.5%)" }], 460, curve);
        a ? (a.onfinish = () => from.card.remove()) : from.card.remove();
        stage.animate(to.card, [{ transform: "translateY(101.5%)" }, { transform: "none" }], 460, curve);
      }
    };

    return {
      // the next video is made a moment early, so that nothing has to be loaded when it is due
      soon(i) {
        if (!next || next.i !== i) next = build(i);
      },
      line(i) {
        const old = reel;
        reel = next && next.i === i ? next : build(i);
        next = null;
        feed.insertBefore(reel.card, bars);
        const words = stage.write(reel.text, i, "word");
        words.forEach((w, k) => w.style.setProperty("--k", k));
        stage.fit(reel.text, W - 15, H * 0.5, 13);
        if (stage.quick) old && old.card.remove();
        else swipe(old, reel);
      },
      word(i, j) {
        likes += 900 * speed;
        // the last word of a line gets the heart, and a few small ones rise from it
        if (j < stage.lines[i].words.length - 1 || !reel || stage.quick) return;
        reel.heart.classList.add("on");
        for (let k = 0; k < 6; k++) {
          const one = el("i.up", { html: `<svg viewBox="0 0 24 24">${icons.heart}</svg>`, style: { "--k": k, "--x": stage.random() * 2 - 1 } });
          reel.card.append(one);
          stage.later(() => one.remove(), 1.6);
        }
      },
      frame(t) {
        if (!reel) return;
        speed = 0.4 + t.energy * 2;
        likes += t.dt * 420 * speed;
        reel.count.textContent = short(likes);
        reel.card.style.setProperty("--beat", t.beat.toFixed(3));
        bars.children[t.line] && (bars.children[t.line].firstChild.style.transform = `scaleX(${t.progress.toFixed(3)})`);
        [...bars.children].forEach((b, k) => k !== t.line && (b.firstChild.style.transform = `scaleX(${k < t.line ? 1 : 0})`));
      },
    };
  },
};
