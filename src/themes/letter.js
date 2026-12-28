// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Theme: Letter. Written by hand with a fountain pen, by candlelight
Ways.put("letter", {
  come: "up",
  n: "Letter",
  d: "Written by hand with a fountain pen, by candlelight",
  tall: 100,
  full: 1,
  make(o) {
    let sheet = H("div.sheet"),
      paper = H(
        "div.paper",
        {},
        H("div.date", {}, new Date().toLocaleDateString("en-US", { month: "long", day: "numeric" })),
        H("div.dear", {}, "Dear you,"),
        sheet,
      ),
      pen = H("div.pen", {
        html: svgBox(
          200,
          40,
          '<defs><linearGradient id="w6pen" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5d6b86"/><stop offset=".35" stop-color="#1a2234"/><stop offset="1" stop-color="#05070d"/></linearGradient><linearGradient id="w6nib" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0c2"/><stop offset="1" stop-color="#a87c2a"/></linearGradient></defs><path d="M0 20 26 13V27Z" fill="url(#w6nib)"/><path d="M4 20H20" stroke="#4a3510" stroke-width="1"/><path d="M25 11 44 8V32L25 29Z" fill="#0b0e16"/><path d="M44 6H188Q198 8 198 20T188 34H44Z" fill="url(#w6pen)"/><path d="M96 5.6H104V34.4H96Z" fill="url(#w6nib)"/><path d="M104 9H170" stroke="#e0bb63" stroke-width="2.4" stroke-linecap="round"/>',
        ),
      }),
      light = H("div.light"),
      at = [0, 0],
      to = [0, 0],
      q = null,
      lift = 1;
    Textures.on(o.box, "wood", 92, "radial-gradient(circle at 30% 20%, rgba(255,190,110,.18), rgba(10,4,2,.78) 78%)");
    Textures.on(paper, "paper", 70);
    o.box.append(
      H("div.env", {}, H("i"), H("b", {}, o.song)),
      paper,
      o.art ? H("img.photo", { src: o.art, alt: "" }) : "",
      pen,
      H("div.seal", { html: svgBox(24, 24, HEART_SVG) }),
      light,
    );
    return {
      line(i, quick) {
        let p = H("p");
        sheet.append(p);
        q = o.typed(p, i);
        let up = Math.max(0, sheet.offsetTop + p.offsetTop + p.offsetHeight / 2 - paper.offsetHeight * 0.46);
        paper.style.setProperty("--up", -up + "px");
        quick && (lift = 1);
      },
      type() {
        lift = 0;
      },
      done(i) {
        lift = 1;
        o.next(i) < 0 && sheet.append(H("p.sig", {}, "\u2014 " + o.who));
      },
      tick(x) {
        if (q) {
          // the nib is where the last letter ends
          let r = q.a.getClientRects(),
            l = r.length ? r[r.length - 1] : q.a.parentNode.getBoundingClientRect(),
            b = o.box.getBoundingClientRect(),
            z = b.width / (o.box.offsetWidth || 1);
          to = [((r.length ? l.right : l.left) - b.left) / z, (l.top + l.height * 0.66 - b.top) / z];
        }
        let k = x.dt ? 1 - Math.exp(-x.dt * 16) : 1,
          U = o.U;
        at = [at[0] + (to[0] + lift * U * 5 - at[0]) * k, at[1] + (to[1] + lift * U * 4 - at[1]) * k];
        let w = lift ? 0 : Math.sin(x.now / 34) * U * 0.55;
        pen.style.transform = `translate(${at[0].toFixed(1)}px, ${(at[1] + w - U * 6).toFixed(1)}px) rotate(${(33 + w * 0.6).toFixed(1)}deg)`;
        light.style.opacity = (0.72 + 0.12 * Math.sin(x.now / 140) + 0.1 * Math.sin(x.now / 61 + 2)).toFixed(3);
      },
    };
  },
});
