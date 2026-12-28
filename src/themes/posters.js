// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Theme: Poster wall. Every line is a poster, pasted next to the last one
Ways.put("posters", {
  come: "side",
  n: "Poster wall",
  d: "Every line is a poster, pasted next to the last one",
  full: 1,
  tall: 84,
  make(o) {
    let wall = H("div.pw6"),
      n = 0,
      at = [0, 0, 1],
      to = [0, 0, 1],
      kinds = ["swiss", "gig", "rays", "type", "deco", "xerox"],
      off = Math.floor(o.r() * 6),
      spot = (i) => [i * 64, [0, -7, 5, -3][i % 4]],
      foot = () => H("div.ft7", {}, H("b", {}, o.who), H("span", {}, o.song));
    Textures.on(wall, "concrete", 90);
    o.box.append(wall, H("i.lamp6"));
    return {
      lead: 0.5,
      pre() {
        to = [...spot(n), 1];
      },
      line(i, quick) {
        let k = kinds[(n + off) % 6],
          [x, y] = spot(n),
          a = (o.r() - 0.5) * 5,
          p = H("p"),
          e = H("div.po6.p-" + k, { style: { left: uu(x + 300), top: uu(y + 200), "--r": a.toFixed(1) + "deg" } });
        (k === "gig" || k === "xerox") && e.append(o.art ? H("img", { src: o.art, alt: "" }) : H("i.disc6"));
        k === "rays" && e.append(H("i.ray6"));
        k === "deco" &&
          e.append(
            H("i.fan6", {
              html: svgBox(
                60,
                34,
                Array.from(
                  { length: 13 },
                  (_, q) => `<path d="M30 34 ${30 + Math.cos((q / 12) * Math.PI) * 60} ${34 - Math.sin((q / 12) * Math.PI) * 60}"/>`,
                ).join("") + '<circle cx="30" cy="34" r="9"/><circle cx="30" cy="34" r="17"/><circle cx="30" cy="34" r="26"/>',
              ),
            }),
          );
        e.append(p, foot(), H("i.wet6"));
        wall.append(e);
        let W = o.put(p, i),
          big = { swiss: 15, gig: 14.5, rays: 13.5, type: 22, deco: 11, xerox: 14 }[k],
          // the longest word turns red
          m = o.words(i).reduce((b, w, j, l) => (w.length > l[b].length ? j : b), 0);
        k === "type" && W[m].classList.add("hot6");
        o.fit(p, o.U * 50, o.U * { swiss: 56, gig: 34, rays: 44, type: 66, deco: 32, xerox: 32 }[k], o.U * big, o.U * 4);
        to = [x, y, 1];
        n++;
        quick ||
          o.anim(e, [{ clipPath: "inset(-2% -2% 100% -2%)" }, { clipPath: "inset(-2% -2% -4% -2%)" }], 360, "cubic-bezier(.3,.6,.3,1)");
        while (wall.children.length > 7) wall.firstChild.remove();
      },
      tick(x) {
        let k = x.dt ? 1 - Math.exp(-x.dt * 5) : 1;
        at = at.map((v, q) => v + (to[q] - v) * k);
        let z = 1.06 + x.p * 0.05 + x.beat * 0.006;
        wall.style.transform = `translate(${(-(at[0] + 300) * o.U * z).toFixed(1)}px, ${(-(at[1] + 200) * o.U * z).toFixed(1)}px) scale(${z.toFixed(4)}) rotate(${(Math.sin(x.now / 6000) * 0.4).toFixed(3)}deg)`;
      },
    };
  },
});
