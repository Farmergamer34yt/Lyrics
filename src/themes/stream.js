// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Theme: Livestream. Live captions, a singer in the corner and a chat that loses it
Ways.put("stream", {
  n: "Livestream",
  d: "Live captions, a singer in the corner and a chat that loses it",
  tall: 100,
  make(o) {
    let names = [
        "nova",
        "mika_",
        "junebug",
        "lou",
        "pixelpia",
        "sol",
        "remi.k",
        "kai",
        "ivy",
        "theo",
        "zuzu",
        "momo",
        "bea",
        "otis",
        "wren",
        "dani",
        "haru",
        "nico",
      ],
      says = /[\uac00-\ud7a3]/.test(o.T.map((l, i) => o.text(i)).join(""))
        ? ["\ub300\ubc15", "\ubbf8\uccd0\ub2e4", "\uc18c\ub984", "\ucd5c\uace0", "this part!!", "\ub208\ubb3c\ub098", "again again"]
        : [
            "this part!!",
            "so good",
            "wait",
            "goosebumps",
            "turn it up",
            "again again",
            "my heart",
            "who else is crying",
            "10/10",
            "I was not ready",
            "this line",
          ],
      cols = ["#ff8fb3", "#8fd3ff", "#ffd36b", "#9af0b0", "#c9a6ff", "#ffad80"],
      chat = H("div.chat"),
      cap = H("div.capt"),
      seen = H("b"),
      cnt = 8000 + Math.floor(o.r() * 60000),
      hearts = H("div.hearts"),
      gift = H("div.gift"),
      g = o.canvas(34, 40, "cam6", 0.8),
      frame = 0,
      next = 0,
      beat = 0,
      cur = null,
      seed = 1 + Math.floor(o.r() * 50),
      say = (t, big) => {
        let k = Math.floor(o.r() * names.length),
          e = H("div" + (big ? ".big" : ""), {}, H("b", { style: { color: cols[k % 6] } }, names[k]), " " + t);
        chat.append(e);
        o.slide(chat, 0, e.offsetHeight, 200);
        while (chat.children.length > 16) chat.firstChild.remove();
      },
      love = () => {
        let e = H("i", {
          html: svgBox(24, 24, HEART_SVG),
          style: { "--x": (o.r() * 9 - 4.5).toFixed(1), "--c": cols[Math.floor(o.r() * 6)], "--s": (0.7 + o.r() * 0.7).toFixed(2) },
        });
        hearts.append(e);
        while (hearts.children.length > 14) hearts.firstChild.remove();
      };
    o.box.append(
      H("i.shade"),
      H(
        "div.top",
        {},
        o.art ? H("img", { src: o.art, alt: "" }) : H("i.av", {}, o.who[0]),
        H("div", {}, H("b", {}, o.who), H("small", {}, o.song)),
        H("span.live", {}, "LIVE"),
        H(
          "span.eye",
          {
            html: svgBox(
              24,
              16,
              '<path d="M1 8C5 2.4 8.6 1 12 1s7 1.4 11 7c-4 5.600-7.600 7-11 7S5 13.600 1 8Z" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="8" r="3.200" fill="currentColor"/>',
            ),
          },
          seen,
        ),
      ),
      H("div.cast6", {}, g.el),
      cap,
      chat,
      hearts,
      gift,
    );
    hearts.parentNode.querySelector(".eye").append(seen);
    for (let i = 0; i < 9; i++) say(o.pick(says));
    return {
      line(i, quick) {
        // three or four words at a time, big and in the middle
        let w = o.T[i].words,
          groups = [];
        cap.textContent = "";
        for (let j = 0; j < w.length;) {
          let m = 1,
            len = wordTimes(w[j]).length;
          while (j + m < w.length && m < 4 && len + wordTimes(w[j + m]).length < 17) ((len += wordTimes(w[j + m]).length + 1), m++);
          groups.push([j, j + m]);
          j += m;
        }
        let all = o.put(H("div"), i);
        cur = groups.map(([a, b]) => {
          let d = H("div.gr");
          all.slice(a, b).forEach((s, q) => (q && d.append(" "), d.append(s)));
          cap.append(d);
          return { a, b, d };
        });
        cap.querySelectorAll(".gr").forEach((d) => o.fit(d, o.U * 108, o.U * 46, o.U * 17, o.U * 5));
        this.word(i, quick ? w.length - 1 : 0);
      },
      word(i, j) {
        cur.forEach((q) => q.d.classList.toggle("now", j >= q.a && j < q.b));
        let w = o.T[i].words[j];
        if (o.quick()) return;
        if (w.hold || w.punch) {
          for (let k = 0; k < 5; k++) love();
          say(
            wordTimes(w)
              .toUpperCase()
              .replace(/[^\p{L}\p{N}' ]/gu, "") + "!!!",
            1,
          );
        }
      },
      done(i) {
        if (o.quick()) return;
        o.r() < 0.55 && say("\u201c" + o.text(i).slice(0, 40) + "\u201d", 1);
        if (i % 4 === 3) {
          let k = o.pick(names);
          gift.replaceChildren(H("b", {}, k + " sent 500 hearts"), H("span", {}, o.text(i)));
          o.anim(
            gift,
            [
              { transform: "translate(-50%, -130%)", opacity: 0 },
              { transform: "translate(-50%, 0)", opacity: 1, offset: 0.12 },
              { transform: "translate(-50%, 0)", opacity: 1, offset: 0.85 },
              { transform: "translate(-50%, -130%)", opacity: 0 },
            ],
            3800,
          );
          for (let q = 0; q < 8; q++) love();
        }
      },
      tick(x) {
        if (x.now > next) {
          next = x.now + 380 + o.r() * 700;
          say(o.pick(says));
        }
        x.beat > 0.8 && beat < 0.5 && (love(), (cnt += Math.floor(o.r() * 90)));
        beat = x.beat;
        let v = cnt > 9999 ? (cnt / 1000).toFixed(1) + "K" : String(cnt);
        seen.textContent !== v && (seen.textContent = v);
        if (++frame % (o.q ? 2 : 5) && x.dt) return;
        let q = Dancers.at(seed, (x.now / 60000) * (x.bpm || 110) * 0.5, 0, { soft: 1, only: [2, 0, 9, 14] }).p,
          P = Dancers.pose(q, {}),
          c = getComputedStyle(o.box);
        P.hands[1] = [0.05, -0.79];
        P.el = [1, -1];
        g.clearRect(0, 0, 34, 40);
        let l = g.createLinearGradient(0, 0, 34, 40);
        (l.addColorStop(0, c.getPropertyValue("--a").trim() || "#7a3cff"),
          l.addColorStop(1, c.getPropertyValue("--b").trim() || "#ff5fa8"));
        ((g.fillStyle = l), g.fillRect(0, 0, 34, 40));
        ((g.fillStyle = "rgba(255,255,255,.16)"), g.beginPath(), g.arc(17, 18, 12 + x.beat * 2, 0, 7), g.fill());
        let j = personSvg(g, 17, 66, 60, P, {
          hair: ["buns", "short", "bob", "cap"][seed % 4],
          ink: "#2a1622",
          cloth: "#14101f",
          dye: "#0d0912",
          rim: ["#ffffff", "#ffe0f0"],
          lite: true,
        });
        // the microphone and headphones
        ((g.strokeStyle = "#0b0910"),
          (g.lineWidth = 1.1),
          g.beginPath(),
          g.arc(17 + j.hx * 60, 66 + j.hy * 60, 4.6, Math.PI * 1.05, Math.PI * 1.95),
          g.stroke());
        ((g.fillStyle = "#e9e9f2"), g.beginPath(), g.arc(17 + j.hands[1][0] * 60, 66 + j.hands[1][1] * 60 - 1.6, 1.5, 0, 7), g.fill());
      },
    };
  },
});
