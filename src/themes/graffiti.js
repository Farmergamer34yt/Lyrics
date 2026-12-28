// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Theme: Graffiti wall. Sprayed onto concrete, then painted over by the next line
Ways.put("graffiti", {
  n: "Graffiti wall",
  d: "Sprayed onto concrete, then painted over by the next line",
  full: 1,
  make(o) {
    let W = Math.min(260, o.W),
      g = o.canvas(W, 100, "spray6", 1),
      can = H("div.can6", {
        html: svgBox(
          40,
          96,
          '<defs><linearGradient id="w6can" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset=".25" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></linearGradient></defs><path d="M15 6h10v8H15Z" fill="#f2f2f6"/><path d="M13 14h14v6H13Z" fill="#c9c9d2"/><path d="M8 28q0-8 8-8h8q8 0 8 8Z" fill="#d9d9e2"/><rect x="6" y="28" width="28" height="64" rx="3" fill="var(--c)"/><rect x="6" y="46" width="28" height="22" fill="#fff"/><rect x="6" y="28" width="28" height="64" rx="3" fill="url(#w6can)"/>',
        ),
      }),
      cols = [
        ["#ff2e63", "#ffb400"],
        ["#00c2ff", "#7b2cff"],
        ["#b8ff2e", "#00c26e"],
        ["#ff8a00", "#ff2ea6"],
        ["#ffffff", "#6fd3ff"],
      ],
      n = Math.floor(o.r() * 5),
      spots = [],
      drips = [],
      mist = [],
      at = [W * 0.8, 70],
      to = at.slice(),
      press = 0,
      face = '"Sedgwick Ave Display", "LK Fat", "LX Marker", cursive',
      wall = Textures.can("concrete"),
      dust = (x, y, r, c, k) => {
        // a cloud of fine dots
        g.fillStyle = c;
        g.beginPath();
        for (let i = 0; i < k; i++) {
          let a = o.r() * 6.283,
            d = r * Math.sqrt(-Math.log(1 - o.r() * 0.97)) * 0.6,
            q = 0.05 + o.r() * o.r() * 0.26;
          (g.moveTo(x + Math.cos(a) * d + q, y + Math.sin(a) * d), g.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, q, 0, 7));
        }
        g.fill();
      },
      word = (s) => {
        let [a, b] = s.c;
        g.save();
        g.translate(s.x, s.y);
        g.rotate(s.r);
        g.font = `400 ${s.f}px ${face}`;
        g.textAlign = "center";
        g.textBaseline = "alphabetic";
        g.lineJoin = "round";
        // mist, shadow, outline, fill, shine
        let w = s.w;
        g.globalAlpha = 0.5;
        for (let i = 0; i < 5; i++) dust(-w / 2 + (w * (i + 0.5)) / 5, -s.f * 0.3, s.f * 0.75, a, o.q > 1 ? 70 : 26);
        g.globalAlpha = 1;
        g.fillStyle = "rgba(0,0,0,.5)";
        g.fillText(s.t, s.f * 0.07, s.f * 0.08);
        ((g.strokeStyle = "#100c16"), (g.lineWidth = s.f * 0.2), g.strokeText(s.t, 0, 0));
        ((g.strokeStyle = "#fff"), (g.lineWidth = s.f * 0.09), g.strokeText(s.t, 0, 0));
        let l = g.createLinearGradient(0, -s.f * 0.75, 0, s.f * 0.1);
        (l.addColorStop(0, a), l.addColorStop(1, b));
        ((g.fillStyle = l), g.fillText(s.t, 0, 0));
        g.save();
        ((g.globalAlpha = 0.55),
          (g.strokeStyle = "#fff"),
          (g.lineWidth = s.f * 0.018),
          g.translate(-s.f * 0.018, -s.f * 0.022),
          g.strokeText(s.t, 0, 0));
        g.restore();
        g.restore();
        for (let i = 0; i < (o.q ? 3 : 1); i++) {
          let q = (o.r() - 0.5) * w * 0.86;
          drips.push({
            x: s.x + q * Math.cos(s.r),
            y: s.y + q * Math.sin(s.r) + s.f * 0.02,
            w: 0.35 + o.r() * 0.35,
            l: 4 + o.r() * 15,
            d: 0,
            c: b,
          });
        }
      },
      buff = (quick) => {
        // a roller goes over the old piece
        let c = ["#a7a39a", "#8f9aa0", "#b3a892"][n % 3];
        g.save();
        for (let y = 6; y < 96; y += 11.4) {
          g.globalAlpha = quick ? 0.93 : 0.9;
          g.fillStyle = c;
          let x0 = 4 + o.r() * 10,
            x1 = W - 4 - o.r() * 10;
          g.beginPath();
          g.moveTo(x0, y);
          for (let x = x0; x <= x1; x += 6) g.lineTo(x, y + (o.r() - 0.5) * 0.7);
          for (let x = x1; x >= x0; x -= 6) g.lineTo(x, y + 12 + (o.r() - 0.5) * 0.9);
          g.fill();
          g.globalAlpha = 0.07;
          g.fillStyle = "#000";
          for (let i = 0; i < 7; i++) g.fillRect(x0, y + i * 1.7 + o.r(), x1 - x0, 0.3);
        }
        g.restore();
        drips.length = 0;
      };
    Textures.on(o.box, "concrete", 100, "linear-gradient(rgba(20,16,24,.1), rgba(10,8,14,.5))");
    o.box.append(g.el, can, H("i.lamp6"));
    wall;
    return {
      lead: 0.35,
      pre() {
        to = [W * 0.14, 30];
      },
      line(i, quick) {
        n && buff(quick);
        n++;
        let w = o.words(i),
          t = o.text(i),
          big = /[\u1100-\u11ff\u2e80-\uffdc]/.test(t) ? 1.7 : 1,
          rows = t.length * big > 62 ? 4 : t.length * big > 30 ? 3 : t.length * big > 13 ? 2 : 1,
          R = [[]],
          len = 0,
          each = t.length / rows;
        w.forEach((s, j) => {
          if (len && len + s.length / 2 > each && R.length < rows) (R.push([]), (len = 0));
          R[R.length - 1].push(j);
          len += s.length + 1;
        });
        spots = [];
        let f0 = rows === 1 ? 44 : rows === 2 ? 34 : rows === 3 ? 26 : 20,
          y = rows === 1 ? 62 : rows === 2 ? 44 : rows === 3 ? 34 : 28;
        R.forEach((r, k) => {
          g.font = `400 100px ${face}`;
          let ws = r.map((j) => g.measureText(w[j]).width / 100),
            tot = ws.reduce((a, b) => a + b, 0) + 0.24 * (r.length - 1),
            f = Math.min(f0, (W * 0.88) / tot),
            x = W / 2 - (tot * f) / 2;
          r.forEach((j, q) => {
            let a = -0.05 + (o.r() - 0.5) * 0.09;
            spots[j] = {
              t: w[j],
              x: x + (ws[q] * f) / 2,
              y: y + (o.r() - 0.5) * 3 - (x + (ws[q] * f) / 2 - W / 2) * 0.03,
              w: ws[q] * f,
              f,
              r: a,
              c: cols[(n + (j % 2 && r.length > 2 ? 1 : 0)) % 5],
            };
            x += (ws[q] + 0.24) * f;
          });
          y += f0 * (rows > 2 ? 1.02 : 1.1);
        });
        can.style.setProperty("--c", cols[n % 5][0]);
      },
      word(i, j) {
        let s = spots[j];
        if (!s) return;
        word(s);
        if (o.quick()) return;
        at = [s.x - s.w / 2, s.y - s.f * 0.3];
        to = [s.x + s.w / 2, s.y - s.f * 0.35];
        press = 1;
        for (let k = 0; k < (o.q ? 12 : 4); k++)
          mist.push([s.x + (o.r() - 0.5) * s.w, s.y - s.f * 0.3, (o.r() - 0.5) * 12, (o.r() - 0.8) * 10, 1]);
      },
      done() {
        to = [W * 0.86, 78];
      },
      tick(x) {
        let d = Math.min(0.05, x.dt || 0);
        for (let i = drips.length - 1; i >= 0; i--) {
          let q = drips[i],
            s = Math.min(q.l - q.d, d * (3 + q.l * 0.5));
          if (s <= 0.001) {
            drips.splice(i, 1);
            continue;
          }
          ((g.fillStyle = q.c), g.fillRect(q.x - q.w / 2, q.y + q.d - 0.05, q.w, s + 0.1));
          q.d += s;
          (g.beginPath(), g.arc(q.x, q.y + q.d, q.w * 0.72, 0, 7), g.fill());
        }
        let k = x.dt ? 1 - Math.exp(-x.dt * 7) : 1;
        at = [at[0] + (to[0] - at[0]) * k, at[1] + (to[1] - at[1]) * k];
        press *= Math.exp(-d * 5);
        can.style.transform = `translate(${((o.W / 2 - W / 2 + at[0]) * o.U).toFixed(1)}px, ${(at[1] * o.U + Math.sin(x.now / 40) * press * o.U).toFixed(1)}px) rotate(${(-14 - press * 10).toFixed(1)}deg)`;
        mist.length = 0;
      },
    };
  },
});
