// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Theme: Texting. A chat that is typed and sent while the words are sung
Ways.put("phone", {
  n: "Texting",
  d: "A chat that is typed and sent while the words are sung",
  tall: 56,
  make(o) {
    let keys = {},
      bd = H("div.bd"),
      inp = H("div.inp"),
      kb = H(
        "div.kb",
        {},
        ["qwertyuiop", "asdfghjkl", "zxcvbnm"].map((r, i) =>
          H(
            "div.r",
            {},
            i === 2 && H("i.k.sp", {}, "\u21e7"),
            [...r].map((k) => (keys[k] = H("i.k", {}, k))),
            i === 2 && H("i.k.sp", {}, "\u232b"),
          ),
        ),
        H("div.r", {}, H("i.k.sp", {}, "123"), (keys[" "] = H("i.k.space", {}, "space")), H("i.k.sp", {}, "return")),
      ),
      send = H("i.send", {
        html: svgBox(
          20,
          20,
          '<path d="M10 16V4M4.6 9.2 10 3.8l5.4 5.4" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
        ),
      }),
      hd = H(
        "div.hd",
        {},
        H("i.back", {}, "\u2039"),
        o.art ? H("img.av", { src: o.art, alt: "" }) : H("i.av", {}, o.who[0]),
        H("b", {}, o.who),
      ),
      ph = H(
        "div.ph",
        {},
        H(
          "div.scr",
          {},
          H(
            "div.st",
            {},
            H("b", {}, clockText()),
            H("i.isl"),
            H("span", {
              html: svgBox(
                46,
                12,
                '<path d="M1 11V8h2.4v3Zm4 0V6h2.4v5Zm4 0V3.6h2.4V11Zm4 0V1h2.4v10Z"/><rect x="22" y="1.4" width="20" height="9.6" rx="3" fill="none" stroke="currentColor"/><rect x="23.7" y="3.1" width="13" height="6.2" rx="1.6"/><path d="M43.4 4.6v3.2c1.4-.5 1.4-2.7 0-3.2Z"/>',
              ),
            }),
          ),
          hd,
          bd,
          H("div.row", {}, H("i.plus", {}, "+"), inp, send),
          kb,
        ),
      ),
      typing = null,
      draft = null,
      count = 0,
      side = {},
      me = (i) => {
        if (side[i] == null) {
          let t = o.text(i).toLowerCase();
          side[i] = /^(i|i'm|im|my|me|i'll|i've|i'd|we|we're|let's)\b/.test(t)
            ? 1
            : /^(you|your|you're|youre|u|he|she|baby)\b/.test(t)
              ? 0
              : (o.seed + count) % 2;
        }
        return side[i];
      },
      // (a bubble that is sent goes above the three dots of the answer)
      add = (b) => {
        typing && b !== typing ? typing.before(b) : bd.append(b);
        o.slide(bd, 0, b.offsetHeight + o.U * 0.85, 240);
        while (bd.children.length > 9) bd.firstChild.remove();
      },
      love = (t) => /\b(love|heart|kiss|miss|baby|forever|beautiful|sorry|always)\b|\uc0ac\ub791/i.test(t);
    o.box.append(H("div.glow"), ph);
    // the chat begins with the song itself, shared by whoever is on the other side
    bd.append(
      H("div.day", {}, "Today " + clockText()),
      H(
        "div.card6",
        {},
        o.art ? H("img", { src: o.art, alt: "" }) : H("i.cv6"),
        H("div", {}, H("b", {}, o.song), H("small", {}, o.who)),
        H("i.pl6", { html: svgBox(20, 20, '<path d="M6.500 4.200v11.600l9.300-5.800Z" fill="#fff"/>') }),
      ),
    );
    inp.append(H("span.hint", {}, "Message"));
    return {
      lead: 0.9,
      pre(i) {
        if (me(i) || typing) return;
        typing = H("div.bub.them.tdots", {}, H("i"), H("i"), H("i"));
        add(typing);
      },
      line(i, quick) {
        count++;
        if (me(i)) {
          typing && (typing.remove(), (typing = null));
          draft = { i, ty: H("span"), t: Array.from(o.text(i)) };
          inp.replaceChildren(draft.ty, H("i.caret"));
          send.classList.add("on");
        } else {
          let b = H("div.bub.them");
          o.put(b, i);
          if (typing)
            (typing.replaceWith(b),
              (typing = null),
              o.anim(b, [{ transform: "scale(.7)" }, { transform: "none" }], 260, "cubic-bezier(.2,1.5,.4,1)"));
          else (add(b), quick || b.classList.add("pop"));
        }
      },
      type(i, n) {
        if (!draft || draft.i !== i) return;
        draft.ty.textContent = draft.t.slice(0, n).join("");
        inp.scrollLeft = 1e4;
        let k = keys[(draft.t[n - 1] || "").toLowerCase()];
        k && (k.classList.add("hit"), setTimeout(() => k.classList.remove("hit"), 85));
      },
      done(i) {
        if (!draft || draft.i !== i) return;
        let t = o.text(i),
          b = H("div.bub.me", {}, t);
        bd.querySelectorAll(".dl").forEach((e) => e.remove());
        add(b);
        b.after(H("div.dl", {}, count % 3 ? "Delivered" : "Read " + clockText()));
        o.quick() || b.classList.add("pop", "fly");
        draft = null;
        inp.replaceChildren(H("span.hint", {}, "Message"));
        send.classList.remove("on");
        love(t) && b.append(H("i.tap", { html: svgBox(24, 24, HEART_SVG) }));
      },
      tick(x) {
        ph.style.transform = `translate(-50%, ${o.H > 130 ? -50 : -40}%) perspective(${o.U * 190}px) rotateY(${(-7 + Math.sin(x.now / 2600) * 3).toFixed(2)}deg) rotateX(${(3 + Math.cos(x.now / 3300) * 1.4).toFixed(2)}deg) scale(${((o.H > 130 ? 1.02 : 1.22) + x.beat * 0.006).toFixed(4)})`;
      },
    };
  },
});
