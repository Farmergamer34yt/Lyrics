// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Themes: Pizza parlor, Talking board, Dead channel, Missing posters, Kitchen shutter
// a claw of steel and nothing else: it holds on to things from below. Made up for Lyrics
var CLAW = `<g stroke-linejoin="round"><path d="M22 100V62h20v38Z" fill="#33363f"/><path d="M27 100V66h4v34Zm7 0V66h3v34Z" fill="#7c828f"/><path d="M12 66 16 52h32l4 14-8 7H20Z" fill="#4a4e5a"/><path d="M16 52h32l1 4H15Z" fill="#9aa1b0"/><circle cx="32" cy="62" r="4" fill="#1b1c22"/><circle cx="32" cy="62" r="2" fill="#ff3f4e"/>
<g class="f0"><path d="M15 56 4 40 9 26 13 40 21 54Z" fill="#6d7380"/><path d="M9 26 7 40 12 38Z" fill="#b9c0cd"/><circle cx="9" cy="40" r="3" fill="#24262d"/><path d="M9 28C7 20 9 13 15 8c-1 7 0 12-1 20Z" fill="#cfd5e0"/></g>
<g class="f1"><path d="M25 54 22 36l3-13 5 13 2 18Z" fill="#7b818f"/><circle cx="26" cy="36" r="3" fill="#24262d"/><path d="M23 25c-1-9 1-16 6-22 0 8 1 14 1 22Z" fill="#dfe4ec"/></g>
<g class="f1"><path d="M39 54 42 36l-3-13-5 13-2 18Z" fill="#7b818f"/><circle cx="38" cy="36" r="3" fill="#24262d"/><path d="M41 25c1-9-1-16-6-22 0 8-1 14-1 22Z" fill="#dfe4ec"/></g>
<g class="f2"><path d="M49 56 60 40 55 26 51 40 43 54Z" fill="#6d7380"/><circle cx="55" cy="40" r="3" fill="#24262d"/><path d="M55 28c2-8 0-15-6-20 1 7 0 12 1 20Z" fill="#cfd5e0"/></g></g>`;
Ways.put("parlor", {
  come: "doors",
  n: "Pizza parlor",
  d: "The lights still flicker over the checkered floor, and the words stand on the menu board",
  full: 1,
  tall: 112,
  need: ["", "LX Poster"],
  tag: {
    g: "haunt",
    m: "eerie halloween dark storm fierce hyper midnight",
    e: [0.15, 1],
    no: "gospel country reggae latin classic",
    w: 0.5,
    say: "pizza restaurant diner menu birthday party kitchen closed",
  },
  make(o) {
    let txt = H("div.tx6"),
      room = H("div.rm6"),
      lamp = H("div.la6", {}, H("i.co6"), H("i.sh6"), H("i.lb6")),
      dark = H("i.dk6"),
      neon = H("i.ne6", {
        html: svgBox(
          60,
          60,
          '<g fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.400"><path stroke="#ffb13d" d="M7 16C20 4 40 4 53 16"/><path stroke="#ff3f5e" d="M10 21 30 55 50 21C38 12 22 12 10 21Z"/><path stroke="#ff3f5e" d="M25 24a3.500 3.500 0 1 0 .1 0M37 27a3 3 0 1 0 .1 0M30 38a2.800 2.800 0 1 0 .1 0"/></g>',
        ),
      }),
      flags = Array.from({ length: 15 }, (_, k) => {
        let x = 3 + k * 12.4,
          y = 2 + Math.sin((((k * 12.4) % 62) / 62) * Math.PI) * 6;
        // (one has come off)
        return k === 9 ? "" : `<path d="M${x} ${y}h9l-4.500 9Z" fill="${["#c8323f", "#e8dfc8", "#2c2a33"][k % 3]}"/>`;
      }).join(""),
      // the table that nobody cleared
      food = svgBox(
        178,
        44,
        `<path d="M0 20H178V44H0Z" fill="#7d1720"/>${Array.from({ length: 23 }, (_, k) => `<path d="M${k * 8} ${20 + (k % 2) * 8}h8v8h-8Zm0 16h8v8h-8Z" fill="#e8dfc8"/>`).join("")}<path d="M0 20H178" stroke="#fff6" stroke-width="1"/>
        <ellipse cx="40" cy="18" rx="27" ry="6.500" fill="#77706a"/><path d="M40 16.500 62 14C55 9.500 24 9 16.500 14.500 14 19.500 30 22.500 44 22Z" fill="#c98431"/><path d="M40 16.500 58 14.200C50 11 28 11 20.500 15 19 18.500 32 20.800 42 20.300Z" fill="#e8b64c"/><g fill="#a8262c"><ellipse cx="29" cy="14.500" rx="3.200" ry="1.200"/><ellipse cx="41" cy="13" rx="3.200" ry="1.200"/><ellipse cx="32" cy="18" rx="3.200" ry="1.200"/><ellipse cx="50" cy="14" rx="2.800" ry="1"/></g>
        <path d="M112 21 121 1l9 20Z" fill="#2f6f73"/><path d="m115.500 13 11 0 1.800 4h-14.600Z" fill="#e8dfc8"/><circle cx="121" cy="1.500" r="2.200" fill="#c8323f"/>
        <path d="M145 8h12l-2 14h-8Z" fill="#e8dfc8"/><path d="M145.500 11.500h11l-.5 4h-10Z" fill="#c8323f"/><path d="m152 8 2-7h4" stroke="#c8323f" stroke-width="1.400" fill="none"/><path d="M80 19c5-2 9 2 14 0" stroke="#2f6f73" stroke-width="1.600" fill="none"/>`,
      ),
      last = -1;
    room.append(
      H("i.ti6"),
      H("i.ck6"),
      H("div.fl6", {}, H("i")),
      H("i.fg6", {
        html: svgBox(186, 18, `<path d="M0 1Q31 14 62 1T124 1T186 1" stroke="#8d8791" stroke-width=".6" fill="none"/>${flags}`),
      }),
      H("div.bo6", {}, txt),
      H("i.ta6", { html: food }),
    );
    let thief = H(
      "div.th6",
      {},
      H("i.ar6"),
      H("i.sl6", {
        html: svgBox(
          20,
          20,
          '<path d="M1 4C6 0 14 0 19 4L10 20Z" fill="#e8b64c"/><path d="M0 4C6-1 14-1 20 4l-1 3C14 3 6 3 1 7Z" fill="#c98431"/><circle cx="8" cy="8" r="2.200" fill="#a8262c"/><circle cx="12" cy="12" r="1.800" fill="#a8262c"/>',
        ),
      }),
      H("i.cw6", { html: svgBox(64, 100, CLAW) }),
    );
    room.append(thief);
    o.box.append(room, lamp, dark, neon);
    return {
      line(i, quick) {
        txt.replaceChildren();
        let p = H("p");
        o.put(p, i);
        txt.append(p);
        o.fit(p, o.U * (o.up ? 84 : 100), o.U * (o.up ? 50 : 38), o.U * 15, o.U * 4.6);
        // on some lines the power goes out, and only the sign and the words are left
        let out = (((i + o.seed) % 4) + 4) % 4 === 3;
        o.box.classList.toggle("q-out", out);
        // on others somebody helps themselves to the pizza
        o.box.classList.toggle("q-grab", (((i + o.seed) % 4) + 4) % 4 === 1);
        quick || o.anim(lamp, [{ rotate: "-5deg" }, { rotate: "4deg" }, { rotate: "-2deg" }, { rotate: "0deg" }], 1900);
      },
      tick(x) {
        let t = (x.now || 0) / 1000,
          step = Math.floor(t * 12);
        if (step === last) return;
        last = step;
        // an old tube: mostly on, and then it stutters
        let bad = !Calm.on && Math.sin(Math.floor(t / 1.3) * 91.7) > 0.6,
          off = bad && Math.sin(step * 78.2) > 0.25;
        lamp.style.opacity = off ? 0.35 : 1;
        dark.style.opacity = off ? 0.42 : "";
        neon.style.opacity = Math.sin(step * 12.9 + 4) > 0.93 ? 0.3 : 1;
      },
    };
  },
});
Ways.put("talking", {
  come: "zoom",
  n: "Talking board",
  d: "By candlelight a pointer moves from letter to letter and spells the song",
  full: 1,
  need: ["wood", "LX Western,LX Cinema"],
  tag: {
    g: "haunt metal indie folk",
    m: "eerie halloween dark lonely midnight melancholy",
    e: [0, 0.6],
    no: "kids gospel latin reggae edm",
    w: 0.3,
    say: "spirit spirits soul souls ghost ghosts haunt haunted beyond dead death grave voice voices seance",
  },
  make(o) {
    let txt = H("div.tx6"),
      board = H("div.bd6"),
      hand = H("i.pt6", {
        html: svgBox(
          40,
          48,
          '<path d="M20 1c4 12 17 18 17 31a17 15 0 0 1-34 0C3 19 16 13 20 1Z" fill="#8a5a2c" stroke="#3a2110" stroke-width="1.500"/><circle cx="20" cy="29" r="8.500" fill="#fff3c81f" stroke="#e8c98a" stroke-width="2.500"/>',
        ),
      }),
      spot = {},
      ABC = "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
      at = [70, 38],
      to = [70, 38];
    [...ABC].forEach((c, k) => {
      let r = k < 13 ? 0 : 1,
        q = (k % 13) - 6,
        x = 70 + q * 8.9,
        y = 14 + r * 15 + q * q * 0.23;
      spot[c] = [x, y];
      board.append(H("b", { style: { left: uu(x), top: uu(y), rotate: q * 3.1 + "deg" } }, c));
    });
    [..."1234567890"].forEach((c, k) => {
      spot[c] = [70 + (k - 4.5) * 8, 51];
      board.append(H("b.nu6", { style: { left: uu(spot[c][0]), top: uu(51) } }, c));
    });
    board.append(H("span.ya6", {}, "Yes"), H("span.no6", {}, "No"), hand);
    o.box.append(H("i.tb6"), board, txt, H("i.cd6", {}, H("i")), H("i.cd6.two6", {}, H("i")), H("i.vg6"));
    Textures.on(board, "wood", 90, "linear-gradient(#c9924a99, #7a4a1c99)");
    let T = [];
    return {
      line(i) {
        txt.replaceChildren();
        let p = H("p");
        T = [...o.text(i).normalize("NFD").toUpperCase()];
        o.typed(p, i, !0);
        txt.append(p);
        o.fit(p, o.U * 150, o.U * 19, o.U * 12, o.U * 4);
      },
      type(i, n) {
        let c = T[n - 1];
        // (other alphabets are not on the board: the pointer wanders)
        to = spot[c] || (c === " " ? to : [40 + ((n * 37) % 60), 18 + ((n * 23) % 28)]);
      },
      done() {
        to = [70, 40];
      },
      tick(x) {
        let k = 1 - Math.exp(-Math.min(0.05, x.dt || 0) * 16);
        at = [at[0] + (to[0] - at[0]) * k, at[1] + (to[1] - at[1]) * k];
        hand.style.transform = `translate(${((at[0] - 10) * o.U).toFixed(1)}px, ${((at[1] - 12) * o.U).toFixed(1)}px) rotate(${((to[0] - at[0]) * 1.6).toFixed(1)}deg)`;
      },
    };
  },
});

Ways.put("dead", {
  come: "doors",
  n: "Dead channel",
  d: "An old television finds the words between two stations",
  full: 1,
  tall: 112,
  need: ["", "LX Terminal"],
  tag: {
    g: "haunt bass synth lofi metal",
    m: "eerie dark halloween midnight moody storm",
    e: [0.05, 0.9],
    no: "kids gospel country reggae latin classic",
    w: 0.35,
    say: "static signal channel television tv screen watching watch watched wake awake",
  },
  make(o) {
    let g = o.canvas(100, 66, "sn6", 0.42),
      txt = H("div.tx6"),
      ch = H("span.ch6"),
      last = 0,
      noise = 1,
      W = g.el.width,
      Hh = g.el.height,
      // a few pictures of snow are enough
      snow = [0, 1, 2, 3].map((k) => {
        let c = document.createElement("canvas"),
          r = c.getContext("2d");
        ((c.width = Math.max(2, W >> 1)), (c.height = Math.max(2, Hh >> 1)));
        let im = r.createImageData(c.width, c.height),
          s = 7 + k * 991;
        for (let j = 0; j < im.data.length; j += 4) {
          s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
          let v = (s >>> 24) * 0.8;
          ((im.data[j] = v * 0.86), (im.data[j + 1] = v), (im.data[j + 2] = v * 0.94), (im.data[j + 3] = 255));
        }
        return (r.putImageData(im, 0, 0), c);
      });
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.imageSmoothingEnabled = !1;
    o.box.append(
      H("i.wl6"),
      H("i.an6", {
        html: svgBox(
          60,
          26,
          '<path d="M30 26 8 2M30 26 54 5" stroke="#8d93a6" stroke-width="1.200" fill="none"/><circle cx="8" cy="2" r="1.800" fill="#c3c9da"/><circle cx="54" cy="5" r="1.800" fill="#c3c9da"/>',
        ),
      }),
      H("div.tv6", {}, H("div.gl6", {}, g.el, txt, ch, H("i.sc6")), H("div.kn6", {}, H("i"), H("i"), H("em"))),
      H("i.ca6"),
    );
    return {
      line(i, quick) {
        txt.replaceChildren();
        let p = H("p");
        o.put(p, i);
        txt.append(p);
        o.fit(p, o.U * 90, o.U * 46, o.U * 20, o.U * 5);
        ch.textContent = "CH " + String(2 + ((i * 7 + o.seed) % 62)).padStart(2, "0");
        noise = quick ? 0.2 : 1;
      },
      tick(x) {
        noise = Math.max(0.17 + (x.beat || 0) * 0.07, noise - (x.dt || 0) * 2.6);
        if ((x.now || 0) - last < 66 && (x.now || 0) >= last) return;
        last = x.now || 0;
        let k = Math.floor(last / 66);
        g.globalAlpha = 1;
        g.fillStyle = "#0a1714";
        g.fillRect(0, 0, W, Hh);
        g.globalAlpha = noise;
        g.drawImage(snow[k & 3], 0, 0, W, Hh);
        // a bar that rolls through the picture
        g.globalAlpha = 0.16;
        g.fillStyle = "#c9ffe9";
        g.fillRect(0, (((k * 0.016) % 1.3) - 0.15) * Hh, W, Hh * 0.13);
        txt.style.transform =
          noise > 0.45 ? `translateX(${(((k * 53) % 7) - 3) * noise * 0.7 * (o.U / 4)}px) skewX(${((k * 31) % 9) - 4}deg)` : "";
      },
    };
  },
});
// a head and shoulders that could be anybody: five kinds of hair, no face
var NobodyShapes = [
  "M29 30C27 12 53 12 51 30L52 34H28Z",
  "M27 46C22 10 58 10 53 46L47 44V28H33V44Z",
  "M27 27l5-12 6 4 5-6 5 6 6 1-1 10Z",
  "M28 27C28 14 52 14 52 27L60 29 52 31H28Z",
  "M29 28C28 14 52 14 51 28Zm-8-6a6 6 0 1 0 12 0 6 6 0 1 0-12 0Zm26 0a6 6 0 1 0 12 0 6 6 0 1 0-12 0Z",
];
Ways.put("missing", {
  come: "doors",
  n: "Missing posters",
  d: "A wall of faded notices in the beam of a flashlight. Every line is on a new one",
  full: 1,
  tall: 128,
  need: ["", "LX Poster,LX Typewriter"],
  tag: {
    g: "haunt",
    m: "eerie halloween dark midnight lonely melancholy",
    e: [0, 0.8],
    no: "kids gospel country reggae latin summer sweet",
    w: 0.35,
    say: "missing lost gone disappear disappeared vanish vanished find found where search searching",
  },
  make(o) {
    let wall = H("div.wa6"),
      light = H("i.li6"),
      n = 0,
      at = [50, 48],
      photo = (k) =>
        svgBox(
          80,
          90,
          `<path d="M0 0H80V90H0Z" fill="#a39c8d"/><path d="M0 0H80V90H0Z" fill="#000" opacity=".12"/><g fill="#2a2830"><ellipse cx="40" cy="33" rx="11.500" ry="14"/><path d="M34 44h12v10c16 2 24 12 24 36H10c0-24 8-34 24-36Z"/><path d="${NobodyShapes[k % NobodyShapes.length]}"/></g>`,
        ),
      paper = (cls) => H("div.pa6" + cls, {}, H("b.hd6", {}, "Missing"), H("i.ph6", { html: photo(o.seed + n) }));
    // the ones that have been there for long
    for (let k of [0, 1, 2, 3]) (wall.append(paper(".old6.o" + k)), n++);
    o.box.append(H("i.br6"), wall, light);
    return {
      line(i, quick) {
        let e = paper(".new6"),
          p = H("p"),
          tabs = H("div.tb6", {}, ...Array.from({ length: 9 }, (_, k) => H("i" + ((k * 5 + n) % 7 === 2 ? ".off" : ""), {}, "Call")));
        e.append(H("span.lh6", {}, "Last heard singing"), H("div.tx6", {}, p), tabs, H("i.tp6"), H("i.tp6.b6"));
        e.style.setProperty("--r", (((n * 37) % 7) - 3) * 0.6 + "deg");
        wall.append(e);
        o.put(p, i);
        o.fit(p, o.U * (o.up ? 82 : 68), o.U * (o.up ? 46 : 36), o.U * 13, o.U * 4.2);
        n++;
        quick ||
          o.anim(
            e,
            [
              { opacity: 0, translate: "0 -14%", scale: 1.12 },
              { opacity: 1, translate: "0 0", scale: 1 },
            ],
            260,
            "cubic-bezier(.3,.7,.3,1)",
          );
        while (wall.querySelectorAll(".new6").length > 2) wall.querySelector(".new6").remove();
      },
      tick(x) {
        let t = (x.now || 0) / 1000,
          k = 1 - Math.exp(-Math.min(0.05, x.dt || 0) * 3);
        at[0] += (50 + Math.sin(t * 0.7) * 5 - at[0]) * k;
        at[1] += (50 + Math.cos(t * 0.9) * 4 - at[1]) * k;
        light.style.transform = `translate(${(at[0] - 50).toFixed(2)}%, ${(at[1] - 50).toFixed(2)}%)`;
        light.style.opacity = Math.sin(Math.floor(t * 11) * 12.9) > 0.97 ? 0.82 : 1;
      },
    };
  },
});
Ways.put("shutter", {
  come: "doors",
  n: "Kitchen shutter",
  d: "A steel shutter comes down with every line, and a claw tries to keep it open",
  full: 1,
  tall: 120,
  need: ["", "LX Stencil"],
  tag: {
    g: "haunt",
    m: "eerie halloween dark storm fierce rage hyper midnight",
    e: [0.3, 1],
    no: "gospel country reggae latin classic sweet",
    w: 0.45,
    say: "door doors close closed closing shut locked lock trapped escape open robot machine claw",
  },
  make(o) {
    let txt = H("div.tx6"),
      door = H("div.do6", {}, txt, H("i.hz6"), H("i.hl6")),
      claw = H("i.cw6", { html: svgBox(64, 100, CLAW) }),
      frame = H("div.fr6", {}, H("i.bk6"), door, claw),
      gap = 0,
      v = 0,
      hold = 0, // how far the claw keeps it open
      raise = 0,
      down = 0,
      hit = 0,
      room = o.up ? 26 : 19;
    o.box.append(H("i.wl6"), frame, H("i.pl6"), H("i.pl6.b6"), H("i.be6"), H("i.be6.b6"), H("i.gr6"));
    return {
      lead: 0.34,
      pre() {
        raise = 1;
      },
      line(i, quick) {
        txt.replaceChildren();
        let p = H("p");
        o.put(p, i);
        txt.append(p);
        o.fit(p, o.U * (o.up ? 84 : 122), o.U * (o.up ? 56 : 40), o.U * 18, o.U * 5);
        raise = 0;
        hold = (((i + o.seed) % 3) + 3) % 3 === 1 ? 1 : 0;
        down = 0;
        v = 0;
        o.box.classList.toggle("q-held", !!hold);
        quick && ((gap = hold), (hit = 0));
      },
      tick(x) {
        let dt = Math.min(0.05, x.dt || 0),
          t = (x.now || 0) / 1000,
          // the claw loses, slowly
          low = hold * (1 - 0.6 * (x.p || 0)) + (hold ? Math.sin(t * 31) * 0.018 + (x.beat || 0) * 0.07 : 0);
        if (raise) gap += (1.15 - gap) * (1 - Math.exp(-dt * 11));
        else if (gap > low && !down) {
          // it falls like something heavy
          v += dt * 34;
          gap -= v * dt;
          if (gap <= low) ((gap = low), (down = 1), (hit = 1));
        } else gap = low;
        hit = Math.max(0, hit - dt * 3.4);
        let knock = Calm.on ? 0 : Math.sin(t * 60) * hit * hit;
        door.style.transform = `translateY(${(-gap * room * o.U - (down && !hold ? hit * hit * 1.6 * o.U * Math.abs(Math.sin(hit * 9)) : 0)).toFixed(1)}px)`;
        frame.style.transform = `translateY(${(knock * o.U * 0.7).toFixed(1)}px)`;
        claw.style.transform = `translateY(${((hold && down ? 1 - gap : 1.9) * room * 0.92 * o.U + knock * o.U).toFixed(1)}px) rotate(${hold ? (Math.sin(t * 23) * 0.7).toFixed(2) : 0}deg)`;
      },
    };
  },
});
