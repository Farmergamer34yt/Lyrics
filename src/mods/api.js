// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// The word "Lyrics" inside of a mod: everything a mod can use. Written down for people in docs/MODDING.md
var LyricsFor = (m) => {
  if (m.api) return m.api;
  let keep = (u) => {
      u && m.undo.push(u);
      return u;
    },
    save = "lyr_mod_" + m.id,
    now = () => {
      let L = window.__lyr || {},
        F = Mods.F;
      return {
        song: F.song || null,
        time: F.time,
        playing: F.playing,
        bpm: F.bpm,
        beat: F.beat,
        line: F.line || null,
        mood: F.mood,
        genre: F.genre,
        energy: F.energy,
        chorus: F.chorus,
        colors: F.colors.slice(),
        game: F.game,
        instruments: Mods.players(),
        settings: Mods.settings(),
        lines: (L.lines || [])
          .filter((l) => l.words.length)
          .map((l) => ({
            text: l.words.map((w) => w.s).join(" "),
            start: l.t,
            words: l.words.map((w) => ({ text: w.s, start: w.a, end: w.b })),
          })),
      };
    },
    api = {
      version: VERSION,
      mod: m.meta,
      get now() {
        return now();
      },
      // ----- tell me when
      on: (name, f) => keep(Mods.hook(m, name, f)),
      every: (seconds, f) => {
        let t = setInterval(Mods.guard(m, "every", f), Math.max(16, seconds * 1000));
        return keep(() => clearInterval(t));
      },
      after: (seconds, f) => {
        let t = setTimeout(Mods.guard(m, "after", f), seconds * 1000);
        return keep(() => clearTimeout(t));
      },
      // ----- add things
      addColors: (o) => keep(AddMod.colors(m, o, 0)),
      addBackground: (o) => keep(AddMod.background(m, o)),
      addLettering: (o) => keep(AddMod.lettering(m, o)),
      addFont: (o) => keep(AddMod.font(m, o)),
      addEntrance: (o) => keep(AddMod.anim(m, "enter", o)),
      addExit: (o) => keep(AddMod.anim(m, "leave", o)),
      addMotion: (o) => keep(AddMod.anim(m, "motion", o)),
      addTransition: (o) => keep(AddMod.transition(m, o)),
      addWords: (o) => keep(AddMod.words(m, o, (AddMod.count = (AddMod.count || 0) + 1))),
      addMove: (o) => keep(AddMod.move(m, o)),
      addTheme: (o) => keep(AddMod.theme(m, o)),
      addSkin: (o) => keep(AddMod.skin(m, o)),
      addGame: (o) => keep(AddMod.game(m, o)),
      addSong: (o) => keep(Songs.add(m, o)),
      addShow: (o) => keep(ModShow.add(m, o)),
      addPage: (o) => keep(AddMod.page(m, o)),
      addOption: (o) => keep(AddMod.option(m, o)),
      addLayer: (o) => keep(AddMod.layer(m, typeof o === "function" ? { draw: o } : o)),
      addEffect: (o) => keep(AddMod.effect(m, o)),
      addRide: (o) => keep(AddMod.ride(m, o)),
      addVisualizer: (o) => keep(AddMod.visualizer(m, o)),
      addMusician: (o) => keep(AddMod.musician(m, o)),
      addGenre: (o) => keep(AddMod.genre(m, o)),
      addMood: (o) => keep(AddMod.mood(m, o)),
      addPlayer: (o) => keep(AddMod.player(m, o)),
      addLyrics: (o) => keep(AddMod.lyrics(m, o)),
      addLanguage: (o) => keep(AddMod.language(m, o)),
      addKey: (o) => keep(AddMod.press(m, o)),
      addButton: (o) => keep(AddMod.button(m, o)),
      without: (o) => keep(AddMod.without(m, o)),
      addStyle: (css) => keep(AddMod.style(m, ...AddMod.textOf(m, css), !1)),
      // ----- files, sounds, memory
      file: (p) => m.url(m.path(p)),
      text: (p) => m.text(m.path(p)),
      play: (p, o) => AddMod.sound(m, p, o),
      option: (k) => AddMod.optionValue(m, k),
      save: (k, v) => void Store(save, Object.assign(Store(save) || {}, { [k]: v })),
      load: (k, d) => ((v) => (v === undefined ? d : v))((Store(save) || {})[k]),
      // ----- do things
      say: (t, seconds = 2.5) => window.__toast && window.__toast(String(t), seconds * 1000),
      set: (o) => {
        let p = Names.prefs(o, (k, v) => {
          throw Error(`There is no "${v}" for "${k}"`);
        });
        setPref(p);
      },
      choices: (k) => Names.all(k),
      fire: (name, el) => {
        let q = Names.low(name),
          k = Object.keys(EffectParts).find(
            (x) => Names.low(x) === q || Names.low(x.replace(/^s_/, "")) === q || Names.low(niceName(x)) === q,
          ),
          L = window.__lyr;
        if (!k) throw Error(`There is no effect called "${name}"`);
        L && !Calm.on && L.fireWord(k, el || document.querySelector("#w .cam .w") || document.body, [name]);
      },
      shake: (k = 0.5) => window.__lyr && !Calm.on && (window.__lyr.extra.kick = Math.min(0.12, k * 0.12)),
      flash: (k = 0.5) => window.__lyr && !Calm.on && window.__lyr.flash(Math.min(0.6, k * 0.6)),
      player: {
        toggle: () => window.__lyr && window.__lyr.playpause(),
        next: () => playerCommand("next track"),
        previous: () => playerCommand("previous track"),
        seek: (t) => window.__lyr && isFinite(+t) && window.__lyr.seek(Math.max(0, +t)),
      },
      // small helpers for drawing
      element: (sel, attr, ...kids) => H(sel, attr || {}, ...kids),
      random: (seed) => {
        let h = (castHash(String(seed)) * 4294967296) >>> 0;
        for (let i = 0; i < 2; i++) h = Math.imul(h ^ (h >>> 16), 73244475);
        return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
      },
      mix: (a, b, k) => a + (b - a) * k,
      clamp: (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)),
      ease: { in: eIn, out: eOut, back: eBack },
      // ----- change anything: every part of the app by the name it has in the source
      parts: Parts,
      // puts something around a function that is there: f gets the old one first, then everything it was called with
      wrap: (path, f) =>
        api.change(path, (was) => {
          if (typeof was !== "function") throw Error(`${path} is not a function, so nothing can be put around it. Use change`);
          let broken = 0;
          return function (...a) {
            if (broken < 5 && m.on)
              try {
                return f.call(this, was.bind(this), ...a);
              } catch (e) {
                (broken++, Mods.blame(m, e, path));
              }
            return was.apply(this, a);
          };
        }),
      // the show itself, with everything it knows right now (see docs/ARCHITECTURE.md)
      get show() {
        return window.__lyr;
      },
      change(path, f) {
        let l = String(path).split("."),
          k = l.pop(),
          o = Parts;
        for (let x of l) {
          o = o && o[x];
          if (o == null) throw Error(`There is no part called ${path}`);
        }
        let was = o[k],
          had = k in o;
        o[k] = typeof f === "function" ? f(was) : f;
        return keep(() => (had ? (o[k] = was) : delete o[k]));
      },
    };
  return (m.api = api);
};
