// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Theme: Breaking news. Live from the studio, with the line as the headline
Ways.put("news", {
  come: "side",
  n: "Breaking news",
  d: "Live from the studio, with the line as the headline",
  tall: 120,
  full: 1,
  make(o) {
    let head = H("div.head"),
      sub = H("div.by", {}, H("span", {}, o.who), H("b", {}, o.song)),
      tick = H("div.tk"),
      said = [],
      g = o.canvas(74, 82, "man", 0.8),
      clock = H("b", {}, clockText()),
      lower = H("div.lower", {}, H("div.tag", {}, "Breaking news"), H("div.hw", {}, head), sub),
      talk = 0,
      frame = 0,
      run = () => {
        let t = said.length
          ? said.slice(-5).join("   \u25c6   ")
          : `${o.song} by ${o.who}   \u25c6   Listeners report strong feelings   \u25c6   More after the chorus`;
        tick.replaceChildren(H("span", {}, t + "   \u25c6   "), H("span", {}, t + "   \u25c6   "));
      };
    run();
    o.box.append(
      H("div.sky"),
      H("div.map", {
        html: svgBox(
          160,
          80,
          Array.from({ length: 640 }, (_, i) => {
            let x = i % 40,
              y = Math.floor(i / 40),
              n = Math.sin(x * 0.42 + 1) * Math.cos(y * 0.61 - 0.4) + Math.sin(x * 0.21 + y * 0.35) * 0.7;
            return n > 0.15 ? `<circle cx="${x * 4 + 2}" cy="${y * 5 + 2}" r="1.15"/>` : "";
          }).join(""),
        ),
      }),
      H("div.wall", {}, o.art ? H("img", { src: o.art, alt: "" }) : H("i"), H("span", {}, o.song)),
      g.el,
      H("div.desk", {}, H("b", {}, "LYRICS"), H("i", {}, "NEWS")),
      H("div.bug", {}, H("b", {}, "LIVE"), H("span", {}, "Studio 1")),
      lower,
      H("div.band", {}, H("div.cl", {}, clock), H("div.run", {}, tick)),
    );
    return {
      line(i, quick) {
        head.textContent = "";
        o.put(head, i);
        o.fit(head, o.U * 146, o.U * 15.5, o.U * (o.text(i).length < 26 ? 11 : 7.6), o.U * 2.6);
        quick ||
          (o.anim(lower.querySelector(".hw"), [{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0 0 0)" }], 300),
          o.anim(lower.querySelector(".tag"), [{ transform: "translateY(100%)" }, { transform: "none" }], 260));
      },
      word() {
        talk = 1;
      },
      done(i) {
        said.push(o.text(i));
        said.length % 2 && run();
      },
      tick(x) {
        talk *= Math.pow(0.02, x.dt || 0.016);
        if (++frame % (o.q ? 2 : 5) && x.dt) return;
        let c = getComputedStyle(o.box),
          s = Math.sin(x.now / 900),
          P = {
            hip: [0, -0.46],
            lean: s * 0.02,
            head: [0.002 * s, -talk * 0.008],
            hands: [
              [-0.1 - talk * 0.05, -0.47 - talk * 0.05],
              [0.1 + talk * (0.06 + 0.03 * Math.sin(x.now / 90)), -0.47 - talk * 0.1],
            ],
            el: [1, -1],
            tilt: s * 0.05 + talk * 0.06,
          };
        g.clearRect(0, 0, 74, 82);
        personSvg(g, 37, 128, 128, P, {
          hair: (o.seed + 1) % 2 ? "bob" : "short",
          ink: "#3a2630",
          cloth: "#1d2b55",
          dye: "#120c14",
          rim: [c.getPropertyValue("--a").trim() || "#7ab8ff", c.getPropertyValue("--b").trim() || "#ff6fa8"],
          lite: false,
        });
        // shirt and tie
        g.fillStyle = "#f3f5fb";
        (g.beginPath(), g.moveTo(32.6, 37), g.lineTo(41.4, 37), g.lineTo(37, 53), g.fill());
        g.fillStyle = "#e0122b";
        (g.beginPath(), g.moveTo(35.8, 38), g.lineTo(38.2, 38), g.lineTo(38.9, 49.5), g.lineTo(37, 52.6), g.lineTo(35.1, 49.5), g.fill());
      },
    };
  },
});
