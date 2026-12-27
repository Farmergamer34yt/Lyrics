// Page: Styles
// ----- the gallery: everything the show can do, each with a live preview
var smallHead = (html) => {
  let w = H("div.lk4", { html });
  return w;
};
var wordTile = (t, now) =>
  t
    .split(" ")
    .map(
      (w, n) =>
        `<span class="w" data-s="${n === now ? "now" : "sung"}" style="--long:${w.length}">${[...w].map((l, i) => `<span class="l" style="--j:${i};--x:${((i * 53) % 21) - 10}px;--y:${((i * 31) % 17) - 8}px;--r:${((i * 71) % 60) - 30}deg">${l}</span>`).join("")}</span>`,
    )
    .join("");
// the letterings again, for previews outside the show
var lookCss = () => {
  if (lookCss.done) return;
  lookCss.done = 1;
  let rules = [];
  [...document.styleSheets].forEach((sh) => {
    let walk = (r, up) => {
      let sel = r.selectorText
        ? up
          ? r.selectorText.includes("&")
            ? r.selectorText.replace(/&/g, up)
            : r.selectorText
                .split(",")
                .map((q) => up + " " + q.trim())
                .join(",")
          : r.selectorText
        : up;
      if (r.style && r.style.length && /\.(k|e|x|m)-|\.shot \.w\[data-s/.test(sel || "")) {
        // (:is belongs to mods, their rules already know the gallery)
        let q = sel
          .split(/,(?![^(]*\))/)
          .map((z) => z.trim())
          .filter((z) => /\.shot|\.(k|e|x|m)-/.test(z) && !/:is\(|\.light|\.piece|\.flight|\.fx-|\.g-|readable/.test(z))
          .map(
            (z) =>
              ".lk4 " +
              z
                .replace(/^#w\s*/, "")
                .replace(/^(#w\s*)?\.ls\s*/, "")
                .replace(/^\.cam\s*/, ""),
          )
          .join(",");
        q && rules.push(q + "{" + r.style.cssText + "}");
      }
      r.cssRules && r.type !== 7 && [...r.cssRules].forEach((z) => walk(z, r.selectorText ? sel : up));
    };
    try {
      [...sh.cssRules].forEach((r) => walk(r, ""));
    } catch {}
  });
  document.head.appendChild(
    H(
      "style",
      {},
      rules.join("\n") +
        "\n.lk4 .shot.out{animation-iteration-count:1} .lk4 .shot .w .l{animation:var(--in,none) .6s cubic-bezier(.2,1.5,.35,1) both,var(--mv,none) 1.1s ease-in-out infinite;animation-delay:calc(var(--j) * 45ms),calc(var(--j) * -90ms)}",
    ),
  );
};
// everything that can be chosen right now, without what belongs to a mod that is off
var modsHere = (k, f) => Options[k].slice(1).flatMap((n, i) => (Mods.here(k, i + 1) ? [f(n, i)] : []));
var galleryItem = (o) => {
  let e = H(
    "div.it4" + (o.cur ? ".cur" : "") + (o.off ? ".off" : ""),
    {},
    H(
      "button",
      {
        type: "button",
        title: o.tip || "",
        onClick: () => o.click(e),
        onMouseEnter: () => o.hover && o.hover(e),
        onFocus: () => o.hover && o.hover(e),
        onBlur: () => o.leave && o.leave(e),
        onMouseLeave: () => ((Thumbs.live = null), o.leave && o.leave(e)),
      },
      H("span.pic", {}, o.pic),
      H("span.nm", {}, o.n),
      o.words && H("span.wd", {}, o.words),
    ),
    o.skip &&
      H("button.sk", {
        type: "button",
        html: ICONS.skip,
        title: o.off ? "Bring it back" : "Leave it out",
        "aria-label": o.off ? "Bring it back" : "Leave it out",
        onClick: () => (
          e.classList.toggle("off", o.skip()),
          toast(e.classList.contains("off") ? o.n + " is left out from now on" : o.n + " is back in")
        ),
      }),
  );
  return e;
};
var liveScene = (e, from) => {
  let cv = e.querySelector("canvas");
  ((Thumbs.live = { cv, t0: performance.now(), from: from || 0 }), Thumbs.kick());
};
var sceneTile = (k, W, H4) => {
  let cv = H("canvas", { width: W, height: H4 }),
    S = Stage[k];
  cv._t = S ? S.d * 0.42 : 0;
  cv._hold = S ? S.d * 0.42 : 0;
  Thumbs.add(cv, (t) => {
    let g = cv.getContext("2d");
    (g.setTransform(1, 0, 0, 1, 0, 0), (g.globalAlpha = 1), (g.globalCompositeOperation = "source-over"));
    let f = g.createLinearGradient(0, 0, W, H4);
    (f.addColorStop(0, "#231a3c"), f.addColorStop(1, "#331a35"), (g.fillStyle = f), g.fillRect(0, 0, W, H4), g.scale(W / 1100, W / 1100));
    try {
      g.save();
      S.draw(g, t % S.d, {
        W: 1100,
        H: 619,
        u: 6.19,
        x: 550,
        y: 310,
        c: ["rgb(255,96,140)", "rgb(90,170,255)", "rgb(255,212,104)"],
        r: (i) => {
          let v = Math.sin((i + 1) * 127.1 + 42) * 43758.5453;
          return v - Math.floor(v);
        },
      });
      g.restore();
    } catch {}
    return !0;
  });
  return cv;
};
var sceneName = {
  dna: "DNA",
  bigwave: "Big wave",
  phonebuzz: "Buzzing phone",
  codefall: "Falling code",
  streetlamp: "Streetlight",
  wineglass: "Wine glass",
  pianokeys: "Piano keys",
  lasershow: "Laser show",
  glowsticks: "Glow sticks",
  bassdrop: "Bass drop",
  palmtree: "Palm trees",
  guitarsolo: "Guitar solo",
  drumkit: "Drum kit",
  paperplane: "Paper plane",
  rollerskates: "Roller skates",
  confettigun: "Confetti",
  heartsign: "Heart hands",
  candycane: "Candy cane",
  gem: "Gemstone",
  hearts4: "Floating hearts",
  stars4: "Falling stars",
  notes4: "Flying notes",
  snow4: "Snowfall",
  rain4: "Downpour",
  flood: "High water",
  kstick: "Light stick",
  fingerheart: "Finger heart",
  armheart: "Arm heart",
  fourcut: "Photo booth",
  photocard: "Photocards",
  slogan: "Fan banner",
  crew: "Dance crew",
  streetfood: "Street food",
  boba: "Bubble tea",
  fandance: "Fan dance",
  bigdrum: "Big drum",
  lotuslamp: "Lotus lanterns",
  moonrabbit: "Moon rabbit",
  tigereyes: "Tiger eyes",
  subwaydoor: "Subway door",
  clawgame: "Claw machine",
  centerstage: "Center stage",
  countdown5: "Countdown",
  ringlight: "Ring light",
  karaoke5: "Karaoke",
  hairbow: "Hair bow",
  rooftop5: "Rooftop",
  knot5: "Red thread",
  icecream: "Ice cream",
  telescope: "Infinity",
  reel: "Speakers and records",
  hyper: "Light speed",
  constel: "Constellation",
  burnheart: "Burning heart",
  frostfire: "Fire and ice",
  goldrain: "Gold rain",
  hole: "Black hole",
  dragon: "Dragon",
  rockhorns: "Rock hands",
  driftcar: "Drift",
  featherquill: "Handwriting",
  batonwave: "Conductor",
  whiskeyjar: "Whiskey",
  balloondog: "Balloon animals",
  windowrain: "Raindrops",
  catnap: "Cat nap",
  fruit: "Fruit rain",
  car_fancy: "Sports car",
  car_reg: "Car",
  car_silly: "Funny car",
  glitchbox: "Error windows",
  safetypins: "Pins and badges",
  pyro: "Flame jets",
  shades: "Sunglasses",
  gifts4: "Presents",
  rpg: "Level up",
  board: "Pinned photos",
  stream: "Live hearts",
  hey: "Ring",
  up: "Up",
  smokering: "Smoke rings",
  updraft: "Up",
};
var niceName = (k) => {
  let q = k.replace(/^s_/, "");
  return sceneName[q] || capital(q.replace(/4$/, "").replace(/_/g, " "));
};
Menu.pages.Styles = () => {
  lookCss();
  let p = window.__prefs || {},
    tabs = ["Themes", "Pictures", "Lettering", "Rides", "Scenes", "Moves", "Ins and outs"],
    grid = H("div.gal4"),
    head = H("div"),
    pickOne = (key, i, name, e) => {
      setPref({ [key]: i });
      grid.querySelectorAll(".cur").forEach((x) => x.classList.remove("cur"));
      e && e.classList.add("cur");
      setTimeout(() => draw(!1), 40);
      toast(i ? name + " is used for every song now" : "Back to Auto");
    },
    auto = (key, text) => {
      let on = !(window.__prefs || {})[key];
      return H(
        "div.row4",
        { style: { margin: "0 0 20px" } },
        H("p", { style: { margin: 0, flex: 1 } }, text),
        !on && button("Back to Auto", () => pickOne(key, 0), !0),
      );
    },
    draw = (all = !0) => {
      p = window.__prefs || {};
      let T = Menu.tab;
      grid.classList.toggle("ways6", T === "Themes");
      if (T === "Themes") {
        let X = themeDemo();
        head.replaceChildren(
          H(
            "p",
            {},
            nowInfo()
              ? "Little worlds in which the words show up. These are lines of the song that is on. Point at one to see it move, click it to use it for every song."
              : "Little worlds in which the words show up. Point at one to see it move, click it to use it for every song.",
          ),
          H(
            "div.row4",
            { style: { margin: "0 0 20px" } },
            H(
              "p",
              { style: { margin: 0, flex: 1 } },
              p.way
                ? Options.way[p.way] + " is used for every song."
                : p.ways === 4
                  ? "Themes are switched off."
                  : "Auto picks them by genre, mood and words, a new one for every part.",
            ),
            p.way
              ? button("Back to Auto", () => pickOne("way", 0), !0)
              : dropdown(OPTION_NAMES.ways, p.ways || 0, (i) => (setPref({ ways: i }), setTimeout(() => draw(!1), 40))),
          ),
        );
        all &&
          (grid.replaceChildren(
            ...Object.entries(Ways.ids).map(([i, k]) => {
              i = +i;
              let pic = themePicture(k, X);
              return galleryItem({
                n: Ways.list[k].n,
                words: Ways.list[k].d,
                pic,
                cur: p.way === i + 1,
                off: WayTag[k].off,
                click: (e) => pickOne("way", i + 1, Ways.list[k].n, e),
                hover: () => pic.live(),
                leave: () => pic.stop(),
                skip: () => Skips.toggle("way", k),
              });
            }),
          ),
          themesTab(grid));
      }
      if (T === "Pictures") {
        head.replaceChildren(
          auto(
            "scene",
            p.scene
              ? Options.scene[p.scene] + " is used for every song. Auto would pick by genre and mood."
              : "Auto picks by genre and mood. Click one to use it for every song, or leave one out for good.",
          ),
        );
        all &&
          grid.replaceChildren(
            ...StyleIds.flatMap((id, i) => {
              if (!id) return []; // (of a mod that is off)
              let cv = H("canvas");
              cv._t = 5 + castHash(id) * 20;
              Thumbs.add(cv, (t) => Thumbs.paint(cv, id, t));
              return galleryItem({
                n: Styles[id].n,
                pic: cv,
                cur: p.scene === i + 1,
                off: Styles[id].off,
                click: (e) => pickOne("scene", i + 1, Styles[id].n, e),
                hover: (e) => liveScene(e, cv._t),
                skip: () => Skips.toggle("scene", id),
              });
            }),
          );
      }
      if (T === "Lettering") {
        head.replaceChildren(
          auto(
            "look",
            p.look
              ? "This lettering is used for every song."
              : "Auto picks letters that suit the music. Click one to use it for every song.",
          ),
        );
        all &&
          grid.replaceChildren(
            ...modsHere("look", (n, i) =>
              galleryItem({
                n: NiceNames[n.toLowerCase()] || n,
                pic: smallHead(
                  `<div class="shot k-${n.toLowerCase()}" style="font-family:'Avenir Next Condensed',sans-serif;font-size:${(27 * (LookW[n.toLowerCase()] || 1)).toFixed(0)}px">${wordTile("sing it", (LookTag[n.toLowerCase()] || {}).mod ? 1 : -1)}</div>`,
                ),
                cur: p.look === i + 1,
                off: (LookTag[n.toLowerCase()] || {}).off,
                click: (e) => pickOne("look", i + 1, NiceNames[n.toLowerCase()] || n, e),
                skip: () => Skips.toggle("look", n.toLowerCase()),
              }),
            ),
          );
      }
      if (T === "Rides") {
        head.replaceChildren(
          auto(
            "piece",
            p.piece
              ? Options.piece[p.piece] + " leads the words in every song."
              : "Rides carry the words past. Auto picks one that suits the song: fast cars for rap, a pickup for country.",
          ),
        );
        all &&
          grid.replaceChildren(
            ...RideOrder.flatMap((k, i) => {
              if (!Mods.here("piece", i + 1)) return [];
              let box = H("div.lk4", {}, H("div.rd"));
              Rides[k]
                ? (box.firstChild.innerHTML = Rides[k].art())
                : k === "car"
                  ? (box.firstChild.innerHTML = Art.carR())
                  : k === "train"
                    ? (box.firstChild.innerHTML = Art.loco())
                    : (0, ReactDOM.createRoot)(box.firstChild).render(RideBuddies[k]);
              return galleryItem({
                n: Options.piece[i + 1],
                pic: box,
                cur: p.piece === i + 1,
                off: (RideTag[k] || {}).off,
                click: (e) => pickOne("piece", i + 1, Options.piece[i + 1], e),
                skip: () => Skips.toggle("piece", k),
              });
            }),
          );
      }
      if (T === "Scenes") {
        let keys = Object.keys(EffectParts).filter((k) => EffectParts[k].fx || EffectParts[k].prop),
          words = (k) =>
            (EffectWords[k] || NewWords[k] || StageWords[k] || "")
              .split(" ")
              .filter((w) => /^[a-z]/.test(w))
              .slice(0, 7)
              .join(", "),
          shown = keys.filter((k) => words(k) || /burnheart|frostfire/.test(k));
        head.replaceChildren(
          H(
            "p",
            {},
            `${shown.length} scenes wait for their words. Click one to see it in the show${nowInfo() ? "" : " once a song is playing"}.`,
          ),
        );
        all &&
          grid.replaceChildren(
            ...shown.map((k) =>
              galleryItem({
                n: niceName(k),
                words: words(k) || "Two words close together",
                pic:
                  EffectParts[k].fx && Stage[EffectParts[k].fx]
                    ? sceneTile(EffectParts[k].fx, 336, 189)
                    : H(
                        "div.lk4",
                        {},
                        H("div.rd", {
                          html: Art[
                            {
                              car: "carF",
                              loco: "loco",
                              heli: "heli",
                              ufo: "ufo",
                              moto: "moto",
                              jet: "jet",
                              yacht: "yacht",
                              rocket: "rocket",
                            }[EffectParts[k].prop]
                          ]
                            ? Art[
                                {
                                  car: k === "car_silly" ? "carS" : k === "car_reg" ? "carR" : "carF",
                                  loco: "loco",
                                  heli: "heli",
                                  ufo: "ufo",
                                  moto: "moto",
                                  jet: "jet",
                                  yacht: "yacht",
                                  rocket: "rocket",
                                }[EffectParts[k].prop]
                              ]()
                            : "",
                        }),
                      ),
                hover: EffectParts[k].fx && Stage[EffectParts[k].fx] ? (e) => liveScene(e) : null,
                click: () => nowInfo() && (Menu.close(), setTimeout(() => window.__lyr.dbg(k, (words(k) || "wow").split(",")[0]), 350)),
              }),
            ),
          );
      }
      if (T === "Moves") {
        head.replaceChildren(
          H(
            "p",
            {},
            `${Object.keys(Moves).length} moves. Some wait for a word, others come with the beat when they suit the music. Point at one to see it.`,
          ),
        );
        let shortest4 = (w) => (w ? w.split(", ")[0] : "on the beat").length,
          act = (e, k) => {
            let root = e.querySelector(".lk4 .rt"),
              line = root.querySelector(".shot"),
              el = line.lastElementChild;
            if (root._t > performance.now() - 900) return;
            root._t = performance.now();
            let X = { layer: () => H("div"), freeze() {}, slow() {}, spot() {}, hearts() {}, big() {}, repeat() {} };
            try {
              Moves[k].run({
                root,
                cam: root,
                el,
                X,
                S: {},
                beat: 0.5,
                pop: (w, kf, ms) => w && w.animate(kf, { duration: ms, easing: "cubic-bezier(.3,1.3,.5,1)" }),
                words: (fn, ms, easing = "cubic-bezier(.4,0,.2,1)") => {
                  let ws = [...line.querySelectorAll(".w")];
                  ws.forEach((w, i) => w.animate(fn(w, i, ws.length), { duration: ms, easing }));
                },
              });
            } catch {}
          };
        all &&
          grid.replaceChildren(
            ...Object.keys(Moves).map((k) => {
              let words = (Moves[k].w || "")
                .split(" ")
                .filter((w) => /^[a-z]/.test(w))
                .slice(0, 6)
                .join(", ");
              return galleryItem({
                n: Moves[k].n,
                words: words || "Comes with the beat",
                pic: smallHead(
                  `<div class="rt" style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,#2a1638,#141a33)"><div class="shot k-poster" style="font-size:${shortest4(words) > 7 ? 25 : 31}px">${wordTile(words ? words.split(", ")[0] : "on the beat")}</div></div>`,
                ),
                hover: (e) => act(e, k),
                click: (e) => act(e, k),
              });
            }),
          );
      }
      if (T === "Ins and outs") {
        head.replaceChildren(
          H(
            "div.row4",
            { style: { margin: "0 0 20px" } },
            H("p", { style: { margin: 0, flex: 1 } }, "How letters come in and how a line leaves. Click one to use it for every song."),
            !!(p.enter || p.leave) &&
              button("Back to Auto", () => (setPref({ enter: 0, leave: 0 }), setTimeout(() => Menu.show(!0), 60)), !0),
          ),
        );
        let play = (e, cls) => {
          let s = e.querySelector(".shot");
          s.classList.remove(cls);
          void s.offsetWidth;
          s.classList.add(cls);
          cls === "out" && setTimeout(() => s.classList.remove("out"), 620);
        };
        all &&
          grid.replaceChildren(
            ...modsHere("enter", (n, i) =>
              galleryItem({
                n: NiceNames[n.toLowerCase()] || n,
                words: "Coming in",
                pic: smallHead(
                  `<div class="shot k-poster e-${n.toLowerCase()} go" style="font-size:33px">${wordTile((NiceNames[n.toLowerCase()] || n).toLowerCase().split(" ")[0])}</div>`,
                ),
                cur: p.enter === i + 1,
                off: (EnterTag[n.toLowerCase()] || {}).off,
                hover: (e) => play(e, "e-" + n.toLowerCase()),
                click: (e) => pickOne("enter", i + 1, NiceNames[n.toLowerCase()] || n, e),
                skip: () => Skips.toggle("enter", n.toLowerCase()),
              }),
            ),
            ...modsHere("leave", (n, i) =>
              galleryItem({
                n: NiceNames[n.toLowerCase()] || n,
                words: "Leaving",
                pic: smallHead(
                  `<div class="shot k-poster x-${n.toLowerCase()}" style="font-size:29px;--out:.55s">${wordTile((NiceNames[n.toLowerCase()] || n).toLowerCase())}</div>`,
                ),
                cur: p.leave === i + 1,
                off: (LeaveTag[n.toLowerCase()] || {}).off,
                hover: (e) => play(e, "out"),
                click: (e) => pickOne("leave", i + 1, NiceNames[n.toLowerCase()] || n, e),
                skip: () => Skips.toggle("leave", n.toLowerCase()),
              }),
            ),
          );
      }
    },
    bar = H(
      "div.tabs4",
      {},
      tabs.map((t) =>
        fillBar("button", t, {
          type: "button",
          "aria-pressed": String(t === Menu.tab),
          onClick: (e) => (
            (Menu.tab = t),
            [...bar.children].forEach((b) => b.setAttribute("aria-pressed", String(b === e.currentTarget))),
            (Thumbs.q = []),
            draw()
          ),
        }),
      ),
    );
  draw();
  return [
    H(
      "div.row4",
      {},
      H("h1", { style: { flex: 1 } }, "Styles"),
      button(
        "Surprise me",
        () => (
          window.__lyr && window.__lyr.surprise && window.__lyr.surprise(),
          setTimeout(Menu.again, 60),
          toast("New mix. Back to Auto brings the usual choice back")
        ),
      ),
    ),
    bar,
    head,
    grid,
  ];
};
