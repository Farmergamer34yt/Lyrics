// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Theme: Metro map. Every word is a stop, and the train runs right through the line
Ways.put("metro", {
  come: "side",
  n: "Metro map",
  d: "Every word is a stop, and the train runs right through the line",
  full: 1,
  tall: 100,
  make(o) {
    let plane = H("div.mp6"),
      S = "http://www.w3.org/2000/svg",
      svg = document.createElementNS(S, "svg"),
      back = document.createElementNS(S, "g"),
      rails = document.createElementNS(S, "g"),
      train = H("div.tr7", {}, H("i"), H("i"), H("i")),
      next = H("b"),
      n = 0,
      pen = [0, 0],
      stops = [],
      cur = null,
      cam = [0, 0],
      pos = [0, 0, 0],
      done = 0,
      cols = ["#e4323c", "#0b7bd0", "#f6a800", "#1a9e5c", "#8a3fb0", "#ef6bb0"],
      off = Math.floor(o.r() * 6),
      path = (d, c, w, g, cls) => {
        let p = document.createElementNS(S, "path");
        (p.setAttribute("d", d),
          p.setAttribute("stroke", c),
          p.setAttribute("stroke-width", w),
          p.setAttribute("fill", "none"),
          p.setAttribute("stroke-linejoin", "round"),
          p.setAttribute("stroke-linecap", "round"),
          cls && p.setAttribute("class", cls));
        g.append(p);
        return p;
      };
    svg.setAttribute("viewBox", "-2000 -2000 9000 6000");
    svg.append(back, rails);
    plane.append(svg);
    o.box.append(
      plane,
      H("div.key6", {}, H("small", {}, "Next stop"), next),
      H(
        "div.lg7",
        {},
        H("i", {
          html: svgBox(
            24,
            24,
            '<path d="M6 3h12a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3Z" fill="currentColor"/><path d="M5.500 6h13v5.500h-13Z" fill="#fff"/><circle cx="7.500" cy="15" r="1.400" fill="#fff"/><circle cx="16.500" cy="15" r="1.400" fill="#fff"/><path d="m7 18-3 4M17 18l3 4" stroke="currentColor" stroke-width="2"/>',
          ),
        }),
        H("div", {}, H("b", {}, o.song + " line"), H("span", {}, o.who)),
      ),
    );
    // other lines of the city, and its river
    path("M-400 420C200 300 500 700 1100 520S2200 260 3000 480 4400 620 6000 380", "#bfe3f2", 74, back);
    for (let i = 0; i < 44; i++) {
      let x = -60 + i * 64 + o.r() * 26,
        y = -260 + o.r() * 60,
        k = 34 + o.r() * 40,
        s = o.r() < 0.5 ? -1 : 1,
        m = -34 + o.r() * 60;
      path(`M${x} ${y}V${m}l${s * k} ${k}V700`, ["#d5dbe8", "#e2d8ea", "#d8e7da", "#eadfd0"][i % 4], 3.4, back);
      for (let q = -60; q < 150; q += 34) path(`M${x + (q > m ? s * Math.min(k, q - m) : 0)} ${q}h.01`, "#fff", 2, back);
    }
    for (let i = 0; i < 7; i++) path(`M-300 ${-90 + i * 47 + o.r() * 18}H5200`, ["#dfe4ec", "#e9e2d6", "#dce9e4"][i % 3], 3.4, back);
    plane.append(train);
    return {
      lead: 0.5,
      line(i, quick) {
        let w = o.words(i),
          c = cols[(n + off) % 6],
          p0 = pen.slice(),
          d = `M${pen[0]} ${pen[1]}`,
          down = n % 2 ? -1 : 1;
        // the line runs flat, then changes the level at 45 degrees
        if (n) {
          pen = [pen[0] + 9, pen[1]];
          d += `H${pen[0]}l${9} ${9 * down}`;
          pen = [pen[0] + 9, pen[1] + 9 * down];
          d += `V${pen[1] + 14 * down}l9 ${9 * down}`;
          pen = [pen[0] + 9, pen[1] + 23 * down];
        }
        let at = [];
        w.forEach((s, j) => {
          let len =
            [...s].reduce((a, ch) => a + (ch > "\u2e80" ? 1 : /[A-Zmw]/.test(ch) ? 0.74 : /[iltfj'.,]/.test(ch) ? 0.34 : 0.55), 0) * 6.6;
          pen = [pen[0] + (j ? 7 : 6) + len / 2 + (j ? this.half : 0), pen[1]];
          this.half = len / 2;
          at.push(pen.slice());
        });
        d += `H${pen[0]}`;
        let line = path(d, c, 2.8, rails),
          L = line.getTotalLength(),
          from = done;
        done += L;
        stops = [];
        let row = o.put(H("div"), i);
        at.forEach(([x, y], j) => {
          let big = j === 0 || j === w.length - 1,
            e = H("div.sp6" + (big ? ".bg6" : ""), { style: { left: uu(x), top: uu(y), "--c": c } }, H("i"), row[j]);
          j % 2 && e.classList.add("dw6");
          plane.append(e);
          stops.push({ x, y, l: L - (pen[0] - x) });
        });
        cur && cur.old.forEach((q) => q.remove());
        cur = { line, L, from, c, p0, old: cur ? cur.mine : [], mine: [...plane.querySelectorAll(".sp6")].slice(-w.length) };
        while (rails.childNodes.length > 5) rails.firstChild.remove();
        pos[2] = quick ? L : 0;
        this.go = [0, stops[0].l];
        train.style.setProperty("--c", c);
        n++;
        if (!quick && !o.still) {
          line.style.strokeDasharray = L;
          o.anim(line, [{ strokeDashoffset: L }, { strokeDashoffset: 0 }], 520, "ease-out");
        }
        next.textContent = w[0];
      },
      word(i, j) {
        if (!cur) return;
        this.go = [stops[j].l, stops[j + 1] ? stops[j + 1].l : stops[j].l];
        let w = o.words(i)[j + 1],
          k = o.next(i);
        next.textContent = w || (k >= 0 ? o.words(k)[0] : "End of the line");
        plane.querySelectorAll(".sp6.at6").forEach((e) => e.classList.remove("at6"));
        cur.mine[j] && cur.mine[j].classList.add("at6");
      },
      tick(x) {
        if (!cur) return;
        let k = x.w,
          ez = k < 0.35 ? 0 : (k - 0.35) / 0.65,
          t = x.j < 0 ? stops[0].l * Math.min(1, x.p * 9) : this.go[0] + (this.go[1] - this.go[0]) * ez * ez * (3 - 2 * ez);
        pos[2] += (t - pos[2]) * (x.dt ? 1 - Math.exp(-x.dt * 13) : 1);
        let a = cur.line.getPointAtLength(Math.max(0, pos[2])),
          b = cur.line.getPointAtLength(Math.max(0.1, pos[2] + 1)),
          q = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI,
          e = x.dt ? 1 - Math.exp(-x.dt * 3.6) : 1,
          z = o.W < 130 ? 1.3 : 1.7;
        cam = [cam[0] + (a.x + 10 - cam[0]) * e, cam[1] + (a.y - cam[1]) * e];
        train.style.transform = `translate(${(a.x * o.U).toFixed(1)}px, ${(a.y * o.U).toFixed(1)}px) rotate(${b.x === a.x && b.y === a.y ? 0 : q.toFixed(1)}deg)`;
        plane.style.transform = `scale(${(z * (1 + x.beat * 0.004)).toFixed(4)}) translate(${(-cam[0] * o.U).toFixed(1)}px, ${(-cam[1] * o.U).toFixed(1)}px)`;
      },
    };
  },
});
