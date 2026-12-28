// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Theme: Comic book. Panel after panel, with speech bubbles and big sounds
Ways.put("comic", {
  come: "side",
  n: "Comic book",
  d: "Panel after panel, with speech bubbles and big sounds",
  full: 1,
  tall: 100,
  make(o) {
    let page = H("div.pg"),
      n = 0,
      at = [0, 0, 1],
      to = [0, 0, 1],
      c = [],
      shake = 0,
      ink = ["#ffd23f", "#ff5d73", "#3ec1d3", "#7b5cff", "#ff8c42", "#48c774"],
      // rows of panels, each with its own cut
      LAY = [
        [0, 0, 112, 72],
        [116, 0, 78, 72],
        [0, 76, 78, 72],
        [82, 76, 112, 72],
        [0, 152, 194, 72],
      ],
      pose = Object.keys(Dancers.P),
      cut = null,
      sound = (w, i) => {
        let e = H(
          "div.sfx",
          {
            style: {
              left: 14 + ((i * 37) % 48) + "%",
              top: 48 + ((i * 23) % 22) + "%",
              "--c": ink[(n + 2) % 6],
              rotate: -14 + ((i * 29) % 24) + "deg",
            },
          },
          wordTimes(w)
            .replace(/[^\p{L}\p{N}']/gu, "")
            .toUpperCase() + "!",
        );
        cut.append(e);
        o.anim(
          e,
          [{ transform: "scale(3)", opacity: 0 }, { transform: "scale(.92)", opacity: 1, offset: 0.7 }, { transform: "none" }],
          240,
          "ease-out",
        );
        shake = 1;
      };
    o.box.append(page);
    Textures.on(page, "paper", 66);
    return {
      lead: 0.4,
      line(i, quick) {
        let k = n % 5,
          row = Math.floor(n / 5),
          [x, y, w, h] = LAY[k],
          bg = ink[(n * 5 + o.seed) % 6],
          b2 = ink[(n * 5 + o.seed + 2) % 6],
          g = o.canvas(w, h, "art6", 0.8),
          kind = n % 3,
          bub = H("p");
        ((y += row * 230), (c = [x, y, w, h]));
        // the background: rays, dots or speed lines
        g.fillStyle = bg;
        g.fillRect(0, 0, w, h);
        let fx = w * (n % 2 ? 0.7 : 0.3),
          fy = h * 0.62;
        if (kind === 0) {
          g.fillStyle = b2;
          for (let q = 0; q < 26; q += 2) {
            let a = (q / 26) * 6.2832;
            (g.beginPath(),
              g.moveTo(fx, fy),
              g.lineTo(fx + Math.cos(a) * 160, fy + Math.sin(a) * 160),
              g.lineTo(fx + Math.cos(a + 0.24) * 160, fy + Math.sin(a + 0.24) * 160),
              g.fill());
          }
        } else if (kind === 1) {
          g.fillStyle = "rgba(255,255,255,.9)";
          g.beginPath();
          for (let q = 0; q < 70; q++) {
            let a = o.r() * 6.2832,
              d = 26 + o.r() * 16;
            (g.moveTo(fx + Math.cos(a) * d, fy + Math.sin(a) * d),
              g.lineTo(fx + Math.cos(a - 0.02) * 170, fy + Math.sin(a - 0.02) * 170),
              g.lineTo(fx + Math.cos(a + 0.02) * 170, fy + Math.sin(a + 0.02) * 170),
              g.closePath());
          }
          g.fill();
        } else {
          // a skyline
          g.fillStyle = b2;
          g.fillRect(0, h * 0.52, w, h);
          g.fillStyle = "#17121f";
          for (let q = 0; q < w; q += 7) g.fillRect(q, h * (0.42 + 0.3 * o.r()), 6.4, h);
          ((g.fillStyle = "#fff6c8"), g.beginPath(), g.arc(w * 0.8, h * 0.24, 7, 0, 7), g.fill());
        }
        // printer's dots
        g.fillStyle = "rgba(20,10,40,.17)";
        g.beginPath();
        for (let yy = 0; yy < h; yy += 2.2)
          for (let xx = (Math.round(yy / 2.2) % 2) * 1.1; xx < w; xx += 2.2) {
            let q = 0.98 * Math.max(0, (yy / h) * 1.25 - 0.28);
            q > 0.16 && (g.moveTo(xx + q, yy), g.arc(xx, yy, q, 0, 7));
          }
        g.fill();
        // somebody says it
        let P = Dancers.pose(Dancers.get((n % 2 ? "~" : "") + pose[Math.floor(o.r() * pose.length)]).slice(), {});
        personSvg(g, fx, h * 1.66, h * 1.28, P, {
          hair: ["short", "bob", "tail", "messy", "buns", "long"][(n + o.seed) % 6],
          ink: "#17121f",
          cloth: ["#2b2f6b", "#7c1f3a", "#14533c", "#3a2a55"][n % 4],
          dye: "#17121f",
          rim: ["#fffbe8", "#fffbe8"],
          lite: false,
        });
        cut = H(
          "div.panel6",
          { style: { left: uu(x), top: uu(y), width: uu(w), height: uu(h) } },
          g.el,
          H("div.bub6" + (n % 2 ? ".lf" : ".rt") + (k === 4 ? ".cap6" : ""), {}, bub),
        );
        page.append(cut);
        o.put(bub, i);
        let bw = k === 4 ? w - 18 : w * 0.72;
        cut.lastChild.style.width = uu(bw);
        o.fit(bub, o.U * (bw - 11) * 0.86, o.U * (h * 0.37), o.U * 8.6, o.U * 3);
        to = [x + w / 2, y + h / 2, Math.min(166 / w, 92 / h)];
        n++;
        quick ||
          o.anim(
            cut,
            [
              { transform: "scale(.9)", opacity: 0 },
              { transform: "none", opacity: 1 },
            ],
            200,
          );
        while (page.children.length > 9) page.firstChild.remove();
      },
      word(i, j) {
        let w = o.T[i].words[j];
        (w.punch || w.hold) && !o.quick() && cut && sound(w, i + j);
      },
      tick(x) {
        let k = x.dt ? 1 - Math.exp(-x.dt * 7) : 1;
        at = at.map((v, q) => v + (to[q] - v) * k);
        shake *= x.dt ? Math.exp(-x.dt * 9) : 0;
        let z = Math.min(at[2], (o.W - 12) / c[2] || 1) * (1 + x.beat * 0.008),
          sx = Math.sin(x.now / 21) * shake * 1.4,
          sy = Math.cos(x.now / 17) * shake * 1.2;
        page.style.transform = `translate(${((sx - at[0] * z) * o.U).toFixed(1)}px, ${((sy - at[1] * z) * o.U).toFixed(1)}px) scale(${z.toFixed(4)})`;
      },
    };
  },
});
