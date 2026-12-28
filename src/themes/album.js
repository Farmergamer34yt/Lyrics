// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Theme: Scrapbook. Instant photos of the show, with the line written underneath
Ways.put("album", {
  come: "up",
  n: "Scrapbook",
  d: "Instant photos of the show, with the line written underneath",
  full: 1,
  tall: 96,
  make(o) {
    let book = H("div.book6"),
      page = null,
      n = 0,
      last = null,
      wait = null,
      // where the photos go on a page
      P = [
        [
          [-40, -4, -5],
          [41, 5, 4],
        ],
        [
          [-42, 5, 3.5],
          [40, -5, -4],
        ],
        [
          [-39, -2, -2.5],
          [42, 4, 6],
        ],
      ],
      tape = ["#ffd166", "#ef8fb5", "#8fd3c8", "#b9a4ee", "#ff9f7a"],
      stick = [
        '<path d="m12 2 2.900 6.500 7.100.700-5.400 4.700 1.600 7L12 17.300 5.800 20.900l1.600-7L2 9.200l7.100-.7Z"/>',
        HEART_SVG,
        '<circle cx="12" cy="12" r="4"/><path d="M12 1v4M12 19v4M1 12h4M19 12h4M4.200 4.200 7 7M17 17l2.800 2.800M4.200 19.800 7 17M17 7l2.800-2.800" stroke-width="2.400" stroke-linecap="round" class="st6"/>',
        '<path d="M12 11c-3-7-9-6-9-1 0 4 5 4 9 1Zm0 0c3-7 9-6 9-1 0 4-5 4-9 1Zm0 1c-2 6-6 8-7 5s3-5 7-5Zm0 0c2 6 6 8 7 5s-3-5-7-5Z"/>',
      ],
      fresh = (quick) => {
        let old = page;
        page = H(
          "div.leaf6",
          {},
          H("i.rings"),
          H("i.doodle", {
            html: svgBox(
              100,
              30,
              '<path d="M4 20C20 4 34 30 50 15S80 6 96 18" fill="none" stroke="currentColor" stroke-width="1.200" stroke-linecap="round" stroke-dasharray="3 3.400"/>',
            ),
          }),
        );
        Textures.on(page, "kraft", 60);
        book.append(page);
        if (old) {
          if (quick || o.still) old.remove();
          else {
            // the old page turns over
            book.append(old);
            let a = o.anim(
              old,
              [{ transform: "perspective(400vmin) rotateY(0deg)" }, { transform: "perspective(400vmin) rotateY(-112deg)" }],
              620,
              "cubic-bezier(.5,0,.4,1)",
            );
            a ? (a.onfinish = () => old.remove()) : old.remove();
          }
        }
      };
    o.box.append(book, H("i.lamp6"));
    Textures.on(o.box, "wood", 96, "linear-gradient(rgba(14,7,3,.5), rgba(14,7,3,.62))");
    fresh(true);
    let snap = (gl) => {
      if (!wait) return;
      let c = wait;
      wait = null;
      try {
        let k = Math.max(c.canvas.width / gl.width, c.canvas.height / gl.height);
        c.drawImage(gl, (c.canvas.width - gl.width * k) / 2, (c.canvas.height - gl.height * k) / 2, gl.width * k, gl.height * k);
        // the colors of old film
        c.globalCompositeOperation = "soft-light";
        c.fillStyle = "rgba(255,214,150,.42)";
        c.fillRect(0, 0, c.canvas.width, c.canvas.height);
        c.globalCompositeOperation = "source-over";
      } catch {}
    };
    return {
      lead: 0.5,
      line(i, quick) {
        let side = n % 2;
        n && !side && fresh(quick);
        let [x, y, a] = P[Math.floor(n / 2) % 3][side],
          c = H("canvas", { width: 336, height: 252 }),
          g = c.getContext("2d"),
          p = H("p"),
          e = H(
            "div.pola",
            { style: { left: uu(88.9 + x), top: uu(50 + y), "--r": a + "deg" } },
            H("i.tape6", { style: { background: tape[(n + o.seed) % 5], rotate: -6 + ((n * 7) % 13) + "deg" } }),
            H("div.ph6", {}, c),
            p,
          ),
          s = H("i.stk", {
            html: svgBox(24, 24, stick[(n + o.seed) % 4]),
            style: {
              left: uu(88.9 + x + (side ? 26 : -33)),
              top: uu(50 + y + (side ? -36 : 28)),
              "--c": tape[(n + 2) % 5],
              rotate: -20 + ((n * 23) % 40) + "deg",
            },
          });
        // every other photo is the cover
        let art = o.art && n % 3 === 1;
        g.fillStyle = "#3a2c4a";
        g.fillRect(0, 0, 336, 252);
        if (art || o.still) {
          let im = new Image();
          im.onload = () => {
            let k = Math.max(336 / im.width, 252 / im.height) * 1.02;
            g.drawImage(im, (336 - im.width * k) / 2, (252 - im.height * k) / 2, im.width * k, im.height * k);
          };
          o.art ? (im.src = o.art) : ((g.fillStyle = "#ffb45e"), g.beginPath(), g.arc(220, 100, 46, 0, 7), g.fill());
        } else ((wait = g), Ways.shot(90));
        page.append(e, s);
        o.put(p, i);
        o.fit(p, o.U * 60, o.U * 17, o.U * 8.4, o.U * 3.4);
        last = e;
        n++;
        if (!quick) {
          o.anim(
            e,
            [
              { transform: `translate(-50%, -30%) rotate(${a + 16}deg) scale(1.35)`, opacity: 0 },
              { transform: `translate(-50%, -50%) rotate(${a}deg)`, opacity: 1 },
            ],
            360,
            "cubic-bezier(.25,1.25,.4,1)",
          );
          o.anim(c, [{ filter: "brightness(3) saturate(0)" }, { filter: "none" }], 900, "ease-out");
          o.anim(s, [{ transform: "scale(0)" }, { transform: "scale(1.2)", offset: 0.7 }, { transform: "none" }], 420);
        }
      },
      tick(x) {
        x.gl && wait && !Ways.covers && snap(x.gl);
        this.pan = (this.pan || 0) + ((o.up ? (n % 2 ? 41 : -41) : 0) - (this.pan || 0)) * (x.dt ? 1 - Math.exp(-x.dt * 6) : 1);
        book.style.transform = `translateX(${(this.pan * o.U).toFixed(1)}px) rotate(${(Math.sin(x.now / 4700) * 0.5).toFixed(3)}deg) scale(${(1 + x.beat * 0.004).toFixed(4)})`;
        last;
      },
    };
  },
});
