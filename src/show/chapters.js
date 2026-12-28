// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Chapters: how the mood changes inside a song
// ---------- chapters: how the mood moves through one song ----------
// Every part of a song is judged by its words, by how fast it is sung and, once the song has been heard,
// by its sound. The path through the moods that explains all parts best with few changes wins.
var clamp01 = (x) => Math.max(0, Math.min(1, x));
var MoodSets = null;
var moodSets = () => {
  if (MoodSets) return MoodSets;
  MoodSets = {};
  for (let m in MoodAt) MoodSets[m] = new Set(((FineMoods[m] || {}).w || "").split(" ").filter(Boolean));
  let base = { hyper: "hype", dark: "dark", melancholy: "sad", dreamy: "dream", romantic: "love", nostalgic: "nost", uplifting: "hope" };
  for (let m in base) FeelingText[base[m]].split(" ").forEach((w) => MoodSets[m].add(w));
  FeelingText.dark.split(" ").forEach((w) => MoodSets.moody.add(w));
  return MoodSets;
};
var inSet = (set, w) => set.has(w) || (w.length > 4 && (set.has(w.replace(/(?:ing|in|ed|es|s)$/, "")) || set.has(w.replace(/ing$/, "e"))));
var Arc = {
  // what a song sounds like, two seconds at a time: loudness, brightness, bass, busyness (0 to 99)
  load(key) {
    try {
      let v = localStorage.getItem("lyr_ear:" + key);
      return v ? JSON.parse(v) : null;
    } catch {
      return null;
    }
  },
  save(key, b) {
    try {
      let idx = JSON.parse(localStorage.getItem("lyr_ears") || "[]").filter((k) => k !== key);
      (idx.push(key), localStorage.setItem("lyr_ear:" + key, JSON.stringify(b)));
      while (idx.length > 240) localStorage.removeItem("lyr_ear:" + idx.shift());
      localStorage.setItem("lyr_ears", JSON.stringify(idx));
    } catch {}
  },
  // where a song was heard to turn, and into what: [second, mood]
  turns: (key) => Store("lyr_turn:" + key) || [],
  addTurn(key, t, m) {
    let l = Arc.turns(key).filter((x) => Math.abs(x[0] - t) > 9);
    (l.push([Math.round(t * 10) / 10, m]),
      l.sort((a, b) => a[0] - b[0]),
      Store("lyr_turn:" + key, l),
      listedGenre("lyr_turnl", "lyr_turn:" + key, 240));
  },
  // mean sound of a stretch, as distance from the whole song (about -2 to 2)
  ear(prof, t0, t1) {
    if (!prof) return null;
    let all = Object.keys(prof).map((k) => [+k * 2, prof[k]]);
    if (all.length < 12) return null;
    let mean = [0, 1, 2, 3].map((i) => all.reduce((s, x) => s + x[1][i], 0) / all.length),
      sd = [0, 1, 2, 3].map((i) => Math.max(5, Math.sqrt(all.reduce((s, x) => s + (x[1][i] - mean[i]) ** 2, 0) / all.length))),
      mine = all.filter((x) => x[0] >= t0 - 0.5 && x[0] < t1 - 0.5);
    if (mine.length < 2) return null;
    return [0, 1, 2, 3].map((i) => (mine.reduce((s, x) => s + x[1][i], 0) / mine.length - mean[i]) / sd[i]);
  },
  // energy and brightness of one part
  feel(T, sec, song, prof, t1) {
    let words = [];
    for (let i = sec.start; i <= sec.end; i++) T[i].words.forEach((w) => words.push(bareWord(w.s)));
    let n = words.length,
      t0 = T[sec.start].t,
      last = T[sec.end].words[T[sec.end].words.length - 1],
      dur = Math.max(2, Math.min(t1, last ? last.b + 0.6 : t1) - t0),
      rate = n / dur,
      count = (s) => words.filter((w) => inSet(s, w)).length / Math.sqrt(n + 3),
      up = count(FeelSet.up),
      down = count(FeelSet.down),
      hot = count(FeelSet.hot),
      calm = count(FeelSet.calm),
      ear = Arc.ear(prof, t0, t1),
      at = MoodAt[song] || MoodAt.chill;
    let E = 0.4 * at[0] + 0.1 + 0.36 * clamp01((rate - 0.7) / 2.7) + 0.24 * Math.tanh(1.2 * (hot - calm)) + (sec.chorus ? 0.07 : 0),
      V = 0.42 * at[1] + 0.29 + 0.46 * Math.tanh(1.15 * (up - down));
    if (ear) ((E += 0.17 * ear[0] + 0.08 * ear[3] + 0.03 * ear[1]), (V += 0.09 * ear[1]));
    return { words, n, dur, rate, E: clamp01(E), V: clamp01(V), ear };
  },
  // the mood of every part. ctx: { g: genre key, prof, dur }
  moods(T, secs, song, ctx) {
    if (!secs.length) return [];
    if (["christmas", "halloween", "cozyxmas", "eerie"].includes(song) || ctx.fixed) return secs.map(() => song);
    // the demo knows its own moods: [from second, mood]
    if (ctx.map) return secs.map((s) => ctx.map.filter((x, i) => !i || x[0] <= T[s.start].t + (s.gap ? 3 : 0.5)).pop()[1]);
    let sets = moodSets(),
      G = Genres[ctx.g],
      M = Object.keys(MoodAt).filter((m) => !["christmas", "cozyxmas", "halloween", "eerie"].includes(m)),
      endOf = (i) => (secs[i + 1] ? T[secs[i + 1].start].t : ctx.dur || T[secs[i].end].t + 6),
      em = secs.map((s, i) => {
        if (s.gap) return null;
        let f = Arc.feel(T, s, song, ctx.prof, endOf(i)),
          w = Math.max(0.35, Math.min(1.7, f.dur / 13));
        s.feel = [f.E, f.V];
        return M.map((m) => {
          let share = f.words.filter((x) => inSet(sets[m], x)).length / Math.sqrt(f.n + 3),
            at = MoodAt[m],
            far = 1.7 * (at[0] - f.E) ** 2 + 1.35 * (at[1] - f.V) ** 2;
          return (
            w *
            (Math.min(1.5, share * 1.35) +
              (m === song ? 0.72 : moodFamily(m) === moodFamily(song) ? 0.24 : 0) +
              (G ? (G.mood[m] || 0) * 0.75 : 0) -
              far * 2.5)
          );
        });
      });
    for (let cost = 1.05; ; cost *= 1.35) {
      let best = M.map(() => 0),
        back = [];
      secs.forEach((s, i) => {
        let e = em[i],
          top = best.reduce((a, v, k) => (v > best[a] ? k : a), 0),
          nx = [],
          bk = [];
        M.forEach((m, k) => {
          let near = moodFamily(M[top]) === moodFamily(m) ? cost * 0.7 : cost,
            jump = best[top] - (i ? near : 0),
            stay = best[k];
          (jump > stay ? ((nx[k] = jump), (bk[k] = top)) : ((nx[k] = stay), (bk[k] = k)), e && (nx[k] += e[k]));
        });
        ((best = nx), back.push(bk));
      });
      let k = best.reduce((a, v, j) => (v > best[a] ? j : a), 0),
        path = [];
      for (let i = secs.length - 1; i >= 0; i--) ((path[i] = M[k]), (k = back[i][k]));
      // a quiet stretch already belongs to what comes after it
      for (let i = secs.length - 2; i >= 0; i--) if (secs[i].gap) path[i] = path[i + 1];
      let turns = path.filter((m, i) => i && m !== path[i - 1]).length;
      if (turns > 5 && cost <= 9) continue;
      // what was heard counts more than what the words say
      (ctx.turns || []).forEach(([t, m], i, l) => {
        let end = (l[i + 1] || [1e9])[0];
        m in MoodAt && secs.forEach((s, j) => T[s.start].t >= t - 4 && T[s.start].t < end - 4 && (path[j] = m));
      });
      return path;
    }
  },
  // which mood lies nearest to a point of energy and brightness
  nearest(E, V, song, g, not) {
    let G = Genres[g],
      best = song,
      top = -9;
    for (let m in MoodAt) {
      if (["christmas", "cozyxmas", "halloween", "eerie"].includes(m) || (not || []).includes(m)) continue;
      let s =
        -(1.7 * (MoodAt[m][0] - E) ** 2 + 1.2 * (MoodAt[m][1] - V) ** 2) * 2.6 +
        (G ? (G.mood[m] || 0) * 0.5 : 0) +
        (moodFamily(m) === moodFamily(song) ? 0.08 : 0);
      s > top && ((top = s), (best = m));
    }
    return best;
  },
};
// Listens along. Notices when a song turns (a beat switch, a quiet dark middle part) and remembers its shape,
// so that the next time the show changes exactly where the song does.
var Ear = {
  key: "",
  b: {},
  cur: null,
  last: 0,
  peak: 0.02,
  reset(key) {
    Ear.flush();
    Object.assign(Ear, {
      key,
      b: {},
      cur: null,
      quick: null,
      slow: null,
      since: 0,
      dev: 0,
      turnAt: 0,
      over: null,
      prev: null,
      peak: 0.02,
      known: !!Arc.load(key),
      turns: Arc.turns(key),
      done: null,
    });
  },
  flush() {
    if (Ear.key && Object.keys(Ear.b).length > 20) {
      let old = Arc.load(Ear.key) || {};
      Arc.save(Ear.key, Object.assign(old, Ear.b));
    }
    Ear.b = {};
  },
  // x: { now, pos, au, playing, mood, next: seconds to the next planned change, song, g }
  tick(x) {
    let a = x.au;
    // the second time the turn comes on the spot
    if (Ear.known && x.playing && !x.fixed) {
      let t = Ear.turns.find((q) => x.pos >= q[0] && x.pos < q[0] + 1.5);
      if (t && t !== Ear.done) return ((Ear.done = t), t[1] === x.mood || !(t[1] in MoodAt) ? null : t[1]);
    }
    if (!a || !a.on || !x.playing || !a.raw || a.raw.length < 28 || x.now - Ear.last < 90 || x.now - a.at > 700) return null;
    Ear.last = x.now;
    let r = a.raw,
      sum = 0,
      cen = 0,
      low = 0,
      fl = 0;
    for (let i = 0; i < 28; i++)
      ((sum += r[i]), (cen += r[i] * i), i < 7 && (low += r[i]), Ear.prev && (fl += Math.max(0, r[i] - Ear.prev[i])));
    ((Ear.prev = r.slice()), (Ear.peak = Math.max(Ear.peak * 0.9998, a.level)));
    if (sum < 0.5) return null;
    let f = [clamp01(Math.sqrt(a.level / Ear.peak)), clamp01((cen / sum - 5) / 12), clamp01((low / sum) * 2), clamp01(fl / 14)],
      k = Math.floor(x.pos / 2);
    // remember
    let c = Ear.cur;
    if (!c || c.k !== k) {
      if (c && c.n > 5) Ear.b[c.k] = c.s.map((v) => Math.round((v / c.n) * 99));
      Ear.cur = c = { k, n: 0, s: [0, 0, 0, 0] };
    }
    (c.n++, f.forEach((v, i) => (c.s[i] += v)));
    // compare the last seconds with everything since the last change
    if (!Ear.quick) ((Ear.quick = f.slice()), (Ear.slow = f.slice()), (Ear.since = x.now));
    let run = Math.min(1, 0.09 / Math.max(6, (x.now - Ear.since) / 1e3));
    f.forEach((v, i) => ((Ear.quick[i] += (v - Ear.quick[i]) * 0.03), (Ear.slow[i] += (v - Ear.slow[i]) * run)));
    if (Ear.known || x.now - Ear.since < 14e3) return null;
    let dE = (Ear.quick[0] - Ear.slow[0]) * 1.5 + (Ear.quick[3] - Ear.slow[3]) * 0.9,
      dV = (Ear.quick[1] - Ear.slow[1]) * 1.5 - (Ear.quick[2] - Ear.slow[2]) * 0.5,
      fe = Ears.key() === (window.__lyr || {}).sKey ? Ears.feel(x.pos) : null,
      fa = fe && Ears.feel();
    if (fa && fe.n > 2)
      ((dE += Math.max(-0.2, Math.min(0.2, (fe.hard - fa.hard) * 0.11))), (dV += Math.max(-0.2, Math.min(0.2, (fe.up - fa.up) * 0.12))));
    let big = Math.abs(dE) > 0.3 || Math.abs(dV) > 0.24;
    Ear.dev = big ? Ear.dev + 1 : Math.max(0, Ear.dev - 2);
    if (Ear.dev < 26 || x.next < 7) return null;
    let at = MoodAt[x.mood] || MoodAt.chill,
      m = Arc.nearest(clamp01(at[0] + dE * 1.1), clamp01(at[1] + dV * 1.3), x.song, x.g, [x.mood]);
    ((Ear.dev = 0), (Ear.since = x.now), (Ear.slow = Ear.quick.slice()));
    if (moodFamily(m) === moodFamily(x.mood) && Math.abs(MoodAt[m][0] - at[0]) < 0.2) return null;
    // (it takes about three seconds to be sure)
    Arc.addTurn(Ear.key, Math.max(0, x.pos - 3.2), m);
    return m;
  },
};
