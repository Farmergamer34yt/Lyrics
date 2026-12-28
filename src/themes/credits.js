// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Theme: End credits. The lines roll by like the names after a great film
Ways.put("credits", {
  n: "End credits",
  d: "The lines roll by like the names after a great film",
  full: 1,
  tall: 106,
  make(o) {
    let roll = H("div.roll6"),
      rows = [],
      y = 0,
      ys = [],
      roles = [
        "Directed by",
        "Lead vocals",
        "Feelings by",
        "Starring",
        "Second heart",
        "Heartbeat",
        "Lighting",
        "Written by",
        "Choreography",
        "Best friend",
        "Stunts",
        "Night driver",
        "Wardrobe",
        "Catering",
      ],
      heads = ["Cast", "Music", "Second unit", "Special thanks", "Filmed on location in your head"],
      off = Math.floor(o.r() * roles.length),
      all = [],
      ready = false;
    o.box.append(
      H("i.glow6"),
      H("div.still6", {}, o.art ? H("img", { src: o.art, alt: "" }) : H("i"), H("b", {}, o.song), H("small", {}, o.who)),
      roll,
      H("i.fade6"),
    );
    o.T.forEach((l, i) => {
      i % 4 === 0 && roll.append(H("h4", {}, heads[(i / 4) % 5]));
      let p = H("p"),
        e = H("div.cr6", {}, H("small", {}, roles[(off + i) % roles.length]), p);
      all.push(o.words(i).map((w, j) => (p.append(j ? " " : ""), p.appendChild(H("span", {}, w)))));
      roll.append(e);
      rows.push(e);
    });
    roll.append(H("h4.fin", {}, "The end"));
    return {
      line(i) {
        rows.forEach((e, k) => (e.classList.toggle("now", k === i), e.classList.toggle("past", k < i)));
      },
      word(i, j) {
        all[i][j].className = "on";
      },
      tick(x) {
        if (!ready || !(ys[1] > 0 || ys.length < 2)) ((ys = rows.map((e) => e.offsetTop + e.offsetHeight / 2)), (ready = true));
        let i = Math.max(0, x.i),
          a = ys[i],
          b = i + 1 < ys.length ? ys[i + 1] : a + 14 * o.U,
          t = x.i < 0 ? a - 8 * o.U : a + (b - a) * x.p;
        y += (t - y) * (x.dt ? 1 - Math.exp(-x.dt * 5) : 1);
        roll.style.transform = `translateY(${(-y).toFixed(1)}px)`;
      },
    };
  },
});
