// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Songs that came with a mod or a pack: their notes for Hit the beat, their words, their look, and how to play exactly this song
var Songs = {
  list: [],
  low: (s) => Names.low(plainName(String(s || ""))),
  is: (q, t, a) =>
    !!q &&
    Songs.low(q.title) === Songs.low(t) &&
    (!q.artist ||
      !a ||
      Songs.low(q.artist) === Songs.low(a) ||
      Songs.low(a).includes(Songs.low(q.artist)) ||
      Songs.low(q.artist).includes(Songs.low(a))),
  // the newest one wins, and one's own wins over those of others
  of(t, a, has) {
    if (typeof t !== "string" || !t) return null;
    if (!Songs.list.length) return null;
    // (asked for many times a second, so answers are kept until a song comes or goes)
    let k = t + "|" + a + "|" + (has || ""),
      M =
        Songs.memo && Songs.memo.n === Songs.rev && Songs.memo.size < 200
          ? Songs.memo
          : (Songs.memo = Object.assign(new Map(), { n: Songs.rev }));
    if (M.has(k)) return M.get(k);
    let l = Songs.list.filter((q) => Songs.is(q, t, a) && (!has || q[has]) && !q.off),
      v = l.sort((x, y) => (y.mine ? 1 : 0) - (x.mine ? 1 : 0) || y.at - x.at)[0] || null;
    M.set(k, v);
    return v;
  },
  byKey(key, has) {
    let i = String(key).indexOf(" - ");
    if (has === "map" && Demo.on && i > 0 && key.slice(i + 3) === Demo.track) return Demo.notes();
    return i < 0 ? null : Songs.of(key.slice(i + 3), key.slice(0, i), has);
  },
  rev: 0,

  // o: a folder in the mod with a song.json, or the same thing as an object
  add(m, o) {
    let dir = "",
      J = o;
    if (typeof o === "string") {
      dir = m.path(o).replace(/\/?song\.json$/, "");
      let t = m.text(dir ? dir + "/song.json" : "song.json");
      if (t == null) throw Error(`There is no song.json in ${o}`);
      try {
        J = Loose.parse(t);
      } catch (e) {
        m.wrong(e.message, (dir ? dir + "/" : "") + "song.json", e.line || 0);
        return null;
      }
    }
    if (!J || !J.title) throw Error("A song needs at least a title");
    let from = dir ? dir + "/x" : "",
      home = typeof o === "string" ? (dir ? dir + "/" : "") + "song.json" : "mod.json",
      wrong = (t, v) => m.wrong(`${J.title}: ${t}`, home, Mods.lineIn(m.text(home), v)),
      file = (v, what) => {
        if (!v) return "";
        let p = m.path(v, from);
        if (m.has(p)) return p;
        wrong(`the ${what} ${v} is missing`, v);
        return "";
      },
      q = {
        m,
        mine: !!m.mine,
        dir,
        at: ++Songs.rev,
        title: Names.clean(J.title, 120),
        artist: Names.clean(J.artist, 120),
        by: Names.clean(J.by || m.by),
        links: Songs.links(J.links || {}),
        length: +J.length || 0,
      };
    q.sound = file(J.sound, "sound");
    q.cover = file(J.cover, "cover");
    let w = file(J.words, "words");
    // (words without times are fine, too: Auto sync finds the times)
    w && (q.words = /^\s*\[\d+:\d/m.test(m.text(w)) ? m.text(w) : "PLAIN::" + m.text(w));
    let map = J.map && typeof J.map === "string" ? file(J.map, "map") : "";
    if (map) {
      let r = MapText.read(m.text(map) || "", (t, line) => m.wrong(t, map, line));
      Object.keys(r.levels).length && (q.map = Object.assign(r, { id: m.id + "/" + dir + "/" + Mods.hash(m.text(map)), by: r.by || q.by }));
    }
    let miss = (k, v) => wrong(`there is no "${v}" for "${k}"`, v);
    if (J.look || J.sections) {
      q.look = {
        all: Names.prefs(Songs.plain(J.look), miss),
        colors: Songs.inks(J.look),
        at: (J.sections || [])
          .map((s) => ({ t: +s.at || 0, p: Names.prefs(Songs.plain(s), miss), colors: Songs.inks(s) }))
          .sort((a, b) => a.t - b.t),
      };
    }
    if (J.best && isFinite(+J.best.score))
      q.best = {
        s: Math.round(+J.best.score),
        by: Names.clean(J.best.by || q.by, 20),
        level: Names.clean(J.best.level || "", 20),
        pace: Array.isArray(J.best.pace) ? J.best.pace.slice(0, 20).map(Number) : null,
      };
    Songs.list.push(q);
    Songs.rev++;
    return () => ((Songs.list = Songs.list.filter((x) => x !== q)), Songs.rev++);
  },
  plain: (o) =>
    Object.fromEntries(Object.entries(o || {}).filter(([k, v]) => k !== "at" && k !== "name" && !(k === "colors" && Array.isArray(v)))),
  inks: (o) => (o && Array.isArray(o.colors) && o.colors.length > 2 && o.colors.every(AddMod.isHex) ? AddMod.hexes(o.colors) : null),
  // only links that lead to a song, in one spelling
  links(o) {
    let out = {},
      s = String(o.spotify || ""),
      m = /(?:spotify:track:|open\.spotify\.com\/(?:[a-z-]+\/)?track\/)([A-Za-z0-9]{10,40})/.exec(s);
    m && (out.spotify = "spotify:track:" + m[1]);
    for (let [k, re] of [
      ["apple", /^https:\/\/(music|itunes|geo\.music)\.apple\.com\/[^\s"'<>\\`$]+$/],
      ["youtube", /^https:\/\/(www\.|music\.|m\.)?(youtube\.com\/watch\?[^\s"'<>\\`$]+|youtu\.be\/[\w-]+)$/],
      ["soundcloud", /^https:\/\/(www\.|m\.)?soundcloud\.com\/[^\s"'<>\\`$]+$/],
      ["other", /^https:\/\/[^\s"'<>\\`$]+$/],
    ]) {
      let v = String(o[k] || "");
      re.test(v) && (out[k] = v);
    }
    return out;
  },

  // ----- the look of a song goes over the settings while it plays
  dress(p, song, t) {
    let q = song && song.track ? Songs.of(song.track, song.artist, "look") : null,
      mod = Songs.settings();
    if (!q && !mod) return p;
    q && (t -= Songs.moved(q));
    let now = q ? q.look.at.filter((s) => s.t <= t + 0.05).pop() : null,
      add = Object.assign({}, mod, q && q.look.all, now && now.p),
      sig = JSON.stringify(add);
    // (what the person has chosen for this very moment is theirs: Auto is the place that is still free)
    if (Songs.was && Songs.was.p === p && Songs.was.sig === sig) return Songs.was.v;
    let v = Object.assign({}, p);
    for (let k in add) (!p[k] || /^(scale|power|speed|hue)$/.test(k)) && (v[k] = add[k]);
    Songs.was = { p, sig, v };
    return v;
  },
  settings() {
    let o = null;
    for (let m of Mods.list) m.on && m.settings && (o = Object.assign(o || {}, m.settings));
    return o;
  },
  colors(song, t) {
    let q = song && song.track ? Songs.of(song.track, song.artist, "look") : null;
    if (!q) return null;
    t -= Songs.moved(q);
    let now = q.look.at.filter((s) => s.t <= t + 0.05 && s.colors).pop();
    return (now && now.colors) || q.look.colors;
  },
  words: (t, a) => (Songs.of(t, a, "words") || {}).words || "",

  // ----- notes for one level. A level that is missing is made from the next harder one, with fewer notes
  map(key, part, level) {
    let q = Songs.byKey(key, "map");
    if (!q || Store("lyr_mapoff")) return null;
    let M = q.map,
      L = Object.keys(M.levels)
        .map(Number)
        .sort((a, b) => a - b),
      lv = Math.min(4, level),
      at = L.includes(lv) ? lv : (L.find((x) => x > lv) ?? L[L.length - 1]),
      move = Songs.moved(q),
      id = M.id + "|" + at + "|" + lv + "|" + move;
    if (Songs.made && Songs.made.id === id) return Songs.made;
    let N = M.levels[at].map((n) => Object.assign({}, n));
    if (at > lv) N = MapText.thin(N, lv, M);
    move && N.forEach((n) => (n.t += move));
    return (Songs.made = { id, q, move, notes: N.filter((n) => n.t > 0), exact: at === lv });
  },

  // ----- another version of the song: the notes find their place by ear
  // The same song starts a little earlier or later in another store, and a video has something in front of it.
  // by: "ear" was heard, "sure" was heard with the whole song at hand, "you" was set by the person and stays
  moves: () => (Songs.moved_ = Songs.moved_ || Store("lyr_mapmove") || {}),
  nameOf: (q) => q.m.id + "|" + q.dir,
  moved: (q) => +(Songs.moves()[Songs.nameOf(q)] || [0])[0] || 0,
  move(q, s, by) {
    let all = Songs.moves(),
      k = Songs.nameOf(q);
    delete all[k];
    by && (all[k] = [+s.toFixed(3), by]);
    let l = Object.keys(all);
    l.length > 300 && delete all[l[0]];
    Store("lyr_mapmove", all);
  },
  // How far do the notes have to move so that they sit on what was heard from second a to second b? null when nobody can tell
  fit(notes, hits, a, b, whole) {
    if (notes.length < 24 || hits.length < 24) return null;
    let R = 100,
      K = 20 * R, // up to twenty seconds
      n = Math.ceil((b - a) * R) + 1,
      loud = new Float32Array(n),
      N = notes.map((x) => (x.t - a) * R),
      V = new Float32Array(2 * K + 1),
      C = new Float32Array(2 * K + 1),
      most = 0;
    for (let h of hits) {
      let v = Math.min(1, Math.max(h.k || 0, h.s || 0, 0.8 * (h.v || 0), 0.8 * (h.l || 0), 0.6 * (h.b || 0), 0.45 * (h.h || 0))),
        c = (h.t - a) * R;
      for (let j = Math.max(0, Math.ceil(c - 6)); j <= c + 6 && j < n; j++) loud[j] = Math.max(loud[j], v * (1 - Math.abs(j - c) / 6.5));
    }
    for (let s = -K; s <= K; s++) {
      let sum = 0,
        c = 0;
      for (let x of N) {
        let j = Math.round(x + s);
        if (j >= 0 && j < n) ((sum += loud[j]), c++);
      }
      ((V[s + K] = sum), (C[s + K] = c), (most = Math.max(most, c)));
    }
    let top = -1,
      at = K,
      next = 0;
    for (let i = 0; i < V.length; i++) {
      V[i] = C[i] < 24 || C[i] < most * 0.7 ? 0 : (V[i] / C[i]) * Math.sqrt(C[i] / most);
      V[i] > top && ((top = V[i]), (at = i));
    }
    for (let i = 0; i < V.length; i++) Math.abs(i - at) > 9 && V[i] > next && (next = V[i]);
    // where they are now is good enough
    if (Math.abs(at - K) < 3 || V[K] > top * 0.96) return top > 0.25 ? 0 : null;
    return top > 0.3 && top > next * (whole ? 1.06 : 1.15) ? (at - K) / R : null;
  },
  // looks from time to time while a song is new, and once more when all of it is known
  settle(q, T) {
    let tn = T && T.state ? T.tn : null,
      had = Songs.moves()[Songs.nameOf(q)],
      whole = !!tn && T.known > 0.93,
      id = Songs.nameOf(q) + "|" + q.map.id;
    if (!tn || (had && had[1] !== "ear")) return;
    let was = Songs.tried && Songs.tried.id === id ? Songs.tried : (Songs.tried = { id, to: 0, whole: !1 });
    if (was.whole || was.rev === tn.rev) return;
    was.rev = tn.rev;
    // the longest stretch that was really heard
    let a = 0,
      b = 0;
    for (let i = 0, from = -1, gap = 0; i <= tn.n; i++) {
      if (i < tn.n && tn.heard[i]) (from < 0 && (from = i), (gap = 0));
      else if (from >= 0 && (++gap > 40 || i >= tn.n)) (i - gap - from > b - a && ((a = from), (b = i - gap)), (from = -1));
    }
    ((a *= BEAT.H), (b *= BEAT.H));
    if (!whole && (b - a < 30 || b - a < was.to * 1.4)) return;
    ((was.to = b - a), (was.whole = whole));
    let l = Object.keys(q.map.levels).sort((x, y) => q.map.levels[y].length - q.map.levels[x].length)[0],
      s = Songs.fit(q.map.levels[l], BEAT.hits(tn, a, b), a, b, whole),
      old = Songs.moved(q);
    if (s == null) return;
    Songs.move(q, s, whole ? "sure" : "ear");
    Math.abs(s - old) > 0.02 &&
      toast(`Your version starts ${Math.abs(s).toFixed(1)} seconds ${s > 0 ? "later" : "earlier"}. The notes moved along`);
  },

  // ----- play exactly this song
  how: (q) =>
    q.sound
      ? "file"
      : q.links.spotify
        ? "spotify"
        : q.links.apple
          ? "apple"
          : q.links.youtube
            ? "youtube"
            : q.links.soundcloud
              ? "soundcloud"
              : q.links.other
                ? "other"
                : "search",
  async play(q) {
    let own = Songs.how(q);
    if (own === "file") {
      let p = q.m.files[q.sound],
        f = new File([p], q.sound.replace(/^.*\//, ""), { type: Depot.kind(q.sound) });
      if (!Sys.own) Sys.borrow(!0);
      return Sys.own.add([f], !0, { t: q.title, a: q.artist, c: q.cover ? q.m.url(q.cover) : "" });
    }
    if (own === "spotify")
      return Sys.can.apps ? Sys.playLink(q.links.spotify) : Sys.open("https://open.spotify.com/track/" + q.links.spotify.slice(14));
    if (own === "search") return Sys.search(q.title, q.artist);
    return Sys.open(q.links[own]);
  },
};

// ----- the notes of a song as a text that people can read and write
//   level: Hard           from here on the notes are for this level
//   12.50  3              second 12.5, lane 3
//   12.75  2+4            two at once
//   13.00  1  1.5         held for one and a half seconds
//   b32    5  b2          on beat 32, held for two beats (needs bpm and first beat)
//   14.00  2  *           a glowing note: hit all of a stretch and the overdrive fills up
var MapText = {
  LEVELS: ["Easy", "Medium", "Hard", "Expert", "Expert+"],
  read(text, wrong = () => {}) {
    let out = { levels: {}, bpm: 0, first: 0, by: "" },
      lv = 3,
      any = !1,
      id = 0,
      od = 0,
      lit = !1;
    String(text)
      .split(/\r?\n/)
      .forEach((raw, i) => {
        let l = raw.replace(/#.*$/, "").trim(),
          m;
        if (!l) return;
        if ((m = /^([a-z][a-z ]*?)\s*[:=]\s*(.*)$/i.exec(l))) {
          let k = m[1].toLowerCase(),
            v = m[2].trim();
          if (k === "level") {
            let n = MapText.LEVELS.findIndex((x) => Names.low(x) === Names.low(v) && x.includes("+") === v.includes("+"));
            if (n < 0) return wrong(`There is no level "${v}". There are ${MapText.LEVELS.join(", ")}`, i + 1);
            ((lv = n), (any = !0));
          } else if (k === "bpm") out.bpm = Math.min(400, Math.max(20, +v || 0));
          else if (k === "first beat") out.first = +v || 0;
          else if (k === "by") out.by = Names.clean(v);
          else if (!/^(title|artist|made with|length)$/.test(k)) wrong(`"${m[1]}" means nothing here`, i + 1);
          return;
        }
        let p = l.split(/\s+/),
          at = (s) => {
            let b = /^b(\d+(?:\.\d+)?)$/i.exec(s);
            if (b) {
              if (!out.bpm) return (wrong("Beats need a line like bpm: 120 at the top", i + 1), NaN);
              return (+b[1] * 60) / out.bpm;
            }
            m = /^(?:(\d+):)?(\d+(?:\.\d+)?)$/.exec(s);
            return m ? (+m[1] || 0) * 60 + +m[2] : NaN;
          },
          t = at(p[0]);
        if (/^b/i.test(p[0])) t += out.first;
        if (!isFinite(t)) return wrong(`"${p[0]}" is not a time. Write seconds like 12.5, or beats like b32`, i + 1);
        let lanes = (p[1] || "").split(/[+,]/).map(Number);
        if (!p[1] || lanes.some((x) => !(x >= 1 && x <= 5 && x % 1 === 0)))
          return wrong("After the time comes a lane from 1 to 5, or two like 2+4", i + 1);
        let glow = p.slice(2).includes("*"),
          len = p.slice(2).find((x) => x !== "*"),
          hold = len ? at(len) : 0;
        if (!isFinite(hold)) return wrong(`"${len}" is not a length`, i + 1);
        glow && !lit && od++;
        lit = glow;
        let l5 = (out.levels[lv] = out.levels[lv] || []);
        [...new Set(lanes)].slice(0, 2).forEach((x) =>
          l5.push({
            id: id++,
            t: +t.toFixed(4),
            lane: x - 1,
            len: hold < 0.16 ? 0 : +hold.toFixed(3),
            od: glow ? od : undefined,
            kind: "Map",
            s: "",
          }),
        );
      });
    for (let k in out.levels)
      (out.levels[k].sort((a, b) => a.t - b.t || a.lane - b.lane),
        out.levels[k].length > 9000 && (out.levels[k].length = 9000),
        MapText.power(out.levels[k]));
    void any;
    return out;
  },
  write(o) {
    let L = [
      `# Notes for Hit the beat. Each line: the second, the lane (1 to 5), and how long it is held`,
      `title: ${o.title || ""}`,
      `artist: ${o.artist || ""}`,
    ];
    o.by && L.push("by: " + o.by);
    o.bpm && L.push("bpm: " + +o.bpm.toFixed(3), "first beat: " + +(o.first || 0).toFixed(3));
    for (let k of Object.keys(o.levels).sort()) {
      L.push("", "level: " + MapText.LEVELS[k]);
      let N = o.levels[k];
      for (let i = 0; i < N.length; i++) {
        let n = N[i],
          two = N[i + 1] && Math.abs(N[i + 1].t - n.t) < 0.002 && Math.abs((N[i + 1].len || 0) - (n.len || 0)) < 0.02 ? N[++i] : null;
        L.push(
          `${n.t.toFixed(3).padStart(8)}  ${two ? Math.min(n.lane, two.lane) + 1 + "+" + (Math.max(n.lane, two.lane) + 1) : n.lane + 1}${n.len ? "  " + n.len.toFixed(2) : ""}${n.star ? "  *" : ""}`,
        );
      }
    }
    return L.join("\n") + "\n";
  },
  // glowing stretches, when whoever made the map did not mark any
  power(N) {
    if (N.some((n) => n.od) || N.length < 60) return;
    for (let i = 40, k = 1; i + 10 < N.length; i += 70, k++) for (let j = i; j < i + 8; j++) N[j].od = k;
  },
  thin(N, lv, M) {
    let gap = [0.62, 0.34, 0.21, 0.12][lv] || 0.1,
      two = lv > 0,
      T = M.bpm ? 60 / M.bpm : 0,
      weight = (n) =>
        (n.len ? 1.5 : 0) +
        (T ? 2 - 4 * Math.abs(((n.t - M.first) / T) % 1 > 0.5 ? 1 - (((n.t - M.first) / T) % 1) : ((n.t - M.first) / T) % 1) : 0) +
        castHash(n.t.toFixed(2)) * 0.2,
      out = [];
    for (let n of N) {
      let l = out[out.length - 1];
      if (!l || n.t - l.t >= gap) out.push(n);
      else if (Math.abs(n.t - l.t) < 0.002) two && out.push(n);
      else if (weight(n) > weight(l) + 0.4 && (out.length < 2 || n.t - out[out.length - 2].t >= gap)) out[out.length - 1] = n;
    }
    if (lv === 0) out.forEach((n) => (n.len = n.len > 0.7 ? n.len : 0));
    return out;
  },
};
