// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Everything in one file: settings, scores, timings, songs and mods. For another computer, or for a rainy day
var Backup = {
  FILE: "backup.json",
  // What stays out: the keys to music accounts, and what is only true for this computer or this moment
  NOT: /^lyr_(accounts|signin|new|up|told|baked|gfx|slow|moved|app_.*|mods|seen|lrcs)$|^lyr_lrc:|^hud_lrc_last$/,
  is: (k) => /^(lyr|hud)_[\w. |-]+/.test(k) && !Backup.NOT.test(k),
  // (today, as it is here and not in London)
  day() {
    let d = new Date();
    return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, "0")).join("-");
  },
  store() {
    let out = {};
    for (let k of Object.keys(localStorage)) Backup.is(k) && (out[k] = localStorage.getItem(k));
    return out;
  },
  async save() {
    try {
      let mods = Mods.list.filter((m) => !m.builtin),
        files = {
          [Backup.FILE]: JSON.stringify({
            format: 1,
            app: "Lyrics " + VERSION,
            made: Backup.day(),
            store: Backup.store(),
            on: Object.fromEntries(Mods.list.map((m) => [m.id, m.on ? 1 : 0])),
          }),
        };
      for (let m of mods) {
        let all = await Mods.files(m.id);
        for (let p in all) Depot.safe(p) && (files[`mods/${m.id}/${p}`] = all[p]);
      }
      let said = await Packs.give(await Zip.make(files), "Lyrics backup " + Backup.day());
      said && toast(said);
    } catch (e) {
      toast("The file could not be made: " + e.message);
    }
  },
  // files: what was in the pack, with texts as texts
  async ask(files) {
    let b;
    try {
      b = JSON.parse(files[Backup.FILE]);
      if (!b || typeof b.store !== "object" || !(b.format <= 1)) throw Error();
    } catch {
      return Packs.tell("This backup cannot be read", "It is damaged, or it was made with a newer version of Lyrics.");
    }
    let store = Object.entries(b.store).filter(([k, v]) => {
        try {
          return Backup.is(k) && typeof v === "string" && v.length < 4e6 && (JSON.parse(v), !0);
        } catch {
          return !1;
        }
      }),
      mods = {};
    for (let p in files) {
      let m = /^mods\/([\w-]+)\/(.+)$/.exec(p);
      m && Depot.safe(m[2]) && ((mods[m[1]] = mods[m[1]] || {})[m[2]] = files[p]);
    }
    let ids = Object.keys(mods).filter((id) => typeof mods[id]["mod.json"] === "string" && !(Mods.find(id) || {}).builtin),
      code = ids.filter((id) => Object.keys(mods[id]).some((p) => /\.js$/i.test(p))),
      go = async (trust) => {
        Packs.close();
        toast("One moment");
        try {
          for (let id of ids) {
            let old = Mods.find(id);
            old && (Mods.turn(old, !1, !0), await Depot.on.remove(id));
            await Mods.put(id, mods[id]);
            let m = Mods.take(id, mods[id], { fresh: !0 }),
              may = !m.code.length || (trust && Mods.guarded());
            Mods.state(id, { on: may && (b.on || {})[id] ? 1 : 0, ok: may ? m.sum : "", mine: 0 });
          }
          for (let id in b.on || {}) (Mods.find(id) || {}).builtin && Mods.state(id, { on: b.on[id] ? 1 : 0 });
          for (let [k, v] of store) localStorage.setItem(k, v);
        } catch (e) {
          return Packs.tell("Not everything fits", (e.message || "The storage is full.") + " What was brought back before that stays.");
        }
        Store("lyr_told", "Everything is back");
        location.reload();
      },
      count = (n, one, many) => (n ? (n === 1 ? "1 " + one : n + " " + many) : "");
    Packs.show(
      H("h2", {}, "Bring everything back?"),
      H(
        "p.by",
        {},
        `Saved ${/^\d{4}-\d\d-\d\d$/.test(b.made) ? new Date(b.made + "T12:00").toLocaleDateString("en-US", { dateStyle: "long" }) : "some time ago"}`,
      ),
      H(
        "p",
        {},
        ["Settings, scores and timings", count(ids.length, "mod or song", "mods and songs")].filter(Boolean).join(", ") +
          ". They take the place of what is here now.",
      ),
      H("p", {}, "Accounts for music are not in the file. Sign in to them again on the page Players."),
      code.length > 0 &&
        H(
          "div.warn7",
          {},
          H("b", {}, count(code.length, "mod contains code", "mods contain code")),
          "Code can change everything inside of Lyrics and can use the internet. It is kept away from your files and programs. If this file is not your own, bring it back without it.",
        ),
      H(
        "div.row4",
        {},
        button(code.length ? "It is my file, bring all of it back" : "Bring it back", () => go(!0), !0),
        code.length > 0 && button("Leave the code switched off", () => go(!1)),
        button("Not now", Packs.close),
      ),
    );
  },
  rows: () => [
    H("h2", {}, "In one file"),
    settingRow(
      "Save everything",
      "Settings, scores, timings, songs and mods, to take along to another computer. Your accounts for music are not in it.",
      button("Save to a file", Backup.save),
    ),
    settingRow("Bring it back", "Choose the file here, or drop it onto the window.", button("Choose the file", Packs.pick)),
  ],
};
setTimeout(() => {
  let t = Store("lyr_told");
  typeof t === "string" && (Store("lyr_told", null), toast(t));
}, 1800);
