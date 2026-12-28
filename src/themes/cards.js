// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Theme: Card section. A whole stadium turns its cards over to spell the words
Ways.put("cards", {
  come: "iris",
  n: "Card section",
  d: "A whole stadium turns its cards over to spell the words",
  full: 1,
  make(o) {
    let CW = o.q > 1 ? 1.28 : o.q ? 1.5 : 1.9,
      W = Math.min(236, o.W),
      TOP = 15,
      BOT = 84,
      nx = Math.floor(W / CW),
      ny = Math.floor((BOT - TOP) / (CW * 1.05)),
      g = o.canvas(W, 100, "std6", 1),
      off = document.createElement("canvas"),
      q = ((off.width = nx), (off.height = ny), off.getContext("2d", { willReadFrequently: true })),
      N = nx * ny,
      now = new Uint8Array(N),
      want = new Uint8Array(N),
      flip = new Float32Array(N).fill(1),
      wait = new Float32Array(N),
      seed = Float32Array.from({ length: N }, () => o.r()),
      c = getComputedStyle(o.box),
      hex = (v, d) => {
        let e = document.createElement("canvas").getContext("2d");
        ((e.fillStyle = d), (e.fillStyle = v.trim() || d), e.fillRect(0, 0, 1, 1));
        return [...e.getImageData(0, 0, 1, 1).data].slice(0, 3);
      },
      A = hex(c.getPropertyValue("--a"), "#ff2e63"),
      B = hex(c.getPropertyValue("--b"), "#2e5bff"),
      mixc = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k)),
      // 0 the stand, 1 letters, 2 stripes, 3 the word that is sung
      C = [mixc(A, [8, 6, 20], 0.52), [255, 255, 255], mixc(B, [10, 8, 24], 0.45), [255, 222, 70]].map((k) =>
        [0, 1, 2, 3].map((s) => `rgb(${mixc(k, [0, 0, 0], s * 0.055)})`),
      ),
      chunk = -1,
      groups = [],
      dirty = true,
      paint = (upto, all) => {
        // the words as big dots: any script works, because it is a picture of the text
        q.clearRect(0, 0, nx, ny);
        let G = groups[chunk];
        if (!G) return;
        q.textAlign = "left";
        q.textBaseline = "alphabetic";
        let face = '"LX Poster", "LK Han", "LK Poster", Impact, sans-serif',
          rows = G.rows,
          hh = (ny * 0.9) / rows.length;
        rows.forEach((r, k) => {
          q.font = `400 100px ${face}`;
          let t = r.map((j) => G.w[j]).join(" "),
            m = q.measureText(t).width / 100,
            f = Math.min(hh * (rows.length > 1 ? 0.98 : 0.86), (nx * 0.93) / m),
            x = nx / 2 - (m * f) / 2,
            y = ny * 0.05 + hh * k + hh / 2 + f * 0.37;
          q.font = `400 ${f}px ${face}`;
          r.forEach((j) => {
            if (j <= upto) {
              q.fillStyle = j === upto && !all ? "#f00" : "#fff";
              q.fillText(G.w[j], x, y);
            }
            x += q.measureText(G.w[j] + " ").width;
          });
        });
        let D = q.getImageData(0, 0, nx, ny).data;
        for (let i = 0; i < N; i++) {
          let x = i % nx,
            y = Math.floor(i / nx),
            on = D[i * 4 + 3] > 118,
            v = on ? (D[i * 4 + 1] > 128 ? 1 : 3) : (x + y * 0.6 + chunk * 9) % 46 < 5 ? 2 : 0;
          if (want[i] !== v) {
            want[i] = v;
            if (o.quick() || o.still) ((now[i] = v), (flip[i] = 1));
            else ((flip[i] = Math.min(flip[i], 0)), (wait[i] = seed[i] * 0.09 + (all ? 0 : 0.02)));
          }
        }
        dirty = true;
      };
    o.box.append(H("i.sky6"), g.el, H("i.fl7"));
    return {
      line(i, quick) {
        // two to four words at a time
        let w = o.words(i);
        groups = [];
        for (let j = 0; j < w.length;) {
          let m = 1,
            len = w[j].length;
          while (j + m < w.length && m < 4 && len + w[j + m].length < 15) ((len += w[j + m].length + 1), m++);
          // a single short word at the end goes with the others
          w.length - j - m === 1 && w[j + m].length < 5 && m++;
          let G = { a: j, b: j + m, w: w.slice(j, j + m), rows: [[]] },
            each = (len + 1) / (len > 9 ? 2 : 1),
            l = 0;
          G.w.forEach((s, k) => {
            if (l && l + s.length / 2 > each && G.rows.length < 2) (G.rows.push([]), (l = 0));
            G.rows[G.rows.length - 1].push(k);
            l += s.length + 1;
          });
          groups.push(G);
          j += m;
        }
        chunk = quick ? groups.length - 1 : 0;
        quick && paint(9, true);
      },
      word(i, j) {
        chunk = groups.findIndex((G) => j >= G.a && j < G.b);
        chunk >= 0 && paint(j - groups[chunk].a, o.quick());
      },
      done() {
        groups.length && ((chunk = groups.length - 1), paint(9, true));
      },
      tick(x) {
        let d = Math.min(0.05, x.dt || 0.016),
          h = CW * 1.05;
        if (dirty) {
          dirty = false;
          this.all = 1;
        }
        if (this.all && !this.base) {
          this.base = 1;
          g.fillStyle = "#07060c";
          g.fillRect(0, TOP - 1, W, BOT - TOP + 2);
          for (let i = 0; i < N; i++) {
            g.fillStyle = C[now[i]][Math.floor(seed[i] * 4)];
            g.fillRect((i % nx) * CW + 0.08, TOP + Math.floor(i / nx) * h + 0.08, CW - 0.16, h - 0.16);
          }
        }
        for (let i = 0; i < N; i++) {
          if (flip[i] >= 1) continue;
          if (wait[i] > 0) {
            wait[i] -= d;
            continue;
          }
          flip[i] = Math.min(1, flip[i] + d * 9);
          let k = flip[i],
            X = (i % nx) * CW,
            Y = TOP + Math.floor(i / nx) * h,
            s = Math.max(0.06, Math.abs(Math.cos(k * Math.PI)));
          k > 0.5 && (now[i] = want[i]);
          g.fillStyle = "#07060c";
          g.fillRect(X, Y, CW, h);
          g.fillStyle = C[now[i]][Math.floor(seed[i] * 4)];
          g.fillRect(X + 0.08, Y + 0.08 + ((h - 0.16) * (1 - s)) / 2, CW - 0.16, (h - 0.16) * s);
        }
        this.fl = this.fl || o.box.querySelector(".fl7");
        this.fl.style.opacity = (0.35 + x.beat * 0.4).toFixed(2);
      },
    };
  },
});
