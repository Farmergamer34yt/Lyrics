// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Theme: Neon sign. Glass tubes on a brick wall that flicker and light up
Ways.put("neon", {
  come: "cut",
  n: "Neon sign",
  d: "Glass tubes on a brick wall that flicker and light up",
  full: 1,
  make(o) {
    let wall = H("div.wall6"),
      sign = H("div.sign"),
      spill = H("i.spill"),
      ref = H("div.refl"),
      icons = {
        heart:
          '<path d="M12 21C5 15.400 1.600 11.600 1.600 7.400A5.300 5.300 0 0 1 12 4.900a5.300 5.300 0 0 1 10.400 2.500C22.400 11.600 19 15.400 12 21Z"/>',
        star: '<path d="m12 2 2.900 6.500 7.100.700-5.400 4.700 1.600 7L12 17.300 5.800 20.900l1.600-7L2 9.200l7.100-.7Z"/>',
        note: '<path d="M8 18.500V4l12-2v13.500"/><ellipse cx="5.500" cy="18.500" rx="2.800" ry="2.200"/><ellipse cx="17.500" cy="15.700" rx="2.800" ry="2.200"/>',
        glass: '<path d="M3 3h18l-9 9Zm9 9v8m-5 1h10M16 6l4-5"/>',
        bolt: '<path d="M14 1 4 14h7l-1.500 9L20 9.500h-7.500Z"/>',
        moon: '<path d="M20 14.500A9 9 0 1 1 10 3a7 7 0 0 0 10 11.500Z"/>',
        eye: '<path d="M1.500 12S5.500 5 12 5s10.500 7 10.500 7-4 7-10.500 7S1.500 12 1.500 12Z"/><circle cx="12" cy="12" r="3.200"/>',
      },
      find = (t) =>
        /\b(love|heart|kiss|baby)\b|\uc0ac\ub791/i.test(t)
          ? "heart"
          : /\b(night|moon|dream|sleep)\b|\ubc24|\ub2ec/i.test(t)
            ? "moon"
            : /\b(star|stars|shine|sky)\b|\ubcc4/i.test(t)
              ? "star"
              : /\b(see|eyes|look|watch)\b|\ub208/i.test(t)
                ? "eye"
                : /\b(drink|bar|wine|glass|tonight)\b/i.test(t)
                  ? "glass"
                  : /\b(sing|song|dance|music)\b|\ub178\ub798|\ucda4/i.test(t)
                    ? "note"
                    : ["bolt", "star", "note", "heart"][Math.floor(o.r() * 4)],
      cols = ["var(--a)", "var(--b)", "var(--c, #ffd34d)", "#ffffff"],
      n = Math.floor(o.r() * 4),
      prev = null,
      glow = 0;
    Textures.on(wall, "brick", 74, "radial-gradient(ellipse 78% 70% at 50% 44%, rgba(0,0,0,.12), rgba(3,1,8,.86) 88%)");
    o.box.append(wall, spill, sign, ref);
    return {
      line(i, quick) {
        let w = o.T[i].words,
          t = o.text(i),
          rows = t.length > 34 ? 3 : t.length > 15 ? 2 : 1,
          e = H("div.tubes.s" + (n % 3)),
          all = o.put(H("div"), i),
          tot = t.length / rows,
          cur = H("div.rw"),
          len = 0;
        e.append(cur);
        all.forEach((s, j) => {
          let l = wordTimes(w[j]).length;
          if (len && len + l / 2 > tot && e.children.length < rows) (e.append((cur = H("div.rw"))), (len = 0));
          cur.append(len ? " " : "", s);
          len += l + 1;
        });
        [...e.children].forEach((r, q) => r.style.setProperty("--n", cols[(n + q) % (o.q ? 3 : 2)]));
        let ic = H("i.ic6", { html: svgBox(24, 24, icons[find(t)]) });
        ic.style.setProperty("--n", cols[(n + 1) % 3]);
        rows < 3 && (n % 2 ? e.append(ic) : e.prepend(ic));
        sign.append(e);
        [...e.querySelectorAll(".rw")].forEach((r) =>
          o.fit(r, o.U * 156, o.U * (rows > 2 ? 21 : rows > 1 ? 30 : 46), o.U * (rows > 2 ? 17 : rows > 1 ? 23 : 32), o.U * 5),
        );
        if (prev) {
          let q = prev;
          quick || o.still ? q.remove() : (q.classList.add("dead"), setTimeout(() => q.remove(), 420));
        }
        prev = e;
        n++;
        ref.textContent = "";
        o.q > 1 && !o.still && ref.append((this.r = e.cloneNode(true)));
        this.ic = [ic, this.r && this.r.querySelector(".ic6")];
      },
      word(i, j) {
        glow = 1;
        let r = o.q > 1 && this.r ? this.r.querySelectorAll(".w")[j] : null;
        r && r.classList.add("on");
        j === 0 && this.ic.forEach((e) => e && e.classList.add("on"));
      },
      tick(x) {
        glow *= x.dt ? Math.exp(-x.dt * 2.2) : 1;
        spill.style.opacity = (0.55 + glow * 0.3 + x.beat * 0.15).toFixed(2);
      },
    };
  },
});
