// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Theme: Posts. Every line is a new post, and the likes climb with the beat
Ways.put("feed", {
  n: "Posts",
  d: "Every line is a new post, and the likes climb with the beat",
  full: 1,
  tall: 92,
  make(o) {
    let list = H("div.fl6"),
      trend = H("div.tr6", {}, H("h4", {}, "Everyone is talking about")),
      count = {},
      users = [
        ["nova", "Nova", "#ff7aa8"],
        ["june", "June", "#5cc8ff"],
        ["theo.w", "Theo", "#ffc14d"],
        ["mika", "Mika", "#8be28b"],
        ["sol", "Sol", "#c79bff"],
        ["ivy", "Ivy", "#ff9b6b"],
      ],
      me = o.who.toLowerCase().replace(/[^a-z0-9\uac00-\ud7a3]+/g, "") || "artist",
      n = 0,
      likes = 0,
      now = null,
      beat = 0,
      num = (v) =>
        v > 999999
          ? (v / 1e6).toFixed(1) + "M"
          : v > 9999
            ? (v / 1000).toFixed(1) + "K"
            : String(Math.round(v)).replace(/\B(?=(\d{3})+$)/g, ","),
      ic = {
        talk: '<path d="M3 11a8 7.500 0 1 1 4 6.600L3 19l1.200-3.600A7 7 0 0 1 3 11Z"/>',
        again: '<path d="M4 9V7h13l-3-3M20 15v2H7l3 3"/>',
        save: '<path d="M6 3h12v18l-6-5-6 5Z"/>',
      },
      side = (p, on) => H("i" + (on ? ".on" : ""), { html: svgBox(24, 24, p) }),
      draw = () => {
        let top = Object.entries(count)
          .map(([w, c]) => [w, c * 41870 + 9120 + castHash(w) * 23000])
          .sort((a, b) => b[1] - a[1])
          .slice(0, 5);
        trend.querySelectorAll("div").forEach((e) => e.remove());
        top.forEach(([w, c], i) =>
          trend.append(H("div", {}, H("small", {}, i ? "Trending" : "Number one"), H("b", {}, "#" + w), H("span", {}, num(c) + " posts"))),
        );
      },
      tag = (t) =>
        t
          .replace(/\(.*?\)|\[.*?\]/g, "")
          .split(/[^\p{L}\p{N}]+/u)
          .filter(Boolean)
          .map((w) => w[0].toUpperCase() + w.slice(1))
          .join("")
          .slice(0, 20),
      okay = () =>
        H("i.ok6", {
          html: svgBox(
            16,
            16,
            '<circle cx="8" cy="8" r="8" fill="var(--a)"/><path d="m4.600 8.300 2.300 2.300 4.500-4.900" fill="none" stroke="#fff" stroke-width="1.800"/>',
          ),
        });
    tag(o.song) && (count[tag(o.song)] = 2.1);
    tag(o.who) && (count[tag(o.who)] = 1.6);
    draw();
    // the page is not empty before the first line: the song itself is pinned
    list.append(
      H(
        "div.post6.pin6",
        {},
        o.art ? H("img.av6", { src: o.art, alt: "" }) : H("i.av6", {}, o.who[0]),
        H(
          "div",
          {},
          H("div.nm6", {}, H("b", {}, o.who), okay(), H("span", {}, "@" + me)),
          H("p", {}, "Out now: " + o.song),
          o.art ? H("img.big6", { src: o.art, alt: "" }) : H("i.big6"),
        ),
      ),
    );
    o.box.append(
      H("i.gl6"),
      H(
        "div.nav6",
        {},
        side('<path d="M3 11 12 3l9 8v10h-6v-7H9v7H3Z"/>', 1),
        side('<circle cx="10.500" cy="10.500" r="7"/><path d="m16 16 5 5"/>'),
        side('<path d="M6 10a6 6 0 0 1 12 0c0 6 2 7 2 7H4s2-1 2-7Zm4 10a2 2 0 0 0 4 0"/>'),
        side(ic.talk),
        side('<circle cx="12" cy="8" r="4.500"/><path d="M4 21c0-5 4-7 8-7s8 2 8 7"/>'),
      ),
      H("div.mid6", {}, H("div.tab6", {}, H("b", {}, "For you"), H("span", {}, "Following")), list),
      trend,
    );
    return {
      line(i, quick) {
        let u = n % 3 ? users[(n + o.seed) % 6] : null,
          p = H("p"),
          lk = H("span", {}, "0"),
          av = u
            ? H("i.av6", { style: { background: u[2] } }, u[1][0])
            : o.art
              ? H("img.av6", { src: o.art, alt: "" })
              : H("i.av6", {}, o.who[0]),
          e = H(
            "div.post6",
            {},
            av,
            H(
              "div",
              {},
              H("div.nm6", {}, H("b", {}, u ? u[1] : o.who), !u && okay(), H("span", {}, "@" + (u ? u[0] : me)), H("span", {}, "now")),
              p,
              H(
                "div.act6",
                {},
                H("span", { html: svgBox(24, 24, ic.talk) }, num(20 + o.r() * 900)),
                H("span", { html: svgBox(24, 24, ic.again) }, num(90 + o.r() * 4000)),
                H("span.lv6", { html: svgBox(24, 24, HEART_SVG) }, lk),
                H("span", { html: svgBox(24, 24, ic.save) }),
              ),
            ),
          );
        e.querySelectorAll(".act6 > span").forEach((s, k) => k < 3 && s.append([...s.childNodes].find((c) => c.nodeType === 3) || lk));
        list.querySelectorAll(".now").forEach((q) => q.classList.remove("now"));
        list.prepend(e);
        e.classList.add("now");
        let W = o.put(p, i);
        o.T[i].words.forEach((w, j) => (w.hold || w.punch || w.kw) && W[j].classList.add("tag6"));
        likes = 300 + o.r() * 4000;
        now = lk;
        n++;
        quick || (o.slide(list, 0, -e.offsetHeight, 300), o.anim(e, [{ opacity: 0 }, { opacity: 1 }], 260));
        while (list.children.length > 5) list.lastChild.remove();
      },
      done(i) {
        o.words(i).forEach((w) => {
          let k = w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
          (k.length > 3 || /[\uac00-\ud7a3]{2}/.test(k)) && (count[k] = (count[k] || 0) + 1 + k.length * 0.02);
        });
        draw();
      },
      tick(x) {
        likes *= 1 + (x.dt || 0) * 0.35;
        if (x.beat > 0.8 && beat < 0.5) {
          likes *= 1.06;
          let h = now && now.parentNode;
          h && !o.still && (h.classList.remove("bp"), void h.offsetWidth, h.classList.add("bp"));
        }
        beat = x.beat;
        if (now) {
          let t = num(likes);
          now.textContent !== t && (now.textContent = t);
        }
      },
    };
  },
});
