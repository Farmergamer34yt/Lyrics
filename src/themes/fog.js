// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Theme: Foggy window. A finger writes on the cold glass, and the city shines through
Ways.put("fog", {
  n: "Foggy window",
  d: "A finger writes on the cold glass, and the city shines through",
  full: 1,
  tall: 100,
  make(o) {
    let W = Math.min(260, o.W),
      Hh = Math.min(250, o.H),
      city = o.canvas(W, Hh, "cty6", 0.5),
      fog = o.canvas(W, Hh, "fg6", 0.8),
      n = 0,
      drops = [],
      rain = Array.from({ length: o.q ? 34 : 14 }, () => [o.r() * W, o.r() * Hh, 0.5 + o.r() * 1.3, o.r()]),
      lights = Array.from({ length: 90 }, () => [
        o.r() * W,
        Hh * (0.12 + o.r() * 0.8),
        2.5 + o.r() * 8.5,
        Math.floor(o.r() * 5),
        o.r() * 6,
      ]),
      frame = 0,
      cur = null,
      face = 'Caveat, "LK Hand", "Snell Roundhand", cursive',
      c = getComputedStyle(o.box),
      A = c.getPropertyValue("--a").trim() || "#ff9b6b",
      B = c.getPropertyValue("--b").trim() || "#7ab8ff",
      cols = ["#ffd9a0", A, B, "#ff7a6b", "#fff3d6"],
      paintCity = () => {
        let g = city,
          l = g.createLinearGradient(0, 0, 0, Hh);
        (l.addColorStop(0, "#0c1030"), l.addColorStop(0.55, "#251738"), l.addColorStop(1, "#0a0818"));
        ((g.fillStyle = l), g.fillRect(0, 0, W, Hh));
        for (let [x, y, r, k] of lights) {
          let q = g.createRadialGradient(x, y, 0, x, y, r);
          (q.addColorStop(0, cols[k]), q.addColorStop(0.72, cols[k]), q.addColorStop(1, "transparent"));
          ((g.globalAlpha = 0.3 + (k % 3) * 0.13), (g.fillStyle = q), g.beginPath(), g.arc(x, y, r, 0, 7), g.fill());
        }
        g.globalAlpha = 1;
      },
      mist = (a) => {
        fog.globalCompositeOperation = "source-over";
        let l = fog.createLinearGradient(0, 0, 0, Hh);
        (l.addColorStop(0, `rgba(196,208,224,${a})`), l.addColorStop(1, `rgba(158,172,196,${a})`));
        ((fog.fillStyle = l), fog.fillRect(0, 0, W, Hh));
      },
      wipe = (s, k) => {
        // the finger takes the fog away up to k (0..1) of the word
        fog.save();
        fog.globalCompositeOperation = "destination-out";
        fog.font = `700 ${s.f}px ${face}`;
        fog.textAlign = "left";
        fog.textBaseline = "alphabetic";
        fog.beginPath();
        fog.rect(s.x - s.f * 0.1 + s.w * s.k, s.y - s.f * 1.1, Math.max(0, s.w * (k - s.k)) + (k >= 1 ? s.f * 0.3 : 0), s.f * 1.7);
        fog.clip();
        fog.lineJoin = fog.lineCap = "round";
        fog.lineWidth = s.f * 0.075;
        fog.strokeStyle = "#000";
        fog.strokeText(s.t, s.x, s.y);
        fog.fillText(s.t, s.x, s.y);
        fog.restore();
        s.k = k;
      },
      lay = (i) => {
        let w = o.words(i),
          t = o.text(i),
          R = [[]],
          big = /[\u1100-\u11ff\u2e80-\uffdc]/.test(t) ? 1.8 : 1,
          rows = t.length * big > 58 ? 3 : t.length * big > 24 ? 2 : 1,
          each = t.length / rows,
          len = 0;
        w.forEach((s, j) => {
          if (len && len + s.length / 2 > each && R.length < rows) (R.push([]), (len = 0));
          R[R.length - 1].push(j);
          len += s.length + 1;
        });
        fog.font = `700 100px ${face}`;
        let out = [],
          f0 = R.length > 2 ? 19 : R.length > 1 ? 24 : 32;
        R.forEach((r, k) => {
          let ws = r.map((j) => fog.measureText(w[j]).width / 100),
            tot = ws.reduce((a, b) => a + b, 0) + 0.26 * (r.length - 1),
            f = Math.min(f0, (W * 0.84) / tot),
            x = W / 2 - (tot * f) / 2;
          r.forEach((j, q) => {
            out[j] = { t: w[j], x, y: Hh * (R.length > 2 ? 0.34 : R.length > 1 ? 0.42 : 0.52) + k * f0 * 1.12, w: ws[q] * f, f, k: 0 };
            x += (ws[q] + 0.26) * f;
          });
        });
        return out;
      };
    paintCity();
    mist(0.86);
    o.box.append(city.el, H("i.dim6"), fog.el, H("div.frm6"), H("i.sill6"));
    return {
      lead: 0.45,
      pre() {
        // somebody breathes on the glass
        cur && (this.breath = 1);
      },
      line(i, quick) {
        if (n) {
          // what was written fogs over, but does not vanish at once
          mist(0.8);
          drops = [];
        }
        this.breath = 0;
        n++;
        cur = lay(i);
        quick && cur.forEach((s) => wipe(s, 1));
      },
      word(i, j) {
        if (o.quick() || !cur) return;
        j && cur[j - 1] && cur[j - 1].k < 1 && wipe(cur[j - 1], 1);
        if (cur[j] && o.r() < 0.6)
          drops.push({
            x: cur[j].x + cur[j].w * (0.2 + o.r() * 0.6),
            y: cur[j].y + cur[j].f * 0.08,
            v: 0,
            w: 0.5 + o.r() * 0.5,
            l: 10 + o.r() * 34,
            t: o.r() * 0.8,
          });
      },
      done() {
        cur && cur.forEach((s) => s.k < 1 && wipe(s, 1));
      },
      tick(x) {
        let d = Math.min(0.05, x.dt || 0),
          s = cur && cur[x.j];
        s && s.k < 1 && wipe(s, Math.min(1, Math.max(s.k, x.w * 1.25)));
        this.breath > 0 && ((this.breath -= d * 2), mist(0.018));
        fog.save();
        fog.globalCompositeOperation = "destination-out";
        fog.fillStyle = "#000";
        for (let i = drops.length - 1; i >= 0; i--) {
          let q = drops[i];
          if ((q.t -= d) > 0) continue;
          q.v = Math.min(16, q.v + d * 9) * (0.7 + 0.3 * Math.sin(q.l * 3));
          let y = q.y + q.v * d * 2;
          (fog.fillRect(q.x - q.w / 2, q.y, q.w, y - q.y + 0.1), fog.beginPath(), fog.arc(q.x, y, q.w * 0.85, 0, 7), fog.fill());
          q.l -= y - q.y;
          q.y = y;
          q.l < 0 && drops.splice(i, 1);
        }
        // rain runs down the outside
        for (let q of rain) {
          q[1] += d * (q[3] > 0.7 ? 34 : 3) * q[2];
          if (q[1] > Hh) ((q[1] = -2), (q[0] = o.r() * W), (q[3] = o.r()));
          q[3] > 0.7 &&
            x.dt &&
            ((fog.globalAlpha = 0.34), fog.beginPath(), fog.arc(q[0] + Math.sin(q[1] * 0.4) * 0.3, q[1], q[2] * 0.42, 0, 7), fog.fill());
        }
        fog.restore();
        if (++frame % (o.q ? 4 : 12) && x.dt) return;
        // the lights outside breathe with the beat
        let L = lights[frame % lights.length];
        L[2] = Math.max(2, Math.min(9, L[2] + (o.r() - 0.5) * 0.8));
        city.el.style.opacity = (0.82 + x.beat * 0.18).toFixed(2);
      },
    };
  },
});
