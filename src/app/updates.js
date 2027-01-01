// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Newer versions: is there one, and getting it without leaving the app. And the way to the project: the guide, and where problems
// are reported. All of it only when the app was built from a project on GitHub (build.py fills in REPO); otherwise none of it shows up.
var Updates = (() => {
  let repo = REPO,
    how = null, // how this copy gets a new version: { kind, file, asks, can, why }, from Sys.update
    now = { step: "" }, // "", "getting", "checking", "ready", "installing", "failed"
    box = null,
    timer = 0,
    touched = performance.now(),
    // is a a later version than b? 7.10 comes after 7.9
    later = (a, b) => {
      let [x, y] = [a, b].map((v) =>
        String(v)
          .split(".")
          .map((n) => parseInt(n, 10) || 0),
      );
      for (let i = 0; i < Math.max(x.length, y.length); i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0);
      return !1;
    },
    tell = () => {
      Menu.dot && Menu.dot("Settings", !!(me.found || me.fresh));
      Home.on && Home.draw();
    },
    // the parts of a release that say what is new: headings and points, without the marks around them
    words = (t) =>
      String(t || "")
        .split(/^## /m)[0]
        .split("\n")
        .map((l) => /^(?:- |\* |\*\*(?=[^*]+\*\*\s*$))(.*)$/.exec(l.trim()))
        .filter(Boolean)
        .map((m) => [
          /^\*\*/.test(m[0]),
          m[1]
            .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
            .replace(/[*`]/g, "")
            .trim(),
        ])
        .filter((l) => l[1])
        .slice(0, 24),
    me = {
      later,
      get at() {
        return repo && "https://github.com/" + repo;
      },
      get site() {
        let [owner, name] = repo.toLowerCase().split("/");
        return repo && (name === owner + ".github.io" ? `https://${name}/` : `https://${owner}.github.io/${name}/`);
      },
      // the version in the browser is always the newest one, and a build of your own is your own business
      get can() {
        return !!repo && Sys.name !== "web" && !Sys.can.store;
      },
      // off, tell me, or 2: by themselves
      mode: () => (Store("lyr_look") === !1 ? 0 : Store("lyr_look") === 2 && me.self() ? 2 : 1),
      on: () => me.mode() > 0,
      self: () => !!how && !!how.can && !how.asks,
      found: null,
      fresh: !1, // in the browser: a newer version is loaded and waits for the page to begin again
      // how this copy was installed. A copy that was packed before the project was on GitHub also learns here where that is
      learn: async () => {
        if (how || !Sys.update) return;
        how = await Sys.update.how().catch(() => null);
        if (!repo && how && /^[\w.-]+\/[\w.-]+$/.test(how.repo || "")) repo = how.repo;
      },
      async look(hurry) {
        await me.learn();
        if (!me.can || (!hurry && !me.on())) return null;
        let was = Store("lyr_new") || {};
        // (once a day is enough)
        if (hurry || !(Date.now() - was.at < 864e5)) {
          try {
            let r = JSON.parse(await Sys.get(`https://api.github.com/repos/${repo}/releases/latest`)),
              v = String(r.tag_name || "").replace(/^v/i, ""),
              files = Object.fromEntries((r.assets || []).map((a) => [a.name, a.size]));
            if (!/^\d+(\.\d+)*$/.test(v)) throw Error("no version");
            // (GitHub builds for half an hour. Until the list with the checksums is there, nothing can be installed)
            let soon = !!(how && how.can) && Array.isArray(r.assets) && !(files["SHA256SUMS.txt"] && files[how.file]);
            was = {
              at: Date.now() - (soon ? 828e5 : 0),
              v,
              soon,
              size: (how && files[how.file]) || 0,
              text: later(v, VERSION) ? words(r.body) : [],
            };
          } catch {
            if (hurry) throw Error("GitHub did not answer");
            was = Object.assign({}, was, { at: Date.now() });
          }
          Store("lyr_new", was);
        }
        let old = me.found && me.found.v;
        me.found =
          was.v && later(was.v, VERSION) && (hurry || !was.soon)
            ? { v: was.v, url: `${me.at}/releases/latest`, size: was.size || 0, text: was.text || [], soon: !!was.soon }
            : null;
        old !== (me.found && me.found.v) && tell();
        return me.found;
      },
      // what installs the newest version in a terminal, see site/install.sh and install.ps1
      // (there is no terminal on a phone)
      line: () => (Sys.name === "windows" ? `irm ${me.site}install.ps1 | iex` : `curl -fsSL ${me.site}install.sh | bash`),
      open: () => Sys.open(me.found ? me.found.url : me.at + "/releases"),
      // to the place in the menu where it can be watched
      show: () => ((Menu.tab5 = "About"), Menu.open("Settings")),
      report: () =>
        Sys.open(
          `${me.at}/issues/new?${new URLSearchParams({
            template: "problem.yml",
            version: VERSION,
            system: { android: "Android", mac: "macOS", windows: "Windows", linux: "Linux", web: "Browser" }[Sys.name] || "Something else",
          })}`,
        ),

      // ----- getting it
      busy: () => /^(getting|checking|installing)$/.test(now.step),
      // go: install it as soon as it is here
      async get(go) {
        if (!me.found || !how || !how.can || me.busy()) return;
        if (now.step === "ready" && now.v === me.found.v) return go ? me.install() : void 0;
        now = { step: "getting", v: me.found.v, got: 0, go };
        me.draw();
        try {
          await Sys.update.get(me.found.v);
        } catch (e) {
          now = { step: "failed", v: me.found.v, why: e.message, line: !Droid.is };
          return me.draw();
        }
        me.watch();
      },
      watch() {
        clearTimeout(timer);
        timer = setTimeout(async () => {
          let s = await Sys.update.state().catch(() => null);
          if (!me.busy()) return;
          s && s.step && now.step !== "installing" && (now = Object.assign({}, now, s));
          me.draw();
          if (now.step === "ready") return now.go ? me.install() : void 0;
          me.busy() && me.watch();
        }, 350);
      },
      stop() {
        clearTimeout(timer);
        now = { step: "" };
        Sys.update.stop().catch(() => {});
        me.draw();
      },
      async install() {
        let v = now.v;
        now = { step: "installing", v };
        me.draw();
        // (so that the next start knows whether it has worked)
        Store("lyr_up", { v, at: Date.now() });
        // On most systems this program is gone before an answer comes
        try {
          await Sys.update.install();
        } catch (e) {
          Store("lyr_up", null);
          let s = await Sys.update.state().catch(() => ({}));
          // (somebody has closed the question for the password: the file is still here)
          now =
            s.step === "ready" ? { step: "ready", v } : { step: "failed", v, why: s.why || e.message, line: !Droid.is && s.line !== !1 };
          me.draw();
        }
      },
      // the card in Settings, About. It is drawn again while something happens, without the rest of the page
      draw() {
        if (!box || !box.isConnected) return;
        let f = me.found || { v: now.v, text: [] },
          part = now.got && f.size ? Math.min(1, now.got / f.size) : 0,
          mb = (n) => (n / 1e6).toFixed(n < 1e7 ? 1 : 0),
          line = () =>
            button("Copy the line", () =>
              Sys.copy(me.line()).then(
                () => toast("Copied"),
                () => toast(me.line()),
              ),
            ),
          say = (title, text, ...kids) => [H("b", {}, title), text && H("p", {}, text), kids],
          news =
            f.text.length > 0 &&
            H(
              "details",
              { open: me.wide, onToggle: (e) => (me.wide = e.target.open) },
              H("summary", {}, "What is new"),
              f.text.map(([head, t]) => H(head ? "h4" : "p", {}, t)),
            ),
          s = now.step,
          kids;
        if (s === "getting")
          kids = say(
            `Getting Lyrics ${now.v}`,
            null,
            H(
              "div.bar76" + (part ? "" : ".wait"),
              { role: "progressbar", "aria-valuemin": 0, "aria-valuemax": 100, "aria-valuenow": Math.round(part * 100) },
              H("i", { style: { transform: `scaleX(${part || 0.3})` } }),
            ),
            H(
              "div.row4",
              {},
              button("Stop", me.stop),
              H("span", {}, part ? `${mb(now.got)} of ${mb(f.size)} MB` : now.got ? mb(now.got) + " MB" : "Asking GitHub"),
            ),
          );
        else if (s === "checking") kids = say(`Getting Lyrics ${now.v}`, "Comparing the file with its published checksum.");
        else if (s === "installing")
          kids = say(
            `Installing Lyrics ${now.v}`,
            how.asks
              ? Droid.is
                ? "Android asks whether it may. After that, open Lyrics again."
                : "Your system asks for your password in a window of its own. After that, Lyrics opens again by itself."
              : "Lyrics closes and opens again by itself.",
          );
        else if (s === "failed")
          kids = say(
            `Lyrics ${now.v} is not installed`,
            now.why,
            now.line &&
              H(
                "p",
                {},
                `This always works: copy the line, open ${Sys.name === "windows" ? "Terminal" : "the Terminal"}, paste it and press Enter.`,
              ),
            H(
              "div.row4",
              {},
              now.line ? line() : null,
              button("Try again", () => me.get(!0), !now.line),
              button("Open the page", me.open),
            ),
          );
        else if (s === "ready")
          kids = say(
            `Lyrics ${now.v} is ready`,
            Droid.is
              ? "Android will ask whether it may."
              : how.asks
                ? "Your system will ask for your password."
                : "It takes a few seconds, and Lyrics opens again by itself.",
            H("div.row4", {}, button("Install it", me.install, !0)),
            news,
          );
        else if (how && how.can)
          kids = say(
            `Lyrics ${f.v} is out`,
            f.soon
              ? "GitHub is still putting it together. It is ready in about half an hour."
              : [
                  "Your settings, mods and scores stay.",
                  how.asks && (Droid.is ? "Android will ask whether it may." : "Your system will ask for your password."),
                  how.kind === "mac" && "macOS may ask once more whether Lyrics may hear the sound and control your players.",
                ]
                  .filter(Boolean)
                  .join(" "),
            H(
              "div.row4",
              {},
              !f.soon && button("Update", () => me.get(!0), !0),
              button("Open the page", me.open),
              f.size > 0 && H("span", {}, mb(f.size) + " MB"),
            ),
            news,
          );
        else
          kids = say(
            `Lyrics ${f.v} is out`,
            how && how.kind === "portable"
              ? "This copy came out of a zip file. Get the new one from the page, and put its files in place of these."
              : `${(how && how.why) || ""} The quickest way: copy the line, open ${Sys.name === "windows" ? "Terminal" : "the Terminal"}, paste it and press Enter. Your settings, mods and scores stay.`.trim(),
            H("div.row4", {}, !(how && how.kind === "portable") && line(), button("Open the page", me.open)),
            news,
          );
        // (whoever stands on a button with the keyboard should still stand there afterwards)
        let at = [...box.querySelectorAll("button, summary")].indexOf(document.activeElement);
        box.replaceChildren(...kids.flat(9).filter(Boolean));
        at >= 0 && (box.querySelectorAll("button, summary")[at] || box.querySelector("button, summary"))?.focus({ preventScroll: !0 });
      },
      row: () => {
        if (Sys.name === "web")
          return (
            me.fresh && [
              H("h2", {}, "New versions"),
              settingRow(
                "A newer version is here",
                "It is loaded already. The page only has to begin again.",
                button("Open it", () => location.reload(), !0),
              ),
            ]
          );
        if (!me.can) return null;
        box = (me.found || now.step) && H("div.up76", { "aria-live": "polite" });
        box && setTimeout(me.draw, 0);
        let modes = ["Off", "Tell me"].concat(me.self() ? "By themselves" : []);
        return [
          H("h2", {}, "New versions"),
          box,
          settingRow(
            "Look for new versions",
            me.self()
              ? "Asks GitHub once a day. By themselves: they are installed while nothing plays and nobody uses the app."
              : "Asks GitHub once a day. Nothing is installed by itself.",
            segments(
              modes,
              me.mode(),
              (i) => (Store("lyr_look", [!1, !0, 2][i]), i && me.look().catch(() => {}), setTimeout(Menu.again, 60)),
            ),
          ),
          settingRow(
            "Look now",
            null,
            button("Look", () =>
              me.look(!0).then(
                (f) => (f ? Menu.again() : toast("You have the newest version")),
                (e) => toast(e.message),
              ),
            ),
          ),
        ];
      },
      links: () =>
        me.at && [
          H("h2", {}, "The project"),
          settingRow(
            "Guide",
            "How everything works, and how to make your own additions.",
            button("Read it", () => Sys.open(me.site)),
          ),
          settingRow(
            "Privacy",
            "What stays on this device, what is sent, and to whom.",
            button("Read it", () => Sys.open(me.site + "privacy/")),
          ),
          settingRow("Something does not work?", "Tell the people who make the app.", button("Report a problem", me.report)),
          settingRow(
            "The code of the app",
            "Free to look at, change and share.",
            button("Open it", () => Sys.open(me.at)),
          ),
        ],
      // by themselves: loads quietly, and installs only when nobody would notice
      quiet() {
        if (me.mode() !== 2 || !me.found || me.busy()) return;
        if (now.step === "failed" && now.v === me.found.v) return;
        if (now.step !== "ready") return me.get(!1);
        let S = window.__lyr,
          away = !showOpen || (performance.now() - touched > 6e5 && !Menu.isOpen);
        away && !(S && S.isPlaying && S.isPlaying()) && !Maker.el && !(window.__shellInfo || {}).recording && me.install();
      },
    };
  ["pointerdown", "keydown", "wheel"].forEach((e) =>
    window.addEventListener(e, () => (touched = performance.now()), { capture: !0, passive: !0 }),
  );

  // the first moments: how did the last update go, and is there a new one?
  setTimeout(() => {
    let up = Store("lyr_up");
    if (!up) return;
    Store("lyr_up", null);
    if (up.v === VERSION) toast(`This is Lyrics ${VERSION} now`);
    else if (later(up.v, VERSION) && Date.now() - up.at < 36e5) {
      now = {
        step: "failed",
        v: up.v,
        why: "Everything was loaded, but the new version did not take its place. This one is still complete.",
        line: !0,
      };
      me.found = me.found || { v: up.v, url: `${me.at}/releases/latest`, size: 0, text: [] };
      tell();
    }
  }, 2500);
  setTimeout(() => me.look().catch(() => {}), 25e3);
  setInterval(() => me.look().catch(() => {}), 36e5);
  setInterval(() => me.quiet(), 6e4);

  // In the browser the app comes from the storage first, so a new version is loaded while the old one runs
  let W = Sys.name === "web" && navigator.serviceWorker;
  if (W) {
    let had = !!W.controller;
    W.addEventListener("controllerchange", () => {
      if (!had) return void (had = !0);
      // (nobody has done anything yet, so it can begin again right away)
      let S = window.__lyr;
      if (performance.now() < 3e4 && touched < 200 + me.born && !(S && S.isPlaying && S.isPlaying())) return location.reload();
      me.fresh = !0;
      tell();
      Menu.isOpen && Menu.page === "Settings" && Menu.again();
    });
    W.ready.then((r) => setInterval(() => document.hidden || r.update().catch(() => {}), 144e5)).catch(() => {});
  }
  me.born = touched;
  return me;
})();
