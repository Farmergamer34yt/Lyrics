// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Theme: Front page. Extra, extra: every line is the headline of a new edition
Ways.put("paper", {
  n: "Front page",
  d: "Extra, extra: every line is the headline of a new edition",
  full: 1,
  tall: 108,
  make(o) {
    let old = [],
      said = [],
      n = 0,
      half = null,
      // the cover as dots of ink
      dots = () => {
        let c = H("canvas", { width: 300, height: 220 }),
          g = c.getContext("2d"),
          draw = (im) => {
            let s = document.createElement("canvas"),
              q = ((s.width = 75), (s.height = 55), s.getContext("2d"));
            if (im) {
              let k = Math.max(75 / im.width, 55 / im.height);
              q.drawImage(im, (75 - im.width * k) / 2, (55 - im.height * k) / 2, im.width * k, im.height * k);
            } else {
              let l = q.createLinearGradient(0, 0, 75, 55);
              (l.addColorStop(0, "#eee"),
                l.addColorStop(1, "#222"),
                (q.fillStyle = l),
                q.fillRect(0, 0, 75, 55),
                (q.fillStyle = "#fff"),
                q.beginPath(),
                q.arc(50, 20, 12, 0, 7),
                q.fill());
            }
            let d;
            try {
              d = q.getImageData(0, 0, 75, 55).data;
            } catch {
              return im && draw(null);
            }
            g.fillStyle = "#e9e2cf";
            g.fillRect(0, 0, 300, 220);
            g.fillStyle = "#17140f";
            g.beginPath();
            for (let y = 0; y < 55; y++)
              for (let x = 0; x < 75; x++) {
                let i = (y * 75 + x) * 4,
                  v = 1 - (d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11) / 255,
                  r = 2.75 * Math.sqrt(Math.max(0, v * 1.12 - 0.05));
                if (r > 0.4) (g.moveTo(x * 4 + 2 + (y % 2) * 2 + r, y * 4 + 2), g.arc(x * 4 + 2 + (y % 2) * 2, y * 4 + 2, r, 0, 7));
              }
            g.fill();
          };
        draw(null);
        if (o.art) {
          let im = new Image();
          ((im.crossOrigin = "anonymous"), (im.onload = () => draw(im)), (im.src = o.art));
        }
        return c;
      },
      names = ["The Daily Chorus", "The Morning Verse", "The Evening Hook", "The Sunday Bridge"],
      name = o.pick(names),
      copy = () => {
        // the small print is made of what was sung before
        let t =
          (said.slice(-7).join(". ") ||
            `${o.song} is on everybody's lips today. Witnesses say ${o.who} could not be stopped. More on every page`) + ". ";
        while (t.length < 520) t += t;
        return t.slice(0, 520);
      };
    Textures.on(o.box, "wood", 100, "radial-gradient(ellipse at 50% 30%, rgba(255,214,160,.14), rgba(8,4,2,.8) 85%)");
    half = dots();
    return {
      lead: 0.3,
      line(i, quick) {
        let head = H("div.hl"),
          pic = H("canvas", { width: 300, height: 220 }),
          e = H(
            "div.page6",
            {},
            H("div.mast", {}, name),
            H(
              "div.date6",
              {},
              H("span", {}, "No. " + (1201 + n)),
              H("span", {}, new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })),
              H("span", {}, "Price: one song"),
            ),
            head,
            H("div.cols", {}, H("div.pic6", {}, pic, H("small", {}, `${o.who} during \u201c${o.song}\u201d`)), H("p", {}, copy())),
          ),
          a = (o.r() - 0.5) * 9;
        pic.getContext("2d").drawImage(half, 0, 0);
        Textures.on(e, "paper", 64);
        o.box.append(e);
        o.put(head, i);
        o.fit(head, o.U * 94, o.U * 36.5, o.U * 20, o.U * 5);
        e.style.setProperty("--r", a.toFixed(1) + "deg");
        old.push(e);
        n++;
        // it comes spinning out of the dark
        quick ||
          o.anim(
            e,
            [
              { transform: `translate(-50%, -50%) rotate(${a - 560}deg) scale(.06)`, opacity: 0.3 },
              { transform: `translate(-50%, -50%) rotate(${a}deg) scale(1)`, opacity: 1 },
            ],
            420,
            "cubic-bezier(.2,.75,.3,1)",
          );
        let gone = old[old.length - 2];
        gone && gone.classList.add("under");
        while (old.length > 4) old.shift().remove();
      },
      done(i) {
        said.push(o.text(i));
      },
    };
  },
});
