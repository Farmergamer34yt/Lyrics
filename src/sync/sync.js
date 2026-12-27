// Auto sync: puts every word at the moment it is sung
const SYNC = (() => {
  const STORE = "lyr_sync",
    AUTO = "lyr_auto",
    DELAY = "lyr_delay",
    LEAD = 0.05, // a word has to be on its way in when it is sung
    hash = (s) => {
      let h = 7;
      for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
      return (h >>> 0).toString(36);
    },
    median = (a) => (a.length ? a.slice().sort((x, y) => x - y)[a.length >> 1] : 0),
    clamp = (v, a, b) => Math.min(b, Math.max(a, v)),
    mains = (t) => {
      const m = t.replace(/\(([^)]*)\)/g, " ").trim() || t.replace(/[()]/g, "");
      return m.split(/\s+/).filter(Boolean);
    };
  let all = null;
  const store = () => {
      if (!all)
        try {
          all = JSON.parse(localStorage.getItem(STORE) || "{}");
        } catch {
          all = {};
        }
      return all;
    },
    keep = (key, v) => {
      const a = store();
      delete a[key];
      v && (a[key] = v); // newest last
      const k = Object.keys(a);
      for (let n = k.length - 300; n > 0; n--) delete a[k[n - 1]];
      try {
        localStorage.setItem(STORE, JSON.stringify(a));
      } catch {
        k.slice(0, 60).forEach((q) => q !== key && delete a[q]);
        try {
          localStorage.setItem(STORE, JSON.stringify(a));
        } catch {}
      }
    };

  // ---- the lyrics on screen now, as they came (before any syncing)
  let cur = { key: "", h: "", lines: [], base: [], on: !1 };

  // ---- words that have not been sung yet: how long each one takes, judging by the lines this singer has sung already
  const SUNG = new Set([
      0, 1, 2, 6, 7, 8, 9, 12, 13, 19, 20, 21, 30, 31, 35, 37, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 56, 62, 63, 64, 73,
    ]), // the vowels
    sizes = (lines) =>
      reader.read(lines).lines.map((l) =>
        l
          .filter((w) => w.main)
          .map((w) => {
            const v = w.ids.filter((x) => SUNG.has(x)).length;
            return Math.max(1, v) + 0.25 * (w.ids.length - v) + 0.1;
          }),
      ),
    flat = (t) =>
      t
        .toLowerCase()
        .replace(/[^\p{L}\p{N}]+/gu, " ")
        .trim();
  const sizeOf = (o) => {
    const h = hash(o.map((l) => l.text).join("\n"));
    if (!cur.size || cur.size.h !== h) cur.size = { h, u: sizes(o.map((l) => l.text)) };
    return cur.size.u;
  };
  // lyrics without times: when does each line start, if these were heard ([line, second])? How long it takes from one line to the next is told by the
  // lines heard so far: one of about this length, not long ago, after one that took about as long. The same two lines in a row take the same time again
  const march = (o, at, end, to, sung = []) => {
    at = at.filter(([i]) => o[i].text);
    if (!at.length) return o.map((l) => l.t);
    const u = sizeOf(o),
      I = [],
      gap = [];
    o.forEach((l, i) => (l.text ? I.push(i) : (gap[I.length] = !0))); // (is there an empty line before it)
    const k0 = I.indexOf(at[0][0]),
      k1 = I.indexOf(at[at.length - 1][0]),
      Q = [],
      U = I.map((i) =>
        Math.max(
          1,
          u[i].reduce((a, b) => a + b, 0),
        ),
      ),
      F = I.map((i) => flat(o[i].text)),
      D = [];
    at.forEach(([i, q]) => (Q[I.indexOf(i)] = q));
    const iv = I.map((_, k) =>
        Q[k] != null && Q[k + 1] != null && Q[k + 1] - Q[k] > 0.3 && Q[k + 1] - Q[k] < 20 ? Q[k + 1] - Q[k] : null,
      ),
      some = iv.map((v, k) => (v == null ? -1 : k)).filter((k) => k >= 0),
      per = some.length ? median(some.map((k) => iv[k] / (4 + U[k]))) : 0.27;
    for (let k = 0; k + 1 < I.length; k++) {
      if (iv[k] != null) {
        D.push(iv[k]);
        continue;
      }
      const twin = some.filter((z) => F[z] === F[k] && F[z + 1] === F[k + 1]).sort((a, b) => Math.abs(a - k) - Math.abs(b - k))[0];
      if (twin != null) {
        D.push(iv[twin]);
        continue;
      }
      if (some.length < 3) {
        D.push(per * (4 + U[k]));
        continue;
      }
      const w = some
        .map((z) => [
          iv[z],
          Math.exp(
            -Math.abs(Math.log(U[k] / U[z])) / 0.3 -
              Math.abs(k - z) / 12 -
              (k && z && D[k - 1] && iv[z - 1] ? Math.abs(Math.log(D[k - 1] / iv[z - 1])) / 0.3 : 1.2),
          ) * (!gap[k + 1] === !gap[z + 1] ? 1 : 0.1),
        ])
        .sort((a, b) => a[0] - b[0]);
      let n = w.reduce((a, b) => a + b[1], 0) / 2,
        z = 0;
      for (; z < w.length - 1 && (n -= w[z][1]) > 0;) z++;
      D.push(w[z][0]);
    }
    // what was missed between two lines that were heard shares the time between them
    for (let a = k0; a < k1;) {
      let b = a + 1;
      for (; Q[b] == null;) b++;
      const all = D.slice(a, b).reduce((x, y) => x + y, 0);
      for (let k = a + 1, x = 0; k < b; k++) ((x += D[k - 1]), (Q[k] = Q[a] + ((Q[b] - Q[a]) * x) / all));
      a = b;
    }
    // what is still to come goes on at that pace; far ahead, all that is left has to fit into the rest of the song
    const rest = D.slice(k1),
      bend = (h) => clamp((h - 3) / 8, 0, 1),
      flex = rest.reduce((x, d, h) => x + d * bend(h), 0),
      g = flex > 1 ? clamp((end - Q[k1] - rest.reduce((x, d) => x + d, 0)) / flex, -0.6, 0.8) : 0;
    rest.forEach((d, h) => {
      let x = Q[k1 + h] + d * (1 + g * bend(h));
      if (to != null && Q[k1 + h] < to) {
        // there was a voice after the last word that was found: the line begins where it comes back in, or it has not begun yet
        const lo = Q[k1 + h] + 0.35 * d,
          a = sung.map((v) => v[0]).filter((v) => v > lo),
          c = a.slice().sort((p, q) => Math.abs(p - x) - Math.abs(q - x))[0];
        if (c != null && Math.abs(c - x) < Math.max(1, 0.4 * d)) x = c;
        else if (x < to - 0.8 && !sung.some((v) => v[0] < x + 0.8 && v[1] > x - 0.4)) x = a.find((v) => v > x) || to + 0.3;
      }
      Q[k1 + h + 1] = Math.min(x, Math.max(end + 4, Q[k1 + h] + 0.1));
    });
    const first = o.findIndex((l) => l.text),
      t = o.map((l) => l.t);
    return o.map((l, i) => {
      if (i < at[0][0])
        return at[0][1] - (t[at[0][0]] - t[i]) * clamp((at[0][1] - 0.4) / Math.max(1, t[at[0][0]] - t[first] + 0.01), 0.05, 1);
      const k = I.indexOf(i);
      if (k >= 0) return Q[k];
      const nx = I.findIndex((v) => v > i);
      return nx < 0 ? Q[I.length - 1] + 5 : Q[nx] - 0.35;
    });
  };
  const guesser = (o, hit, t) => {
    const u = sizeOf(o),
      gap = (i) => {
        let j = i + 1;
        for (; j < o.length && !o[j].text;) j++;
        return j < o.length ? Math.max(0.6, t[j] - t[i]) : 5;
      },
      known = [],
      same = {};
    hit.forEach((w, i) => {
      const n = w ? w.length / 2 : 0;
      if (n < 1 || u[i].length !== n || w.some((v) => v < 0)) return;
      const x = [0],
        y = [];
      for (let k = 0; k < n; k++) (x.push(x[k] + u[i][k]), y.push((w[k * 2] - w[0]) / 100));
      const e = (w[n * 2 - 1] - w[0]) / 100,
        U = x[n];
      if (e < 0.1 || e > 20) return;
      y.push(e);
      const k = { i, x, y, U, c: Math.min(8, gap(i)), r: e / U };
      known.push(k);
      (same[flat(o[i].text)] = same[flat(o[i].text)] || []).push(k);
    });
    const rate =
      known.length > 1 &&
      ((i) =>
        median(
          known
            .slice()
            .sort((a, b) => Math.abs(a.i - i) - Math.abs(b.i - i))
            .slice(0, 12)
            .map((k) => k.r),
        ));
    // when the words of line i start, counted from its first one, and when its last one ends
    return (i) => {
      const w = u[i],
        c = gap(i);
      if (!w || !w.length) return null;
      const x = [0];
      w.forEach((v, k) => x.push(x[k] + v));
      const U = x[w.length],
        again = same[flat(o[i].text)];
      // the same line again is sung the same way
      if (again) {
        const k = again.reduce((a, b) => (Math.abs(b.i - i) < Math.abs(a.i - i) ? b : a));
        return { at: k.y.slice(0, -1), end: k.y[w.length] };
      }
      const D = rate ? Math.min(c * 0.95, U * rate(i)) : c < 6 ? c * 0.88 : Math.min(c * 0.85, Math.max(4, o[i].text.length * 0.14)),
        y = x.map((v) => (v / U) * D);
      if (known.length) {
        // a line of about this length is probably sung in the same rhythm
        let k = null,
          d = 1e9;
        known.forEach((q) => {
          const z = 0.3 * Math.abs(q.U - U) + Math.abs(Math.min(c, 8) - q.c) + 0.02 * Math.abs(q.i - i);
          z < d && ((d = z), (k = q));
        });
        const m = Math.exp(-d / 2);
        x.forEach((v, n) => {
          let j = 1;
          for (; j < k.x.length - 1 && k.x[j] < v;) j++;
          const r =
            v > k.U
              ? k.y[k.y.length - 1] + (v - k.U) * k.r
              : k.y[j - 1] + ((k.y[j] - k.y[j - 1]) * (v - k.x[j - 1])) / (k.x[j] - k.x[j - 1]);
          y[n] = (1 - m) * y[n] + m * Math.min(r, c * 0.95);
        });
      }
      return { at: y.slice(0, -1), end: y[w.length] };
    };
  };

  // the found times go on the lines; lines that were not heard (yet) move along with their neighbours
  const place = (o, s, plain, dur, pins = {}) => {
    const n = o.length,
      x = plain ? null : s.x, // by how much the lines are off, as far as the listener can tell: [from this line on, seconds] ...
      t = o.map((l, i) => l.t + (x ? (x.filter((v) => v[0] <= i).pop() || x[0])[1] : 0)),
      hit = o.map((l, i) => {
        const g = mains(l.text);
        let w = s.w[i];
        // a line the user tapped by hand starts exactly there
        if (w && i in pins) {
          const d = Math.round(pins[i] * 100 + LEAD * 100 - w.find((v) => v >= 0));
          w = w.map((v) => (v < 0 ? v : Math.max(0, v + d)));
        }
        return l.text && w && w.length === g.length * 2 && w.some((v) => v >= 0) ? w : null;
      }),
      at = [];
    hit.forEach((w, i) => {
      if (!w) return void (i in pins && at.push([i, pins[i] + LEAD, !0]));
      const f = w.findIndex((v, j) => !(j & 1) && v >= 0);
      at.push([i, w[f] / 100, !f, f / 2]);
    });
    // (all that is known so far may be by how much the lines are off)
    if (!at.length && !x && (s.d == null || plain)) return o;
    // by how much the lines are off is what those say whose first word was heard
    const sure = at.filter((v) => v[2]).map(([i, q]) => [i, q - t[i]]),
      near = (i) =>
        median(
          sure
            .slice()
            .sort((a, b) => Math.abs(a[0] - i) - Math.abs(b[0] - i))
            .slice(0, 5)
            .map((v) => v[1]),
        );
    at.forEach((v) => {
      if (v[2]) return;
      // words that were missed at the start of a line: it starts just before the first word that was found, and where it should. The more words
      // are missing, the less the first says
      const [i, q, , f] = v,
        a = q - f * 0.22;
      if (plain || !(x || sure.length)) return void (v[1] = a);
      const b = t[i] + (sure.length ? near(i) : 0),
        k = (0.4 + 0.48 * f) ** -2;
      v[1] = clamp(Math.abs(a - b) < 1 ? (a * k + b) / (k + 1) : b, q - f * 0.8 - 1, q - f * 0.05);
    });
    const end = Math.max(20, (dur || 200) - 6),
      off = (sure.length ? sure : x ? [] : at.map(([i, q]) => [i, q - t[i]])).map((v) => v[1]),
      head = off.length ? median(off.slice(0, 5)) : x ? 0 : s.d,
      tail = off.length ? median(off.slice(-5)) : x ? 0 : s.d,
      [i0, t0] = at[0] || [n, 1e9],
      [i1, t1] = at[at.length - 1] || [-1, -1e9],
      mv = plain
        ? march(o, at, end, s.to, s.sung)
        : o.map((l, i) => {
            if (i === i0) return t0;
            if (i === i1) return t1;
            if (i < i0) return Math.min(t[i] + head, t0 - 0.05);
            if (i > i1) return Math.max(t[i] + tail, t1 + 0.05);
            const j = at.findIndex(([u]) => u >= i),
              [p1, q1] = at[j];
            if (p1 === i) return q1;
            const [p0, q0] = at[j - 1],
              f = (t[i] - t[p0]) / Math.max(0.01, t[p1] - t[p0]);
            return clamp(t[i] + (q0 - t[p0]) * (1 - f) + (q1 - t[p1]) * f, q0 + 0.05, Math.max(q0 + 0.05, q1 - 0.05));
          }),
      guess = guesser(o, hit, mv);
    const out = o.map((l, i) => {
      const w = hit[i],
        d = mv[i] - l.t;
      if (!w) {
        if (l.times || !l.text)
          return Object.assign({}, l, { t: mv[i], times: l.times ? l.times.map((v) => (v == null ? v : v + d)) : null });
        const g = guess(i);
        if (!g || g.at.length !== mains(l.text).length) return Object.assign({}, l, { t: mv[i] });
        return {
          t: mv[i],
          text: l.text,
          times: g.at.map((v) => mv[i] + v),
          ends: g.at.map(() => null),
          end: mv[i] + Math.max(g.end, g.at[g.at.length - 1] + 0.2),
          auto: !0,
        };
      }
      const a = [],
        e = [];
      for (let j = 0; j < w.length; j += 2) (a.push(w[j] < 0 ? null : w[j] / 100), e.push(w[j] < 0 ? null : w[j + 1] / 100));
      a[0] == null && (a[0] = mv[i]);
      // words that were missed share the time around them, the long ones more of it; those not sung yet go on at the pace of the line
      const u = sizeOf(o)[i] || [],
        len = (x, y) => u.slice(x, y).reduce((p, v) => p + v, 0) || (y - x) * 1.4,
        z1 = a.reduce((p, v, j) => (v == null ? p : j), 0),
        pace = z1 > 1 && a[z1] > a[0] ? clamp((a[z1] - a[0]) / len(0, z1), 0.1, 0.45) : 0.2;
      for (let j = 1; j < a.length; j++) {
        if (a[j] != null) continue;
        let q = j;
        for (; q < a.length && a[q] == null;) q++;
        const a0 = a[j - 1],
          r = q < a.length ? (a[q] - a0) / len(j - 1, q) : pace;
        for (let z = j; z < q; z++) a[z] = a0 + r * len(j - 1, z);
        j = q;
      }
      const last = a.length - 1;
      return {
        t: a[0],
        text: l.text,
        times: a,
        ends: e,
        end: e[last] == null ? a[last] + 0.35 : Math.max(e[last], a[last] + 0.2),
        auto: !0,
      };
    });
    for (let i = 0, p = 0, pe = 0; i < n; i++) {
      const l = out[i];
      if (!l.text) {
        // an empty line clears the screen: after the last word before it, and before the next line
        const nx = out.slice(i + 1).find((q) => q.text);
        l.t = clamp(l.t, pe + 0.2, nx ? Math.max(pe + 0.2, nx.t - 0.3) : 1e9);
      }
      if (l.t < p + 0.05) {
        const d = p + 0.05 - l.t;
        l.t += d;
        l.times && (l.times = l.times.map((v) => (v == null ? v : Math.max(v, l.t))));
        l.end && (l.end = Math.max(l.end, l.t + 0.2));
      }
      p = l.t;
      pe = l.end || l.t;
    }
    out.forEach((l) => {
      l.t = Math.max(0.02, l.t - LEAD);
      l.times && (l.times = l.times.map((v) => (v == null ? v : Math.max(0.02, v - LEAD))));
      l.end && (l.end = Math.max(l.t + 0.2, l.end - LEAD));
      l.ends && (l.ends = l.ends.map((v) => (v == null ? v : Math.max(0.02, v - LEAD))));
    });
    return out;
  };

  // lines set by hand on songs that come with times (plain lyrics keep theirs in lyr_lines): { "Artist - Track": { h, p: { line: second } } }
  const PINS = "lyr_pins",
    pinsOf = () => {
      try {
        return JSON.parse(localStorage.getItem(PINS) || "{}");
      } catch {
        return {};
      }
    };
  // called with the parsed lyrics every time they are laid out
  const fit = (text, o, dur, meta, pins) => {
    const key = meta.artist + " - " + meta.track,
      h = hash(text),
      fresh = cur.key !== key || cur.h !== h;
    if (fresh) cur = { key, h, on: !1 };
    Object.assign(cur, { dur, meta, plain: text.startsWith("PLAIN::"), lines: o.map((l) => l.text), base: o.map((l) => l.t) });
    const mine = pinsOf()[key];
    if (mine && mine.h === h && !cur.plain) pins = mine.p;
    const s = store()[key];
    cur.pins = Object.assign({}, pins);
    cur.on = !!s && s.h === h && !!s.w;
    cur.nudge = cur.on ? s.n || 0 : 0;
    const out = cur.on || (!cur.plain && Object.keys(cur.pins).length) ? place(o, cur.on ? s : { w: {} }, cur.plain, dur, cur.pins) : o;
    cur.now = out.map((l) => l.t);
    cur.out = out;
    fresh && setTimeout(() => arrive(key, h), 0);
    return out;
  };
  // "this line starts now": the line nearest to what is on goes exactly there (undo: takes the last one back)
  const pin = (pos, back, which) => {
    if (cur.plain || !cur.lines.length) return null;
    const a = pinsOf(),
      me = a[cur.key] && a[cur.key].h === cur.h ? a[cur.key] : { h: cur.h, p: {}, o: [] };
    let line = -1;
    if (back) {
      line = me.o.pop();
      if (line == null) return null;
      delete me.p[line];
    } else {
      // the next line that is due, or the one that has only just begun
      if (which != null) line = which;
      else cur.now.forEach((t, i) => cur.lines[i] && t > pos - 0.9 && line < 0 && (line = i));
      if (line < 0) return null;
      me.o = me.o.filter((x) => x !== line).concat(line);
      me.p[line] = Math.round(pos * 100) / 100;
    }
    delete a[cur.key];
    me.o.length && (a[cur.key] = me);
    const k = Object.keys(a);
    for (let n = k.length - 200; n > 0; n--) delete a[k[n - 1]];
    try {
      localStorage.setItem(PINS, JSON.stringify(a));
    } catch {}
    window.__retime && window.__retime();
    return { line: cur.lines[line], n: me.o.length };
  };

  // ---- turning lyrics into the job for the listener, and its answer back into times
  const isTimed = (c) => {
    const ts = c.base.filter((_, i) => c.lines[i]);
    // some files carry times that mean nothing
    return !c.plain && ts.length > 1 && ts[ts.length - 1] - ts[0] > 0.25 * c.dur && ts[ts.length - 1] < c.dur + 15;
  };
  const job = (c) => {
    const rd = reader.read(c.lines),
      timed = isTimed(c),
      idx = [],
      at_ = [], // which line each "line" of the job is
      L = [];
    let prior = c.base;
    if (!timed && !c.plain) {
      let x = 0;
      const cost = rd.lines.map((l) => 4 + l.reduce((q, w) => q + w.ids.length + 0.5, 0)),
        tot = cost.reduce((a, b) => a + b, 0);
      prior = cost.map((v) => ((x += v), 10 + ((x - v) / tot) * (c.dur - 20)));
    }
    rd.lines.forEach((l, i) => {
      let m = 0,
        open = !1;
      l.forEach((w) => {
        const at = w.main ? m++ : -1;
        if (!w.ids.length) return;
        open || (L.push("line " + Math.max(0, prior[i]).toFixed(2)), at_.push(i), (open = !0));
        L.push("w " + w.opt + " " + w.ids.join(" "));
        idx.push([i, at]);
      });
    });
    return {
      text: `dur ${c.dur}\ntimed ${timed ? 1 : 0}\n` + L.join("\n") + "\n",
      idx,
      at: at_,
      timed,
      lang: rd.lang,
      words: idx.length,
    };
  };
  const answer = (c, j, out) => {
    const r = String(out).split("\n"),
      f = (r.find((l) => l.startsWith("info ")) || "").split(" ").map(Number);
    if (f.length < 7) return null;
    const a = {
        score: f[1],
        sure: f[2],
        got: f[3],
        shift: f[4],
        agree: f[5],
        sec: f[6],
        had: f[7] || 0,
        timed: j.timed,
        w: {},
      },
      per = {},
      k = (r.find((l) => l.startsWith("lock ")) || "").split(" ").map(Number);
    // lines with times: how many stretches of the song were sure of their shift, and what the newest one says
    if (k.length > 8) a.lock = { n: k[1], of: k[2], on: !!k[3], shift: k[4], margin: k[5], sense: k[6], sounds: k[7], same: k[8] };
    a.exp = []; // where that puts every line
    r.forEach((l) => {
      if (l.startsWith("l ")) {
        const [, q, t] = l.split(" ").map(Number);
        a.exp[j.at[q]] = t;
      }
      if (l.startsWith("sung ")) a.sung = (a.sung || []).concat([l.split(" ").slice(1).map(Number)]);
      if (!l.startsWith("w ")) return;
      const [, k, s, e, p] = l.split(" ").map(Number),
        [i, at] = j.idx[k];
      // (a word with no sureness at all sits in a part that was not heard)
      if (at >= 0 && p >= 0.01) (per[i] = per[i] || []).push([at, s, e, p]);
    });
    if (!a.exp.length && j.timed && a.agree >= 0.55) c.lines.forEach((l, i) => l && (a.exp[i] = Math.max(0, c.base[i] + a.shift)));
    for (const i in per) {
      const n = mains(c.lines[i]).length,
        q = per[i],
        trust = a.agree >= 0.5,
        due = trust ? a.exp[i] : null,
        nx = trust ? a.exp.find((t, k) => k > i && t != null) : null;
      const hole = (q, z) => q[z][1] - q[z - 1][2] > 0.7 || q[z][1] - q[z - 1][1] > 1.4;
      // words far before the place of their line, or in the next one, with a hole between them and the rest, are something else
      if (due != null && due - q[0][1] > 0.8) {
        let k = 0;
        q.forEach((v, z) => z && hole(q, z) && Math.abs(v[1] - due) < Math.abs(q[k][1] - due) && (k = z));
        k && k * 2 <= n && q.splice(0, k);
      }
      if (nx != null && q[q.length - 1][1] > nx + 0.4) {
        const k = q.findIndex((v, z) => z && v[1] > nx - 0.2 && hole(q, z));
        k > 0 && (q.length - k) * 2 <= n && q.splice(k);
      }
      // a line counts when most of its words were found; one that strays from where the others say it is has to be heard clearly
      const stray = j.timed && a.agree >= 0.55 && i in a.exp && Math.abs(q[0][1] - a.exp[i]) > 0.8;
      if (q.length < n * 0.5 || q.reduce((x, y) => x + y[3], 0) / q.length < (stray ? 0.12 : 0.02)) continue;
      const w = new Array(n * 2).fill(-1);
      q.forEach(([at, s, e]) => ((w[at * 2] = Math.round(s * 100)), (w[at * 2 + 1] = Math.round(e * 100))));
      a.w[i] = w;
    }
    if (a.exp.length) {
      // (only real steps: the lines that were heard say the rest better)
      const g = [];
      a.exp.forEach((t, i) => {
        const d = t - c.base[i],
          l = g[g.length - 1];
        l && Math.abs(d - median(l.d)) < 0.6 ? l.d.push(d) : g.push({ i, d: [d] });
      });
      a.x = g.map((v) => [v.i, Math.round(100 * median(v.d)) / 100]);
    }
    a.lines = Object.keys(a.w).length;
    // 1 is what the wrong words can reach; line times that all agree on one shift are proof too
    a.proof = a.score;
    const L = a.lock;
    // most stretches of the song say the same shift: these are its words, however hard they are to hear
    a.fits = !!L && L.same >= 3 && L.same >= 0.3 * L.of;
    a.ok = (a.got >= 10 && a.lines >= 2 && (a.proof > 2.6 || (a.timed && a.proof > 1.5 && a.agree >= 0.7 && a.lines >= 5))) || a.fits;
    // a few sung words can be enough to know the shift; the rest of the song then makes sure of it
    // (the listener only says so when it is right 99 times in 100)
    a.quick = !!L && L.on;
    return a;
  };

  // ---- listening
  const saved = (k, d) => {
      try {
        return localStorage.getItem(k) || d;
      } catch {
        return d;
      }
    },
    save = (k, v) => {
      try {
        localStorage.setItem(k, v);
      } catch {}
    };
  let clk = null, // how this page's clock and the sound card's clock relate, and what the Mac app says about itself
    clkBusy = !1,
    act = null, // the song being listened to
    busy = !1,
    auto = saved(AUTO, "1") === "1", // the switch: every song is synced by itself, from its first second
    delay = +saved(DELAY, "0") || 0, // headphones that take longer than the Mac thinks
    deaf = !1,
    told = !1,
    show = () => {};
  let log = Object.assign([], { key: "", last: 0, fix: [], even: {} });
  const clock = async () => {
    let best = null;
    for (let i = 0; i < 3; i++) {
      const a = performance.now();
      let r = {};
      try {
        r = await Sys.clock();
      } catch {}
      const b = performance.now();
      if (!r || r.t == null) return null;
      if (!best || b - a < best.rtt) best = Object.assign(r, { rtt: b - a, off: r.t - (a + b) / 2000 });
    }
    best.at = performance.now();
    const back = !!clk && !clk.on && best.on;
    clk = best;
    // the Mac can hear again: go on with the song that is playing
    back && setTimeout(() => arrive(cur.key, cur.h), 0);
    return clk;
  };
  const manual = () => (typeof readOffsets === "function" ? readOffsets() : {}),
    // how late the ear hears what the player plays
    lat = () => (clk ? clamp((clk.lat || 0) + delay, -0.3, 1.2) : 0),
    has = (key) => cur.on && cur.key === key,
    // before a song is synced: its lyrics are probably off by as much as those of the songs before it
    usual = () => {
      const d = Object.values(store())
        .map((x) => x.d)
        .filter((v) => v != null)
        .slice(-15);
      return d.length > 2 ? clamp(median(d), -1.5, 1.5) : null;
    },
    guessed = (key) => (auto && !has(key) && !(key in manual()) ? usual() : null),
    first = (key) => {
      const d = guessed(key);
      return d == null ? null : -d;
    },
    lag = (key) => (has(key) || guessed(key) != null ? lat() : 0);

  // every look at the player: where the song was, and when that was
  const tick = (key, state, pos, a, b) => {
    const t = (a + b) / 2000;
    if (key !== log.key) {
      const prev = log.last;
      act && act.key !== key && finish(!0);
      log = Object.assign([], {
        key,
        lead: prev && pos < 4 ? Math.min(pos, t - prev) : pos < 4 ? pos : 0,
        last: 0,
        fix: [],
        even: {},
      });
      clk && Sys.forget(t + clk.off - Math.min(pos, 900) - 1);
    }
    log.last = t;
    b - a < 900 && isFinite(pos) && log.push({ t, pos, w: (b - a) / 2000, on: state === "playing" });
    log.length > 5000 && log.splice(0, 1000);
    if (!clkBusy && (!clk || performance.now() - clk.at > 12000)) {
      clkBusy = !0;
      clock().finally(() => (clkBusy = !1));
    }
  };
  // the user jumps to another place in the song: what the player said until now no longer counts
  const jump = () => log.length && log.push({ t: performance.now() / 1000, pos: 0, on: !1 });
  // unbroken stretches of the song: p = song position minus time. The player rounds and is asked with a delay, so many answers are
  // put together, the quick ones first; once there are enough of them p stays as it is, and what the sound itself says about it (fix) goes on top
  const most = (c) =>
      median(
        c
          .slice()
          .sort((x, y) => x[1] - y[1])
          .slice(0, Math.max(3, Math.ceil(c.length * 0.6)))
          .map((x) => x[0]),
      ),
    runs = () => {
      const o = [];
      let s = null,
        odd = null;
      log.forEach((e, i) => {
        if (!e.on) return void (s = odd = null);
        const c = e.pos - e.t,
          w = e.w || 0,
          by = s ? Math.abs(c - most(s.c.slice(-9))) - w : 0;
        if (s && by > 0.25) {
          // one answer that is a little off is a slip of a busy Mac. Two that say the same, or a big step, are another place in the song
          const same = odd && Math.abs(odd.pos - odd.t - c) < 0.25 + w + odd.w;
          if (!same && by < 1.2) return void ((odd = e), (s.odd = !0));
          s = null;
          same && o.push((s = { id: odd.t, a: odd.t, b: odd.t, c: [[odd.pos - odd.t, odd.w]] }));
        }
        odd = null;
        s || o.push((s = { id: e.t, a: e.t - (i ? 0 : log.lead), b: e.t, c: [] }));
        s.b = e.t;
        s.odd = !1;
        s.c.push([c, w]);
      });
      o.forEach((s) => {
        const m = most(s.c.slice(-40)),
          k = log.even[s.id];
        if (s.c.length < 5) s.p = m;
        else if (!k || Math.abs(k - m) > 0.025) s.p = log.even[s.id] = m;
        else s.p = k;
        const f = log.fix.find((x) => x.id === s.id);
        s.fixed = f ? f.n : 0;
        f && (s.p += f.d);
      });
      return o;
    };
  // the same in the sound card's time
  const stretches = () =>
    runs().map((s) => ({ id: s.id, a: s.a + clk.off, b: s.b + clk.off, p: s.p - clk.off, n: s.c.length, fixed: s.fixed }));
  const secs = (st, a, b) => st.reduce((x, s) => x + Math.max(0, Math.min(b, s.b) - Math.max(a, s.a)), 0);
  // where the player is right now, much steadier than its own answers; null when that is not known well enough
  let last = { n: 0, t: 0, r: null };
  const pos = (key, t = performance.now()) => {
    const L = log[log.length - 1];
    if (!L || !L.on || log.key !== key || t / 1000 - L.t > 3.5) return null;
    if (last.log !== log || last.n !== log.length || last.t !== L.t || last.f !== log.fix.rev)
      last = { log, n: log.length, t: L.t, f: log.fix.rev, r: runs().pop() };
    return last.r && last.r.c.length > 2 ? t / 1000 + last.r.p : null;
  };

  // ---- the tune: what the band plays, kept next to the listener's other notes. The song is known again by it, and the game plays it
  let tune = null,
    game = new Set(); // who wants the notes all the time (the game, the strip in the SYNC bar)
  const cut = (hd, st) => {
      // which part of a recording is which part of the song
      const o = [];
      (hd.marks || []).forEach(([f, t], i) => {
        const fe = i + 1 < hd.marks.length ? hd.marks[i + 1][0] : hd.n,
          te = t + (fe - f) / hd.rate;
        st.forEach((s) => {
          const a = Math.max(s.a, t),
            b = Math.min(s.b, te);
          b - a > 2 && o.push(`seg ${Math.round(f + (a - t) * hd.rate)} ${Math.round(f + (b - t) * hd.rate)} ${(a + s.p).toFixed(4)}`);
        });
      });
      return o;
    },
    tuneNow = () => {
      if (!cur.key || !(cur.dur > 20) || cur.dur > 1500) return null;
      if (!tune || tune.key !== cur.key || Math.abs(tune.dur - cur.dur) > 2)
        tune = {
          key: cur.key,
          id: hash(cur.key),
          dur: cur.dur,
          tn: BEAT.fresh(cur.dur),
          state: 0,
          to: 0,
          st: 0,
          tries: 0,
          miss: 0,
          met: 0,
        };
      return tune;
    },
    part = (T, a, b) => {
      // how much of a part of the song is known
      const i = Math.max(0, Math.floor(a / BEAT.H)),
        j = Math.min(T.tn.n, Math.ceil(b / BEAT.H));
      let n = 0;
      for (let k = i; k < j; k++) n += T.tn.heard[k];
      return j > i ? n / (j - i) : 0;
    };
  const tuneRun = async (T, from, to, st) => {
    let head = "",
      n = 0;
    if (st) {
      const hd = await Sys.heard(from, to, T.id + "t.pcm"),
        s = cut(hd, st);
      n = s.length;
      if (n) head = `pcm ${T.id}t.pcm ${hd.rate} ${hd.ch}\n${s.join("\n")}\n`;
    }
    const at = st ? Math.max(0, from + st[st.length - 1].p - 2) : 0,
      out = await Sys.listen(
        "sync",
        T.id + "t",
        `${head}dur ${T.dur}\ntune ${T.id}.tune\n${st ? "" : `voice ${T.id}.voice\n`}tfrom ${at.toFixed(2)}\n`,
        st ? {} : { trim: ["*.tune *.voice", 700] },
      );
    BEAT.feed(T.tn, out);
    return {
      n,
      fix: out
        .split("\n")
        .filter((l) => l.startsWith("fix "))
        .map((l) => l.split(" ").slice(1).map(Number)),
    };
  };
  const tuneStep = async () => {
    if (!clk || !(auto || game.size) || cur.key !== log.key) return;
    const T = tuneNow(),
      L = log[log.length - 1];
    if (!T || T.busy) return;
    if (!T.state) {
      // what is known of this song from before
      T.busy = !0;
      try {
        await tuneRun(T);
      } catch {}
      T.state = 1;
      T.busy = !1;
      T.known = part(T, 0, T.dur);
      return;
    }
    if (!clk.on) return;
    const st = stretches(),
      s = st[st.length - 1];
    if (!s || !L) return;
    const mine = T.st === s.id,
      since = s.b - (mine ? T.to : s.a),
      here = part(T, s.b + s.p - 5, s.b + s.p - 0.3),
      left = T.dur - (s.b + s.p),
      meet = here > 0.7 && !s.fixed && T.tries < 5; // it was heard before: where exactly are we?
    let due;
    if (meet) due = since >= (mine ? 2.4 : 3.2);
    else if (game.size) due = here < 0.95 && since >= (mine ? 2 : 2.6);
    else due = part(T, (mine ? T.to : s.a) + s.p, s.b + s.p) < 0.95 && (since >= 30 || ((left < 3 || !L.on) && since > 3));
    if (!due || (!L.on && since < 2.2)) return;
    const from = Math.max(clk.from || 0, meet ? Math.max(s.a, s.b - 9) : mine ? T.to - 1.6 : s.a, s.b - 100);
    if (s.b - from < 2.2) return;
    T.busy = !0;
    try {
      const known = here > 0.7,
        r = await tuneRun(T, from, s.b, st);
      if (!r.n && since < 8) {
        // too short to say anything yet
        T.busy = !1;
        return;
      }
      if (T.st !== s.id) T.tries = 0;
      T.st = s.id;
      T.to = s.b;
      const f = r.fix.sort((a, b) => b[1] - a[1])[0];
      if (known && f) {
        T.tries++;
        if (f[1] > 0.6 && f[1] - f[2] > 0.06) {
          // (the player can be off by a tenth of a second from one time to the next; the sound cannot)
          const k = log.fix.find((x) => x.id === s.id) || { id: s.id, d: 0, n: 0 };
          k.n || log.fix.push(k);
          k.d += f[0];
          k.n++;
          log.fix.rev = (log.fix.rev || 0) + 1;
          T.met++;
          T.miss = 0;
        } else if (f[1] < 0.45 && !T.met && ++T.miss > 3) {
          // same name, other recording: learn this one instead
          await Sys.drop([T.id + ".tune", T.id + ".voice"]);
          T.tn = BEAT.fresh(T.dur);
          T.miss = 0;
          T.swap = (T.swap || 0) + 1;
        }
      }
      T.known = part(T, 0, T.dur);
    } catch (e) {
      console.warn("auto sync tune", e);
      T.to = s.b;
      T.st = s.id;
    }
    T.busy = !1;
  };

  // ---- the band: which instruments play, what kind of music it is and how it feels. The same sound, judged by a second listener
  let band = null;
  const bandStep = async () => {
    // (songs without lyrics have a band as well, so this goes by what the player says)
    const now = window.__lyr || {},
      key = now.meta && now.meta.track ? now.meta.artist + " - " + now.meta.track : "",
      dur = now.dur || (now.meta || {}).dur || 0;
    if (!clk || clk.noears || !key || key !== log.key || !(dur > 20) || dur > 1500) return;
    if (!band || band.key !== key) band = { key, id: hash(key), dur, state: 0, to: 0, st: 0, wait: 3, busy: !1 };
    const B = band,
      go = (head) => Sys.listen("ears", B.id + "b", `${head}dur ${B.dur}\nband ${B.id}.band\n`, { trim: ["*.band", 80] });
    if (B.busy) return;
    B.busy = !0;
    try {
      if (!B.state) {
        // what is known of this song from before
        Ears.start(B.key);
        Ears.feed(B.key, await go(""));
        B.state = 1;
        Ears.count() && window.dispatchEvent(new CustomEvent("ears-new"));
      } else if (clk.on) {
        const st = stretches(),
          s = st[st.length - 1];
        if (s) {
          const mine = B.st === s.id,
            since = s.b - (mine ? B.to : s.a);
          if (since >= (mine ? B.wait : 2.6)) {
            if (Ears.part((mine ? B.to : s.a) + s.p, s.b + s.p - 0.5) > 0.95) ((B.st = s.id), (B.to = s.b));
            else {
              const from = Math.max(clk.from || 0, mine ? B.to - 1.1 : s.a, s.b - 45),
                hd = await Sys.heard(from, s.b, B.id + "b.pcm"),
                segs = cut(hd, st),
                t0 = performance.now(),
                n = segs.length
                  ? Ears.feed(
                      B.key,
                      await go(
                        `pcm ${B.id}b.pcm ${hd.rate} ${hd.ch}\n${segs.join("\n")}\ntfrom ${Math.max(0, from + s.p - 1).toFixed(2)}\n`,
                      ),
                    )
                  : 0;
              ((B.st = s.id), (B.to = s.b));
              // never more than about a tenth of one processor core
              B.wait = clamp((performance.now() - t0) / 100, 3, 14);
              if (n) ((B.none = 0), window.dispatchEvent(new CustomEvent("ears-new")));
              else if (segs.length && ++B.none > 4) clk.noears = !0;
            }
          }
        }
      }
    } catch (e) {
      console.warn("listening for the band", e);
      if (++B.bad > 3 || (B.bad = B.bad || 1) > 3) clk.noears = !0;
    }
    B.busy = !1;
  };

  // ---- hearing the words
  const run = (c, j, id, head, o) => Sys.listen("sync", id, `${head}cache ${id}.bin\n${j.text}`, o);
  const listen = async (from, to, st) => {
    const c = cur,
      key = c.key,
      h = c.h,
      id = hash(key),
      j = job(c);
    if (!j.words) return { none: !0 };
    const hd = await Sys.heard(from, to, id + ".pcm"),
      segs = cut(hd, st),
      at = Math.max(0, from + st[st.length - 1].p - 2),
      out = await run(
        c,
        j,
        id,
        segs.length ? `pcm ${id}.pcm ${hd.rate} ${hd.ch}\n${segs.join("\n")}\nvoice ${id}.voice\ntfrom ${at.toFixed(2)}\n` : "",
        { fresh: act.fresh ? id + ".bin" : "", trim: ["*.bin", 30] },
      );
    tune && tune.key === key && BEAT.feed(tune.tn, out);
    if (!act || act.key !== key || cur.key !== key || cur.h !== h) return { gone: !0 };
    act.fresh = !1;
    const r = answer(c, j, out);
    r && (r.to = to + st[st.length - 1].p);
    return r;
  };

  const accept = (a) => {
    const key = cur.key,
      old = store()[key],
      first = !cur.on,
      g = manual(),
      y0 = first ? offsetFor(key) : 0,
      l0 = lag(key),
      off = (first ? ((window.__lyr || {}).offset || 0) + y0 : 0) - l0,
      was = cur.now.slice();
    // what was heard on an earlier day but is no longer in the listener's own notes stays as it was found then
    if (old && old.w && old.h === cur.h && !act.redo && act.base == null && a.had < old.sec - 3) act.base = old.sec - a.had;
    const w = act.base ? Object.assign({}, old.w, a.w) : a.w,
      sec = Math.min(cur.dur, a.sec + (act.base || 0)),
      rec = {
        h: cur.h,
        w,
        sec: Math.round(sec),
        cov: Math.round((100 * sec) / Math.max(1, cur.dur)) / 100,
        n: first ? (window.__prefs || {}).nudge || 0 : cur.nudge,
        m: first ? (key in g ? g[key] : null) : old && old.m,
      };
    if (a.timed) {
      // by how much this file was off as a whole
      const d = Object.keys(w).map((i) => w[i][w[i].findIndex((v, k) => !(k & 1) && v >= 0)] / 100 - cur.base[i]);
      a.x ? (rec.x = a.x) : old && old.h === cur.h && old.x && (rec.x = old.x);
      rec.d = Math.round(100 * (d.length > 2 ? median(d) : a.lock && a.lock.on ? a.lock.shift : d.length ? median(d) : 0)) / 100;
    }
    if (cur.plain && a.to != null) ((rec.to = Math.round(100 * a.to) / 100), a.sung && (rec.sung = a.sung.slice(0, 8)));
    keep(key, rec);
    act.redo = !1;
    first && key in g && clearOffset(key);
    // the lines have moved: how far, as the eye sees it
    const out = place(
        cur.lines.map((text, i) => ({ t: cur.base[i], text, times: null })),
        rec,
        cur.plain,
        cur.dur,
      ),
      ix = Object.keys(a.w).length ? Object.keys(a.w) : cur.lines.map((l, i) => (l ? i : -1)).filter((i) => i >= 0);
    cur.on = !0;
    const d = ix.map((i) => out[i].t + lag(key) - (was[i] - off));
    window.__retime && window.__retime();
    first && window.__shiftPos && window.__shiftPos(l0 - lag(key) - y0);
    window.dispatchEvent(new CustomEvent("sync-song-set"));
    return median(d);
  };

  const say = (t, ms) => window.__toast && window.__toast(t, ms);
  // seconds of a stretch of the song in which words are expected
  const wordy = (a, b) => {
    const T = cur.now || cur.base;
    let n = 0,
      end = a;
    for (let i = 0; i < cur.lines.length; i++) {
      if (!cur.lines[i]) continue;
      const nx = T[i + 1] == null ? T[i] + 5 : T[i + 1],
        x = Math.max(end, T[i]),
        y = Math.min(b, nx, T[i] + 1.5 + cur.lines[i].length * 0.12);
      y > x && ((n += y - x), (end = y));
    }
    return n;
  };
  const step = async () => {
    if (!act || busy || !clk) return;
    if (cur.key !== act.key || log.key !== act.key) return;
    if (!cur.lines.length) return;
    const st = stretches();
    if (!st.length) return show();
    if (!clk.on) {
      // it starts by itself as soon as there is something to hear
      if (secs(st, 0, 1e12) > 12 && !told) {
        told = !0;
        act = null;
        if (Sys.can.own && Source.kind !== "demo" && !saved("lyr_hint_sound", ""))
          (save("lyr_hint_sound", "1"),
            say("Auto sync listens to the music. Switch on Listen to the music in the settings (M), then every song gets synced.", 5500));
      }
      return show();
    }
    const z = st[st.length - 1],
      now = z.b,
      first = Math.max(st[0].a, clk.from || 0),
      left = cur.dur - (now + z.p),
      L = log[log.length - 1],
      paused = L && !L.on,
      timed = isTimed(cur);
    let from,
      to = now,
      due;
    act.heard = secs(st, first, now);
    act.words = st.reduce((n, s) => n + (s.b > first ? wordy(Math.max(s.a, first) + s.p, s.b + s.p) : 0), 0);
    if (!act.done) {
      // lyrics that come with times need only a few sung words
      due =
        timed && !act.redo
          ? act.heard > 3.4 && (act.words > 2.7 || (act.heard > 30 && act.words > 1))
          : act.heard >= (timed ? 22 : 9) || ((left < 4 || paused) && act.heard > 9);
      if (timed && !due) due = (left < 4 || paused) && act.heard > 9 && act.words > 2;
      from = Math.max(first, now - (timed ? 24 : 50));
    } else if (!act.firm && timed && act.looks < 20) {
      due = secs(st, act.done[1], now) >= (act.ok ? 5 : 1.8);
      from = Math.max(act.done[0], Math.min(act.done[1] - 2.5, now - 11.6)); // the voice is told apart in pieces of 11.9 seconds
    } else if (act.ok && act.done[0] > first + 1.5 && (!timed || wordy(first + z.p, act.done[0] + z.p) > 2)) {
      due = !0;
      from = first;
      to = act.done[0] + 2.5;
    } else {
      const n = secs(st, act.done[1], now);
      // (without times the next lines are told by the last ones, so it has to stay close behind the singer)
      due = n >= (timed ? (act.ok ? 25 : 10) : act.ok ? 5 : 2.6) || (left < 4 && n > 2) || (paused && n > 8);
      from = act.done[1] - 2.5;
    }
    show();
    if (!due) return;
    busy = !0;
    act.work = !0;
    act.looks = (act.looks || 0) + 1;
    show();
    try {
      const me = act,
        a = await listen(from, to, st);
      me.work = !1;
      if (!act || act !== me || (a && a.gone)) return;
      act.done = act.done ? [Math.min(act.done[0], from), Math.max(act.done[1], to)] : [from, to];
      act.last = a;
      if (!a) {
        act = null;
        say("Auto sync could not start its listener. Run the installer again to repair it.", 5000);
      } else if (a.none) {
        act = null;
      } else if (a.sec < 2 && act.heard > 20 && !act.ok) {
        const known = act.quiet && deaf;
        act = null;
        deaf = !0;
        known ||
          say(
            "Auto sync can't hear the music. It has to play on this computer, and Lyrics has to be allowed to hear it: menu (M), Settings, Sound.",
            6500,
          );
      } else {
        deaf = !1;
        // the quick look is believed when it is very sure, or says the same twice
        const k = a.lock,
          twice = k && k.on && act.hint != null && Math.abs(act.hint - k.shift) < 0.4 && (a.agree > 0 || Math.abs(k.shift) < 3),
          // the right words, but do their lines agree on where they are? with little sound that needs a second witness
          firm = a.ok && (!a.timed || (k && k.on && Math.abs(k.shift - a.shift) < 0.6) || act.heard > 25 || (a.agree > 0.9 && a.lines > 4)),
          quick = !firm && (a.quick || twice);
        act.hint = k && k.on ? k.shift : null;
        if (firm || quick) {
          const d = accept(a),
            was = act.ok;
          act.ok = !0;
          act.firm = act.firm || firm;
          act.cov = a.sec / cur.dur;
          act.off = 0;
          if (!was) {
            act.took = act.heard;
            act.quiet ||
              act.resume ||
              say(
                Math.abs(d) >= 0.15
                  ? `Synced to the singing. The lyrics were ${Math.abs(d) >= 9.95 ? "way" : Math.abs(d).toFixed(1) + " s"} ${d > 0 ? "early" : "late"}.`
                  : "Synced to the singing.",
                3200,
              );
          }
        } else if (act.ok && a.proof < 1 && (act.firm ? a.sec > 60 : ++act.off > 3 && a.sec > 40)) {
          // more of the song says these were not its words after all
          act.ok = act.firm = !1;
          back();
        }
        if (act && !act.sought && (act.tell || (!act.ok && act.words > 32 && act.heard > 45 && !others()[cur.key]))) await seek();
        else if (act && !act.ok && !act.told && act.heard > 75 && !act.quiet) {
          act.told = !0;
          say("Still listening. The words are hard to hear in this part.", 3000);
        }
      }
      if (act && left < 4) finish();
    } catch (e) {
      console.warn("auto sync", e);
      act && (act.err = (act.err || 0) + 1) > 3 && (act = null);
    } finally {
      busy = !1;
      act && (act.work = !1);
      show();
    }
  };

  // ---- other lyrics: when these are not the words that are sung (or there are none), LRCLIB may have the right ones. What was heard decides
  const plainName = (s) =>
      s
        .replace(/\s*[([][^)\]]*(feat|ft\.|with|remaster|version|edit|mix|live|bonus|deluxe)[^)\]]*[)\]]/gi, "")
        .replace(/\s+-\s+.*(remaster|version|edit|mix|live).*$/i, "")
        .trim() || s,
    parse = (text) => {
      const o = [];
      text.split("\n").forEach((l) => {
        const m = l.match(/^\s*\[(\d+):(\d+(?:\.\d+)?)\](.*)/);
        m &&
          o.push({
            t: +m[1] * 60 + +m[2],
            text: m[3]
              .replace(/<\d+:\d+(?:\.\d+)?>/g, "")
              .replace(/\s+/g, " ")
              .trim(),
          });
      });
      return o;
    },
    ALT = "lyr_other",
    others = () => {
      try {
        return JSON.parse(localStorage.getItem(ALT) || "{}");
      } catch {
        return {};
      }
    };
  // lyrics that were found to fit better than the usual ones
  const swapped = (key) => {
    const v = others()[key];
    return v === "-" ? null : v;
  };
  const search = (m) =>
    Sys.get("https://lrclib.net/api/search", { track_name: plainName(m.track), artist_name: m.artist.split(/,|&| x | feat/i)[0].trim() });
  // Lyrics without times: another release of the same song often has the same words with times. They say about where every line is, and then the
  // singing is found in seconds. What is heard still has the last word
  const asked = new Set(),
    alike = (a, b) => {
      // how much of the letters of two lyrics is the same, in runs of four, from 0 to 1
      const bag = (t) => {
          const m = new Map();
          for (let i = 0; i + 4 <= t.length; i++) m.set(t.slice(i, i + 4), (m.get(t.slice(i, i + 4)) || 0) + 1);
          return m;
        },
        x = bag(a),
        y = bag(b);
      let n = 0;
      x.forEach((v, k) => (n += Math.min(v, y.get(k) || 0)));
      return n / Math.max(1, a.length - 3, b.length - 3);
    };
  const twin = async () => {
    const c = cur;
    if (!c.plain || c.lines.length < 6 || Object.keys(c.pins).length || asked.has(c.key) || others()[c.key] || !(c.dur > 30)) return;
    asked.add(c.key);
    try {
      const list = JSON.parse(await search(c.meta)),
        mine = flat(c.lines.join(" "));
      if (cur !== c || !auto || !Array.isArray(list)) return;
      let best = null;
      list.forEach((x) => {
        const far = Math.abs(((x && x.duration) || 0) - c.dur);
        if (!x || !x.syncedLyrics || far > 6) return;
        const o = parse(x.syncedLyrics).filter((l) => l.text),
          v = alike(mine, flat(o.map((l) => l.text).join(" "))) - far / 40;
        // (times that are all the same, or run out of the song, are no times)
        if (o.length < 6 || o[o.length - 1].t - o[0].t < c.dur * 0.25 || o[o.length - 1].t > c.dur + 2) return;
        if (v > 0.72 && (!best || v > best.v)) best = { v, raw: x.syncedLyrics };
      });
      best && other(c.meta, best.raw);
    } catch {} // no internet, or no answer: then it goes by ear alone
  };
  const seek = async () => {
    const me = act,
      c = cur,
      tell = me && me.tell;
    me && ((me.sought = !0), (me.tell = !1), (me.look = !0), show());
    try {
      const out = await search(c.meta);
      let list = [];
      try {
        list = JSON.parse(out);
      } catch {}
      if (cur !== c || !Array.isArray(list)) return !1;
      const seen = new Set([flat(c.lines.join(" "))]),
        can = [];
      list
        .filter((x) => x && !x.instrumental && (x.syncedLyrics || x.plainLyrics))
        .sort((x, y) => Math.abs((x.duration || 0) - c.dur) - Math.abs((y.duration || 0) - c.dur) || !!y.syncedLyrics - !!x.syncedLyrics)
        .forEach((x) => {
          const raw = x.syncedLyrics || "PLAIN::" + x.plainLyrics,
            o = x.syncedLyrics
              ? parse(raw)
              : x.plainLyrics
                  .split("\n")
                  .map((l) => l.trim())
                  .filter(Boolean)
                  .map((text) => ({ text, t: 0 })),
            k = flat(o.map((l) => l.text).join(" ")) + (x.syncedLyrics ? "" : "p");
          if (o.length < 4 || seen.has(k) || can.length > 5) return;
          seen.add(k);
          can.push({ raw, o, far: Math.abs((x.duration || 0) - c.dur), timed: !!x.syncedLyrics });
        });
      if (!c.lines.length) {
        // nothing to compare with yet: take the one that is as long as this song
        const b = can.find((x) => x.far < 4 && x.timed) || can.find((x) => x.far < 4);
        b && other(c.meta, b.raw);
        return !!b;
      }
      const base = (me && me.last && me.last.proof) || 0;
      let best = null;
      for (const x of can) {
        const d = { lines: x.o.map((l) => l.text), base: x.o.map((l) => l.t), plain: !x.timed, dur: c.dur };
        if (d.plain) {
          let n = 0;
          const w = d.lines.map((l) => 3 + l.length * 0.15),
            tot = w.reduce((p, v) => p + v, 0);
          d.base = w.map((v) => ((n += v), 10 + ((n - v) / tot) * (c.dur - 20)));
        }
        const j = job(d),
          id = hash(c.key),
          a = j.words && answer(d, j, await run(d, j, id, ""));
        if (cur !== c) return !1;
        const v = a ? a.proof + (a.lock ? 2 * (a.lock.n / Math.max(1, a.lock.of)) + (a.quick ? 1 : 0) : 0) : 0;
        if (a && (a.ok || a.quick) && v > base + 1 && (!best || v > best.v)) best = { x, v };
      }
      if (!best) return !1;
      other(c.meta, best.x.raw);
      say("These words didn't fit this recording, so other lyrics that do are on now.", 4200);
      return !0;
    } catch (e) {
      console.warn("auto sync lyrics", e);
    } finally {
      me && (me.look = !1);
      show();
      tell && act === me && cur === c && say("No other lyrics fit this recording better.", 3000);
    }
    return !1;
  };
  // these lyrics from now on (null: the usual ones again, and keep it at that)
  const other = (meta, raw) => {
    const a = others(),
      key = meta.artist + " - " + meta.track;
    delete a[key];
    a[key] = raw || "-";
    const k = Object.keys(a);
    for (let n = k.length - 80; n > 0; n--) delete a[k[n - 1]];
    save(ALT, JSON.stringify(a));
    act = null;
    window.__newLyrics && window.__newLyrics(raw);
  };

  setInterval(() => {
    act && step();
    tuneStep();
    bandStep();
  }, 1000);

  const finish = (gone) => {
    const a = act;
    act = null;
    if (a && !a.quiet) {
      if (a.ok && a.cov > 0.85) say("This song is synced from start to end, and saved.", 3000);
      else if (!a.ok && a.heard > 40)
        say(`Auto sync could not make out the words of ${gone ? "that" : "this"} song, so its lyrics were left alone.`, 4500);
    }
    show();
  };
  const begin = (o) => {
    act = Object.assign({ key: cur.key, ok: !1, done: null, heard: 0, words: 0, looks: 0, off: 0 }, o);
    show();
    step();
  };
  // a song came up. The switch is on: start right away, or go on with what was only partly heard last time
  const arrive = (key, h) => {
    if (cur.key !== key || cur.h !== h || (act && act.key === key) || !auto) return;
    const s = store()[key];
    if (s && s.skip === h) return;
    if (!cur.lines.length) return;
    if (cur.on && s.cov >= 0.85) return show();
    cur.on || twin();
    if (cur.on) begin({ quiet: !0, resume: !0, ok: !0, firm: s.sec > 40 });
    else begin({ quiet: !0 });
  };
  // no lyrics came for this song: have a look elsewhere, once
  const empty = (meta) => {
    const key = meta.artist + " - " + meta.track,
      c = cur;
    if (!auto || !meta.track || !(meta.dur > 30) || others()[key]) return;
    setTimeout(() => cur === c && cur.key === key && !cur.lines.length && seek(), 1500);
  };
  // the switch itself
  const toggle = async (v = !auto) => {
    auto = v;
    save(AUTO, v ? "1" : "0");
    if (!v) {
      act = null;
      say("Auto sync is off");
      return show();
    }
    show();
    const c = await clock();
    if (!c) return say("Auto sync needs the newest version of the app. Run the installer again.", 4500);
    if (!c.on)
      return say("Auto sync listens to the music. Switch on Listen to the music in the settings (M), then every song gets synced.", 5500);
    say("Auto sync is on: every song gets synced by itself, from its first second.", 3600);
    const s = store()[cur.key];
    if (s && s.skip) keep(cur.key, null);
    arrive(cur.key, cur.h);
  };
  // this song once more, from what is heard now on
  const redo = async () => {
    if (!cur.lines.length || cur.key !== log.key) return say("No lyrics are loaded for this song yet, so there is nothing to sync.", 3500);
    const c = await clock();
    if (!c) return say("Auto sync needs the newest version of the app. Run the installer again.", 4500);
    if (!c.on) return say("Auto sync listens to the music. Switch on Listen to the music in the settings (M), then try again.", 5500);
    const s = store()[cur.key];
    if (s && s.skip) keep(cur.key, null);
    begin({ redo: cur.on, fresh: !0 });
    const L = log[log.length - 1];
    say(L && L.on ? "Listening to this song again\u2026" : "Press play. Auto sync listens while the song is sung.", 3000);
  };
  // the old button, also the \ key when the switch is off: this song now
  const press = () => toggle();
  const back = () => {
    const s = store()[cur.key];
    if (!cur.on || !s) return !1;
    const l = lag(cur.key),
      y = offsetFor(cur.key);
    keep(cur.key, null);
    cur.on = !1;
    s.m == null ? clearOffset(cur.key) : setOffset(cur.key, s.m);
    window.__retime && window.__retime();
    window.__shiftPos && window.__shiftPos(l - lag(cur.key) + offsetFor(cur.key) - y);
    window.dispatchEvent(new CustomEvent("sync-song-set"));
    show();
    return !0;
  };
  const undo = () => {
    const h = cur.h;
    act = null;
    if (swapped(cur.key)) {
      other(cur.meta, null);
      say("Back to the usual lyrics");
      return;
    }
    if (back()) {
      // and leave this song alone from now on
      keep(cur.key, { h, skip: h });
      say("Back to the timing from before. Auto sync leaves this song alone.", 2600);
    }
  };
  const find = async () => {
    if (!cur.meta) return;
    if (act && act.key === cur.key && act.last) {
      say("Looking for other lyrics\u2026", 2500);
      act.tell = !0;
      // in the middle of something: right after that
      act.sought = !1;
      busy || ((busy = !0), await seek(), (busy = !1));
      return;
    }
    say("Looking for other lyrics\u2026", 2500);
    const c = cur;
    if (cur.lines.length && clk && clk.on) {
      begin({ quiet: !0, tell: !0, redo: !0 });
    } else if (!(await seek()) && cur === c) say("No other lyrics were found for this song.", 3000);
  };
  const setDelay = (v) => {
    delay = clamp(Math.round(v * 100) / 100, -0.3, 0.8);
    save(DELAY, String(delay));
    show();
  };
  const state = () => {
    const s = store()[cur.key];
    return {
      label: !auto
        ? "Auto sync: off"
        : act && !act.ok
          ? act.look
            ? "Finding lyrics\u2026"
            : act.work
              ? "Matching\u2026"
              : "Listening\u2026"
          : cur.on
            ? "Auto sync: on \u2713"
            : "Auto sync: on",
      wait: !!act && !act.ok,
      on: cur.on,
      auto,
      skip: !!(s && s.skip === cur.h),
      other: !!swapped(cur.key),
      sure: cur.on && s ? Math.min(1, s.cov || 0) : 0,
      delay,
      act,
      log,
      clk,
      tune,
    };
  };
  return {
    fit,
    job,
    answer,
    place,
    tick,
    has,
    lag,
    lat,
    first,
    pos,
    jump,
    press,
    toggle,
    redo,
    undo,
    find,
    pin,
    empty,
    state,
    stretches,
    setDelay,
    other: swapped,
    // the game wants the band's notes all the time
    play: (who, v) => (v ? game.add(who) : game.delete(who)),
    tune: tuneNow,
    none: (meta) => {
      const key = meta.artist + " - " + meta.track,
        was = cur.key === key && !cur.lines.length;
      cur = Object.assign(was ? cur : { key, h: "", lines: [], base: [], now: [], on: !1 }, { dur: meta.dur, meta });
      return cur;
    },
    nudge: () => cur.nudge || 0,
    get onState() {
      return show;
    },
    set onState(f) {
      show = f;
    },
    get cur() {
      return cur;
    },
  };
})();
