// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Theme: Search. The line is typed into a search box, and the answers show up below
Ways.put("search", {
  come: "up",
  n: "Search",
  d: "The line is typed into a search box, and the answers show up below",
  full: 1,
  tall: 108,
  make(o) {
    let q = H("div.q6"),
      list = H("div.sug6"),
      bar = H(
        "div.sb6",
        {},
        H("i.mag6", { html: svgBox(24, 24, '<circle cx="10.500" cy="10.500" r="7"/><path d="m16 16 5.500 5.500"/>') }),
        q,
        H("i.x6", {}, "\u00d7"),
      ),
      wrap = H("div.pg6", {}, H("div.lg6", {}, H("b", {}, "Ask the song"), H("span", {}, o.song + " by " + o.who)), bar, list),
      said = [],
      ends = ["", " tonight", " lyrics", " meaning", " and why does it hurt", " one more time", " but slower", " for hours"],
      cur = -1,
      res = false,
      mark = (t, words) => {
        // the words that were searched for are bold in the answers
        let e = H("span");
        t.split(" ").forEach((w, i) => e.append(i ? " " : "", words.has(bareWord(w)) ? H("b", {}, w) : w));
        return e;
      },
      // a long query shows its end
      tail = (s) => (s.length > 46 ? "\u2026 " + s.slice(s.indexOf(" ", s.length - 42) + 1) : s),
      suggest = (i, n) => {
        let t = o.text(i),
          all = [...t].slice(0, n).join("").trimEnd(),
          typed = all,
          w = o.words(i),
          k = w.length,
          have = typed.length ? typed.split(" ").length : 1,
          // (a half typed word is finished before anything is added)
          head = w.slice(0, Math.min(k, have)).join(" "),
          L = [t].concat(ends.slice(1 + (i % 3), 5 + (i % 3)).map((e) => head + e)),
          cut = tail(typed);
        list.className = "sug6";
        list.replaceChildren(
          ...L.slice(0, 5).map((s, j) =>
            H(
              "div.s6" + (j ? "" : ".on"),
              {},
              H("i", { html: svgBox(24, 24, '<circle cx="10.500" cy="10.500" r="7"/><path d="m16 16 5.500 5.500"/>') }),
              H("span", {}, s.toLowerCase().startsWith(typed.toLowerCase()) ? cut : ""),
              H("b", {}, s.toLowerCase().startsWith(typed.toLowerCase()) ? s.slice(typed.length) : s),
            ),
          ),
        );
      },
      results = (i) => {
        res = true;
        let t = o.text(i),
          W = new Set(o.words(i).map((w) => bareWord(w))),
          old = said.slice(-4, -1),
          slug = (s) =>
            s
              .toLowerCase()
              .replace(/[^\p{L}\p{N}]+/gu, "-")
              .replace(/^-|-$/g, "")
              .slice(0, 26);
        list.className = "res6";
        list.replaceChildren(
          H(
            "div.ab6",
            {},
            `About ${(1000000 + Math.floor(o.r() * 89000000)).toLocaleString("en-US")} feelings (0.${10 + Math.floor(o.r() * 80)} seconds)`,
          ),
          H(
            "div.r61",
            {},
            o.art && H("img", { src: o.art, alt: "" }),
            H("small", {}, slug(o.who) + " \u203a " + slug(o.song)),
            H("h3", {}, t),
            H("p", {}, mark((old.join(". ") || `${o.who} sings it like nobody is listening`) + ".", W)),
          ),
          H(
            "div.r61",
            {},
            H("small", {}, "answers \u203a " + slug(o.words(i).slice(0, 3).join(" "))),
            H(
              "h3",
              {},
              [
                "Is it normal to feel this?",
                "What does it mean when the chorus hits?",
                "How long does this feeling last?",
                "Who else is awake?",
              ][i % 4],
            ),
            H("p", {}, mark(t + ". 412 people said yes.", W)),
          ),
        );
        o.quick() ||
          o.anim(
            list,
            [
              { opacity: 0, transform: `translateY(${o.U * 3}px)` },
              { opacity: 1, transform: "none" },
            ],
            260,
          );
      };
    o.box.append(H("i.glow6"), wrap);
    return {
      line(i, quick) {
        cur = i;
        res = false;
        q.textContent = "";
        q.style.fontSize = "";
        o.typed(q, i, true);
        o.fit(q, o.U * 124, o.U * 10.8, o.U * 7.4, o.U * 5);
        quick || suggest(i, 0);
      },
      type(i, n) {
        let c = q.querySelector(".caret");
        c && (q.scrollLeft = Math.max(0, c.offsetLeft - q.clientWidth + o.U * 6));
        n % 2 && !res && suggest(i, n);
      },
      done(i) {
        said.push(o.text(i));
        results(i);
      },
      tick() {
        cur;
      },
    };
  },
});
