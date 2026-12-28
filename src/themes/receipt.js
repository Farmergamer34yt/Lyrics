// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Theme: Receipt. The line is printed, with a price for every feeling
Ways.put("receipt", {
  come: "up",
  n: "Receipt",
  d: "The line is printed, with a price for every feeling",
  full: 1,
  tall: 100,
  make(o) {
    let roll = H("div.rc6"),
      body = H("div.in6"),
      sum = 0,
      n = 0,
      feed = 0,
      buzz = 0,
      price = (l) => Math.max(0.5, Math.round(((l.words[l.words.length - 1].b || l.t + 2) - l.t) * 137) / 100),
      row = (a, b, cls = "") => {
        let e = H("div.rw6" + cls, {}, H("span", {}, a), b != null && H("b", {}, b));
        body.append(e);
        return e;
      },
      bars = () => {
        let x = 0,
          d = "";
        while (x < 100) {
          let w = 0.5 + Math.floor(o.r() * 4) * 0.5;
          ((d += `M${x.toFixed(1)} 0h${w}v20h-${w}Z`), (x += w + 0.5 + Math.floor(o.r() * 3) * 0.5));
        }
        return H(
          "div.code6",
          { html: `<svg viewBox="0 0 100 20" preserveAspectRatio="none"><path d="${d}"/></svg>` },
          H("small", {}, "4 012 " + String(100000 + Math.floor(o.r() * 899999))),
        );
      },
      led = H("i.led6"),
      d = new Date();
    roll.append(body);
    o.box.append(H("i.counter6"), roll, H("div.prn6", {}, H("i.slot6"), H("b", {}, "Feelings printer"), led, H("i.btn6")));
    Textures.on(roll, "paper", 60);
    body.append(
      H("h3", {}, o.who),
      H("p", {}, "12 Chorus Street, open all night"),
      H("p", {}, `${d.toLocaleDateString("en-US")}  ${clockText()}  Till 4`),
      H("hr"),
    );
    row("ITEM", "PRICE", ".hd6");
    return {
      line(i, quick) {
        let l = o.T[i],
          p = price(l),
          e = row("", null, ".it6"),
          t = e.firstChild;
        o.put(t, i);
        e.append(H("b.pr6", {}, p.toFixed(2)));
        sum += p;
        n++;
        feed = e.offsetHeight;
        quick || o.slide(roll, 0, feed, 260, "steps(6)");
        buzz = 1;
        while (body.children.length > 26) body.children[0].remove();
      },
      word(i, j) {
        buzz = 1;
        let w = o.T[i].words[j];
        if (!(w.hold || w.punch) || o.quick()) return;
      },
      done(i) {
        let e = body.lastChild;
        e.classList.add("ok");
        let hold = o.T[i].words.filter((w) => w.hold)[0],
          h0 = body.offsetHeight;
        hold &&
          row(
            "  extra long: " +
              wordTimes(hold)
                .toLowerCase()
                .replace(/[^\p{L}\p{N}']/gu, ""),
            "+0.99",
            ".ex6",
          );
        hold && (sum += 0.99);
        if (o.next(i) < 0) {
          body.append(H("hr"));
          row("TOTAL", "$" + sum.toFixed(2), ".tot6");
          body.append(H("p", {}, "No refunds on feelings"), bars());
        } else if (n % 4 === 0) row("  subtotal", sum.toFixed(2), ".ex6");
        let up = body.offsetHeight - h0;
        up > 0 && o.slide(roll, 0, up, 320, "steps(7)");
      },
      tick(x) {
        buzz *= x.dt ? Math.exp(-x.dt * 12) : 0;
        roll.style.translate = buzz > 0.05 ? `${(Math.sin(x.now / 9) * buzz * 0.25 * o.U).toFixed(2)}px 0` : "";
        led.style.opacity = buzz > 0.2 ? 1 : 0.35;
      },
    };
  },
});
