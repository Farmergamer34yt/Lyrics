// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Theme: Karaoke room. Two lines on the big screen and a ball that bounces along
Ways.put("karaoke", {
  n: "Karaoke room",
  d: "Two lines on the big screen and a ball that bounces along",
  make(o) {
    let tv = H("div.tv6"),
      slot = [H("div.kl.up"), H("div.kl.dn")],
      ball = H("i.ball"),
      score = H("b", {}, "0"),
      pts = 0,
      g = o.canvas(177.8, 46, "crew6", 0.7),
      have = [-1, -1],
      cur = [],
      from = [0, 0],
      to = [0, 0],
      live = -1,
      frame = 0,
      seed = 1 + Math.floor(o.r() * 60),
      load = (i) => {
        let q = i % 2;
        if (i < 0 || i >= o.T.length || have[q] === i) return;
        have[q] = i;
        let l = H("p");
        o.words(i).forEach((w, j) => l.append(j ? " " : "", H("span.kw6", { "data-t": w }, w)));
        slot[q].replaceChildren(l);
        slot[q].classList.remove("sung");
        o.fit(l, o.U * 112, o.U * 22, o.U * 10.4, o.U * 4);
      };
    o.box.append(tv, H("div.led"), H("div.beams"), g.el, H("i.table"));
    tv.append(
      H("div.kt", {}, H("span", {}, o.song), H("small", {}, o.who)),
      H("div.ks", {}, H("small", {}, "Score"), score),
      ...slot,
      ball,
    );
    return {
      lead: 1.6,
      pre(i) {
        load(i);
      },
      line(i, quick) {
        load(i);
        live = i;
        cur = [...slot[i % 2].querySelectorAll(".kw6")];
        // the other line makes room for the next one as soon as this one has begun
        let q = (i + 1) % 2;
        slot[q].classList.add("sung");
        quick || o.later(() => live === i && load(i + 1), 420);
        quick && load(i + 1);
        cur.forEach((e) => e.style.setProperty("--f", quick ? 1 : 0));
      },
      word(i, j) {
        cur.forEach((e, k) => k < j && e.style.setProperty("--f", 1));
        pts = Math.min(100, pts + (100 - pts) * 0.012 + 0.2);
        let e = cur[j];
        if (!e || o.quick()) return;
        let a = tv.getBoundingClientRect(),
          z = a.width / (tv.offsetWidth || 1),
          p = (q) => {
            let b = q.getBoundingClientRect();
            return [(b.left + b.width / 2 - a.left) / z, (b.top - a.top) / z];
          };
        from = p(e);
        to = cur[j + 1] ? p(cur[j + 1]) : [from[0] + e.offsetWidth * 0.7, from[1]];
      },
      done() {
        cur.forEach((e) => e.style.setProperty("--f", 1));
      },
      tick(x) {
        let e = cur[x.j];
        e && e.style.setProperty("--f", x.w.toFixed(3));
        let k = x.w;
        ball.style.transform = `translate(${(from[0] + (to[0] - from[0]) * k).toFixed(1)}px, ${(from[1] + (to[1] - from[1]) * k - Math.sin(k * Math.PI) * 7 * o.U).toFixed(1)}px)`;
        ball.style.opacity = x.i >= 0 && x.j >= 0 && x.p < 0.97 ? 1 : 0;
        let s = String(Math.round(pts));
        score.textContent !== s && (score.textContent = s);
        if (++frame % (o.q ? 2 : 6) && x.dt) return;
        // friends in front of the screen
        let c = getComputedStyle(o.box),
          A = c.getPropertyValue("--a").trim() || "#ff5fa8",
          B = c.getPropertyValue("--b").trim() || "#7a8cff",
          b = (x.now / 60000) * (x.bpm || 110) + (x.phase || 0) * 0;
        g.clearRect(0, 0, 178, 46);
        [
          [14, "short", 56],
          [34, "bob", 49],
          [146, "buns", 48],
          [165, "cap", 57],
        ].forEach(([px, hair, h], i) => {
          let q = Dancers.at(seed + i * 7, b * 0.5, i, { soft: 1, only: i === 1 ? [11, 4, 10] : [2, 8, 4, 11] }).p,
            P = Dancers.pose(q.slice(), {});
          if (i === 0) ((P.hands[1] = [0.045, -0.82]), (P.el = [1, -1]));
          let j = personSvg(g, px, 70 + Math.sin(b * 3.14 + i) * 0.5, h, P, {
            hair,
            ink: "#0b0612",
            cloth: "#120a1c",
            dye: "#07040c",
            rim: [A, B],
            lite: o.q < 2,
          });
          if (i === 0)
            ((g.strokeStyle = "#d8d8e4"),
              (g.lineWidth = 1.3),
              g.beginPath(),
              g.moveTo(px + j.hands[1][0] * h, 70 + j.hands[1][1] * h + 1.4),
              g.lineTo(px + j.hands[1][0] * h - 0.4, 70 + j.hands[1][1] * h - 3),
              g.stroke(),
              (g.fillStyle = "#f4f4fb"),
              g.beginPath(),
              g.arc(px + j.hands[1][0] * h - 0.5, 70 + j.hands[1][1] * h - 3.6, 1.5, 0, 7),
              g.fill());
          if (i === 1) {
            // a tambourine
            let X = px + j.hands[0][0] * h,
              Y = 70 + j.hands[0][1] * h - 3;
            ((g.strokeStyle = "#ffcf5a"),
              (g.lineWidth = 1),
              g.beginPath(),
              g.ellipse(X, Y, 4, 3.4, Math.sin(b * 6.28) * 0.5, 0, 7),
              g.stroke());
          }
        });
      },
    };
  },
});
