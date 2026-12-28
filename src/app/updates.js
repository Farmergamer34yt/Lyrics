// Is there a newer version? And the way to the project: the guide, and where problems are reported.
// All of it only when the app was built from a project on GitHub (build.py fills in REPO); otherwise none of it shows up.
var Updates = (() => {
  let at = REPO && "https://github.com/" + REPO,
    [owner, name] = REPO.toLowerCase().split("/"),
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
    me = {
      at,
      site: at && (name === owner + ".github.io" ? `https://${name}/` : `https://${owner}.github.io/${name}/`),
      // the version in the browser is always the newest one, and a build of your own is your own business
      can: !!at && Sys.name !== "web" && !Sys.can.store,
      on: () => Store("lyr_look") !== !1,
      found: null,
      later,
      async look(now) {
        if (!me.can || (!now && !me.on())) return null;
        let was = Store("lyr_new") || {};
        // (once a day is enough)
        if (now || !(Date.now() - was.at < 864e5)) {
          try {
            let r = JSON.parse(await Sys.get(`https://api.github.com/repos/${REPO}/releases/latest`)),
              v = String(r.tag_name || "").replace(/^v/i, "");
            if (!/^\d+(\.\d+)*$/.test(v)) throw Error("no version");
            was = { at: Date.now(), v };
          } catch {
            if (now) throw Error("GitHub did not answer");
            was = { at: Date.now(), v: was.v };
          }
          Store("lyr_new", was);
        }
        me.found = was.v && later(was.v, VERSION) ? { v: was.v, url: `${at}/releases/latest` } : null;
        return me.found;
      },
      // what installs the newest version, see site/install.sh and install.ps1
      line: () => (Sys.name === "windows" ? `irm ${me.site}install.ps1 | iex` : `curl -fsSL ${me.site}install.sh | bash`),
      open: () => Sys.open(me.found ? me.found.url : at + "/releases"),
      report: () =>
        Sys.open(
          `${at}/issues/new?${new URLSearchParams({
            template: "problem.yml",
            version: VERSION,
            system: { mac: "macOS", windows: "Windows", linux: "Linux", web: "Browser" }[Sys.name] || "Something else",
          })}`,
        ),
      row: () =>
        me.can && [
          H("h2", {}, "New versions"),
          me.found &&
            settingRow(
              `Lyrics ${me.found.v} is out`,
              Sys.name === "windows"
                ? "The quickest way: copy the line, open Terminal, paste it and press Enter. Your settings, mods and scores stay."
                : "The quickest way: copy the line, open the Terminal, paste it and press Enter. Your settings, mods and scores stay.",
              H(
                "div.row4",
                {},
                button(
                  "Copy the line",
                  () =>
                    Sys.copy(me.line()).then(
                      () => toast("Copied"),
                      () => toast(me.line()),
                    ),
                  !0,
                ),
                button("Open the page", me.open),
              ),
            ),
          settingRow(
            "Look for new versions",
            "Asks GitHub once a day. Nothing is installed by itself.",
            segments(["Off", "On"], me.on() ? 1 : 0, (i) => (Store("lyr_look", !!i), setTimeout(Menu.again, 60))),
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
        ],
      links: () =>
        at && [
          H("h2", {}, "The project"),
          settingRow(
            "Guide",
            "How everything works, and how to make your own additions.",
            button("Read it", () => Sys.open(me.site)),
          ),
          settingRow("Something does not work?", "Tell the people who make the app.", button("Report a problem", me.report)),
          settingRow(
            "The code of the app",
            "Free to look at, change and share.",
            button("Open it", () => Sys.open(at)),
          ),
        ],
    };
  setTimeout(() => me.look().catch(() => {}), 25e3);
  return me;
})();
