// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Theme: Chalkboard. Written in chalk, with doodles, until the sponge comes
Ways.put("chalk", {
  come: "drop",
  n: "Chalkboard",
  d: "Written in chalk, with doodles, until the sponge comes",
  full: 1,
  tall: 124,
  make(o) {
    let board = H("div.bd6"),
      text = H("div.tx6"),
      ghost = H("div.gho6"),
      art = H("div.dd6"),
      sponge = H("i.spg6"),
      n = 0,
      cols = ["#fdfdf6", "#ffe27a", "#ffb3c7", "#a9e4ff", "#c9f5a8"],
      D = {
        heart:
          '<path d="M50 84C20 60 12 44 14 30 18 12 40 12 50 30 60 12 82 12 86 30 88 44 80 60 50 84Z"/><path d="M8 92 92 6M92 6 78 8M92 6 89 20"/>',
        star: '<path d="m50 8 12 27 30 3-23 20 7 29-26-15-26 15 7-29L8 38l30-3Z"/>',
        sun: '<circle cx="50" cy="50" r="17"/><path d="M50 8v14M50 78v14M8 50h14M78 50h14M20 20l10 10M70 70l10 10M20 80l10-10M70 30l10-10"/>',
        cloud: '<path d="M24 56a15 15 0 0 1 4-29 20 20 0 0 1 38-3 17 17 0 0 1 10 32Z"/><path d="M34 66l-5 14M50 66l-5 14M66 66l-5 14"/>',
        note: '<path d="M34 76V22l44-10v54"/><ellipse cx="24" cy="77" rx="11" ry="8"/><ellipse cx="68" cy="67" rx="11" ry="8"/>',
        moon: '<path d="M70 66A34 34 0 1 1 46 14a27 27 0 0 0 24 52Z"/><path d="m74 18 3 7 7 3-7 3-3 7-3-7-7-3 7-3Z"/>',
        house: '<path d="M14 48 50 16l36 32M24 42v42h52V42M43 84V62h14v22M64 24V12h8v19"/>',
        sum: '<path d="M12 40h14M19 33v14M40 26q10-10 16 0t-14 22h16M70 34h18M70 44h18M26 68q-14 0-12 10t14 6 4-16v18M50 66c-10 4-10 22 0 20s8-18 0-20M70 68h16l-8 20"/>',
      },
      find = (t) =>
        /\b(love|heart|kiss|baby)\b|\uc0ac\ub791/i.test(t)
          ? "heart"
          : /\b(star|stars|shine|dream)\b|\ubcc4/i.test(t)
            ? "star"
            : /\b(sun|day|morning|summer|light|lights)\b/i.test(t)
              ? "sun"
              : /\b(rain|cry|tears|cloud|cold)\b|\ube44/i.test(t)
                ? "cloud"
                : /\b(night|moon|sleep)\b|\ubc24/i.test(t)
                  ? "moon"
                  : /\b(home|house|kitchen|room|door)\b/i.test(t)
                    ? "house"
                    : /\b(sing|song|dance|dancing|music)\b/i.test(t)
                      ? "note"
                      : ["sum", "star", "note", "heart"][Math.floor(o.r() * 4)],
      side = 0;
    Textures.on(board, "slate", 80);
    Textures.on(o.box, "wood", 80);
    o.q && !o.still && (Textures.mask(text, "dry", 34), Textures.mask(art, "dry", 34));
    board.append(ghost, art, text, sponge);
    o.box.append(
      board,
      H(
        "div.tray6",
        {},
        H("i", { style: { background: "#fdfdf6" } }),
        H("i", { style: { background: "#ffe27a" } }),
        H("i", { style: { background: "#ffb3c7" } }),
      ),
      H("i.lamp6"),
    );
    return {
      line(i, quick) {
        if (n && n % 3 === 0) {
          // everything is wiped away, but a shadow of it stays
          ghost.replaceChildren(...[...text.children].map((e) => e.cloneNode(true)));
          text.textContent = "";
          art.textContent = "";
          quick ||
            o.anim(
              sponge,
              [
                { transform: `translate(${-30 * o.U}px, ${8 * o.U}px) rotate(-8deg)`, opacity: 1 },
                { transform: `translate(${150 * o.U}px, ${18 * o.U}px) rotate(6deg)`, opacity: 1, offset: 0.5 },
                { transform: `translate(${-30 * o.U}px, ${52 * o.U}px) rotate(-6deg)`, opacity: 1 },
              ],
              520,
              "ease-in-out",
            );
        }
        let e = H("p", { style: { color: cols[n % 5] } }),
          r = n % 3;
        text.append(e);
        o.put(e, i);
        o.fit(e, o.U * 120, o.U * 27, o.U * [14.5, 12.6, 13.4][r], o.U * 4);
        e.style.marginLeft = uu([0, 8, 3][r]);
        if (r !== 1) {
          let d = H("i", {
            html: `<svg viewBox="0 0 100 100">${D[find(o.text(i))].replace(/<(path|circle|ellipse)/g, '<$1 pathLength="1"')}</svg>`,
            style: { right: uu(3 + (side % 2) * 3), top: uu(r ? 48 : 5), color: cols[(n + 2) % 5], rotate: -8 + ((n * 5) % 17) + "deg" },
          });
          side++;
          art.append(d);
          quick && d.classList.add("dn6");
        }
        n++;
      },
    };
  },
});
