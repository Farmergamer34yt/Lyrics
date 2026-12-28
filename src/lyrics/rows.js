// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// From a lyric file to lines, words and moments
var buildRows = (e, t, n, r, meta) => {
  e = e ? Lrc.clean(e) : e;
  window.__plain = { on: !1 };
  if (!e || !e.trim()) return (meta && (SYNC.none(meta), e === "" && SYNC.empty(meta)), []);
  let o = [],
    pins;
  if (e.startsWith("PLAIN::")) {
    let l = [],
      gap = 0;
    // a line takes as long as its syllables, plus a breath; an empty line between verses is a longer breath
    e.slice(7)
      .split("\n")
      .forEach((c) => {
        if (!(c = c.trim())) return void (gap = l.length ? 2 : 0);
        l.push([c, 2.2 + gap + (c.toLowerCase().match(/[aeiouy]+/g) || [""]).length]);
        gap = 0;
      });
    let key = "";
    for (let c = 0, h = 7; c < e.length; c++) ((h = (h * 31 + e.charCodeAt(c)) | 0), (key = h.toString(36)));
    let tot = l.reduce((c, u) => c + u[1], 0) || 1,
      end = Math.max(20, (n || 200) - 10),
      at_ = 0,
      b0 = l.map((c) => ((at_ += c[1]), 10 + ((at_ - c[1]) / tot) * (end - 10))),
      an = [];
    try {
      an = Object.entries(JSON.parse(localStorage.getItem("lyr_lines") || "{}")[key] || {})
        .map(([c, u]) => [+c, u])
        .filter(([c]) => c < l.length)
        .sort((c, u) => c[0] - u[0]);
    } catch {}
    // the tapped lines are pinned; everything between them stretches to fit
    let warp = (c) => {
      if (!an.length) return b0[c];
      let [i0, t0] = an[0],
        [i1, t1] = an[an.length - 1];
      if (c <= i0) return t0 - (b0[i0] - b0[c]) * Math.min(1, Math.max(0.05, (t0 - 0.4) / Math.max(1, b0[i0] - b0[0] + 0.01)));
      if (c >= i1) return t1 + (b0[c] - b0[i1]) * Math.min(1.5, Math.max(0.5, (end - t1) / Math.max(1, end - b0[i1])));
      let j = an.findIndex(([u]) => u > c),
        [p0, q0] = an[j - 1],
        [p1, q1] = an[j];
      return q0 + ((b0[c] - b0[p0]) / Math.max(0.01, b0[p1] - b0[p0])) * (q1 - q0);
    };
    pins = Object.fromEntries(an);
    o = l.map((c, u) => ({ t: warp(u), text: c[0] }));
    for (let c = 1; c < o.length; c++) o[c].t = Math.max(o[c].t, o[c - 1].t + 0.3);
    window.__plain = { on: !0, key, t: o.map((c) => c.t), taps: an.length };
  } else
    e.split(
      `
`,
    ).forEach((l) => {
      let s = l.match(/^\s*\[(\d+):(\d+(?:\.\d+)?)\](.*)/);
      if (!s) return;
      let c = +s[1] * 60 + +s[2],
        u = [],
        m = c,
        g = !1,
        w = !1,
        k = "";
      (s[3].split(/(<\d+:\d+(?:\.\d+)?>)/).forEach((v) => {
        let p = v.match(/^<(\d+):(\d+(?:\.\d+)?)>$/);
        if (p) {
          w || ((m = +p[1] * 60 + +p[2]), (g = !0));
          return;
        }
        for (let b of v) {
          if (/\s/.test(b)) {
            ((w = !1), (k += " "));
            continue;
          }
          (w || ((w = !0), u.push(g ? m : null), (g = !1)), (k += b));
        }
      }),
        o.push({ t: c, text: k.replace(/\s+/g, " ").trim(), times: u.some((v) => v != null) ? u : null }));
    });
  // Japanese, Chinese and Thai are written without spaces: such a line is cut into its words, or it would be one giant word
  o.forEach((l) => l.times || (l.text = Lrc.spaced(l.text)));
  if (meta && o.length) {
    o = SYNC.fit(e, o, n, meta, pins);
    window.__plain.on && (window.__plain.t = o.map((c) => c.t));
  }
  let i = [];
  return (
    o.length && o[0].t > 3 && i.push({ t: 0, words: [], text: "" }),
    o.forEach((l, s) => {
      let c = Math.max(0.6, (o[s + 1] ? o[s + 1].t : l.t + 5) - l.t),
        u = [],
        m =
          l.times && !l.auto
            ? l.text.replace(/[()]/g, "")
            : l.text.replace(/\(([^)]*)\)/g, (h, S) => (S.trim() && u.push(S.trim()), " ")).trim();
      m || ((m = l.text.replace(/[()]/g, "")), (u.length = 0));
      let g = m.split(/\s+/).filter(Boolean);
      if (!g.length) {
        i.push({ t: l.t, words: [], text: "" });
        return;
      }
      let w = l.auto ? Math.max(0.25, l.end - l.t) : c < 6 ? c * 0.88 : Math.min(c * 0.85, Math.max(4, l.text.length * 0.14)),
        k = (h) => {
          let S = (h.match(/[\uac00-\ud7a3\u3040-\u30ff\u4e00-\u9fff]/g) || []).length;
          if (S) return S;
          let N = h
            .toLowerCase()
            .replace(/[^a-z]/g, "")
            .replace(/e$/, "")
            .match(/[aeiouy]+/g);
          return Math.max(1, N ? N.length : 1);
        },
        v = g.reduce((h, S) => h + k(S) + 0.5, 0),
        p = null;
      if (l.times && l.times.length === g.length) {
        ((p = l.times.slice()), p[0] == null && (p[0] = l.t));
        for (let h = 1; h < p.length; h++) {
          if (p[h] != null) continue;
          let S = h;
          for (; S < p.length && p[S] == null;) S++;
          let N = S < p.length ? p[S] : l.t + w,
            L = p[h - 1];
          for (let F = h; F < S; F++) p[F] = L + ((N - L) * (F - h + 1)) / (S - h + 1);
          h = S;
        }
      }
      let b = 0,
        d = [];
      for (let h = 0; h < g.length; h += t || g.length) d.push(g.slice(h, h + (t || g.length)));
      if (d.length > 1 && d[d.length - 1].length === 1) {
        let h = d.pop();
        d[d.length - 1].push(h[0]);
      }
      let f = l.t;
      d.forEach((h, S) => {
        let N = h.map((L) => {
          let F = p ? p[b] : f;
          ((f = p ? (b + 1 < p.length ? p[b + 1] : Math.max(F + 0.25, l.t + w)) : f + (w * (k(L) + 0.5)) / v), b++);
          // the singer stopped before the next word
          l.auto && l.ends[b - 1] && b < p.length && f - l.ends[b - 1] > 0.35 && (f = Math.max(F + 0.2, l.ends[b - 1]));
          let A = S === d.length - 1 && L === h[h.length - 1],
            T = bareWord(L),
            U = HOLD_WORDS.has(T) || /(.)\1\1/.test(T) || /^(o+h*|a+h+|ye+a+h+|wo+a*h*|na+|la+|ooh+|ay+|e+h+)$/.test(T),
            He =
              (!l.auto && c >= 3.2 && (r.hold.includes(T) || (A && c >= r.minHold))) ||
              (p && f - F >= 1.1 && k(L) <= 3) ||
              (!l.auto && A && U && c >= 2.4),
            V = He && A && !l.auto ? Math.max(f, l.t + c * 0.92) : f;
          return (He && V - F < 0.9 && (He = !1), { s: L, a: F, b: V, hold: He, punch: r.punch.includes(T), kw: effectForWord(L), x: !!p });
        });
        i.push({ ln: s, t: N[0].a, words: N, text: l.text, adlib: S === 0 ? u.join("   ") : "" });
      });
    }),
    i
  );
};
