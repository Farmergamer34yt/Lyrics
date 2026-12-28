// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// The editor for mods: the files on the left, the text on the right. Saving runs the mod right away
var Editor = {
  m: null,
  file: "",
  line: 0,
  texts: {}, // what is not saved yet
  open(m, file, line) {
    Object.assign(Editor, {
      m,
      file: file && m.has(file) ? file : m.has("mod.json") ? "mod.json" : Object.keys(m.files)[0] || "",
      line: line || 0,
      texts: {},
    });
    Menu.page = "Mods";
    Menu.isOpen ? Menu.show() : Menu.open("Mods");
  },
  close() {
    Editor.m = null;
    Menu.show();
  },
  words:
    "async await break case catch class const continue default delete do else export extends false finally for function if import in instanceof let new null of return static super switch this throw true try typeof undefined var void while yield vec2 vec3 vec4 float int mat2 uniform precision highp mediump".split(
      " ",
    ),
  // comments, texts, numbers and words get a color of their own
  color(t, kind) {
    let esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;"),
      re =
        kind === "css"
          ? /(\/\*[\s\S]*?(?:\*\/|$))|("[^"\n]*"?|'[^'\n]*'?)|(#[0-9a-f]{3,8}\b|-?\d*\.?\d+(?:%|[a-z]+)?)|(@?[\w-]+(?=\s*:)|@\w+)/gi
          : kind === "txt"
            ? /(#.*)|("[^"\n]*")|(\b\d[\d.:]*)|(^[a-z ]+(?=:))/gim
            : /(\/\/.*|\/\*[\s\S]*?(?:\*\/|$))|("(?:[^"\\\n]|\\.)*"?|'(?:[^'\\\n]|\\.)*'?|`(?:[^`\\]|\\.)*`?)|(#[0-9a-f]{6}\b|\b\d[\w.]*)|([A-Za-z_$][\w$]*)/g,
      out = "",
      at = 0,
      m;
    while ((m = re.exec(t))) {
      if (!m[0]) {
        re.lastIndex++;
        continue;
      }
      out += esc(t.slice(at, m.index));
      let c = m[1]
        ? "c"
        : m[2]
          ? "s"
          : m[3]
            ? "n"
            : kind === "css" || kind === "txt" || Editor.words.includes(m[4])
              ? "k"
              : m[4] === "Lyrics"
                ? "l"
                : "";
      out += c ? `<i class="${c}">${esc(m[0])}</i>` : esc(m[0]);
      at = m.index + m[0].length;
    }
    return out + esc(t.slice(at));
  },
  page() {
    let E = Editor,
      m = Mods.find(E.m.id) || E.m,
      names = Object.keys(m.files).sort((a, b) =>
        a === "mod.json" ? -1 : b === "mod.json" ? 1 : a.includes("/") - b.includes("/") || a.localeCompare(b),
      );
    E.m = m;
    m.has(E.file) || (E.file = names[0] || "");
    let isText = Depot.isText(E.file),
      kind = { css: "css", js: "js", json: "js", glsl: "js" }[Depot.ext(E.file)] || "txt",
      dirty = () => E.texts[E.file] != null && E.texts[E.file] !== m.files[E.file],
      stat = H("span.st7", {}, m.on ? "Running" : "Switched off"),
      probs = H("div.err7"),
      side = H(
        "div.fl7",
        {},
        // the files of a folder stand under its name
        names.map((n, i) => {
          let dir = n.replace(/[^/]*$/, ""),
            before = i ? names[i - 1].replace(/[^/]*$/, "") : "";
          return [
            dir !== before && dir && H("span", { title: dir }, dir.slice(0, -1)),
            H(
              "button" + (dir ? ".in" : ""),
              {
                type: "button",
                title: n,
                "aria-current": n === E.file ? "true" : null,
                onClick: () => ((E.file = n), (E.line = 0), Menu.show(!0)),
              },
              n.slice(dir.length),
              E.texts[n] != null && E.texts[n] !== m.files[n] && H("b", {}, "\u2022"),
            ),
          ];
        }),
        H(
          "div.fa7",
          {},
          H("button", { type: "button", onClick: () => E.fresh() }, "New file"),
          H("button", { type: "button", onClick: () => E.upload() }, "Add files"),
        ),
      ),
      say = () => {
        let n = Mods.find(m.id) || m;
        probs.replaceChildren(
          ...n.errors
            .slice(-4)
            .map((e) =>
              H(
                "div",
                { onClick: () => n.has(e.file) && ((E.file = e.file), (E.line = e.line), Menu.show(!0)) },
                H("b", {}, (e.file || "Mistake") + (e.line ? ", line " + e.line : "")),
                " " + e.text,
              ),
            ),
        );
        stat.textContent = n.errors.length
          ? n.errors.length === 1
            ? "One mistake"
            : n.errors.length + " mistakes"
          : n.on
            ? "Running"
            : "Switched off";
        stat.className = "st7" + (n.errors.length ? " bad" : n.on ? " ok" : "");
      },
      main;
    if (isText) {
      let ta = H("textarea", { spellcheck: !1, autocapitalize: "off", autocomplete: "off", wrap: "off", "aria-label": E.file }),
        hl = H("pre.hl7", { "aria-hidden": "true" }),
        nr = H("pre.nr7", { "aria-hidden": "true" }),
        draw = () => {
          let t = ta.value;
          hl.innerHTML = t.length < 90000 ? E.color(t, kind) + "\n" : t.replace(/&/g, "&amp;").replace(/</g, "&lt;");
          let n = t.split("\n").length;
          if (nr._n !== n || nr._l !== E.line)
            ((nr._n = n),
              (nr._l = E.line),
              (nr.innerHTML = Array.from({ length: n }, (_, i) => (i + 1 === E.line ? `<b>${i + 1}</b>` : i + 1)).join("\n")));
        },
        sync = () => (
          (hl.style.transform = `translate(${-ta.scrollLeft}px, ${-ta.scrollTop}px)`),
          (nr.style.transform = `translateY(${-ta.scrollTop}px)`)
        );
      ta.value = E.texts[E.file] ?? m.files[E.file];
      ta.oninput = () => ((E.texts[E.file] = ta.value), draw(), sync(), (stat.textContent = "Not saved yet"), (stat.className = "st7"));
      ta.onscroll = sync;
      ta.onkeydown = (e) => {
        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") return (e.preventDefault(), E.save().then(say));
        let a = ta.selectionStart,
          put = (t) => document.execCommand("insertText", !1, t) || (ta.setRangeText(t, a, ta.selectionEnd, "end"), ta.oninput());
        if (e.key === "Tab" && !e.shiftKey) (e.preventDefault(), put("  "));
        else if (e.key === "Enter" && !e.isComposing) {
          let l = ta.value.slice(0, a).split("\n").pop(),
            pad = /^\s*/.exec(l)[0] + (/[{[(]\s*$/.test(l) ? "  " : "");
          pad && (e.preventDefault(), put("\n" + pad));
        }
      };
      draw();
      main = H("div.ed7", {}, H("div.nrb7", {}, nr), H("div.tx7", {}, hl, ta));
      setTimeout(() => {
        if (E.line) {
          let lh = parseFloat(getComputedStyle(ta).lineHeight) || 20,
            i =
              ta.value
                .split("\n")
                .slice(0, E.line - 1)
                .join("\n").length + (E.line > 1 ? 1 : 0);
          (ta.focus(), ta.setSelectionRange(i, i), (ta.scrollTop = Math.max(0, (E.line - 6) * lh)));
        }
        sync();
      }, 30);
    } else {
      let u = m.url(E.file),
        k = Depot.kind(E.file);
      main = H(
        "div.ed7.pic",
        {},
        !E.file
          ? H("p", {}, "This mod has no files yet.")
          : /^image/.test(k)
            ? H("img", { src: u, alt: E.file })
            : /^audio/.test(k)
              ? H("audio", { src: u, controls: !0 })
              : /^video/.test(k)
                ? H("video", { src: u, controls: !0, muted: !0 })
                : H("p", {}, "This file has no preview."),
      );
    }
    let f = () =>
      Menu.page === "Mods" &&
      E.m &&
      (dirty() || document.activeElement === (main.querySelector && main.querySelector("textarea")) ? say() : Menu.show(!0));
    window.addEventListener("mods", f);
    Menu.leave = () => window.removeEventListener("mods", f);
    setTimeout(say, 0);
    return [
      H(
        "div.eh7",
        {},
        H("button.bk7", { type: "button", onClick: E.close, "aria-label": "Back to the mods", "data-back": "" }, "\u2039"),
        H("h1", {}, m.name),
        stat,
        H(
          "div.row4",
          {},
          isText && button("Save and run", () => E.save().then(say), !0),
          button("See it", () => E.save().then(() => (Menu.close(), E.pill()))),
          button("Share", () => E.save().then(() => Packs.mod(Mods.find(m.id)).then((t) => t && toast(t)))),
          Depot.on.reveal && button("Open the folder", () => Depot.on.reveal(m.id)),
          names.length > 1 && E.file !== "mod.json" && Mods.sure("Delete this file", "Really delete it?", () => E.drop()),
        ),
      ),
      probs,
      H("div.eb7", {}, side, main),
      H("p.et7", {}, `${AppleMusic ? "\u2318" : "Ctrl"} S saves and runs. The guide is in the file GUIDE.md and behind "How it works".`),
    ];
  },
  async save() {
    let m = Editor.m,
      T = Editor.texts;
    if (!m) return;
    let l = Object.keys(T).filter((p) => T[p] !== m.files[p]),
      // looking at the code of somebody else is not the same as running it
      ok = await Mods.trust(m);
    l.length && (await Mods.put(m.id, Object.fromEntries(l.map((p) => [p, T[p]]))));
    Editor.texts = {};
    (Mods.told || new Set()).clear();
    let n = (Editor.m = await Mods.again(m));
    if (ok) {
      Mods.state(n.id, n.mine ? { on: 1, mine: 1 } : { on: 1, ok: n.sum });
      n.on || Mods.turn(n, !0);
    }
    document.querySelectorAll(".fl7 button b").forEach((b) => b.remove());
    return n;
  },
  async fresh() {
    let i = H("input", { type: "text", value: "new.js", "aria-label": "Name of the file" }),
      go = async () => {
        let p = Depot.safe(i.value.trim());
        if (!p) return (i.focus(), toast("That name does not work. Try something like pictures/star.png or extra.js"));
        Packs.close();
        if (!Editor.m.has(p)) (await Mods.save(Editor.m, p, "\n"), await Editor.save());
        ((Editor.file = p), Menu.show(!0));
      };
    i.onkeydown = (e) => e.key === "Enter" && go();
    Packs.show(
      H("h2", {}, "New file"),
      H("p", {}, "The ending says what it is: .js for code, .css for styles, .json, .txt, .glsl. A slash puts it into a folder."),
      H("label.nm7", {}, H("span", {}, "Name"), i),
      H("div.row4", {}, button("Make it", go, !0), button("Not now", Packs.close)),
    );
    setTimeout(() => (i.focus(), i.setSelectionRange(0, 3)), 60);
  },
  upload() {
    let i = H("input", { type: "file", multiple: !0 });
    i.onchange = async () => {
      let last = "";
      for (let f of i.files) {
        let k = Depot.kind(f.name).split("/")[0],
          p = Depot.safe(
            ({ image: "pictures/", audio: "sounds/", video: "backgrounds/", font: "fonts/" }[k] || "") +
              f.name.replace(/[^\p{L}\p{N}._ -]/gu, "-"),
          );
        if (!p) {
          toast(f.name + " is a kind of file that mods cannot use");
          continue;
        }
        await Mods.save(Editor.m, p, Depot.isText(p) ? await f.text() : f);
        last = p;
      }
      last && (await Editor.save(), (Editor.file = last), Menu.show(!0));
    };
    i.click();
  },
  async drop() {
    await Depot.on.remove(Editor.m.id + "/" + Editor.file);
    delete Editor.texts[Editor.file];
    Editor.file = "mod.json";
    await Editor.save();
    Menu.show(!0);
  },
  // while the show is looked at: one click brings the editor back
  pill() {
    document.querySelectorAll(".pill7").forEach((e) => e.remove());
    let p = H("button.pill7", { type: "button", onClick: () => (p.remove(), Menu.open("Mods")) }, "Back to " + Editor.m.name);
    document.body.append(p);
  },
};
