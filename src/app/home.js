// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// The home screen
// ----- home: nothing is playing, so the generator shows what it can do
var Home = {
  lines: [
    "press play on any song",
    "the words appear right here",
    "every genre gets its own look",
    "quiet songs stay quiet",
    "loud ones do not",
    "sing along",
  ],
  show: [
    ["neonroad", "scifi", "flicker"],
    ["watercolor", "folkhand", "ink"],
    ["brick", "graffiti", "stamp"],
    ["northern", "cinema", "tracking"],
    ["comic", "comic", "snap"],
    ["goldenhour", "western", "rise"],
    ["mirrorball", "disco", "bubble"],
    ["papercut", "groovy", "unfold"],
    ["rainglass", "typewriter", "typer"],
    ["embers", "blackletter", "smoke"],
    ["blossom", "bubblegum", "wave"],
    ["velvet", "deco", "drift"],
    ["blueprint", "poster", "swipe"],
    ["nebula", "scifi", "zoomin"],
  ],
  i: 0,
  // the first time on this computer, or with a new version: see bake in pictures/draw.js. Gives the time of the next step
  bake(gen, now) {
    let what = VERSION + " " + Gfx.chip();
    if (Home.baked || !gen.bake || !Gfx.v.pic || document.hidden || Store("lyr_baked") === what) return now + 6e4;
    if (gen.bake(Object.keys(Styles))) return now + 250;
    ((Home.baked = !0), Store("lyr_baked", what));
    return now + 6e4;
  },
  tick() {
    let L = window.__lyr,
      root = document.querySelector("#w .ls"),
      idle = !!root && showOpen && !!L && !(L.meta && L.meta.track) && ((window.__prefs || {}).party || 0) < 2;
    if (!Home.lists) return;
    if (idle !== Home.on) {
      Home.on = idle;
      Home.at = 0;
      Home.lists.classList.toggle("on", idle);
      idle
        ? (Home.draw(),
          Browser.own() ||
            (Browser.follow()
              ? Links.look().then(
                  () => Home.on && Home.draw(),
                  () => {},
                )
              : ["spotify", "music"].forEach((k) => Apps.check(k))))
        : (Home.cam && (Home.cam.classList.add("bye"), setTimeout((c) => c.remove(), 700, Home.cam), (Home.cam = null)),
          L && (L.idleStyle = null));
    }
    if (!idle || Menu.isOpen || performance.now() < Home.at) return;
    Home.at = performance.now() + 6800;
    let [style, look, enter] = Home.show[Home.i % Home.show.length],
      words = Home.lines[Home.i % Home.lines.length].split(" "),
      m = (Styles[style].m || "").split(" ")[0];
    Home.i++;
    // (the first song starts from this picture)
    L.lastIdle = L.idleStyle = { id: style, fx: GenFx[(Home.i * 5) % GenFx.length], cols: Inks(DEFAULT_INKS, m, "", Home.i) };
    if (!Home.cam || Home.cam.parentNode !== root) (Home.cam && Home.cam.remove(), (Home.cam = root.appendChild(H("div.hm4"))));
    let shot = H(
      "div.shot.go.e-" + enter + ".k-" + look + ".m-still",
      { style: { fontFamily: '"Avenir Next Condensed", sans-serif', fontSize: `calc(min(11vw, 17vh) * ${LookW[look] || 1})` } },
      words.map((w) =>
        H(
          "span.w",
          {},
          [...w].map((l, j) => H("span.l", { style: { "--j": 0 } }, l)),
        ),
      ),
    );
    shot.querySelectorAll(".w").forEach((w) => [...w.children].forEach((l, j) => l.style.setProperty("--j", j)));
    let old = Home.cam.querySelector(".shot:not(.out)");
    old && (old.classList.add("out", "x-riseaway"), setTimeout(() => old.remove(), 420));
    root.style.setProperty("--a", rgbText(L.idleStyle.cols[0]));
    root.style.setProperty("--b", rgbText(L.idleStyle.cols[1]));
    root.style.setProperty("--c", rgbText(L.idleStyle.cols[2]));
    setTimeout(
      () => {
        if (!Home.cam) return;
        Home.cam.append(shot);
        let room = innerHeight * (innerHeight <= 560 ? 0.36 : 0.45),
          fit = () => {
            let hs = [...shot.children].map((w) => w.getBoundingClientRect()),
              h = Math.max(...hs.map((r) => r.bottom)) - Math.min(...hs.map((r) => r.top)),
              wide = Math.max(...hs.map((r) => r.width)) / (innerWidth * 0.74),
              k = Math.max(h / room, wide);
            k > 1 && (shot.style.fontSize = parseFloat(getComputedStyle(shot).fontSize) / Math.sqrt(k > 1.5 ? k * 1.12 : k * k) + "px");
            return k > 1;
          };
        (fit() && fit() && fit(), document.fonts && document.fonts.ready.then(() => shot.isConnected && fit() && fit()));
        [...shot.children].forEach((w, i) =>
          setTimeout(
            () => ((w.dataset.s = "now"), w.previousElementSibling && (w.previousElementSibling.dataset.s = "sung")),
            200 + i * 430,
          ),
        );
        setTimeout(() => shot.lastElementChild && (shot.lastElementChild.dataset.s = "sung"), 400 + words.length * 430);
      },
      old ? 380 : 60,
    );
  },
  draw() {
    let row = (k) => {
        let a = Apps[k],
          t =
            {
              ok: "Linked. Press play.",
              missing: "Not installed",
              closed: "Not open",
              ask: "Open, not linked yet",
              no: "Needs your OK",
              dumb: "Plays, but does not say what",
            }[a.state] || "\u2026";
        return H("div.hm4-p", {}, H("div", {}, H("b", {}, a.n), H("span", {}, t)), linkButton(k, Home.draw));
      },
      web = H(
        "div.hm4-p",
        {},
        H(
          "div",
          {},
          H("b", {}, "In the browser"),
          H(
            "span",
            {},
            Webs.on ? (webState()[1] === "bad" ? "One switch is missing" : "Linked. Press play.") : "YouTube Music, SoundCloud and more",
          ),
        ),
        button(Webs.on ? "Details" : "Link", () => Menu.open("Players"), !Webs.on),
      ),
      old = pastRow(4),
      off = !Browser.own() && window.__shellInfo && window.__shellInfo.audio === false,
      notes = [
        Updates.found && [`Lyrics ${Updates.found.v} is ready`, "Update", Updates.show],
        Updates.fresh && ["A newer version is here", "Open it", () => location.reload()],
        off && ["Listening is off, so nothing moves to the beat", "Switch it on", () => ((Menu.tab5 = "Sound"), Menu.open("Settings"))],
        News.fresh() && [
          `New in version ${VERSION}: an app for Android, fingers in every game, your music in numbers`,
          "See it all",
          News.open,
        ],
      ].filter(Boolean);
    Home.lists.replaceChildren(
      H(
        "section.src77",
        {},
        Browser.own()
          ? Browser.home()
          : Browser.follow()
            ? Browser.followHome()
            : [H("h2", {}, "Where do you listen?"), row("spotify"), row("music"), web],
      ),
      H(
        "section.go77",
        {},
        H("h2", {}, "Or start here"),
        H(
          "div.quick77",
          {},
          quickTile("Demo", "Play the demo", "A song without music at hand", () => Demo.start(), !old.length),
          quickTile("Games", "Games", "For any song, alone or together", () => Menu.open("Games")),
          quickTile("Styles", "Styles", "Themes, pictures, letters", () => Menu.open("Styles")),
          quickTile("Menu", "Menu", "Songs, mods, settings, help", () => Menu.open("Settings")),
        ),
        notes.slice(0, 1).map(([t, b, f]) => H("p.note77", {}, H("span", {}, t), H("button", { type: "button", onClick: f }, b))),
      ),
      ...(old.length ? [H("section.past", {}, H("h2", {}, "Play again"), H("ul.strip77", {}, old))] : []),
    );
  },
  build() {
    Home.lists = H("div.hm4-lists");
    document.body.appendChild(Home.lists);
    window.addEventListener("players", () => Home.on && Home.draw());
    ["gfx-note", "gfx-set"].forEach((e) => window.addEventListener(e, () => Home.on && Home.draw()));
    setInterval(Home.tick, 150);
  },
};
