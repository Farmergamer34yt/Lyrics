// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Theme: Home video. An old tape with blocky captions, a date and a shaky hand
Ways.put("camcorder", {
  come: "cut",
  n: "Home video",
  d: "An old tape with blocky captions, a date and a shaky hand",
  tall: 100,
  make(o) {
    let cap = H("div.cc6"),
      cnt = H("span"),
      d = new Date(),
      year = 1988 + Math.floor(o.r() * 12),
      jit = 0,
      zoom = H("i"),
      z = 0.4,
      zt = 0.4,
      rows = [],
      row = null;
    o.box.append(
      H("i.lines6"),
      H("i.track6"),
      H("div.rec6", {}, H("i"), H("b", {}, "REC"), H("span", {}, "SP")),
      H(
        "div.cnt6",
        {},
        H("span", {
          html: svgBox(
            26,
            12,
            '<path d="M1 1h21v10H1ZM22 4h3v4h-3" fill="none" stroke="currentColor" stroke-width="1.600"/><path d="M3.400 3.400h4.200v5.200H3.400Zm5.600 0h4.200v5.200H9Zm5.600 0h4.200v5.200h-4.200Z" fill="currentColor"/>',
          ),
        }),
        cnt,
      ),
      H("div.zm6", {}, "W", H("b", {}, zoom), "T"),
      H(
        "div.dt6",
        {},
        H("span", {}, `${d.getHours() % 12 || 12}:${String(d.getMinutes()).padStart(2, "0")} ${d.getHours() < 12 ? "AM" : "PM"}`),
        H(
          "span",
          {},
          ["JAN.", "FEB.", "MAR.", "APR.", "MAY", "JUN.", "JUL.", "AUG.", "SEP.", "OCT.", "NOV.", "DEC."][d.getMonth()] +
            " " +
            d.getDate() +
            " " +
            year,
        ),
      ),
      cap,
    );
    return {
      line(i, quick) {
        row = H("div");
        let s = H("span.cb6");
        let len = o.text(i).length * (/[\u1100-\u11ff\u2e80-\uffdc]/.test(o.text(i)) ? 1.8 : 1);
        row.append(s);
        row.style.fontSize = len > 66 ? "0.74em" : len > 40 ? "0.86em" : "";
        cap.append(row);
        rows.push(row);
        o.typed(s, i, H("i.caret"));
        rows.slice(0, -1).forEach((r) => r.querySelectorAll(".caret").forEach((c) => c.remove()));
        while (rows.length > 2 || (rows.length > 1 && cap.offsetHeight > o.U * 46)) rows.shift().remove();
        quick || o.slide(cap, 0, row.offsetHeight, 140, "steps(3)");
        i % 3 === 0 && (zt = 0.15 + o.r() * 0.8);
      },
      word(i, j) {
        let w = o.T[i].words[j];
        (w.punch || w.hold) && !o.quick() && (jit = 1);
      },
      tick(x) {
        jit *= x.dt ? Math.exp(-x.dt * 5) : 0;
        z += (zt - z) * (x.dt ? 1 - Math.exp(-x.dt * 1.4) : 1);
        let t = Math.max(0, x.re),
          q = `${Math.floor(t / 3600)}:${String(Math.floor(t / 60) % 60).padStart(2, "0")}:${String(Math.floor(t) % 60).padStart(2, "0")}`;
        cnt.textContent !== q && (cnt.textContent = q);
        zoom.style.left = (z * 92).toFixed(1) + "%";
        o.box.style.translate =
          jit > 0.03
            ? `${(Math.sin(x.now / 13) * jit * 0.9 * o.U).toFixed(1)}px ${(Math.cos(x.now / 11) * jit * 0.7 * o.U).toFixed(1)}px`
            : "";
      },
    };
  },
});
