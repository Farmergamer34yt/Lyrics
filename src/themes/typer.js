// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Theme: Typewriter. An old typewriter hammers the line onto the paper
Ways.put("typer", {
  come: "up",
  n: "Typewriter",
  d: "An old typewriter hammers the line onto the paper",
  full: 1,
  make(o) {
    let F = 7.4,
      cw = F * 0.6,
      sheet = H("div.sheet"),
      paper = H("div.roll", {}, sheet),
      carriage = H("div.car", {}, H("i.bar6"), paper, H("i.tube"), H("i.knob.lk"), H("i.knob.rk"), H("i.bail"), H("i.lever")),
      bars = [0, 1, 2, 3, 4].map((i) => H("i.hammer", { style: { "--a6": (i - 2) * 15 + "deg" } })),
      body = H(
        "div.body",
        {},
        H("div.hood", {}, H("b", {}, "Chorus"), H("small", {}, "portable")),
        H("i.rib"),
        H("i.guide"),
        H(
          "div.kbd6",
          {},
          [11, 10, 9].map((n, r) =>
            H(
              "div",
              {},
              Array.from({ length: n }, (_, i) => H("i", {}, ["qwertyuiop[", "asdfghjkl;", "zxcvbnm,."][r][i])),
            ),
          ),
        ),
      ),
      keys = [...body.querySelectorAll(".kbd6 i")],
      rows = [],
      col = 0,
      shift = [0, 0],
      jolt = 0,
      ln = null,
      per = 26,
      wrap = (t) => {
        // (Korean letters are twice as wide)
        let L = [""],
          n = 0;
        t.split(" ").forEach((w) => {
          let q = [...w].reduce((a, c) => a + (c > "\u2e80" ? 1.7 : 1), 0);
          if (n && n + 1 + q > per) (L.push(""), (n = 0));
          ((L[L.length - 1] += (n ? " " : "") + w), (n += (n ? 1 : 0) + q));
        });
        return L;
      };
    Textures.on(o.box, "wood", 96, "radial-gradient(ellipse at 50% 0, rgba(255,205,140,.16), rgba(10,5,2,.84) 80%)");
    Textures.on(paper, "paper", 70);
    o.box.append(carriage, ...bars, body, H("i.lamp"));
    let feed = (n) => {
      for (; n > 0; n--) {
        ln = H("div.r6");
        sheet.append(ln);
        rows.push(ln);
      }
      while (rows.length > 7) rows.shift().remove();
      col = 0;
    };
    let at = null;
    return {
      line(i, quick) {
        at = { L: wrap(o.text(i)), k: 0, c: 0 };
        feed(1);
        quick || o.anim(sheet, [{ transform: `translateY(${uu(F * 1.3)})` }, { transform: "none" }], 260);
        if (quick) at.L.forEach((t, k) => (k && feed(1), this.put(t), (at.k = k), (at.c = t.length)));
      },
      put(t) {
        for (let ch of t) {
          let e = H("span", {}, ch === " " ? "\u00a0" : ch);
          // no two strokes are alike
          e.style.opacity = (0.72 + o.r() * 0.28).toFixed(2);
          o.r() < 0.35 &&
            (e.style.transform = `translate(${((o.r() - 0.5) * 0.05).toFixed(3)}em, ${((o.r() - 0.5) * 0.09).toFixed(3)}em) rotate(${((o.r() - 0.5) * 3).toFixed(1)}deg)`);
          ln.append(e);
          col += ch > "\u2e80" ? 1.7 : 1;
        }
      },
      type(i, n) {
        if (!at) return;
        let done = at.L.slice(0, at.k).reduce((a, t) => a + t.length + 1, 0) + at.c;
        while (done < n && at.k < at.L.length) {
          let t = at.L[at.k];
          if (at.c >= t.length) {
            if (at.k + 1 >= at.L.length) break;
            (at.k++, (at.c = 0), done++, feed(1), (jolt = 1.6));
            continue;
          }
          let ch = t[at.c];
          (this.put(ch), at.c++, done++);
          if (ch !== " ") {
            jolt = 1;
            let b = bars[Math.floor(o.r() * 5)],
              k = keys.find((e) => e.textContent === ch.toLowerCase()) || keys[Math.floor(o.r() * keys.length)];
            (b.classList.remove("hit"), void b.offsetWidth, b.classList.add("hit"));
            (k.classList.add("dn"), setTimeout(() => k.classList.remove("dn"), 90));
          }
        }
      },
      tick(x) {
        // the paper moves, the hammer stays where it is
        let k = x.dt ? 1 - Math.exp(-x.dt * 26) : 1;
        shift[0] += ((per / 2 - col) * cw - shift[0]) * k;
        jolt *= x.dt ? Math.exp(-x.dt * 20) : 0;
        carriage.style.transform = `translate(${(shift[0] * o.U).toFixed(1)}px, ${(jolt * 0.55 * o.U).toFixed(1)}px)`;
      },
    };
  },
});
