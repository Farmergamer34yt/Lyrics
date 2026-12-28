// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Finds the beat and the notes in the sound
// ---- the beat and the notes of a song, from the rows the listener writes about it (tuneRows and voiceRows in lyricsync.c)
const BEAT = (() => {
  const H = 256 / 22050, // seconds per row
    W = 9,
    V = 5,
    clamp = (v, a, b) => Math.min(b, Math.max(a, v)),
    med = (a) => (a.length ? a.slice().sort((x, y) => x - y)[a.length >> 1] : 0);
  // a song's tune: n rows, what is known of them, and what the voice does
  const fresh = (dur) => {
    const n = Math.floor(dur / H) + 200;
    return {
      n,
      dur,
      row: new Uint8Array(n * W).fill(33),
      heard: new Uint8Array(n),
      voice: new Uint8Array(n * V).fill(33),
      sung: new Uint8Array(n),
      rev: 0,
    };
  };
  // the listener's answer: "t <row> <letters>" for the band, "v <row> <letters>" for the voice
  const feed = (tn, out) => {
    let got = 0;
    String(out)
      .split("\n")
      .forEach((l) => {
        const m = /^([tv]) (\d+) (.+)$/.exec(l);
        if (!m) return;
        const w = m[1] === "t" ? W : V,
          to = m[1] === "t" ? tn.row : tn.voice,
          on = m[1] === "t" ? tn.heard : tn.sung,
          a = +m[2],
          s = m[3],
          k = Math.min(Math.floor(s.length / w), tn.n - a);
        for (let i = 0; i < k * w; i++) to[a * w + i] = s.charCodeAt(i);
        for (let i = 0; i < k; i++) on[a + i] = 1;
        got += k;
      });
    got && tn.rev++;
    return got;
  };
  // one column as a curve that reaches about 1 at the strong hits of this song
  const curve = (tn, c, voice) => {
    const o = new Float32Array(tn.n),
      w = voice ? V : W,
      src = voice ? tn.voice : tn.row,
      on = voice ? tn.sung : tn.heard,
      pk = [];
    for (let i = 0; i < tn.n; i++) o[i] = on[i] ? src[i * w + c] - 33 : 0;
    for (let i = 2; i < tn.n - 2; i++)
      o[i] > 3 && o[i] >= o[i - 1] && o[i] > o[i + 1] && o[i] >= o[i - 2] && o[i] >= o[i + 2] && pk.push(o[i]);
    if (pk.length < 4) return o;
    pk.sort((a, b) => b - a);
    const k = Math.max(3, Math.floor(pk.length * 0.15));
    let top = 0;
    for (let i = 0; i < k; i++) top += pk[i] / k;
    top = Math.max(top, 8);
    for (let i = 0; i < tn.n; i++) o[i] /= top;
    return o;
  };
  const curves = (tn) => {
    if (tn.cv && tn.cv.rev === tn.rev) return tn.cv;
    const c = {
      rev: tn.rev,
      kick: curve(tn, 0),
      snare: curve(tn, 1),
      hat: curve(tn, 2),
      bass: curve(tn, 3),
      lead: curve(tn, 5),
      all: curve(tn, 8),
      voice: curve(tn, 0, 1),
      lead2: curve(tn, 3, 1),
    };
    const p = (c.pulse = new Float32Array(tn.n));
    // (bass notes show up about two rows late)
    for (let i = 0; i < tn.n; i++)
      p[i] = c.kick[i] + c.snare[i] + 0.35 * c.hat[i] + 0.4 * (c.bass[i + 2] || 0) + 0.35 * c.lead[i] + 0.8 * c.all[i];
    return (tn.cv = c);
  };
  const at = (x, p) => {
    const i = Math.floor(p),
      f = p - i;
    return i < 0 || i + 1 >= x.length ? 0 : x[i] * (1 - f) + x[i + 1] * f;
  };
  // how fast: how alike the song is to itself one beat, two beats and four beats later
  const tempo = (p, a, b, near) => {
    const n = b - a,
      hi = 4 * 90;
    let m = 0;
    for (let i = a; i < b; i++) m += p[i] / n;
    const ac = new Float32Array(hi + 2);
    for (let l = 1; l <= hi && l < n * 0.7; l++) {
      let s = 0;
      for (let i = a; i + l < b; i++) s += (p[i] - m) * (p[i + l] - m);
      ac[l] = s / (n - l);
    }
    const z = ac.slice(20).reduce((x, y) => Math.max(x, y), 1e-9);
    let best = 0,
      top = -1e9;
    for (let bpm = 70; bpm <= 180; bpm *= 1.004) {
      const l = 60 / bpm / H;
      let s = 0,
        w = 0;
      for (const [k, g] of [
        [0.5, 0.5],
        [1, 1],
        [2, 0.9],
        [4, 0.8],
      ])
        if (l * k < n * 0.65) ((s += g * at(ac, l * k)), (w += g));
      s = s / w / z - 0.25 * Math.log2(bpm / 118) ** 2;
      near && (s += 0.25 * Math.exp(-((Math.log2(bpm / near) / 0.02) ** 2)));
      if (s > top) ((top = s), (best = bpm));
    }
    return { bpm: best, r: top };
  };
  // the beats themselves: the chain of strong moments that keeps the pace best (a row number for each)
  const chain = (p, a, b, bpm) => {
    const T = 60 / bpm / H,
      n = b - a,
      c = new Float32Array(n),
      from = new Int32Array(n).fill(-1),
      lo = Math.round(T * 0.55),
      hi = Math.round(T * 1.8),
      pen = new Float32Array(hi + 1);
    for (let l = lo; l <= hi; l++) pen[l] = 7 * Math.log2(l / T) ** 2 * 4;
    for (let i = 0; i < n; i++) {
      let v = 0,
        f = -1;
      for (let l = lo; l <= hi && l <= i; l++) {
        const s = c[i - l] - pen[l];
        if (s > v) ((v = s), (f = i - l));
      }
      c[i] = p[a + i] * 0.6 + 0.2 * (p[a + i - 1] || 0) + 0.2 * (p[a + i + 1] || 0) + v;
      from[i] = f;
    }
    let e = n - 1;
    for (let i = Math.max(0, n - hi); i < n; i++) if (c[i] > c[e]) e = i;
    const o = [];
    for (; e >= 0; e = from[e]) o.push(a + e);
    return o.reverse();
  };
  // most songs keep one exact pace: find it to a hundredth of a beat over the whole stretch
  const comb = (p, a, b, T0, ph0, span) => {
    let best = { s: -1 };
    const n = Math.floor((b - a) / T0),
      score = (T, ph) => {
        let s = 0,
          k = 0;
        for (let x = ph; x < b; x += T) if (x >= a) ((s += at(p, x)), k++);
        return k ? s / k : 0;
      };
    let w = span,
      T = T0,
      ph = ph0;
    for (let q = 0; q < 4; q++) {
      const dT = (w * T0) / Math.max(4, n), // so that the last beat moves by w beats
        dp = w * T0;
      let b0 = { s: -1 };
      for (let i = -8; i <= 8; i++)
        for (let j = -8; j <= 8; j++) {
          const t = T + (dT * i) / 8,
            // turn around the middle of the stretch
            y = ph + (dp * j) / 8 - ((dT * i) / 8) * (n / 2),
            s = score(t, y);
          s > b0.s && (b0 = { s, T: t, ph: y });
        }
      if (b0.s > best.s) best = b0;
      ((T = best.T), (ph = best.ph), (w /= 4));
    }
    return best;
  };
  // the grid: beat(k) and where(t), good for any time; k = 0 mod 4 is the first beat of a bar
  const grid = (tn, a = 0, b = 1e9, prev) => {
    const cv = curves(tn),
      p = cv.pulse;
    a = clamp(Math.floor(a / H), 0, tn.n);
    b = clamp(Math.ceil(b / H), 0, tn.n);
    for (; a < b && !tn.heard[a];) a++;
    for (; b > a && !tn.heard[b - 1];) b--;
    if (b - a < 4 / H) return prev || null;
    const { bpm, r } = tempo(p, a, b, prev && prev.bpm),
      bt = chain(p, a, b, bpm);
    if (bt.length < 6) return prev || null;
    // one steady pace through all of them?
    const T0 = med(bt.slice(1).map((x, i) => x - bt[i])),
      n = bt.length;
    let ks = [0];
    for (let i = 1; i < n; i++) ks.push(ks[i - 1] + Math.max(1, Math.round((bt[i] - bt[i - 1]) / T0)));
    const line = (ix) => {
      let sx = 0,
        sy = 0,
        xx = 0,
        xy = 0;
      ix.forEach((i) => ((sx += ks[i]), (sy += bt[i])));
      ((sx /= ix.length), (sy /= ix.length));
      ix.forEach((i) => ((xx += (ks[i] - sx) ** 2), (xy += (ks[i] - sx) * (bt[i] - sy))));
      const T = xx ? xy / xx : T0;
      return { T, ph: sy - T * sx };
    };
    let all = bt.map((_, i) => i),
      L = line(all);
    for (let q = 0; q < 3; q++) {
      const keep = all.filter((i) => Math.abs(bt[i] - L.ph - L.T * ks[i]) < Math.max(3, T0 * 0.12));
      if (keep.length < n * 0.4) break;
      L = line(keep);
    }
    const off = bt.map((x, i) => Math.abs(x - L.ph - L.T * ks[i])),
      steady = off.filter((x) => x < 3.5).length / n > 0.72 && Math.abs(L.T / T0 - 1) < 0.03;
    let beat, where, T;
    if (steady) {
      const c = comb(p, a, b, L.T, L.ph, 0.12);
      T = c.T;
      beat = (k) => (c.ph + k * T) * H;
      where = (t) => (t / H - c.ph) / T;
    } else {
      // it breathes: each beat from a line through its neighbours; beyond the ends the pace goes on
      const K = [],
        X = [];
      bt.forEach((_, i) => {
        const ix = [];
        for (let j = Math.max(0, i - 5); j <= Math.min(n - 1, i + 5); j++) ix.push(j);
        const l = line(ix);
        (K.push(ks[i]), X.push(l.ph + l.T * ks[i]));
      });
      const s = line(all.slice(0, 9)),
        e = line(all.slice(-9)),
        find = (A, v) => {
          let i = 0,
            j = A.length - 1;
          for (; j - i > 1;) {
            const m = (i + j) >> 1;
            A[m] <= v ? (i = m) : (j = m);
          }
          return i;
        };
      T = T0;
      beat = (k) => {
        if (k <= K[0]) return (X[0] + (k - K[0]) * s.T) * H;
        if (k >= K[n - 1]) return (X[n - 1] + (k - K[n - 1]) * e.T) * H;
        const i = find(K, k);
        return (X[i] + ((k - K[i]) / (K[i + 1] - K[i])) * (X[i + 1] - X[i])) * H;
      };
      where = (t) => {
        const x = t / H;
        if (x <= X[0]) return K[0] + (x - X[0]) / s.T;
        if (x >= X[n - 1]) return K[n - 1] + (x - X[n - 1]) / e.T;
        const i = find(X, x);
        return K[i] + ((x - X[i]) / Math.max(1e-6, X[i + 1] - X[i])) * (K[i + 1] - K[i]);
      };
    }
    // on the beat or between the beats? Snares and claps are nearly always on it
    {
      const f0 = beat,
        g0 = where,
        k0 = Math.ceil(where(a * H)),
        k1 = Math.floor(where(b * H)) - 1;
      let on = 0,
        no = 0;
      for (let k = k0; k <= k1; k++)
        for (const h of [0, 0.5]) {
          const x = Math.round(f0(k + h) / H);
          let sn = 0,
            ki = 0,
            le = 0;
          for (let i = x - 3; i <= x + 3; i++)
            ((sn = Math.max(sn, cv.snare[i] || 0)), (ki = Math.max(ki, cv.kick[i] || 0)), (le = Math.max(le, cv.lead[i] || 0)));
          const v = sn * 1.7 + ki + le * 0.4;
          h ? (no += v) : (on += v);
        }
      if (no > on * 1.04) ((beat = (k) => f0(k + 0.5)), (where = (t) => g0(t) - 0.5));
    }
    // where the bar starts: the kick and new bass and lead notes like the one, the snare the two and the four
    const k0 = Math.ceil(where(a * H)),
      k1 = Math.floor(where(b * H)),
      sc = [0, 0, 0, 0],
      top = (c, x, r) => {
        let v = 0;
        for (let i = Math.round(x) - r; i <= Math.round(x) + r; i++) v = Math.max(v, c[i] || 0);
        return v;
      };
    for (let k = k0; k <= k1; k++) {
      const x = beat(k) / H,
        m = ((k % 4) + 4) % 4,
        one = top(cv.kick, x, 3) * 0.7 + top(cv.bass, x + 2, 3) * 0.7 + top(cv.lead, x, 3) * 0.5 + top(cv.all, x, 3) * 0.3,
        sn = top(cv.snare, x, 3);
      ((sc[m] += one),
        (sc[(m + 3) % 4] += sn * 0.9 - one * 0.4),
        (sc[(m + 1) % 4] += sn * 0.9 - one * 0.4),
        (sc[(m + 2) % 4] += one * 0.2));
    }
    let d = sc.indexOf(Math.max(...sc));
    const g = {
      bpm: 60 / (T * H),
      T: T * H,
      steady,
      r,
      beat: (k) => beat(k + d),
      where: (t) => where(t) - d,
      a: a * H,
      b: b * H,
    };
    // keep the count of the grid from before, so that bars do not jump while the song is being learned
    if (prev && Math.abs(prev.T / g.T - 1) < 0.03) {
      const t = (Math.max(prev.a, g.a) + Math.min(prev.b, g.b)) / 2,
        s = Math.round(g.where(prev.beat(Math.round(prev.where(t)))) - Math.round(prev.where(t))),
        b0 = g.beat,
        w0 = g.where,
        sure = Math.max(...sc) > 1.12 * (sc[(((d + s) % 4) + 4) % 4] || 1);
      // (whole bars always; the first beat only when it is clearly somewhere else)
      const q = sure ? Math.round(s / 4) * 4 : s;
      g.beat = (k) => b0(k + q);
      g.where = (x) => w0(x) - q;
    }
    return g;
  };
  // every moment something comes in between two times: { t, k, s, h, b, l, v: how hard; bn, ln, vn: the notes }
  const hits = (tn, a, b) => {
    const c = curves(tn),
      i0 = Math.max(3, Math.floor(a / H)),
      i1 = Math.min(tn.n - 4, Math.ceil(b / H)),
      o = [],
      peak = (x, k, min, late, note, col, src, w) => {
        for (let i = i0, was = -9; i < i1; i++) {
          const v = x[i];
          if (v < min || v < x[i - 1] || v <= x[i + 1] || v < x[i - 2] || v < x[i + 2] || v < x[i - 3] || v < x[i + 3] || i - was < 5)
            continue;
          // it has to stand out from what is around it
          let m = 0;
          for (let j = i - 12; j <= i + 12; j++) m += (x[j] || 0) / 25;
          if (v < m * 1.5 + 0.05) continue;
          was = i;
          const z = (x[i - 1] - x[i + 1]) / (2 * (x[i - 1] - 2 * v + x[i + 1]) - 1e-9),
            e = { t: (i + clamp(z, -0.5, 0.5) - late) * H };
          e[k] = Math.min(1.5, v);
          if (note) {
            const q = [];
            for (let j = i + 2; j < i + 9; j++) src[j * w + col] > 33 && q.push(src[j * w + col] - 33);
            e[note] = q.length > 2 ? med(q) : 0;
          }
          o.push(e);
        }
      };
    peak(c.kick, "k", 0.42, 0, "");
    peak(c.snare, "s", 0.5, 0, "");
    peak(c.hat, "h", 0.42, 0, "");
    peak(c.bass, "b", 0.42, 1.7, "bn", 4, tn.row, W);
    // the lead without the voice in it where that is known
    let sung = 0;
    for (let i = i0; i < i1; i++) sung += tn.sung[i];
    sung > (i1 - i0) * 0.6 ? peak(c.lead2, "l", 0.4, 0, "ln", 4, tn.voice, V) : peak(c.lead, "l", 0.4, 0, "ln", 6, tn.row, W);
    peak(c.voice, "v", 0.4, 0, "vn", 1, tn.voice, V);
    o.sort((x, y) => x.t - y.t);
    // what comes in together is one moment, at the time of its sharpest part
    const r = [],
      sharp = (e) => (e.h ? 4 : 0) + (e.s ? 3 : 0) + (e.k ? 2 : 0) + (e.l || e.v ? 1 : 0);
    o.forEach((e) => {
      const p = r[r.length - 1];
      if (p && e.t - p.t0 < 0.038) {
        sharp(e) > p.sh && ((p.t = e.t), (p.sh = sharp(e)));
        for (const k in e) k !== "t" && (p[k] = Math.max(p[k] || 0, e[k]));
      } else r.push(Object.assign({ t0: e.t, sh: sharp(e) }, e));
    });
    return r;
  };
  // What comes next, on a first listen: songs are built from loops, so the bar that is most like the last two says how it goes on.
  // From what was heard up to `now`: the moments expected between two times, each with how likely it is (p).
  const KIND = ["k", "s", "h", "b", "l"];
  const expect = (tn, g, now, from, to, old) => {
    const E = old || hits(tn, Math.max(0, now - 75), now),
      X = E.map((e) => g.where(e.t)),
      x1 = g.where(now),
      find = (x) => {
        // the moment nearest to beat x
        let i = 0,
          j = X.length - 1;
        for (; j - i > 1;) {
          const m = (i + j) >> 1;
          X[m] <= x ? (i = m) : (j = m);
        }
        const q = Math.abs(X[i] - x) <= Math.abs(X[j] - x) ? i : j;
        return Math.abs(X[q] - x) * g.T < 0.045 ? q : -1;
      },
      str = (e) => Math.max(e.k || 0, e.s || 0, 0.6 * (e.h || 0), 0.8 * (e.b || 0), 0.8 * (e.l || 0)),
      like = (L, w) => {
        // how well the last w beats repeat the ones L beats before them
        let hit = 0,
          all = 0;
        for (let i = X.length - 1; i >= 0 && X[i] > x1 - w; i--) {
          const v = str(E[i]),
            j = find(X[i] - L);
          all += v;
          if (j >= 0) {
            let a = 0,
              b = 0;
            KIND.forEach((k) => ((a += Math.min(E[i][k] || 0, E[j][k] || 0)), (b += Math.max(E[i][k] || 0, E[j][k] || 0))));
            hit += v * (0.4 + (0.6 * a) / (b || 1));
          }
        }
        return all ? hit / all : 0;
      };
    if (X.length < 8) return [];
    const have = x1 - X[0],
      way = [];
    for (const L of [2, 4, 8, 16, 32, 64])
      if (have > L + 4) way.push({ L, v: like(L, Math.min(8, have - L)) * (L < 4 ? 0.8 : L < 8 ? 0.94 : 1) });
    way.sort((a, b) => b.v - a.v);
    const use = way.slice(0, 3).filter((w) => w.v > way[0].v * 0.8),
      out = [];
    if (!use.length) return [];
    const a = g.where(from),
      b = g.where(to),
      sum = use.reduce((s, w) => s + w.v ** 3, 0);
    use.forEach((w, q) => {
      // step back by whole loops until it is something that was heard
      for (let c = 1; c <= 8; c++) {
        const lo = Math.max(a, x1 + (c - 1) * w.L),
          hi = Math.min(b, x1 + c * w.L);
        if (lo >= hi) continue;
        E.forEach((e, i) => {
          const x = X[i] + c * w.L;
          if (x <= lo || x > hi) return;
          const near = out.find((o) => Math.abs(o.x - x) * g.T < 0.045),
            p = (w.v ** 3 / sum) * Math.min(1, w.v * 1.15);
          if (near) near.p += p;
          else out.push(Object.assign({}, e, { x, t: g.beat(0), p, q }));
        });
      }
    });
    out.forEach((o) => {
      const k = Math.floor(o.x),
        f = o.x - k;
      o.t = g.beat(k) * (1 - f) + g.beat(k + 1) * f;
    });
    return out.sort((x, y) => x.t - y.t);
  };
  return { H, fresh, feed, curves, tempo, grid, hits, expect };
})();
