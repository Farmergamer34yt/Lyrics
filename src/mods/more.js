// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// More things a mod can add: effects, rides, visualizers, musicians, genres, moods, players, places for words, languages, keys and buttons
// what mods have added besides the lists of choices
var ModShelf = { keys: [], buttons: [], players: [], lyrics: [] };
Object.assign(AddMod, {
  words_: (l) =>
    []
      .concat(l || [])
      .join(" ")
      .toLowerCase()
      .split(/[\s,]+/)
      .map(bareWord)
      .filter(Boolean),
  // a line in a list that goes away with the mod
  shelf(list, o) {
    list.push(o);
    return () => void (list.includes(o) && list.splice(list.indexOf(o), 1));
  },
  picture(m, file) {
    let p = m.path(file);
    if (!m.has(p)) throw Error(`The picture ${file} is missing`);
    return m.url(p);
  },
  // code can stand in a file of its own: it hands back a function that draws, or an object with everything
  filled(m, o, main = "draw") {
    if (typeof o === "string") o = { file: o };
    if (!o.file || !/\.js$/i.test(o.file)) return o;
    let r = Mods.run(m, m.path(o.file), [LyricsFor(m)], ["Lyrics"]);
    return r ? Object.assign({}, o, typeof r === "function" ? { [main]: r } : r) : null;
  },

  // ----- an effect with a name: words, code, genres and other mods can set it off
  effect(m, o) {
    if (!(o = AddMod.filled(m, o))) return null;
    let name = Names.clean(o.name || "Effect");
    if (!o.draw && !o.picture) throw Error(`${name}: an effect needs a picture, or a file with a function that draws`);
    let un = [AddMod.words(m, Object.assign({}, o, { name, quiet: !0 }), "e" + (AddMod.count = (AddMod.count || 0) + 1))],
      key = Object.keys(sceneName).find((k) => sceneName[k] === name && Stage[k]);
    // on big moments of these genres
    AddMod.words_(o.genres).forEach((g) => {
      let G = Genres[g];
      if (!G || !key) return;
      let had = G.acc || "";
      G.acc = (had + " s_" + key).trim();
      un.push(() => (G.acc = G.acc.replace(" s_" + key, "").replace("s_" + key, "")));
    });
    return () => un.reverse().forEach((f) => f());
  },

  // ----- something that leads the words through the picture
  ride(m, o) {
    let name = Names.clean(o.name || "Ride"),
      k = AddMod.key(m, name),
      n = AddMod.slot(m, "piece", name),
      src = AddMod.picture(m, o.picture),
      ways = {
        road: (h) => (v) => h * 0.64 + Math.sin(v / 700) * h * 0.04,
        flat: (h) => () => h * 0.64,
        hills: (h) => (v) => h * 0.62 + Math.sin(v / 520) * h * 0.09,
        air: (h) => (v) => h * 0.4 + Math.sin(v / 520) * h * 0.15,
        sea: (h) => (v) => h * 0.66 + Math.sin(v / 380) * h * 0.035,
      },
      path = String(o.path || "road").toLowerCase(),
      wide = Math.min(9, Math.max(0.5, +o.width || 4.5)),
      high = Math.min(6, Math.max(0.5, +o.height || 2.2)),
      line = AddMod.isHex(o.line) ? o.line : "#17161f",
      dashes = AddMod.isHex(o.dashes) ? o.dashes : "#ffe9b0";
    if (!ways[path]) throw Error(`${name}: path is one of ${Object.keys(ways).join(", ")}`);
    let r = Object.assign(AddMod.tags(o, { mod: m.id }), {
      n: name,
      land: Object.keys(Lands).find((x) => Names.low(x) === Names.low(o.landscape || "")) || "",
      box: o.boxes ? 1 : 0,
      art: () =>
        `<img src="${src}" alt="" style="width:100%;height:100%;object-fit:contain;display:block${o.wobble === !1 ? "" : ";animation:hyd .9s ease-in-out infinite"}">`,
      y: ways[path],
      k: [wide * 0.48, o.above == null ? 0.7 : +o.above, wide, high],
      deco:
        path === "air" || o.line === !1
          ? null
          : /hills|sea/.test(path)
            ? (g, c, h) =>
                svgPath(`${g(c * 0.7)}V${h + 700}H0Z`, line) +
                svgPath(g(c * 0.7), "none", `stroke="${dashes}" stroke-width="7" stroke-linecap="round" opacity=".7"`) +
                svgPath(g(c * 1.1), "none", `stroke="${dashes}" stroke-width="4" stroke-dasharray="120 40" opacity=".25"`)
            : (g, c) => roadArt(g, c * 1.1, { base: line, edge: "rgba(255,255,255,.18)", dash: dashes, op: 0.55, d: "60 50" }),
    });
    r.deco || delete r.deco;
    ((Rides[k] = r), (RideTag[k] = r), (RideOrder[n - 1] = k), (RideBuddies[k] = buddyOf(r.art())));
    return () => (delete Rides[k], delete RideTag[k]);
  },

  // ----- a picture of the sound
  visualizer(m, o) {
    if (!(o = AddMod.filled(m, o))) return null;
    let name = Names.clean(o.name || "Visualizer"),
      n = AddMod.slot(m, "viz", name);
    if (typeof o.draw !== "function") throw Error(`${name}: a visualizer needs a function that draws`);
    let draw = Mods.guard(m, name, o.draw);
    Visualizers[n - 1] = Object.assign(AddMod.tags(o, { mod: m.id }), {
      draw: (g, bands) => draw(g, Object.assign(Object.create(Mods.F), { bands })),
    });
    return () => delete Visualizers[n - 1];
  },

  // ----- somebody on stage: a new instrument, or another look for one that is there
  musician(m, o) {
    if (!(o = AddMod.filled(m, o))) return null;
    let name = Names.clean(o.name || o.instead || "Musician"),
      T = Band.tables,
      q = Names.low(o.instead || ""),
      was = q && Object.keys(T.names).find((k) => Names.low(k) === q || Names.low(T.names[k]) === q),
      k = was || AddMod.key(m, name),
      un = [],
      img = null;
    if (q && !was) throw Error(`${name}: there is no "${o.instead}" in the band. There are ${Object.values(T.names).join(", ")}`);
    if (o.picture) ((img = new Image()), (img.src = AddMod.picture(m, o.picture)));
    if (!img && typeof o.draw !== "function" && typeof o.play !== "function")
      throw Error(`${name}: a musician needs a picture, or a function that draws`);
    let draw = typeof o.draw === "function" ? Mods.guard(m, name, o.draw) : null,
      play = typeof o.play === "function" ? Mods.guard(m, name, o.play) : null,
      moment = (e) => ({
        time: e.t,
        beat: e.b,
        number: e.n,
        phase: e.ph,
        loud: e.lv,
        colors: [e.a, e.c],
        spectrum: e.sp,
        simple: !!e.lite,
      }),
      had = Instruments[k];
    // everything is measured in people: somebody who stands there is 1 high, the feet are at 0, 0 and up is minus
    Instruments[k] = {
      w: Math.min(1.6, Math.max(0.2, +o.width || (had ? had.w : 0.55))),
      play: (e) => {
        if (play) {
          let r = play(moment(e)) || {},
            f = (x) => (typeof x === "function" ? (c, j) => x(c, moment(e), j) : null);
          return {
            pose: Object.assign(
              {
                hip: [Math.sin((e.n + e.ph) * Math.PI) * 0.016, -0.516 + 0.014 * e.b],
                feet: [
                  [-0.075, 0],
                  [0.08, 0],
                ],
              },
              r.pose,
            ),
            wear: r.wear,
            hair: r.hair,
            under: f(r.behind),
            mid: f(r.between),
            over: f(r.front),
          };
        }
        return {
          whole: draw
            ? (c) => draw(c, moment(e))
            : (c) => {
                if (!img.complete || !img.width) return;
                let h = (o.height || 1) * (1 + 0.03 * e.b * Math.min(1, e.lv * 1.5)),
                  w = (h * img.width) / img.height;
                c.rotate(Math.sin((e.n + e.ph) * Math.PI) * 0.02);
                c.drawImage(img, -w / 2, -h, w, h);
              },
        };
      },
    };
    un.push(() => (had ? (Instruments[k] = had) : Band.forget(k)));
    if (!was) {
      ((T.seats[k] = isFinite(+o.seat) ? +o.seat : 5.1 + castHash(name) * 0.3), (T.names[k] = name.toLowerCase()));
      AddMod.words_(o.genres || "pop").forEach((g) => {
        T.usual[g] = [k].concat(T.usual[g] || T.usual.pop);
        un.push(() => (T.usual[g] = T.usual[g].filter((x) => x !== k)));
      });
    }
    return () => un.reverse().forEach((f) => f());
  },

  // ----- a kind of music: how it is recognized and what suits it
  genre(m, o) {
    let name = Names.clean(o.name || "Genre", 28),
      k = Names.low(o.id || name),
      own = !!Genres[k],
      names = [].concat(o.stores || name).map((x) => String(x).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")),
      effects = (l) =>
        []
          .concat(l || [])
          .flatMap((x) => String(x).split(/\s*,\s*/))
          .filter(Boolean)
          .map((x) => {
            let q = Names.low(x),
              e = Object.keys(EffectParts).find(
                (y) => Names.low(y) === q || Names.low(y.replace(/^s_/, "")) === q || Names.low(niceName(y)) === q,
              );
            if (!e) throw Error(`There is no effect called "${x}". Styles, Scenes shows them all`);
            return e;
          }),
      inks = (Array.isArray((o.colors || [])[0]) ? o.colors : o.colors ? [o.colors] : []).map((l) => {
        if (l.length < 3 || !l.every(AddMod.isHex)) throw Error(`${name}: a set of colors has three like "#ff4a8f"`);
        return l.slice(0, 3);
      }),
      ride = []
        .concat(o.rides || [])
        .flatMap((x) => String(x).split(/\s*,\s*/))
        .map((x) => Object.keys(RideTag).find((r) => Names.low(r) === Names.low(x) || Names.low(RideTag[r].n) === Names.low(x)))
        .filter(Boolean),
      moves = AddMod.words_(o.moves).filter((x) => Moves[x]),
      mood = {},
      like = Genres[Names.low(o.like || "")] || Genres.pop,
      was = Genres[k];
    AddMod.words_(o.moods).forEach((x, i) => FineOrBase(x) && (mood[x] = Math.max(0.2, 0.55 - i * 0.12)));
    let g = (Genres[k] = {
        n: name,
        re: names.join("|"),
        mood: Object.keys(mood).length ? mood : like.mood,
        inks: inks.length ? inks : like.inks,
        ride: ride.join(" ") || like.ride,
        acc: effects(o.effects).join(" ") || like.acc,
        mv: moves.join(" ") || like.mv,
        say: Object.assign(
          {},
          like.say,
          Object.fromEntries(Object.entries(o.meanings || {}).map(([w, e]) => [bareWord(w), effects(e)[0]])),
        ),
      }),
      re = [k, new RegExp(g.re, "i")],
      i = GenreRe.findIndex((x) => x[0] === k),
      old = GenreRe[i];
    if (own) GenreRe[i] = re;
    else {
      let n = AddMod.slot(m, "genre", name);
      GenreList[n - 2] = k;
      GenreRe.push(re);
      GenreOrder.unshift(k); // (before the general ones: "melodic techno" is not just "techno")
    }
    window.dispatchEvent(new CustomEvent("genre-set"));
    return () => {
      if (own) ((Genres[k] = was), (GenreRe[GenreRe.indexOf(re)] = old));
      else {
        GenreRe.splice(GenreRe.indexOf(re), 1);
        GenreOrder.splice(GenreOrder.indexOf(k), 1);
        // (its place in the list of choices stays, so that nothing else moves)
        ((Genres[k] = Object.assign({}, like, { n: name, re: "^$" })), (Genres[k].gone = !0));
      }
      window.dispatchEvent(new CustomEvent("genre-set"));
    };
  },

  // ----- a feeling: which words speak for it, how fast and how bright it is
  mood(m, o) {
    let name = Names.clean(o.name || "Mood", 28),
      k = AddMod.key(m, name),
      n = AddMod.slot(m, "mood", name),
      q = Names.low(o.like || "chill"),
      of = Object.keys(Moods).find((x) => Names.low(x) === q || Names.low(Moods[x].name) === q);
    if (!of) throw Error(`${name}: like has to be one of the moods that are there, for example "Party"`);
    let base = moodFamily(of),
      num = (v, d) => (isFinite(+v) ? Math.min(1, Math.max(0, +v)) : d),
      ink = (o.colors || []).slice(0, 3);
    if (ink.length && (ink.length < 3 || !ink.every(AddMod.isHex))) throw Error(`${name}: a mood has three colors like "#ff4a8f"`);
    let at = MoodAt[of] || MoodAt[base],
      w = AddMod.words_(o.words);
    FineMoods[k] = {
      of: base,
      name,
      tint: ink.length ? AddMod.hexes(ink)[0] : (FineMoods[of] || {}).tint || [0.6, 0.6, 1],
      hue: +o.hue || 0,
      w: w.join(" "),
    };
    Moods[k] = Object.assign({}, Moods[of], { name }, isFinite(+o.speed) ? { speed: Math.min(2, Math.max(0.3, +o.speed)) } : {});
    MoodAt[k] = [num(o.energy, at[0]), num(o.brightness, at[1])];
    MoodInk[k] = ink.length ? [ink] : MoodInk[of] || MoodInk[base] || MoodInk.chill;
    ((MoodRides[k] = MoodRides[of]), (MoodGrades[k] = MoodGrades[of]), (MOOD_NUMBER[k] = MOOD_NUMBER[of]), (FineMoodWords[k] = w));
    BASE_MOODS[n - 1] = k;
    MoodSets = null;
    return () => {
      // a song may still wear it, so its looks stay and only its name goes from what is picked
      (delete MoodAt[k], (FineMoodWords[k] = []), (MoodSets = null));
    };
  },

  // ----- a player: tells what is playing, and does what the buttons say
  player(m, o) {
    let name = Names.clean(o.name || "Player");
    if (typeof o.now !== "function") throw Error(`${name}: a player needs a function "now" that says what is playing`);
    let p = {
        name,
        first: !!o.first,
        state: null,
        now: Mods.guard(m, name, o.now),
        control: typeof o.control === "function" ? Mods.guard(m, name, o.control) : null,
      },
      busy = !1,
      look = async () => {
        if (busy) return;
        busy = !0;
        let t0 = performance.now();
        try {
          let r = await p.now(),
            at = (t0 + performance.now()) / 2;
          p.state =
            r && r.title
              ? {
                  t: String(r.title).slice(0, 300),
                  a: String(r.artist || "").slice(0, 300),
                  c: /^(https?:|blob:|data:image\/)/.test(r.cover || "") ? r.cover : "",
                  d: Math.max(0, +r.length || 0),
                  p: Math.max(0, +r.position || 0),
                  on: r.playing !== !1,
                  at,
                }
              : null;
        } catch (e) {
          ((p.state = null), Mods.blame(m, e, name));
        }
        busy = !1;
      },
      t = setInterval(look, Math.max(250, (+o.every || 1) * 1000));
    look();
    let un = AddMod.shelf(ModShelf.players, p);
    window.dispatchEvent(new CustomEvent("players"));
    return () => (clearInterval(t), un(), window.dispatchEvent(new CustomEvent("players")));
  },

  // ----- another place to look for the words of a song
  lyrics(m, o) {
    let name = Names.clean(o.name || "Words");
    if (typeof o.find !== "function") throw Error(`${name}: it needs a function "find" that gives the words of a song`);
    // a song that plays without words, or with words from a mod, gets another look
    clearTimeout(ModShelf.again);
    ModShelf.again = setTimeout(() => window.__newLyrics && /^(mod)?$/.test(LyricFinder.from) && window.__newLyrics(), 400);
    return AddMod.shelf(ModShelf.lyrics, { name, first: !!o.first, find: Mods.guard(m, name, o.find) });
  },

  // ----- the app in another language
  language(m, o) {
    let texts = o.texts;
    if (o.file) {
      let t = m.text(m.path(o.file));
      if (t == null) throw Error(`The file ${o.file} is missing`);
      try {
        texts = Loose.parse(t);
      } catch (e) {
        m.wrong(e.message, m.path(o.file), e.line || 0);
        return null;
      }
      texts = texts.texts || texts;
    }
    let l = {
      name: Names.clean(o.name || "Language"),
      texts: texts || {},
      right: /^r/i.test(o.direction || ""),
      id: AddMod.key(m, o.name || "Language"),
    };
    Tongue.list.push(l);
    Tongue.pick();
    return () => ((Tongue.list = Tongue.list.filter((x) => x !== l)), Tongue.pick());
  },

  // ----- keys and buttons
  press(m, o) {
    let k = String(o.key || "").toLowerCase();
    if (!/^(.|f\d{1,2}|arrow(up|down|left|right)|enter|tab|backspace)$/.test(k))
      throw Error(`Keys: "${o.key}" is no key. Write one letter or sign, or F1 to F12`);
    return AddMod.shelf(ModShelf.keys, {
      key: k,
      name: Names.clean(o.name || o.key, 80),
      games: !!o.games,
      run: Mods.guard(m, "key " + k, o.run),
    });
  },
  button(m, o) {
    let b = { name: Names.clean(o.name || "Button", 24), run: Mods.guard(m, o.name || "button", o.run) },
      un = AddMod.shelf(ModShelf.buttons, b);
    Bar.party = -1;
    return () => (un(), (Bar.party = -1));
  },

  // ----- things of the app that should not show up by themselves while the mod is on
  without(m, o) {
    let tables = {
        backgrounds: ["scene", Styles],
        letterings: ["look", LookTag],
        rides: ["piece", RideTag],
        entrances: ["enter", EnterTag],
        exits: ["leave", LeaveTag],
        themes: ["way", WayTag],
      },
      out = [],
      un = [];
    for (let kind in o) {
      let l = [].concat(o[kind]).flatMap((x) => String(x).split(/\s*,\s*/));
      if (kind === "words") {
        // these words set nothing off
        l.flatMap(AddMod.words_).forEach((w) => {
          let had = ownKey(ModWords, w),
            was = ModWords[w];
          ModWords[w] = { none: 1 };
          un.push(() => (had ? (ModWords[w] = was) : delete ModWords[w]));
        });
        continue;
      }
      if (!tables[kind]) throw Error(`without: "${kind}" is not one of ${Object.keys(tables).join(", ")}, words`);
      let [t, T] = tables[kind];
      l.forEach((x) => {
        let q = Names.low(x),
          k = Object.keys(T).find(
            (y) =>
              Names.low(y) === q || Names.low((T[y] || {}).n || NiceNames[y] || y) === q || Names.low((Ways.list[y] || {}).n || "") === q,
          );
        if (!k) throw Error(`without: there is no "${x}" in ${kind}`);
        out.push([t, k]);
      });
    }
    un.push(...out.map((x) => AddMod.shelf(Skips.more, x)));
    Skips.load();
    return () => (un.forEach((f) => f()), Skips.load());
  },
});
var FineOrBase = (x) => !!Moods[x];
// keys of mods: not while somebody types, and in games only when the mod says so
window.addEventListener(
  "keydown",
  (e) => {
    if (window.__typing || Menu.isOpen || e.metaKey || e.ctrlKey || e.altKey || e.repeat || !ModShelf.keys.length) return;
    if (/^(INPUT|SELECT|TEXTAREA)$/.test((e.target || {}).tagName || "")) return;
    let game = ((window.__prefs || {}).party || 0) > 1,
      k = ModShelf.keys.find((x) => x.key === e.key.toLowerCase() && (!game || x.games));
    if (!k) return;
    (e.preventDefault(), e.stopImmediatePropagation(), k.run(e));
  },
  !0,
);
