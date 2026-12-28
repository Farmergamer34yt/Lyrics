// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Theme: Departure board. Little flaps rattle until the line stands there
Ways.put("flap", {
  come: "cut",
  n: "Departure board",
  d: "Little flaps rattle until the line stands there",
  full: 1,
  make(o) {
    let COL = 28,
      ROW = 7,
      cw = 5,
      ch = 8.6,
      g = o.canvas(COL * cw, ROW * ch, "flaps", 1),
      abc = " ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'!?,.-&",
      cells = Array.from({ length: COL * ROW }, () => ({ a: " ", b: " ", t: 1, n: 0, end: " ", col: 0, wait: 0 })),
      rows = [],
      dirty = true,
      a6 = "#ffd34d",
      big = /[\u1100-\u11ff\u2e80-\uffdc]/.test(o.T.map((l, i) => o.text(i)).join("")),
      clock = H("b", {}, clockText()),
      state = H("div.stat"),
      put = (r, text, col) => {
        let L = [...text];
        for (let c = 0; c < COL; c++) {
          let q = cells[r * COL + c],
            t = L[c] || " ";
          if (q.end === t) {
            // (only the color changes: nothing has to flip for that)
            q.col !== col && ((q.col = col), q.t >= 1 && !q.n && (q.re = 1));
            continue;
          }
          q.end = t;
          q.col = col;
          q.wait = (c % 7) * 9 + Math.floor(o.r() * 50);
          q.n = t === " " ? 1 : 2 + Math.floor(o.r() * 4);
          if (o.still || o.quick()) ((q.a = q.b = t), (q.n = 0), (q.t = 1));
          dirty = true;
        }
      },
      half = (t, x, y, up, col, sh) => {
        // one half of a flap with its half of the letter
        g.save();
        g.beginPath();
        up ? g.rect(x + 0.18, y + 0.25, cw - 0.36, ch / 2 - 0.33) : g.rect(x + 0.18, y + ch / 2 + 0.08, cw - 0.36, ch / 2 - 0.33);
        g.fillStyle = up ? "#22242b" : "#1a1c22";
        g.fill();
        if (t !== " ") {
          g.clip();
          g.fillStyle = col;
          g.fillText(t, x + cw / 2, y + ch / 2 + 0.3);
        }
        if (sh) ((g.fillStyle = `rgba(0,0,0,${sh})`), g.fillRect(x, y, cw, ch));
        g.restore();
      },
      cell = (q, x, y) => {
        let col = q.col ? a6 : "#f4f1e6";
        half(q.b, x, y, true, col);
        half(q.t < 1 ? q.a : q.b, x, y, false, col);
        if (q.t < 1) {
          // the falling flap: first the old upper half, then the new lower one
          let s = Math.cos(q.t * Math.PI);
          g.save();
          g.translate(0, y + ch / 2);
          g.scale(1, Math.max(0.02, Math.abs(s)));
          g.translate(0, -y - ch / 2);
          half(s > 0 ? q.a : q.b, x, y, s > 0, col, 0.35 * (1 - Math.abs(s)));
          g.restore();
        }
        g.fillStyle = "#08090c";
        g.fillRect(x, y + ch / 2 - 0.09, cw, 0.18);
      },
      used = 0;
    o.box.append(
      H("div.hall"),
      H(
        "div.board6",
        {},
        H(
          "div.hd6",
          {},
          H("i", {
            html: svgBox(
              24,
              24,
              '<path d="M2 16.500 22 11c0-1.800-1.700-2.400-3-2l-4.600 1.200L8 4.500l-2 .5 4 6.300-4.400 1.200L3.400 11 2 11.400Z M3 20h18v1.800H3Z"/>',
            ),
          }),
          H("b", {}, "Departures"),
          clock,
        ),
        g.el,
        H("div.ft6", {}, H("span", {}, o.who), H("span", {}, o.song), state),
      ),
    );
    let face = () => (g.font = `600 ${ch * 0.8}px "Avenir Next Condensed", "LK Tech", "Arial Narrow", sans-serif`);
    face();
    // (a font that arrives later: draw everything again)
    document.fonts &&
      document.fonts.load(g.font, "A").then(
        () => (face(), cells.forEach((q) => (q.re = 1))),
        () => {},
      );
    g.textAlign = "center";
    g.textBaseline = "middle";
    let wide = (t) => (big ? t : t.toUpperCase().replace(/[\u2018\u2019]/g, "'")),
      split = (t) => {
        let L = [""];
        wide(t)
          .split(" ")
          .forEach((w) => {
            let l = L[L.length - 1];
            if (l && (l + " " + w).length > COL) L.push(w.slice(0, COL));
            else L[L.length - 1] = (l ? l + " " : "") + w.slice(0, COL);
          });
        return L;
      };
    let cur = null;
    return {
      lead: 0.4,
      line(i, quick) {
        let L = split(o.text(i));
        rows.forEach((r) => (r.on = 0));
        if (used + L.length > ROW) {
          // everything moves up
          let n = used + L.length - ROW;
          rows.splice(0, n);
          used -= n;
          rows.forEach((r, k) => put(k, r.t, 0));
        } else rows.forEach((r, k) => put(k, r.t, 0));
        cur = { r: used, L, w: [] };
        let r = 0,
          c = 0;
        o.words(i).forEach((w) => {
          let t = wide(w).slice(0, COL);
          c && c + 1 + t.length > COL && (r++, (c = 0));
          c && c++;
          cur.w.push([r, c, t]);
          c += t.length;
        });
        L.forEach(() => rows.push({ t: "", on: 1 }));
        used += L.length;
        for (let k = used; k < ROW; k++) put(k, "", 0);
        for (let k = cur.r; k < used; k++) put(k, "", 1);
        state.textContent = ["On time", "Boarding", "Last call", "Now", "Delayed by feelings"][i % 5];
        quick;
      },
      word(i, j) {
        let [r, c, t] = cur.w[j] || [0, 0, ""],
          q = rows[cur.r + r];
        if (!q) return;
        q.t = q.t.padEnd(c, " ") + t;
        put(cur.r + r, q.t, 1);
      },
      tick(x) {
        let d = (x.dt || 0.016) * 1000;
        for (let i = 0; i < cells.length; i++) {
          let q = cells[i];
          if (q.t >= 1 && !q.n) {
            q.re && ((q.re = 0), cell(q, (i % COL) * cw, Math.floor(i / COL) * ch));
            continue;
          }
          if (q.wait > 0) {
            q.wait -= d;
            continue;
          }
          dirty = true;
          q.t += d / 54;
          if (q.t >= 1) {
            q.a = q.b;
            q.t = 1;
            if (q.n > 0) {
              q.n--;
              q.b = q.n
                ? big && q.end > "\u2e80"
                  ? "\uac00\ub098\ub2e4\ub77c\ub9c8\ubc14\uc0ac".charAt(Math.floor(o.r() * 7))
                  : abc[Math.floor(o.r() * abc.length)]
                : q.end;
              q.t = 0;
            }
          }
          cell(q, (i % COL) * cw, Math.floor(i / COL) * ch);
        }
        if (dirty && !this.once) {
          this.once = 1;
          cells.forEach((q, i) => cell(q, (i % COL) * cw, Math.floor(i / COL) * ch));
        }
      },
    };
  },
});
