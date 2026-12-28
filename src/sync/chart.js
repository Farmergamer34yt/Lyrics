// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Turns the heard sound into notes for the games
// ---- from the moments of a song (words, drums, bass, lead) to notes on five lanes
const CHART = (() => {
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v)),
    LV = [
      // gap: seconds between notes; many: most notes in two seconds; sub: how fine a part of the beat counts; two: how often a strong beat gets two
      // lanes; min: how much a moment has to matter; punch, on: how hard and on which part of the beat a hit has to be for two lanes. For quick notes,
      // the first pace in `calm` that they are closer than says how many may follow each other and how many lanes they may jump. Expert+ has no limits
      { name: "Easy", gap: 0.42, many: 3.4, sub: 1, two: 0, hold: 0.8, jump: 1, min: 0.62, punch: 0.85, on: 1 },
      { name: "Medium", gap: 0.27, many: 5.5, sub: 2, two: 0.12, hold: 0.6, jump: 2, min: 0.5, punch: 0.85, on: 1 },
      { name: "Hard", gap: 0.17, many: 9, sub: 4, two: 0.55, hold: 0.5, jump: 3, min: 0.36, punch: 0.85, on: 1 },
      {
        name: "Expert",
        gap: 0.118,
        many: 10.5,
        sub: 4,
        two: 0.66,
        hold: 0.48,
        jump: 3,
        min: 0.31,
        punch: 0.8,
        on: 1,
        calm: [
          [0.158, 4, 1],
          [0.2, 8, 2],
        ],
      },
      { name: "Expert+", gap: 0.105, many: 13, sub: 4, two: 0.75, hold: 0.45, jump: 4, min: 0.26, punch: 0.75, on: 2 },
    ],
    PARTS = ["Mix", "Vocals", "Drums", "Bass", "Lead"],
    rnd = (s) => {
      // the same song always gets the same notes
      let h = 2166136261;
      for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
      h ^= h >>> 15;
      h = Math.imul(h, 2246822507);
      h ^= h >>> 13;
      return (h >>> 0) / 4294967296;
    },
    low = (s) => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
  // words and sounds that belong together become one moment
  // words: [{ a, b, s, ln, i }], ev: from BEAT.hits or BEAT.expect, g: the grid (or nothing yet), sure: these sounds were really heard
  const moments = (words, ev, g, from, to, sure) => {
    const o = ev.filter((e) => e.t >= from && e.t < to).map((e) => Object.assign({}, e)),
      snap = (t, r) => {
        if (!g) return t;
        const x = g.where(t) * 4,
          q = Math.round(x),
          k = Math.floor(q / 4),
          f = q / 4 - k,
          z = g.beat(k) * (1 - f) + g.beat(k + 1) * f;
        return Math.abs(z - t) < r ? z : t;
      };
    words.forEach((w) => {
      if (w.a < from || w.a >= to) return;
      // the sound that starts this word: the voice itself, or else a hit it is sung on
      let e = null,
        best = 1e9;
      o.forEach((q) => {
        if (q.w) return;
        const d = Math.abs(q.t - w.a),
          c = d - (sure ? (q.v ? 0.03 : 0) : 0);
        if (d < (sure ? (q.v ? 0.075 : 0.05) : 0.07) && c < best) ((best = c), (e = q));
      });
      if (!e) o.push((e = { t: snap(w.a, 0.055) }));
      e.w = w;
    });
    o.sort((a, b) => a.t - b.t);
    o.forEach((e) => {
      e.x = g ? g.where(e.t) : e.t * 2;
      const f = e.x - Math.floor(e.x + 0.02),
        near = (v) => Math.abs(f - v) < 0.07;
      e.m = near(0) ? (((Math.round(e.x) % 4) + 4) % 4 === 0 ? 1.25 : 1.1) : near(0.5) ? 0.92 : near(0.25) || near(0.75) ? 0.74 : 0.7; // how much this place in the bar weighs
      e.sub = near(0) ? 1 : near(0.5) ? 2 : 4;
    });
    return o;
  };
  // how much a moment asks for a note in this part
  const wants = (e, part, busy) => {
    const w = e.w ? 1 : 0,
      k = e.k || 0,
      s = e.s || 0,
      h = e.h || 0,
      b = e.b || 0,
      l = e.l || 0,
      v = e.v || 0;
    switch (PARTS[part]) {
      case "Vocals":
        return w ? 1.2 : busy && v > 0.55 ? 0.62 * v : 0;
      case "Drums":
        return Math.max(k, 1.05 * s, 0.62 * h);
      case "Bass":
        return b ? 0.5 + 0.6 * b : 0;
      case "Lead":
        return l ? 0.5 + 0.6 * l : 0;
    }
    // the mix: the words while somebody sings, with the drums under them; the band when nobody does
    return Math.max(
      w * 1.25,
      (busy ? 0.55 : 0.95) * Math.max(k, 1.05 * s),
      (busy ? 0.3 : 0.9) * l,
      (busy ? 0.25 : 0.7) * b,
      (busy ? 0.15 : 0.45) * h,
      busy ? 0.45 * v : 0,
    );
  };
  const start = (o) =>
    Object.assign(
      {
        part: 0,
        level: 1,
        key: "",
        notes: [],
        to: 0,
        lane: 2,
        pitch: 0,
        same: 0,
        bars: {},
        lines: {},
        id: 0,
        od: { id: 0, next: 6 },
        free: [0, 0, 0, 0, 0],
      },
      o,
    );
  // goes on with the notes up to `to`; busy(t): is somebody singing around then? tail(e, part): how long the note of this moment is held
  const extend = (c, mo, g, to, busy, tail) => {
    const L = LV[c.level],
      N = c.notes,
      from = c.to,
      cand = mo
        .filter((e) => e.t > from && e.t <= to)
        .map((e) => ({ e, v: wants(e, c.part, busy(e.t)) * e.m * (e.p ? 0.55 + 0.45 * Math.min(1, e.p) : 1) }));
    c.to = Math.max(c.to, to);
    const ok = cand
        .filter((q) => q.v > L.min && (q.e.w ? q.e.sub <= Math.max(2, L.sub) || c.level > 1 : q.e.sub <= L.sub))
        .sort((a, b) => b.v - a.v),
      got = [];
    // the strongest first, as long as there is room around it
    ok.forEach((q) => {
      const t = q.e.t;
      let n = 0;
      for (let i = N.length - 1; i >= 0 && N[i].t > t - 2; i--) {
        if (t - N[i].t < L.gap - 0.012) return;
        n++;
      }
      for (const p of got) {
        if (Math.abs(p.e.t - t) < L.gap - 0.012) return;
        if (Math.abs(p.e.t - t) < 1) n++;
      }
      if (n >= L.many) return;
      got.push(q);
    });
    got.sort((a, b) => a.e.t - b.e.t);
    (L.calm || []).forEach(([pace, run]) => {
      // a few quick notes, then room to breathe: of the ones that would be too many, the weakest goes
      const near = (a, b) => b - a < pace;
      let n = 1;
      for (let i = N.length - 1, t = got.length ? got[0].e.t : 0; i >= 0 && near(N[i].t, t); i--) N[i].t < t - 0.001 && (n++, (t = N[i].t));
      for (let i = 0; i < got.length; i++) {
        if (i) n = near(got[i - 1].e.t, got[i].e.t) ? n + 1 : 1;
        if (n <= run) continue;
        // (this one, or the one before it when that matters less)
        const z = i && got[i - 1].v < got[i].v ? i - 1 : i;
        got.splice(z, 1);
        n = z < i && !(z && near(got[z - 1].e.t, got[z].e.t)) ? 1 : run;
        i = z < i ? z : z - 1;
      }
    });
    const fresh = [];
    got.forEach(({ e }) => {
      const b = Math.floor(e.x / 4),
        sing = busy(e.t),
        kind =
          PARTS[c.part] === "Mix"
            ? e.w
              ? "Vocals"
              : (e.l || 0) > Math.max(e.k || 0, e.s || 0) * 1.1 && !sing
                ? "Lead"
                : (e.k || 0) + (e.s || 0) > 0.5
                  ? "Drums"
                  : e.b
                    ? "Bass"
                    : "Lead"
            : PARTS[c.part],
        note = kind === "Vocals" ? e.vn : kind === "Bass" ? e.bn : e.ln,
        flip = Math.floor(b / 8) & 1, // every eight bars the drums change hands
        prev = N[N.length - 1],
        quick = prev ? e.t - prev.t : 9,
        jump = ((L.calm || []).find((q) => quick < q[0]) || [0, 0, L.jump])[2];
      let lane;
      // a line that comes back is played the way it was the first time
      const lk = e.w && e.w.lk,
        mem = lk && c.lines[lk];
      if (mem && mem[e.w.i] != null) lane = mem[e.w.i];
      else if (kind === "Drums") {
        const s = e.s || 0,
          k = e.k || 0;
        // the kick on one hand, the snare on the other, each with two lanes to go between; the hats run through the middle
        const half = Math.floor((((e.x % 4) + 4) % 4) / 2),
          deep = (Math.floor(b / 2) + half) & 1;
        lane = s >= k && s > 0.45 ? 3 + deep : k > 0.4 ? 1 - deep : [2, 3, 2, 1][Math.round((e.x - Math.floor(e.x)) * 4) & 3];
        if (flip) lane = 4 - lane;
        if (prev && prev.lane === lane && quick < 0.7)
          lane = lane === 2 ? (e.x & 1 ? 3 : 1) : lane === 0 ? 1 : lane === 1 ? 0 : lane === 3 ? 4 : 3;
      } else {
        // up when the tune goes up, down when it goes down
        let d;
        if (note && c.pitch) {
          const q = note - c.pitch,
            a = Math.abs(q);
          d = a < 0.8 ? 0 : Math.sign(q) * (a < 3.2 ? 1 : a < 7.5 ? 2 : 3);
        } else
          d = [1, -1, 1, 2, -1, -2, 1, -1][
            Math.floor(rnd(c.key + (e.w ? low(e.w.s) + e.w.i : Math.round((((e.x % 16) + 16) % 16) * 4))) * 8)
          ];
        const phrase = !prev || quick > 1.1;
        if (phrase)
          lane =
            note && kind === "Vocals"
              ? clamp(Math.round((note - 14) / 4.5), 0, 4)
              : 1 + Math.floor(rnd(c.key + (lk || Math.round((((e.x % 32) + 32) % 32) * 4))) * 3);
        else {
          d = clamp(d, -jump, jump);
          if (!d && c.same >= (c.level > 1 ? 2 : 3)) d = c.lane > 2 ? -1 : 1;
          lane = c.lane + d;
          // turn around at the edges
          if (lane > 4) lane = Math.max(0, c.lane - Math.max(1, Math.abs(d) - 1));
          if (lane < 0) lane = Math.min(4, c.lane + Math.max(1, Math.abs(d) - 1));
        }
      }
      // no wild leaps in a quick run where the level says so
      if (L.calm && prev && quick < L.calm[0][0] && Math.abs(lane - prev.lane) > 2) lane = prev.lane + 2 * Math.sign(lane - prev.lane);
      // the same key twice in no time is no fun, and a held lane is taken
      for (let q = 0; q < 5 && ((prev && prev.lane === lane && quick < 0.15) || c.free[lane] > e.t - 0.09); q++)
        lane = (lane + (q & 1 ? 4 - q : q + 1)) % 5;
      if (c.free[lane] > e.t - 0.09) return;
      c.same = lane === c.lane ? c.same + 1 : 0;
      c.lane = lane;
      if (note) c.pitch = note;
      if (lk && !(mem && mem[e.w.i] != null)) (c.lines[lk] = c.lines[lk] || [])[e.w.i] = lane;
      // held notes
      let len = tail(e, kind) || 0;
      if (len < L.hold) len = 0;
      const n = { id: c.id++, t: e.t, lane, len, kind, s: e.w ? e.w.s : "", x: e.x };
      // strong beats take a second lane
      const punch = Math.max(e.k || 0, e.s || 0) + (e.w && e.w.punch ? 0.6 : 0),
        far =
          lane < 2
            ? lane + 2 + (rnd(c.key + "c" + (Math.round(e.x * 4) % 32)) > 0.5 ? 1 : 0)
            : lane > 2
              ? lane - 2 - (rnd(c.key + "c" + (Math.round(e.x * 4) % 32)) > 0.5 ? 1 : 0)
              : rnd(c.key + "m" + (Math.round(e.x) % 16)) > 0.5
                ? 4
                : 0;
      const pair = [n];
      if (
        L.two &&
        punch > L.punch &&
        e.sub <= L.on &&
        quick > L.gap * 1.5 &&
        rnd(c.key + "t" + ((((Math.round(e.x * 2) % 64) + 64) % 64) + (lk || ""))) <
          L.two * (kind === "Drums" ? 0.8 : e.sub === 1 ? 0.75 : 0.35) &&
        c.free[far] < e.t - 0.09
      )
        pair.push(Object.assign({}, n, { id: c.id++, lane: far, len: 0, s: "", pair: n.id }));
      pair.forEach((p) => (N.push(p), fresh.push(p), (c.free[p.lane] = p.t + p.len)));
    });
    // a hold ends before its own lane, and on the easy levels before any other note
    fresh.forEach((n) => {
      if (!n.len) return;
      const nx = N.find((q) => q.t > n.t + 0.02 && (c.level < 2 || q.lane === n.lane));
      if (nx) n.len = Math.min(n.len, nx.t - n.t - 0.12);
      if (n.len < 0.25) n.len = 0;
    });
    // glowing stretches fill the overdrive: about a bar, every seven or eight bars
    // (kept in seconds: the count of the beats can change while the song is being learned)
    const sec = (k) => (g ? g.beat(k) : k / 2) - 0.03;
    fresh.forEach((n) => {
      const bar = Math.floor(n.x / 4 + 0.01) * 4;
      if (c.od.id && n.t < c.od.end) return void ((n.od = c.od.id), c.od.n++);
      if (c.od.live) {
        // too few notes to be worth it
        c.od.live = !1;
        c.od.n < 4 && N.forEach((q) => q.od === c.od.id && delete q.od);
        c.od.id && c.od.n < 4 && (c.od.next = n.t + 2);
      }
      if (n.t >= c.od.next)
        ((c.od = {
          id: (c.od.last || 0) + 1,
          last: (c.od.last || 0) + 1,
          end: sec(bar + (n.x - bar < 1 ? 4 : 8)),
          next: sec(bar + 32),
          n: 1,
          live: !0,
        }),
          (n.od = c.od.id));
    });
    return fresh;
  };
  return { moments, start, extend, LV, PARTS, low, rnd };
})();
