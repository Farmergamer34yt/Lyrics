// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// The app in another language: exchanges the texts of menus and games, never the words of a song
// A mod brings a list { "Now playing": "...", "{} songs": "..." }. {} stands for a number or a name.
var Tongue = {
  list: [],
  now: null,
  // where the show writes the words of the song, and where somebody writes code
  not: ".cam, .tx76-l, .tx76-h b, .w6, .shot, .sgt, .ed7 textarea, .ed7 pre, .hl7, [data-own], script, style",
  pick() {
    let want = Store("lyr_language"),
      l = want === "English" ? null : Tongue.list.find((x) => x.name === want) || Tongue.list[Tongue.list.length - 1] || null;
    if (l === Tongue.now) return;
    Tongue.now && Tongue.back();
    Tongue.now = l;
    if (l) {
      let exact = new Map(),
        some = [];
      for (let k in l.texts) {
        let v = l.texts[k];
        if (typeof v !== "string" || !v) continue;
        if (!k.includes("{}")) exact.set(k, v);
        else
          some.push([
            new RegExp(
              "^" +
                k
                  .split("{}")
                  .map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
                  .join("(.+?)") +
                "$",
              "s",
            ),
            v,
            k.length,
          ]);
      }
      some.sort((a, b) => b[2] - a[2]);
      ((l.exact = exact), (l.some = some), (l.miss = new Set()));
      Tongue.eye = new MutationObserver((r) => {
        for (let x of r)
          x.type === "characterData"
            ? Tongue.text(x.target)
            : x.type === "attributes"
              ? Tongue.attrs(x.target)
              : x.addedNodes.forEach(Tongue.walk);
      });
      Tongue.walk(document.body);
      Tongue.watch();
    }
    document.documentElement.classList.toggle("rtl7", !!(l && l.right));
  },
  watch: () =>
    Tongue.eye.observe(document.body, {
      childList: !0,
      subtree: !0,
      characterData: !0,
      attributes: !0,
      attributeFilter: ["title", "placeholder", "aria-label"],
    }),
  say(t) {
    let l = Tongue.now,
      s = t.trim();
    if (!l || s.length < 2 || !/[A-Za-z]/.test(s)) return t;
    let v = l.exact.get(s);
    if (v == null)
      for (let [re, to] of l.some) {
        let m = re.exec(s);
        if (m) {
          let i = 1;
          v = to.replace(/\{\}/g, () => ((x) => l.exact.get(x) ?? x)(m[i++]));
          break;
        }
      }
    if (v == null) return (l.miss.size < 3000 && l.miss.add(s), t);
    return t.replace(s, () => v);
  },
  was: new WeakMap(), // what a text was before, by node
  text(n) {
    if (Tongue.was.get(n)?.to === n.data || !n.parentElement || n.parentElement.closest(Tongue.not)) return;
    let v = Tongue.say(n.data);
    if (v !== n.data) (Tongue.was.set(n, { of: n.data, to: v }), (n.data = v), Tongue.put.add(new WeakRef(n)));
  },
  put: new Set(),
  attrs(e) {
    if (e.closest(Tongue.not)) return;
    for (let k of ["title", "placeholder", "aria-label"]) {
      let t = e.getAttribute(k);
      if (!t || (e.__t7 && e.__t7[k] && e.__t7[k][1] === t)) continue;
      let v = Tongue.say(t);
      if (v !== t) ((e.__t7 = Object.assign(e.__t7 || {}, { [k]: [t, v] })), e.setAttribute(k, v));
    }
  },
  walk(n) {
    if (n.nodeType === 3) return Tongue.text(n);
    if (n.nodeType !== 1 || n.closest(Tongue.not)) return;
    Tongue.attrs(n);
    n.childNodes.forEach(Tongue.walk);
  },
  back() {
    Tongue.eye.disconnect();
    for (let r of Tongue.put) {
      let n = r.deref(),
        w = n && Tongue.was.get(n);
      w && n.data === w.to && (n.data = w.of);
    }
    Tongue.put.clear();
    Tongue.was = new WeakMap();
    document.querySelectorAll("*").forEach((e) => {
      for (let k in e.__t7 || {}) e.getAttribute(k) === e.__t7[k][1] && e.setAttribute(k, e.__t7[k][0]);
      delete e.__t7;
    });
  },
  set(name) {
    Store("lyr_language", name);
    Tongue.pick();
    Menu.again();
  },
};
