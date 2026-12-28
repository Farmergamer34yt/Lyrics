// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Page: Mods. What is there, on and off, options, mistakes in plain words, and the way to make one
Menu.pages.Mods = () => {
  if (Editor.m) return Editor.page();
  let row = (m) => {
    let broken = m.errors.length > 0,
      asks = m.code.length && !Mods.trusted(m),
      has = Packs.inside(m).join(", "),
      sw = H("button.sw7", {
        type: "button",
        role: "switch",
        "aria-checked": String(m.on),
        "aria-label": m.name,
        onClick: () => Mods.flip(m),
      });
    return H(
      "div.md7" + (m.on ? ".on" : ""),
      {},
      sw,
      H(
        "div",
        {},
        H("h3", {}, m.name, m.version && H("i", {}, m.version)),
        H("p", {}, m.about || "No description"),
        H(
          "small",
          {},
          [m.builtin ? "Comes with the app" : m.mine ? "Made here" : m.by ? "By " + m.by : "Added", has].filter(Boolean).join(". "),
        ),
        asks &&
          H(
            "div.warn7",
            {},
            Mods.state(m.id).ok
              ? "Its code has changed since you said yes. It stays off until you say so again."
              : "It contains code from somebody else. Switch it on only if you trust that person.",
          ),
        broken &&
          H(
            "div.err7",
            {},
            m.errors
              .slice(-3)
              .map((e) =>
                H(
                  "div",
                  {},
                  H("b", {}, (e.file || "Mistake") + (e.line ? ", line " + e.line : "")),
                  " " + e.text,
                  !m.builtin && m.has(e.file) && H("button", { type: "button", onClick: () => Editor.open(m, e.file, e.line) }, "Show me"),
                ),
              ),
          ),
        m.on &&
          (m.options || []).length > 0 &&
          H(
            "div.opt7",
            {},
            m.options.map((o) => Mods.optionRow(m, o)),
          ),
        H(
          "div.row4",
          {},
          button(m.builtin ? "Look inside" : "Edit", () => (m.builtin ? Mods.copy(m) : Editor.open(m))),
          button("Share", () => Packs.mod(m).then((t) => t && toast(t))),
          !m.builtin && Mods.sure("Delete", "Really delete it?", () => Mods.remove(m)),
        ),
      ),
    );
  };
  let l = Mods.list
      .filter((m) => Packs.kind(m) !== "song")
      .sort((a, b) => (b.mine ? 1 : 0) - (a.mine ? 1 : 0) || (a.builtin ? 1 : 0) - (b.builtin ? 1 : 0)),
    f = () => Menu.page === "Mods" && Menu.show(!0);
  window.addEventListener("mods", f);
  Menu.leave = () => window.removeEventListener("mods", f);
  Mods.look();
  return [
    H("h1", {}, "Mods"),
    H(
      "p",
      {},
      "Mods change how Lyrics looks, sounds and plays: backgrounds, letters, effects for words, songs with their own notes, skins, whole games. A mod is a folder with a few files, and you can make one right here.",
    ),
    H(
      "div.row4.big7",
      {},
      button("Make a mod", () => Mods.make(), !0),
      button("Add a mod", Packs.pick),
      Depot.on.reveal && button("Open the folder", () => Depot.on.reveal("")),
      button("How it works", () => Mods.guide()),
    ),
    H("div.mds7", {}, l.map(row)),
    !l.length && H("p", {}, "Nothing here yet."),
  ];
};
Object.assign(Mods, {
  // one switch: on, off, or the question first
  async flip(m) {
    if (m.on) {
      Mods.state(m.id, { on: 0 });
      return Mods.turn(m, !1);
    }
    if (!(await Mods.trust(m))) return;
    Mods.state(m.id, { on: 1 });
    Mods.turn(m, !0);
  },
  // may the code of this mod run? Asks when nobody has said yes to exactly this code yet
  trust(m) {
    if (Mods.trusted(m)) return Promise.resolve(!0);
    if (!Mods.guarded())
      return (
        Packs.tell(
          "This one stays off",
          "It contains code, and this window is too old to keep code away from your computer. Install Lyrics again to get the new window.",
        ),
        Promise.resolve(!1)
      );
    return new Promise((ok) => {
      Packs.show(
        H("h2", {}, "Trust this mod?"),
        H(
          "p",
          {},
          `${m.name} contains code${Mods.state(m.id).ok ? ", and it is not the same as the last time you said yes" : ""}. Code can change everything inside of Lyrics and can use the internet. It is kept away from your files and programs.`,
        ),
        H("p", {}, "Say yes only if you trust the person who made it."),
        H(
          "div.row4",
          {},
          button("I trust it, switch it on", () => (Mods.state(m.id, { ok: m.sum }), (Packs.shut = null), Packs.close(), ok(!0)), !0),
          button("Not now", Packs.close),
        ),
      );
      Packs.shut = () => ok(!1);
    });
  },
  sure(a, b, f) {
    let e = button(a, () => {
      if (e.dataset.sure) return f();
      e.dataset.sure = 1;
      e.textContent = b;
      setTimeout(() => e.isConnected && ((e.textContent = a), delete e.dataset.sure), 3200);
    });
    return e;
  },
  optionRow(m, o) {
    let set = (v) => {
        Store("lyr_mod_" + m.id, Object.assign(Store("lyr_mod_" + m.id) || {}, { ["$" + o.key]: v }));
        Mods.emit("option", o.key, v);
        window.__recast && window.__recast();
      },
      v = AddMod.optionValue(m, o.key);
    if (o.choices)
      return settingRow(
        o.name,
        o.about,
        segments(o.choices, Math.max(0, o.choices.indexOf(v)), (i) => set(o.choices[i])),
      );
    let out = H("output", {}, String(v)),
      i = H("input", { type: "range", min: o.min, max: o.max, value: v, step: (o.max - o.min) / 100, "aria-label": o.name });
    i.oninput = () => ((out.textContent = String(Math.round(i.value * 100) / 100)), set(+i.value));
    return settingRow(o.name, o.about, H("div.row4", {}, i, out));
  },
  // what comes with the app can be copied and then changed
  async copy(m) {
    let id = Mods.free(m.id + "-copy"),
      files = Object.assign({}, m.files);
    files["mod.json"] = (m.text("mod.json") || "{}").replace(/("?name"?\s*:\s*)"([^"]*)"/, `$1"$2, my version"`);
    Packs.show(
      H("h2", {}, "Look inside " + m.name),
      H(
        "p",
        {},
        "It is made with nothing but the tools every mod has, so it is a good place to learn. You get a copy that you can change as you like. The original stays as it is.",
      ),
      H(
        "div.row4",
        {},
        button("Make a copy", async () => (Packs.close(), Editor.open(await Mods.born(id, files))), !0),
        button("Not now", Packs.close),
      ),
    );
  },
  free(id) {
    let n = 1,
      k = Names.slug(id);
    while (Mods.find(n > 1 ? k + "-" + n : k)) n++;
    return n > 1 ? k + "-" + n : k;
  },
  async born(id, files) {
    await Mods.put(id, files);
    Mods.state(id, { on: 1, mine: 1 });
    let m = Mods.take(id, files, { mine: !0 });
    Mods.turn(m, !0);
    return m;
  },
  // ----- a new one: what should it change?
  KINDS: [
    ["background", "A background", "A picture, a film, a moving pattern, or something you draw"],
    ["lettering", "Lettering and colors", "How the words look"],
    ["words", "Effects for words", "What happens when a word is sung"],
    ["transition", "Line transitions", "How one line turns into the next"],
    ["song", "A song with your notes", "Notes for Hit the beat, a look, and sections"],
    ["theme", "A world for the words", "Like the chat or the newspaper"],
    ["skin", "A skin for Hit the beat", "Colors, notes and road"],
    ["game", "A game", "Made from the words and the beat"],
    ["effect", "An effect or a scene", "A picture that moves or something you draw, set off by words and big moments"],
    ["ride", "A ride", "Something that carries the words past: a car, a bird, a skateboard"],
    ["visualizer", "A visualizer", "A picture of the sound"],
    ["musician", "Somebody for the band", "A new instrument, or another look for one"],
    ["genre", "A genre or a mood", "How it is recognized, and what suits it"],
    ["player", "A player", "Follow music from somewhere else, like a server at home"],
    ["lyrics", "A place for words", "Another library to look for the words of a song"],
    ["language", "A language", "The menus and games in your language"],
    ["keys", "Keys and buttons", "A key or a button that does what you want"],
    ["code", "Something else", "Code that can change everything"],
  ],
  make() {
    let name = H("input", { type: "text", maxLength: 40, value: "My mod", "aria-label": "Name of the mod" }),
      on = new Set(["background"]),
      tiles = Mods.KINDS.map(([k, n, d]) =>
        H(
          "button.kd7",
          {
            type: "button",
            "aria-pressed": String(on.has(k)),
            onClick: (e) => (on.has(k) ? on.delete(k) : on.add(k), e.currentTarget.setAttribute("aria-pressed", String(on.has(k)))),
          },
          H("b", {}, n),
          H("span", {}, d),
        ),
      ),
      go = async (all) => {
        let n = Names.clean(name.value) || "My mod",
          id = Mods.free(n),
          files = Mods.start_(all ? Mods.KINDS.map((k) => k[0]) : [...on], n);
        Packs.show(H("h2", {}, "One moment"), H("p", {}, "The files are being written."));
        try {
          let m = await Mods.born(id, files);
          Packs.close();
          Editor.open(m, "mod.json");
        } catch (e) {
          Packs.tell("The mod could not be made", e.message);
        }
      };
    Packs.show(
      H("h2", {}, "What should it change?"),
      H("p", {}, "Pick one or more. You get a small working example of each, with every step explained."),
      H("div.kds7", {}, tiles),
      H("label.nm7", {}, H("span", {}, "Name"), name),
      H(
        "div.row4",
        {},
        button("Make it", () => go(!1), !0),
        button("Give me everything", () => go(!0)),
        button("Not now", Packs.close),
      ),
    );
    setTimeout(() => name.select(), 60);
  },
  // the template keeps its parts between marks like  // [song]  and  // [/song]
  start_(kinds, name) {
    let all = Mods.template("everything"),
      out = {},
      keep = (t) =>
        t
          .replace(/^[ \t]*\/\/ \[(\w+)\][ \t]*\n([\s\S]*?)^[ \t]*\/\/ \[\/\1\][ \t]*\n/gm, (a, k, body) => (kinds.includes(k) ? body : ""))
          .replace(/\n{3,}/g, "\n\n");
    for (let p in all) {
      let k = {
        backgrounds: "background",
        letterings: "lettering",
        pictures: "words",
        sounds: "words",
        transitions: "transition",
        songs: "song",
        themes: "theme",
        skins: "skin",
        games: "game",
        effects: "effect",
        rides: "ride",
        visualizers: "visualizer",
        musicians: "musician",
        languages: "language",
      }[p.split("/")[0]];
      if (k && !kinds.includes(k)) continue;
      if (p === "mod.js" && !kinds.some((k) => /^(code|game|player|lyrics|keys)$/.test(k))) continue;
      out[p] = typeof all[p] === "string" ? (/^(mod\.json|mod\.js)$/.test(p) ? keep(all[p]) : all[p]) : all[p];
    }
    out["mod.json"] = out["mod.json"].replace(/"My first mod"/, () => JSON.stringify(name));
    if (!out["mod.js"]) out["mod.json"] = out["mod.json"].replace(/^.*"code": "mod\.js".*\n/m, "");
    return out;
  },
  guide() {
    let t = Mods.template("everything")["GUIDE.md"] || "",
      box = H("div.md7g"),
      // just enough of Markdown for the guide
      esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;"),
      line = (s) =>
        esc(s)
          .replace(/`([^`]+)`/g, "<code>$1</code>")
          .replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>"),
      html = "",
      code = null,
      list = !1,
      table = null;
    for (let l of t.split("\n")) {
      if (code != null) {
        if (/^```/.test(l)) ((html += `<pre>${Editor.color(code.replace(/\n$/, ""), "js")}</pre>`), (code = null));
        else code += l + "\n";
        continue;
      }
      if (list && !/^[-*] /.test(l)) ((html += "</ul>"), (list = !1));
      if (table && !/^\|/.test(l)) ((html += "</table>"), (table = null));
      let m;
      if (/^```/.test(l)) code = "";
      else if ((m = /^(#{1,3}) (.*)$/.exec(l))) html += `<h${m[1].length + 1}>${line(m[2])}</h${m[1].length + 1}>`;
      else if (/^[-*] /.test(l)) ((html += (list ? "" : "<ul>") + `<li>${line(l.slice(2))}</li>`), (list = !0));
      else if (/^\|[-| :]+\|$/.test(l)) continue;
      else if (/^\|/.test(l)) {
        let c = l
          .slice(1, -1)
          .split("|")
          .map((x) => line(x.trim()));
        html += (table ? "" : "<table>") + `<tr>${c.map((x) => (table ? `<td>${x}</td>` : `<th>${x}</th>`)).join("")}</tr>`;
        table = !0;
      } else if (l.trim()) html += `<p>${line(l)}</p>`;
    }
    box.innerHTML = html;
    Packs.show(
      box,
      H(
        "div.row4",
        {},
        button("Make a mod", () => Mods.make(), !0),
        button("Close", Packs.close),
      ),
    );
    Packs.box.classList.add("wide");
  },
});
