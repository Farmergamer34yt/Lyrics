// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Theme: Cork board. Notes, photos and red thread, one pin after the other
Ways.put("board", {
  come: "drop",
  n: "Cork board",
  d: "Notes, photos and red thread, one pin after the other",
  full: 1,
  tall: 100,
  make(o) {
    let plane = H("div.plane"),
      at = [0, 0],
      to = [0, 0],
      z = 1,
      n = 0,
      prev = null,
      kinds = ["sticky", "index", "torn", "sticky", "clip", "lined"],
      off = Math.floor(o.r() * 6),
      cols = ["#ffe873", "#ff9fb8", "#a4e3ff", "#c6f59a", "#ffc47a"],
      spot = (i) => [i * 58, [-13, 12, -6, 16][i % 4]];
    Textures.on(plane, "cork", 46);
    o.box.append(plane, H("i.shade"));
    return {
      lead: 0.55,
      pre() {
        // the camera leaves a little before the line begins
        to = spot(n);
      },
      line(i, quick) {
        let k = kinds[(off + n) % kinds.length],
          [x, y] = spot(n),
          p = H("p"),
          a = (o.r() - 0.5) * 11,
          e = H("div.note.n-" + k, { style: { left: uu(x + 400), top: uu(y + 200), "--c": cols[(n + off) % 5] } }, H("i.pin"), p);
        e.style.setProperty("--r", a.toFixed(1) + "deg");
        k === "index" || k === "lined"
          ? Textures.on(e, "paper", 60)
          : k === "torn"
            ? Textures.on(e, "kraft", 60)
            : k === "clip" && Textures.on(e, "paper", 60);
        if (k === "clip") {
          o.art && p.before(H("img", { src: o.art, alt: "" }));
          p.before(H("small", {}, ["Local news", "Exclusive", "Found last night"][n % 3]));
        }
        let W = o.put(p, i);
        // the word that matters gets a red circle
        let T = o.T[i].words,
          m = T.findIndex((w) => w.hold || w.punch || w.kw);
        m >= 0 && W[m] && W[m].classList.add("ring");
        // thread from pin to pin
        let A = [x, y - 17];
        if (prev) {
          let s = H("div", { html: svgBox(100, 100, `<path d="M0 0" pathLength="1"/>`) }).firstChild,
            x1 = Math.min(prev[0], A[0]),
            y1 = Math.min(prev[1], A[1]) - 2,
            w = Math.abs(prev[0] - A[0]) + 0.1,
            h = Math.abs(prev[1] - A[1]) + 12;
          s.setAttribute("viewBox", `0 0 ${w} ${h}`);
          Object.assign(s.style, { left: uu(x1 + 400), top: uu(y1 + 200), width: uu(w), height: uu(h) });
          s.firstChild.setAttribute(
            "d",
            `M${prev[0] - x1} ${prev[1] - y1} Q${w / 2} ${Math.max(prev[1], A[1]) - y1 + 6} ${A[0] - x1} ${A[1] - y1}`,
          );
          plane.append(s);
          quick || o.anim(s.firstChild, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], 480, "ease-out");
        }
        plane.append(e);
        o.fit(p, o.U * 42, o.U * (k === "clip" ? 20 : 30), o.U * (k === "clip" ? 7.6 : 9.6), o.U * 3);
        prev = A;
        to = [x, y];
        n++;
        quick ||
          o.anim(
            e,
            [
              { transform: `translate(-50%, -50%) rotate(${a - 14}deg) scale(1.5)`, opacity: 0 },
              { transform: `translate(-50%, -50%) rotate(${a}deg)`, opacity: 1 },
            ],
            300,
            "cubic-bezier(.3,1.3,.5,1)",
          );
        while (plane.children.length > 15) plane.firstChild.remove();
      },
      tick(x) {
        let k = x.dt ? 1 - Math.exp(-x.dt * 4.6) : 1;
        at = [at[0] + (to[0] - at[0]) * k, at[1] + (to[1] - at[1]) * k];
        z = 1.42 + 0.05 * Math.sin(x.now / 4100) + x.p * 0.06;
        plane.style.transform = `translate(${(-(at[0] + 400) * o.U * z).toFixed(1)}px, ${(-(at[1] + 200) * o.U * z).toFixed(1)}px) scale(${z.toFixed(4)}) rotate(${(Math.sin(x.now / 5200) * 0.5).toFixed(3)}deg)`;
      },
    };
  },
});
