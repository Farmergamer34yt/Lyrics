// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Theme: Code. Typed into an editor, letter by letter, and run line by line
Ways.put("code", {
  n: "Code",
  d: "Typed into an editor, letter by letter, and run line by line",
  tall: 76,
  make(o) {
    let name =
        (o.song
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "") || "song") + ".js",
      S = [
        [
          [
            ["kw", "const "],
            ["vr", "$v"],
            ["op", " = "],
            ["st", '"'],
          ],
          [
            ["st", '"'],
            ["op", ";"],
          ],
          "st",
        ],
        [[["cm", "// "]], [], "cm"],
        [
          [
            ["vr", "console"],
            ["op", "."],
            ["fn", "log"],
            ["op", "("],
            ["st", '"'],
          ],
          [
            ["st", '"'],
            ["op", ");"],
          ],
          "st",
        ],
        [
          [
            ["kw", "await "],
            ["vr", "heart"],
            ["op", "."],
            ["fn", "send"],
            ["op", "("],
            ["st", "`"],
          ],
          [
            ["st", "`"],
            ["op", ");"],
          ],
          "st",
        ],
        [
          [
            ["kw", "if "],
            ["op", "("],
            ["vr", "you"],
            ["op", "."],
            ["vr", "feel"],
            ["op", ") "],
            ["fn", "sing"],
            ["op", "("],
            ["st", '"'],
          ],
          [
            ["st", '"'],
            ["op", ");"],
          ],
          "st",
        ],
        [
          [
            ["kw", "return "],
            ["st", '"'],
          ],
          [
            ["st", '"'],
            ["op", ";"],
          ],
          "st",
        ],
        [
          [
            ["vr", "night"],
            ["op", "."],
            ["fn", "push"],
            ["op", "("],
            ["st", '"'],
          ],
          [
            ["st", '"'],
            ["op", ");"],
          ],
          "st",
        ],
        [
          [
            ["kw", "while "],
            ["op", "("],
            ["vr", "awake"],
            ["op", ") "],
            ["fn", "say"],
            ["op", "("],
            ["st", '"'],
          ],
          [
            ["st", '"'],
            ["op", ");"],
          ],
          "st",
        ],
        [
          [
            ["op", "<"],
            ["kw", "p"],
            ["op", ">"],
          ],
          [
            ["op", "</"],
            ["kw", "p"],
            ["op", ">"],
          ],
          "tx",
        ],
      ],
      code = H("div.code"),
      term = H("div.term", {}, H("div", {}, H("b", {}, "$ "), "node " + name)),
      mini = H("div.mini"),
      num = 0,
      last = -1,
      cur = null,
      ac = H("div.ac"),
      ln = (...kids) => {
        let e = H("div.ln", {}, H("b", {}, ++num), H("span.src", {}, kids));
        code.append(e);
        mini.append(H("i", { style: { width: 24 + ((num * 37) % 58) + "%", opacity: 0.35 + ((num * 13) % 5) / 9 } }));
        while (code.children.length > 13) (code.firstChild.remove(), mini.firstChild.remove());
        o.slide(code, 0, e.offsetHeight, 180);
        return e;
      },
      tk = (l, v) => l.map(([c, t]) => H("span." + c, {}, t.replace("$v", v))),
      win = H(
        "div.win",
        {},
        H(
          "div.bar",
          {},
          H("i"),
          H("i"),
          H("i"),
          H("span.tab.on", {}, name),
          H("span.tab", {}, "feelings.css"),
          H("span.tab", {}, "readme.md"),
          H("em", {}, o.who),
        ),
        H(
          "div.main",
          {},
          H(
            "div.tree",
            {},
            [
              "\u25be " + (o.who.toLowerCase().slice(0, 16) || "music"),
              "  \u25be songs",
              "    " + name.slice(0, 19),
              "    chorus.js",
              "    bridge.js",
              "  \u25b8 drums",
              "  \u25b8 strings",
              "  feelings.css",
              "  package.json",
              "  readme.md",
            ].map((t, i) => H("div" + (i === 2 ? ".on" : ""), {}, t)),
          ),
          H("div.ed", {}, code, ac),
          mini,
        ),
        term,
        H("div.foot", {}, H("span", {}, "main*"), H("span", {}, "0 errors, 1 crush"), H("span", {}, "UTF-8"), H("span", {}, "JavaScript")),
      );
    o.box.append(win);
    ln(
      H("span.kw", {}, "import "),
      H("span.op", {}, "{ "),
      H("span.vr", {}, "love"),
      H("span.op", {}, " } "),
      H("span.kw", {}, "from "),
      H("span.st", {}, '"heart"'),
      H("span.op", {}, ";"),
    );
    ln();
    return {
      line(i, quick) {
        let k = Math.floor(o.r() * S.length);
        k === last && (k = (k + 1) % S.length);
        last = k;
        let v =
            o
              .words(i)
              .slice(0, 2)
              .join(" ")
              .toLowerCase()
              .replace(/[^a-z0-9 ]/g, "")
              .replace(/ (.)/g, (m, c) => c.toUpperCase()) || "feeling",
          t = H("span." + S[k][2]);
        code.querySelectorAll(".new").forEach((e) => e.classList.remove("new"));
        let e = ln(tk(S[k][0], v), t);
        e.classList.add("new");
        o.typed(t, i, H("i.caret"));
        cur = { e, t, tail: tk(S[k][1], v) };
        quick || o.anim(e.querySelector(".src"), [{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0 0 0)" }], 160, "steps(8)");
      },
      word(i, j) {
        let w = o.words(i)[j],
          nx = o.words(i)[j + 1];
        if (o.quick() || w.length < 5 || !cur || (i * 7 + j) % 3) return ac.replaceChildren();
        let c = cur.t.querySelector(".caret").getBoundingClientRect(),
          q = ac.parentNode.getBoundingClientRect(),
          z = q.width / (ac.parentNode.offsetWidth || 1);
        ac.replaceChildren(
          ...[w, w.slice(0, 3) + "ever", nx || "feel"].map((t, n) => H("div" + (n ? "" : ".on"), {}, H("i", {}, "abc"[n]), t)),
        );
        ac.style.transform = `translate(${(c.left - q.left) / z}px, ${(c.bottom - q.top) / z + 6}px)`;
      },
      done(i) {
        ac.replaceChildren();
        cur && (cur.t.after(...cur.tail), (cur = null));
        term.append(H("div.ran", {}, "\u25b8 " + o.text(i)));
        while (term.children.length > 4) term.children[1].remove();
      },
      tick(x) {
        win.style.transform = `translate(-50%, -50%) perspective(${o.U * 210}px) rotateY(${(-5 + Math.sin(x.now / 3100) * 2).toFixed(2)}deg) rotateX(${(2.4 + Math.cos(x.now / 3700)).toFixed(2)}deg)`;
      },
    };
  },
});
