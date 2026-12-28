// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// One file for everything that goes to a friend: a song with its notes and its look, a mod, a skin, a score to beat
// A .lyrpack is a zip file with a mod inside and a note on top (pack.json) that says what it is.
var Packs = {
  END: ".lyrpack",
  // ----- out
  async give(blob, name, end = Packs.END, type = "application/zip") {
    name =
      (Names.clean(name, 60)
        .replace(/[^\p{L}\p{N} ._()+-]/gu, "")
        .trim() || "Lyrics pack") + end;
    if (Sys.give) {
      let where = await Sys.give(name, blob);
      return `${name} is in your ${where || "Downloads"} folder`;
    }
    let f = new File([blob], name, { type });
    // phones and tablets have a sheet for sending things
    if (navigator.canShare && matchMedia("(pointer: coarse)").matches && navigator.canShare({ files: [f] }))
      try {
        await navigator.share({ files: [f], title: name });
        return "Sent";
      } catch (e) {
        if (e.name === "AbortError") return "";
      }
    let a = H("a", { href: URL.createObjectURL(blob), download: name });
    (document.body.append(a), a.click(), a.remove());
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    return `${name} was saved with your downloads`;
  },
  note: (kind, name, by) =>
    JSON.stringify({ format: 1, kind, name, by, app: "Lyrics " + VERSION, made: new Date().toISOString().slice(0, 10) }, null, 2),
  async mod(m) {
    let files = { "pack.json": Packs.note(Packs.kind(m), m.name, m.by) },
      all = m.builtin ? m.files : await Mods.files(m.id);
    for (let p in all) Depot.safe(p) && (files[p] = all[p]);
    return Packs.give(await Zip.make(files), m.name + (m.version ? " " + m.version : ""));
  },
  kind: (m) =>
    m.meta.songs && !m.code.length && !["backgrounds", "letterings", "words", "themes", "skins"].some((k) => m.meta[k])
      ? "song"
      : m.meta.settings && Object.keys(m.meta).every((k) => /^(name|author|by|version|about|settings)$/.test(k))
        ? "look"
        : "mod",

  // ----- in
  async open(blob, name = "") {
    // (several at once: one question after the other)
    while (Packs.box) await new Promise((ok) => setTimeout(ok, 150));
    let files;
    try {
      files = await Zip.open(blob);
    } catch (e) {
      return Packs.tell("This file cannot be opened", e.message + ". Ask for it once more, maybe it was cut off on the way.");
    }
    if (files["backup.json"]) {
      let dec = new TextDecoder();
      for (let p in files) files[p] = Depot.isText(p) ? dec.decode(files[p]) : new Blob([files[p]], { type: Depot.kind(p) });
      return Backup.ask(files);
    }
    // some people zip the folder, others what is in it
    if (!files["mod.json"]) {
      let top = Object.keys(files).find((p) => /^[^/]+\/mod\.json$/.test(p)),
        dir = top && top.split("/")[0] + "/";
      if (dir)
        files = Object.fromEntries(
          Object.entries(files)
            .filter(([p]) => p.startsWith(dir))
            .map(([p, v]) => [p.slice(dir.length), v]),
        );
    }
    if (!files["mod.json"]) return Packs.tell("There is nothing for Lyrics in this file", "A pack has a mod.json in it.");
    let dec = new TextDecoder(),
      out = {};
    for (let p in files) out[p] = Depot.isText(p) ? dec.decode(files[p]) : new Blob([files[p]], { type: Depot.kind(p) });
    let info = {};
    try {
      info = Loose.parse(out["pack.json"] || "{}");
    } catch {}
    delete out["pack.json"];
    let probe = Mods.take("(new)", out, {});
    Mods.list = Mods.list.filter((x) => x !== probe);
    if (probe.errors.length && !probe.meta.name) return Packs.tell("This pack has a mistake", probe.errors[0].text);
    Packs.ask(probe, out, info);
  },
  // what is in it, in words
  inside(m) {
    let J = m.meta,
      n = (k, one, many) => {
        let c = J[k] == null ? 0 : Array.isArray(J[k]) && !(k === "colors" && AddMod.isHex(J[k][0])) ? J[k].length : 1;
        return c ? (c === 1 ? "1 " + one : c + " " + (many || one + "s")) : "";
      };
    return [
      n("songs", "song"),
      n("backgrounds", "background"),
      n("letterings", "lettering"),
      n("transitions", "line transition"),
      n("themes", "theme"),
      n("words", "word effect"),
      n("skins", "skin"),
      n("colors", "color set"),
      n("entrances", "entrance"),
      n("exits", "exit"),
      n("motions", "motion"),
      J.settings ? "a look" : "",
      m.code.length ? "code" : "",
    ].filter(Boolean);
  },
  songsIn(m) {
    return []
      .concat(m.meta.songs || [])
      .map((s) => {
        if (typeof s !== "string") return s;
        try {
          let d = m.path(s).replace(/\/?song\.json$/, "");
          return Object.assign(Loose.parse(m.text(d ? d + "/song.json" : "song.json")), { dir: d });
        } catch {
          return null;
        }
      })
      .filter((s) => s && s.title);
  },
  box: null,
  close() {
    if (Packs.box) Pad.front();
    Packs.box && Packs.box.remove();
    Packs.box = null;
    window.removeEventListener("keydown", Packs.keys, !0);
    // (somebody waits for the answer)
    let f = Packs.shut;
    ((Packs.shut = null), f && f());
  },
  show(...kids) {
    Packs.close();
    Packs.box = H(
      "div.pk7",
      { onClick: (e) => e.target === Packs.box && Packs.close() },
      H("div.pk7in", { role: "dialog", "aria-modal": "true", tabIndex: -1 }, kids),
    );
    document.body.append(Packs.box);
    window.addEventListener("keydown", Packs.keys, !0);
    Packs.box.firstChild.focus({ preventScroll: !0 });
  },
  keys(e) {
    if (!Packs.box) return;
    if (/^(INPUT|SELECT|TEXTAREA)$/.test((e.target || {}).tagName || "") && e.key !== "Escape") return e.stopPropagation();
    if (e.key === "Escape") Packs.close();
    else if (e.key !== "Tab" && e.key !== "Enter" && e.key !== " ") return e.stopPropagation();
    e.stopPropagation();
  },
  tell: (h, t, ...more) => Packs.show(H("h2", {}, h), H("p", {}, t), H("div.row4", {}, more, button("Close", Packs.close, !more.length))),
  ask(m, files, info) {
    let songs = Packs.songsIn(m),
      one = songs.length === 1 && Packs.kind(m) === "song" ? songs[0] : null,
      id0 = Names.slug(m.meta.id || m.name),
      old = Mods.find(id0),
      twin = old && !old.builtin,
      guard = m.code.length && !Mods.guarded(),
      add = async (after) => {
        let id = id0;
        if (old && old.builtin) for (let n = 2; Mods.find(id); n++) id = id0 + "-" + n;
        Packs.close();
        window.__toast && window.__toast("Adding " + m.name);
        try {
          twin && (Mods.turn(old, !1, !0), await Depot.on.remove(id));
          await Mods.put(id, files);
        } catch (e) {
          return Packs.tell("It could not be saved", e.message || "The storage is full.");
        }
        Mods.state(id, { on: guard ? 0 : 1, ok: guard ? "" : m.sum, mine: 0 });
        let n = Mods.take(id, files, { fresh: !0 });
        guard || Mods.turn(n, !0, !0);
        Mods.changed();
        after && after(n);
        Menu.again();
        return n;
      },
      cover = one && one.cover && files[m.path(one.cover, one.dir ? one.dir + "/x" : "")],
      done = (n) => {
        window.__toast && window.__toast(guard ? `${n.name} was added. It stays off` : `${n.name} is on`, 2600);
        Menu.page = one ? "Songs" : "Mods";
        Menu.isOpen ? Menu.show() : Menu.open(Menu.page);
      };
    Packs.show(
      cover instanceof Blob && H("img.cov", { src: URL.createObjectURL(cover), alt: "" }),
      H("h2", {}, one ? one.title : m.name),
      H("p.by", {}, one ? one.artist || "" : m.by ? "by " + m.by : ""),
      m.about && H("p", {}, m.about),
      H(
        "p",
        {},
        (one
          ? [
              one.map && "Notes for Hit the beat",
              (one.look || one.sections) && "a look of its own",
              one.words && "the words",
              one.sound && "the sound",
              one.best &&
                `a score to beat: ${Math.round(+one.best.score || 0).toLocaleString("en-US")} by ${Names.clean(one.best.by || "a friend", 20)}`,
            ].filter(Boolean)
          : Packs.inside(m)
        ).join(", ") + ".",
      ),
      one && (m.by || info.by) && H("p", {}, "From " + Names.clean(m.by || info.by)),
      m.code.length > 0 &&
        H(
          "div.warn7",
          {},
          H("b", {}, "This contains code"),
          guard
            ? "This window is too old to keep code away from your computer, so the mod stays switched off. Install Lyrics again to get the new window."
            : "Code can change everything inside of Lyrics and can use the internet. It is kept away from your files and programs. Only add it if you trust the person who made it.",
        ),
      twin && H("p", {}, `It takes the place of ${old.name}${old.version ? " " + old.version : ""}, which you already have.`),
      H(
        "div.row4",
        {},
        one
          ? [button("Add and play", () => add((n) => (done(n), Menu.close(), Packs.play(n))), !0), button("Add", () => add(done))]
          : button(m.code.length && !guard ? "I trust it, add it" : "Add it", () => add(done), !0),
        button("Not now", Packs.close),
      ),
    );
  },
  // the song of a pack, right now
  play(m) {
    let q = Songs.list.find((s) => s.m === m || s.m.id === m.id);
    if (!q) return;
    let h = Songs.how(q);
    Songs.play(q).then(
      () => {},
      () => {},
    );
    window.__toast &&
      window.__toast(
        h === "file"
          ? "Here it comes"
          : h === "search"
            ? "Pick the song in your player. Its notes are ready"
            : "Opening the song. Its notes are ready",
        3600,
      );
  },
  // ----- files that are dropped onto the window, or picked
  is: (f) => /\.(lyrpack|zip)$/i.test(f.name || ""),
  pick() {
    if (Sys.name === "mac" && !KEY)
      return Packs.tell("This window is too old for that", "Install Lyrics once more. The new window can add mods and songs.");
    let i = H("input", { type: "file", accept: ".lyrpack,.zip", multiple: !0 });
    i.onchange = async () => {
      for (let f of i.files) await Packs.open(f, f.name);
    };
    i.click();
  },
  async inbox() {
    if (Sys.inbox) for (let f of await Sys.inbox().catch(() => [])) await Packs.open(f.blob, f.name);
    // the browser version, installed as an app: a pack that was shared with it on a phone waits in a store of the service worker
    if (!window.caches || !/^https?:$/.test(location.protocol)) return;
    try {
      if (!(await caches.has("lyrics-in"))) return;
      let c = await caches.open("lyrics-in");
      for (let q of await c.keys()) {
        let blob = await (await c.match(q)).blob();
        await c.delete(q);
        await Packs.open(blob, decodeURIComponent(q.url.split("/").pop()));
      }
    } catch (e) {
      console.warn("packs", e);
    }
  },
};
window.addEventListener(
  "drop",
  (e) => {
    let l = [...((e.dataTransfer && e.dataTransfer.files) || [])].filter(Packs.is);
    if (!l.length) return;
    (e.preventDefault(), e.stopImmediatePropagation(), document.body.classList.remove("over7"));
    l.reduce((p, f) => p.then(() => Packs.open(f, f.name)), Promise.resolve());
  },
  !0,
);
window.addEventListener(
  "dragover",
  (e) => e.dataTransfer && [...e.dataTransfer.types].includes("Files") && (e.preventDefault(), document.body.classList.add("over7")),
  !0,
);
["dragleave", "drop", "dragend"].forEach((n) =>
  window.addEventListener(n, (e) => (n !== "dragleave" || !e.relatedTarget) && document.body.classList.remove("over7"), !0),
);
// the window says that a pack was opened with a double click
window.__inbox = () => Packs.inbox();
// and this is how a browser says it, when the page is installed as an app
window.launchQueue &&
  window.launchQueue.setConsumer(async (l) => {
    while (!Mods.ready) await new Promise((ok) => setTimeout(ok, 200));
    for (let h of (l && l.files) || []) {
      let f = await h.getFile();
      Packs.is(f) && (await Packs.open(f, f.name));
    }
  });
