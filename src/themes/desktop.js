// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Theme: Old computer. Windows pop up one after the other, and somebody clicks OK
Ways.put("desktop", {
  come: "cut",
  n: "Old computer",
  d: "Windows pop up one after the other, and somebody clicks OK",
  full: 1,
  make(o) {
    let desk = H("div.dk6"),
      cur = H("i.cur6", {
        html: svgBox(16, 24, '<path d="M1 1v17l4.200-3.800 3 7 3-1.300-3-6.800H14Z" fill="#fff" stroke="#000" stroke-width="1.400"/>'),
      }),
      n = 0,
      wins = [],
      at = [120, 70],
      to = [120, 70],
      ok = null,
      press = 0,
      ico = {
        song: '<rect x="4" y="3" width="24" height="26" fill="#fff" stroke="#000"/><path d="M12 22V9l10-2v13" fill="none" stroke="#1a2fb0" stroke-width="2"/><circle cx="10" cy="22" r="2.600" fill="#1a2fb0"/><circle cx="20" cy="20" r="2.600" fill="#1a2fb0"/>',
        bin: '<path d="M8 9h16l-2 20H10Z" fill="#cfd6e6" stroke="#000"/><path d="M6 6h20v3H6Z" fill="#aab4cc" stroke="#000"/><path d="M13 13l.700 12M19 13l-.700 12" stroke="#000"/>',
        disk: '<path d="M4 4h21l4 4v21H4Z" fill="#2b2f45" stroke="#000"/><rect x="9" y="4" width="13" height="9" fill="#d5d9e6"/><rect x="8" y="17" width="17" height="12" fill="#fff"/>',
        heart: `<g transform="translate(4 4)" fill="#ff3d6e" stroke="#000">${HEART_SVG}</g>`,
        warn: '<path d="M16 3 30 28H2Z" fill="#ffd92e" stroke="#000" stroke-width="1.500"/><path d="M16 11v9M16 23v2.500" stroke="#000" stroke-width="3"/>',
        info: '<circle cx="16" cy="16" r="13" fill="#fff" stroke="#000"/><path d="M16 14v9M16 9v2.500" stroke="#1a2fb0" stroke-width="3.500"/>',
        ask: '<circle cx="16" cy="16" r="13" fill="#2a49d8" stroke="#000"/><path d="M11.500 12.500a4.600 4.600 0 1 1 6.500 4.300c-1.600.800-2 1.500-2 3M16 22.500v2.500" fill="none" stroke="#fff" stroke-width="3"/>',
      },
      titles = ["Message", "Feelings.exe", "Are you sure?", "New memory found", "Warning", "Untitled - Notes", "Copying memories"],
      kinds = ["warn", "ask", "note", "info", "copy", "heart"],
      off = Math.floor(o.r() * 6),
      icon = (k, t, i) => H("div.ic7", { style: { top: uu(5 + i * 19) } }, H("i", { html: svgBox(32, 32, ico[k]) }), H("span", {}, t));
    o.box.append(
      desk,
      H(
        "div.bar7",
        {},
        H("b", {}, H("i", { html: svgBox(24, 24, HEART_SVG) }), "Start"),
        H("span.tk7", {}, o.song),
        H("span.cl7", {}, clockText()),
      ),
      cur,
    );
    desk.append(
      H("i.word7", {}, o.who),
      icon("song", o.song, 0),
      icon("disk", "Memories", 1),
      icon("heart", "Feelings", 2),
      icon("bin", "Regrets", 3),
    );
    return {
      lead: 0.7,
      pre() {
        // the pointer goes to the button and clicks it
        if (!ok || o.quick() || o.still) return;
        let b = ok.getBoundingClientRect(),
          q = o.box.getBoundingClientRect(),
          z = q.width / (o.box.offsetWidth || 1);
        to = [(b.left + b.width * 0.5 - q.left) / z / o.U, (b.top + b.height * 0.5 - q.top) / z / o.U];
        let k = ok;
        o.later(() => (k.classList.add("dn7"), (press = 1)), 420);
      },
      line(i, quick) {
        let k = kinds[(n + off) % 6],
          p = H("p"),
          e = H("div.win7" + (k === "note" ? ".nt7" : ""), { style: { left: uu(30 + ((n * 17) % 46)), top: uu(7 + ((n * 11) % 27)) } }),
          b = H("button", { tabIndex: -1 }, k === "ask" ? "Yes" : "OK");
        wins.forEach((w) => w.classList.add("off7"));
        e.append(
          ...[
            H(
              "div.ti7",
              {},
              H("b", {}, k === "note" ? titles[5] : k === "copy" ? titles[6] : titles[(n + off) % 5]),
              H("i", {}, "\u2013"),
              H("i", {}, "\u25a1"),
              H("i", {}, "\u00d7"),
            ),
            k === "note" ? H("div.mn7", {}, "File  Edit  Search  Help") : null,
            H("div.co7", {}, k === "note" || k === "copy" ? null : H("i", { html: svgBox(32, 32, ico[k]) }), p),
            k === "copy" ? H("div.pr7", {}, (this.pr = H("i"))) : null,
            k === "note"
              ? null
              : H(
                  "div.bt7",
                  {},
                  b,
                  k === "ask" && H("button", { tabIndex: -1 }, "Also yes"),
                  k === "warn" && H("button", { tabIndex: -1 }, "Ignore"),
                ),
          ].filter(Boolean),
        );
        k !== "copy" && (this.pr = null);
        desk.append(e);
        k === "note" ? o.typed(p, i, true) : o.put(p, i);
        o.fit(p, o.U * (k === "note" || k === "copy" ? 92 : 78), o.U * 33, o.U * 9.4, o.U * 3.4);
        ok = k === "note" ? e.querySelector(".ti7 i:last-child") : b;
        wins.push(e);
        n++;
        quick ||
          o.anim(
            e,
            [{ transform: "scale(.4)", opacity: 0 }, { transform: "scale(.75)", opacity: 1, offset: 0.4 }, { transform: "none" }],
            130,
            "steps(3)",
          );
        while (wins.length > 6) wins.shift().remove();
      },
      tick(x) {
        let k = x.dt ? 1 - Math.exp(-x.dt * 9) : 1;
        at = [at[0] + (to[0] - at[0]) * k, at[1] + (to[1] - at[1]) * k];
        press *= x.dt ? Math.exp(-x.dt * 7) : 0;
        cur.style.transform = `translate(${(at[0] * o.U).toFixed(1)}px, ${(at[1] * o.U).toFixed(1)}px) scale(${(1 - press * 0.16).toFixed(3)})`;
        this.pr && (this.pr.style.width = Math.round(x.p * 14) * 7.15 + "%");
      },
    };
  },
});
