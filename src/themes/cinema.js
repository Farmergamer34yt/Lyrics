// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Theme: Movie. Big titles over a landscape, like the opening of a film
Ways.put("cinema", {
  n: "Movie",
  d: "Big titles over a landscape, like the opening of a film",
  land: 1,
  tall: 110,
  make(o) {
    let stage = H("div.stg"),
      grain = H("i.grain"),
      last = null,
      n = 0,
      kinds = ["big", "sub", "left", "wide", "sub", "card", "right"],
      off = Math.floor(o.r() * kinds.length);
    o.q > 0 && Textures.on(grain, "grain", 40);
    o.box.append(H("i.tone"), grain, H("i.bar.t"), H("i.bar.b"), stage);
    return {
      lead: 0.5,
      line(i, quick) {
        let w = o.words(i),
          k = kinds[(off + n++) % kinds.length];
        w.length > 9 && (k = k === "big" || k === "wide" ? "card" : k);
        w.length < 3 && (k = "big");
        let e = H(
            "div.tt.c-" + k,
            {},
            k === "left" || k === "right"
              ? H("small", {}, ["with", "and", "featuring", "introducing", "also starring"][n % 5])
              : k === "card" && n % 2
                ? H("small", {}, "Part " + (Math.floor(n / 7) + 1))
                : null,
          ),
          p = H("p");
        e.append(p);
        stage.append(e);
        o.put(p, i);
        let max = { big: 15, wide: 10.5, sub: 6.4, left: 8.4, right: 8.4, card: 9.5 }[k];
        o.fit(
          p,
          o.U * { big: 160, wide: 164, sub: 150, left: 88, right: 88, card: 128 }[k],
          o.U * { big: 38, wide: 26, sub: 12.4, left: 38, right: 38, card: 40 }[k],
          o.U * max,
          o.U * 3.2,
        );
        if (last) {
          let q = last;
          quick || o.still ? q.remove() : (q.classList.add("gone"), setTimeout(() => q.remove(), 700));
        }
        last = e;
      },
      tick(x) {
        stage.style.transform = `scale(${(1 + x.p * 0.035).toFixed(4)})`;
        // (the grain repeats every 40 steps, so it can jump around inside of one)
        o.q > 0 &&
          (grain.style.transform = `translate(${-(((x.now * 0.37) % 40) * o.U).toFixed(0)}px, ${-(((x.now * 0.61) % 40) * o.U).toFixed(0)}px)`);
      },
    };
  },
});
